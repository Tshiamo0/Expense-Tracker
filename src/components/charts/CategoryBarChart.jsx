import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useChartTheme } from '../../hooks/useChartTheme.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { ChartTooltip, axisTick } from './ChartParts.jsx';

/**
 * Horizontal bars comparing spend across every category (one hue: this is a
 * magnitude comparison, not identity). `data` from getExpensesByCategory().
 */
export default function CategoryBarChart({ data, currency }) {
  const theme = useChartTheme();
  const height = data.length * 38 + 32;

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 12, left: 0, bottom: 0 }} barCategoryGap={8}>
          <CartesianGrid horizontal={false} stroke={theme.grid} />
          <XAxis
            type="number"
            tickLine={false}
            axisLine={false}
            tick={axisTick(theme)}
            tickFormatter={(v) => formatCurrency(v, currency, { compact: true })}
          />
          <YAxis
            type="category"
            dataKey="category"
            tickLine={false}
            axisLine={{ stroke: theme.axis }}
            tick={axisTick(theme)}
            width={124}
          />
          <Tooltip cursor={{ fill: theme.cursor }} content={<ChartTooltip currency={currency} />} />
          <Bar dataKey="amount" name="Spent" fill={theme.primary} radius={[0, 4, 4, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
