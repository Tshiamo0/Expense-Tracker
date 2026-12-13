import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Plus, Receipt, Search, SearchX, X } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../data/categories.js';
import { DATE_PRESETS, DEFAULT_FILTERS, SORT_OPTIONS, applyFilters, countActiveFilters } from '../utils/filters.js';
import { getTotals } from '../utils/calculations.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import { exportTransactions } from '../utils/csv.js';
import { todayISO } from '../utils/date.js';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { inputClass } from '../components/ui/Field.jsx';
import TransactionTable from '../components/TransactionTable.jsx';
import SampleDataBanner from '../components/SampleDataBanner.jsx';

const PAGE_SIZE = 15;
const selectClass = `${inputClass} border-gray-200 dark:border-gray-700`;

function FilterLabel({ htmlFor, children }) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
      {children}
    </label>
  );
}

function Filters({ filters, setFilters }) {
  const update = (patch) => setFilters((f) => ({ ...f, ...patch }));

  const categoryGroups =
    filters.type === 'all'
      ? [
          ['Expense', 'expense', EXPENSE_CATEGORIES],
          ['Income', 'income', INCOME_CATEGORIES],
        ]
      : [[filters.type === 'income' ? 'Income' : 'Expense', filters.type, filters.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES]];

  const onTypeChange = (type) => {
    const keepCategory = type === 'all' || filters.category.startsWith(`${type}:`);
    update({ type, category: keepCategory ? filters.category : 'all' });
  };

  const rangeError =
    filters.datePreset === 'custom' && filters.from && filters.to && filters.from > filters.to
      ? '"From" date must be before "To" date.'
      : null;

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
        <input
          type="search"
          value={filters.search}
          onChange={(e) => update({ search: e.target.value })}
          placeholder="Search by description…"
          aria-label="Search transactions by description"
          className={`${inputClass} border-gray-200 pl-9 dark:border-gray-700`}
        />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div>
          <FilterLabel htmlFor="filter-type">Type</FilterLabel>
          <select id="filter-type" value={filters.type} onChange={(e) => onTypeChange(e.target.value)} className={selectClass}>
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>
        <div>
          <FilterLabel htmlFor="filter-category">Category</FilterLabel>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => update({ category: e.target.value })}
            className={selectClass}
          >
            <option value="all">All categories</option>
            {categoryGroups.map(([label, type, categories]) => (
              <optgroup key={type} label={label}>
                {categories.map((c) => (
                  <option key={`${type}:${c}`} value={`${type}:${c}`}>
                    {c}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          <FilterLabel htmlFor="filter-date">Date</FilterLabel>
          <select
            id="filter-date"
            value={filters.datePreset}
            onChange={(e) => update({ datePreset: e.target.value })}
            className={selectClass}
          >
            {DATE_PRESETS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <FilterLabel htmlFor="filter-sort">Sort by</FilterLabel>
          <select id="filter-sort" value={filters.sort} onChange={(e) => update({ sort: e.target.value })} className={selectClass}>
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      {filters.datePreset === 'custom' && (
        <div>
          <div className="grid grid-cols-2 gap-3 sm:max-w-md">
            <div>
              <FilterLabel htmlFor="filter-from">From</FilterLabel>
              <input
                id="filter-from"
                type="date"
                value={filters.from}
                max={todayISO()}
                onChange={(e) => update({ from: e.target.value })}
                className={selectClass}
              />
            </div>
            <div>
              <FilterLabel htmlFor="filter-to">To</FilterLabel>
              <input
                id="filter-to"
                type="date"
                value={filters.to}
                onChange={(e) => update({ to: e.target.value })}
                className={selectClass}
              />
            </div>
          </div>
          {rangeError && (
            <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400" role="alert">
              {rangeError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function Transactions() {
  const { transactions, currency, openTransactionForm, notify } = useApp();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => applyFilters(transactions, filters), [transactions, filters]);
  const totals = useMemo(() => getTotals(filtered), [filtered]);
  const activeFilters = countActiveFilters(filters);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  // Back to page 1 whenever the filter set changes; clamp if items were deleted.
  useEffect(() => setPage(1), [filters]);
  useEffect(() => setPage((p) => Math.min(p, pageCount)), [pageCount]);
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleExport = () => {
    exportTransactions(filtered, currency, `transactions-${todayISO()}.csv`);
    notify(`Exported ${filtered.length} transaction${filtered.length === 1 ? '' : 's'} to CSV.`);
  };

  return (
    <div className="space-y-6">
      <SampleDataBanner />

      <Card bodyClassName="p-4 sm:p-5">
        <Filters filters={filters} setFilters={setFilters} />
      </Card>

      <Card bodyClassName="p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:px-5 dark:border-gray-800">
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              {filtered.length} transaction{filtered.length === 1 ? '' : 's'}
              {activeFilters > 0 && <span className="font-normal text-gray-500 dark:text-gray-400"> of {transactions.length}</span>}
            </p>
            <p className="mt-0.5 text-xs text-gray-500 tabular-nums dark:text-gray-400">
              <span className="text-emerald-600 dark:text-emerald-400">+{formatCurrency(totals.income, currency)}</span>
              {' · '}
              <span className="text-red-600 dark:text-red-400">−{formatCurrency(totals.expense, currency)}</span>
              {' · net '}
              {formatCurrency(totals.balance, currency, { sign: true })}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {activeFilters > 0 && (
              <Button variant="ghost" size="sm" icon={X} onClick={() => setFilters(DEFAULT_FILTERS)}>
                Clear filters ({activeFilters})
              </Button>
            )}
            <Button variant="secondary" size="sm" icon={Download} onClick={handleExport} disabled={!filtered.length}>
              Export CSV
            </Button>
            <Button size="sm" icon={Plus} onClick={() => openTransactionForm()}>
              Add
            </Button>
          </div>
        </div>

        <div className="px-4 sm:px-5">
          {!transactions.length ? (
            <EmptyState
              icon={Receipt}
              title="No transactions yet"
              message="Start by recording your income or an expense."
              action={
                <Button icon={Plus} onClick={() => openTransactionForm()}>
                  Add transaction
                </Button>
              }
            />
          ) : !filtered.length ? (
            <EmptyState
              icon={SearchX}
              title="No matching transactions"
              message="Try a different search term or adjust the filters."
              action={
                <Button variant="secondary" onClick={() => setFilters(DEFAULT_FILTERS)}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <TransactionTable transactions={visible} />
          )}
        </div>

        {filtered.length > PAGE_SIZE && (
          <nav
            className="flex items-center justify-between gap-3 border-t border-gray-100 px-4 py-3 text-sm sm:px-5 dark:border-gray-800"
            aria-label="Pagination"
          >
            <p className="text-gray-500 tabular-nums dark:text-gray-400">
              {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" icon={ChevronLeft} onClick={() => setPage((p) => p - 1)} disabled={page === 1}>
                Prev
              </Button>
              <span className="text-gray-500 tabular-nums dark:text-gray-400">
                {page}/{pageCount}
              </span>
              <Button variant="secondary" size="sm" onClick={() => setPage((p) => p + 1)} disabled={page === pageCount}>
                Next <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </nav>
        )}
      </Card>
    </div>
  );
}
