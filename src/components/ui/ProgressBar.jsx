const BAR = {
  ok: 'bg-emerald-500',
  warning: 'bg-amber-500',
  exceeded: 'bg-red-500',
};

export default function ProgressBar({ percent, status = 'ok', label, size = 'md' }) {
  const width = Math.min(Math.max(percent, 0), 100);
  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800 ${size === 'sm' ? 'h-1.5' : 'h-2.5'}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(Math.min(percent, 999))}
      aria-label={label}
    >
      <div className={`h-full rounded-full transition-[width] duration-500 ${BAR[status]}`} style={{ width: `${width}%` }} />
    </div>
  );
}
