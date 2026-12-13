import { useEffect } from 'react';
import { Lock, X } from 'lucide-react';
import { NAV_ITEMS } from '../data/navigation.js';

function Brand() {
  return (
    <a href="#/dashboard" className="flex items-center gap-2.5 rounded-lg px-1 focus-visible:outline-2 focus-visible:outline-emerald-600">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-base font-bold text-white shadow-sm">
        P
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-semibold text-gray-900 dark:text-gray-100">Pula Ledger</span>
        <span className="block text-xs text-gray-500 dark:text-gray-400">Personal finance</span>
      </span>
    </a>
  );
}

function NavLinks({ current, onNavigate }) {
  return (
    <nav aria-label="Main" className="mt-8 flex-1">
      <ul className="space-y-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = id === current;
          return (
            <li key={id}>
              <a
                href={`#/${id}`}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800/70 dark:hover:text-gray-100'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function PrivacyNote() {
  return (
    <div className="rounded-xl bg-gray-50 p-3.5 text-xs text-gray-500 dark:bg-gray-800/60 dark:text-gray-400">
      <p className="flex items-center gap-1.5 font-medium text-gray-700 dark:text-gray-300">
        <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Private by design
      </p>
      <p className="mt-1 leading-relaxed">Your data is stored only in this browser. Nothing is sent to a server.</p>
    </div>
  );
}

function Credit() {
  return (
    <p className="mt-4 px-1 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
      Designed &amp; Developed by{' '}
      <span className="whitespace-nowrap font-medium text-gray-700 dark:text-gray-300">Tshiamo Mokete</span>
    </p>
  );
}

/** Fixed sidebar for large screens. */
export default function Sidebar({ current }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-gray-200/80 bg-white px-4 py-6 lg:flex dark:border-gray-800 dark:bg-gray-900">
      <Brand />
      <NavLinks current={current} />
      <PrivacyNote />
      <Credit />
    </aside>
  );
}

/** Slide-in drawer for phones and tablets. */
export function MobileNav({ open, current, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <div className={`fixed inset-0 z-40 lg:hidden ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        className={`absolute inset-0 bg-gray-950/50 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />
      <aside
        className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white px-4 py-6 shadow-xl transition-transform duration-200 dark:bg-gray-900 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        inert={!open}
      >
        <div className="flex items-center justify-between">
          <Brand />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <NavLinks current={current} onNavigate={onClose} />
        <PrivacyNote />
        <Credit />
      </aside>
    </div>
  );
}
