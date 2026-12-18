import Temple from '../models/Temple.js';
import DarshanSlot from '../models/DarshanSlot.js';
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import User from '../models/User.js';

// @desc    Get admin dashboard statistics & revenue reports
// @route   GET /api/admin/stats
// @access  Admin
export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalTemples,
      totalSlots,
      totalUsers,
      totalBookings,
      confirmedBookings,
      checkedInBookings,
      cancelledBookings,
      pendingRefunds,
      revenueAgg,
      templeBreakdown,
      recentBookings
    ] = await Promise.all([
      Temple.countDocuments(),
      DarshanSlot.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'confirmed' }),
      Booking.countDocuments({ status: 'checked_in' }),
      Booking.countDocuments({ status: 'cancelled' }),
      Payment.countDocuments({ status: 'refund_pending' }),
      Payment.aggregate([
        {
          $group: {
            _id: '$status',
            totalAmount: { $sum: '$amount' },
            count: { $sum: 1 }
          }
        }
      ]),
      Booking.aggregate([
        { $match: { status: { $in: ['confirmed', 'checked_in'] } } },
        {
          $group: {
            _id: '$temple',
            bookingsCount: { $sum: 1 },
            ticketsCount: { $sum: '$ticketCount' },
            revenue: { $sum: '$totalAmount' }
          }
        },
        {
          $lookup: {
            from: 'temples',
            localField: '_id',
            foreignField: '_id',
            as: 'templeInfo'
          }
        },
        { $unwind: '$templeInfo' },
        {
          $project: {
            _id: 1,
            templeName: '$templeInfo.name',
            location: '$templeInfo.location',
            bookingsCount: 1,
            ticketsCount: 1,
            revenue: 1
          }
        },
        { $sort: { revenue: -1 } }
      ]),
      Booking.find()
        .populate('user', 'name email')
        .populate('temple', 'name location')
        .sort({ createdAt: -1 })
        .limit(5)
    ]);

    const revenueMap = revenueAgg.reduce((acc, row) => {
      acc[row._id] = row;
      return acc;
    }, {});

    const totalRevenue = revenueMap.success?.totalAmount || 0;
    const refundedAmount = revenueMap.refunded?.totalAmount || 0;

    res.json({
      success: true,
      message: 'Admin statistics retrieved successfully',
      data: {
        counts: {
          totalTemples,
          totalSlots,
          totalUsers,
          totalBookings,
          confirmedBookings,
          checkedInBookings,
          cancelledBookings,
          pendingRefunds
        },
        revenue: {
          totalRevenue,
          refundedAmount,
          netRevenue: totalRevenue
        },
        templeBreakdown,
        recentBookings
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get registered users with search & pagination (Admin)
// @route   GET /api/admin/users
// @access  Admin
export const getUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.search && req.query.search.trim()) {
      const regex = new RegExp(req.query.search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { city: regex }];
    }

    const [items, total] = await Promise.all([
      User.find(filter).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter)
    ]);

    res.json({
      success: true,
      message: 'Users retrieved successfully',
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

// @desc    Toggle user active/blocked status (Admin)
// @route   PUT /api/admin/users/:id/status
// @access  Admin
export const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (user._id.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot deactivate your own admin account');
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      data: user
    });
  } catch (error) {
    next(error);
  }
};
