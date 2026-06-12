import express from 'express';
import {
  searchFlights,
  getFlightById,
  getAllFlights,
  createFlight,
  updateFlight,
  deleteFlight,
} from '../controllers/flightController.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/search', searchFlights);
router.get('/', getAllFlights);
router.get('/:id', getFlightById);
router.post('/', authenticate, authorize('admin'), createFlight);
router.put('/:id', authenticate, authorize('admin'), updateFlight);
router.delete('/:id', authenticate, authorize('admin'), deleteFlight);

export default router;
