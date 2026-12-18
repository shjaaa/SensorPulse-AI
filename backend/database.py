
import sqlite3
from datetime import datetime

DATABASE_NAME = "sensorpulse.db"


def get_connection():
    conn = sqlite3.connect(DATABASE_NAME)
    conn.row_factory = sqlite3.Row
    return conn


def create_table():
    conn = get_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS sensor_readings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            temperature REAL NOT NULL,
            humidity REAL NOT NULL,
            ds18b20_temperature REAL,
            status TEXT NOT NULL,
            timestamp TEXT NOT NULL
        )
    """)

    columns = [
        row["name"]
        for row in conn.execute(
            "PRAGMA table_info(sensor_readings)"
        ).fetchall()
    ]

    if "ds18b20_temperature" not in columns:
        conn.execute("""
            ALTER TABLE sensor_readings
            ADD COLUMN ds18b20_temperature REAL
        """)

    conn.commit()
    conn.close()


def insert_reading(
    temperature,
    humidity,
    status,
    ds18b20_temperature=None
):
    conn = get_connection()
    timestamp = datetime.now().isoformat()

    conn.execute("""
        INSERT INTO sensor_readings
        (temperature, humidity, ds18b20_temperature, status, timestamp)
        VALUES (?, ?, ?, ?, ?)
    """, (
        temperature,
        humidity,
        ds18b20_temperature,
        status,
        timestamp
    ))

    conn.commit()
    conn.close()


def get_all_readings(limit=100):
    conn = get_connection()

    cursor = conn.execute("""
        SELECT * FROM sensor_readings
        ORDER BY id DESC
        LIMIT ?
    """, (limit,))

    readings = [dict(row) for row in cursor.fetchall()]

    conn.close()
    return readings
