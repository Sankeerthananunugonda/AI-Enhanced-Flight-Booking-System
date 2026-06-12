import { getConnection } from '../config/database.js';
import logger from '../config/logger.js';
import { v4 as uuidv4 } from 'uuid';

export const processPayment = async (req, res) => {
  try {
    const { bookingId, amount, paymentMethod, cardDetails } = req.body;
    const db = getConnection();

    // Verify booking exists and belongs to user
    const [bookings] = await db.query(
      'SELECT * FROM bookings WHERE id = ? AND user_id = ?',
      [bookingId, req.userId]
    );

    if (bookings.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Booking not found' });
    }

    const booking = bookings[0];

    if (booking.status !== 'pending') {
      return res.status(400).json({ status: 'error', message: 'Booking is not in pending status' });
    }

    // Generate transaction ID
    const transactionId = 'TXN' + Date.now() + uuidv4().substring(0, 8).toUpperCase();

    // Simulate payment processing
    // In production, integrate with Stripe/Razorpay/etc.
    const paymentSuccess = await simulatePaymentGateway(paymentMethod, cardDetails);

    if (!paymentSuccess.success) {
      // Record failed payment
      await db.query(
        `INSERT INTO payments (booking_id, user_id, amount, payment_method, payment_status, transaction_id, payment_gateway)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [bookingId, req.userId, amount, paymentMethod, 'failed', transactionId, 'internal']
      );

      return res.status(400).json({ status: 'error', message: 'Payment failed' });
    }

    // Record successful payment
    await db.query(
      `INSERT INTO payments (booking_id, user_id, amount, payment_method, payment_status, transaction_id, payment_gateway)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [bookingId, req.userId, amount, paymentMethod, 'completed', transactionId, 'internal']
    );

    // Update booking status
    await db.query(
      'UPDATE bookings SET status = ? WHERE id = ?',
      ['confirmed', bookingId]
    );

    logger.info(`Payment successful: ${transactionId} for booking ${booking.booking_id}`);

    res.json({
      status: 'success',
      message: 'Payment processed successfully',
      data: {
        transactionId,
        amount,
        paymentStatus: 'completed',
      },
    });
  } catch (error) {
    logger.error('Payment error:', error);
    res.status(500).json({ status: 'error', message: 'Payment processing failed' });
  }
};

export const refundPayment = async (req, res) => {
  try {
    const { paymentId } = req.params;
    const db = getConnection();

    const [payments] = await db.query(
      'SELECT * FROM payments WHERE id = ? AND user_id = ?',
      [paymentId, req.userId]
    );

    if (payments.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Payment not found' });
    }

    const payment = payments[0];

    if (payment.payment_status !== 'completed') {
      return res.status(400).json({ status: 'error', message: 'Payment not eligible for refund' });
    }

    // Process refund
    await db.query(
      'UPDATE payments SET payment_status = ?, refund_amount = ?, refund_date = NOW() WHERE id = ?',
      ['refunded', payment.amount, paymentId]
    );

    res.json({
      status: 'success',
      message: 'Refund processed successfully',
      data: { refundAmount: payment.amount },
    });
  } catch (error) {
    logger.error('Refund error:', error);
    res.status(500).json({ status: 'error', message: 'Refund processing failed' });
  }
};

/**
 * Simulate payment gateway
 * In production, replace with real Stripe/Razorpay integration
 */
async function simulatePaymentGateway(method, cardDetails) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Simulate success/failure (in production, this would be real API call)
  if (method === 'card' && cardDetails?.cardNumber) {
    // Basic validation
    const cardNum = cardDetails.cardNumber.replace(/\s/g, '');
    if (cardNum.length < 13) {
      return { success: false, message: 'Invalid card number' };
    }
  }

  return { success: true, transactionId: 'TXN' + Date.now() };
}
