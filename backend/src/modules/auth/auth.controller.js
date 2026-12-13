import { asyncHandler } from '../../utils/asyncHandler.js';
import * as authService from './auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  res.status(201).json(result);
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  res.json(result);
});

export const getMe = (req, res) => {
  res.json({ user: authService.formatUser(req.user) });
};

export const getUsers = asyncHandler(async (_req, res) => {
  const users = await authService.listUsers();
  res.json({ users });
});

export const getWishlist = asyncHandler(async (req, res) => {
  const result = await authService.getWishlist(req.user._id);
  res.json(result);
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const result = await authService.toggleWishlist(req.user._id, req.params.eventId);
  res.json(result);
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.sendResetOtp(req.body.email);
  res.json(result);
});

export const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPassword(req.body);
  res.json(result);
});
