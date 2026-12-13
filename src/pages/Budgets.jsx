import { useMemo, useState } from 'react';
import { Info, Pencil, PiggyBank, Plus, Target, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { EXPENSE_CATEGORIES } from '../data/categories.js';
import { filterByMonth, getBudgetStatus, getCategorySpending, getMonthsWithData, getTotals } from '../utils/calculations.js';
import { currentMonthKey, formatMonth } from '../utils/date.js';
import { formatCurrency, formatPercent, getCurrency } from '../utils/formatCurrency.js';
import { parseAmount, validateAmount } from '../utils/validation.js';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import BudgetStatusBadge from '../components/ui/BudgetStatusBadge.jsx';
import Field, { borderClass, inputClass } from '../components/ui/Field.jsx';
import BudgetCard, { BudgetAmountEditor } from '../components/BudgetCard.jsx';
import MonthPicker from '../components/MonthPicker.jsx';

function StatusMessage({ status, label }) {
  if (status === 'exceeded')
    return (
      <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
        You have exceeded your {label}. Consider reviewing recent expenses.
      </p>
    );
  if (status === 'warning')
    return (
      <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
        You have used at least 80% of your {label}. Spend carefully for the rest of the month.
      </p>
    );
  return null;
}

function OverallBudget({ limit, spent, currency, onSave, onRemove }) {
  const [editing, setEditing] = useState(false);
  const status = limit ? getBudgetStatus(spent, limit) : null;

  return (
    <Card
      title="Overall monthly budget"
      subtitle="A spending limit across all expense categories"
      action={
        limit && !editing ? (
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" icon={Pencil} onClick={() => setEditing(true)}>
              Edit
            </Button>
            <Button variant="ghost" size="sm" icon={Trash2} onClick={onRemove} aria-label="Remove overall budget" />
          </div>
        ) : null
      }
    >
      {editing || !limit ? (
        editing ? (
          <div className="max-w-sm">
            <BudgetAmountEditor
              initial={limit}
              currency={currency}
              label="Overall monthly budget"
              onCancel={() => setEditing(false)}
              onSave={(amount) => {
                onSave(amount);
                setEditing(false);
              }}
            />
          </div>
        ) : (
          <EmptyState
            compact
            icon={Target}
            title="No overall budget set"
            message="Set one limit for all your monthly spending."
            action={
              <Button icon={Plus} onClick={() => setEditing(true)}>
                Set monthly budget
              </Button>
            }
          />
        )
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-3xl font-semibold tracking-tight text-gray-900 tabular-nums dark:text-gray-50">
                {formatCurrency(spent, currency)}
              </p>
              <p className="mt-1 text-sm text-gray-500 tabular-nums dark:text-gray-400">
                spent of {formatCurrency(limit, currency)}
              </p>
            </div>
            <div className="text-right">
              <BudgetStatusBadge status={status.status} percent={status.percent} />
              <p
                className={`mt-1 text-sm font-medium tabular-nums ${
                  status.remaining < 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                {status.remaining < 0
                  ? `${formatCurrency(-status.remaining, currency)} over budget`
                  : `${formatCurrency(status.remaining, currency)} remaining`}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <ProgressBar percent={status.percent} status={status.status} label="Overall budget used" />
            <p className="mt-1.5 text-xs text-gray-500 tabular-nums dark:text-gray-400">{formatPercent(status.percent)} used</p>
          </div>
          <StatusMessage status={status.status} label="overall monthly budget" />
        </>
      )}
    </Card>
  );
}

function AddCategoryBudget({ available, currency, onAdd }) {
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [errors, setErrors] = useState({});
  const { symbol } = getCurrency(currency);

  if (!available.length) return null;

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!category) next.category = 'Choose a category.';
    const amountError = validateAmount(amount, 'Budget');
    if (amountError) next.amount = amountError;
    setErrors(next);
    if (Object.keys(next).length) return;
    onAdd(category, parseAmount(amount));
    setCategory('');
    setAmount('');
  };

  return (
    <Card title="Add a category budget" subtitle="Limit spending for a specific expense category">
      <form onSubmit={submit} noValidate className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
        <Field label="Category" required error={errors.category}>
          {(a11y) => (
            <select
              {...a11y}
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setErrors((x) => ({ ...x, category: undefined }));
              }}
              className={`${inputClass} ${borderClass(errors.category)}`}
            >
              <option value="">Select category</option>
              {available.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Monthly limit" required error={errors.amount}>
          {(a11y) => (
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-gray-500">
                {symbol}
              </span>
              <input
                {...a11y}
                type="text"
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setErrors((x) => ({ ...x, amount: undefined }));
                }}
                className={`${inputClass} ${borderClass(errors.amount)} tabular-nums`}
                style={{ paddingLeft: `${Math.max(symbol.length, 1) * 0.55 + 1.1}rem` }}
              />
            </div>
          )}
        </Field>
        <Button type="submit" icon={Plus} className="sm:mt-[26px]">
          Add budget
        </Button>
      </form>
    </Card>
  );
}

export default function Budgets() {
  const { transactions, budgets, currency, setOverallBudget, setCategoryBudget, removeCategoryBudget, confirm } = useApp();
  const [monthKey, setMonthKey] = useState(currentMonthKey);

  const { monthExpense, spending, earliest } = useMemo(() => {
    const monthTx = filterByMonth(transactions, monthKey);
    return {
      monthExpense: getTotals(monthTx).expense,
      spending: getCategorySpending(monthTx, monthKey),
      earliest: getMonthsWithData(transactions)[0],
    };
  }, [transactions, monthKey]);

  const categoryEntries = Object.entries(budgets.categories);
  const available = EXPENSE_CATEGORIES.filter((c) => !(c in budgets.categories));
  const categoryTotal = categoryEntries.reduce((s, [, limit]) => s + limit, 0);
  const exceededCount = categoryEntries.filter(([c, limit]) => getBudgetStatus(spending[c] ?? 0, limit).status === 'exceeded').length;
  const warningCount = categoryEntries.filter(([c, limit]) => getBudgetStatus(spending[c] ?? 0, limit).status === 'warning').length;

  const askRemove = (category) =>
    confirm({
      title: `Remove ${category} budget?`,
      message: 'Your transactions are not affected; only the spending limit is removed.',
      confirmLabel: 'Remove budget',
      tone: 'danger',
      onConfirm: () => removeCategoryBudget(category),
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Budgets reset every month. Showing spending for{' '}
          <span className="font-medium text-gray-900 dark:text-gray-100">{formatMonth(monthKey)}</span>.
        </p>
        <MonthPicker value={monthKey} onChange={setMonthKey} earliestMonth={earliest} />
      </div>

      <OverallBudget
        limit={budgets.overall}
        spent={monthExpense}
        currency={currency}
        onSave={setOverallBudget}
        onRemove={() =>
          confirm({
            title: 'Remove overall budget?',
            message: 'Your monthly spending limit will be removed. Category budgets are kept.',
            confirmLabel: 'Remove',
            tone: 'danger',
            onConfirm: () => setOverallBudget(null),
          })
        }
      />

      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-semibold text-gray-900 dark:text-gray-100">Category budgets</h2>
            {categoryEntries.length > 0 && (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {categoryEntries.length} budget{categoryEntries.length === 1 ? '' : 's'} ·{' '}
                {exceededCount > 0 && <span className="text-red-600 dark:text-red-400">{exceededCount} over · </span>}
                {warningCount > 0 && <span className="text-amber-700 dark:text-amber-400">{warningCount} near limit · </span>}
                {formatCurrency(categoryTotal, currency)} allocated
              </p>
            )}
          </div>
        </div>

        {budgets.overall && categoryTotal > budgets.overall && (
          <p className="mb-4 flex items-start gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-800 dark:bg-blue-500/10 dark:text-blue-300">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Your category budgets add up to {formatCurrency(categoryTotal, currency)}, more than your overall budget of{' '}
            {formatCurrency(budgets.overall, currency)}.
          </p>
        )}

        {categoryEntries.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {categoryEntries.map(([category, limit]) => (
              <BudgetCard
                key={category}
                category={category}
                limit={limit}
                spent={spending[category] ?? 0}
                currency={currency}
                onSave={(amount) => setCategoryBudget(category, amount)}
                onRemove={() => askRemove(category)}
              />
            ))}
          </div>
        ) : (
          <Card>
            <EmptyState
              compact
              icon={PiggyBank}
              title="No category budgets"
              message="Add a budget below to track spending in a specific category."
            />
          </Card>
        )}
      </section>

      <AddCategoryBudget available={available} currency={currency} onAdd={setCategoryBudget} />
    </div>
  );
}
