import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useChartTheme } from '../../hooks/useChartTheme.js';
import { formatCurrency, formatPercent } from '../../utils/formatCurrency.js';
import { ChartTooltip } from './ChartParts.jsx';

const MAX_SLICES = 4;

/**
 * Donut of expense share by category. The top four categories get the fixed
 * categorical colours; everything else folds into a neutral "Other" slice so
 * no colour has to be generated. A legend with amounts doubles as the table view.
 * `data` comes from getExpensesByCategory().
 */
export default function CategoryDonut({ data, currency }) {
  const theme = useChartTheme();
  const total = data.reduce((sum, d) => sum + d.amount, 0);

  const top = data.slice(0, MAX_SLICES);
  const rest = data.slice(MAX_SLICES);
  const slices = top.map((d, i) => ({ name: d.category, value: d.amount, percent: d.percent, fill: theme.series[i] }));
  if (rest.length) {
    slices.push({
      name: rest.length === 1 ? rest[0].category : `${rest.length} other categories`,
      value: rest.reduce((s, d) => s + d.amount, 0),
      percent: rest.reduce((s, d) => s + d.percent, 0),
      fill: theme.other,
    });
  }

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row lg:flex-col">
      <div className="relative h-44 w-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="value"
              nameKey="name"
              innerRadius="64%"
              outerRadius="100%"
              stroke={theme.surface}
              strokeWidth={2}
              startAngle={90}
              endAngle={-270}
              isAnimationActive
            />
            <Tooltip content={<ChartTooltip currency={currency} hideLabel />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xs text-gray-500 dark:text-gray-400">Total spent</span>
          <span className="text-base font-semibold text-gray-900 tabular-nums dark:text-gray-100">
            {formatCurrency(total, currency, { compact: total >= 100000 })}
          </span>
        </div>
      </div>

      <ul className="w-full min-w-0 flex-1 space-y-2.5">
        {slices.map((s) => (
          <li key={s.name} className="flex items-center gap-2.5 text-sm">
            <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: s.fill }} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-gray-600 dark:text-gray-300">{s.name}</span>
            <span className="text-xs text-gray-500 tabular-nums dark:text-gray-400">{formatPercent(s.percent)}</span>
            <span className="w-24 text-right font-medium text-gray-900 tabular-nums dark:text-gray-100">
              {formatCurrency(s.value, currency)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
