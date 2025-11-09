from flask import Flask, render_template, request, jsonify
import joblib
import numpy as np
import os
import random
import firebase_admin
from firebase_admin import credentials, firestore

app = Flask(__name__)

# Initialize Firebase (optional)
if os.path.exists("firebase-key1.json"):
    cred = credentials.Certificate("firebase-key1.json")
    firebase_admin.initialize_app(cred)
    db = firestore.client()
else:
    db = None
    print("Firebase not found. Firestore disabled.")

# Load ML model
MODEL_PATH = "model/ai_model.joblib"
if os.path.exists(MODEL_PATH):
    model = joblib.load(MODEL_PATH)
    print("Model loaded.")
else:
    model = None
    print("No ML model found. Using random predictions.")

# ---------------- ROUTES ---------------- #

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/dashboard')
def dashboard():
    return render_template('dashboard.html')

@app.route('/health')
def health():
    return render_template('health.html')

@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()
    name = data.get('name')
    age = data.get('age')
    gender = data.get('gender')
    symptoms = data.get('symptoms', "")
    conditions = data.get('conditions', "")

    try:
        # Risk calculation
        risk_levels = ['Low','Medium','High']
        if model:
            features = np.array([float(age)]).reshape(1,-1)  # Adjust features for your model
            pred = model.predict(features)[0]
            risk = risk_levels[min(pred,2)]
        else:
            risk = random.choice(risk_levels)

        # Sample hospitals with services
        hospitals = [
            {"name":"City Hospital","address":"123 Main St","contact":"9876543210","services":["Cardiology","General","COVID-19"]},
            {"name":"Sunrise Clinic","address":"45 Park Ave","contact":"9123456780","services":["Diabetes","General"]},
            {"name":"HealthCare Plus","address":"78 Lake Rd","contact":"9988776655","services":["Emergency","General"]},
            {"name":"Medico Center","address":"56 River St","contact":"9112233445","services":["Surgery","General"]},
            {"name":"Central Health","address":"22 High St","contact":"9001122334","services":["Neurology","General"]},
            {"name":"Good Health Clinic","address":"12 Oak St","contact":"9011223344","services":["Pediatrics","General"]}
        ]

        # Match patient symptoms/conditions to hospital services
        patient_inputs = (symptoms + "," + conditions).lower().split(",")
        for h in hospitals:
            h_services = [s.lower() for s in h["services"]]
            h["score"] = sum(1 for item in patient_inputs if item.strip() in h_services)

        hospitals_sorted = sorted(hospitals, key=lambda x: x["score"], reverse=True)

        return jsonify({"risk": risk, "hospitals": hospitals_sorted})

    except Exception as e:
        return jsonify({"risk":"Error","hospitals":[],"error":str(e)})

# Optional: Save patient data to Firestore
@app.route('/api/submit-health', methods=['POST'])
def submit_health():
    data = request.get_json()
    try:
        if db:
            db.collection("patient_data").document().set(data)
        return jsonify({"message":"Patient data submitted successfully!"})
    except Exception as e:
        return jsonify({"message":"Error submitting patient data.","error":str(e)})

# Optional: Contact form
@app.route('/api/contact', methods=['POST'])
def contact():
    data = request.get_json()
    name = data.get("name","")
    email = data.get("email","")
    message = data.get("message","")
    # Save locally
    try:
        with open("contact_messages.txt","a") as f:
            f.write(f"Name:{name}, Email:{email}, Message:{message}\n")
    except:
        pass
    # Save to Firestore
    try:
        if db:
            db.collection("contact_messages").document().set(data)
    except:
        pass
    return jsonify({"message":"Thank you! Your message has been received."})

if __name__ == "__main__":
    app.run(debug=True)
if __name__ == '__main__':
    import os
    port = int(os.environ.get('PORT', 10000))
    app.run(host='0.0.0.0', port=port, debug=False)