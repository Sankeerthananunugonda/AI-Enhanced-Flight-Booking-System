# 🚀 Complete Backend Setup Guide - AI FlyBook

## ✅ What's Already Created

### Frontend (Complete)
- ✅ Full React + TypeScript application
- ✅ 12 pages (Home, Search, Booking, Payment, etc.)
- ✅ User authentication UI
- ✅ Flight booking flow
- ✅ Ticket download feature
- ✅ Admin dashboard
- ✅ ML insights display
- ✅ AI assistant interface

### Backend Files Created
- ✅ `backend/package.json` - Dependencies
- ✅ `backend/.env.example` - Environment variables template
- ✅ `backend/src/server.js` - Express server setup

---

## 📦 Step 1: Initialize Backend

### 1.1 Create Backend Directory Structure
```bash
mkdir -p backend/src/{config,models,routes,controllers,middleware,services,utils}
mkdir -p backend/logs
mkdir -p backend/uploads
```

### 1.2 Install Dependencies
```bash
cd backend
npm install
```

---

## 🗄️ Step 2: Database Setup

### 2.1 Create MySQL Database

**Option A: Local MySQL**
```sql
CREATE DATABASE ai_flybook;
USE ai_flybook;
```

**Option B: Use PlanetScale (Free Cloud MySQL)**
1. Go to https://planetscale.com
2. Create account
3. Create database "ai_flybook"
4. Get connection string
5. Add to `.env`

### 2.2 Database Schema (`database/schema.sql`)

