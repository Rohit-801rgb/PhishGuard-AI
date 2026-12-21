import joblib

model = joblib.load("models/email_detector.joblib")

while True:
    print("\n----- PhishGuard AI Email Scanner -----")

    subject = input("\nEnter email subject (or type exit): ")

    if subject.lower() == "exit":
        break

    body = input("Enter email body: ")

    email_text = "Subject: " + subject + " " + body

    prediction = model.predict([email_text])[0]
    probabilities = model.predict_proba([email_text])[0]

    classes = list(model.classes_)
    spam_index = classes.index("spam")

    risk_score = probabilities[spam_index] * 100

    if risk_score <= 30:
        risk_level = "LOW"
    elif risk_score <= 60:
        risk_level = "MEDIUM"
    else:
        risk_level = "HIGH"

    print("\n----- PhishGuard AI Result -----")

    if prediction == "spam":
        print("Result: SPAM / SUSPICIOUS EMAIL")
    else:
        print("Result: LEGITIMATE EMAIL")

    print("Risk Score:", round(risk_score, 2), "%")
    print("Risk Level:", risk_level)