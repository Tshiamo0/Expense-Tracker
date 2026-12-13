import { Pencil, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';
import { formatDate } from '../utils/date.js';
import CategoryIcon, { SampleBadge } from './CategoryIcon.jsx';

function Amount({ transaction, currency }) {
  const isIncome = transaction.type === 'income';
  return (
    <span
      className={`font-semibold tabular-nums ${
        isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-900 dark:text-gray-100'
      }`}
    >
      {isIncome ? '+' : '−'}
      {formatCurrency(transaction.amount, currency)}
    </span>
  );
}

function TypeBadge({ type }) {
  return type === 'income' ? (
    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
      Income
    </span>
  ) : (
    <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-500/10 dark:text-red-400">
      Expense
    </span>
  );
}

function RowActions({ transaction }) {
  const { openTransactionForm, requestDeleteTransaction } = useApp();
  const btn =
    'rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200';
  return (
    <div className="flex items-center justify-end gap-0.5">
      <button
        type="button"
        className={btn}
        onClick={() => openTransactionForm(transaction)}
        aria-label={`Edit ${transaction.description}`}
        title="Edit"
      >
        <Pencil className="h-4 w-4" />
      </button>
      <button
        type="button"
        className={`${btn} hover:text-red-600! dark:hover:text-red-400!`}
        onClick={() => requestDeleteTransaction(transaction)}
        aria-label={`Delete ${transaction.description}`}
        title="Delete"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

/**
 * Transactions as a table on md+ screens and as a stacked list on phones.
 * `compact` hides the table layout entirely (used for the dashboard list).
 */
export default function TransactionTable({ transactions, showActions = true, compact = false }) {
  const { currency } = useApp();

  const list = (
    <ul className={`divide-y divide-gray-100 dark:divide-gray-800 ${compact ? '' : 'md:hidden'}`}>
      {transactions.map((t) => (
        <li key={t.id} className="flex items-center gap-3 py-3">
          <CategoryIcon type={t.type} category={t.category} />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 truncate text-sm font-medium text-gray-900 dark:text-gray-100">
              <span className="truncate">{t.description}</span>
              {t.isSample && <SampleBadge />}
            </p>
            <p className="truncate text-xs text-gray-500 dark:text-gray-400">
              {t.category} · {formatDate(t.date)}
            </p>
          </div>
          <div className="text-right text-sm">
            <Amount transaction={t} currency={currency} />
          </div>
          {showActions && <RowActions transaction={t} />}
        </li>
      ))}
    </ul>
  );

  if (compact) return list;

  return (
    <>
      {list}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-xs font-medium uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400">
              <th scope="col" className="py-3 pr-4 font-medium">Description</th>
              <th scope="col" className="px-4 py-3 font-medium">Category</th>
              <th scope="col" className="px-4 py-3 font-medium">Date</th>
              <th scope="col" className="px-4 py-3 font-medium">Type</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Amount</th>
              {showActions && (
                <th scope="col" className="py-3 pl-4 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {transactions.map((t) => (
              <tr key={t.id} className="group hover:bg-gray-50/70 dark:hover:bg-gray-800/30">
                <td className="max-w-xs py-3 pr-4">
                  <div className="flex items-center gap-3">
                    <CategoryIcon type={t.type} category={t.category} size="sm" />
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 font-medium text-gray-900 dark:text-gray-100">
                        <span className="truncate">{t.description}</span>
                        {t.isSample && <SampleBadge />}
                      </p>
                      {t.notes && (
                        <p className="truncate text-xs text-gray-500 dark:text-gray-400" title={t.notes}>
                          {t.notes}
                        </p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-gray-600 dark:text-gray-300">{t.category}</td>
                <td className="whitespace-nowrap px-4 py-3 text-gray-600 tabular-nums dark:text-gray-300">
                  {formatDate(t.date)}
                </td>
                <td className="px-4 py-3">
                  <TypeBadge type={t.type} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <Amount transaction={t} currency={currency} />
                </td>
                {showActions && (
                  <td className="py-3 pl-4">
                    <RowActions transaction={t} />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
