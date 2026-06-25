import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
from sklearn.preprocessing import LabelEncoder
import joblib
import os

def train_and_evaluate_models():
    # Load datasets
    train_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'train_disease.csv')
    test_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'test_disease.csv')
    
    train_data = pd.read_csv(train_path)
    test_data = pd.read_csv(test_path)
    
    # Drop completely empty columns (often caused by trailing commas)
    train_data = train_data.dropna(axis=1, how='all')
    test_data = test_data.dropna(axis=1, how='all')
    
    # Preprocessing
    # Ensure we only take binary symptom columns for X
    X_train = train_data.iloc[:, :-1]
    y_train = train_data.iloc[:, -1]
    X_test = test_data.iloc[:, :-1]
    y_test = test_data.iloc[:, -1]
    
    # If the last column of X is still not numeric, it might be the disease column
    # because of an extra column. Let's fix this by selecting only numeric columns for X
    # and the last column for y.
    X_train = X_train.select_dtypes(include=[np.number])
    X_test = X_test.select_dtypes(include=[np.number])
    
    le = LabelEncoder()
    y_train_encoded = le.fit_transform(y_train)
    y_test_encoded = le.transform(y_test)
    
    # Define classifiers
    classifiers = {
        'Random Forest': RandomForestClassifier(n_estimators=100, random_state=42),
        'SVM': SVC(probability=True, random_state=42),
        'Logistic Regression': LogisticRegression(max_iter=1000, random_state=42),
        'Decision Tree': DecisionTreeClassifier(random_state=42)
    }
    
    results = {}
    best_accuracy = 0
    best_model_name = ""
    best_model = None
    
    for name, clf in classifiers.items():
        clf.fit(X_train, y_train_encoded)
        y_pred = clf.predict(X_test)
        
        accuracy = accuracy_score(y_test_encoded, y_pred)
        precision = precision_score(y_test_encoded, y_pred, average='macro', zero_division=0)
        recall = recall_score(y_test_encoded, y_pred, average='macro', zero_division=0)
        f1 = f1_score(y_test_encoded, y_pred, average='macro', zero_division=0)
        
        results[name] = {
            'accuracy': accuracy,
            'precision': precision,
            'recall': recall,
            'f1_score': f1
        }
        
        # Save each model
        model_filename = f"{name.lower().replace(' ', '_')}_model.pkl"
        joblib.dump(clf, os.path.join(os.path.dirname(__file__), model_filename))
        
        if accuracy > best_accuracy:
            best_accuracy = accuracy
            best_model_name = name
            best_model = clf
            
    # Save label encoder
    joblib.dump(le, os.path.join(os.path.dirname(__file__), 'label_encoder.pkl'))
    
    # Save best model
    if best_model:
        joblib.dump(best_model, os.path.join(os.path.dirname(__file__), 'best_model.pkl'))
        
    # Save results summary for analytics
    joblib.dump(results, os.path.join(os.path.dirname(__file__), 'model_results.pkl'))
    
    return results, best_model_name

if __name__ == "__main__":
    results, best_name = train_and_evaluate_models()
    print(f"Training complete. Best model: {best_name}")
    for name, metrics in results.items():
        print(f"{name}: Accuracy={metrics['accuracy']:.4f}")
