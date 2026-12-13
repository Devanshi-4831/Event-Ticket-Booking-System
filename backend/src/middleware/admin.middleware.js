import { ROLES } from '../constants/roles.js';

export function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== ROLES.ADMIN) {
    return res.status(403).json({ message: 'Admin privileges required.' });
  }
  next();
}
