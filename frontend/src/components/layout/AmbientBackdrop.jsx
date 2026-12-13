import {
  Music,
  Music2,
  Disc3,
  Mic2,
  Ticket,
  Sparkles,
  Headphones,
  Radio,
} from 'lucide-react';

const FLOATING_ICONS = [
  { Icon: Music, left: '5%', top: '26%', size: 28, delay: '0s', dur: '11s', tone: 'violet' },
  { Icon: Headphones, left: '92%', top: '22%', size: 30, delay: '1.8s', dur: '13s', tone: 'pink' },
  { Icon: Disc3, left: '8%', top: '58%', size: 34, delay: '3.2s', dur: '15s', tone: 'blue' },
  { Icon: Mic2, left: '91%', top: '54%', size: 28, delay: '0.9s', dur: '12s', tone: 'violet' },
  { Icon: Music2, left: '14%', top: '82%', size: 26, delay: '2.4s', dur: '14s', tone: 'pink' },
  { Icon: Ticket, left: '86%', top: '80%', size: 28, delay: '4.1s', dur: '12.5s', tone: 'blue' },
  { Icon: Sparkles, left: '48%', top: '34%', size: 22, delay: '1.2s', dur: '10s', tone: 'pink' },
  { Icon: Radio, left: '68%', top: '68%', size: 24, delay: '2.9s', dur: '13.5s', tone: 'violet' },
];

export default function AmbientBackdrop() {
  return (
    <div className="ambient-backdrop" aria-hidden="true">
      <div className="ambient-orb orb-violet" />
      <div className="ambient-orb orb-magenta" />
      <div className="ambient-orb orb-blue" />

      {FLOATING_ICONS.map(({ Icon, left, top, size, delay, dur, tone }, idx) => (
        <span
          key={idx}
          className={`ambient-icon tone-${tone}`}
          style={{
            left,
            top,
            animationDelay: delay,
            animationDuration: dur,
          }}
        >
          <Icon size={size} strokeWidth={1.6} />
        </span>
      ))}
    </div>
  );
}
