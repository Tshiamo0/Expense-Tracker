import { useMemo, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { getCategories, isValidCategory } from '../data/categories.js';
import { LIMITS, parseAmount, validateTransaction } from '../utils/validation.js';
import { todayISO } from '../utils/date.js';
import { getCurrency } from '../utils/formatCurrency.js';
import Field, { borderClass, inputClass } from './ui/Field.jsx';
import SegmentedControl from './ui/SegmentedControl.jsx';
import Button from './ui/Button.jsx';

const FIELD_ORDER = ['type', 'description', 'amount', 'category', 'date', 'notes'];

const TYPE_OPTIONS = [
  { value: 'expense', label: 'Expense', icon: ArrowDownRight, activeClass: 'text-red-600 dark:text-red-400' },
  { value: 'income', label: 'Income', icon: ArrowUpRight, activeClass: 'text-emerald-600 dark:text-emerald-400' },
];

function initialValues(transaction, defaultType) {
  if (transaction) {
    return {
      type: transaction.type,
      description: transaction.description,
      amount: transaction.amount.toFixed(2),
      category: transaction.category,
      date: transaction.date,
      notes: transaction.notes ?? '',
    };
  }
  return { type: defaultType, description: '', amount: '', category: '', date: todayISO(), notes: '' };
}

export default function TransactionForm({ transaction, defaultType = 'expense', currency, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => initialValues(transaction, defaultType));
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const formRef = useRef(null);
  const today = todayISO();

  const errors = useMemo(() => validateTransaction(values, today), [values, today]);
  const errorFor = (field) => (submitted || touched[field] ? errors[field] : undefined);

  const setField = (field, value) =>
    setValues((prev) => {
      const next = { ...prev, [field]: value };
      // Switching type invalidates a category from the other list.
      if (field === 'type' && !isValidCategory(value, prev.category)) next.category = '';
      return next;
    });
  const touch = (field) => () => setTouched((t) => ({ ...t, [field]: true }));

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    const firstInvalid = FIELD_ORDER.find((field) => errors[field]);
    if (firstInvalid) {
      formRef.current?.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    onSubmit({
      type: values.type,
      description: values.description.trim(),
      amount: parseAmount(values.amount),
      category: values.category,
      date: values.date,
      notes: values.notes.trim(),
    });
  };

  const { symbol } = getCurrency(currency);

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <SegmentedControl
        label="Transaction type"
        options={TYPE_OPTIONS}
        value={values.type}
        onChange={(v) => setField('type', v)}
        className="w-full"
      />

      <Field label="Description" required error={errorFor('description')}>
        {(a11y) => (
          <input
            {...a11y}
            name="description"
            data-autofocus
            type="text"
            maxLength={LIMITS.description + 20}
            autoComplete="off"
            placeholder={values.type === 'income' ? 'e.g. Monthly salary' : 'e.g. Groceries at Choppies'}
            value={values.description}
            onChange={(e) => setField('description', e.target.value)}
            onBlur={touch('description')}
            className={`${inputClass} ${borderClass(errorFor('description'))}`}
          />
        )}
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Amount" required error={errorFor('amount')}>
          {(a11y) => (
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-gray-500 dark:text-gray-400">
                {symbol}
              </span>
              <input
                {...a11y}
                name="amount"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0.00"
                value={values.amount}
                onChange={(e) => setField('amount', e.target.value)}
                onBlur={touch('amount')}
                className={`${inputClass} ${borderClass(errorFor('amount'))} tabular-nums`}
                style={{ paddingLeft: `${Math.max(symbol.length, 1) * 0.55 + 1.1}rem` }}
              />
            </div>
          )}
        </Field>

        <Field label="Date" required error={errorFor('date')}>
          {(a11y) => (
            <input
              {...a11y}
              name="date"
              type="date"
              max={today}
              value={values.date}
              onChange={(e) => setField('date', e.target.value)}
              onBlur={touch('date')}
              className={`${inputClass} ${borderClass(errorFor('date'))}`}
            />
          )}
        </Field>
      </div>

      <Field label="Category" required error={errorFor('category')}>
        {(a11y) => (
          <select
            {...a11y}
            name="category"
            value={values.category}
            onChange={(e) => setField('category', e.target.value)}
            onBlur={touch('category')}
            className={`${inputClass} ${borderClass(errorFor('category'))}`}
          >
            <option value="" disabled>
              Select an {values.type} category
            </option>
            {getCategories(values.type).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
      </Field>

      <Field
        label="Notes"
        error={errorFor('notes')}
        hint={`Optional · ${values.notes.length}/${LIMITS.notes}`}
      >
        {(a11y) => (
          <textarea
            {...a11y}
            name="notes"
            rows={2}
            placeholder="Anything worth remembering"
            value={values.notes}
            onChange={(e) => setField('notes', e.target.value)}
            onBlur={touch('notes')}
            className={`${inputClass} ${borderClass(errorFor('notes'))} resize-none`}
          />
        )}
      </Field>

      {transaction?.isSample && (
        <p className="rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
          This is a sample transaction. Saving changes turns it into your own data.
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{transaction ? 'Save changes' : `Add ${values.type}`}</Button>
      </div>
    </form>
  );
}
