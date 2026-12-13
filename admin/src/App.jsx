import { useState, useEffect, useCallback } from 'react';
import { apiRequest } from './services/api';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Login from './features/auth/Login';
import Dashboard from './features/dashboard/Dashboard';
import EventForm from './features/events/EventForm';
import EventList from './features/events/EventList';
import EventDetails from './features/events/EventDetails';
import BookingList from './features/bookings/BookingList';
import UserList from './features/users/UserList';
import UserDetails from './features/users/UserDetails';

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
    if (['dashboard', 'bookings', 'users', 'events'].includes(hash)) return hash;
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
      } else if (['dashboard', 'bookings', 'users', 'events'].includes(hash)) {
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
        apiRequest('/events?all=true', {}, token),
        apiRequest('/bookings/all', {}, token),
        apiRequest('/auth/users', {}, token).catch(() => ({ users: [] })),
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
      const data = await apiRequest('/auth/login', {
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
        setStatusMsg('Signed in using Demo Mode.');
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

  const allCategories = Array.from(
    new Set([...categories, ...events.map((e) => e.category).filter(Boolean)])
  );

  const handleAddCategory = (name) => {
    const exists = allCategories.find((c) => c.toLowerCase() === name.trim().toLowerCase());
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
    setCategoryModal({ category: catName, usedBy });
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
      if (current.find((ev) => ev.eventCode === payload.eventCode && ev._id !== editingId)) {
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
        await apiRequest(
          `/events/${editingId}`,
          { method: 'PUT', body: JSON.stringify(payload) },
          token
        );
        setStatusMsg('Event updated successfully.');
      } else {
        await apiRequest('/events', { method: 'POST', body: JSON.stringify(payload) }, token);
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
      await apiRequest(`/events/${id}`, { method: 'DELETE' }, token);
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
      const res = await apiRequest(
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
        const data = await apiRequest(`/events/${evt._id}/bookings`, {}, token);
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

  useEffect(() => {
    if (tab === 'event-details' && selectedEventId && events.length > 0 && !selectedEvent) {
      const match = events.find((e) => String(e._id) === String(selectedEventId));
      if (match) openEventDetails(match);
    }
  }, [tab, selectedEventId, events, selectedEvent, openEventDetails]);

  useEffect(() => {
    if (tab === 'user-details' && selectedUserId && users.length > 0 && !selectedUser) {
      const match = users.find((u) => String(u._id) === String(selectedUserId));
      if (match) setSelectedUser(match);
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
      <Login
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        showPassword={showPassword}
        setShowPassword={setShowPassword}
        loginError={loginError}
        onSubmit={handleLogin}
      />
    );
  }

  const totalSeatsLeft = events.reduce((s, e) => s + (e.seatsAvailable || 0), 0);
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const totalRevenue = confirmedBookings.reduce((s, b) => s + (b.totalPrice || 0), 0);

  const headerTitle =
    tab === 'dashboard'
      ? 'Admin Dashboard'
      : tab === 'events'
      ? 'Event Management'
      : tab === 'event-details'
      ? selectedEvent?.name || 'Event Details'
      : tab === 'bookings'
      ? 'Customer Bookings'
      : tab === 'user-details'
      ? selectedUser?.name || 'User Details'
      : 'Registered Users';

  return (
    <div className="admin-layout">
      <Sidebar
        tab={tab}
        usersCount={users.length}
        onNavigate={(next) => navigateTab(next)}
        onLogout={handleLogout}
      />

      <main className="admin-main">
        <Header
          title={headerTitle}
          adminUser={adminUser}
          confirmedCount={confirmedBookings.length}
          onOpenBookings={() => navigateTab('bookings')}
        />

        <div className="admin-content">
          {showForm && tab === 'events' ? (
            <EventForm
              editingId={editingId}
              form={form}
              setForm={setForm}
              allCategories={allCategories}
              onAddCategory={handleAddCategory}
              onDeleteCategory={handleRequestDeleteCategory}
              isDragging={isDragging}
              setIsDragging={setIsDragging}
              onImageUpload={(e) => processImageFile(e.target.files?.[0])}
              onImageDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                processImageFile(e.dataTransfer.files?.[0]);
              }}
              onSubmit={handleSaveEvent}
              onCancel={() => setShowForm(false)}
            />
          ) : tab === 'dashboard' ? (
            <Dashboard
              events={events}
              bookings={bookings}
              totalSeatsLeft={totalSeatsLeft}
              confirmedCount={confirmedBookings.length}
              totalRevenue={totalRevenue}
              onNavigate={(next) => navigateTab(next)}
              onOpenEvent={openEventDetails}
            />
          ) : tab === 'event-details' && selectedEvent ? (
            <EventDetails
              event={selectedEvent}
              bookings={selectedEventBookings}
              onBack={() => navigateTab('events')}
              onAddSeats={handleAddSeats}
              onEdit={handleEdit}
            />
          ) : tab === 'events' ? (
            <EventList
              events={events}
              page={page}
              setPage={setPage}
              pageSize={pageSize}
              setPageSize={setPageSize}
              onAddNew={() => {
                setEditingId(null);
                setForm(EMPTY_EVENT);
                setShowForm(true);
              }}
              onOpenDetails={openEventDetails}
              onAddSeats={handleAddSeats}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ) : tab === 'bookings' ? (
            <BookingList
              bookings={bookings}
              page={page}
              setPage={setPage}
              pageSize={pageSize}
            />
          ) : tab === 'users' ? (
            <UserList
              users={users}
              page={page}
              setPage={setPage}
              pageSize={pageSize}
              onSelectUser={openUserDetails}
            />
          ) : (
            <UserDetails
              user={selectedUser}
              bookings={bookings}
              onBack={() => navigateTab('users')}
              onOpenEvent={openEventDetails}
            />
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
                {categoryModal.usedBy.length > 0 ? 'Category In Use' : 'Delete Category'}
              </h3>
              {categoryModal.usedBy.length > 0 ? (
                <p>
                  Cannot delete <strong>&quot;{categoryModal.category}&quot;</strong> because it
                  is currently used by <strong>{categoryModal.usedBy.length}</strong> event(s):{' '}
                  <strong>{categoryModal.usedBy.map((e) => e.name).join(', ')}</strong>.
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
