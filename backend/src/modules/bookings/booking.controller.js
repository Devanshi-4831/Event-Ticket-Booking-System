import { asyncHandler } from '../../utils/asyncHandler.js';
import * as bookingService from './booking.service.js';

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingService.getMyBookings(req.user._id);
  res.json({ bookings });
});

export const getAllBookings = asyncHandler(async (_req, res) => {
  const bookings = await bookingService.getAllBookings();
  res.json({ bookings });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelBooking(req.params.id, req.user._id);
  res.json({ booking });
});
