import { Database, Download, FlaskConical, Moon, RotateCcw, Sun, Trash2, TriangleAlert } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { CURRENCIES, formatCurrency } from '../utils/formatCurrency.js';
import { exportTransactions } from '../utils/csv.js';
import { STORAGE_KEYS, getStoredSize } from '../utils/storage.js';
import { sortTransactions } from '../utils/filters.js';
import { todayISO } from '../utils/date.js';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import SegmentedControl from '../components/ui/SegmentedControl.jsx';
import Field, { inputClass } from '../components/ui/Field.jsx';

function SettingRow({ icon: Icon, title, description, children, danger = false }) {
  return (
    <div className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex gap-3">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            danger
              ? 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
          }`}
        >
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{title}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
        </div>
      </div>
      <div className="shrink-0 sm:pl-4">{children}</div>
    </div>
  );
}

const formatBytes = (bytes) => (bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`);

export default function Settings() {
  const {
    transactions,
    settings,
    currency,
    updateSettings,
    hasSampleData,
    removeSampleData,
    resetSampleData,
    clearAllData,
    confirm,
    notify,
    storageAvailable,
  } = useApp();

  const sampleCount = transactions.filter((t) => t.isSample).length;
  const userCount = transactions.length - sampleCount;

  const handleExport = () => {
    exportTransactions(sortTransactions(transactions, 'newest'), currency, `expense-tracker-${todayISO()}.csv`);
    notify(`Exported ${transactions.length} transactions to CSV.`);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card title="Preferences" subtitle="Saved in this browser and applied instantly">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Currency"
            hint={`Preview: ${formatCurrency(1234.5, currency)}. Changes the display symbol only; amounts are not converted.`}
          >
            {(a11y) => (
              <select
                {...a11y}
                value={settings.currency}
                onChange={(e) => {
                  updateSettings({ currency: e.target.value });
                  notify(`Currency set to ${e.target.value}.`);
                }}
                className={`${inputClass} border-gray-200 dark:border-gray-700`}
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.symbol}){c.code === 'BWP' ? ' · default' : ''}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <div>
            <p className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">Appearance</p>
            <SegmentedControl
              label="Theme"
              className="w-full"
              value={settings.theme}
              onChange={(theme) => updateSettings({ theme })}
              options={[
                { value: 'light', label: 'Light', icon: Sun },
                { value: 'dark', label: 'Dark', icon: Moon },
              ]}
            />
          </div>
        </div>
      </Card>

      <Card title="Data management" subtitle={`${userCount} of your own transactions · ${sampleCount} sample`}>
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          <SettingRow icon={Download} title="Export transactions" description="Download every transaction as a CSV file.">
            <Button variant="secondary" icon={Download} onClick={handleExport} disabled={!transactions.length}>
              Export CSV
            </Button>
          </SettingRow>

          <SettingRow
            icon={FlaskConical}
            title="Remove sample data"
            description={hasSampleData ? `Delete the ${sampleCount} sample transactions. Yours are kept.` : 'No sample data present.'}
          >
            <Button
              variant="secondary"
              disabled={!hasSampleData}
              onClick={() =>
                confirm({
                  title: 'Remove sample data?',
                  message: `All ${sampleCount} sample transactions will be removed. Transactions you added yourself are kept.`,
                  confirmLabel: 'Remove sample data',
                  tone: 'danger',
                  onConfirm: removeSampleData,
                })
              }
            >
              Remove
            </Button>
          </SettingRow>

          <SettingRow
            icon={RotateCcw}
            title="Reset sample data"
            description="Restore the original sample transactions and budgets. Your own transactions are kept."
          >
            <Button
              variant="secondary"
              icon={RotateCcw}
              onClick={() =>
                confirm({
                  title: 'Reset sample data?',
                  message:
                    'Sample transactions will be restored to their original state and budgets replaced with the sample budgets. Your own transactions are not affected.',
                  confirmLabel: 'Reset sample data',
                  onConfirm: resetSampleData,
                })
              }
            >
              Reset
            </Button>
          </SettingRow>

          <SettingRow
            icon={Trash2}
            danger
            title="Clear all data"
            description="Permanently delete all transactions, budgets and settings from this browser."
          >
            <Button
              variant="danger-outline"
              icon={Trash2}
              onClick={() =>
                confirm({
                  title: 'Clear all application data?',
                  message: `This permanently deletes ${transactions.length} transactions, all budgets and your preferences. Export a CSV first if you want a copy. This cannot be undone.`,
                  confirmLabel: 'Yes, clear everything',
                  tone: 'danger',
                  onConfirm: clearAllData,
                })
              }
            >
              Clear all data
            </Button>
          </SettingRow>
        </div>
      </Card>

      <Card title="Storage" subtitle="Where your data lives">
        {!storageAvailable && (
          <p className="mb-4 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Browser storage is unavailable, so changes will not survive a refresh. Private browsing modes often cause this.
          </p>
        )}
        <div className="flex gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
            <Database className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1 text-sm">
            <p className="text-gray-500 dark:text-gray-400">
              Everything is stored in your browser's LocalStorage. Nothing is uploaded, and clearing your browser data will
              remove it.
            </p>
            <ul className="mt-3 space-y-1.5">
              {Object.values(STORAGE_KEYS).map((key) => (
                <li key={key} className="flex justify-between gap-3 font-mono text-xs text-gray-600 dark:text-gray-300">
                  <span className="truncate">{key}</span>
                  <span className="text-gray-400 tabular-nums">{formatBytes(getStoredSize(key))}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
