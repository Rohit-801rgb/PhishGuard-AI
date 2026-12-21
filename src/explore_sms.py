import pandas as pd

df = pd.read_csv(
    "dataset/SMSSpamCollection",
    sep="\t",
    header=None,
    names=["label", "message"]
)

print("Total messages:", len(df))

print("\nLabel distribution:")
print(df["label"].value_counts())

print("\nFirst 5 messages:")
print(df.head())
df.to_csv("dataset/sms_dataset.csv", index=False)