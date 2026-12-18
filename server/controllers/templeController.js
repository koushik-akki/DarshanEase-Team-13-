import Temple from '../models/Temple.js';
import DarshanSlot from '../models/DarshanSlot.js';
import Booking from '../models/Booking.js';

// Helper to parse JSON strings sent via multipart FormData
const parseJsonField = (value, fallback) => {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    try {
      return JSON.parse(value);
    } catch {
      return value.split(',').map((item) => item.trim()).filter(Boolean);
    }
  }
  return fallback;
};

// @desc    Get all temples with search, state filter & pagination
// @route   GET /api/temples
// @access  Public
export const getTemples = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 12));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.activeOnly === 'true') {
      filter.isActive = true;
    }
    if (req.query.state && req.query.state.trim()) {
      filter.state = new RegExp(req.query.state.trim(), 'i');
    }
    if (req.query.search && req.query.search.trim()) {
      const regex = new RegExp(req.query.search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { location: regex },
        { state: regex },
        { deity: regex }
      ];
    }

    const [items, total] = await Promise.all([
      Temple.find(filter).sort({ createdAt: 1 }).skip(skip).limit(limit),
      Temple.countDocuments(filter)
    ]);

    res.json({
      success: true,
      message: 'Temples retrieved successfully',
      data: {
        items,
        total,
        page,
        pages: Math.ceil(total / limit) || 1
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single temple details
// @route   GET /api/temples/:id
// @access  Public
export const getTempleById = async (req, res, next) => {
  try {
    const temple = await Temple.findById(req.params.id);

    if (!temple) {
      res.status(404);
      throw new Error('Temple not found');
    }

    res.json({
      success: true,
      message: 'Temple retrieved successfully',
      data: temple
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new temple
// @route   POST /api/temples
// @access  Admin
export const createTemple = async (req, res, next) => {
  try {
    const {
      name,
      location,
      state,
      deity,
      description,
      timings,
      dressCode,
      image,
      highlights,
      ticketCategories,
      isActive
    } = req.body;

    const imagePath = req.file ? `/uploads/${req.file.filename}` : (image || '');

    const temple = await Temple.create({
      name,
      location,
      state,
      deity,
      description,
      timings,
      dressCode: dressCode || 'Traditional attire recommended',
      image: imagePath,
      highlights: parseJsonField(highlights, []),
      ticketCategories: parseJsonField(ticketCategories, undefined),
      isActive: isActive !== undefined ? isActive === 'true' || isActive === true : true,
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Temple created successfully',
      data: temple
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update temple details
// @route   PUT /api/temples/:id
// @access  Admin
export const updateTemple = async (req, res, next) => {
  try {
    const temple = await Temple.findById(req.params.id);

    if (!temple) {
      res.status(404);
      throw new Error('Temple not found');
    }

    const fields = ['name', 'location', 'state', 'deity', 'description', 'timings', 'dressCode'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        temple[field] = req.body[field];
      }
    });

    if (req.file) {
      temple.image = `/uploads/${req.file.filename}`;
    } else if (req.body.image !== undefined) {
      temple.image = req.body.image;
    }

    if (req.body.highlights !== undefined) {
      temple.highlights = parseJsonField(req.body.highlights, temple.highlights);
    }

    if (req.body.ticketCategories !== undefined) {
      temple.ticketCategories = parseJsonField(req.body.ticketCategories, temple.ticketCategories);
    }

    if (req.body.isActive !== undefined) {
      temple.isActive = req.body.isActive === 'true' || req.body.isActive === true;
    }

    const updated = await temple.save();

    res.json({
      success: true,
      message: 'Temple updated successfully',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a temple
// @route   DELETE /api/temples/:id
// @access  Admin
export const deleteTemple = async (req, res, next) => {
  try {
    const temple = await Temple.findById(req.params.id);

    if (!temple) {
      res.status(404);
      throw new Error('Temple not found');
    }

    const activeBookings = await Booking.countDocuments({
      temple: temple._id,
      status: { $in: ['confirmed', 'pending_payment'] }
    });

    if (activeBookings > 0) {
      res.status(400);
      throw new Error('Cannot delete temple with active or pending bookings');
    }

    await DarshanSlot.deleteMany({ temple: temple._id });
    await temple.deleteOne();

    res.json({
      success: true,
      message: 'Temple deleted successfully',
      data: { _id: req.params.id }
    });
  } catch (error) {
    next(error);
  }
};