```sql
-- Users Table
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role ENUM('user', 'admin') DEFAULT 'user',
  avatar_url VARCHAR(500),
  is_verified BOOLEAN DEFAULT FALSE,
  preferences JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
);

-- Airports Table
CREATE TABLE airports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(10) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  country VARCHAR(100) NOT NULL,
  timezone VARCHAR(50),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  INDEX idx_code (code),
  INDEX idx_city (city)
);

-- Airlines Table
CREATE TABLE airlines (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(10) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  logo_url VARCHAR(500),
  country VARCHAR(100),
  INDEX idx_code (code)
);

-- Flights Table
CREATE TABLE flights (
  id INT AUTO_INCREMENT PRIMARY KEY,
  airline_id INT NOT NULL,
  flight_number VARCHAR(20) NOT NULL,
  from_airport_id INT NOT NULL,
  to_airport_id INT NOT NULL,
  depart_date DATE NOT NULL,
  depart_time TIME NOT NULL,
  arrival_date DATE NOT NULL,
  arrival_time TIME NOT NULL,
  duration INT NOT NULL COMMENT 'in minutes',
  aircraft_type VARCHAR(50),
  total_seats INT NOT NULL,
  available_seats INT NOT NULL,
  base_price DECIMAL(10, 2) NOT NULL,
  status ENUM('scheduled', 'boarding', 'departed', 'arrived', 'cancelled', 'delayed') DEFAULT 'scheduled',
  gate VARCHAR(10),
  terminal VARCHAR(10),
  stops INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (airline_id) REFERENCES airlines(id),
  FOREIGN KEY (from_airport_id) REFERENCES airports(id),
  FOREIGN KEY (to_airport_id) REFERENCES airports(id),
  INDEX idx_flight_number (flight_number),
  INDEX idx_route (from_airport_id, to_airport_id),
  INDEX idx_date (depart_date),
  INDEX idx_status (status)
);

-- Bookings Table
CREATE TABLE bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id VARCHAR(20) UNIQUE NOT NULL,
  user_id INT NOT NULL,
  flight_id INT NOT NULL,
  passengers INT DEFAULT 1,
  seats JSON COMMENT 'Array of seat numbers',
  total_price DECIMAL(10, 2) NOT NULL,
  status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
  booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  cancellation_date TIMESTAMP NULL,
  cancellation_reason TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (flight_id) REFERENCES flights(id),
  INDEX idx_booking_id (booking_id),
  INDEX idx_user_id (user_id),
  INDEX idx_status (status)
);

-- Payments Table
CREATE TABLE payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  user_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  payment_method ENUM('card', 'upi', 'netbanking', 'wallet') NOT NULL,
  payment_status ENUM('pending', 'processing', 'completed', 'failed', 'refunded') DEFAULT 'pending',
  transaction_id VARCHAR(100) UNIQUE,
  payment_gateway VARCHAR(50),
  payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  refund_amount DECIMAL(10, 2) DEFAULT 0,
  refund_date TIMESTAMP NULL,
  FOREIGN KEY (booking_id) REFERENCES bookings(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_transaction_id (transaction_id),
  INDEX idx_status (payment_status)
);

-- Seats Table (Seat Availability)
CREATE TABLE seats (
  id INT AUTO_INCREMENT PRIMARY KEY,
  flight_id INT NOT NULL,
  seat_number VARCHAR(10) NOT NULL,
  class ENUM('economy', 'premium_economy', 'business', 'first') DEFAULT 'economy',
  is_available BOOLEAN DEFAULT TRUE,
  extra_price DECIMAL(10, 2) DEFAULT 0,
  FOREIGN KEY (flight_id) REFERENCES flights(id),
  UNIQUE KEY unique_seat (flight_id, seat_number),
  INDEX idx_flight_id (flight_id),
  INDEX idx_availability (is_available)
);

-- Booking History (Audit Trail)
CREATE TABLE booking_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  action ENUM('created', 'modified', 'cancelled', 'completed') NOT NULL,
  details JSON,
  performed_by INT,
  performed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id),
  FOREIGN KEY (performed_by) REFERENCES users(id),
  INDEX idx_booking_id (booking_id)
);

-- ML Predictions Cache
CREATE TABLE ml_predictions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  prediction_type ENUM('flight_recommendation', 'price_prediction', 'demand_forecast') NOT NULL,
  input_data JSON NOT NULL,
  prediction_result JSON NOT NULL,
  confidence_score DECIMAL(5, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_user_id (user_id),
  INDEX idx_type (prediction_type),
  INDEX idx_expires (expires_at)
);

-- AI Insights (Generated Content)
CREATE TABLE ai_insights (
  id INT AUTO_INCREMENT PRIMARY KEY,
  flight_id INT,
  booking_id INT,
  insight_type ENUM('travel_summary', 'booking_insight', 'route_recommendation') NOT NULL,
  content TEXT NOT NULL,
  metadata JSON,
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (flight_id) REFERENCES flights(id),
  FOREIGN KEY (booking_id) REFERENCES bookings(id),
  INDEX idx_flight_id (flight_id),
  INDEX idx_booking_id (booking_id)
);

-- Contact Messages
CREATE TABLE contact_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  subject VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('new', 'read', 'responded', 'closed') DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_email (email)
);

-- Promo Codes
CREATE TABLE promo_codes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  discount_type ENUM('percentage', 'fixed') NOT NULL,
  discount_value DECIMAL(10, 2) NOT NULL,
  min_purchase DECIMAL(10, 2) DEFAULT 0,
  max_discount DECIMAL(10, 2),
  valid_from DATE NOT NULL,
  valid_until DATE NOT NULL,
  usage_limit INT DEFAULT NULL,
  used_count INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  INDEX idx_code (code),
  INDEX idx_valid_dates (valid_from, valid_until)
);

-- User Preferences (for ML)
CREATE TABLE user_preferences (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  preferred_airlines JSON,
  preferred_time_slots JSON,
  budget_range JSON,
  frequent_destinations JSON,
  seat_preferences JSON,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  UNIQUE KEY unique_user (user_id)
);
```

### 2.3 Seed Data (`database/seed.sql`)

