import { Router } from 'express';
import Event from '../models/Event.js';
import Booking from '../models/Booking.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

// GET /api/events/search
router.get('/search', async (req, res) => {
  try {
    const { q, venue, category, startDate, endDate, minPrice, maxPrice, includePast } =
      req.query;

    const filter = {};
    if (includePast !== 'true') {
      filter.dateTime = { $gte: new Date() };
    }

    if (q?.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [{ name: regex }, { venue: regex }, { city: regex }, { eventCode: regex }];
    }

    if (venue?.trim()) {
      const venueRegex = new RegExp(venue.trim(), 'i');
      filter.$and = filter.$and || [];
      filter.$and.push({ $or: [{ venue: venueRegex }, { city: venueRegex }] });
    }

    if (category?.trim() && category !== 'All') {
      filter.category = new RegExp(`^${category.trim()}$`, 'i');
    }

    if (startDate || endDate) {
      filter.dateTime = filter.dateTime || {};
      if (startDate) {
        const start = new Date(startDate);
        if (!Number.isNaN(start.getTime())) filter.dateTime.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        if (!Number.isNaN(end.getTime())) filter.dateTime.$lte = end;
      }
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.ticketPrice = {};
      if (minPrice !== undefined && minPrice !== '') {
        filter.ticketPrice.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && maxPrice !== '') {
        filter.ticketPrice.$lte = Number(maxPrice);
      }
    }

    const events = await Event.find(filter).sort({ dateTime: 1 });
    return res.json({ events });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to search events.' });
  }
});

// GET /api/events - List upcoming events (or all with ?all=true for admin)
router.get('/', async (req, res) => {
  try {
    const filter = req.query.all === 'true' ? {} : { dateTime: { $gte: new Date() } };
    const events = await Event.find(filter).sort({ dateTime: 1 });
    return res.json({ events });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to fetch events.' });
  }
});

// GET /api/events/:id/bookings (Admin only) - Bookings for a specific event
router.get('/:id/bookings', protect, adminOnly, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }
    const bookings = await Booking.find({ event: req.params.id })
      .populate('user', 'name email')
      .sort({ bookedAt: -1 });
    return res.json({ event, bookings });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to load event bookings.' });
  }
});

// GET /api/events/:id
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }
    return res.json({ event });
  } catch {
    return res.status(404).json({ message: 'Event not found.' });
  }
});

// POST /api/events (Admin only)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const {
      eventCode,
      name,
      venue,
      city,
      category,
      dateTime,
      ticketPrice,
      seatsAvailable,
      description,
      image,
      showOnHome,
      rating,
      reviews,
      promoCode,
      promoDiscount,
      organizer,
    } = req.body;

    if (
      !eventCode?.trim() ||
      !name?.trim() ||
      !venue?.trim() ||
      !category?.trim() ||
      !dateTime ||
      ticketPrice === undefined ||
      seatsAvailable === undefined
    ) {
      return res.status(400).json({
        message:
          'eventCode, name, venue, category, dateTime, ticketPrice, and seatsAvailable are required.',
      });
    }

    const normalizedCode = eventCode.trim().toUpperCase();
    const duplicate = await Event.findOne({ eventCode: normalizedCode });
    if (duplicate) {
      return res.status(409).json({
        message: `Event code "${normalizedCode}" already exists. Event codes must be unique.`,
      });
    }

    const parsedDate = new Date(dateTime);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: 'Invalid dateTime format.' });
    }

    const price = Number(ticketPrice);
    const seats = Number(seatsAvailable);
    if (Number.isNaN(price) || price < 0) {
      return res.status(400).json({ message: 'ticketPrice must be 0 or greater.' });
    }
    if (!Number.isInteger(seats) || seats < 0) {
      return res
        .status(400)
        .json({ message: 'seatsAvailable must be a non-negative whole number.' });
    }

    const event = await Event.create({
      eventCode: normalizedCode,
      name: name.trim(),
      venue: venue.trim(),
      city: city?.trim() || 'Bengaluru',
      category: category.trim(),
      dateTime: parsedDate,
      ticketPrice: price,
      seatsAvailable: seats,
      totalSeats: seats,
      description: description?.trim() || '',
      image: image?.trim() || '',
      showOnHome: showOnHome !== undefined ? Boolean(showOnHome) : true,
      rating: rating !== undefined ? Number(rating) : 4.8,
      reviews: reviews?.trim() || '2.4k+',
      promoCode: promoCode !== undefined ? promoCode.trim().toUpperCase() : 'MERN20',
      promoDiscount: promoDiscount !== undefined ? Number(promoDiscount) : 20,
      organizer: organizer?.trim() || req.user.name,
      createdBy: req.user._id,
    });

    return res.status(201).json({ event });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Event code already exists.' });
    }
    return res.status(500).json({ message: err.message || 'Failed to create event.' });
  }
});

