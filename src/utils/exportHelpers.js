import { formatCurrency, formatDisplayDate, getTodayISO } from './dateHelpers';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCSV(filename, headers, rows) {
  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerBlobDownload(blob, filename);
}

export function exportFinanceCSV(transactions, periodLabel = 'All') {
  const headers = ['Date', 'Type', 'Category', 'Belongs To', 'Amount (INR)', 'Note', 'Entered By'];
  const rows = transactions.map((t) => [
    t.date || '',
    t.type || '',
    t.category || '',
    t.belongsTo || 'Whole farm',
    Number(t.amount || 0),
    t.note || '',
    t.createdBy?.name || t.createdBy?.email || '',
  ]);
  downloadCSV(`farmmate-finance-${periodLabel.replace(/\s+/g, '-').toLowerCase()}.csv`, headers, rows);
}

export function exportMilkCSV(milkLogs, periodLabel = 'All') {
  const headers = [
    'Date',
    'Species',
    'Mode',
    'Animal Tag',
    'Morning (L)',
    'Morning Rate',
    'Evening (L)',
    'Evening Rate',
    'Total (L)',
    'Total Amount (INR)',
    'Entered By',
  ];
  const rows = milkLogs.map((m) => [
    m.date || '',
    m.species || '',
    m.mode || 'all',
    m.animalTag || 'All',
    Number(m.morningLitres || 0),
    Number(m.morningRate || 0),
    Number(m.eveningLitres || 0),
    Number(m.eveningRate || 0),
    Number(m.totalLitres || 0),
    Number(m.totalAmount || 0),
    m.createdBy?.name || m.createdBy?.email || '',
  ]);
  downloadCSV(`farmmate-milk-${periodLabel.replace(/\s+/g, '-').toLowerCase()}.csv`, headers, rows);
}

function pdfEscape(str) {
  return String(str || '')
    .replace(/₹/g, 'Rs.')
    .replace(/·/g, '-')
    .replace(/—/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

/**
 * Generates and downloads a valid PDF directly as a Blob — zero browser popup windows.
 */
export function printReportPDF({ title, periodLabel, summaryRows, tableHeaders, tableRows }) {
  const todayISO = getTodayISO();
  const lines = [
    `Murugan FarmMate - ${title}`,
    `Period: ${periodLabel} | Generated: ${formatDisplayDate(todayISO)}`,
    '------------------------------------------------------------------------',
    ...summaryRows.map((s) => `${s.label}: ${s.value}`),
    '------------------------------------------------------------------------',
    tableHeaders.join('  |  '),
    ...tableRows.slice(0, 35).map((r) => r.join('  |  ')),
  ];

  const textOps = ['BT', '/F1 11 Tf', '40 770 Td', '16 TL'];
  lines.forEach((line, idx) => {
    const escaped = pdfEscape(line);
    if (idx === 0) textOps.push(`(${escaped}) Tj`);
    else textOps.push(`T* (${escaped}) Tj`);
  });
  textOps.push('ET');
  const streamContent = textOps.join('\n');

  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${streamContent.length} >> stream\n${streamContent}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj + '\n';
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  triggerBlobDownload(
    blob,
    `murugan-farmmate-report-${periodLabel.replace(/\s+/g, '-').toLowerCase()}.pdf`
  );
}

export { formatCurrency };
