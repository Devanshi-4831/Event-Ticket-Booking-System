import { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, User, Sun, Moon, LogIn, LogOut, Menu, X } from 'lucide-react';
import { useBooking } from '../../context/BookingContext';

export default function Navbar() {
  const { bookings, theme, toggleTheme, user, openAuthModal, logoutUser } = useBooking();
  const [navSearch, setNavSearch] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const activeCount = bookings.filter((b) => b.status === 'Confirmed').length;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = navSearch.trim();
    setMobileOpen(false);
    navigate(q ? `/events?q=${encodeURIComponent(q)}` : '/events');
  };

  return (
    <header
      className={`navbar ${isHome ? 'navbar-home' : ''} ${
        scrolled ? 'scrolled' : ''
      }`}
    >
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <img
            src="/ShowSpot Logo.png"
            alt="ShowSpot"
            className="brand-logo-img"
          />
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/events"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span>Events</span>
          </NavLink>

          <NavLink
            to="/tickets"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span>My Tickets</span>
            {activeCount > 0 && <span className="nav-count">{activeCount}</span>}
          </NavLink>
        </nav>

        <div className="nav-right">
          <form onSubmit={handleSearchSubmit} className="nav-search-pill">
            <Search size={15} className="nav-search-icon" />
            <input
              type="text"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder="Search events..."
              aria-label="Search events"
            />
          </form>

          <button
            type="button"
            className="nav-icon-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          {user ? (
            <>
              <Link to="/tickets" className="nav-avatar" title={`${user.name} (${user.email})`}>
                <User size={16} />
              </Link>

              <button
                type="button"
                className="nav-icon-btn"
                onClick={logoutUser}
                title="Log out"
                aria-label="Log out"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm nav-login-btn"
              onClick={() => openAuthModal('login', 'Sign in or register to book tickets.')}
            >
              <LogIn size={15} />
              <span className="nav-login-full">Login / Register</span>
              <span className="nav-login-short">Login</span>
            </button>
          )}

          <button
            type="button"
            className="nav-icon-btn nav-mobile-toggle"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          <form onSubmit={handleSearchSubmit} className="mobile-search-pill">
            <Search size={15} className="nav-search-icon" />
            <input
              type="text"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder="Search events..."
              aria-label="Search events"
            />
          </form>
          <div className="mobile-drawer-links">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/events" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Events
            </NavLink>
            <NavLink to="/tickets" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              My Tickets {activeCount > 0 ? `(${activeCount})` : ''}
            </NavLink>
          </div>
        </div>
      )}
    </header>
  );
}
