import { Router } from 'express';
import { protect } from '../../middleware/auth.middleware.js';
import { adminOnly } from '../../middleware/admin.middleware.js';
import * as eventController from './event.controller.js';

const router = Router();

router.get('/search', eventController.searchEvents);
router.get('/', eventController.getEvents);
router.get('/:id/bookings', protect, adminOnly, eventController.getEventBookings);
router.get('/:id', eventController.getEventById);
router.post('/', protect, adminOnly, eventController.createEvent);
router.put('/:id', protect, adminOnly, eventController.updateEvent);
router.delete('/:id', protect, adminOnly, eventController.deleteEvent);
router.post('/:id/add-seats', protect, adminOnly, eventController.addSeats);
router.post('/:id/book', protect, eventController.bookEvent);

export default router;
