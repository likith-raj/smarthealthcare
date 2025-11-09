const express = require('express');
const path = require('path');

const app = express();
const PORT = 5000;

// Direct path to your public folder
const publicDir = path.join(__dirname, 'public');

app.use(express.json());
app.use(express.static(publicDir));

// Root route directly serves home.html
app.get('/', (req, res) => {
    res.sendFile(path.join(publicDir, 'home.html'));
});

// Serve only allowed HTML pages directly
app.get('/:pageName', (req, res) => {
    const page = req.params.pageName;
    const allowedPages = [
        'dashboard', 'home', 'overview', 'patient', 'health', 'disease-trend'
    ];
    
    if (allowedPages.includes(page)) {
        res.sendFile(path.join(publicDir, `${page}.html`));
    } else {
        res.status(404).send('Page not found');
    }
});

// ML Prediction API Endpoint
app.post('/api/predict', (req, res) => {
    const patientData = req.body;
    
    // Validate medical data
    const validation = validateMedicalData(patientData);
    if (!validation.valid) {
        return res.status(400).json({ error: validation.errors });
    }
    
    // Use JavaScript prediction
    const prediction = predictRiskJS(patientData);
    
    // Add medical disclaimer
    prediction.disclaimer = "For demonstration purposes only. Not for clinical use.";
    prediction.timestamp = new Date().toISOString();
    
    res.json(prediction);
});

// Medical data validation
function validateMedicalData(data) {
    const errors = [];
    
    if (!data.age || data.age < 0 || data.age > 120) errors.push('Invalid age');
    if (!data.bp || data.bp < 50 || data.bp > 250) errors.push('Invalid blood pressure');
    if (!data.heartRate || data.heartRate < 30 || data.heartRate > 200) errors.push('Invalid heart rate');
    if (!data.bmi || data.bmi < 10 || data.bmi > 60) errors.push('Invalid BMI');
    
    return {
        valid: errors.length === 0,
        errors: errors
    };
}

// JavaScript-based risk prediction
function predictRiskJS(patientData) {
    let riskScore = 0;
    let factors = [];
    
    // Age factor
    if (patientData.age > 60) {
        riskScore += 30;
        factors.push("Age > 60: +30");
    } else if (patientData.age > 45) {
        riskScore += 15;
        factors.push("Age 45-60: +15");
    }
    
    // Blood pressure factor
    if (patientData.bp > 140) {
        riskScore += 25;
        factors.push(`BP ${patientData.bp}mmHg: +25`);
    } else if (patientData.bp > 130) {
        riskScore += 15;
        factors.push(`BP ${patientData.bp}mmHg: +15`);
    }
    
    // Cholesterol factor
    if (patientData.cholesterol === 'very_high') {
        riskScore += 30;
        factors.push("Very High Cholesterol: +30");
    } else if (patientData.cholesterol === 'high') {
        riskScore += 20;
        factors.push("High Cholesterol: +20");
    }
    
    // BMI factor
    if (patientData.bmi > 30) {
        riskScore += 20;
        factors.push(`BMI ${patientData.bmi}: +20`);
    } else if (patientData.bmi > 25) {
        riskScore += 10;
        factors.push(`BMI ${patientData.bmi}: +10`);
    }

    // Heart rate factor
    if (patientData.heartRate > 90) {
        riskScore += 15;
        factors.push(`Heart Rate ${patientData.heartRate}bpm: +15`);
    } else if (patientData.heartRate > 80) {
        riskScore += 8;
        factors.push(`Heart Rate ${patientData.heartRate}bpm: +8`);
    }

    // Determine risk level
    let riskLevel, condition, confidence;
    
    if (riskScore >= 70) {
        riskLevel = 'High';
        condition = 'Critical Cardiovascular Risk';
        confidence = 85 + Math.random() * 15;
    } else if (riskScore >= 40) {
        riskLevel = 'Medium';
        condition = 'Moderate Health Risk';
        confidence = 75 + Math.random() * 20;
    } else {
        riskLevel = 'Low';
        condition = 'Healthy / Low Risk';
        confidence = 90 + Math.random() * 10;
    }

    return {
        riskLevel,
        condition,
        confidence: Math.round(confidence * 10) / 10,
        riskScore: Math.min(100, riskScore),
        factors
    };
}

app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log('✅ Direct access enabled - No login required');
    console.log('🏠 Home: http://localhost:5000/');
    console.log('📊 Dashboard: http://localhost:5000/dashboard');
    console.log('👨‍⚕️ Patient Analysis: http://localhost:5000/patient');
    console.log('🤖 ML API: http://localhost:5000/api/predict');
    console.log('✅ No database - Everything works!');
});