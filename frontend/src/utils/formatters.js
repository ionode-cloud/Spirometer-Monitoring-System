export const STATUS_STYLES = {
  'Very Poor': {
    badgeBg: 'bg-red-50 border-red-200 text-red-700',
    dot: 'bg-red-500',
    accentText: 'text-red-600',
    softBg: 'bg-red-50',
    border: 'border-red-200',
    hex: '#EF4444',
  },
  Average: {
    badgeBg: 'bg-orange-50 border-orange-200 text-orange-700',
    dot: 'bg-orange-500',
    accentText: 'text-orange-600',
    softBg: 'bg-orange-50',
    border: 'border-orange-200',
    hex: '#F97316',
  },
  Good: {
    badgeBg: 'bg-blue-50 border-blue-200 text-blue-700',
    dot: 'bg-blue-500',
    accentText: 'text-blue-600',
    softBg: 'bg-blue-50',
    border: 'border-blue-200',
    hex: '#3B82F6',
  },
  'Very Good': {
    badgeBg: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    dot: 'bg-emerald-500',
    accentText: 'text-emerald-600',
    softBg: 'bg-emerald-50',
    border: 'border-emerald-200',
    hex: '#10B981',
  },
};

export function getStatusStyle(status) {
  return (
    STATUS_STYLES[status] || {
      badgeBg: 'bg-slate-100 border-slate-200 text-slate-600',
      dot: 'bg-slate-400',
      accentText: 'text-slate-600',
      softBg: 'bg-slate-50',
      border: 'border-slate-200',
      hex: '#64748B',
    }
  );
}

export function formatReadingDate(isoDate) {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

export function formatReadingTime(isoDate) {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  return date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatTimestamp(isoDate) {
  if (!isoDate) return 'No readings recorded';
  const date = new Date(isoDate);
  return `${formatReadingDate(isoDate)} • ${formatReadingTime(isoDate)}`;
}
