import { daysInMonth, formatMonthShort, monthRange, getMonthKey } from './date.js';

/*
 * All money arithmetic is done in integer cents and converted back at the end,
 * so totals never pick up floating-point drift (0.1 + 0.2 problems).
 */
const toCents = (amount) => Math.round(amount * 100);
const fromCents = (cents) => cents / 100;

export const roundMoney = (amount) => fromCents(toCents(amount));

export function getTotals(transactions) {
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    if (t.type === 'income') income += toCents(t.amount);
    else expense += toCents(t.amount);
  }
  return { income: fromCents(income), expense: fromCents(expense), balance: fromCents(income - expense) };
}

export function filterByMonth(transactions, monthKey) {
  const prefix = `${monthKey}-`;
  return transactions.filter((t) => t.date.startsWith(prefix));
}

export function getMonthSummary(transactions, monthKey) {
  const { income, expense, balance } = getTotals(filterByMonth(transactions, monthKey));
  return {
    income,
    expense,
    savings: balance,
    savingsRate: income > 0 ? (balance / income) * 100 : null,
  };
}

/** Expense totals per category, largest first, with share of total. */
export function getExpensesByCategory(transactions) {
  const buckets = new Map();
  let total = 0;
  for (const t of transactions) {
    if (t.type !== 'expense') continue;
    const cents = toCents(t.amount);
    total += cents;
    const entry = buckets.get(t.category) ?? { cents: 0, count: 0 };
    entry.cents += cents;
    entry.count += 1;
    buckets.set(t.category, entry);
  }
  return [...buckets.entries()]
    .map(([category, { cents, count }]) => ({
      category,
      amount: fromCents(cents),
      count,
      percent: total > 0 ? (cents / total) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

/** Spending per expense category for one month: { [category]: amount }. */
export function getCategorySpending(transactions, monthKey) {
  const result = {};
  for (const { category, amount } of getExpensesByCategory(filterByMonth(transactions, monthKey))) {
    result[category] = amount;
  }
  return result;
}

/**
 * Income / expense / savings for `count` months ending at `endKey`.
 * Months before the first recorded transaction are left out, so a new user's
 * charts and averages are not padded with empty zero months.
 */
export function getMonthlySeries(transactions, endKey, count) {
  const earliest = transactions.reduce((min, t) => (t.date < min ? t.date : min), endKey).slice(0, 7);
  const trimmed = monthRange(endKey, count).filter((key) => key >= earliest);
  const keys = trimmed.length ? trimmed : [endKey];
  const buckets = new Map(keys.map((k) => [k, { income: 0, expense: 0 }]));
  for (const t of transactions) {
    const bucket = buckets.get(getMonthKey(t.date));
    if (!bucket) continue;
    bucket[t.type === 'income' ? 'income' : 'expense'] += toCents(t.amount);
  }
  const spansYears = keys[0].slice(0, 4) !== keys[keys.length - 1].slice(0, 4);
  return keys.map((key) => {
    const { income, expense } = buckets.get(key);
    return {
      key,
      label: formatMonthShort(key, spansYears),
      income: fromCents(income),
      expense: fromCents(expense),
      savings: fromCents(income - expense),
    };
  });
}

/**
 * Cumulative expense per day of a month.
 * Days after `lastDay` (e.g. future days of the current month) are null so the
 * line stops at today instead of flat-lining into the future.
 */
export function getCumulativeSpending(transactions, monthKey, lastDay = daysInMonth(monthKey)) {
  const days = daysInMonth(monthKey);
  const perDay = new Array(days + 1).fill(0);
  for (const t of filterByMonth(transactions, monthKey)) {
    if (t.type !== 'expense') continue;
    perDay[Number(t.date.slice(8, 10))] += toCents(t.amount);
  }
  const series = [];
  let running = 0;
  for (let day = 1; day <= days; day += 1) {
    running += perDay[day];
    series.push({ day, value: day <= lastDay ? fromCents(running) : null });
  }
  return series;
}

/**
 * Budget usage. Status thresholds: < 80% ok, 80–100% warning, > 100% exceeded.
 */
export function getBudgetStatus(spent, limit) {
  if (!Number.isFinite(limit) || limit <= 0) return null;
  const percent = (spent / limit) * 100;
  let status = 'ok';
  if (percent > 100) status = 'exceeded';
  else if (percent >= 80) status = 'warning';
  return { percent, remaining: roundMoney(limit - spent), status };
}

/** Month keys that contain at least one transaction, ascending. */
export function getMonthsWithData(transactions) {
  return [...new Set(transactions.map((t) => getMonthKey(t.date)))].sort();
}
