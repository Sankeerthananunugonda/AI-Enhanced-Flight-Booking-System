import { getConnection } from '../config/database.js';
import logger from '../config/logger.js';

export const searchFlights = async (req, res) => {
  try {
    const { from, to, departDate, returnDate, travelers = 1, tripType = 'one-way' } = req.query;
    const db = getConnection();

    let query = `
      SELECT 
        f.id, f.flight_number, f.from_airport_code, f.to_airport_code,
        f.depart_date, f.depart_time, f.arrival_date, f.arrival_time,
        f.duration, f.aircraft_type, f.total_seats, f.available_seats,
        f.base_price, f.status, f.gate, f.terminal, f.stops,
        a.name as airline_name, a.code as airline_code, a.logo_url,
        ap1.name as from_name, ap1.city as from_city,
        ap2.name as to_name, ap2.city as to_city
      FROM flights f
      JOIN airlines a ON f.airline_id = a.id
      JOIN airports ap1 ON f.from_airport_code = ap1.code
      JOIN airports ap2 ON f.to_airport_code = ap2.code
      WHERE f.available_seats >= ? AND f.status = 'scheduled'
    `;

    const params = [parseInt(travelers)];

    if (from) {
      query += ' AND f.from_airport_code = ?';
      params.push(from);
    }

    if (to) {
      query += ' AND f.to_airport_code = ?';
      params.push(to);
    }

    if (departDate) {
      query += ' AND f.depart_date = ?';
      params.push(departDate);
    }

    query += ' ORDER BY f.base_price ASC LIMIT 50';

    const [flights] = await db.query(query, params);

    res.json({
      status: 'success',
      data: {
        flights,
        count: flights.length,
        searchParams: { from, to, departDate, returnDate, travelers, tripType },
      },
    });
  } catch (error) {
    logger.error('Search flights error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to search flights' });
  }
};

export const getFlightById = async (req, res) => {
  try {
    const { id } = req.params;
    const db = getConnection();

    const [flights] = await db.query(
      `SELECT 
        f.*, a.name as airline_name, a.code as airline_code, a.logo_url,
        ap1.name as from_name, ap1.city as from_city, ap1.country as from_country,
        ap2.name as to_name, ap2.city as to_city, ap2.country as to_country
      FROM flights f
      JOIN airlines a ON f.airline_id = a.id
      JOIN airports ap1 ON f.from_airport_code = ap1.code
      JOIN airports ap2 ON f.to_airport_code = ap2.code
      WHERE f.id = ?`,
      [id]
    );

    if (flights.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Flight not found' });
    }

    // Get available seats
    const [seats] = await db.query(
      'SELECT seat_number, seat_class, is_available, extra_price FROM seats WHERE flight_id = ? AND is_available = TRUE',
      [id]
    );

    res.json({
      status: 'success',
      data: {
        flight: flights[0],
        availableSeats: seats,
      },
    });
  } catch (error) {
    logger.error('Get flight error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to get flight' });
  }
};

export const getAllFlights = async (req, res) => {
  try {
    const db = getConnection();
    const [flights] = await db.query(
      `SELECT f.*, a.name as airline_name 
       FROM flights f 
       JOIN airlines a ON f.airline_id = a.id 
       ORDER BY f.depart_date DESC LIMIT 100`
    );

    res.json({ status: 'success', data: { flights, count: flights.length } });
  } catch (error) {
    logger.error('Get all flights error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to get flights' });
  }
};

export const createFlight = async (req, res) => {
  try {
    const flightData = req.body;
    const db = getConnection();

    const [result] = await db.query(
      `INSERT INTO flights (
        airline_id, flight_number, from_airport_code, to_airport_code,
        depart_date, depart_time, arrival_date, arrival_time,
        duration, aircraft_type, total_seats, available_seats, base_price, gate, terminal, stops
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        flightData.airline_id, flightData.flight_number, flightData.from_airport_code, flightData.to_airport_code,
        flightData.depart_date, flightData.depart_time, flightData.arrival_date, flightData.arrival_time,
        flightData.duration, flightData.aircraft_type, flightData.total_seats, flightData.total_seats,
        flightData.base_price, flightData.gate, flightData.terminal, flightData.stops || 0
      ]
    );

    // Create seats for the flight
    const flightId = result.insertId;
    const totalSeats = flightData.total_seats;
    const seats = [];
    const rows = Math.ceil(totalSeats / 6);
    const columns = ['A', 'B', 'C', 'D', 'E', 'F'];

    for (let i = 1; i <= rows; i++) {
      for (const col of columns) {
        if (seats.length >= totalSeats) break;
        const seatNumber = `${i}${col}`;
        const seatClass = i <= 3 ? 'business' : i <= 10 ? 'premium_economy' : 'economy';
        const extraPrice = i <= 3 ? 150 : i <= 10 ? 50 : 0;
        seats.push([flightId, seatNumber, seatClass, true, extraPrice]);
      }
    }

    if (seats.length > 0) {
      await db.query(
        'INSERT INTO seats (flight_id, seat_number, seat_class, is_available, extra_price) VALUES ?',
        [seats]
      );
    }

    res.status(201).json({
      status: 'success',
      message: 'Flight created successfully',
      data: { flightId },
    });
  } catch (error) {
    logger.error('Create flight error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to create flight' });
  }
};

export const updateFlight = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const db = getConnection();

    const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
    const values = Object.values(updates);

    await db.query(`UPDATE flights SET ${fields} WHERE id = ?`, [...values, id]);

    res.json({ status: 'success', message: 'Flight updated successfully' });
  } catch (error) {
    logger.error('Update flight error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to update flight' });
  }
};

export const deleteFlight = async (req, res) => {
  try {
    const { id } = req.params;
    const db = getConnection();

    await db.query('DELETE FROM flights WHERE id = ?', [id]);

    res.json({ status: 'success', message: 'Flight deleted successfully' });
  } catch (error) {
    logger.error('Delete flight error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to delete flight' });
  }
};
