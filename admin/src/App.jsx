import { useState, useEffect, useCallback } from 'react';
import {
  Shield,
  CalendarDays,
  Plus,
  Pencil,
  Trash2,
  Ticket,
  Users,
  DollarSign,
  LogOut,
  PlusCircle,
  Eye,
  EyeOff,
  ArrowLeft,
  MapPin,
  LayoutDashboard,
  ExternalLink,
  Bell,
  UploadCloud,
} from 'lucide-react';
import CustomSelect from './components/CustomSelect';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const ADMIN_TOKEN_KEY = 'showspot_admin_token_v1';
const ADMIN_USER_KEY = 'showspot_admin_user_v1';
const DEMO_EVENTS_KEY = 'showspot_admin_demo_events_v1';
const CATEGORIES_KEY = 'showspot_admin_categories_v1';
const DEFAULT_CATEGORIES = ['Concert', 'Conference', 'Sports', 'Theatre', 'Workshops'];

const EMPTY_EVENT = {
  eventCode: '',
  name: '',
  venue: '',
  city: 'Bengaluru',
  category: 'Concert',
  dateTime: '2027-05-15T19:00',
  ticketPrice: '49',
  seatsAvailable: '100',
  rating: '4.8',
  reviews: '2.4k+',
  promoCode: 'MERN20',
  promoDiscount: '20',
  image: '',
  showOnHome: true,
  description: '',
};

const DEMO_SEED_EVENTS = [
  {
    _id: 'demo_1',
    eventCode: 'EVT-TECH-2027',
    name: 'MERN Stack & Cloud Native Summit 2027',
    venue: 'Grand Innovation Center, Hall A',
    city: 'Bengaluru',
    category: 'Conference',
    dateTime: '2027-02-18T09:00:00Z',
    ticketPrice: 79,
    seatsAvailable: 120,
    description: 'Full-stack MERN engineering conference.',
  },
  {
    _id: 'demo_2',
    eventCode: 'EVT-MUS-2027',
    name: 'Neon Horizon Electronic Music Festival',
    venue: 'Skyline Amphitheater',
    city: 'Mumbai',
    category: 'Concert',
    dateTime: '2027-03-06T17:30:00Z',
    ticketPrice: 59,
    seatsAvailable: 250,
    description: 'Open-air audiovisual festival.',
  },
];

