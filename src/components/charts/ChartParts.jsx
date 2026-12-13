import { formatCurrency } from '../../utils/formatCurrency.js';

/** Hover tooltip shared by every chart. Text stays in text colours; a swatch carries identity. */
export function ChartTooltip({ active, payload, label, currency, labelFormatter, hideLabel = false }) {
  if (!active || !payload?.length) return null;
  const rows = payload.filter((p) => p.value != null);
  if (!rows.length) return null;
  return (
    <div className="min-w-36 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-gray-700 dark:bg-gray-900">
      {!hideLabel && label != null && (
        <p className="mb-1.5 font-medium text-gray-900 dark:text-gray-100">
          {labelFormatter ? labelFormatter(label, payload) : label}
        </p>
      )}
      <div className="space-y-1">
        {rows.map((p) => (
          <div key={`${p.dataKey}-${p.name}`} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ background: p.payload?.fill ?? p.color ?? p.fill }}
                aria-hidden="true"
              />
              {p.name}
            </span>
            <span className="font-medium text-gray-900 tabular-nums dark:text-gray-100">
              {formatCurrency(p.value, currency)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** HTML legend placed above the plot. `dashed` renders a line key instead of a block. */
export function ChartLegend({ items }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          {item.dashed ? (
            <svg width="16" height="4" aria-hidden="true">
              <line x1="0" y1="2" x2="16" y2="2" stroke={item.color} strokeWidth="2" strokeDasharray={item.dash ?? "4 3"} />
            </svg>
          ) : (
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: item.color }} aria-hidden="true" />
          )}
          {item.label}
        </li>
      ))}
    </ul>
  );
}

export const axisTick = (theme) => ({ fill: theme.text, fontSize: 12 });
