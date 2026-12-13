export const CATEGORIES = [
  'All',
  'Music',
  'Tech',
  'Workshops',
  'Sports',
  'Arts',
  'Food & Drink',
];

export const INITIAL_EVENTS = [
  {
    _id: 'evt_675a101',
    title: 'MERN Stack & Cloud Native Summit 2027',
    category: 'Tech',
    date: '2027-02-18',
    time: '09:00 AM - 06:00 PM',
    venue: 'Grand Innovation Center, Hall A',
    city: 'Bengaluru',
    organizer: 'DevPulse Collective',
    featured: true,
    gradient: 'linear-gradient(135deg, #312e81 0%, #6366f1 50%, #ec4899 100%)',
    image:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
    tags: ['React 19', 'Node.js', 'MongoDB', 'AI Agents'],
    description:
      'A full-day engineering conference bringing together full-stack architects, MongoDB specialists, and React core contributors. Includes live architecture teardowns, hands-on labs, and networking.',
    highlights: [
      'Keynote: Scaling MongoDB & Express to 1M+ concurrent bookings',
      'Live React 19 performance & streaming workshop',
      'Lunch, specialty coffee bar & official conference swag',
    ],
    tiers: [
      { id: 'early', name: 'Early Bird Pass', price: 49, available: 24, total: 100 },
      { id: 'ga', name: 'General Admission', price: 79, available: 85, total: 200 },
      { id: 'vip', name: 'VIP All-Access', price: 149, available: 12, total: 40 },
    ],
  },
  {
    _id: 'evt_675a102',
    title: 'Neon Horizon Electronic Music Festival',
    category: 'Music',
    date: '2027-03-06',
    time: '05:30 PM - 11:45 PM',
    venue: 'Skyline Amphitheater',
    city: 'Mumbai',
    organizer: 'PulseWave Live',
    featured: true,
    gradient: 'linear-gradient(135deg, #701a75 0%, #db2777 50%, #f97316 100%)',
    image:
      'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
    tags: ['Live DJ', 'Laser Show', 'Outdoor'],
    description:
      'Experience an unforgettable open-air audiovisual festival featuring international electronic artists, synchronized 3D projection mapping, and curated street-food lounges.',
    highlights: [
      '3 dedicated stages with spatial Dolby Atmos sound',
      'Sunset opening set & midnight pyrotechnic finale',
      'VIP elevated deck with express entry lane',
    ],
    tiers: [
      { id: 'ga', name: 'General Arena', price: 59, available: 140, total: 350 },
      { id: 'fanpit', name: 'Front Fan Pit', price: 99, available: 38, total: 100 },
      { id: 'vip', name: 'VIP Sky Lounge', price: 179, available: 9, total: 30 },
    ],
  },
  {
    _id: 'evt_675a103',
    title: 'Artisan Espresso & Pour-Over Masterclass',
    category: 'Food & Drink',
    date: '2027-01-24',
    time: '11:00 AM - 02:30 PM',
    venue: 'Roast & Foundry Studio',
    city: 'Hyderabad',
    organizer: 'Third Wave Guild',
    featured: false,
    gradient: 'linear-gradient(135deg, #451a03 0%, #b45309 55%, #f59e0b 100%)',
    image:
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80',
    tags: ['Coffee', 'Tasting', 'Hands-on'],
    description:
      'Learn grind calibration, water chemistry, V60 pour-over techniques, and latte art from certified Q-graders. Take home a 250g bag of single-origin micro-lot beans.',
    highlights: [
      'Cupping session across 5 single-origin harvests',
      'Small group ratio (max 15 participants per station)',
      'Includes take-home brew guide & artisan pastry pairing',
    ],
    tiers: [
      { id: 'ga', name: 'Workshop Seat', price: 35, available: 11, total: 25 },
      { id: 'vip', name: 'Barista Kit Bundle', price: 65, available: 6, total: 15 },
    ],
  },
  {
    _id: 'evt_675a104',
    title: 'UI/UX Design Systems & Figma Bootcamp',
    category: 'Workshops',
    date: '2027-02-07',
    time: '10:00 AM - 04:00 PM',
    venue: 'CraftSpace Co-Working Hub',
    city: 'Pune',
    organizer: 'PixelGrid Academy',
    featured: false,
    gradient: 'linear-gradient(135deg, #0f172a 0%, #0284c7 55%, #38bdf8 100%)',
    image:
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80',
    tags: ['Design', 'Figma', 'Tokens'],
    description:
      'Build scalable multi-brand design systems using Figma variables, auto-layout, and accessible component tokens ready for React handoff.',
    highlights: [
      'Complete starter UI kit & token library included',
      'Portfolio & component audit with senior product designers',
      'Certificate of completion',
    ],
    tiers: [
      { id: 'student', name: 'Student Pass', price: 29, available: 18, total: 30 },
      { id: 'pro', name: 'Standard Pass', price: 55, available: 32, total: 50 },
    ],
  },
  {
    _id: 'evt_675a105',
    title: 'Championship Midnight Half Marathon',
    category: 'Sports',
    date: '2027-03-20',
    time: '08:00 PM - 11:30 PM',
    venue: 'Marine Promenade & Stadium',
    city: 'Chennai',
    organizer: 'Stride Athletics',
    featured: false,
    gradient: 'linear-gradient(135deg, #064e3b 0%, #059669 55%, #34d399 100%)',
    image:
      'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1200&q=80',
    tags: ['21K', '10K', 'Fitness'],
    description:
      'Run under cool coastal night skies along a traffic-free waterfront route with live pacers, hydration zones, and RFID chip timing.',
    highlights: [
      'Official RFID timing bib & finisher medal',
      'Glow-in-the-dark dry-fit race jersey',
      'Post-race recovery zone & live acoustic band',
    ],
    tiers: [
      { id: '10k', name: '10K Night Run', price: 25, available: 110, total: 250 },
      { id: '21k', name: '21.1K Half Marathon', price: 42, available: 64, total: 200 },
    ],
  },
  {
    _id: 'evt_675a106',
    title: 'Contemporary Cinema & Symphony Night',
    category: 'Arts',
    date: '2027-02-27',
    time: '07:00 PM - 10:00 PM',
    venue: 'Royal Opera & Performing Arts Hall',
    city: 'New Delhi',
    organizer: 'Lumiere Cultural Trust',
    featured: false,
    gradient: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 55%, #a855f7 100%)',
    image:
      'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80',
    tags: ['Orchestra', 'Theatre', 'Gala'],
    description:
      'A 60-piece live philharmonic orchestra performing iconic modern film scores accompanied by curated 4K visual projections.',
    highlights: [
      'Acoustically engineered grand concert hall',
      'Intermission champagne & gallery walk',
      'Reserved tiered seating across Balcony & Dress Circle',
    ],
    tiers: [
      { id: 'balcony', name: 'Balcony Tier', price: 45, available: 50, total: 120 },
      { id: 'orchestra', name: 'Orchestra Front', price: 95, available: 22, total: 80 },
      { id: 'box', name: 'Royal Box (Per Seat)', price: 160, available: 6, total: 16 },
    ],
  },
];

export const INITIAL_BOOKINGS = [
  {
    bookingId: 'BK-94821',
    eventId: 'evt_675a101',
    eventTitle: 'MERN Stack & Cloud Native Summit 2027',
    eventDate: '2027-02-18',
    eventTime: '09:00 AM - 06:00 PM',
    venue: 'Grand Innovation Center, Hall A',
    city: 'Bengaluru',
    tierId: 'ga',
    tierName: 'General Admission',
    quantity: 2,
    unitPrice: 79,
    discount: 0,
    serviceFee: 11.06,
    totalPaid: 169.06,
    attendeeName: 'Aarav Mehta',
    attendeeEmail: 'aarav.mehta@example.com',
    bookedAt: '2026-12-10T10:15:00.000Z',
    status: 'Confirmed',
  },
];
