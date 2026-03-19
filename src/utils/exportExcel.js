import * as XLSX from 'xlsx';

export const exportInvoicesToExcel = (invoices) => {
  const rows = invoices.map(inv => ({
    'Invoice #':    inv.number,
    'Client':       inv.client_name,
    'Issue Date':   new Date(inv.issue_date).toLocaleDateString('en-ZA'),
    'Due Date':     new Date(inv.due_date).toLocaleDateString('en-ZA'),
    'Subtotal (R)': (inv.total / 1.15).toFixed(2),
    'VAT (R)':      (inv.total - inv.total / 1.15).toFixed(2),
    'Total (R)':    Number(inv.total).toFixed(2),
    'Status':       inv.status === 'paid' ? 'Paid' : inv.is_overdue ? 'Overdue' : 'Unpaid',
    'Notes':        inv.notes || '',
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [14,20,14,14,14,12,14,10,30].map(w => ({ wch: w }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Invoices');

  const month = new Date().toLocaleString('en-ZA', { month: 'long', year: 'numeric' });
  XLSX.writeFile(wb, `InvoiceZA_Export_${month}.xlsx`);
};