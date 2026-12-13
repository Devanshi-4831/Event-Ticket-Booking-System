import { Shield, LayoutDashboard, CalendarDays, Ticket, Users, ExternalLink, LogOut } from 'lucide-react';

export default function Sidebar({ tab, usersCount, onNavigate, onLogout }) {
  return (
    <aside className="admin-sidebar">
      <div className="admin-brand">
        <div className="admin-brand-icon">
          <Shield size={18} />
        </div>
        <span>ShowSpot Admin</span>
      </div>

      <nav className="admin-nav">
        <button
          type="button"
          className={`admin-nav-btn ${tab === 'dashboard' ? 'active' : ''}`}
          onClick={() => onNavigate('dashboard')}
        >
          <LayoutDashboard size={16} /> Dashboard
        </button>
        <button
          type="button"
          className={`admin-nav-btn ${
            tab === 'events' || tab === 'event-details' ? 'active' : ''
          }`}
          onClick={() => onNavigate('events')}
        >
          <CalendarDays size={16} /> Events &amp; Seats
        </button>
        <button
          type="button"
          className={`admin-nav-btn ${tab === 'bookings' ? 'active' : ''}`}
          onClick={() => onNavigate('bookings')}
        >
          <Ticket size={16} /> All Bookings
        </button>
        <button
          type="button"
          className={`admin-nav-btn ${
            tab === 'users' || tab === 'user-details' ? 'active' : ''
          }`}
          onClick={() => onNavigate('users')}
        >
          <Users size={16} /> Registered Users ({usersCount})
        </button>
      </nav>

      <div className="admin-sidebar-footer">
        <a
          href={import.meta.env.VITE_FRONTEND_URL || 'http://localhost:5173/'}
          target="_blank"
          rel="noreferrer"
          className="btn btn-view-site"
          style={{ width: '100%', marginBottom: 8, textDecoration: 'none' }}
        >
          <ExternalLink size={15} /> View Website
        </a>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ width: '100%' }}
          onClick={onLogout}
        >
          <LogOut size={15} /> Logout
        </button>
      </div>
    </aside>
  );
}
