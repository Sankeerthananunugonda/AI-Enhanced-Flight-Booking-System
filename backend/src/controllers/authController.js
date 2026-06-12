import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import { getConnection } from '../config/database.js';
import logger from '../config/logger.js';

const generateToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET || 'your_secret_key',
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

export const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ status: 'error', errors: errors.array() });
    }

    const { name, email, password, phone } = req.body;
    const db = getConnection();

    // Check if user exists
    const [existingUsers] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'User with this email already exists',
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const [result] = await db.query(
      'INSERT INTO users (name, email, password, phone, role, is_verified) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, hashedPassword, phone, 'user', false]
    );

    // Get created user
    const [users] = await db.query('SELECT id, name, email, phone, role, is_verified, created_at FROM users WHERE id = ?', [result.insertId]);
    const user = users[0];

    // Generate token
    const token = generateToken(user.id, user.role);

    logger.info(`New user registered: ${email}`);

    res.status(201).json({
      status: 'success',
      message: 'Registration successful',
      data: {
        user,
        token,
      },
    });
  } catch (error) {
    logger.error('Registration error:', error);
    res.status(500).json({ status: 'error', message: 'Registration failed', error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ status: 'error', errors: errors.array() });
    }

    const { email, password } = req.body;
    const db = getConnection();

    // Find user
    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password',
      });
    }

    const user = users[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password',
      });
    }

    // Generate token
    const token = generateToken(user.id, user.role);

    // Remove password from response
    delete user.password;

    logger.info(`User logged in: ${email}`);

    res.json({
      status: 'success',
      message: 'Login successful',
      data: {
        user,
        token,
      },
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({ status: 'error', message: 'Login failed', error: error.message });
  }
};

export const getProfile = async (req, res) => {
  try {
    const db = getConnection();
    const [users] = await db.query(
      'SELECT id, name, email, phone, role, avatar_url, is_verified, preferences, created_at FROM users WHERE id = ?',
      [req.userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    res.json({
      status: 'success',
      data: { user: users[0] },
    });
  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to get profile' });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, phone, preferences } = req.body;
    const db = getConnection();

    await db.query(
      'UPDATE users SET name = ?, phone = ?, preferences = ? WHERE id = ?',
      [name, phone, JSON.stringify(preferences), req.userId]
    );

    res.json({
      status: 'success',
      message: 'Profile updated successfully',
    });
  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to update profile' });
  }
};
