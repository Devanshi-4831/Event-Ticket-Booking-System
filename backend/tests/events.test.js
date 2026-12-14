import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/modules/users/user.model.js';
import Event from '../src/modules/events/event.model.js';

const TEST_DB_URI =
  process.env.MONGODB_TEST_EVENTS_URI || 'mongodb://127.0.0.1:27017/showspot_test_events';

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

test('Events API: CRUD, unique eventCode, search filters, upcoming-only & add-seats', async (t) => {
  if (!dbAvailable) {
    t.skip('MongoDB not reachable at 127.0.0.1:27017');
    return;
  }

  await User.create({
    name: 'Admin One',
    email: 'admin-events@test.com',
    password: 'password123',
    role: 'admin',
  });
  const adminLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin-events@test.com', password: 'password123' }),
  });
  const adminToken = adminLogin.data.token;

  const userReg = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Regular User',
      email: 'user-events@test.com',
      password: 'password123',
    }),
  });
  const userToken = userReg.data.token;

  // Create two upcoming events
  const ev1 = await api('/api/events', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      eventCode: 'CON-2027-A',
      name: 'Indie Rock Night',
      venue: 'Phoenix Arena',
      city: 'Mumbai',
      category: 'Concert',
      dateTime: '2027-07-15T19:30:00Z',
      ticketPrice: 45,
      seatsAvailable: 100,
    }),
  });
  assert.equal(ev1.status, 201);
  const ev1Id = ev1.data.event._id;

  const ev2 = await api('/api/events', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      eventCode: 'TECH-2027-B',
      name: 'Cloud Native Summit',
      venue: 'BIEC Hall',
      city: 'Bengaluru',
      category: 'Conference',
      dateTime: '2027-09-20T09:00:00Z',
      ticketPrice: 120,
      seatsAvailable: 250,
    }),
  });
  assert.equal(ev2.status, 201);
  const ev2Id = ev2.data.event._id;

  // Insert a past event directly in DB to confirm GET /api/events hides past events
  await Event.create({
    eventCode: 'PAST-2024',
    name: 'Archived Gala',
    venue: 'Old Town Hall',
    city: 'Pune',
    category: 'Theatre',
    dateTime: new Date('2024-01-10T18:00:00Z'),
    ticketPrice: 30,
    seatsAvailable: 50,
    totalSeats: 50,
  });

  // GET /api/events returns only upcoming events
  const upcoming = await api('/api/events');
  assert.equal(upcoming.status, 200);
  assert.equal(upcoming.data.events.length, 2);
  assert.ok(upcoming.data.events.every((e) => e.eventCode !== 'PAST-2024'));

  // Updating event with another event's code is rejected (409)
  const dupUpdate = await api(`/api/events/${ev2Id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ eventCode: 'CON-2027-A' }),
  });
  assert.equal(dupUpdate.status, 409);

  // Valid update succeeds
  const okUpdate = await api(`/api/events/${ev1Id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ ticketPrice: 55 }),
  });
  assert.equal(okUpdate.status, 200);
  assert.equal(okUpdate.data.event.ticketPrice, 55);

  // Search by category, price range, venue, and date range
  const byCategory = await api('/api/events/search?category=Conference');
  assert.equal(byCategory.status, 200);
  assert.equal(byCategory.data.events.length, 1);
  assert.equal(byCategory.data.events[0].eventCode, 'TECH-2027-B');

  const byPrice = await api('/api/events/search?minPrice=40&maxPrice=70');
  assert.equal(byPrice.status, 200);
  assert.equal(byPrice.data.events.length, 1);
  assert.equal(byPrice.data.events[0].eventCode, 'CON-2027-A');

  const byVenue = await api('/api/events/search?venue=Phoenix');
  assert.equal(byVenue.status, 200);
  assert.equal(byVenue.data.events.length, 1);

  const byDateRange = await api(
    '/api/events/search?startDate=2027-09-01T00:00:00Z&endDate=2027-10-01T00:00:00Z'
  );
  assert.equal(byDateRange.status, 200);
  assert.equal(byDateRange.data.events.length, 1);
  assert.equal(byDateRange.data.events[0].eventCode, 'TECH-2027-B');

  // Add seats rejects invalid counts and non-admin
  const nonAdminSeats = await api(`/api/events/${ev1Id}/add-seats`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({ seats: 10 }),
  });
  assert.equal(nonAdminSeats.status, 403);

  const invalidSeats = await api(`/api/events/${ev1Id}/add-seats`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ seats: 0 }),
  });
  assert.equal(invalidSeats.status, 400);

  const okSeats = await api(`/api/events/${ev1Id}/add-seats`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ seats: 50 }),
  });
  assert.equal(okSeats.status, 200);
  assert.equal(okSeats.data.event.seatsAvailable, 150);

  // Delete event (Admin only)
  const nonAdminDelete = await api(`/api/events/${ev2Id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${userToken}` },
  });
  assert.equal(nonAdminDelete.status, 403);

  const okDelete = await api(`/api/events/${ev2Id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(okDelete.status, 200);
});
