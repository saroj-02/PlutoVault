PLUTOVAULT --- Entertainment List

PLUTOVAULT is a full-stack entertainment library web application for
managing Movies, Series, and Anime in one place.

Users can create an account, log in, add entertainment manually or
through document upload/import, organize titles by status, search/filter
their library, and view dashboard statistics.

The project uses a React + Vite frontend, Django REST Framework
backend, MongoDB Atlas database, and JWT authentication.

1. Project Overview

Main sections

🎬 Movies

📺 Series

🍥 Anime

Entertainment statuses

New

In Progress

Completed

Main capabilities

User registration and login

JWT-based authentication

User-specific entertainment libraries

Add entertainment manually

Edit entertainment

Delete entertainment

Search entertainment

Filter by category

Filter by status

Rating and release year

Genres

Progress tracking

Personal notes

Description

Poster support

Document upload

File-based entertainment import

Dashboard statistics

Admin/superuser support

MongoDB persistence

2. Technology Stack

Frontend

React

Vite

Axios

Framer Motion

Lucide React

Backend

Python

Django 6.1

Django REST Framework

Simple JWT

PyMongo / Django MongoDB Backend

Database

MongoDB Atlas

File processing

The backend currently contains support for:

PDF processing with PyMuPDF

DOCX processing with python-docx

XLSX processing with openpyxl

TXT processing

Development environment

macOS

Python virtual environment (venv)

Node.js / npm

3. Project Structure

Entertainment List/
│
├── backend/
│   ├── manage.py
│   ├── db.sqlite3
│   ├── media/
│   │   └── uploads/
│   │
│   ├── api/
│   │   ├── migrations/
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   └── tests.py
│   │
│   └── plutovault/
│       ├── settings.py
│       ├── urls.py
│       ├── wsgi.py
│       └── asgi.py
│
├── frontend/
│   ├── src/
│   │   ├── services/
│   │   │   └── api.js
│   │   └── ...
│   ├── package.json
│   └── vite.config.*
│
├── backend_backup/
│   └── db.sqlite3
│
└── README.md

db.sqlite3 files were part of the original/local data setup. The
application is configured to use MongoDB as its current database.

4. Database Configuration

The project is configured to use MongoDB Atlas through:

MONGODB_URI
MONGO_DB_NAME

The backend database configuration should point to MongoDB rather than
SQLite.

Example .env structure:

MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster0.example.mongodb.net/?retryWrites=true&w=majority
MONGO_DB_NAME=plutovault

Important

Never commit the real MongoDB username/password to GitHub.

Use:

backend/.env

and add it to .gitignore.

5. MongoDB Migration

The original SQLite database contained:

Users:         2
Entertainment: 550
Documents:     3

The SQLite data was migrated successfully into MongoDB.

Final verified MongoDB counts after migration:

Users:         2
Entertainment: 550
Documents:     3

During API testing, one temporary test movie was created:

API Test Movie

That increased the entertainment count to 551 and documents to 4 after
an upload test.

If the temporary test records are no longer needed, remove them
intentionally rather than deleting the original library.

6. Data Models

CustomUser

The project uses a custom Django user model based on AbstractUser.

Important fields include:

username

email

password

first name

last name

staff status

superuser status

active status

date joined

The application normalizes usernames to lowercase.

Email addresses are configured as unique.

Entertainment

Important fields:

user
title
category
status
rating
release_year
genres
progress
personal_notes
poster
description
created_at
updated_at

Categories:

Movie
Series
Anime

Statuses:

New
In Progress
Completed

Every entertainment item belongs to a user.

This is important for keeping one user's library separate from another
user's library.

UploadedDocument

Important fields:

user
file
uploaded_at

Uploaded files are stored under:

backend/media/uploads/

7. Authentication

The API uses JWT authentication.

Login endpoint:

POST /api/auth/login/

Refresh endpoint:

POST /api/auth/token/refresh/

The frontend stores the access token and sends it using:

Authorization: Bearer <ACCESS_TOKEN>

The frontend Axios client is configured in:

frontend/src/services/api.js

It automatically adds the JWT token to API requests.

If the API returns 401, the frontend clears the stored authentication
tokens and redirects to login.

8. Backend Setup

From the project root:

cd "/Users/sarojpadhi/PROJECTS/Entertainment List"

Activate the virtual environment:

source venv/bin/activate

Move into the backend:

cd backend

Run the Django system check:

python3 manage.py check

Expected:

System check identified no issues (0 silenced).

