import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Heart, ArrowRight, Star } from 'lucide-react';
import { useBooking } from '../../../context/BookingContext';
import { formatShortDate, formatCurrency, getMinPrice, getTotalAvailable } from '../../../utils/formatters';

export default function EventCard({ event }) {
  const { savedIds, toggleSaved } = useBooking();
  const [imgError, setImgError] = useState(false);

  const isSaved = savedIds.includes(event._id);
  const { month, day } = formatShortDate(event.date);
  const minPrice = getMinPrice(event);
  const available = getTotalAvailable(event);
  const isSoldOut = available <= 0;
  const rating = event.rating || '4.8';
  const reviews = event.reviews || '2.4k+';

  return (
    <article className="event-card">
      <Link to={`/events/${event._id}`} className="event-card-media" style={{ background: event.gradient }}>
        {event.image && !imgError && (
          <img
            src={event.image}
            alt={event.title}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        )}
        <div className="event-card-overlay" />

        <div className="event-date-badge">
          <span className="date-month">{month}</span>
          <span className="date-day">{day}</span>
        </div>

        <button
          type="button"
          className={`bookmark-btn ${isSaved ? 'saved' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleSaved(event._id);
          }}
          aria-label={isSaved ? 'Remove from saved' : 'Save event'}
        >
          <Heart size={15} fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      </Link>

      <div className="event-card-body">
        <h3 className="event-card-title" data-tooltip={event.title}>
          <Link to={`/events/${event._id}`}>{event.title}</Link>
        </h3>

        <p className="event-venue">
          <MapPin size={13} />
          <span>{event.city}</span>
        </p>

        <div className="event-rating-row">
          <Star size={13} className="star-icon" fill="currentColor" />
          <strong>{rating}</strong>
          <span className="rating-count">({reviews})</span>
          {event.eventCode && <span className="card-code-tag">{event.eventCode}</span>}
        </div>

        <div className="event-card-footer">
          <span className="price-value">{formatCurrency(minPrice)}</span>

          {isSoldOut ? (
            <span className="low-stock-pill">Sold Out</span>
          ) : (
            <Link
              to={`/events/${event._id}`}
              className="card-circle-btn"
              aria-label={`Book ${event.title}`}
            >
              <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
