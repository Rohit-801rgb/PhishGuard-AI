# PhishGuard AI 🛡️

PhishGuard AI is a machine learning-based project that helps detect phishing URLs, suspicious SMS messages and fraudulent emails.

The project uses machine learning models and a simple web interface to help users identify potential online threats.

## Features

### 1. URL Detection
- Checks URLs for possible phishing activity.
- Uses a Random Forest model.
- Includes trusted-domain checking.
- Detects some brand impersonation attempts.

### 2. SMS Detection
- Checks SMS messages for spam and fraud.
- Uses TF-IDF and Logistic Regression.
- Displays prediction and risk level.

### 3. Email Detection
- Checks email subject and body.
- Identifies suspicious and spam emails.
- Uses TF-IDF and Logistic Regression.
- Displays prediction, risk score and risk level.

### 4. Dashboard
- Three scanners in one application.
- Displays detection results.
- Shows recent scanning activity during the session.

## Technologies Used

**Frontend**
- React.js
- Tailwind CSS
- Vite

**Backend**
- Python
- FastAPI
- Uvicorn

**Machine Learning**
- Scikit-learn
- Pandas
- NumPy
- Joblib

## Datasets Used

  | Module | Dataset |

| URL Detection | PhiUSIIL Phishing URL Dataset |
| SMS Detection | UCI SMS Spam Collection |
| Email Detection | SpamAssassin Public Corpus |

## Model Performance
| Model | Algorithm | Accuracy |

| URL Detection | Random Forest | 99.08% |
| SMS Detection | Logistic Regression | 97.67% |
| Email Detection | Logistic Regression | 98.67% |

These results are from the project's test datasets.

## Clone the Repository


git clone https://github.com/Rohit-801rgb/PhishGuard-AI.git
cd PhishGuard-AI


**PhishGuard AI — A simple step towards safer digital communication.**
