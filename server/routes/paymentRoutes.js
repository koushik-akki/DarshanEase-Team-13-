import express from 'express';
import {
  processMockPayment,
  getMyPayments,
  getAllPayments,
  processRefund
} from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/checkout', protect, processMockPayment);
router.get('/my', protect, getMyPayments);
router.get('/', protect, authorize('admin'), getAllPayments);
router.put('/:id/refund', protect, authorize('admin'), processRefund);

export default router;
