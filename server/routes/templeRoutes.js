import express from 'express';
import {
  getTemples,
  getTempleById,
  createTemple,
  updateTemple,
  deleteTemple
} from '../controllers/templeController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getTemples);
router.get('/:id', getTempleById);
router.post('/', protect, authorize('admin'), upload.single('image'), createTemple);
router.put('/:id', protect, authorize('admin'), upload.single('image'), updateTemple);
router.delete('/:id', protect, authorize('admin'), deleteTemple);

export default router;
