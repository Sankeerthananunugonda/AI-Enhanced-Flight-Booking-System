import axios from 'axios';
import logger from '../config/logger.js';
import { getConnection } from '../config/database.js';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';
const ML_API_KEY = process.env.ML_API_KEY || '';

class MLService {
  /**
   * Get flight recommendations based on user preferences
   */
  async getFlightRecommendations(userId, searchParams) {
    try {
      // Try calling ML service
      const response = await axios.post(
        `${ML_SERVICE_URL}/api/recommend`,
        { userId, ...searchParams },
        { headers: { 'X-API-Key': ML_API_KEY }, timeout: 5000 }
      );

      // Cache prediction
      await this.cachePrediction(userId, 'flight_recommendation', searchParams, response.data);

      return response.data;
    } catch (error) {
      logger.warn('ML service unavailable, using fallback algorithm:', error.message);
      return this.flightRecommendationFallback(userId, searchParams);
    }
  }

  /**
   * Predict booking trends and demand
   */
  async predictBookingTrends(params) {
    try {
      const response = await axios.post(
        `${ML_SERVICE_URL}/api/predict`,
        params,
        { headers: { 'X-API-Key': ML_API_KEY }, timeout: 5000 }
      );
      return response.data;
    } catch (error) {
      logger.warn('ML service unavailable, using fallback prediction:', error.message);
      return this.bookingTrendsFallback(params);
    }
  }

  /**
   * Predict seat occupancy
   */
  async predictOccupancy(flightId) {
    try {
      const response = await axios.post(
        `${ML_SERVICE_URL}/api/occupancy`,
        { flightId },
        { headers: { 'X-API-Key': ML_API_KEY }, timeout: 5000 }
      );
      return response.data;
    } catch (error) {
      return this.occupancyFallback(flightId);
    }
  }

  /**
   * Fallback recommendation algorithm (when ML service is down)
   * Uses rule-based scoring
   */
  async flightRecommendationFallback(userId, searchParams) {
    const db = getConnection();
    const { from, to, departDate, travelers = 1, budget } = searchParams;

    let query = `
      SELECT f.*, a.name as airline_name, a.code as airline_code,
        ap1.city as from_city, ap2.city as to_city
      FROM flights f
      JOIN airlines a ON f.airline_id = a.id
      JOIN airports ap1 ON f.from_airport_code = ap1.code
      JOIN airports ap2 ON f.to_airport_code = ap2.code
      WHERE f.available_seats >= ? AND f.status = 'scheduled'
    `;
    const params = [parseInt(travelers)];

    if (from) { query += ' AND f.from_airport_code = ?'; params.push(from); }
    if (to) { query += ' AND f.to_airport_code = ?'; params.push(to); }
    if (departDate) { query += ' AND f.depart_date = ?'; params.push(departDate); }

    const [flights] = await db.query(query, params);

    // Score each flight
    const scoredFlights = flights.map(flight => {
      let score = 50; // Base score
      const reasons = [];

      // Price score (lower is better)
      if (flight.base_price < 700) {
        score += 20;
        reasons.push('Great price');
      } else if (flight.base_price < 1000) {
        score += 10;
        reasons.push('Good price');
      }

      // Duration score (shorter is better)
      if (flight.duration < 360) { // < 6 hours
        score += 15;
        reasons.push('Short duration');
      } else if (flight.duration < 600) {
        score += 8;
        reasons.push('Reasonable duration');
      }

      // Stops score (fewer is better)
      if (flight.stops === 0) {
        score += 15;
        reasons.push('Non-stop flight');
      } else if (flight.stops === 1) {
        score += 5;
      }

      // Available seats (more is better)
      const availabilityRatio = flight.available_seats / flight.total_seats;
      if (availabilityRatio > 0.7) {
        score += 5;
        reasons.push('Plenty of seats');
      } else if (availabilityRatio < 0.2) {
        score -= 10;
        reasons.push('Limited seats');
      }

      return { ...flight, ai_score: Math.min(100, score), ai_reasons: reasons };
    });

    // Sort by score descending
    scoredFlights.sort((a, b) => b.ai_score - a.ai_score);

    return {
      status: 'success',
      recommendations: scoredFlights.slice(0, 10),
      algorithm: 'fallback',
      message: 'Using built-in recommendation engine',
    };
  }

  /**
   * Fallback booking trends prediction
   */
  async bookingTrendsFallback(params) {
    const db = getConnection();
    const { route } = params;

    // Get historical data for the route
    const [bookings] = await db.query(
      `SELECT COUNT(*) as booking_count, AVG(b.total_price) as avg_price
       FROM bookings b
       JOIN flights f ON b.flight_id = f.id
       WHERE f.from_airport_code = ? AND f.to_airport_code = ?`,
      [route?.from, route?.to]
    );

    const bookingCount = bookings[0]?.booking_count || 0;
    const avgPrice = bookings[0]?.avg_price || 800;

    // Simple trend analysis
    const demandLevel = bookingCount > 50 ? 'High' : bookingCount > 20 ? 'Medium' : 'Low';
    const trend = bookingCount > 30 ? 'increasing' : 'stable';

    return {
      status: 'success',
      predictions: {
        demandLevel,
        trend,
        avgPrice: Math.round(avgPrice),
        bookingCount,
        forecast: {
          nextWeek: Math.round(bookingCount * 0.25),
          nextMonth: Math.round(bookingCount * 1.1),
        },
      },
    };
  }

  /**
   * Fallback occupancy prediction
   */
  async occupancyFallback(flightId) {
    const db = getConnection();
    const [flights] = await db.query(
      'SELECT total_seats, available_seats, depart_date FROM flights WHERE id = ?',
      [flightId]
    );

    if (flights.length === 0) {
      return { status: 'error', message: 'Flight not found' };
    }

    const flight = flights[0];
    const daysUntilDeparture = Math.max(1, Math.ceil((new Date(flight.depart_date) - new Date()) / (1000 * 60 * 60 * 24)));
    const occupancyRate = ((flight.total_seats - flight.available_seats) / flight.total_seats) * 100;

    // Predict future occupancy
    const predictedOccupancy = Math.min(95, occupancyRate + (10 / Math.log(daysUntilDeparture + 1)));

    return {
      status: 'success',
      occupancy: {
        current: Math.round(occupancyRate),
        predicted: Math.round(predictedOccupancy),
        availableSeats: flight.available_seats,
        totalSeats: flight.total_seats,
        daysUntilDeparture,
      },
    };
  }

  /**
   * Cache ML prediction in database
   */
  async cachePrediction(userId, type, input, result) {
    try {
      const db = getConnection();
      await db.query(
        `INSERT INTO ml_predictions (user_id, prediction_type, input_data, prediction_result, confidence_score, expires_at)
         VALUES (?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))`,
        [userId, type, JSON.stringify(input), JSON.stringify(result), 85.0]
      );
    } catch (error) {
      logger.error('Cache prediction error:', error);
    }
  }
}

export default new MLService();
