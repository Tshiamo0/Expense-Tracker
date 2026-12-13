import { currentMonthKey, daysInMonth, shiftMonth, todayISO } from '../utils/date.js';

/**
 * Realistic sample data for first launch. Every generated transaction is marked
 * `isSample: true` (shown with a "Sample" badge) so it can be removed in one go.
 *
 * Amounts come from a seeded random generator, so "Reset sample data" always
 * produces the same figures for a given month. Six months are generated, ending
 * today; future-dated entries of the current month are skipped.
 */

export const SAMPLE_MONTHS = 6;

export const SAMPLE_BUDGETS = {
  overall: 12000,
  categories: {
    'Food & Groceries': 3200,
    Transport: 1800,
    Utilities: 1400,
    Entertainment: 900,
    Shopping: 1000,
  },
};

// Day of month, description, type, category, [min, max] amount, optional month filter.
const TEMPLATE = [
  { day: 1, description: 'Monthly rent', type: 'expense', category: 'Rent & Housing', range: [5800, 5800] },
  { day: 2, description: 'Groceries – Choppies', type: 'expense', category: 'Food & Groceries', range: [520, 880] },
  { day: 2, description: 'Streaming subscriptions', type: 'expense', category: 'Entertainment', range: [159, 159] },
  { day: 3, description: 'BPC prepaid electricity', type: 'expense', category: 'Utilities', range: [450, 680] },
  { day: 4, description: 'Fuel – Engen', type: 'expense', category: 'Transport', range: [420, 600] },
  { day: 5, description: 'WUC water bill', type: 'expense', category: 'Utilities', range: [170, 260] },
  { day: 6, description: 'Clothing', type: 'expense', category: 'Shopping', range: [480, 820] },
  { day: 6, description: 'Mobile data bundle', type: 'expense', category: 'Utilities', range: [300, 300] },
  { day: 7, description: 'Online course instalment', type: 'expense', category: 'Education', range: [350, 350], every: 2 },
  { day: 8, description: 'Pharmacy', type: 'expense', category: 'Healthcare', range: [140, 380], every: 2, offset: 1 },
  { day: 9, description: 'Groceries – Sefalana', type: 'expense', category: 'Food & Groceries', range: [420, 760] },
  { day: 10, description: 'Combi & taxi fares', type: 'expense', category: 'Transport', range: [110, 180] },
  { day: 11, description: 'Dinner with friends', type: 'expense', category: 'Entertainment', range: [280, 520] },
  { day: 14, description: 'Fuel – Puma', type: 'expense', category: 'Transport', range: [400, 580] },
  { day: 15, description: 'Haircut & grooming', type: 'expense', category: 'Personal Care', range: [150, 320] },
  { day: 15, description: 'Website design project', type: 'income', category: 'Freelance', range: [2500, 4800], every: 2 },
  { day: 16, description: 'Groceries – Spar', type: 'expense', category: 'Food & Groceries', range: [450, 900] },
  { day: 18, description: 'Household items', type: 'expense', category: 'Shopping', range: [220, 560] },
  { day: 20, description: 'Cinema tickets', type: 'expense', category: 'Entertainment', range: [140, 260] },
  { day: 21, description: 'Doctor consultation', type: 'expense', category: 'Healthcare', range: [350, 450], every: 3 },
  { day: 22, description: 'Market stall sales', type: 'income', category: 'Business', range: [900, 1600], every: 3, offset: 2 },
  { day: 23, description: 'Groceries – Choppies', type: 'expense', category: 'Food & Groceries', range: [380, 820] },
  { day: 24, description: 'Fuel – Engen', type: 'expense', category: 'Transport', range: [380, 560] },
  { day: 25, description: 'Monthly salary', type: 'income', category: 'Salary', range: [18500, 18500] },
  { day: 26, description: 'Birthday gift from family', type: 'income', category: 'Gifts', range: [500, 800], every: 6, offset: 3 },
  { day: 27, description: 'Bank service fees', type: 'expense', category: 'Other', range: [85, 85] },
  { day: 28, description: 'Unit trust dividend', type: 'income', category: 'Investments', range: [320, 640], every: 3, offset: 1 },
  { day: 29, description: 'Groceries – Spar', type: 'expense', category: 'Food & Groceries', range: [300, 640] },
];

const NOTES = {
  'Monthly rent': 'Paid by EFT to landlord',
  'Website design project': 'Invoice settled by client',
  'Doctor consultation': 'Annual check-up',
};

/** mulberry32: tiny deterministic PRNG. */
function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function generateSampleTransactions(today = todayISO()) {
  const endKey = currentMonthKey();
  const transactions = [];

  for (let m = SAMPLE_MONTHS - 1; m >= 0; m -= 1) {
    const monthKey = shiftMonth(endKey, -m);
    const monthIndex = Number(monthKey.slice(5, 7));
    const lastDay = daysInMonth(monthKey);

    TEMPLATE.forEach((item, index) => {
      if (item.every && (monthIndex + (item.offset ?? 0)) % item.every !== 0) return;
      const day = Math.min(item.day, lastDay);
      const date = `${monthKey}-${String(day).padStart(2, '0')}`;
      if (date > today) return;

      const random = seededRandom(hashString(`${monthKey}:${index}`));
      const [min, max] = item.range;
      // Round to whole Pula for most items; keeps sample data looking natural.
      const amount = min === max ? min : Math.round(min + random() * (max - min));

      transactions.push({
        id: `sample-${monthKey}-${index}`,
        description: item.description,
        amount,
        type: item.type,
        category: item.category,
        date,
        notes: NOTES[item.description] ?? '',
        isSample: true,
        createdAt: `${date}T08:00:00.000Z`,
      });
    });
  }
  return transactions;
}
