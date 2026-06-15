🌿 AgriConnect — Price Prediction with Digital Marketplace for Surplus Vegetables in Sri Lanka


A full-stack mobile + web platform empowering Sri Lankan farmers to predict vegetable prices using ML and sell surplus produce directly to buyers through a digital marketplace.




📌 Overview

AgriConnect addresses two critical challenges faced by Sri Lankan farmers:


Price Uncertainty — Farmers struggle to predict fair market prices for their vegetables, leading to underselling or post-harvest losses.
Surplus Wastage — Excess produce goes to waste due to lack of direct buyer connections.


This platform combines a React Native mobile app, a Node.js + Java backend, a PostgreSQL database, and a Python-based ML price prediction engine to deliver actionable price forecasts and a peer-to-peer marketplace — all powered by real data from Sri Lanka's Department of Agriculture.


📸 Screenshots

<div align="center">
<img width="720" height="1520" alt="Screenshot_20260615-142535_Expo Go" src="https://github.com/user-attachments/assets/cc4a840d-f09e-400b-864c-2aa6de365c12" />


</div>

🚀 Features

🔮 Price Prediction (ML Engine)


Predicts vegetable market prices using Random Forest and XGBoost models
Trained on historical price data from the Sri Lanka Department of Agriculture
Considers seasonal trends, regional demand, and crop type
Delivers predictions via REST API consumed by the mobile app
Real-time price trend display with 7-day forecast graph


🛒 Digital Marketplace


Farmers can list surplus vegetables with photos, quantity, price, and location
Buyers (wholesalers, retailers, individuals) can browse and contact sellers
Search and filter by vegetable type (Fruit Vegetables, Leafy Greens, Root Vegetables)
Real-time listing updates with category tabs


👨‍🌾 Farmer Dashboard


View predicted vs. actual prices over time
Track listings and orders (Pending / Confirmed / Delivered / Cancelled)
Receive price alerts — e.g. "Sell today — Price dropping this week"
Rising/Falling price indicators across the market


🛍️ Buyer Experience


Source fresh surplus directly from verified farmers at below-market prices
Business registration with Reg. No., Business Type support
Browse island-wide listings by district


🔐 Authentication & Roles


Role-based registration: Farmer 👨‍🌾 | Buyer 🛒
Sri Lanka NIC-based farmer verification
+94 mobile number with Sri Lanka flag integration
Secure JWT-based authentication



🏗️ Tech Stack

LayerTechnologyMobile AppReact Native (Expo)Frontend WebReact.jsBackend APINode.js (Express), Java (Spring Boot)DatabasePostgreSQLML EnginePython, Scikit-learn, XGBoost, Random ForestData SourceSri Lanka Department of AgricultureAuthJWT


📂 Project Structure


⚙️ Getting Started

Prerequisites


Node.js >= 18
Python >= 3.10
PostgreSQL >= 14
Java 17 + Maven
Expo CLI (npm install -g expo-cli)


1. Clone the Repository

bashgit clone https://github.com/kavishka-lakshitha/Price-Prediction-with-Digital-Marketplace-for-Surplus-Vegetables-in-SriLanka.git
cd Price-Prediction-with-Digital-Marketplace-for-Surplus-Vegetables-in-SriLanka

2. Database Setup

bashpsql -U postgres -c "CREATE DATABASE agriconnect;"
psql -U postgres -d agriconnect -f database/schema.sql

3. Backend — Node.js API

bashcd backend/node-api
npm install
cp .env.example .env   # Add your DB credentials and JWT secret
npm start

4. ML Engine

bashcd ml-engine
pip install -r requirements.txt
python api/app.py       # Starts Flask prediction API on port 5000

5. Mobile App

bashcd mobile
npm install
npx expo start


🧠 ML Model Details

ModelAlgorithmPurposePrice PredictorRandom ForestBaseline price predictionPrice PredictorXGBoostHigh-accuracy boosted prediction

Features used:


Vegetable type
Month / season
Region / district
Historical average prices (DOA dataset)
Supply volume


Data source: Sri Lanka Department of Agriculture — Historical vegetable price records
             Kaggle




📄 License

This project is developed as a Final Year Research Project at General Sir John Kotelawala Defence University (KDU), Sri Lanka.


🏫 Academic Context

Degree: BSc (Hons) Information Technology

University: General Sir John Kotelawala Defence University, Sri Lanka

Project Type: Final Year Research Project