async function api(path, options = {}, token = '') {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem(ADMIN_TOKEN_KEY) || '');
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const raw = localStorage.getItem(ADMIN_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [email, setEmail] = useState('admin@showspot.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [demoMode, setDemoMode] = useState(() => token.startsWith('demo_'));

  const [tab, setTab] = useState(() => {
    const hash = window.location.hash.replace(/^#\/?/, '');
    if (hash.startsWith('events/')) return 'event-details';
    if (hash.startsWith('users/')) return 'user-details';
    if (
      hash === 'dashboard' ||
      hash === 'bookings' ||
      hash === 'users' ||
      hash === 'events'
    ) {
      return hash;
    }
    return 'dashboard';
  });
  const [selectedEventId, setSelectedEventId] = useState(() => {
    const hash = window.location.hash.replace(/^#\/?/, '');
    return hash.startsWith('events/') ? hash.slice('events/'.length) : '';
  });
  const [selectedUserId, setSelectedUserId] = useState(() => {
    const hash = window.location.hash.replace(/^#\/?/, '');
    return hash.startsWith('users/') ? hash.slice('users/'.length) : '';
  });
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedEventBookings, setSelectedEventBookings] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const navigateTab = useCallback((nextTab, itemId = '') => {
    setTab(nextTab);
    setPage(1);
    setShowForm(false);
    setEditingId(null);
    if (nextTab === 'event-details' && itemId) {
      setSelectedEventId(itemId);
      setSelectedUserId('');
      setSelectedUser(null);
      window.location.hash = `#/events/${itemId}`;
    } else if (nextTab === 'user-details' && itemId) {
      setSelectedUserId(itemId);
      setSelectedEventId('');
      setSelectedEvent(null);
      window.location.hash = `#/users/${itemId}`;
    } else {
      setSelectedEventId('');
      setSelectedEvent(null);
      setSelectedUserId('');
      setSelectedUser(null);
      window.location.hash = `#/${nextTab}`;
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      setShowForm(false);
      setEditingId(null);
      if (hash.startsWith('events/')) {
        setTab('event-details');
        setSelectedEventId(hash.slice('events/'.length));
      } else if (hash.startsWith('users/')) {
        setTab('user-details');
        setSelectedUserId(hash.slice('users/'.length));
      } else if (
        hash === 'dashboard' ||
        hash === 'bookings' ||
        hash === 'users' ||
        hash === 'events'
      ) {
        setTab(hash);
        setSelectedEventId('');
        setSelectedEvent(null);
        setSelectedUserId('');
        setSelectedUser(null);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  const [form, setForm] = useState(EMPTY_EVENT);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [categories, setCategories] = useState(() => {
    try {
      const raw = localStorage.getItem(CATEGORIES_KEY);
      return raw ? JSON.parse(raw) : DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  });
  const [categoryModal, setCategoryModal] = useState(null);
  const [seatsModal, setSeatsModal] = useState(null);
  const [seatsInput, setSeatsInput] = useState('25');

  useEffect(() => {
    if (!statusMsg) return;
    const t = setTimeout(() => setStatusMsg(''), 3500);
    return () => clearTimeout(t);
  }, [statusMsg]);

  useEffect(() => {
    if (!errorMsg) return;
    const t = setTimeout(() => setErrorMsg(''), 4500);
    return () => clearTimeout(t);
  }, [errorMsg]);

  const loadDemoEvents = useCallback(() => {
    try {
      const raw = localStorage.getItem(DEMO_EVENTS_KEY);
      if (raw) return JSON.parse(raw);
      localStorage.setItem(DEMO_EVENTS_KEY, JSON.stringify(DEMO_SEED_EVENTS));
      return DEMO_SEED_EVENTS;
    } catch {
      return DEMO_SEED_EVENTS;
    }
  }, []);

  const loadData = useCallback(async () => {
    if (!token) return;
    if (demoMode || token.startsWith('demo_')) {
      setEvents(loadDemoEvents());
      setBookings([]);
      return;
    }
    try {
      const [evtRes, bkRes, usrRes] = await Promise.all([
        api('/events?all=true', {}, token),
        api('/bookings/all', {}, token),
        api('/auth/users', {}, token).catch(() => ({ users: [] })),
      ]);
      setEvents(evtRes.events || []);
      setBookings(bkRes.bookings || []);
      setUsers(usrRes.users || []);
    } catch (err) {
      if (!err.status) {
        setDemoMode(true);
        setEvents(loadDemoEvents());
      } else {
        setErrorMsg(err.message);
      }
    }
  }, [token, demoMode, loadDemoEvents]);

  useEffect(() => {
    loadData();
    const onFocus = () => loadData();
    const timer = setInterval(loadData, 10000);
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [loadData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (data.user?.role !== 'admin') {
        throw new Error('This account does not have Admin privileges.');
      }
      localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
      localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(data.user));
      setDemoMode(false);
      setToken(data.token);
      setAdminUser(data.user);
    } catch (err) {
      if (!err.status && email.trim() === 'admin@showspot.com' && password === 'admin123') {
        const demoUser = { name: 'ShowSpot Admin', email: 'admin@showspot.com', role: 'admin' };
        const demoToken = `demo_${Date.now()}`;
        localStorage.setItem(ADMIN_TOKEN_KEY, demoToken);
        localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(demoUser));
        setDemoMode(true);
        setToken(demoToken);
        setAdminUser(demoUser);
        setStatusMsg('Signed in using Demo Mode (start backend on :5000 for MongoDB sync).');
        return;
      }
      setLoginError(err.message || 'Login failed.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_USER_KEY);
    setToken('');
    setAdminUser(null);
    setDemoMode(false);
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    const payload = {
      ...form,
      eventCode: form.eventCode.trim().toUpperCase(),
      ticketPrice: Number(form.ticketPrice),
      seatsAvailable: Number(form.seatsAvailable),
      rating: Number(form.rating) || 4.8,
      reviews: form.reviews.trim() || '2.4k+',
      promoCode: form.promoCode.trim().toUpperCase(),
      promoDiscount: Number(form.promoDiscount) || 0,
      dateTime: new Date(form.dateTime).toISOString(),
    };

    if (demoMode) {
      const current = loadDemoEvents();
      const duplicate = current.find(
        (ev) => ev.eventCode === payload.eventCode && ev._id !== editingId
      );
      if (duplicate) {
        setErrorMsg(`Event code "${payload.eventCode}" already exists.`);
        return;
      }
      const next = editingId
        ? current.map((ev) => (ev._id === editingId ? { ...ev, ...payload } : ev))
        : [{ ...payload, _id: `demo_${Date.now()}` }, ...current];
      localStorage.setItem(DEMO_EVENTS_KEY, JSON.stringify(next));
      setEvents(next);
      setStatusMsg(editingId ? 'Event updated (Demo Mode).' : 'Event created (Demo Mode).');
      setForm(EMPTY_EVENT);
      setEditingId(null);
      setShowForm(false);
      return;
    }

    try {
      if (editingId) {
        await api(
          `/events/${editingId}`,
          { method: 'PUT', body: JSON.stringify(payload) },
          token
        );
        setStatusMsg('Event updated successfully.');
      } else {
        await api('/events', { method: 'POST', body: JSON.stringify(payload) }, token);
        setStatusMsg('New event created successfully.');
      }
      setForm(EMPTY_EVENT);
      setEditingId(null);
      setShowForm(false);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const allCategories = Array.from(
    new Set([
      ...categories,
      ...events.map((e) => e.category).filter(Boolean),
    ])
  );

  const handleAddCategory = (name) => {
    const exists = allCategories.find(
      (c) => c.toLowerCase() === name.trim().toLowerCase()
    );
    if (exists) {
      setForm((prev) => ({ ...prev, category: exists }));
      return;
    }
    const next = [...allCategories, name.trim()];
    setCategories(next);
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(next));
    setForm((prev) => ({ ...prev, category: name.trim() }));
    setStatusMsg(`Category "${name.trim()}" added.`);
  };

  const handleRequestDeleteCategory = (catName) => {
    const usedBy = events.filter(
      (ev) => (ev.category || '').toLowerCase() === catName.toLowerCase()
    );
    setCategoryModal({
      category: catName,
      usedBy,
    });
  };

  const confirmDeleteCategory = () => {
    if (!categoryModal || categoryModal.usedBy.length > 0) return;
    const next = allCategories.filter((c) => c !== categoryModal.category);
    const safeNext = next.length > 0 ? next : DEFAULT_CATEGORIES;
    setCategories(safeNext);
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(safeNext));
    if (form.category === categoryModal.category) {
      setForm((prev) => ({ ...prev, category: safeNext[0] }));
    }
    setStatusMsg(`Category "${categoryModal.category}" deleted.`);
    setCategoryModal(null);
  };

  const processImageFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please drop or select a valid image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg('Please choose an image smaller than 2MB.');
      return;
    }
    setErrorMsg('');
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleImageUpload = (e) => {
    processImageFile(e.target.files?.[0]);
  };

  const handleImageDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    processImageFile(e.dataTransfer.files?.[0]);
  };

  const handleEdit = (evt) => {
    const dt = evt.dateTime ? new Date(evt.dateTime).toISOString().slice(0, 16) : '';
    setForm({
      eventCode: evt.eventCode || '',
      name: evt.name || '',
      venue: evt.venue || '',
      city: evt.city || '',
      category: evt.category || 'Concert',
      dateTime: dt,
      ticketPrice: String(evt.ticketPrice ?? 0),
      seatsAvailable: String(evt.seatsAvailable ?? 0),
      rating: String(evt.rating ?? 4.8),
      reviews: evt.reviews || '2.4k+',
      promoCode: evt.promoCode ?? 'MERN20',
      promoDiscount: String(evt.promoDiscount ?? 20),
      image: evt.image || '',
      showOnHome: evt.showOnHome !== false,
      description: evt.description || '',
    });
    setEditingId(evt._id);
    setTab('events');
    window.location.hash = '#/events';
    setShowForm(true);
    setErrorMsg('');
  };

  const handleDelete = async (id) => {
    setErrorMsg('');
    setStatusMsg('');
    if (demoMode) {
      const next = loadDemoEvents().filter((ev) => ev._id !== id);
      localStorage.setItem(DEMO_EVENTS_KEY, JSON.stringify(next));
      setEvents(next);
      setStatusMsg('Event deleted (Demo Mode).');
      return;
    }
    try {
      await api(`/events/${id}`, { method: 'DELETE' }, token);
      setStatusMsg('Event deleted.');
      await loadData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleAddSeats = (evtOrId) => {
    const target =
      typeof evtOrId === 'object'
        ? evtOrId
        : events.find((e) => String(e._id) === String(evtOrId)) || { _id: evtOrId };
    setSeatsInput('25');
    setSeatsModal(target);
  };

  const confirmAddSeats = async (e) => {
    e.preventDefault();
    if (!seatsModal) return;
    const seats = Number(seatsInput);
    if (!Number.isInteger(seats) || seats < 1) {
      setErrorMsg('Please enter a whole number of at least 1.');
      return;
    }
    const id = seatsModal._id;
    setErrorMsg('');
    setStatusMsg('');
    if (demoMode) {
      const next = loadDemoEvents().map((ev) =>
        ev._id === id ? { ...ev, seatsAvailable: ev.seatsAvailable + seats } : ev
      );
      localStorage.setItem(DEMO_EVENTS_KEY, JSON.stringify(next));
      setEvents(next);
      if (selectedEvent && selectedEvent._id === id) {
        setSelectedEvent({
          ...selectedEvent,
          seatsAvailable: selectedEvent.seatsAvailable + seats,
        });
      }
      setStatusMsg(`Added ${seats} seats (Demo Mode).`);
      setSeatsModal(null);
      return;
    }
    try {
      const res = await api(
        `/events/${id}/add-seats`,
        { method: 'POST', body: JSON.stringify({ seats }) },
        token
      );
      if (selectedEvent && selectedEvent._id === id && res.event) {
        setSelectedEvent(res.event);
      }
      setStatusMsg(`Added ${seats} seats.`);
      setSeatsModal(null);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const openEventDetails = useCallback(
    async (evt) => {
      setSelectedEvent(evt);
      navigateTab('event-details', evt._id);
      setErrorMsg('');
      if (demoMode) {
        setSelectedEventBookings([]);
        return;
      }
      try {
        const data = await api(`/events/${evt._id}/bookings`, {}, token);
        setSelectedEvent(data.event || evt);
        setSelectedEventBookings(data.bookings || []);
      } catch {
        setSelectedEventBookings(
          bookings.filter((b) => String(b.event?._id || b.event) === String(evt._id))
        );
      }
    },
    [navigateTab, demoMode, token, bookings]
  );

  // Restore selected event details after page refresh
  useEffect(() => {
    if (tab === 'event-details' && selectedEventId && events.length > 0 && !selectedEvent) {
      const match = events.find((e) => String(e._id) === String(selectedEventId));
      if (match) {
        openEventDetails(match);
      }
    }
  }, [tab, selectedEventId, events, selectedEvent, openEventDetails]);

  // Restore selected user details after page refresh
  useEffect(() => {
    if (tab === 'user-details' && selectedUserId && users.length > 0 && !selectedUser) {
      const match = users.find((u) => String(u._id) === String(selectedUserId));
      if (match) {
        setSelectedUser(match);
      }
    }
  }, [tab, selectedUserId, users, selectedUser]);

  const openUserDetails = useCallback(
    (usr) => {
      setSelectedUser(usr);
      navigateTab('user-details', usr._id);
    },
    [navigateTab]
  );

  if (!token || !adminUser) {
    return (
      <div className="login-shell">
        <div className="login-card">
          <div className="login-badge">
            <Shield size={14} /> ShowSpot Admin Portal
          </div>
          <h1>Admin Sign In</h1>
          <p className="login-sub">
            Manage events, unique event codes, seat inventory, and bookings.
          </p>

          <form onSubmit={handleLogin}>
            <div className="form-group" style={{ marginBottom: 12 }}>
              <label htmlFor="adminEmail">Admin Email</label>
              <input
                id="adminEmail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@showspot.com"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 16 }}>
              <label htmlFor="adminPass">Password</label>
              <div className="password-input-wrap">
                <input
                  id="adminPass"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                />
                <button
                  type="button"
                  className="eye-btn"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {loginError && <p className="error-text">{loginError}</p>}

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Sign In to Admin Panel
            </button>
          </form>

          <div className="demo-creds-card">
            <div>
              <div className="demo-creds-title">Demo Admin Credentials</div>
              <div className="demo-creds-lines">
                Email: <code>admin@showspot.com</code>
                <br />
                Password: <code>admin123</code>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setEmail('admin@showspot.com');
                setPassword('admin123');
              }}
            >
              Fill
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalSeatsLeft = events.reduce((s, e) => s + (e.seatsAvailable || 0), 0);
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const totalRevenue = confirmedBookings.reduce((s, b) => s + (b.totalPrice || 0), 0);

  return (
    <div className="admin-layout">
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
            onClick={() => navigateTab('dashboard')}
          >
            <LayoutDashboard size={16} /> Dashboard
          </button>
          <button
            type="button"
            className={`admin-nav-btn ${tab === 'events' || tab === 'event-details' ? 'active' : ''}`}
            onClick={() => navigateTab('events')}
          >
            <CalendarDays size={16} /> Events &amp; Seats
          </button>
          <button
            type="button"
            className={`admin-nav-btn ${tab === 'bookings' ? 'active' : ''}`}
            onClick={() => navigateTab('bookings')}
          >
            <Ticket size={16} /> All Bookings
          </button>
          <button
            type="button"
            className={`admin-nav-btn ${tab === 'users' || tab === 'user-details' ? 'active' : ''}`}
            onClick={() => navigateTab('users')}
          >
            <Users size={16} /> Registered Users ({users.length})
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
          <button type="button" className="btn btn-secondary" style={{ width: '100%' }} onClick={handleLogout}>
            <LogOut size={15} /> Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-header">
          <div>
            <h1>
              {tab === 'dashboard'
                ? 'Admin Dashboard'
                : tab === 'events'
                ? 'Event Management'
                : tab === 'event-details'
                ? selectedEvent?.name || 'Event Details'
                : tab === 'bookings'
                ? 'Customer Bookings'
                : tab === 'user-details'
                ? selectedUser?.name || 'User Details'
                : 'Registered Users'}
            </h1>
          </div>

          <div className="admin-header-right">
            <button
              type="button"
              className="admin-bell-btn"
              onClick={() => navigateTab('bookings')}
              title="View Bookings"
              aria-label="View Bookings"
            >
              <Bell size={17} />
              {confirmedBookings.length > 0 && (
                <span className="admin-bell-badge">{confirmedBookings.length}</span>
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

        <div className="admin-content">

        {showForm && tab === 'events' && (
          <section className="panel form-panel-compact">
            <div className="dash-panel-head" style={{ marginBottom: 10 }}>
              <h2 style={{ fontSize: '1.1rem' }}>
                {editingId ? 'Update Event' : 'Create New Event'}
              </h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowForm(false)}
              >
                <ArrowLeft size={14} /> Back to Events
              </button>
            </div>
            <form onSubmit={handleSaveEvent}>
              <div className="form-grid-compact">
                <div className="form-group">
                  <label>Unique Event Code</label>
                  <input
                    required
                    value={form.eventCode}
                    onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
                    placeholder="EVT-2027-01"
                  />
                </div>
                <div className="form-group">
                  <label>Event Name</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Summer Rock Festival"
                  />
                </div>
                <div className="form-group">
                  <label>Venue</label>
                  <input
                    required
                    value={form.venue}
                    onChange={(e) => setForm({ ...form, venue: e.target.value })}
                    placeholder="Grand Arena"
                  />
                </div>
                <div className="form-group">
                  <label>City</label>
                  <input
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <CustomSelect
                    value={form.category}
                    onChange={(val) => setForm({ ...form, category: val })}
                    options={allCategories}
                    onAddOption={handleAddCategory}
                    onDeleteOption={handleRequestDeleteCategory}
                    addPlaceholder="Add new category..."
                    ariaLabel="Category"
                  />
                </div>
                <div className="form-group">
                  <label>Date &amp; Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={form.dateTime}
                    onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Ticket Price ($)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.ticketPrice}
                    onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Seats Available</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.seatsAvailable}
                    onChange={(e) => setForm({ ...form, seatsAvailable: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Rating (0 - 5)</label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Reviews Label</label>
                  <input
                    type="text"
                    value={form.reviews}
                    onChange={(e) => setForm({ ...form, reviews: e.target.value })}
                    placeholder="e.g. 2.4k+"
                  />
                </div>
                <div className="form-group">
                  <label>Promo Code</label>
                  <input
                    type="text"
                    value={form.promoCode}
                    onChange={(e) => setForm({ ...form, promoCode: e.target.value })}
                    placeholder="e.g. MERN20"
                  />
                </div>
                <div className="form-group">
                  <label>Promo Discount (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="90"
                    value={form.promoDiscount}
                    onChange={(e) => setForm({ ...form, promoDiscount: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Event Image</label>
                  <div
                    className={`image-dropzone ${isDragging ? 'dragging' : ''}`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleImageDrop}
                  >
                    {form.image ? (
                      <div className="dropzone-preview-row">
                        <img src={form.image} alt="Preview" className="dropzone-thumb" />
                        <div className="dropzone-preview-info">
                          <strong>Image Ready</strong>
                          <span>Drag a new image or click to replace</span>
                        </div>
                        <div className="actions-cell">
                          <label className="btn btn-secondary btn-sm" style={{ margin: 0 }}>
                            Replace
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload}
                              style={{ display: 'none' }}
                            />
                          </label>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => setForm({ ...form, image: '' })}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label className="dropzone-empty">
                        <UploadCloud size={20} className="dropzone-icon" />
                        <span>
                          <strong>Drag &amp; drop</strong> event image here, or{' '}
                          <u>click to upload</u>
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          style={{ display: 'none' }}
                        />
                      </label>
                    )}
                  </div>
                </div>
                <div className="form-group" style={{ justifyContent: 'flex-end' }}>
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      cursor: 'pointer',
                      padding: '7px 10px',
                      borderRadius: 10,
                      border: '1px solid #cbd5e1',
                      background: '#f8f7ff',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={form.showOnHome}
                      onChange={(e) =>
                        setForm({ ...form, showOnHome: e.target.checked })
                      }
                    />
                    <span>Show on Home Page (Featured Events)</span>
                  </label>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 10 }}>
                <label>Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="actions-cell">
                <button type="submit" className="btn btn-primary btn-sm">
                  {editingId ? 'Save Changes' : 'Create Event'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {tab === 'dashboard' ? (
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
                <div><span>Confirmed Bookings</span><strong>{confirmedBookings.length}</strong></div>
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
                    onClick={() => navigateTab('events')}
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
                          title={evt.name}
                          onClick={() => openEventDetails(evt)}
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
                    onClick={() => navigateTab('bookings')}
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
        ) : tab === 'event-details' && selectedEvent ? (
          <>
            <div style={{ marginBottom: 8 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => navigateTab('events')}
              >
                <ArrowLeft size={14} /> Back to All Events
              </button>
            </div>

            <section className="panel" style={{ padding: '10px 14px' }}>
              <div className="event-details-head">
                <div>
                  <span className="login-badge" style={{ marginBottom: 4, padding: '2px 9px', fontSize: '0.7rem' }}>
                    {selectedEvent.eventCode} · {selectedEvent.category}
                  </span>
                  <h2 style={{ fontSize: '1.15rem', marginBottom: 2 }}>{selectedEvent.name}</h2>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>
                    <MapPin size={13} style={{ verticalAlign: 'middle' }} />{' '}
                    {selectedEvent.venue}, {selectedEvent.city} ·{' '}
                    {new Date(selectedEvent.dateTime).toLocaleString()}
                  </p>
                </div>
                <div className="actions-cell">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleAddSeats(selectedEvent)}
                  >
                    <PlusCircle size={14} /> +Seats ({selectedEvent.seatsAvailable} left)
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleEdit(selectedEvent)}
                  >
                    <Pencil size={14} /> Edit Event
                  </button>
                </div>
              </div>
              {selectedEvent.description && (
                <p style={{ margin: '6px 0 0', color: '#475569', fontSize: '0.84rem' }}>
                  {selectedEvent.description}
                </p>
              )}
            </section>

            <section className="panel table-wrap">
              <h3 style={{ marginBottom: 14 }}>
                Users Who Booked This Event ({selectedEventBookings.length})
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
                  {selectedEventBookings.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', color: '#64748b' }}>
                        No bookings for this event yet.
                      </td>
                    </tr>
                  ) : (
                    selectedEventBookings.map((bk) => (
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
        ) : tab === 'events' && !showForm ? (
          (() => {
            const totalPages = Math.max(1, Math.ceil(events.length / pageSize));
            const safePage = Math.min(page, totalPages);
            const pagedEvents = events.slice(
              (safePage - 1) * pageSize,
              safePage * pageSize
            );
            return (
              <>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setEditingId(null);
                      setForm(EMPTY_EVENT);
                      setShowForm((p) => !p);
                    }}
                  >
                    <Plus size={16} /> {showForm ? 'Close Form' : 'Add Event'}
                  </button>
                </div>

                <section className="panel table-panel">
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>Event</th>
                        <th>Category</th>
                        <th>Date &amp; Time</th>
                        <th>Price</th>
                        <th>Seats</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedEvents.map((evt) => (
                        <tr key={evt._id}>
                          <td><code>{evt.eventCode}</code></td>
                          <td>
                            <button
                              type="button"
                              className="event-link-btn"
                              onClick={() => openEventDetails(evt)}
                            >
                              {evt.name}
                            </button>
                            <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                              {evt.venue}, {evt.city}
                            </div>
                          </td>
                          <td>{evt.category}</td>
                          <td>{new Date(evt.dateTime).toLocaleString()}</td>
                          <td>${evt.ticketPrice}</td>
                          <td>{evt.seatsAvailable}</td>
                          <td>
                            <div className="actions-cell">
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleAddSeats(evt)}
                                title="Add seats"
                              >
                                <PlusCircle size={14} /> +Seats
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleEdit(evt)}
                                title="Edit event"
                              >
                                <Pencil size={14} /> Edit
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDelete(evt._id)}
                                title="Delete event"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="pagination-bar">
                  <span>
                    Showing {(safePage - 1) * pageSize + (events.length ? 1 : 0)}–
                    {Math.min(safePage * pageSize, events.length)} of {events.length} events
                  </span>
                  <div className="pagination-controls">
                    <CustomSelect
                      compact
                      value={pageSize}
                      onChange={(val) => {
                        setPageSize(Number(val));
                        setPage(1);
                      }}
                      options={[
                        { value: 5, label: '5 / page' },
                        { value: 8, label: '8 / page' },
                        { value: 12, label: '12 / page' },
                      ]}
                      ariaLabel="Rows per page"
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      Prev
                    </button>
                    <span>
                      Page <strong>{safePage}</strong> of {totalPages}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </section>
              </>
            );
          })()
        ) : tab === 'events' && showForm ? null : tab === 'bookings' ? (
          (() => {
            const totalPages = Math.max(1, Math.ceil(bookings.length / pageSize));
            const safePage = Math.min(page, totalPages);
            const pagedBookings = bookings.slice(
              (safePage - 1) * pageSize,
              safePage * pageSize
            );
            return (
              <section className="panel table-panel">
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>User</th>
                        <th>Event</th>
                        <th>Tickets</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedBookings.map((bk) => (
                        <tr key={bk._id}>
                          <td><code>{bk.bookingCode}</code></td>
                          <td>{bk.user?.name || bk.user?.email}</td>
                          <td>{bk.event?.name || 'Deleted Event'}</td>
                          <td>{bk.tickets}</td>
                          <td>${bk.totalPrice}</td>
                          <td>{bk.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="pagination-bar">
                  <span>
                    Showing {(safePage - 1) * pageSize + (bookings.length ? 1 : 0)}–
                    {Math.min(safePage * pageSize, bookings.length)} of {bookings.length} bookings
                  </span>
                  <div className="pagination-controls">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      Prev
                    </button>
                    <span>
                      Page <strong>{safePage}</strong> of {totalPages}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </section>
            );
          })()
        ) : tab === 'users' ? (
          (() => {
            const totalPages = Math.max(1, Math.ceil(users.length / pageSize));
            const safePage = Math.min(page, totalPages);
            const pagedUsers = users.slice(
              (safePage - 1) * pageSize,
              safePage * pageSize
            );
            return (
              <section className="panel table-panel">
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Wishlist</th>
                        <th>Registered On</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedUsers.length === 0 ? (
                        <tr>
                          <td colSpan={5} style={{ textAlign: 'center', color: '#64748b' }}>
                            No registered users found.
                          </td>
                        </tr>
                      ) : (
                        pagedUsers.map((u) => (
                          <tr
                            key={u._id}
                            className="clickable-row"
                            onClick={() => openUserDetails(u)}
                          >
                            <td>
                              <span className="event-link-btn">{u.name}</span>
                            </td>
                            <td>{u.email}</td>
                            <td>
                              <code style={{ textTransform: 'uppercase' }}>{u.role}</code>
                            </td>
                            <td>{u.wishlist?.length || 0} saved</td>
                            <td>
                              {u.createdAt ? new Date(u.createdAt).toLocaleString() : 'Seeded'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="pagination-bar">
                  <span>
                    Showing {(safePage - 1) * pageSize + (users.length ? 1 : 0)}–
                    {Math.min(safePage * pageSize, users.length)} of {users.length} users
                  </span>
                  <div className="pagination-controls">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      Prev
                    </button>
                    <span>
                      Page <strong>{safePage}</strong> of {totalPages}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </section>
            );
          })()
        ) : (
          (() => {
            const userBookings = bookings.filter(
              (b) => String(b.user?._id || b.user) === String(selectedUser?._id)
            );
            const userConfirmed = userBookings.filter((b) => b.status === 'confirmed');
            const userSpent = userConfirmed.reduce(
              (sum, b) => sum + (b.totalPrice || 0),
              0
            );
            return (
              <>
                <div style={{ marginBottom: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => navigateTab('users')}
                  >
                    <ArrowLeft size={14} /> Back to Registered Users
                  </button>
                </div>

                {selectedUser && (
                  <section className="panel" style={{ padding: '10px 14px' }}>
                    <div className="event-details-head">
                      <div>
                        <span
                          className="login-badge"
                          style={{ marginBottom: 4, padding: '2px 9px', fontSize: '0.7rem' }}
                        >
                          {selectedUser.role.toUpperCase()}
                        </span>
                        <h2 style={{ fontSize: '1.15rem', marginBottom: 2 }}>
                          {selectedUser.name}
                        </h2>
                        <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>
                          {selectedUser.email} · Joined{' '}
                          {selectedUser.createdAt
                            ? new Date(selectedUser.createdAt).toLocaleString()
                            : 'Seeded'}
                        </p>
                      </div>
                      <div className="actions-cell">
                        <span className="dash-pill">
                          {userConfirmed.length} Confirmed Booking(s)
                        </span>
                        <span className="dash-pill">${userSpent} Total Spent</span>
                      </div>
                    </div>
                  </section>
                )}

                <section className="panel table-panel">
                  <h3 style={{ marginBottom: 10, fontSize: '1rem' }}>
                    Bookings by {selectedUser?.name || 'User'} ({userBookings.length})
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
                                    onClick={() => openEventDetails(bk.event)}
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
                              <td>
                                <code style={{ textTransform: 'uppercase' }}>{bk.status}</code>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="panel table-panel" style={{ marginTop: 12 }}>
                  <h3 style={{ marginBottom: 10, fontSize: '1rem' }}>
                    Wishlisted Events ({selectedUser?.wishlist?.length || 0})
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
                        {!selectedUser?.wishlist?.length ? (
                          <tr>
                            <td colSpan={4} style={{ textAlign: 'center', color: '#64748b' }}>
                              No wishlisted events yet.
                            </td>
                          </tr>
                        ) : (
                          selectedUser.wishlist.map((ev) => (
                            <tr key={ev._id}>
                              <td><code>{ev.eventCode}</code></td>
                              <td>
                                <button
                                  type="button"
                                  className="event-link-btn"
                                  onClick={() => openEventDetails(ev)}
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
          })()
        )}
        </div>

        {seatsModal && (
          <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
            <div className="admin-modal-card">
              <h3>Add Seats</h3>
              <p style={{ marginBottom: 12 }}>
                Add seats to <strong>{seatsModal.name || 'this event'}</strong>{' '}
                {seatsModal.seatsAvailable !== undefined &&
                  `(Currently ${seatsModal.seatsAvailable} available)`}
                .
              </p>

              <form onSubmit={confirmAddSeats}>
                <div className="form-group" style={{ marginBottom: 10 }}>
                  <label htmlFor="addSeatsInput">Number of Seats to Add</label>
                  <input
                    id="addSeatsInput"
                    type="number"
                    min="1"
                    required
                    autoFocus
                    value={seatsInput}
                    onChange={(e) => setSeatsInput(e.target.value)}
                  />
                </div>

                <div className="actions-cell" style={{ marginBottom: 14 }}>
                  {[10, 25, 50, 100].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setSeatsInput(String(preset))}
                    >
                      +{preset}
                    </button>
                  ))}
                </div>

                <div className="actions-cell" style={{ justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSeatsModal(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Add Seats
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {categoryModal && (
          <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
            <div className="admin-modal-card">
              <h3>
                {categoryModal.usedBy.length > 0
                  ? 'Category In Use'
                  : 'Delete Category'}
              </h3>
              {categoryModal.usedBy.length > 0 ? (
                <p>
                  Cannot delete <strong>&quot;{categoryModal.category}&quot;</strong> because it
                  is currently used by <strong>{categoryModal.usedBy.length}</strong> event(s):{' '}
                  <strong>
                    {categoryModal.usedBy.map((e) => e.name).join(', ')}
                  </strong>
                  .
                </p>
              ) : (
                <p>
                  Are you sure you want to delete the category{' '}
                  <strong>&quot;{categoryModal.category}&quot;</strong>?
                </p>
              )}

              <div className="actions-cell" style={{ justifyContent: 'flex-end', marginTop: 14 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setCategoryModal(null)}
                >
                  Cancel
                </button>
                {categoryModal.usedBy.length > 0 ? (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setCategoryModal(null)}
                  >
                    OK, Got It
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={confirmDeleteCategory}
                  >
                    Delete Category
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {(statusMsg || errorMsg) && (
        <div
          className={`admin-toast ${errorMsg ? 'admin-toast-error' : 'admin-toast-success'}`}
          role="status"
          aria-live="polite"
        >
          <span>{errorMsg || statusMsg}</span>
          <button
            type="button"
            className="admin-toast-close"
            onClick={() => {
              setStatusMsg('');
              setErrorMsg('');
            }}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
