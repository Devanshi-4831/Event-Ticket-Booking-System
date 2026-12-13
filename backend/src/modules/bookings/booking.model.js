import mongoose from 'mongoose';
import { BOOKING_STATUS } from '../../constants/bookingStatus.js';

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      unique: true,
      default: () => `BK-${Math.floor(100000 + Math.random() * 900000)}`,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    tickets: {
      type: Number,
      required: true,
      min: [1, 'At least 1 ticket is required'],
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    bookedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: [BOOKING_STATUS.CONFIRMED, BOOKING_STATUS.CANCELLED],
      default: BOOKING_STATUS.CONFIRMED,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Booking', bookingSchema);
