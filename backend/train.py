import os
import json
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, confusion_matrix

def train_and_evaluate_model():
    # Paths
    base_dir = os.path.dirname(os.path.abspath(__file__))
    dataset_path = os.path.join(base_dir, '..', 'dataset', 'machine_telemetry.csv')
    model_dir = os.path.join(base_dir, '..', 'models')
    os.makedirs(model_dir, exist_ok=True)
    
    model_path = os.path.join(model_dir, 'model.pkl')
    metrics_path = os.path.join(model_dir, 'metrics.json')
    
    # Load dataset
    df = pd.read_csv(dataset_path)
    
    # Preprocess
    features = ['Temperature', 'Vibration', 'Pressure', 'Running_Hours', 'Current', 'Humidity']
    X = df[features]
    y = df['Health_Label']
    
    # Split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    # Train Random Forest Classifier
    model = RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42)
    model.fit(X_train, y_train)
    
    # Predict
    y_pred = model.predict(X_test)
    
    # Metrics
    accuracy = accuracy_score(y_test, y_pred)
    precision, recall, f1, _ = precision_recall_fscore_support(y_test, y_pred, average='weighted')
    
    # Confusion Matrix
    labels = ['Healthy', 'Warning', 'Failure']
    cm = confusion_matrix(y_test, y_pred, labels=labels)
    
    # Feature Importances
    importances = model.feature_importances_
    feature_imp = {features[i]: float(importances[i]) for i in range(len(features))}
    # Sort feature importances descending
    feature_imp = dict(sorted(feature_imp.items(), key=lambda item: item[1], reverse=True))
    
    # Save Model
    joblib.dump(model, model_path)
    print(f"Model saved successfully to: {model_path}")
    
    # Save Metrics
    metrics = {
        'accuracy': float(accuracy),
        'precision': float(precision),
        'recall': float(recall),
        'f1_score': float(f1),
        'confusion_matrix': {
            'labels': labels,
            'matrix': cm.tolist()
        },
        'feature_importances': feature_imp
    }
    
    with open(metrics_path, 'w') as f:
        json.dump(metrics, f, indent=4)
    print(f"Metrics saved successfully to: {metrics_path}")
    
    print("\nTraining Summary:")
    print(f"Accuracy: {accuracy:.4f}")
    print(f"F1 Score (Weighted): {f1:.4f}")
    print("Feature Importances:", feature_imp)

if __name__ == '__main__':
    train_and_evaluate_model()
