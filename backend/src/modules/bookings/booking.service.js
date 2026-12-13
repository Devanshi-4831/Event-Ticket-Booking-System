import Booking from './booking.model.js';
import Event from '../events/event.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { BOOKING_STATUS } from '../../constants/bookingStatus.js';

export async function getMyBookings(userId) {
  return Booking.find({ user: userId }).populate('event').sort({ bookedAt: -1 });
}

export async function getAllBookings() {
  return Booking.find()
    .populate('event')
    .populate('user', 'name email')
    .sort({ bookedAt: -1 });
}

export async function cancelBooking(bookingId, userId) {
  const booking = await Booking.findById(bookingId).populate('event');
  if (!booking) throw new ApiError(404, 'Booking not found.');

  if (String(booking.user) !== String(userId)) {
    throw new ApiError(403, 'Only the user who made this booking can cancel it.');
  }

  if (booking.status === BOOKING_STATUS.CANCELLED) {
    throw new ApiError(400, 'Booking is already cancelled.');
  }

  if (booking.event && new Date(booking.event.dateTime) <= new Date()) {
    throw new ApiError(400, 'Cannot cancel a booking after the event has started.');
  }

  booking.status = BOOKING_STATUS.CANCELLED;
  await booking.save();

  if (booking.event) {
    await Event.findByIdAndUpdate(booking.event._id, {
      $inc: { seatsAvailable: booking.tickets },
    });
  }

  return Booking.findById(booking._id).populate('event');
}
