import { Router } from 'express';
import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

// GET /api/bookings/me - Logged-in user's bookings
router.get('/me', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('event')
      .sort({ bookedAt: -1 });
    return res.json({ bookings });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to load bookings.' });
  }
});

// GET /api/bookings/all - Admin overview of all bookings
router.get('/all', protect, adminOnly, async (_req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('event')
      .populate('user', 'name email')
      .sort({ bookedAt: -1 });
    return res.json({ bookings });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to load bookings.' });
  }
});

// POST /api/bookings/:id/cancel
router.post('/:id/cancel', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('event');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    if (String(booking.user) !== String(req.user._id)) {
      return res
        .status(403)
        .json({ message: 'Only the user who made this booking can cancel it.' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled.' });
    }

    if (booking.event && new Date(booking.event.dateTime) <= new Date()) {
      return res
        .status(400)
        .json({ message: 'Cannot cancel a booking after the event has started.' });
    }

    booking.status = 'cancelled';
    await booking.save();

    if (booking.event) {
      await Event.findByIdAndUpdate(booking.event._id, {
        $inc: { seatsAvailable: booking.tickets },
      });
    }

    const updated = await Booking.findById(booking._id).populate('event');
    return res.json({ booking: updated });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Cancellation failed.' });
  }
});

export default router;
