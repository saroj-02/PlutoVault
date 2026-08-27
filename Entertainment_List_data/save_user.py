import json
from pathlib import Path

from pymongo import MongoClient


BASE = Path(__file__).resolve().parent
URI_FILE = BASE / 'credentials' / 'mongodb_uri.txt'
USER_FILE = BASE / 'user_data' / 'sample_user.json'


def get_mongo_uri():
    if not URI_FILE.exists():
        raise FileNotFoundError(f"MongoDB URI file not found: {URI_FILE}")
    return URI_FILE.read_text(encoding='utf-8').strip()


def load_user():
    if not USER_FILE.exists():
        raise FileNotFoundError(f"User file not found: {USER_FILE}")
    return json.loads(USER_FILE.read_text(encoding='utf-8'))


def save_user_to_mongo(user: dict):
    uri = get_mongo_uri()
    client = MongoClient(uri)
    db = client['entertainment_list']
    users = db['users']
    result = users.insert_one(user)
    print('Inserted user id:', result.inserted_id)


if __name__ == '__main__':
    user = load_user()
    save_user_to_mongo(user)
