import { ArrowLeft } from 'lucide-react';

export default function UserDetails({ user, bookings, onBack, onOpenEvent }) {
  const userBookings = bookings.filter(
    (b) => String(b.user?._id || b.user) === String(user?._id)
  );
  const userConfirmed = userBookings.filter((b) => b.status === 'confirmed');
  const userSpent = userConfirmed.reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  return (
    <>
      <div style={{ marginBottom: 8 }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
          <ArrowLeft size={14} /> Back to Registered Users
        </button>
      </div>

      {user && (
        <section className="panel" style={{ padding: '10px 14px' }}>
          <div className="event-details-head">
            <div>
              <span
                className="login-badge"
                style={{ marginBottom: 4, padding: '2px 9px', fontSize: '0.7rem' }}
              >
                {user.role.toUpperCase()}
              </span>
              <h2 style={{ fontSize: '1.15rem', marginBottom: 2 }}>{user.name}</h2>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>
                {user.email} · Joined{' '}
                {user.createdAt ? new Date(user.createdAt).toLocaleString() : 'Seeded'}
              </p>
            </div>
            <div className="actions-cell">
              <span className="dash-pill">{userConfirmed.length} Confirmed Booking(s)</span>
              <span className="dash-pill">${userSpent} Total Spent</span>
            </div>
          </div>
        </section>
      )}

      <section className="panel table-panel">
        <h3 style={{ marginBottom: 10, fontSize: '1rem' }}>
          Bookings by {user?.name || 'User'} ({userBookings.length})
        </h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Booking Code</th>
                <th>Event</th>
                <th>Tickets</th>
                <th>Total Price</th>
                <th>Booked At</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {userBookings.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: '#64748b' }}>
                    This user has not booked any events yet.
                  </td>
                </tr>
              ) : (
                userBookings.map((bk) => (
                  <tr key={bk._id}>
                    <td><code>{bk.bookingCode}</code></td>
                    <td>
                      {bk.event ? (
                        <button
                          type="button"
                          className="event-link-btn"
                          onClick={() => onOpenEvent(bk.event)}
                        >
                          {bk.event.name}
                        </button>
                      ) : (
                        'Deleted Event'
                      )}
                    </td>
                    <td>{bk.tickets}</td>
                    <td>${bk.totalPrice}</td>
                    <td>{new Date(bk.bookedAt).toLocaleString()}</td>
                    <td><code style={{ textTransform: 'uppercase' }}>{bk.status}</code></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel table-panel" style={{ marginTop: 12 }}>
        <h3 style={{ marginBottom: 10, fontSize: '1rem' }}>
          Wishlisted Events ({user?.wishlist?.length || 0})
        </h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Event</th>
                <th>Location</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {!user?.wishlist?.length ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: '#64748b' }}>
                    No wishlisted events yet.
                  </td>
                </tr>
              ) : (
                user.wishlist.map((ev) => (
                  <tr key={ev._id}>
                    <td><code>{ev.eventCode}</code></td>
                    <td>
                      <button
                        type="button"
                        className="event-link-btn"
                        onClick={() => onOpenEvent(ev)}
                      >
                        {ev.name}
                      </button>
                    </td>
                    <td>{ev.venue}, {ev.city}</td>
                    <td>${ev.ticketPrice}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
