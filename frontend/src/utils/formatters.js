export function formatDate(dateStr) {
  if (!dateStr) return 'TBA';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr) {
  if (!dateStr) return { month: 'TBA', day: '--' };
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return { month: 'EVT', day: '--' };
  return {
    month: parsed.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    day: parsed.toLocaleDateString('en-US', { day: '2-digit' }),
  };
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function getMinPrice(event) {
  if (!event?.tiers?.length) return 0;
  return Math.min(...event.tiers.map((t) => t.price));
}

export function getTotalAvailable(event) {
  if (!event?.tiers?.length) return 0;
  return event.tiers.reduce((sum, t) => sum + t.available, 0);
}

export function getTotalCapacity(event) {
  if (!event?.tiers?.length) return 0;
  return event.tiers.reduce((sum, t) => sum + t.total, 0);
}