9. Database Migration Status

The project previously had unapplied Django migrations.

Because MongoDB collections already existed from the migration/data
setup, the migration state was synchronized using Django's --fake
mechanism where appropriate.

Current verified state:

python3 manage.py showmigrations

All required migrations should show [X].

The final command:

python3 manage.py migrate

returned:

No migrations to apply.

This means the migration warning that previously appeared during
runserver was resolved.

10. Run Backend

Open Terminal 1:

cd "/Users/sarojpadhi/PROJECTS/Entertainment List/backend"
source ../venv/bin/activate
python3 manage.py runserver

Backend:

http://127.0.0.1:8000/

Keep this terminal running.

11. Run Frontend

Open Terminal 2:

cd "/Users/sarojpadhi/PROJECTS/Entertainment List/frontend"
npm run dev

Frontend:

http://localhost:5173/

Both servers must be running during local testing.

12. Frontend API Configuration

The frontend API service uses:

const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:8000/api/';

If a frontend .env file is used, make sure VITE_API_URL points to
the backend API:

VITE_API_URL=http://localhost:8000/api/

After changing Vite environment variables, restart the frontend
development server.

13. API Endpoints

The API includes routes for:

Authentication

POST /api/auth/login/
POST /api/auth/token/refresh/

Entertainment

GET    /api/entertainment/
POST   /api/entertainment/
GET    /api/entertainment/<id>/
PUT    /api/entertainment/<id>/
PATCH  /api/entertainment/<id>/
DELETE /api/entertainment/<id>/

Document upload

POST /api/upload/

Bulk import

POST /api/entertainment/bulk-import/

Dashboard

GET /api/dashboard/stats/

14. Important API URL Naming

The correct bulk-import URL is:

/api/entertainment/bulk-import/

The registered URL name is:

entertainment_bulk_import

Do not use:

bulk-entertainment-import

as a Django URL name unless it is explicitly registered.

15. API Testing

First obtain a JWT access token.

export ACCESS_TOKEN=$(curl -s \
-X POST \
-H "Content-Type: application/json" \
-d '{"username":"USERNAME","password":"PASSWORD"}' \
http://127.0.0.1:8000/api/auth/login/ \
| python3 -c "import sys,json; print(json.load(sys.stdin)['access'])")

Verify:

echo "$ACCESS_TOKEN"

Get entertainment

curl -s \
-H "Authorization: Bearer $ACCESS_TOKEN" \
http://127.0.0.1:8000/api/entertainment/

Filter by category

Movies:

curl -s \
-H "Authorization: Bearer $ACCESS_TOKEN" \
"http://127.0.0.1:8000/api/entertainment/?category=Movie"

Series:

curl -s \
-H "Authorization: Bearer $ACCESS_TOKEN" \
"http://127.0.0.1:8000/api/entertainment/?category=Series"

Anime:

curl -s \
-H "Authorization: Bearer $ACCESS_TOKEN" \
"http://127.0.0.1:8000/api/entertainment/?category=Anime"

Filter by status

curl -s \
-H "Authorization: Bearer $ACCESS_TOKEN" \
"http://127.0.0.1:8000/api/entertainment/?status=Completed"

Search

curl -s \
-H "Authorization: Bearer $ACCESS_TOKEN" \
"http://127.0.0.1:8000/api/entertainment/?search=naruto"

16. Create Entertainment

Example:

curl -i \
-X POST \
-H "Authorization: Bearer $ACCESS_TOKEN" \
-H "Content-Type: application/json" \
-d '{
  "title": "Example Movie",
  "category": "Movie",
  "status": "New",
  "rating": 8,
  "release_year": 2026,
  "genres": "Action, Drama",
  "progress": "",
  "personal_notes": "Example test record"
}' \
http://127.0.0.1:8000/api/entertainment/

The API protects against duplicate titles within the same user's
category.

Example duplicate response:

{
  "duplicate": {
    "message": "\"Example Movie\" already exists in your Movie collection."
  }
}

17. Update Entertainment

Use the actual MongoDB entertainment ID.

Example:

curl -i \
-X PATCH \
-H "Authorization: Bearer $ACCESS_TOKEN" \
-H "Content-Type: application/json" \
-d '{
  "status": "Completed",
  "rating": 9
}' \
"http://127.0.0.1:8000/api/entertainment/<REAL_ID>/"

Do not use placeholder IDs such as:

abc123

unless that is actually the record's ID.

18. Delete Entertainment

