import {
  Briefcase,
  Car,
  CircleDollarSign,
  Ellipsis,
  Film,
  Gift,
  GraduationCap,
  HeartPulse,
  House,
  Laptop,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  TrendingUp,
  Zap,
} from 'lucide-react';

export const TRANSACTION_TYPES = ['income', 'expense'];

export const EXPENSE_CATEGORIES = [
  'Food & Groceries',
  'Transport',
  'Rent & Housing',
  'Utilities',
  'Entertainment',
  'Shopping',
  'Healthcare',
  'Education',
  'Personal Care',
  'Other',
];

export const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Business', 'Investments', 'Gifts', 'Other'];

const ICONS = {
  expense: {
    'Food & Groceries': ShoppingCart,
    Transport: Car,
    'Rent & Housing': House,
    Utilities: Zap,
    Entertainment: Film,
    Shopping: ShoppingBag,
    Healthcare: HeartPulse,
    Education: GraduationCap,
    'Personal Care': Sparkles,
    Other: Ellipsis,
  },
  income: {
    Salary: Briefcase,
    Freelance: Laptop,
    Business: Store,
    Investments: TrendingUp,
    Gifts: Gift,
    Other: CircleDollarSign,
  },
};

export function getCategories(type) {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

export function isValidCategory(type, category) {
  return getCategories(type).includes(category);
}

export function getCategoryIcon(type, category) {
  return ICONS[type]?.[category] ?? Ellipsis;
}
