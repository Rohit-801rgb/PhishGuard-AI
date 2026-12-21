import os
import pandas as pd
from email import policy
from email.parser import BytesParser

folders = {
    "ham": "dataset/easy_ham",
    "spam": "dataset/spam"
}

data = []

def get_email_body(msg):
    body = ""

    if msg.is_multipart():
        for part in msg.walk():
            if part.get_content_type() == "text/plain":
                try:
                    body += part.get_content()
                except Exception:
                    pass
    else:
        if msg.get_content_type() == "text/plain":
            try:
                body = msg.get_content()
            except Exception:
                pass

    return body

for label, folder in folders.items():
    for filename in os.listdir(folder):
        path = os.path.join(folder, filename)

        if not os.path.isfile(path):
            continue

        try:
            with open(path, "rb") as f:
                msg = BytesParser(policy=policy.default).parse(f)

            subject = str(msg["subject"] or "")
            body = get_email_body(msg)

            data.append({
                "label": label,
                "subject": subject,
                "body": body
            })

        except Exception:
            continue

df = pd.DataFrame(data)

df.to_csv("dataset/email_dataset.csv", index=False)

print("Email dataset created successfully!")
print("Total emails:", len(df))
print("\nLabel distribution:")
print(df["label"].value_counts())
print("\nFirst 3 emails:")
print(df[["label", "subject", "body"]].head(3))