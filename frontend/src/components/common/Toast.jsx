import { CheckCircle2, Info } from 'lucide-react';
import { useBooking } from '../../context/BookingContext';

export default function Toast() {
  const { toast } = useBooking();
  if (!toast) return null;

  return (
    <div className={`toast toast-${toast.type}`} role="status" aria-live="polite">
      {toast.type === 'info' ? <Info size={18} /> : <CheckCircle2 size={18} />}
      <span>{toast.message}</span>
    </div>
  );
}
