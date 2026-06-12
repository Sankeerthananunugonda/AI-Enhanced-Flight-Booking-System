import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import logger from './logger.js';

dotenv.config();

let pool = null;

export const connectDatabase = async () => {
  try {
    // First create connection without database
    const tempConnection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
    });

    // Create database if not exists
    await tempConnection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'ai_flybook'}`);
    await tempConnection.end();

    // Create pool with database
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ai_flybook',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
    });

    // Test connection
    const connection = await pool.getConnection();
    logger.info('✅ MySQL Database connected successfully');
    connection.release();

    // Initialize tables
    await initializeTables();

    return pool;
  } catch (error) {
    logger.error('Database connection failed:', error);
    throw error;
  }
};

const initializeTables = async () => {
  const tables = [
    `CREATE TABLE IF NOT EXISTS users (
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
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS airports (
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
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS airlines (
      id INT AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(10) UNIQUE NOT NULL,
      name VARCHAR(255) NOT NULL,
      logo_url VARCHAR(500),
      country VARCHAR(100),
      INDEX idx_code (code)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS flights (
      id INT AUTO_INCREMENT PRIMARY KEY,
      airline_id INT NOT NULL,
      flight_number VARCHAR(20) NOT NULL,
      from_airport_code VARCHAR(10) NOT NULL,
      to_airport_code VARCHAR(10) NOT NULL,
      depart_date DATE NOT NULL,
      depart_time TIME NOT NULL,
      arrival_date DATE NOT NULL,
      arrival_time TIME NOT NULL,
      duration INT NOT NULL,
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
      INDEX idx_flight_number (flight_number),
      INDEX idx_route (from_airport_code, to_airport_code),
      INDEX idx_date (depart_date),
      INDEX idx_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS bookings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      booking_id VARCHAR(20) UNIQUE NOT NULL,
      user_id INT NOT NULL,
      flight_id INT NOT NULL,
      passengers INT DEFAULT 1,
      seats JSON,
      total_price DECIMAL(10, 2) NOT NULL,
      status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
      booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      cancellation_date TIMESTAMP NULL,
      cancellation_reason TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE,
      INDEX idx_booking_id (booking_id),
      INDEX idx_user_id (user_id),
      INDEX idx_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS payments (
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
      FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      INDEX idx_transaction_id (transaction_id),
      INDEX idx_status (payment_status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS seats (
      id INT AUTO_INCREMENT PRIMARY KEY,
      flight_id INT NOT NULL,
      seat_number VARCHAR(10) NOT NULL,
      seat_class ENUM('economy', 'premium_economy', 'business', 'first') DEFAULT 'economy',
      is_available BOOLEAN DEFAULT TRUE,
      extra_price DECIMAL(10, 2) DEFAULT 0,
      FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE,
      UNIQUE KEY unique_seat (flight_id, seat_number),
      INDEX idx_flight_id (flight_id),
      INDEX idx_availability (is_available)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS ml_predictions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT,
      prediction_type ENUM('flight_recommendation', 'price_prediction', 'demand_forecast', 'occupancy_prediction') NOT NULL,
      input_data JSON NOT NULL,
      prediction_result JSON NOT NULL,
      confidence_score DECIMAL(5, 2),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      expires_at TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
      INDEX idx_user_id (user_id),
      INDEX idx_type (prediction_type)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS ai_insights (
      id INT AUTO_INCREMENT PRIMARY KEY,
      flight_id INT,
      booking_id INT,
      insight_type ENUM('travel_summary', 'booking_insight', 'route_recommendation', 'weather_suggestion', 'travel_tips') NOT NULL,
      content TEXT NOT NULL,
      metadata JSON,
      generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE SET NULL,
      FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
      INDEX idx_flight_id (flight_id),
      INDEX idx_booking_id (booking_id),
      INDEX idx_type (insight_type)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS contact_messages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(20),
      subject VARCHAR(255) NOT NULL,
      message TEXT NOT NULL,
      status ENUM('new', 'read', 'responded', 'closed') DEFAULT 'new',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS promo_codes (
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
      INDEX idx_code (code)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS user_preferences (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      preferred_airlines JSON,
      preferred_time_slots JSON,
      budget_range JSON,
      frequent_destinations JSON,
      seat_preferences JSON,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE KEY unique_user (user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  ];

  for (const tableSQL of tables) {
    try {
      await pool.query(tableSQL);
    } catch (error) {
      logger.error(`Error creating table: ${error.message}`);
    }
  }

  logger.info('✅ All database tables initialized');
  
  // Seed initial data
  await seedInitialData();
};

const seedInitialData = async () => {
  try {
    // Check if data already exists
    const [airports] = await pool.query('SELECT COUNT(*) as count FROM airports');
    if (airports[0].count > 0) {
      logger.info('Data already seeded, skipping...');
      return;
    }

    // Insert airports
    const airportsData = [
      ['JFK', 'John F. Kennedy International Airport', 'New York', 'USA', 'America/New_York', 40.6413, -73.7781],
      ['LHR', 'London Heathrow Airport', 'London', 'UK', 'Europe/London', 51.4700, -0.4543],
      ['CDG', 'Charles de Gaulle Airport', 'Paris', 'France', 'Europe/Paris', 49.0097, 2.5479],
      ['DXB', 'Dubai International Airport', 'Dubai', 'UAE', 'Asia/Dubai', 25.2532, 55.3657],
      ['NRT', 'Narita International Airport', 'Tokyo', 'Japan', 'Asia/Tokyo', 35.7720, 140.3929],
      ['SIN', 'Singapore Changi Airport', 'Singapore', 'Singapore', 'Asia/Singapore', 1.3644, 103.9915],
      ['BOM', 'Chhatrapati Shivaji Maharaj International Airport', 'Mumbai', 'India', 'Asia/Kolkata', 19.0896, 72.8656],
      ['SFO', 'San Francisco International Airport', 'San Francisco', 'USA', 'America/Los_Angeles', 37.6213, -122.3790],
      ['BOS', 'Logan International Airport', 'Boston', 'USA', 'America/New_York', 42.3656, -71.0096],
      ['LAX', 'Los Angeles International Airport', 'Los Angeles', 'USA', 'America/Los_Angeles', 33.9416, -118.4085],
    ];
    await pool.query('INSERT INTO airports (code, name, city, country, timezone, latitude, longitude) VALUES ?', [airportsData]);

    // Insert airlines
    const airlinesData = [
      ['AF', 'Air France', 'https://logos.aiflybook.com/airfrance.png', 'France'],
      ['EK', 'Emirates', 'https://logos.aiflybook.com/emirates.png', 'UAE'],
      ['BA', 'British Airways', 'https://logos.aiflybook.com/ba.png', 'UK'],
      ['LH', 'Lufthansa', 'https://logos.aiflybook.com/lufthansa.png', 'Germany'],
      ['DL', 'Delta Airlines', 'https://logos.aiflybook.com/delta.png', 'USA'],
      ['SQ', 'Singapore Airlines', 'https://logos.aiflybook.com/singapore.png', 'Singapore'],
      ['NH', 'All Nippon Airways', 'https://logos.aiflybook.com/ana.png', 'Japan'],
      ['UA', 'United Airlines', 'https://logos.aiflybook.com/united.png', 'USA'],
      ['AA', 'American Airlines', 'https://logos.aiflybook.com/american.png', 'USA'],
      ['6E', 'IndiGo', 'https://logos.aiflybook.com/indigo.png', 'India'],
    ];
    await pool.query('INSERT INTO airlines (code, name, logo_url, country) VALUES ?', [airlinesData]);

    // Insert sample flights
    const flightsData = [
      [1, 'AF1234', 'JFK', 'CDG', '2024-06-15', '08:30:00', '2024-06-15', '22:45:00', 495, 'Boeing 777', 300, 245, 899.00, 'B12', 'T1', 0],
      [2, 'EK5678', 'LHR', 'DXB', '2024-06-16', '11:00:00', '2024-06-17', '02:30:00', 570, 'Airbus A380', 350, 280, 749.00, 'A5', 'T3', 1],
      [3, 'BA9012', 'JFK', 'LHR', '2024-06-17', '06:15:00', '2024-06-17', '20:00:00', 465, 'Boeing 787', 250, 180, 1299.00, 'C8', 'T5', 0],
      [4, 'LH3456', 'JFK', 'CDG', '2024-06-18', '14:30:00', '2024-06-19', '05:15:00', 645, 'Airbus A350', 280, 190, 599.00, 'D3', 'T2', 1],
      [5, 'DL7890', 'JFK', 'CDG', '2024-06-19', '09:45:00', '2024-06-19', '23:30:00', 525, 'Boeing 767', 220, 175, 979.00, 'E6', 'T4', 0],
      [6, 'SQ2345', 'SFO', 'NRT', '2024-06-20', '10:30:00', '2024-06-21', '06:45:00', 855, 'Airbus A380', 350, 220, 549.00, 'F2', 'T1', 2],
      [7, 'NH7890', 'SFO', 'NRT', '2024-06-21', '15:00:00', '2024-06-22', '10:30:00', 690, 'Boeing 787', 280, 200, 1249.00, 'G5', 'T2', 0],
      [8, 'UA3456', 'LAX', 'LHR', '2024-06-22', '18:30:00', '2024-06-23', '12:45:00', 615, 'Boeing 777', 300, 250, 799.00, 'H8', 'T3', 0],
      [9, 'AA5678', 'BOS', 'CDG', '2024-06-23', '20:00:00', '2024-06-24', '09:30:00', 510, 'Boeing 767', 220, 165, 1099.00, 'I4', 'T4', 0],
      [10, '6E1234', 'BOM', 'LHR', '2024-06-24', '02:15:00', '2024-06-24', '08:45:00', 570, 'Boeing 787', 280, 195, 899.00, 'J6', 'T2', 1],
    ];
    await pool.query(
      'INSERT INTO flights (airline_id, flight_number, from_airport_code, to_airport_code, depart_date, depart_time, arrival_date, arrival_time, duration, aircraft_type, total_seats, available_seats, base_price, gate, terminal, stops) VALUES ?',
      [flightsData]
    );

    // Insert promo codes
    const promoCodesData = [
      ['SUMMER40', 'Summer Sale 40% OFF', 'percentage', 40.00, 500.00, 200.00, '2024-06-01', '2024-08-31', 1000],
      ['FIRST25', 'First Flight 25% OFF', 'percentage', 25.00, 0.00, 150.00, '2024-01-01', '2024-12-31', null],
      ['WEEKEND30', 'Weekend Getaway 30% OFF', 'percentage', 30.00, 300.00, 150.00, '2024-06-01', '2024-07-31', 500],
      ['CYBER50', 'Cyber Monday 50% OFF', 'percentage', 50.00, 1000.00, 500.00, '2024-06-01', '2024-06-30', 100],
      ['EARLY35', 'Early Bird 35% OFF', 'percentage', 35.00, 400.00, 250.00, '2024-01-01', '2024-12-31', null],
    ];
    await pool.query(
      'INSERT INTO promo_codes (code, description, discount_type, discount_value, min_purchase, max_discount, valid_from, valid_until, usage_limit) VALUES ?',
      [promoCodesData]
    );

    // Create admin user (password: admin123)
    const bcrypt = await import('bcryptjs');
    const adminPassword = await bcrypt.default.hash('admin123', 10);
    await pool.query(
      'INSERT INTO users (name, email, password, role, is_verified) VALUES (?, ?, ?, ?, ?)',
      ['Admin User', 'admin@aiflybook.com', adminPassword, 'admin', true]
    );

    logger.info('✅ Initial data seeded successfully');
  } catch (error) {
    logger.error('Error seeding data:', error);
  }
};

export const getConnection = () => {
  if (!pool) {
    throw new Error('Database not initialized');
  }
  return pool;
};

export default pool;
