import os
import shutil
import sqlite3
import sys
from pathlib import Path

import django


# ---------------------------------------------------------
# Django setup
# ---------------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "plutovault.settings")
django.setup()

from api.models import CustomUser, Entertainment, UploadedDocument


# ---------------------------------------------------------
# Paths
# ---------------------------------------------------------

SQLITE_DB = BASE_DIR / "db.sqlite3"
MEDIA_ROOT = BASE_DIR / "media"
SQLITE_MEDIA_ROOT = MEDIA_ROOT

DRY_RUN = "--dry-run" in sys.argv


# ---------------------------------------------------------
# Helpers
# ---------------------------------------------------------

def connect_sqlite():
    if not SQLITE_DB.exists():
        raise FileNotFoundError(
            f"SQLite database not found: {SQLITE_DB}"
        )

    connection = sqlite3.connect(SQLITE_DB)
    connection.row_factory = sqlite3.Row
    return connection


def get_sqlite_counts(connection):
    cursor = connection.cursor()

    users = cursor.execute(
        "SELECT COUNT(*) FROM api_customuser"
    ).fetchone()[0]

    entertainment = cursor.execute(
        "SELECT COUNT(*) FROM api_entertainment"
    ).fetchone()[0]

    documents = cursor.execute(
        "SELECT COUNT(*) FROM api_uploadeddocument"
    ).fetchone()[0]

    return users, entertainment, documents


def print_header(text):
    print()
    print("=" * 70)
    print(text)
    print("=" * 70)


# ---------------------------------------------------------
# Safety check
# ---------------------------------------------------------

def verify_mongodb_empty():
    users = CustomUser.objects.count()
    entertainment = Entertainment.objects.count()
    documents = UploadedDocument.objects.count()

    print_header("CURRENT MONGODB DATA")

    print(f"Users:         {users}")
    print(f"Entertainment: {entertainment}")
    print(f"Documents:     {documents}")

    if users or entertainment or documents:
        raise RuntimeError(
            "\nMongoDB is not empty.\n"
            "Migration stopped to prevent duplicate records.\n"
        )


# ---------------------------------------------------------
# Dry run
# ---------------------------------------------------------

def dry_run():
    print_header("DRY RUN")

    connection = connect_sqlite()

    users, entertainment, documents = get_sqlite_counts(connection)

    print("SQLite source:")
    print(f"Users:         {users}")
    print(f"Entertainment: {entertainment}")
    print(f"Documents:     {documents}")

    print()
    print("MongoDB destination:")
    print(f"Users:         {CustomUser.objects.count()}")
    print(f"Entertainment: {Entertainment.objects.count()}")
    print(f"Documents:     {UploadedDocument.objects.count()}")

    print()
    print("No data will be changed.")

    connection.close()


# ---------------------------------------------------------
# User migration
# ---------------------------------------------------------

def migrate_users(connection):
    print_header("MIGRATING USERS")

    cursor = connection.cursor()

    rows = cursor.execute("""
        SELECT
            id,
            password,
            last_login,
            is_superuser,
            username,
            first_name,
            last_name,
            email,
            is_staff,
            is_active,
            date_joined
        FROM api_customuser
        ORDER BY id
    """).fetchall()

    user_map = {}

    for row in rows:
        old_id = row["id"]

        user = CustomUser(
            username=row["username"],
            first_name=row["first_name"] or "",
            last_name=row["last_name"] or "",
            email=row["email"] or "",
            is_staff=bool(row["is_staff"]),
            is_superuser=bool(row["is_superuser"]),
            is_active=bool(row["is_active"]),
            date_joined=row["date_joined"],
            password=row["password"],
        )

        if row["last_login"]:
            user.last_login = row["last_login"]

        user.save()

        user_map[old_id] = user

        print(
            f"✓ User migrated: "
            f"{row['username']} → MongoDB ID {user.pk}"
        )

    return user_map


# ---------------------------------------------------------
# Entertainment migration
# ---------------------------------------------------------

def migrate_entertainment(connection, user_map):
    print_header("MIGRATING ENTERTAINMENT")

    cursor = connection.cursor()

    rows = cursor.execute("""
        SELECT
            id,
            title,
            category,
            status,
            rating,
            release_year,
            genres,
            progress,
            personal_notes,
            poster,
            description,
            created_at,
            updated_at,
            user_id
        FROM api_entertainment
        ORDER BY id
    """).fetchall()

    migrated = 0

    for row in rows:
        old_user_id = row["user_id"]

        if old_user_id not in user_map:
            raise RuntimeError(
                f"Entertainment ID {row['id']} references "
                f"missing SQLite user {old_user_id}"
            )

        entertainment = Entertainment(
            user=user_map[old_user_id],
            title=row["title"],
            category=row["category"],
            status=row["status"],
            rating=row["rating"],
            release_year=row["release_year"],
            genres=row["genres"] or "",
            progress=row["progress"] or "",
            personal_notes=row["personal_notes"] or "",
            description=row["description"] or "",
        )

        # Preserve timestamps when possible.
        if row["created_at"]:
            entertainment.created_at = row["created_at"]

        if row["updated_at"]:
            entertainment.updated_at = row["updated_at"]

        # Preserve poster path if one exists.
        if row["poster"]:
            entertainment.poster.name = row["poster"]

        entertainment.save()

        migrated += 1

        if migrated % 50 == 0:
            print(f"✓ {migrated} entertainment records migrated...")

    print(f"✓ Total entertainment migrated: {migrated}")


