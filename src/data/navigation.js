import { ArrowLeftRight, ChartColumn, LayoutDashboard, PiggyBank, Settings } from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, description: 'Your financial overview' },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight, description: 'Income and expense history' },
  { id: 'budgets', label: 'Budgets', icon: PiggyBank, description: 'Monthly spending limits' },
  { id: 'reports', label: 'Reports', icon: ChartColumn, description: 'Monthly analytics and trends' },
  { id: 'settings', label: 'Settings', icon: Settings, description: 'Preferences and data' },
];

export const ROUTES = NAV_ITEMS.map((item) => item.id);
export const DEFAULT_ROUTE = 'dashboard';
