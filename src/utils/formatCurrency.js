export const DEFAULT_CURRENCY = 'BWP';

export const CURRENCIES = [
  { code: 'BWP', symbol: 'P', name: 'Botswana Pula' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand' },
  { code: 'NAD', symbol: 'N$', name: 'Namibian Dollar' },
  { code: 'ZMW', symbol: 'K', name: 'Zambian Kwacha' },
  { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling' },
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
];

export function getCurrency(code) {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}

export function isValidCurrency(code) {
  return CURRENCIES.some((c) => c.code === code);
}

const standardFormat = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compactFormat = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

/**
 * Format an amount with the selected currency symbol, e.g. "P1,250.00".
 * @param {number} amount
 * @param {string} code      currency code (default BWP)
 * @param {{ sign?: boolean, compact?: boolean }} options
 *   sign: prefix positive values with "+"; compact: "P12.5K" (for chart axes)
 */
export function formatCurrency(amount, code = DEFAULT_CURRENCY, { sign = false, compact = false } = {}) {
  const { symbol } = getCurrency(code);
  const value = Number.isFinite(amount) ? amount : 0;
  const number = (compact ? compactFormat : standardFormat).format(Math.abs(value));
  // Alphabetic multi-letter symbols ("KSh") read better with a space.
  const separator = /^[A-Za-z]{2,}$/.test(symbol) ? ' ' : '';
  const prefix = value < 0 ? '−' : sign && value > 0 ? '+' : '';
  return `${prefix}${symbol}${separator}${number}`;
}

export function formatPercent(value, digits = 0) {
  if (!Number.isFinite(value)) return '—';
  return `${value.toFixed(digits)}%`;
}
