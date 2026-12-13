import { currentMonthKey, firstDayOfMonth, lastDayOfMonth, shiftMonth, todayISO } from './date.js';

export const DATE_PRESETS = [
  { value: 'all', label: 'All time' },
  { value: 'this-month', label: 'This month' },
  { value: 'last-month', label: 'Last month' },
  { value: 'last-3-months', label: 'Last 3 months' },
  { value: 'this-year', label: 'This year' },
  { value: 'custom', label: 'Custom range' },
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'highest', label: 'Highest amount' },
  { value: 'lowest', label: 'Lowest amount' },
];

export const DEFAULT_FILTERS = {
  search: '',
  type: 'all',
  category: 'all', // "all" or "<type>:<category>" (Other exists for both types)
  datePreset: 'all',
  from: '',
  to: '',
  sort: 'newest',
};

/** Resolve a date preset into inclusive ISO bounds. Missing bound = open-ended. */
export function getDateBounds({ datePreset, from, to }, today = todayISO()) {
  const thisMonth = currentMonthKey();
  switch (datePreset) {
    case 'this-month':
      return { start: firstDayOfMonth(thisMonth), end: today };
    case 'last-month': {
      const last = shiftMonth(thisMonth, -1);
      return { start: firstDayOfMonth(last), end: lastDayOfMonth(last) };
    }
    case 'last-3-months':
      return { start: firstDayOfMonth(shiftMonth(thisMonth, -2)), end: today };
    case 'this-year':
      return { start: `${today.slice(0, 4)}-01-01`, end: today };
    case 'custom':
      return { start: from || null, end: to || null };
    default:
      return { start: null, end: null };
  }
}

export function applyFilters(transactions, filters) {
  const query = filters.search.trim().toLowerCase();
  const { start, end } = getDateBounds(filters);
  const [catType, catName] = filters.category === 'all' ? [] : filters.category.split(/:(.*)/s);

  const result = transactions.filter((t) => {
    if (query && !t.description.toLowerCase().includes(query)) return false;
    if (filters.type !== 'all' && t.type !== filters.type) return false;
    if (catName && (t.type !== catType || t.category !== catName)) return false;
    if (start && t.date < start) return false;
    if (end && t.date > end) return false;
    return true;
  });
  return sortTransactions(result, filters.sort);
}

const byNewest = (a, b) => b.date.localeCompare(a.date) || (b.createdAt ?? '').localeCompare(a.createdAt ?? '');

export function sortTransactions(transactions, sort = 'newest') {
  const list = [...transactions];
  switch (sort) {
    case 'oldest':
      return list.sort((a, b) => -byNewest(a, b));
    case 'highest':
      return list.sort((a, b) => b.amount - a.amount || byNewest(a, b));
    case 'lowest':
      return list.sort((a, b) => a.amount - b.amount || byNewest(a, b));
    default:
      return list.sort(byNewest);
  }
}

export function countActiveFilters(filters) {
  let count = 0;
  if (filters.search.trim()) count += 1;
  if (filters.type !== 'all') count += 1;
  if (filters.category !== 'all') count += 1;
  if (filters.datePreset !== 'all') count += 1;
  return count;
}
