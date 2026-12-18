import mongoose from 'mongoose';

const DarshanSlotSchema = new mongoose.Schema(
  {
    temple: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Temple',
      required: [true, 'Temple reference is required'],
      index: true
    },
    // Stored as YYYY-MM-DD string to avoid timezone drift across client/server
    date: {
      type: String,
      required: [true, 'Darshan date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
      index: true
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      trim: true
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      trim: true
    },
    categoryName: {
      type: String,
      required: [true, 'Ticket category is required'],
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Slot price is required'],
      min: [0, 'Price cannot be negative']
    },
    totalCapacity: {
      type: Number,
      required: [true, 'Total capacity is required'],
      min: [1, 'Capacity must be at least 1']
    },
    bookedCount: {
      type: Number,
      default: 0,
      min: [0, 'Booked count cannot be negative']
    },
    status: {
      type: String,
      enum: ['open', 'full', 'closed'],
      default: 'open'
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate slot definitions for the same temple, date, start time, and category
DarshanSlotSchema.index(
  { temple: 1, date: 1, startTime: 1, categoryName: 1 },
  { unique: true }
);

export default mongoose.model('DarshanSlot', DarshanSlotSchema);
