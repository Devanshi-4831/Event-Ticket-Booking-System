import { asyncHandler } from '../../utils/asyncHandler.js';
import * as eventService from './event.service.js';

export const searchEvents = asyncHandler(async (req, res) => {
  const events = await eventService.searchEvents(req.query);
  res.json({ events });
});

export const getEvents = asyncHandler(async (req, res) => {
  const events = await eventService.listEvents(req.query.all === 'true');
  res.json({ events });
});

export const getEventById = asyncHandler(async (req, res) => {
  const event = await eventService.getEventById(req.params.id);
  res.json({ event });
});

export const getEventBookings = asyncHandler(async (req, res) => {
  const result = await eventService.getEventBookings(req.params.id);
  res.json(result);
});

export const createEvent = asyncHandler(async (req, res) => {
  const event = await eventService.createEvent(req.body, req.user);
  res.status(201).json({ event });
});

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await eventService.updateEvent(req.params.id, req.body);
  res.json({ event });
});

export const deleteEvent = asyncHandler(async (req, res) => {
  const result = await eventService.deleteEvent(req.params.id);
  res.json(result);
});

export const addSeats = asyncHandler(async (req, res) => {
  const event = await eventService.addSeats(req.params.id, req.body.seats);
  res.json({ event });
});

export const bookEvent = asyncHandler(async (req, res) => {
  const result = await eventService.bookEvent(req.params.id, req.user._id, req.body);
  res.status(201).json(result);
});
