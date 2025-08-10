from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from dotenv import load_dotenv
import os, json, glob, time

# --- Load environment variables ---
load_dotenv()

app = Flask(__name__)
CORS(app)

# --- MongoDB connection ---
mongo_uri = os.getenv("MONGO_URI")  # ✅ must match .env key exactly
if not mongo_uri:
    raise RuntimeError("❌ MONGO_URI not found in .env file!")

try:
    client = MongoClient(mongo_uri)
    client.admin.command("ping")
    print("✅ Connected to MongoDB successfully")
except Exception as e:
    print("❌ MongoDB connection failed:", e)
    raise

db = client["whatsapp"]
collection = db["processed_messages"]

# --- Process Payload Files (Task 1) ---
def process_payloads_from_disk():
    payload_dir = "./payloads"
    files = glob.glob(f"{payload_dir}/*.json")
    if not files:
        print("⚠️ No payload JSON files found in ./payloads")
        return

    inserted_count = 0
    updated_count = 0

    for file in files:
        with open(file) as f:
            data = json.load(f)

        # ✅ Adjust for your actual structure
        meta = data.get("metaData", {})
        changes = (
            meta.get("entry", [{}])[0]
                .get("changes", [{}])[0]
                .get("value", {})
        )

        # Incoming messages
        if "messages" in changes:
            for msg in changes["messages"]:
                record = {
                    "wa_id": msg["from"],
                    "text": msg["text"]["body"] if "text" in msg else "",
                    "status": "sent",
                    "timestamp": int(msg["timestamp"]),
                    "from": msg["from"],
                    "meta_msg_id": msg["id"]
                }
                collection.insert_one(record)
                inserted_count += 1

        # Status updates
        if "statuses" in changes:
            for status in changes["statuses"]:
                meta_id = status["id"]
                new_status = status["status"]
                res = collection.update_one(
                    {"meta_msg_id": meta_id},
                    {"$set": {"status": new_status}}
                )
                updated_count += res.modified_count

    print(f"✅ Payload processing complete: {inserted_count} inserted, {updated_count} updated")



@app.route("/process_payloads", methods=["POST"])
def process_payloads():
    process_payloads_from_disk()
    return jsonify({"message": "Payloads processed successfully"}), 200


# --- Get conversation list ---
@app.route("/conversations", methods=["GET"])
def get_conversations():
    pipeline = [
        {"$sort": {"timestamp": -1}},
        {"$group": {
            "_id": "$wa_id",
            "last_message": {"$first": "$text"},
            "last_timestamp": {"$first": "$timestamp"}
        }},
        {"$sort": {"last_timestamp": -1}}
    ]
    chats = list(collection.aggregate(pipeline))
    return jsonify(chats)


# --- Get messages for one user ---
@app.route("/messages/<wa_id>", methods=["GET"])
def get_messages(wa_id):
    msgs = list(collection.find({"wa_id": wa_id}, {"_id": 0}))
    msgs.sort(key=lambda x: x["timestamp"])
    return jsonify(msgs)


# --- Send a message ---
@app.route("/send_message", methods=["POST"])
def send_message():
    data = request.json
    msg = {
        "wa_id": data["wa_id"],
        "text": data["text"],
        "timestamp": int(time.time()),
        "from": "me",
        "status": "sent",
        "meta_msg_id": f"local-{int(time.time())}"
    }
    collection.insert_one(msg)
    print(f"📤 Sent message to {data['wa_id']}: {data['text']}")
    return jsonify({"message": "Message stored"}), 200


if __name__ == "__main__":
    # 🚀 Auto-run payload processing at startup
    process_payloads_from_disk()
    app.run(debug=True)
