
import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import {
  Activity, LayoutDashboard, Thermometer, Droplets,
  Database, Wifi, RefreshCw, AlertTriangle,
  Clock3, Cpu, Radio, Menu, X, ChevronRight
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, XAxis, YAxis,
  CartesianGrid, Tooltip, Area
} from "recharts";
import "./App.css";

const API = "http://localhost:8000";

function App() {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [online, setOnline] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [anomaly, setAnomaly] = useState(null);
  const [aiError, setAiError] = useState("");
  const [anomalyStats, setAnomalyStats] = useState(null);
  const [deviceStatus, setDeviceStatus] = useState("OFFLINE");
  const [anomalyHistory, setAnomalyHistory] = useState([]);

  const fetchReadings = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/history?limit=50`);
      const data = response.data.readings || [];
      setReadings([...data].reverse());
      setOnline(true);
      setError("");
      setLastUpdated(new Date());
    } catch (err) {
      setOnline(false);
      setError("Unable to retrieve sensor data. Check your backend.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAnomaly = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/anomalies`);
      setAnomaly(response.data.data);
      setAiError("");
    } catch (err) {
      setAiError("AI detection service unavailable.");
    }
  }, []);

  const fetchAnomalyStats = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/anomaly-statistics`);
      setAnomalyStats(response.data.data);
    } catch (err) {
      console.error("Unable to fetch anomaly statistics:", err);
    }
  }, []);

  const fetchDeviceStatus = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/device-status`);
      setDeviceStatus(response.data.status);
    } catch (err) {
      setDeviceStatus("OFFLINE");
    }
  }, []);

  const fetchAnomalyHistory = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/anomaly-history`);
      setAnomalyHistory(response.data.data || []);
    } catch (err) {
      console.error("Unable to fetch anomaly history:", err);
    }
  }, []);

  useEffect(() => {
    fetchReadings();
    const timer = setInterval(fetchReadings, 5000);
    return () => clearInterval(timer);
  }, [fetchReadings]);

  useEffect(() => {
    fetchAnomaly();
    const timer = setInterval(fetchAnomaly, 15000);
    return () => clearInterval(timer);
  }, [fetchAnomaly]);

  useEffect(() => {
    fetchDeviceStatus();
    const timer = setInterval(fetchDeviceStatus, 5000);
    return () => clearInterval(timer);
  }, [fetchDeviceStatus]);

  useEffect(() => {
    fetchAnomalyStats();
    const timer = setInterval(fetchAnomalyStats, 30000);
    return () => clearInterval(timer);
  }, [fetchAnomalyStats]);

  useEffect(() => {
    fetchAnomalyHistory();
    const timer = setInterval(fetchAnomalyHistory, 30000);
    return () => clearInterval(timer);
  }, [fetchAnomalyHistory]);

  const latest = readings.length
    ? readings[readings.length - 1]
    : null;

  const ruleWarning = latest?.status === "WARNING";
  const aiAnomaly = anomaly?.is_anomaly === true;

  const overallStatus = aiAnomaly
    ? "ANOMALY"
    : ruleWarning
      ? "WARNING"
      : latest
        ? "NORMAL"
        : "WAITING";

  const average = (key) => {
    const values = readings
      .map((r) => r[key])
      .filter(
        (value) =>
          value !== null &&
          value !== undefined &&
          Number.isFinite(Number(value))
      )
      .map(Number);

    return values.length
      ? (
        values.reduce((sum, value) => sum + value, 0) /
        values.length
      ).toFixed(1)
      : "--";
  };

  const chartData = readings.map((r) => ({
    ...r,
    time: new Date(r.timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    })
  }));

  const formatDate = (value) =>
    value ? new Date(value).toLocaleString() : "--";

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Activity size={23} />
          </div>

          <div>
            <h2>SensorPulse<span> AI</span></h2>
            <p>INTELLIGENT MONITORING</p>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="side-nav">
          <a
            className="nav-link active"
            href="#overview"
            onClick={() => setMenuOpen(false)}
          >
            <LayoutDashboard size={18} /> Overview
          </a>

          <a
            className="nav-link"
            href="#analytics"
            onClick={() => setMenuOpen(false)}
          >
            <Activity size={18} /> Analytics
          </a>

          <a
            className="nav-link"
            href="#readings"
            onClick={() => setMenuOpen(false)}
          >
            <Database size={18} /> Sensor history
          </a>
        </nav>

        <div className="sidebar-device">
          <div className="device-heading">
            <span
              className={`device-dot ${deviceStatus === "ONLINE" ? "online" : ""
                }`}
            />
            ESP32 DEVICE
          </div>

          <div className="device-name">
            <Cpu size={17} />
            <span>ESP32 Dev Module</span>
          </div>

          <div className="device-meta">
            DHT11 · DS18B20 · Wi-Fi
          </div>

          <div className="device-status">
            <span>Connection</span>
            <strong
              className={
                deviceStatus === "ONLINE"
                  ? "text-green"
                  : "text-red"
              }
            >
              {deviceStatus === "ONLINE" ? "Connected" : "Offline"}
            </strong>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="footer-icon">
            <Radio size={17} />
          </div>
          <div>
            <strong>SensorPulse AI</strong>
            <p>IoT Monitoring Platform</p>
          </div>
        </div>
      </aside>

      {menuOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <main className="main-area" id="overview">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={21} />
            </button>

            <div>
              <div className="breadcrumb">
                WORKSPACE <ChevronRight size={13} /> OVERVIEW
              </div>
              <h1>Dashboard Overview</h1>
            </div>
          </div>

          <div className="topbar-right">
            <div
              className={`connection-pill ${online ? "connected" : "disconnected"
                }`}
            >
              <span className="pulse-dot" />
              {online ? "SYSTEM ONLINE" : "SYSTEM OFFLINE"}
            </div>

            <button
              className="refresh-button"
              onClick={fetchReadings}
              disabled={loading}
            >
              <RefreshCw
                size={16}
                className={loading ? "spin" : ""}
              />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        <div className="content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">
                REAL-TIME ENVIRONMENTAL INTELLIGENCE
              </p>
              <h2>Good monitoring starts with good data.</h2>
              <p className="subheading">
                Track your sensor environment and monitor system activity.
              </p>
            </div>

            <div className="updated-box">
              <Clock3 size={16} />
              <div>
                <span>LAST UPDATED</span>
                <strong>
                  {lastUpdated
                    ? lastUpdated.toLocaleTimeString()
                    : "Waiting..."}
                </strong>
              </div>
            </div>
          </section>

          {error && (
            <div className="error-banner">
              <AlertTriangle size={18} />
              {error}
            </div>
          )}

          <section className="section-heading">
            <div>
              <h3>Live sensor metrics</h3>
              <p>Latest readings from your ESP32 device</p>
            </div>
            <span className="live-label">
              <span /> LIVE DATA
            </span>
          </section>

          <section className="metric-grid">
            <MetricCard
              title="Temperature"
              value={
                latest
                  ? Number(latest.temperature).toFixed(1)
                  : "--"
              }
              unit="°C"
              average={average("temperature") + " °C"}
              icon={<Thermometer />}
              color="orange"
              description="Ambient temperature"
            />

            <MetricCard
              title="Humidity"
              value={
                latest
                  ? Number(latest.humidity).toFixed(1)
                  : "--"
              }
              unit="%"
              average={average("humidity") + " %"}
              icon={<Droplets />}
              color="blue"
              description="Relative humidity"
            />

            <MetricCard
              title="DS18B20 Temperature"
              value={
                latest?.ds18b20_temperature != null
                  ? Number(latest.ds18b20_temperature).toFixed(2)
                  : "--"
              }
              unit="°C"
              average={average("ds18b20_temperature") + " °C"}
              icon={<Thermometer />}
              color="orange"
              description="Digital temperature sensor"
            />

            <MetricCard
              title="Records loaded"
              value={readings.length}
              unit=""
              average="Latest 50 maximum"
              icon={<Database />}
              color="purple"
              description="Retrieved from SQLite"
            />

            <MetricCard
              title="System status"
              value={latest ? latest.status : "WAITING"}
              unit=""
              average={online ? "API responding" : "API unavailable"}
              icon={<Wifi />}
              color="green"
              description="Latest reported condition"
              status
            />
          </section>

          <section className="status-overview">
            <div className="status-card">
              <span>OVERALL STATUS</span>

              <h3
                className={
                  overallStatus === "ANOMALY"
                    ? "status-anomaly"
                    : overallStatus === "WARNING"
                      ? "status-warning"
                      : "status-normal"
                }
              >
                {overallStatus}
              </h3>

              <p>Combined system assessment</p>
            </div>

            <section className="ai-statistics">
              <div className="ai-stat-header">
                <div>
                  <span className="ai-kicker">
                    MACHINE LEARNING INSIGHTS
                  </span>
                  <h2>Historical AI Analysis</h2>
                  <p>
                    Isolation Forest · Historical sensor readings
                  </p>
                </div>

                <span className="ai-badge">ML ANALYTICS</span>
              </div>

              {anomalyStats ? (
                <>
                  <div className="ai-overview">
                    <div className="ai-rate">
                      <span>ANOMALY RATE</span>
                      <h3>
                        {anomalyStats.anomaly_percentage}%
                      </h3>
                      <p>Of all analysed readings</p>
                    </div>

                    <div className="ai-distribution">
                      <div className="ai-bar-labels">
                        <span>Reading distribution</span>
                        <strong>
                          {anomalyStats.total_readings} total
                        </strong>
                      </div>

                      <div className="ai-progress">
                        <div
                          className="ai-progress-normal"
                          style={{
                            width: `${anomalyStats.total_readings
                              ? (
                                anomalyStats.normal_readings /
                                anomalyStats.total_readings
                              ) * 100
                              : 0
                              }%`
                          }}
                        />
                      </div>

                      <div className="ai-legend">
                        <span>
                          <i className="legend-normal" /> Normal
                        </span>
                        <span>
                          <i className="legend-anomaly" /> Anomalies
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="ai-summary">
                    <div>
                      <span>TOTAL ANALYSED</span>
                      <strong>
                        {anomalyStats.total_readings}
                      </strong>
                    </div>

                    <div>
                      <span>NORMAL READINGS</span>
                      <strong className="normal-text">
                        {anomalyStats.normal_readings}
                      </strong>
                    </div>

                    <div>
                      <span>ANOMALIES DETECTED</span>
                      <strong className="anomaly-text">
                        {anomalyStats.anomaly_readings}
                      </strong>
                    </div>
                  </div>
                </>
              ) : (
                <p>Loading AI statistics...</p>
              )}
            </section>

            <section className="anomaly-history-section">
              <div className="section-heading">
                <div>
                  <h3>Anomaly History</h3>
                  <p>
                    Unusual readings identified by the Isolation Forest model
                  </p>
                </div>

                <span className="data-count">
                  {anomalyHistory.length} DETECTED
                </span>
              </div>

              <div className="table-card">
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>TIMESTAMP</th>
                        <th>TEMPERATURE</th>
                        <th>HUMIDITY</th>
                        <th>DS18B20 TEMP</th>
                        <th>ANOMALY SCORE</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>

                    <tbody>
                      {anomalyHistory.length > 0 ? (
                        anomalyHistory.map((item) => (
                          <tr key={item.id}>
                            <td className="record-id">
                              #{item.id}
                            </td>

                            <td className="timestamp">
                              {new Date(
                                item.timestamp
                              ).toLocaleString("en-IN")}
                            </td>

                            <td>
                              {Number(item.temperature).toFixed(1)} °C
                            </td>

                            <td>
                              {Number(item.humidity).toFixed(1)} %
                            </td>

                            <td>
                              {item.ds18b20_temperature != null
                                ? `${Number(
                                  item.ds18b20_temperature
                                ).toFixed(2)} °C`
                                : "--"}
                            </td>

                            <td className="anomaly-score">
                              {Number(
                                item.anomaly_score
                              ).toFixed(5)}
                            </td>

                            <td>
                              <span className="status-badge warning">
                                <span />
                                ANOMALY
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="7" className="empty-state">
                            No anomalous readings found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="table-footer">
                  <span>
                    Isolation Forest · Historical classification
                  </span>
                  <span>
                    {anomalyHistory.length} records
                  </span>
                </div>
              </div>
            </section>

            <div className="status-card">
              <span>RULE-BASED MONITORING</span>

              <h3
                className={
                  ruleWarning ? "status-warning" : "status-normal"
                }
              >
                {latest
                  ? ruleWarning
                    ? "WARNING"
                    : "NORMAL"
                  : "WAITING"}
              </h3>

              <p>Temperature and humidity thresholds</p>
            </div>

            <div className="status-card">
              <span>AI ANOMALY DETECTION</span>

              <h3
                className={
                  !anomaly
                    ? ""
                    : aiAnomaly
                      ? "status-anomaly"
                      : anomaly.status === "NORMAL"
                        ? "status-normal"
                        : "status-warning"
                }
              >
                {anomaly?.status || "ANALYZING..."}
              </h3>

              <p>Isolation Forest prediction</p>
            </div>
          </section>

          <section className="ai-section">
            <div className="section-heading">
              <div>
                <h3>AI Anomaly Detection</h3>
                <p>
                  Intelligent analysis powered by Isolation Forest
                </p>
              </div>

              <span className="ai-model-tag">
                ML MODEL · ACTIVE
              </span>
            </div>

            <div className="ai-panel">
              <div className="ai-panel-main">
                <div className="ai-icon">
                  <Activity size={24} />
                </div>

                <div>
                  <span className="ai-overline">
                    LATEST AI PREDICTION
                  </span>

                  <h2
                    className={
                      anomaly?.is_anomaly
                        ? "anomaly-text"
                        : "normal-text"
                    }
                  >
                    {anomaly?.status ||
                      (aiError ? "UNAVAILABLE" : "ANALYZING...")}
                  </h2>

                  <p>
                    {anomaly?.message ||
                      aiError ||
                      "Waiting for model response..."}
                  </p>
                </div>
              </div>

              <div className="ai-details">
                <div className="ai-detail">
                  <span>MODEL</span>
                  <strong>{anomaly?.model || "Isolation Forest"}</strong>
                </div>

                <div className="ai-detail">
                  <span>ANOMALY SCORE</span>
                  <strong>{anomaly?.anomaly_score ?? "--"}</strong>
                </div>

                <div className="ai-detail">
                  <span>DHT11 TEMPERATURE</span>
                  <strong>
                    {anomaly?.temperature != null
                      ? `${Number(anomaly.temperature).toFixed(1)} °C`
                      : "--"}
                  </strong>
                </div>

                <div className="ai-detail">
                  <span>HUMIDITY</span>
                  <strong>
                    {anomaly?.humidity != null
                      ? `${Number(anomaly.humidity).toFixed(1)} %`
                      : "--"}
                  </strong>
                </div>

                <div className="ai-detail">
                  <span>DS18B20 TEMPERATURE</span>
                  <strong>
                    {anomaly?.ds18b20_temperature != null
                      ? `${Number(anomaly.ds18b20_temperature).toFixed(2)} °C`
                      : "--"}
                  </strong>
                </div>

                <div className="ai-detail">
                  <span>TEMPERATURE DIFFERENCE</span>
                  <strong>
                    {anomaly?.temperature != null &&
                      anomaly?.ds18b20_temperature != null
                      ? `${Math.abs(
                        Number(anomaly.temperature) -
                        Number(anomaly.ds18b20_temperature)
                      ).toFixed(2)} °C`
                      : "--"}
                  </strong>
                </div>
              </div>S
            </div>
          </section>

          <section className="analytics-section" id="analytics">
            <div className="section-heading">
              <div>
                <h3>Sensor analytics</h3>
                <p>
                  Historical trends from your stored readings
                </p>
              </div>

              <span className="data-count">
                {readings.length} DATA POINTS
              </span>
            </div>

            <div className="chart-grid">
              <ChartPanel
                title="Temperature trend"
                subtitle="DHT11 ambient temperature"
                color="#fb923c"
                data={chartData}
                dataKey="temperature"
                unit="°C"
                loading={loading}
              />

              <ChartPanel
                title="Humidity trend"
                subtitle="Relative humidity over time"
                color="#38bdf8"
                data={chartData}
                dataKey="humidity"
                unit="%"
                loading={loading}
              />

              <ChartPanel
                title="DS18B20 temperature trend"
                subtitle="Digital temperature sensor"
                color="#a78bfa"
                data={chartData}
                dataKey="ds18b20_temperature"
                unit="°C"
                loading={loading}
              />
            </div>
          </section>

          <section className="history-section" id="readings">
            <div className="section-heading">
              <div>
                <h3>Recent sensor readings</h3>
                <p>
                  Latest records received and stored by the backend
                </p>
              </div>

              <span className="data-count">
                UP TO 50 RECORDS
              </span>
            </div>

            <div className="table-card">
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Record ID</th>
                      <th>Temperature</th>
                      <th>Humidity</th>
                      <th>DS18B20 Temperature</th>
                      <th>Status</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>

                  <tbody>
                    {[...readings]
                      .reverse()
                      .slice(0, 10)
                      .map((r) => (
                        <tr key={r.id}>
                          <td className="record-id">
                            #{r.id}
                          </td>

                          <td>
                            {Number(r.temperature).toFixed(1)} °C
                          </td>

                          <td>
                            {Number(r.humidity).toFixed(1)} %
                          </td>

                          <td>
                            {r.ds18b20_temperature != null
                              ? `${Number(
                                r.ds18b20_temperature
                              ).toFixed(2)} °C`
                              : "--"}
                          </td>

                          <td>
                            <span
                              className={`status-badge ${r.status === "NORMAL"
                                ? "normal"
                                : "warning"
                                }`}
                            >
                              <span /> {r.status}
                            </span>
                          </td>

                          <td className="timestamp">
                            {formatDate(r.timestamp)}
                          </td>
                        </tr>
                      ))}

                    {!loading && readings.length === 0 && (
                      <tr>
                        <td colSpan="6" className="empty-state">
                          No sensor readings available yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="table-footer">
                <span>
                  Showing {Math.min(readings.length, 10)} of{" "}
                  {readings.length} loaded records
                </span>

                <span>
                  <Database size={14} /> SQLite database
                </span>
              </div>
            </div>
          </section>

          <footer className="main-footer">
            <span>© 2026 SensorPulse AI</span>
            <span>
              ESP32 <i /> FastAPI <i /> SQLite <i /> React
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}

function MetricCard({
  title,
  value,
  unit,
  average,
  icon,
  color,
  description,
  status
}) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <span>{title}</span>
        <div className={`metric-icon ${color}`}>
          {icon}
        </div>
      </div>

      <div className={`metric-value ${status ? "status-value" : ""}`}>
        {value}
        <small>{unit}</small>
      </div>

      <p className="metric-description">
        {description}
      </p>

      <div className="metric-bottom">
        <span>{status ? "SYSTEM" : "AVERAGE / INFO"}</span>
        <strong>{average}</strong>
      </div>
    </div>
  );
}

function ChartPanel({
  title,
  subtitle,
  color,
  data,
  dataKey,
  unit,
  loading
}) {
  return (
    <div className="chart-card">
      <div className="chart-title">
        <div>
          <h4>{title}</h4>
          <p>{subtitle}</p>
        </div>

        <span className="chart-unit">{unit}</span>
      </div>

      <div className="chart-area">
        {loading ? (
          <div className="chart-empty">
            Loading chart...
          </div>
        ) : data.length === 0 ? (
          <div className="chart-empty">
            Waiting for sensor data...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{
                top: 10,
                right: 8,
                left: -20,
                bottom: 0
              }}
            >
              <defs>
                <linearGradient
                  id={`gradient-${dataKey}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={color}
                    stopOpacity={0.24}
                  />
                  <stop
                    offset="95%"
                    stopColor={color}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="#243247"
                strokeDasharray="3 5"
                vertical={false}
              />

              <XAxis
                dataKey="time"
                stroke="#64748b"
                tick={{
                  fill: "#8291a8",
                  fontSize: 10
                }}
                tickLine={false}
                axisLine={false}
                minTickGap={35}
              />

              <YAxis
                stroke="#64748b"
                tick={{
                  fill: "#8291a8",
                  fontSize: 10
                }}
                tickLine={false}
                axisLine={false}
              />

              <Tooltip
                contentStyle={{
                  background: "#111d30",
                  border: "1px solid #2a3b53",
                  borderRadius: 10,
                  color: "#e2e8f0"
                }}
                labelStyle={{
                  color: "#94a3b8",
                  marginBottom: 5
                }}
                formatter={(value) => [
                  `${Number(value).toFixed(1)} ${unit}`,
                  title
                ]}
              />

              <Area
                type="monotone"
                dataKey={dataKey}
                stroke={color}
                strokeWidth={2.5}
                fill={`url(#gradient-${dataKey})`}
                activeDot={{
                  r: 5,
                  strokeWidth: 0
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default App;
