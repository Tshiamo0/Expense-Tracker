const HEADERS = ['Date', 'Description', 'Type', 'Category', 'Amount', 'Currency', 'Notes', 'Source', 'ID'];

/** Quote a CSV cell and neutralise spreadsheet formula injection (=, +, -, @). */
function escapeCell(value, { text = true } = {}) {
  let str = value == null ? '' : String(value);
  if (text && /^[=+\-@\t\r]/.test(str)) str = `'${str}`;
  return /[",\r\n]/.test(str) || str !== str.trim() ? `"${str.replace(/"/g, '""')}"` : str;
}

export function transactionsToCSV(transactions, currency) {
  const rows = transactions.map((t) =>
    [
      escapeCell(t.date, { text: false }),
      escapeCell(t.description),
      escapeCell(t.type === 'income' ? 'Income' : 'Expense'),
      escapeCell(t.category),
      escapeCell(t.amount.toFixed(2), { text: false }),
      escapeCell(currency),
      escapeCell(t.notes),
      escapeCell(t.isSample ? 'Sample' : 'User'),
      escapeCell(t.id),
    ].join(','),
  );
  return [HEADERS.join(','), ...rows].join('\r\n');
}

/** Trigger a browser download. A UTF-8 BOM keeps Excel happy with symbols like ₦ or €. */
export function downloadCSV(content, filename) {
  const blob = new Blob(['﻿', content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportTransactions(transactions, currency, filename) {
  downloadCSV(transactionsToCSV(transactions, currency), filename);
}
