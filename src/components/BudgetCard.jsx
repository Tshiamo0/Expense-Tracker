import { useState } from 'react';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import { getBudgetStatus } from '../utils/calculations.js';
import { formatCurrency, formatPercent, getCurrency } from '../utils/formatCurrency.js';
import { parseAmount, validateAmount } from '../utils/validation.js';
import CategoryIcon from './CategoryIcon.jsx';
import ProgressBar from './ui/ProgressBar.jsx';
import BudgetStatusBadge from './ui/BudgetStatusBadge.jsx';
import { borderClass, inputClass } from './ui/Field.jsx';

/** Inline amount editor shared by budget cards. */
export function BudgetAmountEditor({ initial, currency, onSave, onCancel, label }) {
  const [value, setValue] = useState(initial ? initial.toFixed(2) : '');
  const [error, setError] = useState(null);
  const { symbol } = getCurrency(currency);

  const submit = (e) => {
    e.preventDefault();
    const message = validateAmount(value, 'Budget');
    if (message) {
      setError(message);
      return;
    }
    onSave(parseAmount(value));
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-gray-500">
            {symbol}
          </span>
          <input
            autoFocus
            type="text"
            inputMode="decimal"
            aria-label={label}
            aria-invalid={error ? true : undefined}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(null);
            }}
            onKeyDown={(e) => e.key === 'Escape' && onCancel()}
            className={`${inputClass} ${borderClass(error)} tabular-nums`}
            style={{ paddingLeft: `${Math.max(symbol.length, 1) * 0.55 + 1.1}rem` }}
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-emerald-600 p-2 text-white hover:bg-emerald-700"
          aria-label="Save budget"
        >
          <Check className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
          aria-label="Cancel editing"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {error && (
        <p className="text-xs font-medium text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

export default function BudgetCard({ category, limit, spent, currency, onSave, onRemove }) {
  const [editing, setEditing] = useState(false);
  const { percent, remaining, status } = getBudgetStatus(spent, limit);

  const iconBtn =
    'rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200';

  return (
    <div className="flex flex-col rounded-2xl border border-gray-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-start gap-3">
        <CategoryIcon type="expense" category={category} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-gray-900 dark:text-gray-100">{category}</p>
          <div className="mt-1">
            <BudgetStatusBadge status={status} percent={percent} />
          </div>
        </div>
        {!editing && (
          <div className="flex">
            <button type="button" className={iconBtn} onClick={() => setEditing(true)} aria-label={`Edit ${category} budget`}>
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              className={`${iconBtn} hover:text-red-600! dark:hover:text-red-400!`}
              onClick={onRemove}
              aria-label={`Remove ${category} budget`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <div className="mt-4">
        {editing ? (
          <BudgetAmountEditor
            initial={limit}
            currency={currency}
            label={`${category} monthly budget`}
            onCancel={() => setEditing(false)}
            onSave={(amount) => {
              onSave(amount);
              setEditing(false);
            }}
          />
        ) : (
          <>
            <div className="mb-2 flex items-baseline justify-between gap-2 text-sm">
              <span className="font-semibold text-gray-900 tabular-nums dark:text-gray-100">
                {formatCurrency(spent, currency)}
              </span>
              <span className="text-gray-500 tabular-nums dark:text-gray-400">of {formatCurrency(limit, currency)}</span>
            </div>
            <ProgressBar percent={percent} status={status} label={`${category} budget used`} />
            <div className="mt-2 flex justify-between text-xs text-gray-500 dark:text-gray-400">
              <span className="tabular-nums">{formatPercent(percent)} used</span>
              <span className={`tabular-nums ${remaining < 0 ? 'font-medium text-red-600 dark:text-red-400' : ''}`}>
                {remaining < 0
                  ? `${formatCurrency(-remaining, currency)} over`
                  : `${formatCurrency(remaining, currency)} left`}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
