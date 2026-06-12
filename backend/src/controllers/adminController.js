import { getConnection } from '../config/database.js';
import logger from '../config/logger.js';

export const getDashboardStats = async (req, res) => {
  try {
    const db = getConnection();

    // Total flights
    const [flightsResult] = await db.query('SELECT COUNT(*) as total FROM flights');
    const totalFlights = flightsResult[0].total;

    // Total bookings
    const [bookingsResult] = await db.query('SELECT COUNT(*) as total, SUM(total_price) as revenue FROM bookings WHERE status = "confirmed"');
    const totalBookings = bookingsResult[0].total;
    const totalRevenue = bookingsResult[0].revenue || 0;

    // Active users
    const [usersResult] = await db.query('SELECT COUNT(*) as total FROM users WHERE role = "user"');
    const activeUsers = usersResult[0].total;

    // Recent bookings
    const [recentBookings] = await db.query(
      `SELECT b.booking_id, b.total_price, b.status, b.booking_date, u.name as user_name
       FROM bookings b
       JOIN users u ON b.user_id = u.id
       ORDER BY b.booking_date DESC LIMIT 10`
    );

    // Booking trends (last 7 days)
    const [trends] = await db.query(
      `SELECT DATE(booking_date) as date, COUNT(*) as count
       FROM bookings
       WHERE booking_date >= DATE_SUB(NOW(), INTERVAL 7 DAY)
       GROUP BY DATE(booking_date)
       ORDER BY date ASC`
    );

    res.json({
      status: 'success',
      data: {
        totalFlights,
        totalBookings,
        activeUsers,
        totalRevenue: Math.round(totalRevenue),
        recentBookings,
        bookingTrends: trends,
      },
    });
  } catch (error) {
    logger.error('Dashboard stats error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to get dashboard stats' });
  }
};

export const getAllBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const db = getConnection();

    let query = `
      SELECT b.*, u.name as user_name, u.email as user_email,
        f.flight_number, f.from_airport_code, f.to_airport_code, f.depart_date,
        a.name as airline_name
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN flights f ON b.flight_id = f.id
      JOIN airlines a ON f.airline_id = a.id
    `;

    const params = [];
    if (status) {
      query += ' WHERE b.status = ?';
      params.push(status);
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    query += ' ORDER BY b.booking_date DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [bookings] = await db.query(query, params);

    res.json({
      status: 'success',
      data: { bookings, page: parseInt(page), limit: parseInt(limit) },
    });
  } catch (error) {
    logger.error('Get all bookings error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to get bookings' });
  }
};

export const getAnalytics = async (req, res) => {
  try {
    const db = getConnection();

    // Revenue by month (last 12 months)
    const [revenueByMonth] = await db.query(
      `SELECT DATE_FORMAT(booking_date, '%Y-%m') as month, SUM(total_price) as revenue, COUNT(*) as bookings
       FROM bookings
       WHERE status = 'confirmed' AND booking_date >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
       GROUP BY month
       ORDER BY month ASC`
    );

    // Top routes
    const [topRoutes] = await db.query(
      `SELECT f.from_airport_code, f.to_airport_code, COUNT(*) as booking_count, AVG(b.total_price) as avg_price
       FROM bookings b
       JOIN flights f ON b.flight_id = f.id
       WHERE b.status = 'confirmed'
       GROUP BY f.from_airport_code, f.to_airport_code
       ORDER BY booking_count DESC
       LIMIT 10`
    );

    // Airline performance
    const [airlinePerformance] = await db.query(
      `SELECT a.name as airline, COUNT(b.id) as bookings, AVG(b.total_price) as avg_revenue
       FROM bookings b
       JOIN flights f ON b.flight_id = f.id
       JOIN airlines a ON f.airline_id = a.id
       WHERE b.status = 'confirmed'
       GROUP BY a.id
       ORDER BY bookings DESC`
    );

    res.json({
      status: 'success',
      data: {
        revenueByMonth,
        topRoutes,
        airlinePerformance,
      },
    });
  } catch (error) {
    logger.error('Analytics error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to get analytics' });
  }
};
