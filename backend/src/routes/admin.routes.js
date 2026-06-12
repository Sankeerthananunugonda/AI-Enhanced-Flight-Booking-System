import express from 'express';
import { getDashboardStats, getAllBookings, getAnalytics } from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/bookings', getAllBookings);
router.get('/analytics', getAnalytics);

export default router;