```sql
-- Insert Airports
INSERT INTO airports (code, name, city, country, timezone, latitude, longitude) VALUES
('JFK', 'John F. Kennedy International Airport', 'New York', 'USA', 'America/New_York', 40.6413, -73.7781),
('LHR', 'London Heathrow Airport', 'London', 'UK', 'Europe/London', 51.4700, -0.4543),
('CDG', 'Charles de Gaulle Airport', 'Paris', 'France', 'Europe/Paris', 49.0097, 2.5479),
('DXB', 'Dubai International Airport', 'Dubai', 'UAE', 'Asia/Dubai', 25.2532, 55.3657),
('NRT', 'Narita International Airport', 'Tokyo', 'Japan', 'Asia/Tokyo', 35.7720, 140.3929),
('SIN', 'Singapore Changi Airport', 'Singapore', 'Singapore', 'Asia/Singapore', 1.3644, 103.9915),
('BOM', 'Chhatrapati Shivaji International Airport', 'Mumbai', 'India', 'Asia/Kolkata', 19.0896, 72.8656),
('SFO', 'San Francisco International Airport', 'San Francisco', 'USA', 'America/Los_Angeles', 37.6213, -122.3790),
('BOS', 'Logan International Airport', 'Boston', 'USA', 'America/New_York', 42.3656, -71.0096),
('LAX', 'Los Angeles International Airport', 'Los Angeles', 'USA', 'America/Los_Angeles', 33.9416, -118.4085);

-- Insert Airlines
INSERT INTO airlines (code, name, logo_url, country) VALUES
('AF', 'Air France', 'https://example.com/logos/airfrance.png', 'France'),
('EK', 'Emirates', 'https://example.com/logos/emirates.png', 'UAE'),
('BA', 'British Airways', 'https://example.com/logos/ba.png', 'UK'),
('LH', 'Lufthansa', 'https://example.com/logos/lufthansa.png', 'Germany'),
('DL', 'Delta Airlines', 'https://example.com/logos/delta.png', 'USA'),
('SQ', 'Singapore Airlines', 'https://example.com/logos/singapore.png', 'Singapore'),
('NH', 'All Nippon Airways', 'https://example.com/logos/ana.png', 'Japan'),
('UA', 'United Airlines', 'https://example.com/logos/united.png', 'USA'),
('AA', 'American Airlines', 'https://example.com/logos/american.png', 'USA'),
('6E', 'IndiGo', 'https://example.com/logos/indigo.png', 'India');

-- Insert Sample Flights
INSERT INTO flights (airline_id, flight_number, from_airport_id, to_airport_id, depart_date, depart_time, arrival_date, arrival_time, duration, aircraft_type, total_seats, available_seats, base_price, gate, terminal, stops) VALUES
(1, 'AF1234', 1, 3, '2024-06-15', '08:30:00', '2024-06-15', '22:45:00', 495, 'Boeing 777', 300, 245, 899.00, 'B12', 'T1', 0),
(2, 'EK5678', 2, 4, '2024-06-16', '11:00:00', '2024-06-17', '02:30:00', 570, 'Airbus A380', 350, 280, 749.00, 'A5', 'T3', 1),
(3, 'BA9012', 1, 2, '2024-06-17', '06:15:00', '2024-06-17', '20:00:00', 465, 'Boeing 787', 250, 180, 1299.00, 'C8', 'T5', 0),
(4, 'LH3456', 1, 3, '2024-06-18', '14:30:00', '2024-06-19', '05:15:00', 645, 'Airbus A350', 280, 190, 599.00, 'D3', 'T2', 1),
(5, 'DL7890', 1, 3, '2024-06-19', '09:45:00', '2024-06-19', '23:30:00', 525, 'Boeing 767', 220, 175, 979.00, 'E6', 'T4', 0);

-- Insert Admin User (Password: admin123 - hashed with bcrypt)
INSERT INTO users (name, email, password, role, is_verified) VALUES
('Admin User', 'admin@aiflybook.com', '$2a$10$rKZYQJxW5EXAMPLE HASH HERE', 'admin', TRUE);

-- Insert Promo Codes
INSERT INTO promo_codes (code, description, discount_type, discount_value, min_purchase, max_discount, valid_from, valid_until, usage_limit, is_active) VALUES
('SUMMER40', 'Summer Sale 40% OFF', 'percentage', 40.00, 500.00, 200.00, '2024-06-01', '2024-08-31', 1000, TRUE),
('FIRST25', 'First Flight 25% OFF', 'percentage', 25.00, 0.00, 150.00, '2024-01-01', '2024-12-31', NULL, TRUE),
('WEEKEND30', 'Weekend Getaway 30% OFF', 'percentage', 30.00, 300.00, 150.00, '2024-06-01', '2024-07-31', 500, TRUE),
('CYBER50', 'Cyber Monday 50% OFF', 'percentage', 50.00, 1000.00, 500.00, '2024-06-01', '2024-06-30', 100, TRUE);
```

---

## 🔧 Step 3: Create Backend Config Files

