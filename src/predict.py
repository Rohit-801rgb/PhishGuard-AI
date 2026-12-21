
import joblib
import pandas as pd

model = joblib.load("models/phishing_detector.joblib")

url_data = {
    "URLLength": 30,
    "DomainLength": 15,
    "IsDomainIP": 0,
    "URLSimilarityIndex": 90.0,
    "CharContinuationRate": 0.8,
    "TLDLegitimateProb": 0.5,
    "URLCharProb": 0.05,
    "TLDLength": 3,
    "NoOfSubDomain": 1,
    "HasObfuscation": 0,
    "NoOfObfuscatedChar": 0,
    "ObfuscationRatio": 0.0,
    "NoOfLettersInURL": 20,
    "LetterRatioInURL": 0.67,
    "NoOfDegitsInURL": 2,
    "DegitRatioInURL": 0.07,
    "NoOfEqualsInURL": 0,
    "NoOfQMarkInURL": 0,
    "NoOfAmpersandInURL": 0,
    "NoOfOtherSpecialCharsInURL": 2,
    "SpacialCharRatioInURL": 0.07,
    "IsHTTPS": 1,
    "TLD": "com"
}

input_df = pd.DataFrame([url_data])

prediction = model.predict(input_df)[0]
probability = model.predict_proba(input_df)[0]

if prediction == 0:
    print("Result: PHISHING")
else:
    print("Result: LEGITIMATE")

print("Phishing probability:", round(probability[0] * 100, 2), "%")
print("Legitimate probability:", round(probability[1] * 100, 2), "%")
