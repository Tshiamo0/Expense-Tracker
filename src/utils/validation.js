import { EXPENSE_CATEGORIES, TRANSACTION_TYPES, isValidCategory } from '../data/categories.js';
import { DEFAULT_CURRENCY, isValidCurrency } from './formatCurrency.js';
import { isValidISODate, todayISO } from './date.js';

export const LIMITS = {
  description: 80,
  notes: 250,
  maxAmount: 1_000_000_000,
};

export const DEFAULT_SETTINGS = { currency: DEFAULT_CURRENCY, theme: 'light' };
export const DEFAULT_BUDGETS = { overall: null, categories: {} };

/** Parse user input like "1,250.50" → 1250.5. Returns NaN for anything else. */
export function parseAmount(input) {
  if (typeof input === 'number') return input;
  const cleaned = String(input ?? '').trim().replace(/[,\s]/g, '');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return NaN;
  return Number(cleaned);
}

function hasAtMostTwoDecimals(input) {
  const cleaned = String(input).trim().replace(/[,\s]/g, '');
  const [, decimals = ''] = cleaned.split('.');
  return decimals.length <= 2;
}

/** Validate a money amount from a form field. Returns an error message or null. */
export function validateAmount(raw, label = 'Amount') {
  if (String(raw ?? '').trim() === '') return `${label} is required.`;
  const amount = parseAmount(raw);
  if (Number.isNaN(amount)) return 'Enter a valid number, e.g. 250.00';
  if (amount < 0) return `${label} cannot be negative.`;
  if (amount === 0) return `${label} must be greater than zero.`;
  if (!hasAtMostTwoDecimals(raw)) return 'Use at most 2 decimal places.';
  if (amount > LIMITS.maxAmount) return `${label} is too large.`;
  return null;
}

/**
 * Validate transaction form values. Returns { field: message } for every
 * invalid field; an empty object means the values are valid.
 */
export function validateTransaction(values, today = todayISO()) {
  const errors = {};
  const description = (values.description ?? '').trim();
  if (!description) errors.description = 'Description is required.';
  else if (description.length > LIMITS.description)
    errors.description = `Keep it under ${LIMITS.description} characters.`;

  const amountError = validateAmount(values.amount);
  if (amountError) errors.amount = amountError;

  if (!TRANSACTION_TYPES.includes(values.type)) errors.type = 'Choose income or expense.';

  if (!values.category) errors.category = 'Select a category.';
  else if (!isValidCategory(values.type, values.category))
    errors.category = 'This category does not match the transaction type.';

  if (!values.date) errors.date = 'Date is required.';
  else if (!isValidISODate(values.date)) errors.date = 'Enter a valid date.';
  else if (values.date > today) errors.date = 'Date cannot be in the future.';

  if ((values.notes ?? '').length > LIMITS.notes) errors.notes = `Notes must be under ${LIMITS.notes} characters.`;

  return errors;
}

/* ------------------------------------------------------------------------- */
/* Sanitisers for data loaded from LocalStorage.                              */
/* Each returns { value, repaired } or null when the data is unusable.        */
/* ------------------------------------------------------------------------- */

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

function sanitizeTransaction(raw) {
  if (!isPlainObject(raw)) return null;
  const { id, description, amount, type, category, date, notes, isSample, createdAt, updatedAt } = raw;
  if (typeof id !== 'string' || !id) return null;
  if (typeof description !== 'string' || !description.trim()) return null;
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) return null;
  if (!TRANSACTION_TYPES.includes(type)) return null;
  if (!isValidISODate(date)) return null;
  return {
    id,
    description: description.trim().slice(0, LIMITS.description),
    amount: Math.round(amount * 100) / 100,
    type,
    // An unknown category is recoverable: file it under "Other".
    category: isValidCategory(type, category) ? category : 'Other',
    date,
    notes: typeof notes === 'string' ? notes.slice(0, LIMITS.notes) : '',
    isSample: isSample === true,
    createdAt: typeof createdAt === 'string' ? createdAt : `${date}T00:00:00.000Z`,
    ...(typeof updatedAt === 'string' ? { updatedAt } : {}),
  };
}

export function sanitizeTransactions(raw) {
  if (!Array.isArray(raw)) return null;
  const seen = new Set();
  const value = [];
  for (const item of raw) {
    const clean = sanitizeTransaction(item);
    if (!clean || seen.has(clean.id)) continue;
    seen.add(clean.id);
    value.push(clean);
  }
  const repaired =
    value.length !== raw.length || value.some((t, i) => t.category !== raw[i]?.category);
  return { value, repaired };
}

const isPositiveAmount = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0;

export function sanitizeBudgets(raw) {
  if (!isPlainObject(raw)) return null;
  let repaired = false;
  const overall = isPositiveAmount(raw.overall) ? raw.overall : null;
  if (raw.overall != null && overall === null) repaired = true;
  const categories = {};
  if (isPlainObject(raw.categories)) {
    for (const [category, limit] of Object.entries(raw.categories)) {
      if (EXPENSE_CATEGORIES.includes(category) && isPositiveAmount(limit)) categories[category] = limit;
      else repaired = true;
    }
  } else if (raw.categories != null) {
    repaired = true;
  }
  return { value: { overall, categories }, repaired };
}

export function sanitizeSettings(raw) {
  if (!isPlainObject(raw)) return null;
  const currency = isValidCurrency(raw.currency) ? raw.currency : DEFAULT_SETTINGS.currency;
  const theme = raw.theme === 'dark' ? 'dark' : 'light';
  const repaired = currency !== raw.currency || theme !== raw.theme;
  return { value: { currency, theme }, repaired };
}
