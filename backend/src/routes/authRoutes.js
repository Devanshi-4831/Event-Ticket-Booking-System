import { Router } from 'express';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import User from '../models/User.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

function signToken(user) {
  const secret = process.env.JWT_SECRET || 'showspot_super_secret_jwt_key_2026';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ id: user._id, role: user.role }, secret, { expiresIn });
}

function formatUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'user',
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: formatUser(user) });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Registration failed.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user);
    return res.json({ token, user: formatUser(user) });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Login failed.' });
  }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => {
  return res.json({ user: formatUser(req.user) });
});

// GET /api/auth/users (Admin only) - List all registered users
router.get('/users', protect, adminOnly, async (_req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .populate('wishlist', 'name eventCode venue city dateTime ticketPrice')
      .sort({ createdAt: -1 });
    return res.json({ users });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to load users.' });
  }
});

// GET /api/auth/wishlist (Protected) - Get logged-in user's wishlist
router.get('/wishlist', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    const items = user?.wishlist || [];
    return res.json({
      wishlist: items.map((e) => String(e._id)),
      events: items,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to load wishlist.' });
  }
});

// POST /api/auth/wishlist/:eventId (Protected) - Toggle event in wishlist
router.post('/wishlist/:eventId', protect, async (req, res) => {
  try {
    const { eventId } = req.params;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const exists = user.wishlist.some((id) => String(id) === String(eventId));
    if (exists) {
      user.wishlist = user.wishlist.filter((id) => String(id) !== String(eventId));
    } else {
      user.wishlist.push(eventId);
    }

    await user.save();
    return res.json({
      wishlist: user.wishlist.map((id) => String(id)),
      added: !exists,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to update wishlist.' });
  }
});

function createMailer() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

// POST /api/auth/forgot-password - Send 6-digit OTP to email
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email?.trim()) {
      return res.status(400).json({ message: 'Email address is required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({ message: 'No account found with this email.' });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    user.resetOtp = otp;
    user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = createMailer();
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: user.email,
        subject: 'ShowSpot Password Reset OTP',
        html: `
          <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:14px;">
            <h2 style="color:#4c1d95;margin:0 0 8px;">ShowSpot Password Reset</h2>
            <p style="color:#475569;font-size:14px;">Hi ${user.name}, use the 6-digit OTP below to reset your password. It expires in 10 minutes.</p>
            <div style="margin:18px 0;padding:14px;background:#f5f3ff;border-radius:10px;text-align:center;font-size:28px;font-weight:800;letter-spacing:6px;color:#5b21b6;">
              ${otp}
            </div>
            <p style="color:#94a3b8;font-size:12px;margin:0;">If you did not request this, you can safely ignore this email.</p>
          </div>
        `,
      });
    }

    return res.json({
      message: `OTP sent to ${user.email}. Valid for 10 minutes.`,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to send OTP email.' });
  }
});

// POST /api/auth/reset-password - Verify OTP & update password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email?.trim() || !otp?.trim() || !newPassword) {
      return res
        .status(400)
        .json({ message: 'Email, OTP, and new password are required.' });
    }
    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 6 characters.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({ message: 'No account found with this email.' });
    }

    if (
      !user.resetOtp ||
      user.resetOtp !== otp.trim() ||
      !user.resetOtpExpires ||
      user.resetOtpExpires < new Date()
    ) {
      return res.status(400).json({ message: 'Invalid or expired OTP.' });
    }

    user.password = newPassword;
    user.resetOtp = null;
    user.resetOtpExpires = null;
    await user.save();

    return res.json({ message: 'Password updated successfully. Please log in.' });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Password reset failed.' });
  }
});

export default router;
