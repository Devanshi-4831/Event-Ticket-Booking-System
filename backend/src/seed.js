import 'dotenv/config';
import mongoose from 'mongoose';
import User from './modules/users/user.model.js';
import Event from './modules/events/event.model.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/showspot';

const SEED_EVENTS = [
  {
    eventCode: 'EVT-TECH-2027',
    name: 'MERN Stack & Cloud Native Summit 2027',
    venue: 'Grand Innovation Center, Hall A',
    city: 'Bengaluru',
    category: 'Conference',
    dateTime: new Date('2027-02-18T09:00:00Z'),
    ticketPrice: 79,
    seatsAvailable: 120,
    totalSeats: 120,
    organizer: 'DevPulse Collective',
    image:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
    description:
      'A full-day engineering conference bringing together full-stack architects, MongoDB specialists, and React core contributors.',
  },
  {
    eventCode: 'EVT-MUS-2027',
    name: 'Neon Horizon Electronic Music Festival',
    venue: 'Skyline Amphitheater',
    city: 'Mumbai',
    category: 'Concert',
    dateTime: new Date('2027-03-06T17:30:00Z'),
    ticketPrice: 59,
    seatsAvailable: 250,
    totalSeats: 250,
    organizer: 'PulseWave Live',
    image:
      'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
    description:
      'Experience an unforgettable open-air audiovisual festival featuring international electronic artists and synchronized 3D projection mapping.',
  },
  {
    eventCode: 'EVT-FOOD-2027',
    name: 'Artisan Espresso & Pour-Over Masterclass',
    venue: 'Roast & Foundry Studio',
    city: 'Hyderabad',
    category: 'Workshops',
    dateTime: new Date('2027-01-24T11:00:00Z'),
    ticketPrice: 35,
    seatsAvailable: 25,
    totalSeats: 25,
    organizer: 'Third Wave Guild',
    image:
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80',
    description:
      'Learn grind calibration, water chemistry, V60 pour-over techniques, and latte art from certified Q-graders.',
  },
  {
    eventCode: 'EVT-UX-2027',
    name: 'UI/UX Design Systems & Figma Bootcamp',
    venue: 'CraftSpace Co-Working Hub',
    city: 'Pune',
    category: 'Workshops',
    dateTime: new Date('2027-02-07T10:00:00Z'),
    ticketPrice: 49,
    seatsAvailable: 50,
    totalSeats: 50,
    organizer: 'PixelGrid Academy',
    image:
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80',
    description:
      'Build scalable multi-brand design systems using Figma variables, auto-layout, and accessible component tokens.',
  },
  {
    eventCode: 'EVT-RUN-2027',
    name: 'Championship Midnight Half Marathon',
    venue: 'Marine Promenade & Stadium',
    city: 'Chennai',
    category: 'Sports',
    dateTime: new Date('2027-03-20T20:00:00Z'),
    ticketPrice: 42,
    seatsAvailable: 200,
    totalSeats: 200,
    organizer: 'Stride Athletics',
    image:
      'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1200&q=80',
    description:
      'Run under cool coastal night skies along a traffic-free waterfront route with live pacers and RFID chip timing.',
  },
  {
    eventCode: 'EVT-THE-2027',
    name: 'Contemporary Cinema & Symphony Night',
    venue: 'Royal Opera & Performing Arts Hall',
    city: 'New Delhi',
    category: 'Theatre',
    dateTime: new Date('2027-02-27T19:00:00Z'),
    ticketPrice: 95,
    seatsAvailable: 80,
    totalSeats: 80,
    organizer: 'Lumiere Cultural Trust',
    image:
      'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80',
    description:
      'A 60-piece live philharmonic orchestra performing iconic modern film scores accompanied by 4K visual projections.',
  },
];

async function seed() {
  await mongoose.connect(MONGODB_URI);

  let admin = await User.findOne({ email: 'admin@showspot.com' });
  if (!admin) {
    admin = await User.create({
      name: 'ShowSpot Admin',
      email: 'admin@showspot.com',
      password: 'admin123',
      role: 'admin',
    });
  }

  let demoUser = await User.findOne({ email: 'aarav@showspot.com' });
  if (!demoUser) {
    demoUser = await User.create({
      name: 'Aarav Mehta',
      email: 'aarav@showspot.com',
      password: 'user123',
      role: 'user',
    });
  }

  for (const item of SEED_EVENTS) {
    await Event.findOneAndUpdate(
      { eventCode: item.eventCode },
      { $setOnInsert: { ...item, createdBy: admin._id } },
      { upsert: true, new: true }
    );
  }

  console.log('Seeded Admin (admin@showspot.com / admin123), User (aarav@showspot.com / user123), and 6 events.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
