import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react';

/** Status is always icon + text, never colour alone. */
const STYLES = {
  ok: {
    icon: CircleCheck,
    className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  },
  warning: {
    icon: TriangleAlert,
    className: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  },
  exceeded: {
    icon: CircleAlert,
    className: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',
  },
};

export function getStatusLabel(status, percent) {
  if (status === 'exceeded') return 'Over budget';
  if (status === 'warning') return percent >= 100 ? 'Limit reached' : 'Near limit';
  return 'On track';
}

export default function BudgetStatusBadge({ status, percent }) {
  const { icon: Icon, className } = STYLES[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${className}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {getStatusLabel(status, percent)}
    </span>
  );
}
