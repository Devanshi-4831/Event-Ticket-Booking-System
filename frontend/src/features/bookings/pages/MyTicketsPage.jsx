import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Ticket,
  Calendar,
  MapPin,
  QrCode,
  Download,
  ArrowRight,
  User,
  Bell,
  Settings,
  Heart,
  Crown,
  XCircle,
  Lock,
  LogOut,
} from 'lucide-react';
import { useBooking } from '../../../context/BookingContext';
import { formatDate } from '../../../utils/formatters';

export default function MyTicketsPage() {
  const {
    events,
    bookings,
    savedIds,
    toggleSaved,
    cancelBooking,
    showToast,
    user,
    openAuthModal,
    logoutUser,
  } = useBooking();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [printTicket, setPrintTicket] = useState(null);

  const wishlistedEvents = useMemo(
    () => events.filter((e) => savedIds.includes(e._id)),
    [events, savedIds]
  );

  const handleDownloadTicket = (booking) => {
    setPrintTicket(booking);
    setTimeout(() => {
      window.print();
    }, 80);
  };

  const upcomingBookings = useMemo(
    () => bookings.filter((b) => b.status === 'Confirmed'),
    [bookings]
  );
  const cancelledBookings = useMemo(
    () => bookings.filter((b) => b.status === 'Cancelled'),
    [bookings]
  );

  const displayedBookings =
    activeTab === 'upcoming'
      ? upcomingBookings
      : activeTab === 'cancelled'
      ? cancelledBookings
      : [];

  const getEventImage = (eventId) => {
    const found = events.find((e) => e._id === eventId);
    return found?.image || '/herobg 1.png';
  };

  if (!user) {
    return (
      <div className="container page page-narrow">
        <div className="empty-state auth-gate-card">
          <Lock size={40} className="empty-icon" />
          <h2>Sign in to view My Tickets</h2>
          <p>
            Create an account or log in to access your booked event passes and manage
            cancellations.
          </p>
          <div className="hero-cta-row" style={{ justifyContent: 'center' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openAuthModal('register', 'Create an account to view your tickets.')}
            >
              Register Now
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => openAuthModal('login', 'Log in to access your tickets.')}
            >
              Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container page">
      <div className="dashboard-shell">
        <aside className="dash-sidebar">
          <div className="dash-profile-card">
            <div className="dash-avatar">
              <User size={26} />
            </div>
            <h3>{user.name}</h3>
            <p>{user.email}</p>
          </div>

          <nav className="dash-menu" aria-label="Account navigation">
            <button
              type="button"
              className={`dash-menu-item ${activeTab !== 'wishlist' ? 'active' : ''}`}
              onClick={() => setActiveTab('upcoming')}
            >
              <Ticket size={16} />
              <span>My Tickets</span>
            </button>
            <button
              type="button"
              className={`dash-menu-item ${activeTab === 'wishlist' ? 'active' : ''}`}
              onClick={() => setActiveTab('wishlist')}
            >
              <Heart size={16} />
              <span>Wishlist ({wishlistedEvents.length})</span>
            </button>
            <button
              type="button"
              className="dash-menu-item"
              onClick={() => showToast('All notifications are up to date', 'info')}
            >
              <Bell size={16} />
              <span>Notifications</span>
            </button>
            <button
              type="button"
              className="dash-menu-item"
              onClick={() => showToast('Account preferences saved', 'info')}
            >
              <Settings size={16} />
              <span>Settings</span>
            </button>
            <button type="button" className="dash-menu-item" onClick={logoutUser}>
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        <div className="dash-main">
          <div className="dash-header">
            <div>
              <h1>My Tickets</h1>
              <p>Your booked events and digital passes</p>
            </div>
            <Link to="/events" className="btn btn-primary btn-sm">
              Browse Events <ArrowRight size={15} />
            </Link>
          </div>

          <div className="tickets-tabs">
            <button
              type="button"
              className={`tab-pill ${activeTab === 'upcoming' ? 'active' : ''}`}
              onClick={() => setActiveTab('upcoming')}
            >
              Upcoming ({upcomingBookings.length})
            </button>
            <button
              type="button"
              className={`tab-pill ${activeTab === 'past' ? 'active' : ''}`}
              onClick={() => setActiveTab('past')}
            >
              Past Events (0)
            </button>
            <button
              type="button"
              className={`tab-pill ${activeTab === 'cancelled' ? 'active' : ''}`}
              onClick={() => setActiveTab('cancelled')}
            >
              Cancelled ({cancelledBookings.length})
            </button>
            <button
              type="button"
              className={`tab-pill ${activeTab === 'wishlist' ? 'active' : ''}`}
              onClick={() => setActiveTab('wishlist')}
            >
              Wishlist ({wishlistedEvents.length})
            </button>
          </div>

          {activeTab === 'wishlist' ? (
            wishlistedEvents.length === 0 ? (
              <div className="empty-state">
                <Heart size={38} className="empty-icon" />
                <h3>Your wishlist is empty</h3>
                <p>Click the heart icon on any event to save it to your wishlist.</p>
                <Link to="/events" className="btn btn-primary">
                  Explore Events
                </Link>
              </div>
            ) : (
              <div className="tickets-list">
                {wishlistedEvents.map((evt) => (
                  <article key={evt._id} className="ticket-row-card">
                    <div className="ticket-thumb-wrap">
                      <img src={evt.image || '/herobg 1.png'} alt={evt.title} />
                    </div>
                    <div className="ticket-info-col">
                      <div className="ticket-badges-line">
                        <span className="status-pill status-upcoming">{evt.category}</span>
                        {evt.eventCode && <span className="booking-code">{evt.eventCode}</span>}
                      </div>
                      <h2 className="ticket-title">
                        <Link to={`/events/${evt._id}`}>{evt.title}</Link>
                      </h2>
                      <div className="ticket-meta-stack">
                        <span>
                          <Calendar size={14} /> {formatDate(evt.date)} · {evt.time}
                        </span>
                        <span>
                          <MapPin size={14} /> {evt.venue}, {evt.city}
                        </span>
                      </div>
                    </div>
                    <div className="ticket-white-stub">
                      <Link to={`/events/${evt._id}`} className="stub-btn stub-btn-link">
                        Book Now <ArrowRight size={13} />
                      </Link>
                      <button
                        type="button"
                        className="stub-btn stub-btn-outline"
                        onClick={() => toggleSaved(evt._id)}
                      >
                        <Heart size={13} fill="currentColor" /> Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : displayedBookings.length === 0 ? (
            <div className="empty-state">
              <Ticket size={38} className="empty-icon" />
              <h3>No {activeTab} tickets</h3>
              <p>Explore concerts, tech summits, and workshops to reserve your next pass.</p>
              <Link to="/events" className="btn btn-primary">
                Explore Events
              </Link>
            </div>
          ) : (
            <div className="tickets-list">
              {displayedBookings.map((booking) => {
                const isCancelled = booking.status === 'Cancelled';
                const hasStarted = booking.eventDateTime
                  ? new Date(booking.eventDateTime) <= new Date()
                  : false;
                const canCancel = !isCancelled && !hasStarted;

                return (
                  <article
                    key={booking._id || booking.bookingId}
                    className={`ticket-row-card ${isCancelled ? 'cancelled' : ''}`}
                  >
                    <div className="ticket-thumb-wrap">
                      <img
                        src={getEventImage(booking.eventId)}
                        alt={booking.eventTitle}
                      />
                    </div>

                    <div className="ticket-info-col">
                      <div className="ticket-badges-line">
                        <span
                          className={`status-pill ${
                            isCancelled ? 'status-cancelled' : 'status-upcoming'
                          }`}
                        >
                          {isCancelled ? 'Cancelled' : 'Upcoming'}
                        </span>
                        <span className="booking-code">{booking.bookingId}</span>
                      </div>

                      <h2 className="ticket-title" title={booking.eventTitle}>
                        <Link to={`/events/${booking.eventId}`}>{booking.eventTitle}</Link>
                      </h2>

                      <div className="ticket-meta-stack">
                        <span>
                          <Calendar size={14} /> {formatDate(booking.eventDate)} ·{' '}
                          {booking.eventTime}
                        </span>
                        <span>
                          <MapPin size={14} /> {booking.venue}
                          {booking.city ? `, ${booking.city}` : ''}
                        </span>
                      </div>

                      <div className="ticket-tier-line">
                        <span>
                          {booking.quantity}x {booking.tierName}
                        </span>
                        {canCancel && (
                          <button
                            type="button"
                            className="cancel-text-btn"
                            onClick={() => cancelBooking(booking._id || booking.bookingId)}
                          >
                            <XCircle size={13} /> Cancel Ticket
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="ticket-white-stub">
                      <div className="stub-qr">
                        <QrCode size={62} strokeWidth={1.6} />
                      </div>
                      <button
                        type="button"
                        className="stub-btn stub-btn-outline"
                        onClick={() => handleDownloadTicket(booking)}
                        disabled={isCancelled}
                      >
                        <Download size={13} /> Download
                      </button>
                      <Link
                        to={`/events/${booking.eventId}`}
                        className="stub-btn stub-btn-link"
                      >
                        View Details <ArrowRight size={13} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="premium-banner">
            <div className="premium-left">
              <div className="premium-crown">
                <Crown size={22} />
              </div>
              <div>
                <h3>ShowSpot Premium</h3>
                <p>Get exclusive benefits, early access, and zero booking fees!</p>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-gold"
              onClick={() => showToast('ShowSpot Premium early access coming soon!')}
            >
              Upgrade Now
            </button>
          </div>
        </div>
      </div>

      {printTicket && (
        <div className="print-ticket-sheet" aria-hidden="true">
          <div className="print-blob-tr" />
          <div className="print-blob-bl" />

          <div className="print-sheet-header">
            <h1>Your digital ticket</h1>
            <p>A quick pass for your upcoming ShowSpot event.</p>
          </div>

          <div className="print-pass-card">
            <div className="print-pass-top">
              <div className="print-brand">
                <span className="print-star">✦</span>
                <div>
                  <strong>ShowSpot</strong>
                  <span>LIVE EVENTS &amp; TICKET BOOKING</span>
                </div>
              </div>
              <div className="print-status-pill">
                <span className="print-status-dot" />
                {printTicket.status === 'Cancelled' ? 'CANCELLED' : 'UPCOMING'}
              </div>
            </div>

            <div className="print-pass-body">
              <div className="print-pass-left">
                <span className="print-eyebrow">YOUR EVENT</span>
                <h2>{printTicket.eventTitle}</h2>

                <div className="print-divider" />

                <div className="print-field">
                  <span className="print-label">DATE &amp; TIME</span>
                  <strong>
                    {formatDate(printTicket.eventDate)} &nbsp;|&nbsp; {printTicket.eventTime}
                  </strong>
                </div>

                <div className="print-field">
                  <span className="print-label">VENUE</span>
                  <strong>
                    {printTicket.venue}
                    {printTicket.city ? `, ${printTicket.city}` : ''}
                  </strong>
                </div>

                <div className="print-divider" />

                <div className="print-field">
                  <span className="print-label">ATTENDEE</span>
                  <div className="print-attendee-line">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>
                </div>

                <div className="print-summary-pill">
                  <span>BOOKING {printTicket.bookingId}</span>
                  <strong>
                    {printTicket.quantity}x {printTicket.tierName.toUpperCase()}
                  </strong>
                </div>
              </div>

              <div className="print-pass-right">
                <div className="print-notch print-notch-top" />
                <div className="print-notch print-notch-bottom" />

                <span className="print-eyebrow">BOOKING REFERENCE</span>
                <div className="print-ref-code">{printTicket.bookingId}</div>

                <div className="print-qr-wrap">
                  <QrCode size={126} strokeWidth={1.6} />
                </div>

                <strong className="print-qr-title">DIGITAL PASS</strong>
                <span className="print-qr-sub">Scan at venue entrance</span>
              </div>
            </div>
          </div>

          <div className="print-note">
            <strong>Keep this ticket ready when you arrive.</strong>
            <p>Present this digital pass at the venue check-in desk for entry.</p>
          </div>

          <div className="print-sheet-footer">
            <span>SHOWSPOT | DIGITAL EVENT PASS</span>
            <span>Booking ID: {printTicket.bookingId}</span>
          </div>
        </div>
      )}
    </div>
  );
}
