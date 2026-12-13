import { INITIAL_EVENTS, INITIAL_BOOKINGS } from '../data/mockEvents';

/**
 * MERN-ready Event & Booking Service Layer.
 * Currently backed by localStorage + static mock data.
 * To connect to an Express + MongoDB backend, replace these methods with
 * fetch('/api/events') / fetch('/api/bookings') calls.
 */

const EVENTS_KEY = 'eventsphere_events_v1';
const BOOKINGS_KEY = 'eventsphere_bookings_v1';
const SAVED_KEY = 'eventsphere_saved_v1';

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in static preview mode
  }
}

export const eventService = {
  getEvents() {
    const stored = readStorage(EVENTS_KEY, null);
    if (!stored) {
      writeStorage(EVENTS_KEY, INITIAL_EVENTS);
      return INITIAL_EVENTS;
    }
    return stored;
  },

  getEventById(id) {
    const events = this.getEvents();
    return events.find((evt) => evt._id === id) || null;
  },

  createEvent(payload) {
    const events = this.getEvents();
    const newEvent = {
      _id: `evt_${Date.now()}`,
      title: payload.title.trim(),
      category: payload.category,
      date: payload.date,
      time: payload.time || '06:00 PM - 09:00 PM',
      venue: payload.venue.trim(),
      city: payload.city.trim(),
      organizer: payload.organizer?.trim() || 'EventSphere Organizer',
      featured: false,
      isCustom: true,
      gradient: 'linear-gradient(135deg, #1e293b 0%, #4f46e5 60%, #06b6d4 100%)',
      image: payload.image?.trim() || '',
      tags: payload.tags
        ? payload.tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : [payload.category, 'Live'],
      description: payload.description.trim(),
      highlights: [
        'Instant digital ticket & QR pass delivery',
        'Verified venue & organizer support',
      ],
      tiers: [
        {
          id: 'ga',
          name: 'General Admission',
          price: Number(payload.price) || 25,
          available: Number(payload.capacity) || 100,
          total: Number(payload.capacity) || 100,
        },
        {
          id: 'vip',
          name: 'VIP Pass',
          price: Math.round((Number(payload.price) || 25) * 1.8),
          available: Math.max(10, Math.round((Number(payload.capacity) || 100) * 0.2)),
          total: Math.max(10, Math.round((Number(payload.capacity) || 100) * 0.2)),
        },
      ],
    };

    const updated = [newEvent, ...events];
    writeStorage(EVENTS_KEY, updated);
    return newEvent;
  },

  deleteEvent(id) {
    const events = this.getEvents().filter((evt) => evt._id !== id);
    writeStorage(EVENTS_KEY, events);
    return events;
  },

  getBookings() {
    const stored = readStorage(BOOKINGS_KEY, null);
    if (!stored) {
      writeStorage(BOOKINGS_KEY, INITIAL_BOOKINGS);
      return INITIAL_BOOKINGS;
    }
    return stored;
  },

  createBooking({ eventId, tierId, quantity, attendeeName, attendeeEmail, promoCode }) {
    const events = this.getEvents();
    const eventIndex = events.findIndex((e) => e._id === eventId);
    if (eventIndex === -1) {
      throw new Error('Event not found');
    }

    const event = events[eventIndex];
    const tierIndex = event.tiers.findIndex((t) => t.id === tierId);
    if (tierIndex === -1) {
      throw new Error('Ticket tier not found');
    }

    const tier = event.tiers[tierIndex];
    if (tier.available < quantity) {
      throw new Error(`Only ${tier.available} tickets remaining for ${tier.name}`);
    }

    // Decrement available seats
    const updatedTiers = event.tiers.map((t, idx) =>
      idx === tierIndex ? { ...t, available: t.available - quantity } : t
    );
    const updatedEvents = events.map((e, idx) =>
      idx === eventIndex ? { ...e, tiers: updatedTiers } : e
    );
    writeStorage(EVENTS_KEY, updatedEvents);

    const subtotal = tier.price * quantity;
    const normalizedPromo = (promoCode || '').trim().toUpperCase();
    const discountRate = normalizedPromo === 'MERN20' ? 0.2 : 0;
    const discount = Number((subtotal * discountRate).toFixed(2));
    const serviceFee = Number(((subtotal - discount) * 0.07).toFixed(2));
    const totalPaid = Number((subtotal - discount + serviceFee).toFixed(2));

    const booking = {
      bookingId: `BK-${Math.floor(10000 + Math.random() * 90000)}`,
      eventId: event._id,
      eventTitle: event.title,
      eventDate: event.date,
      eventTime: event.time,
      venue: event.venue,
      city: event.city,
      tierId: tier.id,
      tierName: tier.name,
      quantity,
      unitPrice: tier.price,
      discount,
      serviceFee,
      totalPaid,
      attendeeName: attendeeName.trim(),
      attendeeEmail: attendeeEmail.trim(),
      bookedAt: new Date().toISOString(),
      status: 'Confirmed',
    };

    const bookings = this.getBookings();
    const updatedBookings = [booking, ...bookings];
    writeStorage(BOOKINGS_KEY, updatedBookings);

    return { booking, updatedEvents };
  },

  cancelBooking(bookingId) {
    const bookings = this.getBookings();
    const target = bookings.find((b) => b.bookingId === bookingId);
    const updatedBookings = bookings.map((b) =>
      b.bookingId === bookingId ? { ...b, status: 'Cancelled' } : b
    );
    writeStorage(BOOKINGS_KEY, updatedBookings);

    // Restore ticket availability if previously confirmed
    let updatedEvents = this.getEvents();
    if (target && target.status === 'Confirmed') {
      updatedEvents = updatedEvents.map((evt) => {
        if (evt._id !== target.eventId) return evt;
        return {
          ...evt,
          tiers: evt.tiers.map((t) =>
            t.id === target.tierId
              ? { ...t, available: Math.min(t.total, t.available + target.quantity) }
              : t
          ),
        };
      });
      writeStorage(EVENTS_KEY, updatedEvents);
    }

    return { updatedBookings, updatedEvents };
  },

  getSavedIds() {
    return readStorage(SAVED_KEY, []);
  },

  toggleSaved(eventId) {
    const saved = this.getSavedIds();
    const exists = saved.includes(eventId);
    const updated = exists ? saved.filter((id) => id !== eventId) : [...saved, eventId];
    writeStorage(SAVED_KEY, updated);
    return updated;
  },
};
