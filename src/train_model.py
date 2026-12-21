
import pandas as pd
import joblib
import tldextract
import os

from feature_extractor import extract_features

from sklearn.model_selection import StratifiedGroupKFold
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier

from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    accuracy_score
)

print("Loading dataset...")

df = pd.read_csv("dataset/PhiUSIIL_Phishing_URL_Dataset.csv")

print("Extracting features from URLs...")

X = pd.DataFrame(
    df["URL"].apply(extract_features).tolist()
)

y = df["label"]

print("Extracting registered domains...")

extractor = tldextract.TLDExtract(suffix_list_urls=())

groups = df["URL"].apply(
    lambda url: (
        (lambda d: d.domain + "." + d.suffix if d.suffix else d.domain)(
            extractor(url)
        )
    )
)

print("Splitting data by domain...")

splitter = StratifiedGroupKFold(
    n_splits=5,
    shuffle=True,
    random_state=42
)

train_idx, test_idx = next(
    splitter.split(X, y, groups)
)

X_train = X.iloc[train_idx]
X_test = X.iloc[test_idx]

y_train = y.iloc[train_idx]
y_test = y.iloc[test_idx]

train_domains = set(groups.iloc[train_idx])
test_domains = set(groups.iloc[test_idx])

domain_overlap = len(train_domains & test_domains)

print("\nTraining samples:", len(X_train))
print("Testing samples:", len(X_test))
print("Training domains:", len(train_domains))
print("Testing domains:", len(test_domains))
print("Domain overlap:", domain_overlap)

categorical_features = ["TLD"]

preprocessor = ColumnTransformer([
    ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_features)
], remainder="passthrough")

model = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", RandomForestClassifier(
        n_estimators=200,
        random_state=42,
        class_weight="balanced",
        n_jobs=-1
    ))
])

print("\nTraining model...")

model.fit(X_train, y_train)

predictions = model.predict(X_test)

accuracy = accuracy_score(y_test, predictions)

report = classification_report(
    y_test,
    predictions,
    labels=[0, 1],
    target_names=["Phishing", "Legitimate"],
    output_dict=True,
    zero_division=0
)

report_text = classification_report(
    y_test,
    predictions,
    labels=[0, 1],
    target_names=["Phishing", "Legitimate"],
    zero_division=0
)

cm = confusion_matrix(
    y_test,
    predictions,
    labels=[0, 1]
)

print("\nAccuracy:", accuracy * 100, "%")

print("\nClassification Report:")
print(report_text)

print("\nConfusion Matrix:")
print(cm)

os.makedirs("reports", exist_ok=True)

print("\nGenerating evaluation report...")

with open("reports/url_evaluation_report.txt", "w") as f:

    f.write("PHISHGUARD AI - URL MODEL EVALUATION REPORT\n")
    f.write("=" * 50 + "\n\n")

    f.write("Model: Random Forest Classifier\n")
    f.write("Dataset: PhiUSIIL Phishing URL Dataset\n")
    f.write("Train-Test Split: Domain-separated (StratifiedGroupKFold)\n\n")

    f.write(f"Training Samples: {len(X_train)}\n")
    f.write(f"Testing Samples: {len(X_test)}\n")
    f.write(f"Training Domains: {len(train_domains)}\n")
    f.write(f"Testing Domains: {len(test_domains)}\n")
    f.write(f"Domain Overlap: {domain_overlap}\n\n")

    f.write(f"Accuracy: {accuracy * 100:.2f}%\n\n")

    f.write("CLASSIFICATION REPORT\n")
    f.write("-" * 50 + "\n")
    f.write(report_text)

    f.write("\n\nCONFUSION MATRIX\n")
    f.write("-" * 50 + "\n")
    f.write(str(cm))

    f.write("\n\nMETRICS SUMMARY\n")
    f.write("-" * 50 + "\n")

    for name in ["Phishing", "Legitimate", "macro avg", "weighted avg"]:
        f.write(f"\n{name}:\n")
        f.write(f"Precision: {report[name]['precision']:.4f}\n")
        f.write(f"Recall: {report[name]['recall']:.4f}\n")
        f.write(f"F1-score: {report[name]['f1-score']:.4f}\n")

cm_df = pd.DataFrame(
    cm,
    index=["Actual Phishing", "Actual Legitimate"],
    columns=["Predicted Phishing", "Predicted Legitimate"]
)

cm_df.to_csv("reports/url_confusion_matrix.csv")

joblib.dump(model, "models/phishing_detector.joblib")

print("\nModel saved successfully!")
print("Evaluation report saved: reports/url_evaluation_report.txt")
print("Confusion matrix saved: reports/url_confusion_matrix.csv")
