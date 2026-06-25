from pymongo import MongoClient
import os

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
client = MongoClient(MONGO_URI)
db = client.health_prediction_db

users_collection = db.users
predictions_collection = db.predictions

def get_user_by_email(email: str):
    return users_collection.find_one({"email": email})

def create_user(user_data: dict):
    return users_collection.insert_one(user_data)

def save_prediction(prediction_data: dict):
    return predictions_collection.insert_one(prediction_data)

def get_user_history(user_id: str):
    return list(predictions_collection.find({"user_id": user_id}).sort("timestamp", -1))
