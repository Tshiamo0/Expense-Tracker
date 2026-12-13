import { Menu, Moon, Plus, Settings, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import Button from './ui/Button.jsx';

const iconButton =
  'inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100';

export default function Navbar({ title, description, onOpenMenu }) {
  const { settings, updateSettings, openTransactionForm } = useApp();
  const isDark = settings.theme === 'dark';

  return (
    <header className="sticky top-0 z-20 border-b border-gray-200/80 bg-white/85 backdrop-blur-md dark:border-gray-800 dark:bg-gray-950/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button type="button" onClick={onOpenMenu} className={`${iconButton} -ml-1 lg:hidden`} aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold text-gray-900 dark:text-gray-100">{title}</h1>
          {description && <p className="hidden truncate text-xs text-gray-500 sm:block dark:text-gray-400">{description}</p>}
        </div>

        <Button icon={Plus} onClick={() => openTransactionForm()} className="max-sm:w-9 max-sm:px-0" aria-label="Add transaction">
          <span className="hidden sm:inline">Add transaction</span>
        </Button>
        <button
          type="button"
          className={iconButton}
          onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Light mode' : 'Dark mode'}
        >
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
        <a href="#/settings" className={iconButton} aria-label="Settings" title="Settings">
          <Settings className="h-5 w-5" />
        </a>
      </div>
    </header>
  );
}
