import express from 'express';
import {
  getDashboardStats,
  getUsers,
  toggleUserStatus
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getUsers);
router.put('/users/:id/status', toggleUserStatus);

export default router;
