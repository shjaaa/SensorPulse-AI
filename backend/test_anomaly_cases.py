
import numpy as np
from sklearn.ensemble import IsolationForest
from database import get_all_readings

# Load real historical readings; do not insert test data.
readings = get_all_readings(1000)

if len(readings) < 20:
    print("Need at least 20 historical readings.")
    raise SystemExit

X_train = np.array([
    [float(r["temperature"]), float(r["humidity"])]
    for r in readings
])

# Train the model on existing sensor data.
model = IsolationForest(
    n_estimators=100,
    contamination=0.05,
    random_state=42
)
model.fit(X_train)

# Test cases are evaluated in memory only.
test_cases = [
    ("Normal", 23, 55),
    ("High temperature and humidity", 65, 95),
    ("Low temperature and humidity", 5, 10)
]

print("\n--- SENSORPULSE AI: SIMULATED TESTS ---")

for name, temperature, humidity in test_cases:
    sample = np.array([[temperature, humidity]])

    prediction = model.predict(sample)[0]
    score = model.decision_function(sample)[0]

    status = "ANOMALY DETECTED" if prediction == -1 else "NORMAL"

    print(f"\nTest: {name}")
    print(f"Temperature: {temperature} °C")
    print(f"Humidity: {humidity} %")
    print(f"Status: {status}")
    print(f"Anomaly score: {score:.5f}")
