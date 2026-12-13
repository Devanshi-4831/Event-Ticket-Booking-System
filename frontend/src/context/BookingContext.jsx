import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { eventService } from '../services/eventService';
import { apiRequest } from '../services/api';

const BookingContext = createContext(null);
const THEME_KEY = 'showspot_theme_v1';
const TOKEN_KEY = 'showspot_token_v1';
const USER_KEY = 'showspot_user_v1';
const LOCAL_USERS_KEY = 'showspot_local_users_v1';

function normalizeBackendEvent(evt) {
  const dateObj = new Date(evt.dateTime || evt.date);
  const dateStr = Number.isNaN(dateObj.getTime())
    ? '2027-02-18'
    : dateObj.toISOString().slice(0, 10);
  const timeStr = Number.isNaN(dateObj.getTime())
    ? evt.time || '06:00 PM'
    : dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return {
    ...evt,
    title: evt.name || evt.title,
    date: dateStr,
    time: evt.time || timeStr,
    dateTime: evt.dateTime || `${dateStr}T18:00:00Z`,
    gradient: evt.gradient || 'linear-gradient(135deg, #312e81 0%, #6366f1 50%, #ec4899 100%)',
    tiers: evt.tiers || [
      {
        id: 'ga',
        name: 'Standard Ticket',
        price: Number(evt.ticketPrice ?? 49),
        available: Number(evt.seatsAvailable ?? 0),
        total: Number(evt.totalSeats || evt.seatsAvailable || 100),
      },
    ],
  };
}

function normalizeBackendBooking(bk) {
  const evt = bk.event || {};
  const dateObj = evt.dateTime ? new Date(evt.dateTime) : null;
  const dateStr =
    dateObj && !Number.isNaN(dateObj.getTime())
      ? dateObj.toISOString().slice(0, 10)
      : bk.eventDate || '2027-02-18';
  const timeStr =
    dateObj && !Number.isNaN(dateObj.getTime())
      ? dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      : bk.eventTime || '06:00 PM';

  return {
    _id: bk._id,
    bookingId: bk.bookingCode || bk.bookingId || bk._id,
    eventId: evt._id || bk.eventId,
    eventTitle: evt.name || bk.eventTitle || 'Event Pass',
    eventDate: dateStr,
    eventTime: timeStr,
    eventDateTime: evt.dateTime || bk.eventDateTime,
    venue: evt.venue || bk.venue || 'Main Arena',
    city: evt.city || bk.city || '',
    tierName: bk.tierName || 'Standard Ticket',
    quantity: bk.tickets ?? bk.quantity ?? 1,
    totalPaid: bk.totalPrice ?? bk.totalPaid ?? 0,
    bookedAt: bk.bookedAt,
    status: bk.status === 'cancelled' || bk.status === 'Cancelled' ? 'Cancelled' : 'Confirmed',
  };
}