curl -i \
-X DELETE \
-H "Authorization: Bearer $ACCESS_TOKEN" \
"http://127.0.0.1:8000/api/entertainment/<REAL_ID>/"

Expected successful response:

204 No Content

19. Dashboard

Dashboard endpoint:

GET /api/dashboard/stats/

Test:

curl -i \
-H "Authorization: Bearer $ACCESS_TOKEN" \
http://127.0.0.1:8000/api/dashboard/stats/

The dashboard should represent the authenticated user's entertainment
statistics.

20. Document Upload

Upload endpoint:

POST /api/upload/

Example:

curl -i \
-X POST \
-H "Authorization: Bearer $ACCESS_TOKEN" \
-F "file=@media/uploads/Anime.docx" \
http://127.0.0.1:8000/api/upload/

Supported processing code currently includes:

PDF

TXT

DOCX

XLSX

The backend saves uploaded documents and processes supported content.

21. Bulk Entertainment Import

Endpoint:

POST /api/entertainment/bulk-import/

This endpoint is intended for importing multiple entertainment records
from an uploaded document.

Before testing with real data, verify the endpoint behavior and expected
file format from the current backend implementation.

22. MongoDB Verification

Check MongoDB connectivity:

cd "/Users/sarojpadhi/PROJECTS/Entertainment List"
source venv/bin/activate

python3 -c "
from pymongo import MongoClient
from dotenv import load_dotenv
import os

load_dotenv('backend/.env')

client = MongoClient(
    os.environ['MONGODB_URI'],
    serverSelectionTimeoutMS=10000
)

print(client.admin.command('ping'))
"

Expected:

{'ok': 1}

23. Verify Application Data

From:

backend/

run:

python3 manage.py shell -c "
from api.models import CustomUser, Entertainment, UploadedDocument

print('Users:', CustomUser.objects.count())
print('Entertainment:', Entertainment.objects.count())
print('Documents:', UploadedDocument.objects.count())
"

At the time of the latest verification, the database contained:

Users: 2
Entertainment: 550
Documents: 3

A later API test temporarily created one movie and one additional
document, so the live count may differ if those test records have not
been removed.

24. User vs Admin

The application supports normal users and Django staff/superusers.

Normal user

A normal user can generally:

Register

Login

Manage their own library

Add entertainment

Edit their entertainment

Delete their entertainment

Upload documents

View their dashboard

Search/filter their library

Staff/Admin

An administrator can have additional Django administrative privileges
depending on the permissions assigned.

Important Django flags:

is_staff
is_superuser
is_active

is_staff

Allows access to Django's admin interface when properly configured.

is_superuser

Provides all Django permissions.

is_active

Controls whether the account is active.

Admin privileges should be granted carefully.

25. Making a User an Admin

From:

backend/

activate the environment and run:

python3 manage.py shell

Then:

from api.models import CustomUser

u = CustomUser.objects.get(username="USERNAME")

u.is_staff = True
u.is_superuser = True
u.save()

print(u.username)
print("staff:", u.is_staff)
print("superuser:", u.is_superuser)

Exit:

exit()

The user can then access the Django admin interface if the admin URL is
configured.

26. Current MongoDB/Data Architecture

The current architecture is:

                    ┌──────────────────────┐
                    │      React/Vite      │
                    │      Frontend        │
                    │    localhost:5173    │
                    └──────────┬───────────┘
                               │
                               │ Axios + JWT
                               ▼
                    ┌──────────────────────┐
                    │    Django REST API   │
                    │    localhost:8000    │
                    └──────────┬───────────┘
                               │
                               │ Django MongoDB Backend
                               ▼
                    ┌──────────────────────┐
                    │     MongoDB Atlas    │
                    │      plutovault      │
                    └──────────────────────┘

Uploaded files are stored separately under the backend media directory
during local development:

backend/media/

27. Important Troubleshooting

MongoDB authentication failure

If you see:

pymongo.errors.OperationFailure:
bad auth : Authentication failed.

check:

backend/.env

especially:

MONGODB_URI=...

Make sure placeholder values such as:

YOUR_USERNAME
YOUR_PASSWORD

are not still present.

Also make sure special characters in MongoDB usernames/passwords are
URL-encoded when required.

MongoDB hostname/DNS problem

The MongoDB SRV hostname may fail through one DNS resolver while
individual Atlas shard hostnames still resolve.

Useful diagnostics:

dig SRV _mongodb._tcp.cluster0.n9zjrky.mongodb.net

