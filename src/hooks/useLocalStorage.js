import { useEffect, useRef, useState } from 'react';
import { readStorage, writeStorage } from '../utils/storage.js';

const resolve = (v) => (typeof v === 'function' ? v() : v);

/**
 * React state that is persisted to LocalStorage as JSON.
 *
 * @param {string} key
 * @param {object} options
 * @param {*} options.initialValue   used when the key does not exist yet (first launch)
 * @param {*} options.fallbackValue  used when stored data is corrupted / invalid
 * @param {(raw: unknown) => ({ value: any, repaired: boolean } | null)} [options.sanitize]
 *        validates parsed data; return null if it is unusable
 *
 * @returns {[value, setValue, { loadStatus: 'ok'|'missing'|'corrupted'|'repaired', error: unknown }]}
 *
 * Every state change is written back immediately (in an effect after render).
 * Changes made in other tabs are picked up through the `storage` event.
 */
export function useLocalStorage(key, { initialValue, fallbackValue = initialValue, sanitize } = {}) {
  const [initial] = useState(() => {
    const result = readStorage(key);
    if (result.status === 'missing') return { value: resolve(initialValue), loadStatus: 'missing' };
    if (result.status === 'corrupted') return { value: resolve(fallbackValue), loadStatus: 'corrupted' };
    if (!sanitize) return { value: result.value, loadStatus: 'ok' };
    const clean = sanitize(result.value);
    if (!clean) return { value: resolve(fallbackValue), loadStatus: 'corrupted' };
    return { value: clean.value, loadStatus: clean.repaired ? 'repaired' : 'ok' };
  });

  const [value, setValue] = useState(initial.value);
  const [error, setError] = useState(null);

  // Persist on every change.
  useEffect(() => {
    const result = writeStorage(key, value);
    setError(result.ok ? null : result.error);
  }, [key, value]);

  // Keep multiple open tabs in sync.
  const sanitizeRef = useRef(sanitize);
  sanitizeRef.current = sanitize;
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== key || event.newValue === null) return;
      try {
        const parsed = JSON.parse(event.newValue);
        const clean = sanitizeRef.current ? sanitizeRef.current(parsed) : { value: parsed };
        if (clean) setValue(clean.value);
      } catch {
        /* ignore malformed external writes */
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);

  return [value, setValue, { loadStatus: initial.loadStatus, error }];
}
