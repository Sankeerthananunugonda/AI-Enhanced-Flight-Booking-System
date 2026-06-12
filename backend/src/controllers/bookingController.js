import { getConnection } from '../config/database.js';
import logger from '../config/logger.js';
import { v4 as uuidv4 } from 'uuid';

export const createBooking = async (req, res) => {
  try {
    const { flightId, passengers, seats, totalPrice } = req.body;
    const db = getConnection();

    // Generate booking ID
    const bookingId = 'BK' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();

    // Check flight availability
    const [flights] = await db.query('SELECT available_seats, base_price FROM flights WHERE id = ?', [flightId]);
    if (flights.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Flight not found' });
    }

    if (flights[0].available_seats < passengers) {
      return res.status(400).json({ status: 'error', message: 'Not enough seats available' });
    }

    // Create booking
    const [result] = await db.query(
      'INSERT INTO bookings (booking_id, user_id, flight_id, passengers, seats, total_price, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [bookingId, req.userId, flightId, passengers, JSON.stringify(seats), totalPrice, 'pending']
    );

    // Reserve seats
    if (seats && seats.length > 0) {
      const seatValues = seats.map(seat => [flightId, seat]);
      await db.query(
        'UPDATE seats SET is_available = FALSE WHERE flight_id = ? AND seat_number IN (?)',
        [flightId, seatValues]
      );
    }

    // Update available seats
    await db.query(
      'UPDATE flights SET available_seats = available_seats - ? WHERE id = ?',
      [passengers, flightId]
    );

    logger.info(`Booking created: ${bookingId} by user ${req.userId}`);

    res.status(201).json({
      status: 'success',
      message: 'Booking created successfully',
      data: {
        bookingId,
        id: result.insertId,
      },
    });
  } catch (error) {
    logger.error('Create booking error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to create booking' });
  }
};

export const getUserBookings = async (req, res) => {
  try {
    const db = getConnection();
    const [bookings] = await db.query(
      `SELECT 
        b.*, f.flight_number, f.from_airport_code, f.to_airport_code,
        f.depart_date, f.depart_time, f.arrival_date, f.arrival_time,
        f.gate, f.terminal, f.duration, f.stops,
        a.name as airline_name, a.code as airline_code, a.logo_url,
        ap1.city as from_city, ap2.city as to_city
      FROM bookings b
      JOIN flights f ON b.flight_id = f.id
      JOIN airlines a ON f.airline_id = a.id
      JOIN airports ap1 ON f.from_airport_code = ap1.code
      JOIN airports ap2 ON f.to_airport_code = ap2.code
      WHERE b.user_id = ?
      ORDER BY b.booking_date DESC`,
      [req.userId]
    );

    res.json({
      status: 'success',
      data: {
        bookings,
        count: bookings.length,
      },
    });
  } catch (error) {
    logger.error('Get bookings error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to get bookings' });
  }
};

export const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const db = getConnection();

    const [bookings] = await db.query(
      `SELECT 
        b.*, f.flight_number, f.from_airport_code, f.to_airport_code,
        f.depart_date, f.depart_time, f.arrival_date, f.arrival_time,
        f.gate, f.terminal, f.duration, f.aircraft_type,
        a.name as airline_name, a.code as airline_code, a.logo_url,
        ap1.name as from_airport_name, ap1.city as from_city, ap1.country as from_country,
        ap2.name as to_airport_name, ap2.city as to_city, ap2.country as to_country
      FROM bookings b
      JOIN flights f ON b.flight_id = f.id
      JOIN airlines a ON f.airline_id = a.id
      JOIN airports ap1 ON f.from_airport_code = ap1.code
      JOIN airports ap2 ON f.to_airport_code = ap2.code
      WHERE b.id = ? AND b.user_id = ?`,
      [id, req.userId]
    );

    if (bookings.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Booking not found' });
    }

    res.json({
      status: 'success',
      data: { booking: bookings[0] },
    });
  } catch (error) {
    logger.error('Get booking error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to get booking' });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const db = getConnection();

    // Get booking details
    const [bookings] = await db.query(
      'SELECT * FROM bookings WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );

    if (bookings.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Booking not found' });
    }

    const booking = bookings[0];

    if (booking.status === 'cancelled') {
      return res.status(400).json({ status: 'error', message: 'Booking already cancelled' });
    }

    // Cancel booking
    await db.query(
      'UPDATE bookings SET status = ?, cancellation_date = NOW(), cancellation_reason = ? WHERE id = ?',
      ['cancelled', reason || 'User requested cancellation', id]
    );

    // Release seats
    const seats = typeof booking.seats === 'string' ? JSON.parse(booking.seats) : booking.seats;
    if (seats && seats.length > 0) {
      const seatValues = seats.map(seat => [booking.flight_id, seat]);
      await db.query(
        'UPDATE seats SET is_available = TRUE WHERE flight_id = ? AND seat_number IN (?)',
        [booking.flight_id, seatValues]
      );
    }

    // Update available seats
    await db.query(
      'UPDATE flights SET available_seats = available_seats + ? WHERE id = ?',
      [booking.passengers, booking.flight_id]
    );

    logger.info(`Booking cancelled: ${booking.booking_id} by user ${req.userId}`);

    res.json({
      status: 'success',
      message: 'Booking cancelled successfully',
      data: { refundAmount: booking.total_price },
    });
  } catch (error) {
    logger.error('Cancel booking error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to cancel booking' });
  }
};
