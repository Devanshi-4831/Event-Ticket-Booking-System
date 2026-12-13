import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  LayoutDashboard,
  CalendarDays,
  Ticket,
  BarChart3,
  Settings,
  Users,
  DollarSign,
  ArrowRight,
  Trash2,
  ExternalLink,
  Shield,
} from 'lucide-react';
import { CATEGORIES } from '../data/mockEvents';
import { useBooking } from '../context/BookingContext';
import CustomSelect from '../components/CustomSelect';
import {
  formatDate,
  formatCurrency,
  getTotalAvailable,
  getTotalCapacity,
  getMinPrice,
} from '../utils/formatters';

const INITIAL_FORM = {
  title: '',
  category: 'Tech',
  date: '2027-04-15',
  time: '06:00 PM - 09:30 PM',
  venue: '',
  city: '',
  organizer: '',
  price: '45',
  capacity: '120',
  tags: '',
  description: '',
};

const REVENUE_POINTS = [
  { month: 'Jul', val: 48 },
  { month: 'Aug', val: 62 },
  { month: 'Sep', val: 76 },
  { month: 'Oct', val: 92 },
  { month: 'Nov', val: 118 },
  { month: 'Dec', val: 145 },
];

export default function OrganizerPage() {
  const { events, bookings, addEvent, removeEvent, showToast } = useBooking();
  const [form, setForm] = useState(INITIAL_FORM);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  const metrics = useMemo(() => {
    const confirmed = bookings.filter((b) => b.status === 'Confirmed');
    const bookedSeats = confirmed.reduce((sum, b) => sum + b.quantity, 0);
    const bookedRevenue = confirmed.reduce((sum, b) => sum + b.totalPaid, 0);
    const totalSold = events.reduce(
      (sum, e) => sum + (getTotalCapacity(e) - getTotalAvailable(e)),
      0
    );

    return {
      totalEvents: events.length,
      totalAttendees: totalSold + bookedSeats,
      totalRevenue: 24875 + bookedRevenue,
    };
  }, [events, bookings]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.venue.trim() || !form.city.trim()) return;
    addEvent(form);
    setForm(INITIAL_FORM);
    setShowForm(false);
  };

  return (
    <div className="container page">
      <div className="dashboard-shell">
        <aside className="dash-sidebar">
          <div className="dash-profile-card">
            <div className="dash-avatar dash-avatar-org">
              <Shield size={24} />
            </div>
            <h3>Organizer</h3>
            <p>ShowSpot Organizers</p>
          </div>

          <nav className="dash-menu" aria-label="Organizer navigation">
            <button
              type="button"
              className={`dash-menu-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <LayoutDashboard size={16} />
              <span>Dashboard</span>
            </button>
            <button
              type="button"
              className={`dash-menu-item ${activeTab === 'events' ? 'active' : ''}`}
              onClick={() => setActiveTab('events')}
            >
              <CalendarDays size={16} />
              <span>My Events</span>
            </button>
            <Link to="/tickets" className="dash-menu-item">
              <Ticket size={16} />
              <span>Bookings</span>
            </Link>
            <button
              type="button"
              className="dash-menu-item"
              onClick={() => setActiveTab('dashboard')}
            >
              <BarChart3 size={16} />
              <span>Analytics</span>
            </button>
            <button
              type="button"
              className="dash-menu-item"
              onClick={() => showToast('Organizer settings synced', 'info')}
            >
              <Settings size={16} />
              <span>Settings</span>
            </button>
          </nav>
        </aside>

        <div className="dash-main">
          <div className="dash-header">
            <div>
              <h1>Organizer Dashboard</h1>
              <p>Manage your events and track performance</p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowForm((prev) => !prev)}
            >
              <span>{showForm ? 'Close Form' : 'Create Event'}</span>
              <Plus size={16} />
            </button>
          </div>

          {showForm && (
            <section className="organizer-form-card">
              <h2>Publish a New Event</h2>
              <form onSubmit={handleCreate} className="organizer-form">
                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="title">Event Title</label>
                    <input
                      id="title"
                      name="title"
                      required
                      value={form.title}
                      onChange={handleChange}
                      placeholder="e.g. Full-Stack MERN Hackathon"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="category">Category</label>
                    <select
                      id="category"
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                    >
                      {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="date">Event Date</label>
                    <input
                      id="date"
                      name="date"
                      type="date"
                      required
                      value={form.date}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="time">Time Slot</label>
                    <input
                      id="time"
                      name="time"
                      value={form.time}
                      onChange={handleChange}
                      placeholder="06:00 PM - 09:30 PM"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="venue">Venue</label>
                    <input
                      id="venue"
                      name="venue"
                      required
                      value={form.venue}
                      onChange={handleChange}
                      placeholder="e.g. TechHub Auditorium"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="city">City</label>
                    <input
                      id="city"
                      name="city"
                      required
                      value={form.city}
                      onChange={handleChange}
                      placeholder="e.g. Bengaluru"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="price">Base Ticket Price ($)</label>
                    <input
                      id="price"
                      name="price"
                      type="number"
                      min="1"
                      required
                      value={form.price}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="capacity">General Capacity</label>
                    <input
                      id="capacity"
                      name="capacity"
                      type="number"
                      min="10"
                      required
                      value={form.capacity}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="description">Event Description</label>
                  <textarea
                    id="description"
                    name="description"
                    rows={3}
                    required
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe what attendees can expect..."
                  />
                </div>

                <div className="form-actions-right">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Publish Event
                  </button>
                </div>
              </form>
            </section>
          )}

          <div className="org-kpi-grid">
            <div className="org-kpi-card">
              <div className="org-kpi-icon kpi-violet">
                <CalendarDays size={22} />
              </div>
              <div className="org-kpi-body">
                <span>Total Events</span>
                <strong>{metrics.totalEvents}</strong>
              </div>
              <span className="kpi-growth">+12%</span>
            </div>

            <div className="org-kpi-card">
              <div className="org-kpi-icon kpi-blue">
                <Users size={22} />
              </div>
              <div className="org-kpi-body">
                <span>Total Attendees</span>
                <strong>{metrics.totalAttendees.toLocaleString()}</strong>
              </div>
              <span className="kpi-growth">+18%</span>
            </div>

            <div className="org-kpi-card">
              <div className="org-kpi-icon kpi-green">
                <DollarSign size={22} />
              </div>
              <div className="org-kpi-body">
                <span>Total Revenue</span>
                <strong>{formatCurrency(metrics.totalRevenue)}</strong>
              </div>
              <span className="kpi-growth">+20%</span>
            </div>
          </div>

          {activeTab === 'dashboard' ? (
            <div className="org-bottom-grid">
              <section className="org-panel">
                <div className="org-panel-header">
                  <h2>Upcoming Events</h2>
                  <button
                    type="button"
                    className="view-all-link"
                    onClick={() => setActiveTab('events')}
                  >
                    View All <ArrowRight size={15} />
                  </button>
                </div>

                <div className="org-events-list">
                  {events.slice(0, 4).map((evt) => {
                    const sold = getTotalCapacity(evt) - getTotalAvailable(evt);
                    return (
                      <div key={evt._id} className="org-event-row">
                        <img
                          src={evt.image || '/herobg 1.png'}
                          alt={evt.title}
                          className="org-event-thumb"
                        />
                        <div className="org-event-info">
                          <strong title={evt.title}>{evt.title}</strong>
                          <span>
                            {formatDate(evt.date)} · {evt.city}
                          </span>
                        </div>
                        <div className="org-event-right">
                          <span className="org-bookings-count">{sold} Bookings</span>
                          <span className="status-pill status-upcoming">Active</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="org-panel">
                <div className="org-panel-header">
                  <h2>Revenue Overview</h2>
                  <span className="chart-period-pill">Last 6 Months</span>
                </div>

                <div className="revenue-chart-wrap">
                  <svg viewBox="0 0 360 175" className="revenue-svg" aria-label="Revenue trend chart">
                    <defs>
                      <linearGradient id="revArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <line x1="30" y1="30" x2="340" y2="30" stroke="rgba(148,163,184,0.15)" />
                    <line x1="30" y1="75" x2="340" y2="75" stroke="rgba(148,163,184,0.15)" />
                    <line x1="30" y1="120" x2="340" y2="120" stroke="rgba(148,163,184,0.15)" />

                    <path
                      d="M 35 110 L 95 96 L 155 82 L 215 66 L 275 44 L 335 24 L 335 140 L 35 140 Z"
                      fill="url(#revArea)"
                    />
                    <path
                      d="M 35 110 L 95 96 L 155 82 L 215 66 L 275 44 L 335 24"
                      fill="none"
                      stroke="#a78bfa"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    {REVENUE_POINTS.map((pt, idx) => {
                      const x = 35 + idx * 60;
                      const y = 148 - pt.val * 0.85;
                      return (
                        <g key={pt.month}>
                          <circle cx={x} cy={y} r="4" fill="#c4b5fd" />
                          <text
                            x={x}
                            y="165"
                            textAnchor="middle"
                            fill="#94a3b8"
                            fontSize="11"
                          >
                            {pt.month}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </section>
            </div>
          ) : (
            <section className="table-card">
              <div className="table-card-header">
                <h2>Event Inventory</h2>
                <span>{events.length} total events</span>
              </div>

              <div className="table-responsive">
                <table className="events-table">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Category</th>
                      <th>Date &amp; City</th>
                      <th>Price</th>
                      <th>Availability</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map((evt) => {
                      const avail = getTotalAvailable(evt);
                      const total = getTotalCapacity(evt);
                      const soldPct =
                        total > 0 ? Math.round(((total - avail) / total) * 100) : 0;

                      return (
                        <tr key={evt._id}>
                          <td>
                            <div className="table-event-title">{evt.title}</div>
                            <div className="table-event-sub">{evt.venue}</div>
                          </td>
                          <td>
                            <span className="pill-tag">{evt.category}</span>
                          </td>
                          <td>
                            <div>{formatDate(evt.date)}</div>
                            <div className="table-event-sub">{evt.city}</div>
                          </td>
                          <td>{formatCurrency(getMinPrice(evt))}</td>
                          <td>
                            <div className="avail-cell">
                              <span>
                                {avail} / {total} left
                              </span>
                              <div className="progress-bar">
                                <div
                                  className="progress-fill"
                                  style={{ width: `${soldPct}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="text-right">
                            <div className="table-actions">
                              <Link
                                to={`/events/${evt._id}`}
                                className="icon-btn"
                                title="View event"
                              >
                                <ExternalLink size={16} />
                              </Link>
                              {evt.isCustom && (
                                <button
                                  type="button"
                                  className="icon-btn danger"
                                  title="Delete custom event"
                                  onClick={() => removeEvent(evt._id)}
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
