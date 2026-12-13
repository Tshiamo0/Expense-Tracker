const TONES = {
  neutral: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  positive: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
  negative: 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400',
  info: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
};

const VALUE_TONES = {
  neutral: 'text-gray-900 dark:text-gray-50',
  positive: 'text-gray-900 dark:text-gray-50',
  negative: 'text-red-600 dark:text-red-400',
  info: 'text-gray-900 dark:text-gray-50',
};

export default function SummaryCard({ label, value, icon: Icon, tone = 'neutral', valueTone, hint }) {
  return (
    <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
        {Icon && (
          <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${TONES[tone]}`}>
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
        )}
      </div>
      <p className={`mt-3 truncate text-2xl font-semibold tracking-tight ${VALUE_TONES[valueTone ?? tone]}`}>{value}</p>
      {hint && <div className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{hint}</div>}
    </div>
  );
}
