import { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { currentMonthKey, formatMonth, monthsBetween, shiftMonth } from '../utils/date.js';
import { inputClass } from './ui/Field.jsx';

/**
 * Prev / next arrows plus a dropdown of every month from the earliest
 * transaction up to the current month.
 */
export default function MonthPicker({ value, onChange, earliestMonth }) {
  const latest = currentMonthKey();
  const earliest = earliestMonth && earliestMonth < latest ? earliestMonth : latest;
  const months = useMemo(() => monthsBetween(earliest, latest).reverse(), [earliest, latest]);

  const arrow =
    'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800';

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={arrow}
        onClick={() => onChange(shiftMonth(value, -1))}
        disabled={value <= earliest}
        aria-label="Previous month"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClass} w-44 border-gray-200 dark:border-gray-700`}
        aria-label="Select month"
      >
        {months.map((m) => (
          <option key={m} value={m}>
            {formatMonth(m)}
          </option>
        ))}
      </select>
      <button
        type="button"
        className={arrow}
        onClick={() => onChange(shiftMonth(value, 1))}
        disabled={value >= latest}
        aria-label="Next month"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
