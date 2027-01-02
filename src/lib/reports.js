import { getHoldingValuation } from './finance.js';

function escapeCsvCell(val) {
  const s = String(val ?? '');
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function downloadCsvFile(filename, headers, rows) {
  // UTF-8 BOM ensures Excel opens ₹ symbols cleanly
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map(row => row.map(escapeCsvCell).join(','))
  ];
  const csv = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportExpensesCsv(expenses, label = 'all') {
  const sorted = [...expenses].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  downloadCsvFile(
    `wealthflow-expenses-${label}.csv`,
    ['Date', 'Description', 'Category', 'Amount (INR)', 'Source'],
    sorted.map(e => [e.date || '', e.title || '', e.category || '', Number(e.amount) || 0, e.source || 'web'])
  );
}

export function exportIncomesCsv(incomes, label = 'all') {
  const sorted = [...incomes].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  downloadCsvFile(
    `wealthflow-income-${label}.csv`,
    ['Date', 'Source', 'Amount (INR)'],
    sorted.map(i => [i.date || '', i.source || '', Number(i.amount) || 0])
  );
}

export function exportHoldingsCsv(holdings) {
  downloadCsvFile(
    `wealthflow-holdings.csv`,
    ['Type', 'Name', 'Platform', 'Invested (INR)', 'Current Value (INR)', 'P&L (INR)', 'Units', 'NAV', 'Notes'],
    holdings.map(h => {
      const v = getHoldingValuation(h);
      const pnl = Math.round((v.current - v.invested) * 100) / 100;
      const notes =
        h.type === 'deposit'
          ? `${h.subtype} ${h.rate}% p.a. (${h.tenureMonths} mo)`
          : h.type === 'mf'
            ? (h.sip ? `SIP ${h.sip}/mo` : '')
            : 'Manual';
      return [
        h.type === 'mf' ? 'Mutual Fund' : h.type === 'deposit' ? h.subtype : 'Other',
        h.name || '',
        h.platform || '',
        Math.round(v.invested * 100) / 100,
        Math.round(v.current * 100) / 100,
        pnl,
        h.type === 'mf' ? Number(h.units || 0).toFixed(4) : '',
        h.type === 'mf' ? Number(h.nav || 0).toFixed(4) : '',
        notes
      ];
    })
  );
}
