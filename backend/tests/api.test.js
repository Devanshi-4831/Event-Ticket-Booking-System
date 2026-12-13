import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import app from '../src/app.js';

const TEST_DB_URI =
  process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/showspot_test';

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

test('Full Event Ticket Booking API flow & business rules', async (t) => {
  if (!dbAvailable) {
    t.skip('MongoDB not reachable at 127.0.0.1:27017');
    return;
  }

  // 1. Register user and admin
  const regUser = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Test User',
      email: 'user@test.com',
      password: 'password123',
    }),
  });
  assert.equal(regUser.status, 201);
  assert.ok(regUser.data.token);
  const userToken = regUser.data.token;

  // Create admin directly in DB & login
  const User = (await import('../src/modules/users/user.model.js')).default;
  await User.create({
    name: 'Test Admin',
    email: 'admin@test.com',
    password: 'password123',
    role: 'admin',
  });
  const loginAdmin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@test.com', password: 'password123' }),
  });
  assert.equal(loginAdmin.status, 200);
  const adminToken = loginAdmin.data.token;

  // 2. Non-admin cannot create event
  const forbiddenCreate = await api('/api/events', {
    method: 'POST',
    headers: { Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({
      eventCode: 'CODE-1',
      name: 'Blocked Event',
      venue: 'Hall',
      category: 'Concert',
      dateTime: '2027-06-01T18:00:00Z',
      ticketPrice: 50,
      seatsAvailable: 10,
    }),
  });
  assert.equal(forbiddenCreate.status, 403);

  // 3. Admin creates event & duplicate eventCode is rejected
  const created = await api('/api/events', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      eventCode: 'CODE-1',
      name: 'Rock Concert',
      venue: 'Main Arena',
      category: 'Concert',
      dateTime: '2027-06-01T18:00:00Z',
      ticketPrice: 50,
      seatsAvailable: 10,
    }),
  });
  assert.equal(created.status, 201);
  const eventId = created.data.event._id;

  const duplicate = await api('/api/events', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      eventCode: 'CODE-1',
      name: 'Duplicate Event',
      venue: 'Hall 2',
      category: 'Concert',
      dateTime: '2027-06-02T18:00:00Z',
      ticketPrice: 30,
      seatsAvailable: 20,
    }),
  });
  assert.equal(duplicate.status, 409);

  // 4. Booking validation: invalid count & overbooking do not change seats
  const overBook = await api(`/api/events/${eventId}/book`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({ tickets: 99 }),
  });
  assert.equal(overBook.status, 400);

  const validBook = await api(`/api/events/${eventId}/book`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({ tickets: 3 }),
  });
  assert.equal(validBook.status, 201);
  assert.equal(validBook.data.booking.totalPrice, 150);
  assert.equal(validBook.data.event.seatsAvailable, 7);

  // 5. Cancel booking restores seats and cannot be cancelled twice
  const bookingId = validBook.data.booking._id;
  const cancelRes = await api(`/api/bookings/${bookingId}/cancel`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${userToken}` },
  });
  assert.equal(cancelRes.status, 200);
  assert.equal(cancelRes.data.booking.status, 'cancelled');

  const cancelTwice = await api(`/api/bookings/${bookingId}/cancel`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${userToken}` },
  });
  assert.equal(cancelTwice.status, 400);

  // 6. Add seats (Admin only)
  const addSeats = await api(`/api/events/${eventId}/add-seats`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ seats: 25 }),
  });
  assert.equal(addSeats.status, 200);
  assert.equal(addSeats.data.event.seatsAvailable, 35);
});
