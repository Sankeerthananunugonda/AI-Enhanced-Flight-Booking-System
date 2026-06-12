import express from 'express';
import { getConnection } from '../config/database.js';
import logger from '../config/logger.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    const db = getConnection();

    await db.query(
      'INSERT INTO contact_messages (name, email, phone, subject, message, status) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, phone, subject, message, 'new']
    );

    logger.info(`Contact message received from ${email}: ${subject}`);

    res.json({
      status: 'success',
      message: 'Your message has been sent successfully. We will get back to you soon!',
    });
  } catch (error) {
    logger.error('Contact form error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to send message' });
  }
});

router.get('/messages', async (req, res) => {
  try {
    const db = getConnection();
    const [messages] = await db.query(
      'SELECT * FROM contact_messages ORDER BY created_at DESC'
    );
    res.json({ status: 'success', data: { messages } });
  } catch (error) {
    logger.error('Get messages error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to get messages' });
  }
});

export default router;
