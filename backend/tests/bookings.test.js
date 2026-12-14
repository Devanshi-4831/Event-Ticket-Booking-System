import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import app from '../src/app.js';
import Event from '../src/modules/events/event.model.js';

const TEST_DB_URI =
  process.env.MONGODB_TEST_BOOKINGS_URI ||
  'mongodb://127.0.0.1:27017/showspot_test_bookings';

let server;
let baseUrl;
let dbAvailable = false;

async function api(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

test.before(async () => {
  try {
    await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 2000 });
    await mongoose.connection.dropDatabase();
    dbAvailable = true;
    server = app.listen(0);
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  } catch {
    dbAvailable = false;
  }
});

test.after(async () => {
  if (server) server.close();
  if (dbAvailable) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

test('Bookings API: ticket rules, past events, ownership, cancellation & seat restoration', async (t) => {
  if (!dbAvailable) {
    t.skip('MongoDB not reachable at 127.0.0.1:27017');
    return;
  }

  const user1Reg = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'User One',
      email: 'booker1@test.com',
      password: 'password123',
    }),
  });
  const user1Token = user1Reg.data.token;

  const user2Reg = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'User Two',
      email: 'booker2@test.com',
      password: 'password123',
    }),
  });
  const user2Token = user2Reg.data.token;

  const futureEvent = await Event.create({
    eventCode: 'BOOK-FUT-1',
    name: 'Symphony Gala',
    venue: 'Grand Theatre',
    city: 'Delhi',
    category: 'Theatre',
    dateTime: new Date('2027-11-10T18:00:00Z'),
    ticketPrice: 80,
    seatsAvailable: 5,
    totalSeats: 5,
    promoCode: 'MERN20',
    promoDiscount: 20,
  });

  const pastEvent = await Event.create({
    eventCode: 'BOOK-PAST-1',
    name: 'Past Concert',
    venue: 'Old Stadium',
    city: 'Delhi',
    category: 'Concert',
    dateTime: new Date('2024-02-10T18:00:00Z'),
    ticketPrice: 60,
    seatsAvailable: 10,
    totalSeats: 10,
  });

  // Unauthenticated booking is rejected -> 401
  const unauthBook = await api(`/api/events/${futureEvent._id}/book`, {
    method: 'POST',
    body: JSON.stringify({ tickets: 1 }),
  });
  assert.equal(unauthBook.status, 401);

  // Invalid ticket counts (0, negative, decimal) are rejected and seats stay unchanged
  for (const badTickets of [0, -2, 1.5]) {
    const badRes = await api(`/api/events/${futureEvent._id}/book`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${user1Token}` },
      body: JSON.stringify({ tickets: badTickets }),
    });
    assert.equal(badRes.status, 400);
  }
  let refreshed = await Event.findById(futureEvent._id);
  assert.equal(refreshed.seatsAvailable, 5);

  // Past event cannot be booked -> 400
  const pastRes = await api(`/api/events/${pastEvent._id}/book`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${user1Token}` },
    body: JSON.stringify({ tickets: 1 }),
  });
  assert.equal(pastRes.status, 400);

  // Valid booking calculates totalPrice (2 * 80 = 160) & decrements seatsAvailable (5 -> 3)
  const book1 = await api(`/api/events/${futureEvent._id}/book`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${user1Token}` },
    body: JSON.stringify({ tickets: 2 }),
  });
  assert.equal(book1.status, 201);
  assert.equal(book1.data.booking.tickets, 2);
  assert.equal(book1.data.booking.totalPrice, 160);
  assert.equal(book1.data.booking.status, 'confirmed');
  assert.equal(book1.data.event.seatsAvailable, 3);

  // User 1's /api/bookings/me lists their booking
  const myBookings1 = await api('/api/bookings/me', {
    headers: { Authorization: `Bearer ${user1Token}` },
  });
  assert.equal(myBookings1.status, 200);
  assert.equal(myBookings1.data.bookings.length, 1);

  // User 2 cannot cancel User 1's booking -> 403
  const bookingId = book1.data.booking._id;
  const otherCancel = await api(`/api/bookings/${bookingId}/cancel`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${user2Token}` },
  });
  assert.equal(otherCancel.status, 403);

  // User 1 cancels booking -> status cancelled, seats restored (3 -> 5)
  const cancelOk = await api(`/api/bookings/${bookingId}/cancel`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${user1Token}` },
  });
  assert.equal(cancelOk.status, 200);
  assert.equal(cancelOk.data.booking.status, 'cancelled');
  refreshed = await Event.findById(futureEvent._id);
  assert.equal(refreshed.seatsAvailable, 5);

  // Cannot cancel twice -> 400
  const cancelAgain = await api(`/api/bookings/${bookingId}/cancel`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${user1Token}` },
  });
  assert.equal(cancelAgain.status, 400);
});