and:

dig ac-fwtn8pt-shard-00-00.n9zjrky.mongodb.net

A successful MongoDB test is:

{'ok': 1}

Port already in use

If Django says:

Error: That port is already in use.

do not start a second server immediately.

Check:

lsof -i :8000

If an existing Django server is already running, use it.

For Vite:

lsof -i :5173

JWT expired

If the API responds:

{
  "detail": "Given token not valid for any token type"
}

and says:

Token is expired

obtain a fresh access token using the login endpoint.

API returns 401

Check:

echo "$ACCESS_TOKEN"

Then ensure the request contains:

Authorization: Bearer <TOKEN>

API returns 404 for an entertainment item

Make sure you are using the actual MongoDB ObjectId returned by the API.

Example:

6a907e9480cf29373367cfe6

Do not use a fake placeholder such as:

abc123

Frontend says "Failed to load your library"

Check these in order:

Backend is running.

MongoDB is reachable.

Frontend VITE_API_URL is correct.

JWT token is valid.

Browser request points to /api/entertainment/.

Backend terminal contains no 500 error.

The authenticated user exists.

The user has entertainment records.

28. Security Notes

Before publishing this project:

Never commit .env.

Never expose MongoDB credentials.

Rotate credentials that have been exposed in terminal history,
screenshots, commits, or chat.

Use environment variables for secrets.

Configure proper production CORS.

Configure production DEBUG=False.

Use HTTPS in production.

Configure secure cookies if cookies are introduced.

Configure proper allowed hosts.

Validate uploaded file types and sizes.

Do not trust filenames or document contents.

Review admin permissions.

Add rate limiting where appropriate.

Use a production WSGI/ASGI deployment instead of Django's
development server.

29. Git Setup

Recommended .gitignore entries:

# Python
__pycache__/
*.py[cod]
*.pyo

# Virtual environment
venv/
.venv/

# Environment variables
.env
*.env

# Django
*.sqlite3

# Media
backend/media/

# Node
node_modules/
frontend/dist/

# macOS
.DS_Store

# IDE
.vscode/
.idea/

If some media or SQLite files are intentionally required for the
repository, adjust these rules accordingly.

30. Recommended Development Workflow

Every time you work on the project:

Terminal 1 --- Backend

cd "/Users/sarojpadhi/PROJECTS/Entertainment List/backend"
source ../venv/bin/activate
python3 manage.py check
python3 manage.py runserver

Terminal 2 --- Frontend

cd "/Users/sarojpadhi/PROJECTS/Entertainment List/frontend"
npm run dev

Open:

http://localhost:5173/

31. Current Project Verification Status

The following areas have already been verified during development:

MongoDB connection                         ✅
MongoDB data migration                     ✅
Users migrated                             ✅
550 original entertainment records         ✅
Original uploaded documents                 ✅
JWT login                                  ✅
User authentication                        ✅
Entertainment GET API                      ✅
Entertainment POST API                     ✅
Category filtering                         ✅
Status filtering                           ✅
Search                                     ✅
Duplicate protection                       ✅
User ownership on new records              ✅
Anime library display                      ✅
Django system checks                       ✅
Django migration state                     ✅
Backend server                             ✅
Frontend Vite server                       ✅
Dashboard architecture                     🔍
Document upload API                        🔍
Bulk import API                            🔍
Complete frontend/API integration          🔍
Full security/user-isolation audit         🔍
Production deployment                      ⏳

The 🔍 items should be treated as the next verification stage rather
than assumed to be perfect.

32. Final Run Commands

Backend

cd "/Users/sarojpadhi/PROJECTS/Entertainment List/backend"
source ../venv/bin/activate
python3 manage.py runserver

Frontend

In another terminal:

cd "/Users/sarojpadhi/PROJECTS/Entertainment List/frontend"
npm run dev

Then open:

http://localhost:5173/

33. Project Goal

PLUTOVAULT is intended to become a personal entertainment-management
system where users can maintain a structured library of everything they
want to watch, are watching, or have completed.

The long-term architecture can be extended with:

Better recommendation systems

External movie/series/anime metadata APIs

Poster/cover image fetching

Advanced analytics

Watch-time statistics

Favorites

Custom lists

Tags

Ratings and reviews

Import/export

Cloud media storage

Production deployment

Automated testing

Role-based administration

AI-powered recommendations

License

Add your preferred license here before public release.

Author

Saroj

PLUTOVAULT --- Entertainment List
