import { useMemo } from 'react';
import { ArrowRight, PiggyBank, Plus, Receipt, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import {
  filterByMonth,
  getBudgetStatus,
  getCategorySpending,
  getCumulativeSpending,
  getExpensesByCategory,
  getMonthSummary,
  getMonthlySeries,
  getTotals,
} from '../utils/calculations.js';
import { currentMonthKey, daysInMonth, formatMonth, shiftMonth, todayISO } from '../utils/date.js';
import { formatCurrency, formatPercent } from '../utils/formatCurrency.js';
import { sortTransactions } from '../utils/filters.js';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import BudgetStatusBadge from '../components/ui/BudgetStatusBadge.jsx';
import SummaryCard from '../components/SummaryCard.jsx';
import SampleDataBanner from '../components/SampleDataBanner.jsx';
import TransactionTable from '../components/TransactionTable.jsx';
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart.jsx';
import CategoryDonut from '../components/charts/CategoryDonut.jsx';
import CumulativeSpendingChart from '../components/charts/CumulativeSpendingChart.jsx';

const linkClass =
  'inline-flex items-center gap-1 text-sm font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300';

function BudgetProgressList({ budgets, monthTransactions, monthExpense, currency }) {
  const categorySpending = useMemo(() => getCategorySpending(monthTransactions, currentMonthKey()), [monthTransactions]);

  const rows = [];
  if (budgets.overall) {
    rows.push({ label: 'Overall monthly budget', spent: monthExpense, limit: budgets.overall, overall: true });
  }
  const categoryRows = Object.entries(budgets.categories)
    .map(([category, limit]) => ({ label: category, spent: categorySpending[category] ?? 0, limit }))
    .sort((a, b) => b.spent / b.limit - a.spent / a.limit)
    .slice(0, 4);
  rows.push(...categoryRows);

  if (!rows.length) {
    return (
      <EmptyState
        compact
        icon={PiggyBank}
        title="No budgets yet"
        message="Set a monthly limit to see your progress here."
        action={
          <a href="#/budgets" className={linkClass}>
            Create a budget <ArrowRight className="h-4 w-4" />
          </a>
        }
      />
    );
  }

  return (
    <ul className="space-y-5">
      {rows.map((row) => {
        const { percent, status, remaining } = getBudgetStatus(row.spent, row.limit);
        return (
          <li key={row.label}>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className={`truncate text-sm ${row.overall ? 'font-semibold' : 'font-medium'} text-gray-800 dark:text-gray-200`}>
                {row.label}
              </span>
              <BudgetStatusBadge status={status} percent={percent} />
            </div>
            <ProgressBar percent={percent} status={status} label={`${row.label} used`} size={row.overall ? 'md' : 'sm'} />
            <div className="mt-1.5 flex justify-between text-xs text-gray-500 tabular-nums dark:text-gray-400">
              <span>
                {formatCurrency(row.spent, currency)} of {formatCurrency(row.limit, currency)}
              </span>
              <span className={remaining < 0 ? 'font-medium text-red-600 dark:text-red-400' : ''}>
                {remaining < 0 ? `${formatCurrency(-remaining, currency)} over` : `${formatPercent(percent)} used`}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function Dashboard() {
  const { transactions, budgets, currency, openTransactionForm } = useApp();
  const monthKey = currentMonthKey();
  const monthLabel = formatMonth(monthKey);

  const stats = useMemo(() => {
    const monthTransactions = filterByMonth(transactions, monthKey);
    const today = Number(todayISO().slice(8, 10));
    const current = getCumulativeSpending(transactions, monthKey, today);
    const previousKey = shiftMonth(monthKey, -1);
    const previous = getCumulativeSpending(transactions, previousKey);
    const lastPrev = previous[previous.length - 1]?.value ?? 0;
    const cumulative = current.map((point, i) => ({
      day: point.day,
      current: point.value,
      // Months differ in length: carry last month's final total forward.
      previous: previous[i]?.value ?? lastPrev,
    }));
    const spentSoFar = current[today - 1]?.value ?? 0;
    return {
      totals: getTotals(transactions),
      month: getMonthSummary(transactions, monthKey),
      monthTransactions,
      series: getMonthlySeries(transactions, monthKey, 6),
      byCategory: getExpensesByCategory(monthTransactions),
      cumulative,
      spentSoFar,
      dailyAverage: spentSoFar / today,
      projected: (spentSoFar / today) * daysInMonth(monthKey),
      recent: sortTransactions(transactions, 'newest').slice(0, 6),
    };
  }, [transactions, monthKey]);

  if (!transactions.length) {
    return (
      <Card>
        <EmptyState
          icon={Wallet}
          title="Welcome! Let's record your first transaction"
          message="Add your income and expenses to see balances, charts and budget progress here."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button icon={Plus} onClick={() => openTransactionForm(null, 'income')} variant="secondary">
                Add income
              </Button>
              <Button icon={Plus} onClick={() => openTransactionForm(null, 'expense')}>
                Add expense
              </Button>
            </div>
          }
        />
      </Card>
    );
  }

  const { totals, month } = stats;

  return (
    <div className="space-y-6">
      <SampleDataBanner />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total balance"
          value={formatCurrency(totals.balance, currency)}
          icon={Wallet}
          tone={totals.balance < 0 ? 'negative' : 'info'}
          hint="All income minus all expenses"
        />
        <SummaryCard
          label="Total income"
          value={formatCurrency(totals.income, currency)}
          icon={TrendingUp}
          tone="positive"
          hint={`${formatCurrency(month.income, currency)} this month`}
        />
        <SummaryCard
          label="Total expenses"
          value={formatCurrency(totals.expense, currency)}
          icon={TrendingDown}
          tone="negative"
          valueTone="neutral"
          hint={`${formatCurrency(month.expense, currency)} this month`}
        />
        <SummaryCard
          label="Monthly savings"
          value={formatCurrency(month.savings, currency)}
          icon={PiggyBank}
          tone={month.savings < 0 ? 'negative' : 'positive'}
          hint={
            month.savingsRate === null
              ? `${monthLabel} · no income yet`
              : month.savings < 0
                ? `Spending exceeds income in ${monthLabel}`
                : `${formatPercent(month.savingsRate)} of income saved in ${monthLabel}`
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Income vs expenses" subtitle="Last 6 months" className="lg:col-span-2">
          <IncomeExpenseChart data={stats.series} currency={currency} />
        </Card>
        <Card title="Spending by category" subtitle={monthLabel}>
          {stats.byCategory.length ? (
            <CategoryDonut data={stats.byCategory} currency={currency} />
          ) : (
            <EmptyState compact icon={Receipt} title="No expenses this month" message="Expenses you add will be broken down here." />
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Monthly spending overview" subtitle={`Cumulative spending in ${monthLabel}`} className="lg:col-span-2">
          <dl className="mb-5 grid grid-cols-3 gap-3 rounded-xl bg-gray-50 p-3 dark:bg-gray-800/50">
            {[
              ['Spent so far', stats.spentSoFar],
              ['Daily average', stats.dailyAverage],
              ['Projected month-end', stats.projected],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="truncate text-xs text-gray-500 dark:text-gray-400">{label}</dt>
                <dd className="truncate text-sm font-semibold text-gray-900 tabular-nums sm:text-base dark:text-gray-100">
                  {formatCurrency(value, currency)}
                </dd>
              </div>
            ))}
          </dl>
          <CumulativeSpendingChart
            data={stats.cumulative}
            budget={budgets.overall}
            currency={currency}
            monthLabel={formatMonth(monthKey, 'short')}
          />
        </Card>
        <Card
          title="Budget progress"
          subtitle={monthLabel}
          action={
            <a href="#/budgets" className={linkClass}>
              Manage
            </a>
          }
        >
          <BudgetProgressList
            budgets={budgets}
            monthTransactions={stats.monthTransactions}
            monthExpense={month.expense}
            currency={currency}
          />
        </Card>
      </div>

      <Card
        title="Recent transactions"
        subtitle="Your latest activity"
        action={
          <a href="#/transactions" className={linkClass}>
            View all <ArrowRight className="h-4 w-4" />
          </a>
        }
        bodyClassName="px-5 pb-2 pt-2"
      >
        <TransactionTable transactions={stats.recent} compact />
      </Card>
    </div>
  );
}
