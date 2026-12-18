import mongoose from 'mongoose';

const PaymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      index: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    temple: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Temple',
      required: true
    },
    transactionId: {
      type: String,
      required: true,
      unique: true
    },
    orderId: {
      type: String,
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    method: {
      type: String,
      enum: ['UPI', 'Debit Card', 'Credit Card', 'NetBanking', 'Free Darshan'],
      required: true
    },
    status: {
      type: String,
      enum: ['success', 'failed', 'refund_pending', 'refunded'],
      required: true
    },
    failureReason: {
      type: String,
      default: ''
    },
    refundTransactionId: {
      type: String,
      default: ''
    },
    refundedAt: {
      type: Date,
      default: null
    },
    paidAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model('Payment', PaymentSchema);
