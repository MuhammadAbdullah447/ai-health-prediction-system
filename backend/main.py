from fastapi import FastAPI, HTTPException, Depends, Header, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import List, Optional
import datetime
import joblib
import os
import pandas as pd
import numpy as np

from database import users_collection, predictions_collection, get_user_by_email, create_user, save_prediction, get_user_history
from auth import get_password_hash, verify_password, create_access_token, decode_access_token
from chatbot import chatbot
from api_hospitals import get_nearby_hospitals
from api_medicine import get_medicine_suggestions
from ml_model import train_and_evaluate_models

app = FastAPI(title="AI Health Prediction System API")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load ML models and encoders
MODEL_DIR = os.path.dirname(__file__)
all_models = {}
label_encoder = None
symptom_columns = []

def load_resources():
    global all_models, label_encoder, symptom_columns
    try:
        model_names = ['Random Forest', 'SVM', 'Logistic Regression', 'Decision Tree']
        
        # Check if models exist, if not train them
        if not os.path.exists(os.path.join(MODEL_DIR, 'best_model.pkl')):
            print("Models not found. Training models...")
            train_and_evaluate_models()
        
        # Load each model
        for name in model_names:
            filename = f"{name.lower().replace(' ', '_')}_model.pkl"
            path = os.path.join(MODEL_DIR, filename)
            if os.path.exists(path):
                all_models[name] = joblib.load(path)
        
        label_encoder = joblib.load(os.path.join(MODEL_DIR, 'label_encoder.pkl'))
        
        # Get symptom columns from CSV (only numeric ones)
        train_path = os.path.join(MODEL_DIR, '..', 'data', 'train_disease.csv')
        df = pd.read_csv(train_path)
        # Drop completely empty columns and select only numeric columns (symptoms)
        df = df.dropna(axis=1, how='all')
        symptom_columns = df.select_dtypes(include=[np.number]).columns.tolist()
        print("Resources loaded successfully.")
    except Exception as e:
        print(f"Error loading resources: {e}")

@app.on_event("startup")
async def startup_event():
    load_resources()

# Models for Request/Response
class UserSignup(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class PredictionRequest(BaseModel):
    symptoms: List[int] # 132 binary values

# Dependency for authentication
async def get_current_user(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    token = authorization.split(" ")[1]
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    
    return payload

@app.post("/auth/signup")
async def signup(user: UserSignup):
    if get_user_by_email(user.email):
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_dict = {
        "username": user.username,
        "email": user.email,
        "password_hash": get_password_hash(user.password),
        "created_at": datetime.datetime.utcnow()
    }
    create_user(user_dict)
    return {"message": "User registered successfully"}

@app.post("/auth/login")
async def login(user: UserLogin):
    db_user = get_user_by_email(user.email)
    if not db_user or not verify_password(user.password, db_user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token(data={"sub": str(db_user["_id"]), "email": db_user["email"], "username": db_user["username"]})
    return {"access_token": access_token, "token_type": "bearer", "username": db_user["username"]}

@app.get("/symptoms")
async def get_symptoms():
    return {"symptoms": symptom_columns}

@app.post("/predict")
async def predict(req: PredictionRequest, user: dict = Depends(get_current_user)):
    if not all_models or not label_encoder:
        raise HTTPException(status_code=500, detail="ML Models not loaded")
    
    # Predict using DataFrame to include feature names and avoid warnings
    features_raw = np.array(req.symptoms).reshape(1, -1)
    features = pd.DataFrame(features_raw, columns=symptom_columns)
    
    predictions = {}
    for name, model in all_models.items():
        prediction_idx = model.predict(features)[0]
        disease = label_encoder.inverse_transform([prediction_idx])[0]
        
        # Confidence if available
        confidence = 1.0
        if hasattr(model, "predict_proba"):
            probabilities = model.predict_proba(features)
            confidence = float(np.max(probabilities))
        
        predictions[name] = {
            "disease": disease,
            "confidence": confidence
        }
    
    # Use the first model (usually Random Forest or SVM) as the "primary" for history
    # Or just use the one with highest confidence
    best_pred_name = max(predictions, key=lambda k: predictions[k]['confidence'])
    primary_disease = predictions[best_pred_name]['disease']
    primary_confidence = predictions[best_pred_name]['confidence']
    
    # Save to history
    prediction_record = {
        "user_id": user["sub"],
        "timestamp": datetime.datetime.utcnow(),
        "symptoms": [symptom_columns[i] for i, v in enumerate(req.symptoms) if v == 1],
        "predicted_disease": primary_disease,
        "confidence": primary_confidence,
        "all_predictions": predictions
    }
    save_prediction(prediction_record)
    
    return {
        "predictions": predictions,
        "primary": {
            "disease": primary_disease,
            "confidence": primary_confidence
        }
    }

@app.get("/history")
async def history(user: dict = Depends(get_current_user)):
    user_history = get_user_history(user["sub"])
    # Convert ObjectId and datetime for JSON serialization
    for item in user_history:
        item["_id"] = str(item["_id"])
        item["timestamp"] = item["timestamp"].isoformat()
    return user_history

@app.get("/hospitals")
async def hospitals(location: str):
    data = await get_nearby_hospitals(location)
    return data

@app.get("/medicine")
async def medicine(disease: str):
    data = await get_medicine_suggestions(disease)
    return data

@app.post("/chatbot")
async def chat(message: str = Body(..., embed=True)):
    response = chatbot.get_response(message)
    return {"reply": response}

@app.get("/analytics/models")
async def get_model_analytics():
    results_path = os.path.join(MODEL_DIR, 'model_results.pkl')
    if not os.path.exists(results_path):
        train_and_evaluate_models()
    
    results = joblib.load(results_path)
    return results

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
