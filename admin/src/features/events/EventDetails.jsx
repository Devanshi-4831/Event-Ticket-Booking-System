import { ArrowLeft, MapPin, PlusCircle, Pencil } from 'lucide-react';

export default function EventDetails({
  event,
  bookings,
  onBack,
  onAddSeats,
  onEdit,
}) {
  return (
    <>
      <div style={{ marginBottom: 8 }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
          <ArrowLeft size={14} /> Back to All Events
        </button>
      </div>

      <section className="panel" style={{ padding: '10px 14px' }}>
        <div className="event-details-head">
          <div>
            <span
              className="login-badge"
              style={{ marginBottom: 4, padding: '2px 9px', fontSize: '0.7rem' }}
            >
              {event.eventCode} · {event.category}
            </span>
            <h2 style={{ fontSize: '1.15rem', marginBottom: 2 }}>{event.name}</h2>
            <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>
              <MapPin size={13} style={{ verticalAlign: 'middle' }} /> {event.venue},{' '}
              {event.city} · {new Date(event.dateTime).toLocaleString()}
            </p>
          </div>
          <div className="actions-cell">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onAddSeats(event)}
            >
              <PlusCircle size={14} /> +Seats ({event.seatsAvailable} left)
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onEdit(event)}
            >
              <Pencil size={14} /> Edit Event
            </button>
          </div>
        </div>
        {event.description && (
          <p style={{ margin: '6px 0 0', color: '#475569', fontSize: '0.84rem' }}>
            {event.description}
          </p>
        )}
      </section>

      <section className="panel table-wrap">
        <h3 style={{ marginBottom: 14 }}>
          Users Who Booked This Event ({bookings.length})
        </h3>
        <table>
          <thead>
            <tr>
              <th>Booking Code</th>
              <th>User Name</th>
              <th>User Email</th>
              <th>Tickets</th>
              <th>Total Price</th>
              <th>Booked At</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', color: '#64748b' }}>
                  No bookings for this event yet.
                </td>
              </tr>
            ) : (
              bookings.map((bk) => (
                <tr key={bk._id}>
                  <td><code>{bk.bookingCode}</code></td>
                  <td><strong>{bk.user?.name || 'Unknown'}</strong></td>
                  <td>{bk.user?.email || '-'}</td>
                  <td>{bk.tickets}</td>
                  <td>${bk.totalPrice}</td>
                  <td>{new Date(bk.bookedAt).toLocaleString()}</td>
                  <td>
                    <code style={{ textTransform: 'uppercase' }}>{bk.status}</code>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </>
  );
}
