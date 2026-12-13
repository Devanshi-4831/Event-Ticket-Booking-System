import { Bell } from 'lucide-react';

export default function Header({ title, adminUser, confirmedCount, onOpenBookings }) {
  return (
    <div className="admin-header">
      <div>
        <h1>{title}</h1>
      </div>

      <div className="admin-header-right">
        <button
          type="button"
          className="admin-bell-btn"
          onClick={onOpenBookings}
          title="View Bookings"
          aria-label="View Bookings"
        >
          <Bell size={17} />
          {confirmedCount > 0 && (
            <span className="admin-bell-badge">{confirmedCount}</span>
          )}
        </button>

        <div className="admin-profile-pill">
          <div className="admin-profile-avatar">
            {(adminUser.name || 'S').charAt(0).toUpperCase()}
          </div>
          <div className="admin-profile-text">
            <strong>{adminUser.name || 'ShowSpot Admin'}</strong>
            <span>{adminUser.email}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
