import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Ticket,
  ShieldCheck,
  Zap,
  Headphones,
} from 'lucide-react';
import { useBooking } from '../../../context/BookingContext';
import EventCard from '../components/EventCard';
import hero2Img from '../../../assets/hero2.png';
import hero3Img from '../../../assets/hero3.png';

const HERO_SLIDES = [
  {
    id: 'concert',
    image: '/herobg 1.png',
    cropClass: 'hero-img-full',
    eyebrow: 'Welcome to ShowSpot',
    title: 'Live Concert\nMusic Festival 2026',
    subtitle: 'Feel the Music, Live the Moment!',
    cta: 'Book Now',
  },
  {
    id: 'singer',
    image: hero2Img,
    cropClass: 'hero-img-full',
    eyebrow: 'Conferences, Sports & Galas',
    title: 'Discover & Book\nAmazing Events',
    subtitle: 'From concerts to conferences, find the best events and create unforgettable memories.',
    cta: 'Explore Events',
  },
  {
    id: 'stage',
    image: hero3Img,
    cropClass: 'hero-img-full',
    eyebrow: 'VIP & Backstage Experiences',
    title: 'Front-Row Passes.\nInstant Digital Tickets.',
    subtitle: 'Reserve General, Fan Pit, and VIP Lounge seats in seconds.',
    cta: 'Explore Events',
  },
];

const FEATURE_ITEMS = [
  {
    icon: Ticket,
    title: 'Easy Booking',
    desc: 'Book tickets in seconds',
    tone: 'violet',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Payments',
    desc: '100% secure & trusted',
    tone: 'blue',
  },
  {
    icon: Zap,
    title: 'Instant Access',
    desc: 'Get tickets instantly',
    tone: 'rose',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    desc: "We're here to help",
    tone: 'cyan',
  },
];

export default function HomePage() {
  const { events, showToast } = useBooking();
  const [activeHeroIdx, setActiveHeroIdx] = useState(0);
  const [email, setEmail] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[activeHeroIdx];
  const featuredEvents = events.filter((e) => e.showOnHome !== false).slice(0, 4);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast(`Subscribed ${email.trim()} to ShowSpot alerts!`);
    setEmail('');
  };

  return (
    <div className="page">
      <section className="hero-stage">
        {HERO_SLIDES.map((slide, idx) => (
          <div
            key={slide.id}
            className={`hero-stage-bg ${idx === activeHeroIdx ? 'active' : ''}`}
          >
            <img
              src={slide.image}
              alt=""
              aria-hidden="true"
              className={`hero-stage-img ${slide.cropClass}`}
            />
          </div>
        ))}
        <div className="hero-stage-overlay" />

        <div className="container hero-stage-content">
          <div key={activeHeroIdx} className="hero-stage-copy">
            <span className="hero-stage-eyebrow">{currentSlide.eyebrow}</span>
            <h1 className="hero-stage-title">
              {currentSlide.title.split('\n').map((line, i) => (
                <span key={i} className={i === 1 ? 'hero-title-accent' : ''}>
                  {line}
                  {i === 0 && <br />}
                </span>
              ))}
            </h1>
            <p className="hero-stage-subtitle">{currentSlide.subtitle}</p>
            <div className="hero-cta-row">
              <Link to="/events" className="btn btn-violet-pill">
                <span>{currentSlide.cta}</span>
                <ArrowRight size={17} />
              </Link>
              <Link to="/tickets" className="btn btn-glass-pill">
                <Ticket size={14} />
                <span>My Tickets</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="hero-bg-dots" aria-label="Hero background switcher">
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              className={`hero-dot ${idx === activeHeroIdx ? 'active' : ''}`}
              onClick={() => setActiveHeroIdx(idx)}
              aria-label={`Show slide ${idx + 1}: ${slide.eyebrow}`}
            />
          ))}
        </div>
      </section>

      <section className="container features-strip">
        {FEATURE_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="feature-box">
              <div className={`feature-icon-box tone-${item.tone}`}>
                <Icon size={20} />
              </div>
              <div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            </div>
          );
        })}
      </section>

      <section className="container upcoming-section">
        <div className="upcoming-header">
          <h2 className="upcoming-title">Featured Events</h2>
          <Link to="/events" className="view-all-link">
            View All <ArrowRight size={16} />
          </Link>
        </div>

        <div className="events-grid-4">
          {featuredEvents.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      </section>

      <section id="newsletter" className="container newsletter-wrap">
        <div className="newsletter-banner">
          <div className="newsletter-left">
            <div className="newsletter-plane" aria-hidden="true">
              <svg width="52" height="52" viewBox="0 0 64 64" fill="none">
                <path
                  d="M14 48L6 56M22 52L16 58"
                  stroke="#fb923c"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <path
                  d="M54 12L10 29L27 36L54 12Z"
                  fill="#ffffff"
                />
                <path
                  d="M54 12L27 36L35 52L54 12Z"
                  fill="#e2e8f0"
                />
                <path
                  d="M27 36L35 52L39 40L27 36Z"
                  fill="#fb923c"
                />
              </svg>
            </div>
            <div>
              <h2>Never Miss an Event!</h2>
              <p>Subscribe to get the latest events and exclusive offers.</p>
            </div>
          </div>

          <form onSubmit={handleSubscribe} className="newsletter-form">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              aria-label="Email address"
            />
            <button type="submit" className="btn btn-subscribe">
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
