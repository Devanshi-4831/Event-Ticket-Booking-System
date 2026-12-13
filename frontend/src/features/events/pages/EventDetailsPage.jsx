import { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  UserCheck,
  CheckCircle2,
  Tag,
  ShieldCheck,
  Minus,
  Plus,
  Ticket,
} from 'lucide-react';
import { useBooking } from '../../../context/BookingContext';
import { formatDate, formatCurrency, getTotalAvailable } from '../../../utils/formatters';

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events, bookTickets, user, openAuthModal } = useBooking();

  const event = useMemo(() => events.find((e) => e._id === id), [events, id]);

  const [selectedTierId, setSelectedTierId] = useState(() => event?.tiers?.[0]?.id || '');
  const [quantity, setQuantity] = useState(1);
  const [attendeeName, setAttendeeName] = useState(() => user?.name || '');
  const [attendeeEmail, setAttendeeEmail] = useState(() => user?.email || '');
  const [promoCode, setPromoCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [imgError, setImgError] = useState(false);

  if (!event) {
    return (
      <div className="container page-narrow">
        <div className="empty-state">
          <h2>Event not found</h2>
          <p>The event you are looking for may have been removed.</p>
          <Link to="/" className="btn btn-primary">
            Back to Discover
          </Link>
        </div>
      </div>
    );
  }

  const activeTier =
    event.tiers.find((t) => t.id === selectedTierId) || event.tiers[0];
  const totalAvailable = getTotalAvailable(event);
  const isPastEvent = event.dateTime
    ? new Date(event.dateTime) <= new Date()
    : new Date(`${event.date}T23:59:59`) <= new Date();
  const isSoldOut = totalAvailable < 1 || !activeTier || activeTier.available < 1;
  const isBookingDisabled = isPastEvent || isSoldOut || submitting;

  const maxQty = Math.min(6, activeTier?.available || 0);
  const effectiveQty = Math.min(quantity, Math.max(1, maxQty));

  const subtotal = (activeTier?.price || 0) * effectiveQty;
  const expectedPromo = (event.promoCode || 'MERN20').trim().toUpperCase();
  const promoPct = Number(event.promoDiscount ?? 20);
  const isPromoValid =
    expectedPromo.length > 0 &&
    promoPct > 0 &&
    promoCode.trim().toUpperCase() === expectedPromo;
  const discount = isPromoValid
    ? Number(((subtotal * promoPct) / 100).toFixed(2))
    : 0;
  const total = Number((subtotal - discount).toFixed(2));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      openAuthModal('register', 'Please register or log in before purchasing tickets.');
      return;
    }

    if (isPastEvent) {
      setError('This event has already started or ended.');
      return;
    }

    if (!activeTier || activeTier.available < 1) {
      setError('Selected ticket tier is sold out.');
      return;
    }

    const finalName = attendeeName.trim() || user.name;
    const finalEmail = attendeeEmail.trim() || user.email;

    setSubmitting(true);
    try {
      const booking = await bookTickets({
        eventId: event._id,
        tierId: activeTier.id,
        quantity: effectiveQty,
        attendeeName: finalName,
        attendeeEmail: finalEmail,
        promoCode,
      });
      if (booking) {
        setConfirmedBooking(booking);
      }
    } catch (err) {
      setError(err.message || 'Unable to complete booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} /> Back to all events
      </Link>

      <div className="details-layout">
        <div className="details-main">
          <div className="details-banner" style={{ background: event.gradient }}>
            {event.image && !imgError && (
              <img
                src={event.image}
                alt={event.title}
                onError={() => setImgError(true)}
              />
            )}
            <div className="details-banner-overlay" />
            <div className="details-banner-content">
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <span className="event-category-pill" style={{ marginBottom: 0 }}>
                  {event.category}
                </span>
                {event.eventCode && (
                  <span className="event-code-pill">{event.eventCode}</span>
                )}
              </div>
              <h1>{event.title}</h1>
              <p className="organizer-line">
                <UserCheck size={16} /> Organized by <strong>{event.organizer}</strong>
              </p>
            </div>
          </div>

          <div className="details-info-grid">
            <div className="info-box">
              <Calendar size={18} />
              <div>
                <span className="info-label">Date</span>
                <strong>{formatDate(event.date)}</strong>
              </div>
            </div>
            <div className="info-box">
              <Clock size={18} />
              <div>
                <span className="info-label">Time</span>
                <strong>{event.time}</strong>
              </div>
            </div>
            <div className="info-box">
              <MapPin size={18} />
              <div>
                <span className="info-label">Location</span>
                <strong>
                  {event.venue}, {event.city}
                </strong>
              </div>
            </div>
          </div>

          <section className="details-card">
            <h2>About this event</h2>
            <p className="details-description">{event.description}</p>

            {event.highlights?.length > 0 && (
              <>
                <h3>What&apos;s included</h3>
                <ul className="highlights-list">
                  {event.highlights.map((item, idx) => (
                    <li key={idx}>
                      <CheckCircle2 size={16} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {event.tags?.length > 0 && (
              <div className="tags-row">
                {event.tags.map((tag) => (
                  <span key={tag} className="tag-chip">
                    <Tag size={12} /> {tag}
                  </span>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="booking-sidebar">
          <div className="booking-card">
            <div className="booking-card-header">
              <h3>Reserve Tickets</h3>
              <span className="seats-remaining">
                {getTotalAvailable(event)} seats left
              </span>
            </div>

            <form onSubmit={handleSubmit} className="booking-form">
              <div className="tier-list">
                {event.tiers.map((tier) => {
                  const isSelected = activeTier?.id === tier.id;
                  const soldOut = tier.available === 0;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      disabled={soldOut}
                      onClick={() => {
                        setSelectedTierId(tier.id);
                        setQuantity(1);
                      }}
                      className={`tier-option ${isSelected ? 'selected' : ''} ${
                        soldOut ? 'sold-out' : ''
                      }`}
                    >
                      <div className="tier-option-top">
                        <span className="tier-name">{tier.name}</span>
                        <span className="tier-price">{formatCurrency(tier.price)}</span>
                      </div>
                      <span className="tier-avail">
                        {soldOut ? 'Sold Out' : `${tier.available} of ${tier.total} available`}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="form-row-between">
                <label>Quantity (max 6)</label>
                <div className="qty-stepper">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={effectiveQty <= 1}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={15} />
                  </button>
                  <span>{effectiveQty}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    disabled={effectiveQty >= maxQty}
                    aria-label="Increase quantity"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="attendeeName">Full Name</label>
                <input
                  id="attendeeName"
                  type="text"
                  required={Boolean(user)}
                  value={attendeeName || user?.name || ''}
                  onChange={(e) => setAttendeeName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                />
              </div>

              <div className="form-group">
                <label htmlFor="attendeeEmail">Email Address</label>
                <input
                  id="attendeeEmail"
                  type="email"
                  required={Boolean(user)}
                  value={attendeeEmail || user?.email || ''}
                  onChange={(e) => setAttendeeEmail(e.target.value)}
                  placeholder="priya@example.com"
                />
              </div>

              <div className="form-group">
                <label htmlFor="promoCode">
                  Promo Code{' '}
                  {expectedPromo && promoPct > 0 && (
                    <span className="hint">(Try {expectedPromo})</span>
                  )}
                </label>
                <input
                  id="promoCode"
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Enter code"
                />
                {isPromoValid && (
                  <span className="promo-applied">{promoPct}% discount applied!</span>
                )}
              </div>

              <div className="price-summary">
                <div className="summary-line">
                  <span>
                    {effectiveQty}x {activeTier?.name}
                  </span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="summary-line discount">
                    <span>Promo ({expectedPromo})</span>
                    <span>-{formatCurrency(discount)}</span>
                  </div>
                )}
                <div className="summary-total">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              {error && <p className="form-error">{error}</p>}

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={isBookingDisabled}
              >
                <Ticket size={17} />{' '}
                {isPastEvent
                  ? 'Event Already Started'
                  : isSoldOut
                  ? 'Sold Out'
                  : !user
                  ? 'Register / Login to Book'
                  : submitting
                  ? 'Booking...'
                  : 'Book Now'}
              </button>

              <p className="secure-note">
                <ShieldCheck size={14} /> Instant digital pass · Free cancellation anytime
              </p>
            </form>
          </div>
        </aside>
      </div>

      {confirmedBooking && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="modal-icon-success">
              <CheckCircle2 size={36} />
            </div>
            <h2>Booking Confirmed!</h2>
            <p className="modal-subtitle">
              Your digital pass for <strong>{confirmedBooking.eventTitle}</strong> is ready.
            </p>

            <div className="modal-ticket-box">
              <div>
                <span>Booking ID</span>
                <strong>{confirmedBooking.bookingId}</strong>
              </div>
              <div>
                <span>Tier &amp; Qty</span>
                <strong>
                  {confirmedBooking.quantity}x {confirmedBooking.tierName}
                </strong>
              </div>
              <div>
                <span>Total Paid</span>
                <strong>{formatCurrency(confirmedBooking.totalPaid)}</strong>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmedBooking(null)}
              >
                Stay Here
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate('/tickets')}
              >
                View My Tickets
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
