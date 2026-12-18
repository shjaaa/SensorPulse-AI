import csv
from io import StringIO
from fastapi.responses import StreamingResponse
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime

from anomaly_detection import (
    detect_latest_anomaly,
    analyze_historical_anomalies,
    get_historical_anomalies,
)

from database import create_table, insert_reading, get_all_readings

app = FastAPI(title="SensorPulse AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    create_table()
    print("SensorPulse AI database initialized!")


class SensorData(BaseModel):
    temperature: float
    humidity: float
    ds18b20_temperature: float | None = None


@app.get("/")
def home():
    return {"message": "SensorPulse AI Backend Running", "database": "Connected"}


@app.post("/sensor-data")
def receive_sensor_data(data: SensorData):
    status = "NORMAL"
    alerts = []

    if data.temperature > 30 or data.temperature < 10:
        status = "WARNING"
        alerts.append("Unusual DHT11 temperature")

    if data.humidity > 80:
        status = "WARNING"
        alerts.append("High humidity")

    temperature_difference = None

    if data.ds18b20_temperature is not None:
        temperature_difference = abs(data.temperature - data.ds18b20_temperature)

        if temperature_difference > 3:
            status = "WARNING"
            alerts.append("Possible temperature sensor disagreement")
    else:
        alerts.append("DS18B20 data unavailable")

    timestamp = datetime.now().isoformat()

    insert_reading(data.temperature, data.humidity, status, data.ds18b20_temperature)

    result = {
        "temperature": data.temperature,
        "humidity": data.humidity,
        "ds18b20_temperature": data.ds18b20_temperature,
        "temperature_difference": (
            round(temperature_difference, 2)
            if temperature_difference is not None
            else None
        ),
        "status": status,
        "alerts": alerts,
        "timestamp": timestamp,
    }

    print("Saved to database:", result)

    return {
        "success": True,
        "message": "Sensor data saved successfully",
        "data": result,
    }


@app.get("/history")
def sensor_history(limit: int = Query(default=100, ge=1, le=1000)):
    readings = get_all_readings(limit)

    return {"success": True, "total_records": len(readings), "readings": readings}


@app.get("/anomalies")
def sensor_anomalies():
    readings = get_all_readings(1000)
    result = detect_latest_anomaly(readings)

    return {"success": True, "data": result}


@app.get("/anomaly-statistics")
def anomaly_statistics():
    readings = get_all_readings(1000)
    result = analyze_historical_anomalies(readings)

    return {"success": True, "data": result}


@app.get("/anomaly-history")
def anomaly_history():
    readings = get_all_readings(1000)
    anomalies = get_historical_anomalies(readings)

    return {"success": True, "count": len(anomalies), "data": anomalies}


@app.get("/device-status")
def device_status():
    readings = get_all_readings(1)

    if not readings:
        return {
            "device_online": False,
            "status": "OFFLINE",
            "message": "No sensor readings received.",
        }

    latest = readings[0]
    last_reading_time = datetime.fromisoformat(latest["timestamp"])

    seconds_ago = (datetime.now() - last_reading_time).total_seconds()

    is_online = seconds_ago <= 15

    return {
        "device_online": is_online,
        "status": "ONLINE" if is_online else "OFFLINE",
        "last_seen_seconds": round(seconds_ago, 1),
    }


@app.get("/export-csv")
def export_csv():
    readings = get_all_readings(1000)

    output = StringIO()
    writer = csv.writer(output)

    writer.writerow(
        [
            "ID",
            "Temperature (C)",
            "Humidity (%)",
            "DS18B20 Temperature (C)",
            "Status",
            "Timestamp",
        ]
    )

    for reading in readings:
        writer.writerow(
            [
                reading.get("id", ""),
                reading.get("temperature", ""),
                reading.get("humidity", ""),
                reading.get("ds18b20_temperature", ""),
                reading.get("status", ""),
                reading.get("timestamp", ""),
            ]
        )

    output.seek(0)

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition": "attachment; filename=SensorPulse_readings.csv"
        },
    )
