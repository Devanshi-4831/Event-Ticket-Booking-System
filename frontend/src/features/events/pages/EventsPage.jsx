import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  Calendar,
  SlidersHorizontal,
  Music,
  Cpu,
  Utensils,
  Palette,
  Trophy,
  Briefcase,
  LayoutGrid,
  CalendarDays,
} from 'lucide-react';
import { CATEGORIES } from '../../../data/mockEvents';
import { useBooking } from '../../../context/BookingContext';
import EventCard from '../components/EventCard';
import CustomSelect from '../../../components/ui/CustomSelect';
import { getMinPrice } from '../../../utils/formatters';

const CATEGORY_ICONS = {
  All: LayoutGrid,
  Music: Music,
  Tech: Cpu,
  'Food & Drink': Utensils,
  Arts: Palette,
  Sports: Trophy,
  Workshops: Briefcase,
};

export default function EventsPage() {
  const { events } = useBooking();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get('q') || '');
  const [category, setCategory] = useState('All');
  const [selectedCity, setSelectedCity] = useState('All');
  const [maxPrice, setMaxPrice] = useState(200);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('date');

  const cities = useMemo(
    () => ['All', ...Array.from(new Set(events.map((e) => e.city)))],
    [events]
  );

  const dynamicCategories = useMemo(
    () =>
      Array.from(
        new Set([...CATEGORIES, ...events.map((e) => e.category).filter(Boolean)])
      ),
    [events]
  );

  const categoryCounts = useMemo(() => {
    const counts = { All: events.length };
    events.forEach((e) => {
      counts[e.category] = (counts[e.category] || 0) + 1;
    });
    return counts;
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events
      .filter((evt) => {
        if (category !== 'All' && evt.category !== category) return false;
        if (selectedCity !== 'All' && evt.city !== selectedCity) return false;
        if (getMinPrice(evt) > maxPrice) return false;
        if (startDate && evt.date < startDate) return false;
        if (endDate && evt.date > endDate) return false;
        if (!q) return true;
        return (
          evt.title.toLowerCase().includes(q) ||
          evt.city.toLowerCase().includes(q) ||
          evt.venue.toLowerCase().includes(q) ||
          evt.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return getMinPrice(a) - getMinPrice(b);
        if (sortBy === 'price-desc') return getMinPrice(b) - getMinPrice(a);
        return new Date(a.date) - new Date(b.date);
      });
  }, [events, search, category, selectedCity, maxPrice, startDate, endDate, sortBy]);

  return (
    <div className="page">
      <section className="events-page-banner">
        <div className="container events-banner-inner">
          <div>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span>&gt;</span>
              <strong>Events</strong>
            </nav>
            <h1>All Events</h1>
            <p>Explore a wide range of events happening near you</p>
          </div>

          <div className="banner-graphic" aria-hidden="true">
            <CalendarDays size={64} strokeWidth={1.5} />
          </div>
        </div>

        <div className="container events-filter-bar">
          <div className="filter-input-box">
            <Search size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for events..."
              aria-label="Search for events"
            />
          </div>

          <CustomSelect
            value={selectedCity}
            onChange={setSelectedCity}
            icon={MapPin}
            options={cities.map((city) => ({
              value: city,
              label: city === 'All' ? 'Location: All Cities' : city,
            }))}
            ariaLabel="Filter by location"
          />

          <CustomSelect
            value={sortBy}
            onChange={setSortBy}
            icon={Calendar}
            options={[
              { value: 'date', label: 'Date: Upcoming' },
              { value: 'price-asc', label: 'Price: Low to High' },
              { value: 'price-desc', label: 'Price: High to Low' },
            ]}
            ariaLabel="Sort events"
          />

          <button
            type="button"
            className="btn btn-primary filter-reset-btn"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setSelectedCity('All');
              setMaxPrice(200);
              setStartDate('');
              setEndDate('');
            }}
          >
            <SlidersHorizontal size={15} /> Reset
          </button>
        </div>
      </section>

      <section className="container events-catalog-layout">
        <aside className="events-sidebar">
          <div className="sidebar-panel">
            <h3>Categories</h3>
            <ul className="sidebar-category-list">
              {dynamicCategories.map((cat) => {
                const Icon = CATEGORY_ICONS[cat] || LayoutGrid;
                const count = categoryCounts[cat] || 0;
                return (
                  <li key={cat}>
                    <button
                      type="button"
                      className={`sidebar-cat-btn ${category === cat ? 'active' : ''}`}
                      onClick={() => setCategory(cat)}
                    >
                      <span className="cat-label">
                        <Icon size={15} />
                        <span>{cat === 'All' ? 'All Events' : cat}</span>
                      </span>
                      <span className="cat-count">{count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="sidebar-divider" />

            <h3>Price Range</h3>
            <input
              type="range"
              min="25"
              max="200"
              step="5"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="price-range-slider"
              aria-label="Maximum ticket price"
            />
            <div className="price-range-labels">
              <span>$0</span>
              <strong>Up to ${maxPrice}</strong>
            </div>

            <div className="sidebar-divider" />

            <h3>Date Range</h3>
            <div className="sidebar-date-group">
              <label htmlFor="filterStartDate">From</label>
              <input
                id="filterStartDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <label htmlFor="filterEndDate">To</label>
              <input
                id="filterEndDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </aside>

        <div className="events-main-col">
          <div className="events-main-topbar">
            <span className="results-count">
              Showing <strong>{filteredEvents.length}</strong> events
            </span>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="empty-state">
              <h3>No matching events found</h3>
              <p>Try widening your price range or clearing filters.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setSearch('');
                  setCategory('All');
                  setSelectedCity('All');
                  setMaxPrice(200);
                }}
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="events-grid">
              {filteredEvents.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
