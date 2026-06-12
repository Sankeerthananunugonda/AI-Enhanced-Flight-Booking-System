import express from 'express';
import { processPayment, refundPayment } from '../controllers/paymentController.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);

router.post('/', processPayment);
router.post('/:paymentId/refund', refundPayment);

export default router;
