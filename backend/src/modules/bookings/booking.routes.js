import { Router } from 'express';
import { protect } from '../../middleware/auth.middleware.js';
import { adminOnly } from '../../middleware/admin.middleware.js';
import * as bookingController from './booking.controller.js';

const router = Router();

router.get('/me', protect, bookingController.getMyBookings);
router.get('/all', protect, adminOnly, bookingController.getAllBookings);
router.post('/:id/cancel', protect, bookingController.cancelBooking);

export default router;
