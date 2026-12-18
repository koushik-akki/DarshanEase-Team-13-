import crypto from 'crypto';
import Booking from '../models/Booking.js';
import DarshanSlot from '../models/DarshanSlot.js';
import Payment from '../models/Payment.js';
import Notification from '../models/Notification.js';

const generateBookingRef = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `DE-${datePart}-${randPart}`;
};

// @desc    Create a new darshan booking (prevents overbooking atomically)
// @route   POST /api/bookings
// @access  Private
export const createBooking = async (req, res, next) => {
  try {
    const { slotId, devotees } = req.body;

    if (!slotId || !Array.isArray(devotees) || devotees.length === 0) {
      res.status(400);
      throw new Error('Please select a slot and add at least one devotee');
    }

    if (devotees.length > 10) {
      res.status(400);
      throw new Error('Maximum 10 devotees allowed per booking');
    }

    const ticketCount = devotees.length;

    // Atomic capacity check & increment so concurrent users cannot overbook the same slot
    const reservedSlot = await DarshanSlot.findOneAndUpdate(
      {
        _id: slotId,
        status: 'open',
        $expr: {
          $gte: [{ $subtract: ['$totalCapacity', '$bookedCount'] }, ticketCount]
        }
      },
      { $inc: { bookedCount: ticketCount } },
      { new: true }
    ).populate('temple', 'name location state');

    if (!reservedSlot) {
      res.status(400);
      throw new Error('Selected darshan slot is unavailable or does not have enough seats');
    }

    if (reservedSlot.bookedCount >= reservedSlot.totalCapacity) {
      reservedSlot.status = 'full';
      await reservedSlot.save();
    }

    const totalAmount = reservedSlot.price * ticketCount;
    const isFree = totalAmount === 0;

    let booking;
    try {
      booking = await Booking.create({
        bookingRef: generateBookingRef(),
        user: req.user._id,
        temple: reservedSlot.temple._id,
        slot: reservedSlot._id,
        darshanDate: reservedSlot.date,
        timeSlot: `${reservedSlot.startTime} - ${reservedSlot.endTime}`,
        categoryName: reservedSlot.categoryName,
        devotees,
        ticketCount,
        totalAmount,
        status: isFree ? 'confirmed' : 'pending_payment',
        paymentStatus: isFree ? 'paid' : 'pending',
        qrToken: crypto.randomUUID()
      });
    } catch (err) {
      // Roll back slot seat reservation if booking document fails validation
      await DarshanSlot.findByIdAndUpdate(reservedSlot._id, {
        $inc: { bookedCount: -ticketCount },
        status: 'open'
      });
      throw err;
    }

    if (isFree) {
      await Payment.create({
        booking: booking._id,
        user: req.user._id,
        temple: reservedSlot.temple._id,
        transactionId: `FREE-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        orderId: `ORD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        amount: 0,
        method: 'Free Darshan',
        status: 'success'
      });

      await Notification.create({
        user: req.user._id,
        title: 'Darshan Ticket Confirmed',
        message: `Your free Sarva Darshan pass (${booking.bookingRef}) for ${reservedSlot.temple.name} on ${reservedSlot.date} is confirmed.`,
        type: 'booking',
        relatedBooking: booking._id
      });
    }

    await booking.populate([
      { path: 'temple', select: 'name location state timings image dressCode' },
      { path: 'slot', select: 'date startTime endTime categoryName price' },
      { path: 'user', select: 'name email phone' }
    ]);

    res.status(201).json({
      success: true,
      message: isFree
        ? 'Darshan booking confirmed successfully!'
        : 'Booking reserved. Please complete payment to confirm your QR ticket.',
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's bookings
// @route   GET /api/bookings/my
// @access  Private
export const getMyBookings = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = { user: req.user._id };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search && req.query.search.trim()) {
      const regex = new RegExp(req.query.search.trim(), 'i');
      filter.$or = [{ bookingRef: regex }, { categoryName: regex }];
    }

    const [items, total] = await Promise.all([
      Booking.find(filter)
        .populate('temple', 'name location state image')
        .populate('slot', 'date startTime endTime categoryName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Booking.countDocuments(filter)
    ]);

    res.json({
      success: true,
      message: 'Your bookings retrieved successfully',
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

// @desc    Get all bookings (Admin)
// @route   GET /api/bookings
// @access  Admin
export const getAllBookings = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.temple) filter.temple = req.query.temple;
    if (req.query.search && req.query.search.trim()) {
      const regex = new RegExp(req.query.search.trim(), 'i');
      filter.$or = [{ bookingRef: regex }, { categoryName: regex }];
    }

    const [items, total] = await Promise.all([
      Booking.find(filter)
        .populate('user', 'name email phone')
        .populate('temple', 'name location state')
        .populate('slot', 'date startTime endTime')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Booking.countDocuments(filter)
    ]);

    res.json({
      success: true,
      message: 'All bookings retrieved successfully',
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

// @desc    Get booking by ID (owner or admin)
// @route   GET /api/bookings/:id
// @access  Private
export const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name email phone city')
      .populate('temple', 'name location state deity timings dressCode image')
      .populate('slot', 'date startTime endTime categoryName price');

    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to view this booking');
    }

    res.json({
      success: true,
      message: 'Booking retrieved successfully',
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel booking & release slot capacity
// @route   PUT /api/bookings/:id/cancel
// @access  Private (owner or admin)
export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('temple', 'name');

    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to cancel this booking');
    }

    if (booking.status === 'cancelled') {
      res.status(400);
      throw new Error('Booking is already cancelled');
    }

    if (booking.status === 'checked_in') {
      res.status(400);
      throw new Error('Cannot cancel a booking that has already been checked in');
    }

    // Release seats back to the slot
    const slot = await DarshanSlot.findById(booking.slot);
    if (slot) {
      slot.bookedCount = Math.max(0, slot.bookedCount - booking.ticketCount);
      if (slot.status === 'full' && slot.bookedCount < slot.totalCapacity) {
        slot.status = 'open';
      }
      await slot.save();
    }

    booking.status = 'cancelled';
    booking.cancellationReason = req.body.reason?.trim() || 'Cancelled by user';
    booking.cancelledAt = new Date();

    if (booking.paymentStatus === 'paid' && booking.totalAmount > 0) {
      booking.paymentStatus = 'refund_requested';
      await Payment.findOneAndUpdate(
        { booking: booking._id, status: 'success' },
        { status: 'refund_pending' }
      );
    }

    await booking.save();

    await Notification.create({
      user: booking.user,
      title: 'Booking Cancelled',
      message:
        booking.paymentStatus === 'refund_requested'
          ? `Booking ${booking.bookingRef} for ${booking.temple?.name || 'Temple'} has been cancelled. A refund of INR ${booking.totalAmount} is pending admin processing.`
          : `Booking ${booking.bookingRef} for ${booking.temple?.name || 'Temple'} has been cancelled.`,
      type: 'cancellation',
      relatedBooking: booking._id
    });

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify QR token or booking reference & optionally check in
// @route   POST /api/bookings/verify-qr
// @access  Admin
export const verifyQrTicket = async (req, res, next) => {
  try {
    const { qrToken, bookingRef, checkIn } = req.body;
    const lookup = (qrToken || bookingRef || '').trim();

    if (!lookup) {
      res.status(400);
      throw new Error('Please provide a booking reference or QR token');
    }

    // Support raw QR token, JSON-encoded QR payload, or bookingRef
    let tokenValue = lookup;
    let refValue = lookup;
    if (lookup.startsWith('{')) {
      try {
        const parsed = JSON.parse(lookup);
        tokenValue = parsed.qrToken || lookup;
        refValue = parsed.bookingRef || lookup;
      } catch {
        // Fallback to raw string match
      }
    }

    const booking = await Booking.findOne({
      $or: [{ qrToken: tokenValue }, { bookingRef: refValue.toUpperCase() }]
    })
      .populate('user', 'name email phone')
      .populate('temple', 'name location state')
      .populate('slot', 'date startTime endTime categoryName');

    if (!booking) {
      res.status(404);
      throw new Error('No booking found matching this QR code or reference number');
    }

    let verificationStatus = 'valid';
    if (booking.status === 'cancelled') verificationStatus = 'cancelled';
    else if (booking.status === 'pending_payment') verificationStatus = 'unpaid';
    else if (booking.status === 'checked_in') verificationStatus = 'already_checked_in';

    if (checkIn === true && booking.status === 'confirmed') {
      booking.status = 'checked_in';
      booking.checkedInAt = new Date();
      await booking.save();
      verificationStatus = 'checked_in_now';

      await Notification.create({
        user: booking.user._id,
        title: 'Darshan Check-In Complete',
        message: `Your pass ${booking.bookingRef} at ${booking.temple?.name} has been verified at the gate. Have a blessed darshan!`,
        type: 'booking',
        relatedBooking: booking._id
      });
    }

    res.json({
      success: true,
      message: 'QR verification processed',
      data: {
        verificationStatus,
        booking
      }
    });
  } catch (error) {
    next(error);
  }
};
