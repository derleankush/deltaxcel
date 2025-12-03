import time
import json
import requests
import os

# --- CONFIGURATION ---
API_URL = os.environ.get("DELTAXCEL_API_URL", "http://localhost/backend/live_session.php") 

# The Jupyter Notebook you are editing
TARGET_FILE = "MyLecture.ipynb" 

# PASTE YOUR SESSION CODE HERE (From the Website)
SESSION_CODE = "LIVE-4393"  # <--- REPLACE THIS

# Must match the key in backend/live_session.php
SECRET_KEY = os.environ["DELTAXCEL_LIVE_SECRET"]

def parse_notebook_as_json(file_path):
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            notebook = json.load(f)
        cells = notebook.get('cells', [])
        return json.dumps(cells)
    except Exception as e:
        return json.dumps([{
            "cell_type": "code",
            "source": [f"# Error reading notebook: {str(e)}"],
            "execution_count": None,
            "outputs": []
        }])

def sync_to_server(content_json):
    payload = {
        "code": SESSION_CODE,
        "content": content_json,
        "secret_key": SECRET_KEY
    }
    try:
        response = requests.post(API_URL, json=payload, timeout=5)
        if response.status_code == 200:
            print(f"✅ Synced to {SESSION_CODE}")
        else:
            print(f"❌ Server Error: {response.text}")
    except Exception as e:
        print(f"❌ Connection Error: {str(e)}")

def main():
    print(f"📡 Watching {TARGET_FILE} for Session {SESSION_CODE}...")
    last_modified = 0
    while True:
        try:
            if os.path.exists(TARGET_FILE):
                current_modified = os.path.getmtime(TARGET_FILE)
                if current_modified > last_modified:
                    time.sleep(0.5) 
                    print("📝 Sending update...")
                    json_content = parse_notebook_as_json(TARGET_FILE)
                    sync_to_server(json_content)
                    last_modified = current_modified
            time.sleep(1)
        except KeyboardInterrupt:
            break
        except Exception:
            time.sleep(2)

if __name__ == "__main__":
    main()