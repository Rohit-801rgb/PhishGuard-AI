
import joblib
import pandas as pd

from feature_extractor import extract_features

# Load trained model
model = joblib.load("models/phishing_detector.joblib")

# Get URL from user
url = input("Enter URL to check: ")

try:
    # Extract URL features
    features = extract_features(url)

    # Convert features into DataFrame
    input_data = pd.DataFrame([features])

    # Predict
    prediction = model.predict(input_data)[0]
    probability = model.predict_proba(input_data)[0]

    print("\n========== PhishGuard AI ==========")

    if prediction == 0:
        print("Result: PHISHING")
    else:
        print("Result: LEGITIMATE")

    print("Phishing probability:", round(probability[0] * 100, 2), "%")
    print("Legitimate probability:", round(probability[1] * 100, 2), "%")

except Exception as e:
    print("Error:", e)

