import { CalendarDays, Users, Ticket, DollarSign } from 'lucide-react';

export default function Dashboard({
  events,
  bookings,
  totalSeatsLeft,
  confirmedCount,
  totalRevenue,
  onNavigate,
  onOpenEvent,
}) {
  return (
    <>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon"><CalendarDays size={17} /></div>
          <div><span>Total Events</span><strong>{events.length}</strong></div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon"><Users size={17} /></div>
          <div><span>Seats Available</span><strong>{totalSeatsLeft}</strong></div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon"><Ticket size={17} /></div>
          <div><span>Confirmed Bookings</span><strong>{confirmedCount}</strong></div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon"><DollarSign size={17} /></div>
          <div><span>Gross Revenue</span><strong>${totalRevenue}</strong></div>
        </div>
      </div>

      <div className="dash-overview-grid">
        <section className="panel">
          <div className="dash-panel-head">
            <h3>Upcoming Events</h3>
            <button
              type="button"
              className="event-link-btn"
              onClick={() => onNavigate('events')}
            >
              View All
            </button>
          </div>
          <div className="dash-list">
            {events.slice(0, 5).map((evt) => (
              <div key={evt._id} className="dash-list-row">
                <div>
                  <button
                    type="button"
                    className="event-link-btn"
                    onClick={() => onOpenEvent(evt)}
                  >
                    {evt.name}
                  </button>
                  <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                    {evt.venue}, {evt.city}
                  </div>
                </div>
                <span className="dash-pill">{evt.seatsAvailable} seats</span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="dash-panel-head">
            <h3>Recent Bookings</h3>
            <button
              type="button"
              className="event-link-btn"
              onClick={() => onNavigate('bookings')}
            >
              View All
            </button>
          </div>
          <div className="dash-list">
            {bookings.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b' }}>
                No bookings yet.
              </p>
            ) : (
              bookings.slice(0, 5).map((bk) => (
                <div key={bk._id} className="dash-list-row">
                  <div>
                    <strong>{bk.user?.name || bk.user?.email}</strong>
                    <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                      {bk.event?.name} ({bk.tickets}x)
                    </div>
                  </div>
                  <span className="dash-pill">${bk.totalPrice}</span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </>
  );
}
