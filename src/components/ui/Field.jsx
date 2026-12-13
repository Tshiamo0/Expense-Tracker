import { useId } from 'react';

export const inputClass =
  'block w-full rounded-lg border bg-white px-3 py-2 text-sm text-gray-900 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60 dark:bg-gray-950 dark:text-gray-100 dark:placeholder:text-gray-500';

export const borderClass = (hasError) =>
  hasError
    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500/70'
    : 'border-gray-200 dark:border-gray-700';

/**
 * Label + control + error/hint wrapper. `children` is a render function
 * receiving the ids needed for accessible wiring.
 */
export default function Field({ label, error, hint, required, className = '', children }) {
  const id = useId();
  const messageId = `${id}-message`;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
          {required && (
            <span className="ml-0.5 text-red-500" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error || hint ? messageId : undefined,
      })}
      {error ? (
        <p id={messageId} className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
