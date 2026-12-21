import joblib

model = joblib.load("models/sms_detector.joblib")

while True:
    message = input("\nEnter SMS (or type exit): ")

    if message.lower() == "exit":
        break

    prediction = model.predict([message])[0]
    probabilities = model.predict_proba([message])[0]

    classes = list(model.classes_)
    spam_index = classes.index("spam")

    risk_score = probabilities[spam_index] * 100

    print("\n----- PhishGuard AI Result -----")

    if prediction == "spam":
        print("Result: SPAM / FRAUD")
    else:
        print("Result: LEGITIMATE")

    print("Risk Score:", round(risk_score, 2), "%")

if risk_score <= 30:
    print("Risk Level: LOW")
elif risk_score <= 60:
    print("Risk Level: MEDIUM")
else:
    print("Risk Level: HIGH")