// PUT /api/events/:id (Admin only)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    if (req.body.eventCode !== undefined) {
      const normalizedCode = req.body.eventCode.trim().toUpperCase();
      if (!normalizedCode) {
        return res.status(400).json({ message: 'eventCode cannot be empty.' });
      }
      const duplicate = await Event.findOne({
        eventCode: normalizedCode,
        _id: { $ne: event._id },
      });
      if (duplicate) {
        return res.status(409).json({
          message: `Event code "${normalizedCode}" is already used by another event.`,
        });
      }
      event.eventCode = normalizedCode;
    }

    if (req.body.name !== undefined) event.name = req.body.name.trim();
    if (req.body.venue !== undefined) event.venue = req.body.venue.trim();
    if (req.body.city !== undefined) event.city = req.body.city.trim();
    if (req.body.category !== undefined) event.category = req.body.category.trim();
    if (req.body.description !== undefined) event.description = req.body.description.trim();
    if (req.body.image !== undefined) event.image = req.body.image.trim();
    if (req.body.showOnHome !== undefined) event.showOnHome = Boolean(req.body.showOnHome);
    if (req.body.rating !== undefined) event.rating = Number(req.body.rating);
    if (req.body.reviews !== undefined) event.reviews = req.body.reviews.trim();
    if (req.body.promoCode !== undefined) event.promoCode = req.body.promoCode.trim().toUpperCase();
    if (req.body.promoDiscount !== undefined) event.promoDiscount = Number(req.body.promoDiscount);
    if (req.body.organizer !== undefined) event.organizer = req.body.organizer.trim();

    if (req.body.dateTime !== undefined) {
      const parsedDate = new Date(req.body.dateTime);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: 'Invalid dateTime format.' });
      }
      event.dateTime = parsedDate;
    }

    if (req.body.ticketPrice !== undefined) {
      const price = Number(req.body.ticketPrice);
      if (Number.isNaN(price) || price < 0) {
        return res.status(400).json({ message: 'ticketPrice must be 0 or greater.' });
      }
      event.ticketPrice = price;
    }

    if (req.body.seatsAvailable !== undefined) {
      const seats = Number(req.body.seatsAvailable);
      if (!Number.isInteger(seats) || seats < 0) {
        return res
          .status(400)
          .json({ message: 'seatsAvailable must be a non-negative whole number.' });
      }
      event.seatsAvailable = seats;
      if (seats > event.totalSeats) event.totalSeats = seats;
    }

    await event.save();
    return res.json({ event });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Event code already exists.' });
    }
    return res.status(500).json({ message: err.message || 'Failed to update event.' });
  }
});

// DELETE /api/events/:id (Admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const deleted = await Event.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Event not found.' });
    }
    return res.json({ message: 'Event deleted successfully.', id: req.params.id });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to delete event.' });
  }
});

// POST /api/events/:id/add-seats (Admin only)
router.post('/:id/add-seats', protect, adminOnly, async (req, res) => {
  try {
    const seats = Number(req.body.seats);
    if (!Number.isInteger(seats) || seats < 1) {
      return res
        .status(400)
        .json({ message: 'seats must be a whole number of at least 1.' });
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { $inc: { seatsAvailable: seats, totalSeats: seats } },
      { new: true }
    );

    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    return res.json({ event });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to add seats.' });
  }
});

// POST /api/events/:id/book (Protected user)
router.post('/:id/book', protect, async (req, res) => {
  try {
    const rawTickets = req.body.tickets ?? req.body.quantity;
    const tickets = Number(rawTickets);
    const promoCode = (req.body.promoCode || '').trim().toUpperCase();

    if (!Number.isInteger(tickets) || tickets < 1) {
      return res
        .status(400)
        .json({ message: 'tickets must be a whole number of at least 1.' });
    }

    const existingEvent = await Event.findById(req.params.id);
    if (!existingEvent) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    if (new Date(existingEvent.dateTime) <= new Date()) {
      return res
        .status(400)
        .json({ message: 'Cannot book tickets for an event that has already started or passed.' });
    }

    // Atomic conditional decrement so seatsAvailable never goes negative
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: req.params.id,
        dateTime: { $gt: new Date() },
        seatsAvailable: { $gte: tickets },
      },
      { $inc: { seatsAvailable: -tickets } },
      { new: true }
    );

    if (!updatedEvent) {
      return res.status(400).json({
        message: `Not enough seats available. Only ${existingEvent.seatsAvailable} seat(s) remaining.`,
      });
    }

    const baseTotal = updatedEvent.ticketPrice * tickets;
    const expectedPromo = (updatedEvent.promoCode || '').trim().toUpperCase();
    const discountPct = Number(updatedEvent.promoDiscount || 0);
    const discountAmount =
      promoCode && expectedPromo && promoCode === expectedPromo && discountPct > 0
        ? (baseTotal * discountPct) / 100
        : 0;
    const totalPrice = Number((baseTotal - discountAmount).toFixed(2));
    const booking = await Booking.create({
      user: req.user._id,
      event: updatedEvent._id,
      tickets,
      totalPrice,
      bookedAt: new Date(),
      status: 'confirmed',
    });

    const populatedBooking = await Booking.findById(booking._id).populate('event');

    return res.status(201).json({
      booking: populatedBooking,
      event: updatedEvent,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Booking failed.' });
  }
});

export default router;
