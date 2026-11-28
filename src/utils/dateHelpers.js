const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAYS_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function toISODate(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getTodayISO() {
  return toISODate(new Date());
}

export function getCurrentMonthISO() {
  return getTodayISO().slice(0, 7);
}

export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatHeroDate(date = new Date()) {
  return `${DAYS_FULL[date.getDay()]}, ${date.getDate()} ${MONTHS_FULL[date.getMonth()]}`;
}

export function formatDisplayDate(isoStr) {
  if (!isoStr) return '—';
  const [y, m, d] = isoStr.split('-').map(Number);
  if (!y || !m || !d) return isoStr;
  return `${String(d).padStart(2, '0')} ${MONTHS_SHORT[m - 1]} ${y}`;
}

export function formatMonthYear(ymStr) {
  if (!ymStr) return '';
  const [y, m] = ymStr.split('-').map(Number);
  if (!y || !m) return ymStr;
  return `${MONTHS_FULL[m - 1]} ${y}`;
}

export function addDays(isoStr, days) {
  if (!isoStr) return '';
  const [y, m, d] = isoStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return toISODate(dt);
}

export function shiftMonth(ymStr, delta) {
  const [y, m] = ymStr.split('-').map(Number);
  const dt = new Date(y, m - 1 + delta, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

export function calculateExpectedDelivery(matingDateStr, species) {
  if (!matingDateStr) return '';
  const gestationDays = String(species).toLowerCase() === 'goat' ? 150 : 283;
  return addDays(matingDateStr, gestationDays);
}

export function getLast7Days() {
  const today = new Date();
  const list = [];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - i);
    list.push({
      iso: toISODate(dt),
      shortDay: DAYS_SHORT[dt.getDay()],
      dateLabel: `${dt.getDate()} ${MONTHS_SHORT[dt.getMonth()]}`,
    });
  }
  return list;
}

export function daysUntil(isoStr) {
  if (!isoStr || typeof isoStr !== 'string') return null;
  const parts = isoStr.split('-').map(Number);
  if (parts.length !== 3) return null;
  const [y, m, d] = parts;
  if (!y || !m || !d) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(y, m - 1, d);
  if (Number.isNaN(target.getTime())) return null;
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

export function isWithinCurrentWeek(isoStr) {
  const diff = daysUntil(isoStr);
  return diff !== null && diff <= 7;
}

export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  const sign = num < 0 ? '-' : '';
  const abs = Math.abs(Math.round(num));
  return `${sign}₹${abs.toLocaleString('en-IN')}`;
}

export function formatTimestamp(ts) {
  if (!ts) return '';
  try {
    const date = typeof ts?.toDate === 'function' ? ts.toDate() : new Date(ts);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}
