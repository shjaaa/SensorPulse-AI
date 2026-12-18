from database import get_all_readings
from anomaly_detection import detect_latest_anomaly

readings = get_all_readings(1000)

result = detect_latest_anomaly(readings)

print("\n--- SENSORPULSE AI ANOMALY DETECTION ---")
for key, value in result.items():
    print(f"{key}: {value}")