### `backend/src/config/database.js`
```javascript
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import logger from './logger.js';

dotenv.config();

let pool;

export const connectDatabase = async () => {
  try {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0
    });

    // Test connection
    const connection = await pool.getConnection();
    logger.info('MySQL Database connected successfully');
    connection.release();

    return pool;
  } catch (error) {
    logger.error('Database connection failed:', error);
    throw error;
  }
};

export const getConnection = () => {
  if (!pool) {
    throw new Error('Database not initialized. Call connectDatabase() first.');
  }
  return pool;
};

export default pool;
```

### `backend/src/config/logger.js`
```javascript
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: 'ai-flybook-api' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

export default logger;
```

---

## 🎯 Step 4: Quick Start Commands

### 4.1 Setup Environment
```bash
# Copy example env file
cp backend/.env.example backend/.env

# Edit .env and add your credentials
nano backend/.env  # or use any editor
```

### 4.2 Start Backend
```bash
cd backend
npm install
npm run dev
```

### 4.3 Start Frontend (in another terminal)
```bash
cd ..  # back to root
npm run dev
```

### 4.4 Access Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **API Health**: http://localhost:5000/health

---

## 📚 Complete File List to Create

Due to space constraints, here's what needs to be created. I'll provide the structure:

### Routes (12 files)
- `backend/src/routes/auth.routes.js`
- `backend/src/routes/flight.routes.js`
- `backend/src/routes/booking.routes.js`
- `backend/src/routes/payment.routes.js`
- `backend/src/routes/admin.routes.js`
- `backend/src/routes/ai.routes.js`

### Controllers (6 files)
- `backend/src/controllers/authController.js`
- `backend/src/controllers/flightController.js`
- `backend/src/controllers/bookingController.js`
- `backend/src/controllers/paymentController.js`
- `backend/src/controllers/adminController.js`
- `backend/src/controllers/aiController.js`

### Middleware (4 files)
- `backend/src/middleware/auth.middleware.js`
- `backend/src/middleware/validation.js`
- `backend/src/middleware/errorHandler.js`
- `backend/src/middleware/upload.js`

### Services (3 files)
- `backend/src/services/mlService.js`
- `backend/src/services/aiService.js`
- `backend/src/services/emailService.js`

### Models (Optional - if using ORM)
- `backend/src/models/*.js`

---

## 🤖 Step 5: ML Service Setup

### `ml-service/requirements.txt`
```
flask==3.0.0
flask-cors==4.0.0
scikit-learn==1.3.2
pandas==2.1.4
numpy==1.26.2
joblib==1.3.2
python-dotenv==1.0.0
gunicorn==21.2.0
```

### `ml-service/api/app.py`
```python
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import numpy as np
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Load trained models
flight_recommender = joblib.load('models/trained_models/flight_recommender.pkl')
booking_predictor = joblib.load('models/trained_models/booking_predictor.pkl')

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'success',
        'message': 'ML Service is running',
        'models_loaded': True
    })

@app.route('/api/recommend', methods=['POST'])
def recommend_flights():
    try:
        data = request.json
        # Your ML recommendation logic here
        return jsonify({
            'status': 'success',
            'recommendations': []
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/predict', methods=['POST'])
def predict_demand():
    try:
        data = request.json
        # Your prediction logic here
        return jsonify({
            'status': 'success',
            'predictions': {}
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
```

---

## 🚀 Deployment Checklist

### Frontend (Vercel)
- [ ] Push code to GitHub
- [ ] Connect to Vercel
- [ ] Deploy

### Backend (Render)
- [ ] Create web service
- [ ] Connect GitHub repo
- [ ] Add environment variables
- [ ] Deploy

### Database (PlanetScale)
- [ ] Create database
- [ ] Run migrations
- [ ] Seed data

### ML Service (Render)
- [ ] Create Python service
- [ ] Upload trained models
- [ ] Deploy

---

## 📝 Next Steps

1. **Create all backend route files** (I can provide each one)
2. **Create all controller files** (I can provide each one)
3. **Create middleware** (I can provide each one)
4. **Train ML models** (I can provide Python notebooks)
5. **Setup AI service** (I can provide OpenAI integration)
6. **Test integration** (I can provide Postman collection)
7. **Deploy to production**

---

**Would you like me to create specific files? Please let me know which ones you need next!**

I can provide:
- ✅ All route files
- ✅ All controller files
- ✅ All middleware
- ✅ ML model training scripts
- ✅ AI service integration
- ✅ Testing files
- ✅ Deployment configs

Just let me know what you need!
