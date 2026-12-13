import { useCallback, useEffect, useRef, useState } from 'react';
import { createId } from '../utils/id.js';

const DURATION = { success: 3500, info: 4000, warning: 6000, error: 7000 };

export function useToasts() {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
  }, []);

  const notify = useCallback(
    (message, type = 'success') => {
      const id = createId();
      setToasts((list) => [...list.slice(-3), { id, message, type }]);
      timers.current.set(id, setTimeout(() => dismiss(id), DURATION[type] ?? 4000));
    },
    [dismiss],
  );

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  return { toasts, notify, dismiss };
}
