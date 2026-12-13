import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useChartTheme } from '../../hooks/useChartTheme.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { ChartLegend, ChartTooltip, axisTick } from './ChartParts.jsx';

/**
 * Running total of spending through the month, with last month as a dashed
 * comparison line and the overall budget as a reference line.
 * `data`: [{ day, current, previous }]
 */
export default function CumulativeSpendingChart({ data, budget, currency, monthLabel, height = 240 }) {
  const theme = useChartTheme();
  const legend = [
    { label: 'This month', color: theme.expense },
    { label: 'Last month', color: theme.comparison, dashed: true },
  ];
  if (budget) legend.push({ label: 'Monthly budget', color: theme.budget, dashed: true, dash: '6 3' });

  return (
    <div>
      <ChartLegend items={legend} />
      <div style={{ height }} className="mt-3">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={theme.expense} stopOpacity={0.22} />
                <stop offset="100%" stopColor={theme.expense} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={theme.grid} />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={{ stroke: theme.axis }}
              tick={axisTick(theme)}
              interval="preserveStartEnd"
              minTickGap={24}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={axisTick(theme)}
              width={62}
              domain={[0, (dataMax) => Math.max(dataMax, budget ?? 0) * 1.08 || 100]}
              tickFormatter={(v) => formatCurrency(v, currency, { compact: true })}
            />
            <Tooltip
              cursor={{ stroke: theme.axis, strokeWidth: 1 }}
              content={<ChartTooltip currency={currency} labelFormatter={(day) => `${monthLabel} · day ${day}`} />}
            />
            {budget ? (
              <ReferenceLine y={budget} stroke={theme.budget} strokeDasharray="6 3" strokeWidth={1.5} ifOverflow="extendDomain" />
            ) : null}
            <Line
              type="monotone"
              dataKey="previous"
              name="Last month"
              stroke={theme.comparison}
              strokeWidth={2}
              strokeDasharray="4 3"
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: theme.surface }}
            />
            <Area
              type="monotone"
              dataKey="current"
              name="This month"
              stroke={theme.expense}
              strokeWidth={2}
              fill="url(#spendFill)"
              dot={false}
              activeDot={{ r: 4.5, strokeWidth: 2, stroke: theme.surface }}
              connectNulls={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
