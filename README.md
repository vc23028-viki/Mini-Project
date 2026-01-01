# 📡 IoT Sensor Data Forecasting System – SMA Method + AI Summary

## 📈 Project Overview  
This project collects **real-time IoT sensor data** using an **ESP32 microcontroller**, **BME280 sensor**, and **Ultrasonic sensor (HC-SR04)**, stores it in **Google Sheets**, and generates a **24-hour forecast** using the **Simple Moving Average (SMA)** method in **Google Apps Script**.

It also features an **AI Summary** powered by the Gemini API, which automatically analyzes both historical and forecasted data to generate **trends, insights, and anomaly detection**. Forecasts and AI summaries are visualized in **Looker Studio** for easy monitoring and decision-making.

---

## 🔧 System Components

### **Hardware**
- ESP32 microcontroller  
- BME280 Sensor (Temperature, Humidity, Pressure)  
- Ultrasonic Sensor (HC-SR04) (Distance measurement)

### Hardware Connection Pins

#### BME280 Sensor – ESP32

| BME280 Pin | ESP32 Pin | Function     |
|------------|-----------|--------------|
| VCC        | 3.3V      | Power Supply |
| GND        | GND       | Ground       |
| SCL        | GPIO22    | Clock Signal |
| SDA        | GPIO21    | Data Signal  |

#### Ultrasonic Sensor (HC-SR04) – ESP32

| HC-SR04 Pin | ESP32 Pin | Function       |
|-------------|-----------|----------------|
| VCC         | 5V        | Power Supply   |
| GND         | GND       | Ground         |
| TRIG        | GPIO13    | Trigger Signal |
| ECHO        | GPIO12    | Echo Signal    |

### **Software & Cloud**
- Google Sheets – Data storage  
- Google Apps Script – Forecast + AI analysis  
- Looker Studio – Dashboard visualization  

---

## 📊 Data Collected

| Parameter   | Sensor Source        |
|-------------|----------------------|
| Distance    | Ultrasonic Sensor    |
| Temperature | BME280 Sensor        |
| Humidity    | BME280 Sensor        |
| Pressure    | BME280 Sensor        |

Sensor readings are continuously logged in Google Sheets and used for both **forecasting** and **AI analysis**.

---

## 📈 Forecasting Method: Simple Moving Average (SMA)

### 📌 Overview  
The **SMA** smooths sensor readings by averaging the most recent *n* values, producing a forecast for the next 24 hours. It is lightweight, suitable for Google Apps Script, and ideal for stable environments.

### 📐 Formula
\[
\text{SMA} = \frac{x_n + x_{n-1} + x_{n-2} + \dots + x_{n-(w-1)}}{w}
\]

Where:  
- `w` = window size (number of readings considered)  
- `x_n` = latest sensor reading  

### 👍 Advantages
- Easy to implement in **Apps Script**  
- Smooths noisy sensor readings  
- Lightweight and fast  
- Works well for near-real-time monitoring  

### ⚠️ Limitations
- Slow to respond to sudden changes  
- All past values weighted equally  
- Cannot model seasonal trends  
- Accuracy depends on window size  

---
# 📊 Looker Studio Dashboard  


The forecast output is visualized using **Google Looker Studio**, allowing real-time monitoring of:

- Current sensor readings  
- 24-hour forecasts  
- Upper/lower boundaries  
- Trends for all parameters  

In addition, an **AI-generated summary** provides concise insights based on both the forecast and historical data, highlighting:

- Key trends and stability  
- Potential anomalies or unusual patterns  
- Actionable analysis to support decision-making 

🔗 *(https://lookerstudio.google.com/reporting/75a651b7-d44b-46cc-89c9-1d250ed9fca4)*


---
## 🧮 Google Apps Script Implementation – Forecast + AI Summary

The Apps Script includes:  

1. **Forecast Generation (SMA)**  
   - Computes 24-hour forecasts for Distance, Temperature, Humidity, and Pressure  
   - Adds small ±0.01 ranges for uncertainty  
   - Stores forecasts in a separate **Forecasts** sheet  

2. **AI Summary Integration (Gemini API)**  
   - Generates **forecast analysis** (summary + detailed trends/anomalies)  
   - Generates **historical data summary** for context  
   - Inserts AI summaries directly into Google Sheets  

3. **Daily Email Reporting**  
   - Sends an automated summary of forecasts and insights  
   - Configurable recipient email  

4. **Real-Time Latest Reading Analysis**  
   - Runs on demand to give instant insights for the most recent sensor data  

---
## ⚡ Circuit Diagrams & Hardware

![alt text](image-1.png)

## Hardware Assembly Guide

1. Place the ESP32 on a breadboard (optional for prototyping).  
2. Connect BME280 to ESP32 using I2C pins (SDA = 21, SCL = 22).  
3. Connect HC-SR04 ultrasonic sensor: TRIG → 13, ECHO → 12, VCC → 5V, GND → GND.  
4. Use jumper wires to make secure connections.  
5. Power the ESP32 via USB cable.  
6. Upload the Arduino sketch to the ESP32.  
7. Open Serial Monitor at **115200 baud** to see sensor readings.  


![alt text](image.png)

![alt text](image-2.png)

