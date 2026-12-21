
import pandas as pd
from feature_extractor import extract_features

df = pd.read_csv("dataset/PhiUSIIL_Phishing_URL_Dataset.csv")

columns = [
    "URLLength",
    "DomainLength",
    "IsDomainIP",
    "TLDLength",
    "NoOfSubDomain",
    "NoOfLettersInURL",
    "NoOfDegitsInURL",
    "IsHTTPS",
    "TLD"
]

for _, row in df[df["label"] == 1].head(5).iterrows():
    extracted = extract_features(row["URL"])

    print("\nURL:", row["URL"])

    print("\nFeature              Original    Extracted")

    for col in columns:
        print(
            f"{col:22} {str(row[col]):12} {str(extracted[col])}"
        )
