
import joblib
import pandas as pd

model = joblib.load("models/phishing_detector.joblib")

features = model.named_steps["preprocessor"].get_feature_names_out()
importance = model.named_steps["classifier"].feature_importances_

result = pd.DataFrame({
    "Feature": features,
    "Importance": importance
})

result = result.sort_values(by="Importance", ascending=False)

print("\nTop 15 Important Features:")
print(result.head(15).to_string(index=False))
