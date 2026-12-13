import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useChartTheme } from '../../hooks/useChartTheme.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { formatMonth } from '../../utils/date.js';
import { ChartLegend, ChartTooltip, axisTick } from './ChartParts.jsx';

/** Monthly expense totals over time with the period average as a reference. */
export default function SpendingTrendChart({ data, currency, selectedKey, height = 260 }) {
  const theme = useChartTheme();
  const average = data.length ? data.reduce((s, d) => s + d.expense, 0) / data.length : 0;
  const monthByLabel = Object.fromEntries(data.map((d) => [d.label, d.key]));
  const selectedLabel = data.find((d) => d.key === selectedKey)?.label;

  return (
    <div>
      <ChartLegend
        items={[
          { label: 'Expenses', color: theme.expense },
          { label: `Average ${formatCurrency(average, currency)}`, color: theme.budget, dashed: true, dash: '6 3' },
        ]}
      />
      <div style={{ height }} className="mt-3">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={theme.expense} stopOpacity={0.2} />
                <stop offset="100%" stopColor={theme.expense} stopOpacity={0.02} />
              </linearGradient>
            </defs>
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
              cursor={{ stroke: theme.axis, strokeWidth: 1 }}
              content={
                <ChartTooltip currency={currency} labelFormatter={(label) => formatMonth(monthByLabel[label] ?? label)} />
              }
            />
            {selectedLabel && <ReferenceLine x={selectedLabel} stroke={theme.axis} strokeWidth={1} />}
            <ReferenceLine y={average} stroke={theme.budget} strokeDasharray="6 3" strokeWidth={1.5} />
            <Area
              type="monotone"
              dataKey="expense"
              name="Expenses"
              stroke={theme.expense}
              strokeWidth={2}
              fill="url(#trendFill)"
              dot={{ r: 3.5, fill: theme.expense, stroke: theme.surface, strokeWidth: 2 }}
              activeDot={{ r: 5, strokeWidth: 2, stroke: theme.surface }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
