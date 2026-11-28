"""Flask app: Password Strength Checker using the trained LightGBM pipeline."""

import os

import joblib
import pandas as pd
from flask import Flask, jsonify, render_template, request

from features import extract_features

MODEL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                          "password_strength_model.pkl")

LABELS = {0: "Weak", 1: "Medium", 2: "Strong"}

app = Flask(__name__)
model = joblib.load(MODEL_PATH)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():
    password = (request.get_json(silent=True) or {}).get("password", "")
    if not password:
        return jsonify({"error": "Password is empty"}), 400

    row = pd.DataFrame([extract_features(password)])
    proba = model.predict_proba(row)[0]
    cls = int(proba.argmax())

    return jsonify({
        "strength": cls,               # 0 = Weak, 1 = Medium, 2 = Strong
        "label": LABELS[cls],
        "confidence": round(float(proba[cls]) * 100, 1),
        "probabilities": {LABELS[i]: round(float(p) * 100, 1)
                          for i, p in enumerate(proba)},
    })


if __name__ == "__main__":
    app.run(debug=True)
