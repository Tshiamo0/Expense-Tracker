/**
 * Date helpers. Transactions store dates as local "YYYY-MM-DD" strings and months
 * are "YYYY-MM" keys. Parsing is done manually so time zones never shift a day.
 */

const pad = (n) => String(n).padStart(2, '0');

export function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayISO() {
  return toISODate(new Date());
}

export function isValidISODate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

export function parseISODate(value) {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export const getMonthKey = (isoDate) => isoDate.slice(0, 7);

export const currentMonthKey = () => getMonthKey(todayISO());

export function shiftMonth(monthKey, delta) {
  const [y, m] = monthKey.split('-').map(Number);
  const date = new Date(y, m - 1 + delta, 1);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

/** `count` consecutive month keys ending at (and including) `endKey`. */
export function monthRange(endKey, count) {
  return Array.from({ length: count }, (_, i) => shiftMonth(endKey, i - (count - 1)));
}

/** All month keys from startKey to endKey inclusive. */
export function monthsBetween(startKey, endKey) {
  const months = [];
  let key = startKey;
  while (key <= endKey && months.length < 600) {
    months.push(key);
    key = shiftMonth(key, 1);
  }
  return months;
}

export function daysInMonth(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

export function firstDayOfMonth(monthKey) {
  return `${monthKey}-01`;
}

export function lastDayOfMonth(monthKey) {
  return `${monthKey}-${pad(daysInMonth(monthKey))}`;
}

export function formatMonth(monthKey, month = 'long') {
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month, year: 'numeric' });
}

/** "Dec" — or "Dec '26" when `withYear` is set. */
export function formatMonthShort(monthKey, withYear = false) {
  const [y, m] = monthKey.split('-').map(Number);
  const label = new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short' });
  return withYear ? `${label} '${String(y).slice(2)}` : label;
}

export function formatDate(isoDate) {
  return parseISODate(isoDate).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
