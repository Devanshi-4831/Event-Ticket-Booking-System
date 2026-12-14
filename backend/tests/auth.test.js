import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import User from '../src/modules/users/user.model.js';
import { formatUser } from '../src/modules/auth/auth.service.js';
import { generateToken } from '../src/utils/generateToken.js';
import { env } from '../src/config/env.js';

const TEST_DB_URI =
  process.env.MONGODB_TEST_AUTH_URI || 'mongodb://127.0.0.1:27017/showspot_test_auth';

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

test('Unit: formatUser strips sensitive fields and generateToken signs valid JWT', () => {
  const fakeUser = {
    _id: '507f1f77bcf86cd799439011',
    name: 'Aarav Mehta',
    email: 'aarav@example.com',
    role: 'user',
    password: 'hashed_secret_value',
    resetOtpHash: 'otp_secret',
  };

  const formatted = formatUser(fakeUser);
  assert.deepEqual(formatted, {
    _id: '507f1f77bcf86cd799439011',
    name: 'Aarav Mehta',
    email: 'aarav@example.com',
    role: 'user',
  });
  assert.equal(formatted.password, undefined);

  const token = generateToken(fakeUser);
  const decoded = jwt.verify(token, env.jwtSecret);
  assert.equal(decoded.id, fakeUser._id);
  assert.equal(decoded.role, 'user');
});

test('Auth API: register validation, duplicate email rejection, login & JWT guard', async (t) => {
  if (!dbAvailable) {
    t.skip('MongoDB not reachable at 127.0.0.1:27017');
    return;
  }

  // Missing required fields -> 400
  const missing = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Only Name' }),
  });
  assert.equal(missing.status, 400);

  // Short password -> 400
  const shortPw = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Short Pass',
      email: 'short@test.com',
      password: '123',
    }),
  });
  assert.equal(shortPw.status, 400);

  // Valid registration -> 201 + JWT token
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Priya Sharma',
      email: 'Priya@Test.com',
      password: 'password123',
    }),
  });
  assert.equal(reg.status, 201);
  assert.ok(reg.data.token);
  assert.equal(reg.data.user.email, 'priya@test.com');
  assert.equal(reg.data.user.role, 'user');

  // Duplicate email -> 409
  const dup = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Priya Clone',
      email: 'priya@test.com',
      password: 'password123',
    }),
  });
  assert.equal(dup.status, 409);

  // Wrong password -> 401
  const badLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'priya@test.com',
      password: 'wrongpassword',
    }),
  });
  assert.equal(badLogin.status, 401);

  // Valid login -> 200
  const okLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'priya@test.com',
      password: 'password123',
    }),
  });
  assert.equal(okLogin.status, 200);
  assert.ok(okLogin.data.token);

  // Protected /api/auth/me rejects missing token (401) and accepts valid JWT (200)
  const unauthMe = await api('/api/auth/me');
  assert.equal(unauthMe.status, 401);

  const authMe = await api('/api/auth/me', {
    headers: { Authorization: `Bearer ${okLogin.data.token}` },
  });
  assert.equal(authMe.status, 200);
  assert.equal(authMe.data.user.email, 'priya@test.com');

  // Ensure stored password is hashed
  const dbUser = await User.findOne({ email: 'priya@test.com' });
  assert.notEqual(dbUser.password, 'password123');
});
