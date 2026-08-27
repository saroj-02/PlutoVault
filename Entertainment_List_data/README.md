Project data folder for Entertainment List

Contents:
- `credentials/` : store MongoDB URI and any secret credentials (keep this folder secure)
- `user_data/` : store exported or sample user JSON files
- `save_user.py` : example Python script to read a sample user and insert into MongoDB
- `requirements.txt` : Python requirements for the example script

Usage:
1. Install dependencies:

   pip install -r requirements.txt

2. Make sure `credentials/mongodb_uri.txt` contains your MongoDB connection string.
3. Edit `user_data/sample_user.json` with the user data you want to store.
4. Run the example:

   python save_user.py

Note: Do NOT commit `credentials/mongodb_uri.txt` to public repos. Keep secrets safe.
