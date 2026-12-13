import { useMemo, useState } from 'react';
import { ChartColumn, PiggyBank, Percent, Receipt, TrendingDown, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import {
  filterByMonth,
  getExpensesByCategory,
  getMonthSummary,
  getMonthlySeries,
  getMonthsWithData,
} from '../utils/calculations.js';
import { currentMonthKey, formatMonth, shiftMonth } from '../utils/date.js';
import { formatCurrency, formatPercent } from '../utils/formatCurrency.js';
import Card from '../components/ui/Card.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import SegmentedControl from '../components/ui/SegmentedControl.jsx';
import SummaryCard from '../components/SummaryCard.jsx';
import MonthPicker from '../components/MonthPicker.jsx';
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart.jsx';
import SpendingTrendChart from '../components/charts/SpendingTrendChart.jsx';
import CategoryBarChart from '../components/charts/CategoryBarChart.jsx';

const RANGE_OPTIONS = [
  { value: 6, label: '6 months' },
  { value: 12, label: '12 months' },
];

/** "+12% vs Nov" style comparison, phrased so "good" is clear for each metric. */
function Delta({ current, previous, previousLabel, higherIsGood }) {
  if (!previous) return <span>No data for {previousLabel}</span>;
  const change = ((current - previous) / Math.abs(previous)) * 100;
  if (!Number.isFinite(change)) return null;
  const good = higherIsGood ? change >= 0 : change <= 0;
  return (
    <span>
      <span className={`font-medium ${good ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
        {change >= 0 ? '▲' : '▼'} {formatPercent(Math.abs(change))}
      </span>{' '}
      vs {previousLabel}
    </span>
  );
}

export default function Reports() {
  const { transactions, currency } = useApp();
  const [monthKey, setMonthKey] = useState(currentMonthKey);
  const [range, setRange] = useState(6);

  const report = useMemo(() => {
    const prevKey = shiftMonth(monthKey, -1);
    return {
      summary: getMonthSummary(transactions, monthKey),
      previous: getMonthSummary(transactions, prevKey),
      prevLabel: formatMonth(prevKey, 'short').split(' ')[0],
      byCategory: getExpensesByCategory(filterByMonth(transactions, monthKey)),
      series: getMonthlySeries(transactions, monthKey, range),
      earliest: getMonthsWithData(transactions)[0],
      monthCount: filterByMonth(transactions, monthKey).length,
    };
  }, [transactions, monthKey, range]);

  const { summary, previous, prevLabel, byCategory, series } = report;
  const monthLabel = formatMonth(monthKey);

  if (!transactions.length) {
    return (
      <Card>
        <EmptyState
          icon={ChartColumn}
          title="No data to report yet"
          message="Reports appear once you have recorded some transactions."
        />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold text-gray-900 dark:text-gray-100">{monthLabel}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {report.monthCount} transaction{report.monthCount === 1 ? '' : 's'} this month
          </p>
        </div>
        <MonthPicker value={monthKey} onChange={setMonthKey} earliestMonth={report.earliest} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Monthly income"
          value={formatCurrency(summary.income, currency)}
          icon={TrendingUp}
          tone="positive"
          hint={<Delta current={summary.income} previous={previous.income} previousLabel={prevLabel} higherIsGood />}
        />
        <SummaryCard
          label="Monthly expenses"
          value={formatCurrency(summary.expense, currency)}
          icon={TrendingDown}
          tone="negative"
          valueTone="neutral"
          hint={<Delta current={summary.expense} previous={previous.expense} previousLabel={prevLabel} higherIsGood={false} />}
        />
        <SummaryCard
          label="Monthly savings"
          value={formatCurrency(summary.savings, currency)}
          icon={PiggyBank}
          tone={summary.savings < 0 ? 'negative' : 'positive'}
          hint={`${prevLabel}: ${formatCurrency(previous.savings, currency)}`}
        />
        <SummaryCard
          label="Savings rate"
          value={summary.savingsRate === null ? '—' : formatPercent(summary.savingsRate, 1)}
          icon={Percent}
          tone={summary.savingsRate !== null && summary.savingsRate < 0 ? 'negative' : 'info'}
          hint={summary.savingsRate === null ? 'No income recorded this month' : 'Share of income kept'}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card title="Expenses by category" subtitle={monthLabel} className="lg:col-span-3">
          {byCategory.length ? (
            <CategoryBarChart data={byCategory} currency={currency} />
          ) : (
            <EmptyState compact icon={Receipt} title="No expenses this month" />
          )}
        </Card>
        <Card title="Category breakdown" subtitle="Amounts and share of spending" className="lg:col-span-2" bodyClassName="px-5 pb-3 pt-2">
          {byCategory.length ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
                  <th scope="col" className="py-2 text-left font-medium">Category</th>
                  <th scope="col" className="py-2 text-right font-medium">Share</th>
                  <th scope="col" className="py-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {byCategory.map((row) => (
                  <tr key={row.category}>
                    <td className="py-2.5 text-gray-700 dark:text-gray-300">
                      {row.category}
                      <span className="ml-1 text-xs text-gray-400">×{row.count}</span>
                    </td>
                    <td className="py-2.5 text-right text-gray-500 tabular-nums dark:text-gray-400">
                      {formatPercent(row.percent, 1)}
                    </td>
                    <td className="py-2.5 text-right font-medium text-gray-900 tabular-nums dark:text-gray-100">
                      {formatCurrency(row.amount, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-gray-200 dark:border-gray-700">
                  <td className="py-2.5 font-semibold text-gray-900 dark:text-gray-100">Total</td>
                  <td />
                  <td className="py-2.5 text-right font-semibold text-gray-900 tabular-nums dark:text-gray-100">
                    {formatCurrency(summary.expense, currency)}
                  </td>
                </tr>
              </tfoot>
            </table>
          ) : (
            <EmptyState compact icon={Receipt} title="Nothing to break down" />
          )}
        </Card>
      </div>

      <div className="flex justify-end">
        <SegmentedControl label="Trend range" options={RANGE_OPTIONS} value={range} onChange={setRange} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Monthly spending trend" subtitle={`${range} months to ${monthLabel}`}>
          <SpendingTrendChart data={series} currency={currency} selectedKey={monthKey} />
        </Card>
        <Card title="Income vs expenses" subtitle={`${range} months to ${monthLabel}`}>
          <IncomeExpenseChart data={series} currency={currency} />
        </Card>
      </div>

      <Card title="Monthly comparison" subtitle="Income, expenses and savings per month" bodyClassName="overflow-x-auto px-5 pb-3 pt-2">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-gray-100 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
              <th scope="col" className="py-2 text-left font-medium">Month</th>
              <th scope="col" className="py-2 text-right font-medium">Income</th>
              <th scope="col" className="py-2 text-right font-medium">Expenses</th>
              <th scope="col" className="py-2 text-right font-medium">Savings</th>
              <th scope="col" className="py-2 text-right font-medium">Rate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {[...series].reverse().map((row) => (
              <tr
                key={row.key}
                className={row.key === monthKey ? 'bg-emerald-50/60 dark:bg-emerald-500/5' : undefined}
                aria-current={row.key === monthKey ? 'true' : undefined}
              >
                <td className="py-2.5 font-medium text-gray-800 dark:text-gray-200">
                  <button type="button" onClick={() => setMonthKey(row.key)} className="hover:underline">
                    {formatMonth(row.key)}
                  </button>
                </td>
                <td className="py-2.5 text-right text-gray-700 tabular-nums dark:text-gray-300">
                  {formatCurrency(row.income, currency)}
                </td>
                <td className="py-2.5 text-right text-gray-700 tabular-nums dark:text-gray-300">
                  {formatCurrency(row.expense, currency)}
                </td>
                <td
                  className={`py-2.5 text-right font-medium tabular-nums ${
                    row.savings < 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-gray-100'
                  }`}
                >
                  {formatCurrency(row.savings, currency)}
                </td>
                <td className="py-2.5 text-right text-gray-500 tabular-nums dark:text-gray-400">
                  {row.income > 0 ? formatPercent((row.savings / row.income) * 100) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
