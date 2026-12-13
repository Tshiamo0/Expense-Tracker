import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppContext } from './appContextObject.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { useToasts } from '../hooks/useToasts.js';
import { STORAGE_KEYS, isStorageAvailable } from '../utils/storage.js';
import {
  DEFAULT_BUDGETS,
  DEFAULT_SETTINGS,
  sanitizeBudgets,
  sanitizeSettings,
  sanitizeTransactions,
} from '../utils/validation.js';
import { SAMPLE_BUDGETS, generateSampleTransactions } from '../data/sampleData.js';
import { createId } from '../utils/id.js';
import { roundMoney } from '../utils/calculations.js';


/**
 * Single source of truth for the app. LocalStorage is the only persistence:
 *   expense_tracker_transactions  → Transaction[]
 *   expense_tracker_budgets       → { overall: number|null, categories: { [category]: number } }
 *   expense_tracker_settings      → { currency: string, theme: 'light'|'dark' }
 *
 * On first launch (keys missing) sample transactions and budgets are seeded.
 */
export function AppProvider({ children }) {
  const [transactions, setTransactions, txMeta] = useLocalStorage(STORAGE_KEYS.transactions, {
    initialValue: () => generateSampleTransactions(),
    fallbackValue: [],
    sanitize: sanitizeTransactions,
  });
  const [budgets, setBudgets, budgetMeta] = useLocalStorage(STORAGE_KEYS.budgets, {
    initialValue: SAMPLE_BUDGETS,
    fallbackValue: DEFAULT_BUDGETS,
    sanitize: sanitizeBudgets,
  });
  const [settings, setSettings, settingsMeta] = useLocalStorage(STORAGE_KEYS.settings, {
    initialValue: DEFAULT_SETTINGS,
    fallbackValue: DEFAULT_SETTINGS,
    sanitize: sanitizeSettings,
  });

  const { toasts, notify, dismiss } = useToasts();
  const [storageAvailable] = useState(isStorageAvailable);

  // Shared modal state: transaction form + confirmation dialog.
  const [form, setForm] = useState({ open: false, transaction: null, defaultType: 'expense' });
  const [confirmState, setConfirmState] = useState(null);

  /* ---------------- Load / save diagnostics ---------------- */
  const reportedLoad = useRef(false);
  useEffect(() => {
    if (reportedLoad.current) return;
    reportedLoad.current = true;
    if (!storageAvailable) {
      notify('Browser storage is unavailable (private mode?). Changes will be lost on refresh.', 'error');
      return;
    }
    const metas = [txMeta, budgetMeta, settingsMeta];
    if (metas.some((m) => m.loadStatus === 'corrupted')) {
      notify('Some saved data was unreadable and has been reset to safe defaults.', 'warning');
    } else if (metas.some((m) => m.loadStatus === 'repaired')) {
      notify('Some invalid saved entries were skipped or repaired.', 'warning');
    }
  }, [storageAvailable, txMeta, budgetMeta, settingsMeta, notify]);

  const saveError = txMeta.error || budgetMeta.error || settingsMeta.error;
  useEffect(() => {
    if (saveError && storageAvailable) notify('Could not save to browser storage. It may be full.', 'error');
  }, [saveError, storageAvailable, notify]);

  /* ---------------- Theme ---------------- */
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', settings.theme === 'dark');
    root.style.colorScheme = settings.theme;
  }, [settings.theme]);

  /* ---------------- Transactions ---------------- */
  const addTransaction = useCallback(
    (input) => {
      const now = new Date().toISOString();
      const transaction = {
        id: createId(),
        description: input.description,
        amount: roundMoney(input.amount),
        type: input.type,
        category: input.category,
        date: input.date,
        notes: input.notes ?? '',
        isSample: false,
        createdAt: now,
      };
      setTransactions((list) => [transaction, ...list]);
      notify(`${input.type === 'income' ? 'Income' : 'Expense'} added.`);
      return transaction;
    },
    [setTransactions, notify],
  );

  const updateTransaction = useCallback(
    (id, input) => {
      setTransactions((list) =>
        list.map((t) =>
          t.id === id
            ? {
                ...t,
                ...input,
                amount: roundMoney(input.amount),
                // Once edited, a sample entry becomes the user's own data.
                isSample: false,
                updatedAt: new Date().toISOString(),
              }
            : t,
        ),
      );
      notify('Transaction updated.');
    },
    [setTransactions, notify],
  );

  const deleteTransaction = useCallback(
    (id) => {
      setTransactions((list) => list.filter((t) => t.id !== id));
      notify('Transaction deleted.');
    },
    [setTransactions, notify],
  );

  /* ---------------- Budgets ---------------- */
  const setOverallBudget = useCallback(
    (amount) => {
      setBudgets((b) => ({ ...b, overall: amount ? roundMoney(amount) : null }));
      notify(amount ? 'Monthly budget saved.' : 'Monthly budget removed.');
    },
    [setBudgets, notify],
  );

  const setCategoryBudget = useCallback(
    (category, amount) => {
      setBudgets((b) => ({ ...b, categories: { ...b.categories, [category]: roundMoney(amount) } }));
      notify(`Budget for ${category} saved.`);
    },
    [setBudgets, notify],
  );

  const removeCategoryBudget = useCallback(
    (category) => {
      setBudgets((b) => {
        const { [category]: _removed, ...rest } = b.categories;
        return { ...b, categories: rest };
      });
      notify(`Budget for ${category} removed.`);
    },
    [setBudgets, notify],
  );

  /* ---------------- Settings & data management ---------------- */
  const updateSettings = useCallback((patch) => setSettings((s) => ({ ...s, ...patch })), [setSettings]);

  const removeSampleData = useCallback(() => {
    setTransactions((list) => list.filter((t) => !t.isSample));
    notify('Sample transactions removed.');
  }, [setTransactions, notify]);

  const resetSampleData = useCallback(() => {
    setTransactions((list) => {
      const userData = list.filter((t) => !t.isSample);
      return [...userData, ...generateSampleTransactions()];
    });
    setBudgets(SAMPLE_BUDGETS);
    notify('Sample data restored. Your own transactions were kept.');
  }, [setTransactions, setBudgets, notify]);

  const clearAllData = useCallback(() => {
    // Keys are rewritten as empty (rather than deleted) so sample data is not
    // re-seeded on the next visit.
    setTransactions([]);
    setBudgets(DEFAULT_BUDGETS);
    setSettings(DEFAULT_SETTINGS);
    notify('All application data cleared.');
  }, [setTransactions, setBudgets, setSettings, notify]);

  /* ---------------- UI helpers ---------------- */
  const openTransactionForm = useCallback((transaction = null, defaultType = 'expense') => {
    setForm({ open: true, transaction, defaultType });
  }, []);
  const closeTransactionForm = useCallback(() => setForm((f) => ({ ...f, open: false })), []);

  const confirm = useCallback((options) => setConfirmState(options), []);
  const closeConfirm = useCallback(() => setConfirmState(null), []);

  const requestDeleteTransaction = useCallback(
    (transaction) =>
      confirm({
        title: 'Delete transaction?',
        message: `"${transaction.description}" will be permanently removed. This cannot be undone.`,
        confirmLabel: 'Delete',
        tone: 'danger',
        onConfirm: () => deleteTransaction(transaction.id),
      }),
    [confirm, deleteTransaction],
  );

  const value = useMemo(
    () => ({
      transactions,
      budgets,
      settings,
      currency: settings.currency,
      storageAvailable,
      hasSampleData: transactions.some((t) => t.isSample),
      addTransaction,
      updateTransaction,
      deleteTransaction,
      requestDeleteTransaction,
      setOverallBudget,
      setCategoryBudget,
      removeCategoryBudget,
      updateSettings,
      removeSampleData,
      resetSampleData,
      clearAllData,
      form,
      openTransactionForm,
      closeTransactionForm,
      confirmState,
      confirm,
      closeConfirm,
      toasts,
      notify,
      dismissToast: dismiss,
    }),
    [
      transactions,
      budgets,
      settings,
      storageAvailable,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      requestDeleteTransaction,
      setOverallBudget,
      setCategoryBudget,
      removeCategoryBudget,
      updateSettings,
      removeSampleData,
      resetSampleData,
      clearAllData,
      form,
      openTransactionForm,
      closeTransactionForm,
      confirmState,
      confirm,
      closeConfirm,
      toasts,
      notify,
      dismiss,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside <AppProvider>');
  return context;
}
