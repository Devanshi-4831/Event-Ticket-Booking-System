import Event from './event.model.js';
import Booking from '../bookings/booking.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { BOOKING_STATUS } from '../../constants/bookingStatus.js';

export async function searchEvents(query) {
  const { q, venue, category, startDate, endDate, minPrice, maxPrice, includePast } =
    query;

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

  return Event.find(filter).sort({ dateTime: 1 });
}

export async function listEvents(includeAll = false) {
  const filter = includeAll ? {} : { dateTime: { $gte: new Date() } };
  return Event.find(filter).sort({ dateTime: 1 });
}

export async function getEventById(id) {
  const event = await Event.findById(id);
  if (!event) throw new ApiError(404, 'Event not found.');
  return event;
}

export async function getEventBookings(eventId) {
  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, 'Event not found.');
  const bookings = await Booking.find({ event: eventId })
    .populate('user', 'name email')
    .sort({ bookedAt: -1 });
  return { event, bookings };
}

export async function createEvent(payload, adminUser) {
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
  } = payload;

  if (
    !eventCode?.trim() ||
    !name?.trim() ||
    !venue?.trim() ||
    !category?.trim() ||
    !dateTime ||
    ticketPrice === undefined ||
    seatsAvailable === undefined
  ) {
    throw new ApiError(
      400,
      'eventCode, name, venue, category, dateTime, ticketPrice, and seatsAvailable are required.'
    );
  }

  const normalizedCode = eventCode.trim().toUpperCase();
  const duplicate = await Event.findOne({ eventCode: normalizedCode });
  if (duplicate) {
    throw new ApiError(
      409,
      `Event code "${normalizedCode}" already exists. Event codes must be unique.`
    );
  }

  const parsedDate = new Date(dateTime);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new ApiError(400, 'Invalid dateTime format.');
  }

  const price = Number(ticketPrice);
  const seats = Number(seatsAvailable);
  if (Number.isNaN(price) || price < 0) {
    throw new ApiError(400, 'ticketPrice must be 0 or greater.');
  }
  if (!Number.isInteger(seats) || seats < 0) {
    throw new ApiError(400, 'seatsAvailable must be a non-negative whole number.');
  }

  return Event.create({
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
    organizer: organizer?.trim() || adminUser.name,
    createdBy: adminUser._id,
  });
}

export async function updateEvent(id, payload) {
  const event = await Event.findById(id);
  if (!event) throw new ApiError(404, 'Event not found.');

  if (payload.eventCode !== undefined) {
    const normalizedCode = payload.eventCode.trim().toUpperCase();
    if (!normalizedCode) throw new ApiError(400, 'eventCode cannot be empty.');
    const duplicate = await Event.findOne({
      eventCode: normalizedCode,
      _id: { $ne: event._id },
    });
    if (duplicate) {
      throw new ApiError(
        409,
        `Event code "${normalizedCode}" is already used by another event.`
      );
    }
    event.eventCode = normalizedCode;
  }

  if (payload.name !== undefined) event.name = payload.name.trim();
  if (payload.venue !== undefined) event.venue = payload.venue.trim();
  if (payload.city !== undefined) event.city = payload.city.trim();
  if (payload.category !== undefined) event.category = payload.category.trim();
  if (payload.description !== undefined) event.description = payload.description.trim();
  if (payload.image !== undefined) event.image = payload.image.trim();
  if (payload.showOnHome !== undefined) event.showOnHome = Boolean(payload.showOnHome);
  if (payload.rating !== undefined) event.rating = Number(payload.rating);
  if (payload.reviews !== undefined) event.reviews = payload.reviews.trim();
  if (payload.promoCode !== undefined) event.promoCode = payload.promoCode.trim().toUpperCase();
  if (payload.promoDiscount !== undefined) event.promoDiscount = Number(payload.promoDiscount);
  if (payload.organizer !== undefined) event.organizer = payload.organizer.trim();

  if (payload.dateTime !== undefined) {
    const parsedDate = new Date(payload.dateTime);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new ApiError(400, 'Invalid dateTime format.');
    }
    event.dateTime = parsedDate;
  }

  if (payload.ticketPrice !== undefined) {
    const price = Number(payload.ticketPrice);
    if (Number.isNaN(price) || price < 0) {
      throw new ApiError(400, 'ticketPrice must be 0 or greater.');
    }
    event.ticketPrice = price;
  }

  if (payload.seatsAvailable !== undefined) {
    const seats = Number(payload.seatsAvailable);
    if (!Number.isInteger(seats) || seats < 0) {
      throw new ApiError(400, 'seatsAvailable must be a non-negative whole number.');
    }
    event.seatsAvailable = seats;
    if (seats > event.totalSeats) event.totalSeats = seats;
  }

  await event.save();
  return event;
}

export async function deleteEvent(id) {
  const deleted = await Event.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, 'Event not found.');
  return { message: 'Event deleted successfully.', id };
}

export async function addSeats(id, rawSeats) {
  const seats = Number(rawSeats);
  if (!Number.isInteger(seats) || seats < 1) {
    throw new ApiError(400, 'seats must be a whole number of at least 1.');
  }

  const event = await Event.findByIdAndUpdate(
    id,
    { $inc: { seatsAvailable: seats, totalSeats: seats } },
    { new: true }
  );
  if (!event) throw new ApiError(404, 'Event not found.');
  return event;
}

export async function bookEvent(eventId, userId, { tickets: rawTickets, quantity, promoCode: rawPromo }) {
  const tickets = Number(rawTickets ?? quantity);
  const promoCode = (rawPromo || '').trim().toUpperCase();

  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new ApiError(400, 'tickets must be a whole number of at least 1.');
  }

  const existingEvent = await Event.findById(eventId);
  if (!existingEvent) throw new ApiError(404, 'Event not found.');

  if (new Date(existingEvent.dateTime) <= new Date()) {
    throw new ApiError(
      400,
      'Cannot book tickets for an event that has already started or passed.'
    );
  }

  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      dateTime: { $gt: new Date() },
      seatsAvailable: { $gte: tickets },
    },
    { $inc: { seatsAvailable: -tickets } },
    { new: true }
  );

  if (!updatedEvent) {
    throw new ApiError(
      400,
      `Not enough seats available. Only ${existingEvent.seatsAvailable} seat(s) remaining.`
    );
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
    user: userId,
    event: updatedEvent._id,
    tickets,
    totalPrice,
    bookedAt: new Date(),
    status: BOOKING_STATUS.CONFIRMED,
  });

  const populatedBooking = await Booking.findById(booking._id).populate('event');
  return { booking: populatedBooking, event: updatedEvent };
}
