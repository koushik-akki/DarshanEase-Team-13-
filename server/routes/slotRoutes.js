import express from 'express';
import {
  getSlots,
  getSlotById,
  createSlot,
  bulkCreateSlots,
  updateSlot,
  deleteSlot
} from '../controllers/slotController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getSlots);
router.get('/:id', getSlotById);
router.post('/bulk', protect, authorize('admin'), bulkCreateSlots);
router.post('/', protect, authorize('admin'), createSlot);
router.put('/:id', protect, authorize('admin'), updateSlot);
router.delete('/:id', protect, authorize('admin'), deleteSlot);

export default router;
