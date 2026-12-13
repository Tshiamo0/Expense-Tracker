import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useChartTheme } from '../../hooks/useChartTheme.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { formatMonth } from '../../utils/date.js';
import { ChartLegend, ChartTooltip, axisTick } from './ChartParts.jsx';

/** Grouped monthly bars: income vs expenses. `data` from getMonthlySeries(). */
export default function IncomeExpenseChart({ data, currency, height = 260 }) {
  const theme = useChartTheme();
  const monthByLabel = Object.fromEntries(data.map((d) => [d.label, d.key]));

  return (
    <div>
      <ChartLegend
        items={[
          { label: 'Income', color: theme.income },
          { label: 'Expenses', color: theme.expense },
        ]}
      />
      <div style={{ height }} className="mt-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={2} barCategoryGap="24%" margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={theme.grid} />
            <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: theme.axis }} tick={axisTick(theme)} />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={axisTick(theme)}
              width={62}
              tickFormatter={(v) => formatCurrency(v, currency, { compact: true })}
            />
            <Tooltip
              cursor={{ fill: theme.cursor }}
              content={
                <ChartTooltip currency={currency} labelFormatter={(label) => formatMonth(monthByLabel[label] ?? label)} />
              }
            />
            <Bar dataKey="income" name="Income" fill={theme.income} radius={[4, 4, 0, 0]} maxBarSize={26} />
            <Bar dataKey="expense" name="Expenses" fill={theme.expense} radius={[4, 4, 0, 0]} maxBarSize={26} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
