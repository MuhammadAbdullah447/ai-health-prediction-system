# AI Health Prediction System

A production-ready full-stack web application for health prediction using machine learning.

## Features
- **User Authentication**: Secure signup and login with JWT.
- **Disease Prediction**: 132 symptom selection with multiple ML classifier analysis (Random Forest, SVM, Logistic Regression, Decision Tree).
- **History Tracking**: Store and view past predictions in MongoDB.
- **Nearby Hospitals**: Integration with OpenStreetMap (Nominatim).
- **Medicine Suggestions**: Integration with OpenFDA.
- **AI Chatbot**: Rule-based chatbot for quick health queries.
- **Analytics Dashboard**: Performance metrics and comparison charts for all trained models.
- **PDF Reports**: Downloadable classifier performance reports.

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Chart.js, Framer Motion.
- **Backend**: FastAPI (Python), MongoDB.
- **ML**: Scikit-Learn (Random Forest, SVM, etc.).

## Setup Instructions

### Prerequisites
1. **Python 3.9+**
2. **Node.js 18+**
3. **MongoDB** (Running on `localhost:27017`)

### Running the Application
1. Clone the repository.
2. Ensure MongoDB is running.
3. Run the orchestration script:
   ```bash
   python run.py
   ```
   This will:
   - Train the ML models if not already present.
   - Install backend dependencies.
   - Install frontend dependencies.
   - Start the FastAPI server (Port 8000).
   - Start the React dev server (Port 5173).

## API Endpoints
- `POST /auth/signup`: Register user
- `POST /auth/login`: Login and get JWT
- `GET /symptoms`: List all symptoms
- `POST /predict`: Predict disease from symptoms
- `GET /history`: Get user prediction history
- `GET /hospitals`: Search nearby hospitals
- `GET /medicine`: Search medicine indications
- `POST /chatbot`: Chat with rule-based assistant
- `GET /analytics/models`: Get model performance data
