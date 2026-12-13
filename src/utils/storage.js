/**
 * Thin, defensive wrappers around window.localStorage.
 * Every function catches errors (private mode, quota exceeded, corrupted JSON)
 * so a storage problem can never crash the app.
 */

export const STORAGE_KEYS = {
  transactions: 'expense_tracker_transactions',
  budgets: 'expense_tracker_budgets',
  settings: 'expense_tracker_settings',
};

export function isStorageAvailable() {
  try {
    const probe = '__expense_tracker_probe__';
    window.localStorage.setItem(probe, probe);
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

/**
 * Read and JSON-parse a key.
 * @returns {{ status: 'ok' | 'missing' | 'corrupted', value?: unknown, error?: unknown }}
 */
export function readStorage(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return { status: 'missing' };
    return { status: 'ok', value: JSON.parse(raw) };
  } catch (error) {
    return { status: 'corrupted', error };
  }
}

/**
 * JSON-serialise and write a key. Skips the write when the stored string is
 * already identical (avoids redundant cross-tab storage events).
 * @returns {{ ok: boolean, error?: unknown }}
 */
export function writeStorage(key, value) {
  try {
    const serialised = JSON.stringify(value);
    if (window.localStorage.getItem(key) !== serialised) {
      window.localStorage.setItem(key, serialised);
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, error };
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

/** Approximate size in bytes of a stored key (UTF-16 → 2 bytes per char). */
export function getStoredSize(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? raw.length * 2 : 0;
  } catch {
    return 0;
  }
}
