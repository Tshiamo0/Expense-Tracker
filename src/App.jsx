import { Suspense, lazy, useCallback, useState } from 'react';
import { AppProvider } from './context/AppContext.jsx';
import { useHashRoute } from './hooks/useHashRoute.js';
import { DEFAULT_ROUTE, NAV_ITEMS, ROUTES } from './data/navigation.js';
import Sidebar, { MobileNav } from './components/Sidebar.jsx';
import Navbar from './components/Navbar.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import TransactionFormModal from './components/TransactionFormModal.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import ToastContainer from './components/ToastContainer.jsx';
import { PageLoader } from './components/ui/Spinner.jsx';

// Pages are code-split; the charting library only loads when a chart page is opened.
const PAGES = {
  dashboard: lazy(() => import('./pages/Dashboard.jsx')),
  transactions: lazy(() => import('./pages/Transactions.jsx')),
  budgets: lazy(() => import('./pages/Budgets.jsx')),
  reports: lazy(() => import('./pages/Reports.jsx')),
  settings: lazy(() => import('./pages/Settings.jsx')),
};

function Shell() {
  const { route } = useHashRoute(ROUTES, DEFAULT_ROUTE);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const page = NAV_ITEMS.find((item) => item.id === route);
  const Page = PAGES[route];

  return (
    <div className="min-h-dvh bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        Skip to content
      </a>
      <Sidebar current={route} />
      <MobileNav open={menuOpen} current={route} onClose={closeMenu} />

      <div className="lg:pl-64">
        <Navbar title={page.label} description={page.description} onOpenMenu={() => setMenuOpen(true)} />
        <main id="main" tabIndex={-1} className="mx-auto max-w-7xl px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8">
          <ErrorBoundary key={route}>
            <Suspense fallback={<PageLoader />}>
              <Page />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>

      <TransactionFormModal />
      <ConfirmDialog />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <Shell />
      </AppProvider>
    </ErrorBoundary>
  );
}
