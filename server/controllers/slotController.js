import DarshanSlot from '../models/DarshanSlot.js';
import Temple from '../models/Temple.js';

// @desc    Get darshan slots with filters & pagination
// @route   GET /api/slots
// @access  Public
export const getSlots = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(100, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.temple) filter.temple = req.query.temple;
    if (req.query.date) filter.date = req.query.date;
    if (req.query.category) filter.categoryName = new RegExp(req.query.category, 'i');
    if (req.query.status) filter.status = req.query.status;

    const [items, total] = await Promise.all([
      DarshanSlot.find(filter)
        .populate('temple', 'name location state image')
        .sort({ date: 1, startTime: 1 })
        .skip(skip)
        .limit(limit),
      DarshanSlot.countDocuments(filter)
    ]);

    res.json({
      success: true,
      message: 'Darshan slots retrieved successfully',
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

// @desc    Get single darshan slot by ID
// @route   GET /api/slots/:id
// @access  Public
export const getSlotById = async (req, res, next) => {
  try {
    const slot = await DarshanSlot.findById(req.params.id).populate('temple', 'name location state');

    if (!slot) {
      res.status(404);
      throw new Error('Darshan slot not found');
    }

    res.json({
      success: true,
      message: 'Darshan slot retrieved successfully',
      data: slot
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a darshan slot
// @route   POST /api/slots
// @access  Admin
export const createSlot = async (req, res, next) => {
  try {
    const { temple, date, startTime, endTime, categoryName, price, totalCapacity, status } = req.body;

    const templeExists = await Temple.findById(temple);
    if (!templeExists) {
      res.status(404);
      throw new Error('Referenced temple not found');
    }

    const slot = await DarshanSlot.create({
      temple,
      date,
      startTime,
      endTime,
      categoryName,
      price,
      totalCapacity,
      status: status || 'open'
    });

    const populated = await slot.populate('temple', 'name location state');

    res.status(201).json({
      success: true,
      message: 'Darshan slot created successfully',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk-generate darshan slots across a date range
// @route   POST /api/slots/bulk
// @access  Admin
export const bulkCreateSlots = async (req, res, next) => {
  try {
    const { temple, startDate, endDate, templates } = req.body;

    if (!temple || !startDate || !endDate || !Array.isArray(templates) || templates.length === 0) {
      res.status(400);
      throw new Error('Please provide temple, startDate, endDate, and at least one slot template');
    }

    const templeExists = await Temple.findById(temple);
    if (!templeExists) {
      res.status(404);
      throw new Error('Referenced temple not found');
    }

    const start = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${endDate}T00:00:00Z`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      res.status(400);
      throw new Error('Invalid date range');
    }

    const dayDiff = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;
    if (dayDiff > 30) {
      res.status(400);
      throw new Error('Bulk generation is limited to 30 days at a time');
    }

    const docs = [];
    for (let i = 0; i < dayDiff; i += 1) {
      const current = new Date(start);
      current.setUTCDate(start.getUTCDate() + i);
      const dateStr = current.toISOString().slice(0, 10);

      templates.forEach((tpl) => {
        docs.push({
          temple,
          date: dateStr,
          startTime: tpl.startTime,
          endTime: tpl.endTime,
          categoryName: tpl.categoryName,
          price: Number(tpl.price),
          totalCapacity: Number(tpl.totalCapacity),
          status: 'open'
        });
      });
    }

    let createdCount = 0;
    try {
      const inserted = await DarshanSlot.insertMany(docs, { ordered: false });
      createdCount = inserted.length;
    } catch (err) {
      // Ignore duplicate key errors during bulk generation while still counting inserted docs
      if (err.code === 11000 || err.writeErrors) {
        createdCount = err.insertedDocs ? err.insertedDocs.length : 0;
      } else {
        throw err;
      }
    }

    res.status(201).json({
      success: true,
      message: `${createdCount} darshan slot(s) generated successfully`,
      data: { createdCount, attempted: docs.length }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a darshan slot
// @route   PUT /api/slots/:id
// @access  Admin
export const updateSlot = async (req, res, next) => {
  try {
    const slot = await DarshanSlot.findById(req.params.id);

    if (!slot) {
      res.status(404);
      throw new Error('Darshan slot not found');
    }

    if (req.body.totalCapacity !== undefined) {
      const newCap = Number(req.body.totalCapacity);
      if (newCap < slot.bookedCount) {
        res.status(400);
        throw new Error(`Total capacity cannot be less than already booked seats (${slot.bookedCount})`);
      }
      slot.totalCapacity = newCap;
    }

    if (req.body.startTime !== undefined) slot.startTime = req.body.startTime;
    if (req.body.endTime !== undefined) slot.endTime = req.body.endTime;
    if (req.body.categoryName !== undefined) slot.categoryName = req.body.categoryName;
    if (req.body.price !== undefined) slot.price = Number(req.body.price);

    if (req.body.status !== undefined) {
      slot.status = req.body.status;
    } else if (slot.status !== 'closed') {
      slot.status = slot.bookedCount >= slot.totalCapacity ? 'full' : 'open';
    }

    const updated = await slot.save();
    await updated.populate('temple', 'name location state');

    res.json({
      success: true,
      message: 'Darshan slot updated successfully',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a darshan slot
// @route   DELETE /api/slots/:id
// @access  Admin
export const deleteSlot = async (req, res, next) => {
  try {
    const slot = await DarshanSlot.findById(req.params.id);

    if (!slot) {
      res.status(404);
      throw new Error('Darshan slot not found');
    }

    if (slot.bookedCount > 0) {
      res.status(400);
      throw new Error('Cannot delete a darshan slot that already has bookings');
    }

    await slot.deleteOne();

    res.json({
      success: true,
      message: 'Darshan slot deleted successfully',
      data: { _id: req.params.id }
    });
  } catch (error) {
    next(error);
  }
};
