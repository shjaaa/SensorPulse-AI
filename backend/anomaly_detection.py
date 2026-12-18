import numpy as np
from sklearn.ensemble import IsolationForest

FEATURES = ["temperature", "humidity", "ds18b20_temperature"]


def get_valid_readings(readings):
    """Keep records containing all required sensor measurements."""
    valid = []

    for reading in readings:
        if all(reading.get(key) is not None for key in FEATURES):
            valid.append(reading)

    return sorted(valid, key=lambda r: r["timestamp"])


def build_features(readings):
    return np.array(
        [
            [
                float(r["temperature"]),
                float(r["humidity"]),
                float(r["ds18b20_temperature"]),
                abs(float(r["temperature"]) - float(r["ds18b20_temperature"])),
            ]
            for r in readings
        ]
    )


def create_model():
    return IsolationForest(n_estimators=150, contamination=0.02, random_state=42)


def detect_latest_anomaly(readings):

    readings = get_valid_readings(readings)

    if len(readings) < 20:
        return {
            "model": "Isolation Forest",
            "status": "COLLECTING DATA",
            "is_anomaly": False,
            "message": "At least 20 complete sensor readings are required.",
        }

    historical = readings[:-1]
    latest = readings[-1]

    X_train = build_features(historical)
    X_latest = build_features([latest])

    model = create_model()
    model.fit(X_train)

    prediction = model.predict(X_latest)[0]
    score = float(model.decision_function(X_latest)[0])

    is_anomaly = prediction == -1

    return {
        "model": "Isolation Forest",
        "status": "ANOMALY DETECTED" if is_anomaly else "NORMAL",
        "is_anomaly": bool(is_anomaly),
        "temperature": float(latest["temperature"]),
        "humidity": float(latest["humidity"]),
        "ds18b20_temperature": float(latest["ds18b20_temperature"]),
        "timestamp": latest["timestamp"],
        "anomaly_score": round(score, 5),
        "message": (
            "Unusual sensor reading detected."
            if is_anomaly
            else "Sensor reading is within the learned pattern."
        ),
    }


def analyze_historical_anomalies(readings):

    readings = get_valid_readings(readings)

    if len(readings) < 20:
        return {
            "model": "Isolation Forest",
            "status": "COLLECTING DATA",
            "total_readings": len(readings),
            "message": "At least 20 complete sensor readings are required.",
        }

    X = build_features(readings)

    model = create_model()
    model.fit(X)

    predictions = model.predict(X)

    anomaly_count = int(np.sum(predictions == -1))
    normal_count = int(np.sum(predictions == 1))

    anomaly_percentage = (anomaly_count / len(readings)) * 100

    return {
        "model": "Isolation Forest",
        "status": "ANALYSIS COMPLETE",
        "total_readings": len(readings),
        "normal_readings": normal_count,
        "anomaly_readings": anomaly_count,
        "anomaly_percentage": round(anomaly_percentage, 2),
    }


def get_historical_anomalies(readings):

    readings = get_valid_readings(readings)

    if len(readings) < 20:
        return []

    X = build_features(readings)

    model = create_model()
    model.fit(X)

    predictions = model.predict(X)
    scores = model.decision_function(X)

    anomalies = []

    for reading, prediction, score in zip(readings, predictions, scores):
        if prediction == -1:
            anomalies.append(
                {
                    "id": reading["id"],
                    "temperature": float(reading["temperature"]),
                    "humidity": float(reading["humidity"]),
                    "ds18b20_temperature": float(reading["ds18b20_temperature"]),
                    "timestamp": reading["timestamp"],
                    "anomaly_score": round(float(score), 5),
                    "status": "ANOMALY",
                }
            )

    return anomalies[::-1]
