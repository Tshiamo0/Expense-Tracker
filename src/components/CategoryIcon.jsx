import { getCategoryIcon } from '../data/categories.js';

export default function CategoryIcon({ type, category, size = 'md' }) {
  const Icon = getCategoryIcon(type, category);
  const tone =
    type === 'income'
      ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400'
      : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300';
  const box = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-10 w-10 rounded-xl';
  return (
    <span className={`flex shrink-0 items-center justify-center ${box} ${tone}`}>
      <Icon className={size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]'} aria-hidden="true" />
    </span>
  );
}

export function SampleBadge() {
  return (
    <span
      className="inline-flex items-center rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-700 ring-1 ring-blue-600/10 ring-inset dark:bg-blue-500/10 dark:text-blue-300"
      title="Sample data — remove it any time from Settings"
    >
      Sample
    </span>
  );
}
