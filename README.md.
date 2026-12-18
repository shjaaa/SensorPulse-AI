# SensorPulse AI
### Intelligent Multi-Sensor Data Acquisition, Monitoring & Anomaly Detection Platform

SensorPulse AI is an IoT-based sensor monitoring platform that collects real-time environmental data using an ESP32 microcontroller, stores sensor readings through a FastAPI backend, and visualizes them through a React dashboard. It also uses Machine Learning to identify unusual sensor patterns through Isolation Forest anomaly detection.

## Key Features

- **Real-Time Monitoring:** Collects temperature and humidity readings from connected sensors.
- **Multi-Sensor Integration:** Integrates DHT11 and DS18B20 temperature sensors.
- **Live Dashboard:** Displays sensor readings, historical trends and device status.
- **Machine Learning:** Uses Isolation Forest for unsupervised anomaly detection.
- **Sensor Fault Monitoring:** Rule-based detection of unusual readings and temperature disagreement.
- **Data Persistence:** Stores sensor readings in an SQLite database.
- **Data Export:** Exports historical readings in CSV format.
- **REST API:** Provides endpoints for sensor ingestion, historical data and anomaly information.

## Technology Stack

| Component | Technology |
|---|---|
| Microcontroller | ESP32 |
| Sensors | DHT11, DS18B20 |
| Firmware | Arduino / C++ |
| Backend | Python, FastAPI |
| Database | SQLite |
| Machine Learning | Scikit-learn, Isolation Forest |
| Frontend | React, Vite |
| Data Visualization | Recharts |
| HTTP Communication | REST API |

## System Architecture

```text
DHT11 + DS18B20
       |
       v
   ESP32 Board
       |
       | Wi-Fi / HTTP POST
       v
  FastAPI Backend
       |
       +------> SQLite Database
       |
       +------> Rule-Based Monitoring
       |
       +------> Isolation Forest
       |
       v
   React Dashboard
       |
       +------> Live Sensor Metrics
       +------> Historical Charts
       +------> Anomaly Monitoring
       +------> CSV Export
```

## Hardware Components

- ESP32 Dev Board (ESP-WROOM-32)
- DHT11 temperature and humidity sensor
- DS18B20 digital temperature sensor
- 0.96-inch SSD1306 OLED display
- 4.7 kΩ pull-up resistor for DS18B20
- Jumper wires and USB cable

## Sensor Connections

### DHT11

| Sensor Pin | ESP32 |
|---|---|
| VCC | 3.3V |
| DATA | GPIO 4 |
| GND | GND |

### DS18B20

| Sensor Pin | ESP32 |
|---|---|
| GND | GND |
| DATA | GPIO 16 |
| VDD | 3.3V |

A 4.7 kΩ pull-up resistor is connected between DATA and 3.3V.

### OLED Display

| OLED Pin | ESP32 |
|---|---|
| VCC | 3.3V |
| GND | GND |
| SDA | GPIO 21 |
| SCL | GPIO 22 |

## Machine Learning

SensorPulse AI uses the Isolation Forest algorithm to identify unusual sensor readings.

The model uses:
- DHT11 temperature
- Humidity
- DS18B20 temperature
- Absolute temperature difference between the two temperature sensors

The system combines ML-based anomaly detection with rule-based monitoring to provide additional visibility into unusual sensor behaviour.

**Important:** The current model uses historical sensor readings for unsupervised learning. Its anomaly scores are not probabilities or verified fault classifications.

## Backend API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/sensor-data` | Receive sensor readings |
| GET | `/history` | Retrieve historical readings |
| GET | `/anomalies` | Retrieve latest ML prediction |
| GET | `/device-status` | Check device connectivity |
| GET | `/anomaly-statistics` | Retrieve anomaly statistics |
| GET | `/anomaly-history` | Retrieve anomaly history |
| GET | `/export-csv` | Export readings as CSV |

Interactive API documentation is available through FastAPI Swagger UI at `/docs`.

## Project Structure

```text
SensorPulse-AI/
|
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── anomaly_detection.py
│   ├── test_anomaly.py
│   └── test_anomaly_cases.py
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── hardware/
│   └── sensorpulse_main.ino
│
└── .gitignore
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/shjaaa/SensorPulse-AI.git
cd SensorPulse-AI
```

### 2. Backend Setup

```bash
cd backend
py -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the required Python dependencies:

```bash
py -m pip install fastapi uvicorn sqlalchemy pydantic scikit-learn numpy pandas
```

Start the backend:

```bash
py -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Backend documentation:

`http://localhost:8000/docs`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend:

`http://localhost:5173`

### 4. Hardware Setup

1. Open `hardware/sensorpulse_main.ino` in Arduino IDE.
2. Install the required ESP32 and sensor libraries.
3. Configure your Wi-Fi credentials locally.
4. Update the backend IP address in the firmware to match your computer's local network IP.
5. Select ESP32 Dev Module and the correct COM port.
6. Upload the firmware.

**Note:** Never commit actual Wi-Fi credentials or private configuration values to a public repository.

## Current Development Status

- [x] ESP32 setup and firmware upload
- [x] DHT11 sensor integration
- [x] DS18B20 sensor integration
- [x] OLED display integration
- [x] Wi-Fi communication with FastAPI
- [x] SQLite data storage
- [x] React monitoring dashboard
- [x] Historical sensor visualization
- [x] Rule-based anomaly monitoring
- [x] Isolation Forest integration
- [x] CSV data export
- [ ] Complete hardware fault and recovery testing
- [ ] Model validation using independently labelled sensor data
- [ ] Deployment and production configuration

## Future Improvements

- Add more environmental and motion sensors.
- Implement predictive maintenance.
- Improve anomaly detection through model evaluation and tuning.
- Add cloud deployment and remote device monitoring.
- Introduce user authentication and device management.
- Implement notifications for critical sensor conditions.

## Author

**Shobhit Singh**

B.Tech – Electronics and Communication Engineering

GitHub: [@shjaaa](https://github.com/shjaaa)

LinkedIn: [Shobhit Singh](https://www.linkedin.com/in/shobhit-singh-45a229282/)

---

*SensorPulse AI — Bridging Embedded Systems, IoT, Backend Engineering and Machine Learning.*
