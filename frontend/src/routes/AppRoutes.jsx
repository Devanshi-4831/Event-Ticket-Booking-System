import { Routes, Route } from 'react-router-dom';
import HomePage from '../features/events/pages/HomePage';
import EventsPage from '../features/events/pages/EventsPage';
import EventDetailsPage from '../features/events/pages/EventDetailsPage';
import MyTicketsPage from '../features/bookings/pages/MyTicketsPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/events" element={<EventsPage />} />
      <Route path="/events/:id" element={<EventDetailsPage />} />
      <Route path="/tickets" element={<MyTicketsPage />} />
      <Route path="*" element={<HomePage />} />
    </Routes>
  );
}