# ---------------------------------------------------------
# Uploaded document migration
# ---------------------------------------------------------

def migrate_documents(connection, user_map):
    print_header("MIGRATING UPLOADED DOCUMENTS")

    cursor = connection.cursor()

    rows = cursor.execute("""
        SELECT
            id,
            file,
            uploaded_at,
            user_id
        FROM api_uploadeddocument
        ORDER BY id
    """).fetchall()

    migrated = 0

    for row in rows:
        old_user_id = row["user_id"]

        if old_user_id not in user_map:
            raise RuntimeError(
                f"Document ID {row['id']} references "
                f"missing SQLite user {old_user_id}"
            )

        file_name = row["file"]

        document = UploadedDocument(
            user=user_map[old_user_id],
        )

        document.file.name = file_name

        if row["uploaded_at"]:
            document.uploaded_at = row["uploaded_at"]

        document.save()

        migrated += 1

        print(f"✓ Document migrated: {file_name}")

    print(f"✓ Total documents migrated: {migrated}")


# ---------------------------------------------------------
# Verify physical media
# ---------------------------------------------------------

def verify_media_files(connection):
    print_header("VERIFYING MEDIA FILES")

    cursor = connection.cursor()

    rows = cursor.execute("""
        SELECT file
        FROM api_uploadeddocument
        ORDER BY id
    """).fetchall()

    missing = []

    for row in rows:
        relative_path = row["file"]

        if not relative_path:
            continue

        file_path = MEDIA_ROOT / relative_path

        if file_path.exists():
            print(f"✓ Found: {relative_path}")
        else:
            print(f"✗ Missing: {relative_path}")
            missing.append(relative_path)

    if missing:
        print()
        print("WARNING: Some physical files are missing.")

    else:
        print()
        print("✓ All uploaded document files found.")


# ---------------------------------------------------------
# Final verification
# ---------------------------------------------------------

def verify_migration(expected_users, expected_entertainment, expected_documents):
    print_header("FINAL MONGODB VERIFICATION")

    users = CustomUser.objects.count()
    entertainment = Entertainment.objects.count()
    documents = UploadedDocument.objects.count()

    print(f"Users:         {users} / {expected_users}")
    print(f"Entertainment: {entertainment} / {expected_entertainment}")
    print(f"Documents:     {documents} / {expected_documents}")

    if users != expected_users:
        raise RuntimeError("User count mismatch.")

    if entertainment != expected_entertainment:
        raise RuntimeError("Entertainment count mismatch.")

    if documents != expected_documents:
        raise RuntimeError("Document count mismatch.")

    print()
    print("✓ ALL DATABASE RECORDS MIGRATED SUCCESSFULLY")


# ---------------------------------------------------------
# Main
# ---------------------------------------------------------

def main():
    print_header("PLUTOVAULT SQLITE → MONGODB MIGRATION")

    print(f"SQLite source: {SQLITE_DB}")
    print(f"Media root:    {MEDIA_ROOT}")

    connection = connect_sqlite()

    expected_users, expected_entertainment, expected_documents = (
        get_sqlite_counts(connection)
    )

    print()
    print("SQLite source counts:")
    print(f"Users:         {expected_users}")
    print(f"Entertainment: {expected_entertainment}")
    print(f"Documents:     {expected_documents}")

    if DRY_RUN:
        dry_run()
        connection.close()
        return

    verify_mongodb_empty()

    print()
    confirmation = input(
        "Type MIGRATE to copy SQLite data into MongoDB: "
    ).strip()

    if confirmation != "MIGRATE":
        print("Migration cancelled.")
        connection.close()
        return

    try:
        user_map = migrate_users(connection)

        migrate_entertainment(
            connection,
            user_map
        )

        migrate_documents(
            connection,
            user_map
        )

        verify_media_files(connection)

        verify_migration(
            expected_users,
            expected_entertainment,
            expected_documents
        )

    except Exception:
        print()
        print("!!! MIGRATION FAILED !!!")
        print()
        print(
            "The SQLite database was NOT modified."
        )
        print(
            "MongoDB may contain partially migrated records."
        )
        print(
            "Do NOT run the migration again blindly."
        )
        raise

    finally:
        connection.close()


if __name__ == "__main__":
    main()