export function BookingProvider({ children }) {
  const [events, setEvents] = useState(() => eventService.getEvents());
  const [bookings, setBookings] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [toast, setToast] = useState(null);
  const [backendOnline, setBackendOnline] = useState(false);

  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });

  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [authModal, setAuthModal] = useState({ open: false, mode: 'register', reason: '' });

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) || 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((current) => (current ? null : current));
    }, 3500);
  }, []);

  const openAuthModal = useCallback((mode = 'register', reason = '') => {
    setAuthModal({ open: true, mode, reason });
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModal((prev) => ({ ...prev, open: false }));
  }, []);

  // Load events from backend API if running
  const refreshEvents = useCallback(async () => {
    try {
      const data = await apiRequest('/events');
      if (Array.isArray(data.events)) {
        setBackendOnline(true);
        setEvents(data.events.map(normalizeBackendEvent));
        // If user had an offline local_ session before backend started, clear it so they sign in against MongoDB
        if (token && token.startsWith('local_')) {
          setToken('');
          setUser(null);
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
        }
      }
    } catch {
      setBackendOnline(false);
    }
  }, [token]);

  useEffect(() => {
    refreshEvents();
    const onFocus = () => {
      refreshEvents();
    };
    const timer = setInterval(refreshEvents, 10000);
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [refreshEvents]);

  // Load user's bookings when logged in
  const refreshBookings = useCallback(async () => {
    if (!user || !token) {
      setBookings([]);
      return;
    }
    if (backendOnline) {
      try {
        const data = await apiRequest('/bookings/me', {}, token);
        setBookings((data.bookings || []).map(normalizeBackendBooking));
        return;
      } catch {
        // Fallback to local bookings if backend offline
      }
    }
    const local = eventService
      .getBookings()
      .filter((b) => !b.attendeeEmail || b.attendeeEmail === user.email);
    setBookings(local);
  }, [user, token, backendOnline]);

  const refreshWishlist = useCallback(async () => {
    if (!user || !token) {
      setSavedIds([]);
      return;
    }
    if (backendOnline) {
      try {
        const data = await apiRequest('/auth/wishlist', {}, token);
        setSavedIds(data.wishlist || []);
        return;
      } catch {
        // Fallback below
      }
    }
    setSavedIds(eventService.getSavedIds());
  }, [user, token, backendOnline]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  useEffect(() => {
    refreshBookings();
    const onFocus = () => {
      refreshBookings();
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refreshBookings]);

  const saveSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    try {
      localStorage.setItem(TOKEN_KEY, nextToken);
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const registerUser = useCallback(
    async ({ name, email, password }) => {
      try {
        const data = await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password }),
        });
        setBackendOnline(true);
        showToast('Account registered! Please log in to continue.');
        return data.user;
      } catch (err) {
        if (err.status) throw err;
        // Offline local fallback
        const users = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
        if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
          throw new Error('An account with this email already exists.');
        }
        const localUser = {
          _id: `usr_${Date.now()}`,
          name: name.trim(),
          email: email.toLowerCase().trim(),
          role: 'user',
        };
        localStorage.setItem(
          LOCAL_USERS_KEY,
          JSON.stringify([...users, { ...localUser, password }])
        );
        showToast('Account registered! Please log in to continue.');
        return localUser;
      }
    },
    [showToast]
  );

  const requestPasswordOtp = useCallback(
    async ({ email }) => {
      const data = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setBackendOnline(true);
      showToast(data.message || `OTP sent to ${email}`);
      return data;
    },
    [showToast]
  );

  const resetPasswordWithOtp = useCallback(
    async ({ email, otp, newPassword }) => {
      const data = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email, otp, newPassword }),
      });
      setBackendOnline(true);
      showToast(data.message || 'Password updated! Please log in.');
      return data;
    },
    [showToast]
  );

  const loginUser = useCallback(
    async ({ email, password }) => {
      try {
        const data = await apiRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        setBackendOnline(true);
        saveSession(data.token, data.user);
        showToast(`Welcome back, ${data.user.name}!`);
        return data.user;
      } catch (err) {
        if (err.status) throw err;
        // Offline local fallback
        const users = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
        const found = users.find(
          (u) =>
            u.email.toLowerCase() === email.toLowerCase().trim() &&
            u.password === password
        );
        if (!found) {
          throw new Error('Invalid email or password.');
        }
        const safeUser = {
          _id: found._id,
          name: found.name,
          email: found.email,
          role: found.role || 'user',
        };
        saveSession(`local_${Date.now()}`, safeUser);
        showToast(`Welcome back, ${safeUser.name}!`);
        return safeUser;
      }
    },
    [saveSession, showToast]
  );

  const logoutUser = useCallback(() => {
    setToken('');
    setUser(null);
    setBookings([]);
    setSavedIds([]);
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {
      // Ignore
    }
    showToast('Logged out successfully.', 'info');
  }, [showToast]);

  const bookTickets = useCallback(
    async (payload) => {
      if (!user || !token) {
        openAuthModal('register', 'Please register or log in to purchase tickets.');
        return null;
      }

      if (backendOnline) {
        const data = await apiRequest(
          `/events/${payload.eventId}/book`,
          {
            method: 'POST',
            body: JSON.stringify({
              tickets: payload.quantity,
              promoCode: payload.promoCode || '',
            }),
          },
          token
        );
        const normalized = normalizeBackendBooking(data.booking);
        await refreshEvents();
        await refreshBookings();
        showToast(`Confirmed ${normalized.quantity} ticket(s) (${normalized.bookingId})`);
        return normalized;
      }

      const { booking, updatedEvents } = eventService.createBooking({
        ...payload,
        attendeeName: payload.attendeeName || user.name,
        attendeeEmail: payload.attendeeEmail || user.email,
      });
      setEvents(updatedEvents);
      refreshBookings();
      showToast(`Confirmed ${booking.quantity}x ${booking.tierName} (${booking.bookingId})`);
      return booking;
    },
    [user, token, backendOnline, openAuthModal, refreshEvents, refreshBookings, showToast]
  );

  const cancelBooking = useCallback(
    async (bookingId) => {
      if (backendOnline && token) {
        await apiRequest(
          `/bookings/${bookingId}/cancel`,
          { method: 'POST' },
          token
        );
        await refreshEvents();
        await refreshBookings();
        showToast('Booking cancelled and seats restored.', 'info');
        return;
      }

      const { updatedEvents } = eventService.cancelBooking(bookingId);
      setEvents(updatedEvents);
      refreshBookings();
      showToast(`Booking ${bookingId} cancelled`, 'info');
    },
    [backendOnline, token, refreshEvents, refreshBookings, showToast]
  );

  const addEvent = useCallback(
    (payload) => {
      const created = eventService.createEvent(payload);
      setEvents(eventService.getEvents());
      showToast(`Published "${created.title}"`);
      return created;
    },
    [showToast]
  );

  const removeEvent = useCallback(
    (eventId) => {
      const updated = eventService.deleteEvent(eventId);
      setEvents(updated);
      showToast('Event removed from catalog', 'info');
    },
    [showToast]
  );

  const toggleSaved = useCallback(
    async (eventId) => {
      if (!user || !token) {
        openAuthModal('login', 'Please log in or register to wishlist events.');
        return;
      }

      if (backendOnline) {
        try {
          const data = await apiRequest(
            `/auth/wishlist/${eventId}`,
            { method: 'POST' },
            token
          );
          setSavedIds(data.wishlist || []);
          showToast(
            data.added ? 'Added to your wishlist!' : 'Removed from wishlist.',
            data.added ? 'success' : 'info'
          );
          return;
        } catch (err) {
          showToast(err.message || 'Could not update wishlist.', 'info');
          return;
        }
      }

      const updated = eventService.toggleSaved(eventId);
      setSavedIds(updated);
      const isAdded = updated.includes(eventId);
      showToast(
        isAdded ? 'Added to your wishlist!' : 'Removed from wishlist.',
        isAdded ? 'success' : 'info'
      );
    },
    [user, token, backendOnline, openAuthModal, showToast]
  );

  return (
    <BookingContext.Provider
      value={{
        events,
        bookings,
        savedIds,
        toast,
        theme,
        user,
        token,
        authModal,
        backendOnline,
        toggleTheme,
        showToast,
        openAuthModal,
        closeAuthModal,
        registerUser,
        loginUser,
        requestPasswordOtp,
        resetPasswordWithOtp,
        logoutUser,
        bookTickets,
        cancelBooking,
        addEvent,
        removeEvent,
        toggleSaved,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return ctx;
}
