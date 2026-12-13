# Pula Ledger: Personal Expense Tracker

A responsive personal finance tracker for recording income and expenses, setting monthly budgets and reviewing reports. Everything runs in the browser, and all data is stored in **LocalStorage**. There is no backend, no account and no external API.

Built with React 19, Vite, Tailwind CSS v4, Recharts and Lucide icons.

## Getting started

You need **Node.js 20 or newer**.

```bash
npm install       # install dependencies
npm run dev       # start the dev server at http://localhost:5173
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

On first launch, about six months of sample transactions and budgets are loaded so you can see how the dashboard works. Sample entries carry a **Sample** badge. You can remove them from the banner or under **Settings → Remove sample data**.

## Features

| Area | What it does |
|---|---|
| **Dashboard** | Shows total balance, income, expenses and this month's savings. It also has an income vs expenses chart (6 months), a spending-by-category donut, cumulative spending this month compared with last month and the budget, budget progress, and recent transactions. |
| **Transactions** | Add, edit and delete transactions (deleting asks for confirmation). You can search by description, filter by type, category and date (preset or custom range), and sort by newest, oldest, highest or lowest. Results are paginated, and the filtered list can be exported to CSV. |
| **Budgets** | Set an overall monthly budget and per-category budgets, then see spent and remaining amounts with progress bars. A *Near limit* warning appears at 80% and an *Over budget* warning above 100%. You can view any past month. |
| **Reports** | Pick any month to see its income, expenses, savings and savings rate compared with the previous month. Includes expenses by category (chart and table), the monthly spending trend, income vs expenses, and a month-by-month comparison table. |
| **Settings** | Choose the currency (default **BWP, P**) and light or dark mode. You can also export to CSV, remove or reset sample data, and clear all data (with confirmation). |

Currency changes only the symbol shown. Amounts are not converted.

## Data storage

| Key | Contents |
|---|---|
| `expense_tracker_transactions` | `[{ id, description, amount, type, category, date, notes, isSample, createdAt, updatedAt? }]` |
| `expense_tracker_budgets` | `{ overall: number \| null, categories: { [category]: number } }` |
| `expense_tracker_settings` | `{ currency, theme }` |

- Every create, update or delete is written to LocalStorage straight away. Other open tabs pick up the change too.
- Loaded data is validated. If JSON is corrupted, the app falls back to safe defaults. Invalid individual entries are skipped and a warning toast appears. If storage is unavailable (for example in some private browsing modes), you are told that changes won't be saved.
- *Clear all data* writes empty values instead of deleting the keys, so sample data does not come back on the next visit.

## Project structure

```
src/
  App.jsx                 shell: layout, hash routing, lazy-loaded pages
  main.jsx
  index.css               Tailwind setup, class-based dark mode
  context/
    AppContext.jsx        app state + actions (transactions, budgets, settings)
    appContextObject.js
  hooks/
    useLocalStorage.js    persisted state with validation + cross-tab sync
    useHashRoute.js       minimal router (#/dashboard, #/transactions, ...)
    useToasts.js
    useChartTheme.js      chart colours for light/dark
  utils/
    storage.js            safe read/write wrappers for LocalStorage
    calculations.js       totals, monthly series, category breakdowns, budget status
    formatCurrency.js     currencies + formatting
    validation.js         form validation + sanitisers for stored data
    filters.js            search/filter/sort for transactions
    csv.js                CSV export (escaping + formula-injection guard)
    date.js, id.js
  data/
    categories.js         income/expense categories + icons
    sampleData.js         sample transactions and budgets
    navigation.js
  components/
    Sidebar, Navbar, SummaryCard, TransactionForm(+Modal), TransactionTable,
    BudgetCard, MonthPicker, ConfirmDialog, ToastContainer, ErrorBoundary, ...
    charts/               IncomeExpenseChart, CategoryDonut, CumulativeSpendingChart,
                          SpendingTrendChart, CategoryBarChart, ChartParts
    ui/                   Button, Card, Field, Modal, ProgressBar, EmptyState, ...
  pages/
    Dashboard, Transactions, Budgets, Reports, Settings
```

## Notes

- All money arithmetic is done in integer cents, so totals don't pick up floating-point rounding errors.
- Editing a sample transaction turns it into your own data, so *Remove sample data* will no longer delete it.
- Transaction dates can't be in the future, and amounts must be greater than zero with at most two decimal places.
