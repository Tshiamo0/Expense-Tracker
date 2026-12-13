import { FlaskConical } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import Button from './ui/Button.jsx';

export default function SampleDataBanner() {
  const { hasSampleData, transactions, confirm, removeSampleData } = useApp();
  if (!hasSampleData) return null;
  const count = transactions.filter((t) => t.isSample).length;

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 sm:flex-row sm:items-center dark:border-blue-500/20 dark:bg-blue-500/5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
        <FlaskConical className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
      <div className="flex-1 text-sm">
        <p className="font-medium text-blue-900 dark:text-blue-200">You're exploring with sample data</p>
        <p className="text-blue-800/80 dark:text-blue-300/80">
          {count} example transactions are marked <strong>Sample</strong>. Remove them when you're ready to track
          your own finances.
        </p>
      </div>
      <Button
        variant="secondary"
        size="sm"
        onClick={() =>
          confirm({
            title: 'Remove sample data?',
            message: `All ${count} sample transactions will be removed. Transactions you added yourself are kept.`,
            confirmLabel: 'Remove sample data',
            tone: 'danger',
            onConfirm: removeSampleData,
          })
        }
      >
        Remove sample data
      </Button>
    </div>
  );
}
