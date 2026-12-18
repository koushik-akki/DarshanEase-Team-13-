import crypto from 'crypto';
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import Notification from '../models/Notification.js';

// @desc    Process simulated Razorpay-style payment for a booking
// @route   POST /api/payments/checkout
// @access  Private (owner or admin)
export const processMockPayment = async (req, res, next) => {
  try {
    const { bookingId, method = 'UPI', simulateFailure = false, failureReason = '' } = req.body;

    if (!bookingId) {
      res.status(400);
      throw new Error('Booking ID is required');
    }

    const booking = await Booking.findById(bookingId).populate('temple', 'name');
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to pay for this booking');
    }

    if (booking.status === 'cancelled') {
      res.status(400);
      throw new Error('Cannot pay for a cancelled booking');
    }

    if (booking.paymentStatus === 'paid') {
      res.status(400);
      throw new Error('This booking has already been paid');
    }

    const transactionId = `PAY-DE-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const orderId = `ORD-DE-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    if (simulateFailure) {
      const reason = failureReason || 'Simulated payment decline by bank/UPI gateway';
      const failedPayment = await Payment.create({
        booking: booking._id,
        user: booking.user,
        temple: booking.temple._id,
        transactionId,
        orderId,
        amount: booking.totalAmount,
        method,
        status: 'failed',
        failureReason: reason
      });

      booking.paymentStatus = 'failed';
      await booking.save();

      await Notification.create({
        user: booking.user,
        title: 'Payment Failed',
        message: `Payment of INR ${booking.totalAmount} for booking ${booking.bookingRef} failed (${reason}). You can retry from My Bookings.`,
        type: 'payment',
        relatedBooking: booking._id
      });

      return res.status(200).json({
        success: true,
        message: 'Payment failed. You can retry payment from My Bookings.',
        data: {
          payment: failedPayment,
          booking
        }
      });
    }

    const payment = await Payment.create({
      booking: booking._id,
      user: booking.user,
      temple: booking.temple._id,
      transactionId,
      orderId,
      amount: booking.totalAmount,
      method,
      status: 'success'
    });

    booking.status = 'confirmed';
    booking.paymentStatus = 'paid';
    await booking.save();

    await Notification.create({
      user: booking.user,
      title: 'Darshan Booking Confirmed',
      message: `Payment of INR ${booking.totalAmount} succeeded (${transactionId}). Your QR ticket ${booking.bookingRef} for ${booking.temple?.name} is ready.`,
      type: 'payment',
      relatedBooking: booking._id
    });

    res.status(201).json({
      success: true,
      message: 'Payment successful and darshan ticket confirmed!',
      data: {
        payment,
        booking
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's payment history
// @route   GET /api/payments/my
// @access  Private
export const getMyPayments = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = { user: req.user._id };
    if (req.query.status) filter.status = req.query.status;

    const [items, total] = await Promise.all([
      Payment.find(filter)
        .populate('booking', 'bookingRef darshanDate timeSlot categoryName status')
        .populate('temple', 'name location')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Payment.countDocuments(filter)
    ]);

    res.json({
      success: true,
      message: 'Payment history retrieved successfully',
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

// @desc    Get all payments (Admin)
// @route   GET /api/payments
// @access  Admin
export const getAllPayments = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.method) filter.method = req.query.method;
    if (req.query.search && req.query.search.trim()) {
      const regex = new RegExp(req.query.search.trim(), 'i');
      filter.$or = [{ transactionId: regex }, { orderId: regex }];
    }

    const [items, total] = await Promise.all([
      Payment.find(filter)
        .populate('user', 'name email')
        .populate('temple', 'name location')
        .populate('booking', 'bookingRef darshanDate status paymentStatus')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Payment.countDocuments(filter)
    ]);

    res.json({
      success: true,
      message: 'All payments retrieved successfully',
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

// @desc    Process refund for a cancelled paid booking (Admin)
// @route   PUT /api/payments/:id/refund
// @access  Admin
export const processRefund = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id).populate('booking', 'bookingRef status');

    if (!payment) {
      res.status(404);
      throw new Error('Payment record not found');
    }

    if (payment.status === 'refunded') {
      res.status(400);
      throw new Error('Payment has already been refunded');
    }

    if (payment.status === 'failed') {
      res.status(400);
      throw new Error('Failed payments cannot be refunded');
    }

    payment.status = 'refunded';
    payment.refundTransactionId = `REF-DE-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    payment.refundedAt = new Date();
    await payment.save();

    if (payment.booking) {
      await Booking.findByIdAndUpdate(payment.booking._id, {
        paymentStatus: 'refunded'
      });
    }

    await Notification.create({
      user: payment.user,
      title: 'Refund Processed',
      message: `Your refund of INR ${payment.amount} (${payment.refundTransactionId}) for booking ${payment.booking?.bookingRef || ''} has been processed.`,
      type: 'refund',
      relatedBooking: payment.booking?._id || null
    });

    res.json({
      success: true,
      message: 'Refund processed successfully',
      data: payment
    });
  } catch (error) {
    next(error);
  }
};
