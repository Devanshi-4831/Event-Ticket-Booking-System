import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    eventCode: {
      type: String,
      required: [true, 'Event code is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
    },
    city: {
      type: String,
      default: 'Bengaluru',
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    dateTime: {
      type: Date,
      required: [true, 'Date and time are required'],
    },
    ticketPrice: {
      type: Number,
      required: [true, 'Ticket price is required'],
      min: [0, 'Ticket price cannot be negative'],
    },
    seatsAvailable: {
      type: Number,
      required: [true, 'Seats available is required'],
      min: [0, 'Seats available cannot be negative'],
    },
    totalSeats: {
      type: Number,
      default: 0,
      min: 0,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    image: {
      type: String,
      default: '',
      trim: true,
    },
    showOnHome: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 4.8,
      min: 0,
      max: 5,
    },
    reviews: {
      type: String,
      default: '2.4k+',
      trim: true,
    },
    promoCode: {
      type: String,
      default: 'MERN20',
      uppercase: true,
      trim: true,
    },
    promoDiscount: {
      type: Number,
      default: 20,
      min: 0,
      max: 90,
    },
    organizer: {
      type: String,
      default: 'ShowSpot Live',
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

eventSchema.pre('save', function syncTotalSeats(next) {
  if (this.isNew && (!this.totalSeats || this.totalSeats < this.seatsAvailable)) {
    this.totalSeats = this.seatsAvailable;
  }
  next();
});

export default mongoose.model('Event', eventSchema);
