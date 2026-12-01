export function downloadAiCsvReport(filename, rows) {
  const records = Array.isArray(rows) && rows.length > 0
    ? rows
    : [{ status: 'No sample data available for the selected filters.' }];
  const headers = Object.keys(records[0]);
  const escapeCsvValue = (value) => {
    const text = value === null || value === undefined
      ? ''
      : typeof value === 'object'
        ? JSON.stringify(value)
        : String(value);
    return `"${text.replace(/"/g, '""')}"`;
  };
  const csv = [
    headers.map(escapeCsvValue).join(','),
    ...records.map((record) => headers.map((header) => escapeCsvValue(record[header])).join(',')),
  ].join('\r\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
