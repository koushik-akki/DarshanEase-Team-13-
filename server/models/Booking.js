import mongoose from 'mongoose';

const DevoteeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Devotee name is required'],
      trim: true
    },
    age: {
      type: Number,
      required: [true, 'Devotee age is required'],
      min: [1, 'Age must be at least 1'],
      max: [120, 'Age cannot exceed 120']
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: [true, 'Devotee gender is required']
    },
    idProofType: {
      type: String,
      enum: ['Aadhaar', 'Passport', 'Voter ID', 'PAN'],
      default: 'Aadhaar'
    },
    idProofNumber: {
      type: String,
      required: [true, 'ID proof number is required'],
      trim: true
    }
  },
  { _id: false }
);

const BookingSchema = new mongoose.Schema(
  {
    bookingRef: {
      type: String,
      required: true,
      unique: true,
      trim: true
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
    slot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DarshanSlot',
      required: true
    },
    darshanDate: {
      type: String,
      required: true
    },
    timeSlot: {
      type: String,
      required: true
    },
    categoryName: {
      type: String,
      required: true
    },
    devotees: {
      type: [DevoteeSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1 && arr.length <= 10,
        message: 'Between 1 and 10 devotees are allowed per booking'
      }
    },
    ticketCount: {
      type: Number,
      required: true,
      min: 1
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      enum: ['pending_payment', 'confirmed', 'cancelled', 'checked_in'],
      default: 'pending_payment'
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refund_requested', 'refunded'],
      default: 'pending'
    },
    qrToken: {
      type: String,
      required: true,
      unique: true
    },
    checkedInAt: {
      type: Date,
      default: null
    },
    cancellationReason: {
      type: String,
      trim: true,
      default: ''
    },
    cancelledAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model('Booking', BookingSchema);
