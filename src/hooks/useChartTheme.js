import { useApp } from '../context/AppContext.jsx';

/*
 * Chart colours, chosen per theme (dark is its own validated set, not an
 * automatic inversion). Income/expense pairs were checked for colour-vision
 * deficiency separation against each card surface; categorical slots follow a
 * fixed order, and anything past slot 4 folds into neutral grey "Other".
 */
const LIGHT = {
  income: '#008a17',
  expense: '#ec4647',
  series: ['#257de0', '#f47230', '#00b894', '#f2a600'],
  primary: '#257de0',
  other: '#9ca3af',
  comparison: '#9ca3af',
  budget: '#374151',
  grid: '#e5e7eb',
  axis: '#d1d5db',
  text: '#6b7280',
  surface: '#ffffff',
  cursor: 'rgba(17, 24, 39, 0.05)',
};

const DARK = {
  income: '#087520',
  expense: '#f06a6a',
  series: ['#338ced', '#e76624', '#00a888', '#d28e05'],
  primary: '#338ced',
  other: '#6b7280',
  comparison: '#6b7280',
  budget: '#d1d5db',
  grid: '#1f2937',
  axis: '#374151',
  text: '#9ca3af',
  surface: '#111827',
  cursor: 'rgba(255, 255, 255, 0.05)',
};

export function useChartTheme() {
  const { settings } = useApp();
  return settings.theme === 'dark' ? DARK : LIGHT;
}
