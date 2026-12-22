
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import joblib
import pandas as pd
from urllib.parse import urlsplit

from src.feature_extractor import extract_features
from src.trusted_domains import is_trusted_domain, is_brand_impersonation

app = FastAPI(
    title="PhishGuard AI",
    description="AI-powered phishing and fraud detection API",
    version="1.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://phish-guard-14qg3uhgy-rohit-801rgbs-projects.vercel.app",
    "https://phish-guard-ai-snowy.vercel.app"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load both ML models
model = joblib.load("models/phishing_detector.joblib")
sms_model = joblib.load("models/sms_detector.joblib")
email_model = joblib.load("models/email_detector.joblib")


# Request models
class URLRequest(BaseModel):
    url: str


class SMSRequest(BaseModel):
    message: str

class EmailRequest(BaseModel):
    subject: str
    body: str

@app.get("/")
def home():
    return {
        "message": "Welcome to PhishGuard AI",
        "status": "running",
        "modules": {
            "url_detection": "active",
            "sms_detection": "active",
            "email_detection": "active"
        }
    }


# URL DETECTION
@app.post("/predict")
def predict_url(request: URLRequest):
    try:
        url = request.url.strip()

        if not url or len(url) > 2048:
            raise HTTPException(
                status_code=400,
                detail="Invalid URL length"
            )

        if not url.startswith(("http://", "https://")):
            url = "https://" + url

        parsed = urlsplit(url)

        if parsed.scheme not in ("http", "https") or not parsed.hostname:
            raise HTTPException(
                status_code=400,
                detail="Invalid URL"
            )

        hostname = parsed.hostname.lower()

        # Layer 1: Trusted domain checking
        if is_trusted_domain(hostname):
            return {
                "url": url,
                "prediction": "Legitimate",
                "detection_method": "Trusted Domain List",
                "phishing_probability": 0.0,
                "legitimate_probability": 100.0
            }

        # Layer 2: Brand impersonation detection
        if is_brand_impersonation(hostname):
            return {
                "url": url,
                "prediction": "Phishing",
                "detection_method": "Brand Impersonation Detection",
                "phishing_probability": 100.0,
                "legitimate_probability": 0.0
            }

        # Layer 3: Machine learning
        features = extract_features(url)
        input_data = pd.DataFrame([features])

        prediction = int(model.predict(input_data)[0])
        probabilities = model.predict_proba(input_data)[0]

        return {
            "url": url,
            "prediction": (
                "Phishing" if prediction == 0 else "Legitimate"
            ),
            "detection_method": "Machine Learning",
            "phishing_probability": round(
                float(probabilities[0]) * 100, 2
            ),
            "legitimate_probability": round(
                float(probabilities[1]) * 100, 2
            )
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Could not analyze this URL"
        )


# SMS DETECTION
@app.post("/predict-sms")
def predict_sms(request: SMSRequest):

    message = request.message.strip()

    if not message or len(message) > 10000:
        raise HTTPException(
            status_code=400,
            detail="Invalid message"
        )

    prediction = sms_model.predict([message])[0]
    probabilities = sms_model.predict_proba([message])[0]

    classes = list(sms_model.classes_)
    spam_index = classes.index("spam")

    risk_score = float(probabilities[spam_index]) * 100

    if risk_score <= 30:
        risk_level = "Low"
    elif risk_score <= 60:
        risk_level = "Medium"
    else:
        risk_level = "High"

    return {
        "message": message,
        "prediction": (
            "Spam / Fraud" if prediction == "spam"
            else "Legitimate"
        ),
        "risk_score": round(risk_score, 2),
        "risk_level": risk_level,
        "detection_method": "Logistic Regression"
    }

    # EMAIL DETECTION
@app.post("/predict-email")
def predict_email(request: EmailRequest):

    subject = request.subject.strip()
    body = request.body.strip()

    if not subject and not body:
        raise HTTPException(
            status_code=400,
            detail="Email subject or body is required"
        )

    if len(subject) > 1000 or len(body) > 50000:
        raise HTTPException(
            status_code=400,
            detail="Email is too long"
        )

    email_text = "Subject: " + subject + " " + body

    prediction = email_model.predict([email_text])[0]
    probabilities = email_model.predict_proba([email_text])[0]

    classes = list(email_model.classes_)
    spam_index = classes.index("spam")

    risk_score = float(probabilities[spam_index]) * 100

    if risk_score <= 30:
        risk_level = "Low"
    elif risk_score <= 60:
        risk_level = "Medium"
    else:
        risk_level = "High"

    return {
        "prediction": (
            "Spam / Suspicious Email"
            if prediction == "spam"
            else "Legitimate"
        ),
        "risk_score": round(risk_score, 2),
        "risk_level": risk_level,
        "detection_method": "Logistic Regression"
    }
