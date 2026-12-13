import User from '../users/user.model.js';
import { ROLES } from '../../constants/roles.js';
import { ApiError } from '../../utils/ApiError.js';
import { generateToken } from '../../utils/generateToken.js';
import { sendMail } from '../../services/email.service.js';
import { otpEmailTemplate } from '../../utils/emailTemplates.js';

export function formatUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function register({ name, email, password }) {
  if (!name?.trim() || !email?.trim() || !password) {
    throw new ApiError(400, 'Name, email, and password are required.');
  }
  if (password.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters.');
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
    role: ROLES.USER,
  });

  const token = generateToken(user);
  return { token, user: formatUser(user) };
}

export async function login({ email, password }) {
  if (!email?.trim() || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = generateToken(user);
  return { token, user: formatUser(user) };
}

export async function listUsers() {
  return User.find()
    .select('-password')
    .populate('wishlist', 'name eventCode venue city dateTime ticketPrice')
    .sort({ createdAt: -1 });
}

export async function getWishlist(userId) {
  const user = await User.findById(userId).populate('wishlist');
  const items = user?.wishlist || [];
  return {
    wishlist: items.map((e) => String(e._id)),
    events: items,
  };
}

export async function toggleWishlist(userId, eventId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const exists = user.wishlist.some((id) => String(id) === String(eventId));
  if (exists) {
    user.wishlist = user.wishlist.filter((id) => String(id) !== String(eventId));
  } else {
    user.wishlist.push(eventId);
  }

  await user.save();
  return {
    wishlist: user.wishlist.map((id) => String(id)),
    added: !exists,
  };
}

export async function sendResetOtp(email) {
  if (!email?.trim()) {
    throw new ApiError(400, 'Email address is required.');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) {
    throw new ApiError(404, 'No account found with this email.');
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  user.resetOtp = otp;
  user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
  await user.save();

  await sendMail({
    to: user.email,
    subject: 'ShowSpot Password Reset OTP',
    html: otpEmailTemplate({ name: user.name, otp }),
  });

  return { message: `OTP sent to ${user.email}. Valid for 10 minutes.` };
}

export async function resetPassword({ email, otp, newPassword }) {
  if (!email?.trim() || !otp?.trim() || !newPassword) {
    throw new ApiError(400, 'Email, OTP, and new password are required.');
  }
  if (newPassword.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters.');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) {
    throw new ApiError(404, 'No account found with this email.');
  }

  if (
    !user.resetOtp ||
    user.resetOtp !== otp.trim() ||
    !user.resetOtpExpires ||
    user.resetOtpExpires < new Date()
  ) {
    throw new ApiError(400, 'Invalid or expired OTP.');
  }

  user.password = newPassword;
  user.resetOtp = null;
  user.resetOtpExpires = null;
  await user.save();

  return { message: 'Password updated successfully. Please log in.' };
}
