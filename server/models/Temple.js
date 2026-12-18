import mongoose from 'mongoose';

const TicketCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Ticket category name is required'],
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Ticket price is required'],
      min: [0, 'Ticket price cannot be negative']
    },
    description: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { _id: false }
);

const TempleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Temple name is required'],
      unique: true,
      trim: true
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true
    },
    deity: {
      type: String,
      required: [true, 'Presiding deity is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true
    },
    timings: {
      type: String,
      required: [true, 'Darshan timings are required'],
      trim: true
    },
    dressCode: {
      type: String,
      trim: true,
      default: 'Traditional attire recommended'
    },
    image: {
      type: String,
      default: ''
    },
    highlights: {
      type: [String],
      default: []
    },
    ticketCategories: {
      type: [TicketCategorySchema],
      default: [
        { name: 'Sarva Darshan', price: 0, description: 'General free darshan queue' },
        { name: 'Special Entry Darshan', price: 300, description: 'Priority expedited darshan pass' },
        { name: 'VIP Break Darshan', price: 1000, description: 'Exclusive morning protocol darshan' }
      ]
    },
    isActive: {
      type: Boolean,
      default: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model('Temple', TempleSchema);
