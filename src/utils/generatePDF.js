import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const fmt = (n) => `R ${Number(n || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}`;

export const generateInvoicePDF = (invoice) => {
  const doc = new jsPDF();
  const green = [0, 229, 160];
  const dark  = [20, 23, 32];
  const grey  = [107, 114, 128];

  // Pull saved profile from localStorage
  const profile = JSON.parse(localStorage.getItem('invoiceza_profile') || '{}');
  const logoData = localStorage.getItem('invoiceza_logo');

  const businessName = profile.business || invoice.business_name || 'LS Dev Studio';
  const businessEmail = profile.email || invoice.user_email || '';
  const businessPhone = profile.phone || invoice.user_phone || '';
  const businessAddress = profile.address || invoice.user_address || '';
  const businessVat = profile.vat_number || '';

  // Header background
  doc.setFillColor(...dark);
  doc.rect(0, 0, 210, 48, 'F');

  // Logo or business name
  if (logoData) {
    try {
      doc.addImage(logoData, 'PNG', 14, 8, 30, 30);
      doc.setTextColor(...green);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text(businessName, 48, 18);
      doc.setTextColor(180, 180, 180);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text('SMME Invoice & Payment Tracker', 48, 25);
    } catch {
      doc.setTextColor(...green);
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text(businessName, 14, 22);
    }
  } else {
    doc.setTextColor(...green);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text(businessName, 14, 20);
    doc.setTextColor(180, 180, 180);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('SMME Invoice & Payment Tracker', 14, 28);
  }

  // Invoice number
  doc.setTextColor(...green);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(invoice.number || 'INV-0001', 196, 16, { align: 'right' });
  doc.setTextColor(180, 180, 180);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('TAX INVOICE', 196, 23, { align: 'right' });

  // Status badge
  const status = invoice.status === 'paid' ? 'PAID' : invoice.is_overdue ? 'OVERDUE' : 'UNPAID';
  const statusColor = invoice.status === 'paid' ? [0,180,120] : invoice.is_overdue ? [255,77,109] : [251,191,36];
  doc.setFillColor(...statusColor);
  doc.roundedRect(155, 28, 40, 10, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text(status, 175, 34.5, { align: 'center' });

  // FROM / TO
  doc.setTextColor(...grey);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('FROM', 14, 62);
  doc.text('BILL TO', 110, 62);

  doc.setTextColor(...dark);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(businessName, 14, 69);
  doc.text(invoice.client_name || '', 110, 69);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...grey);

  const fromLines = [businessEmail, businessPhone, businessAddress, businessVat ? `VAT: ${businessVat}` : ''].filter(Boolean);
  const toLines   = [invoice.client_email||'', invoice.client_phone||'', invoice.client_address||'', invoice.client_vat ? `VAT: ${invoice.client_vat}` : ''].filter(Boolean);

  fromLines.forEach((line, i) => doc.text(line, 14, 76 + i * 6));
  toLines.forEach((line, i)   => doc.text(line, 110, 76 + i * 6));

  // Dates bar
  const dateY = 104;
  doc.setFillColor(245, 246, 250);
  doc.roundedRect(14, dateY, 182, 18, 3, 3, 'F');
  const issueDate = invoice.issue_date ? new Date(invoice.issue_date).toLocaleDateString('en-ZA') : '';
  const dueDate   = invoice.due_date   ? new Date(invoice.due_date).toLocaleDateString('en-ZA')   : '';
  doc.setTextColor(...grey);
  doc.setFontSize(8);
  doc.text('ISSUE DATE', 20, dateY + 6);
  doc.text('DUE DATE',   90, dateY + 6);
  doc.setTextColor(...dark);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(issueDate, 20, dateY + 13);
  doc.text(dueDate,   90, dateY + 13);

  // Line items
  const items = invoice.items || [];
  autoTable(doc, {
    startY: 130,
    head: [['Description', 'Qty', 'Unit Price', 'Amount']],
    body: items.map(it => [it.description, it.qty, fmt(it.rate), fmt(it.qty * it.rate)]),
    styles: { fontSize:9, cellPadding:6, textColor:dark },
    headStyles: { fillColor:dark, textColor:green, fontStyle:'bold', fontSize:8 },
    columnStyles: { 0:{cellWidth:90}, 1:{cellWidth:20,halign:'center'}, 2:{cellWidth:35,halign:'right'}, 3:{cellWidth:35,halign:'right'} },
    alternateRowStyles: { fillColor:[248,249,252] },
    margin: { left:14, right:14 },
  });

  // Totals
  const finalY   = doc.lastAutoTable.finalY + 8;
  const subtotal = invoice.subtotal || (invoice.total / 1.15);
  const vat      = invoice.vat      || (invoice.total - subtotal);
  const total    = invoice.total    || 0;

  [['Subtotal', fmt(subtotal)], ['VAT (15%)', fmt(vat)]].forEach(([label, value], i) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...grey);
    doc.text(label, 150, finalY + i * 8, { align:'right' });
    doc.setTextColor(...dark);
    doc.text(value, 196, finalY + i * 8, { align:'right' });
  });

  const totalY = finalY + 24;
  doc.setFillColor(...dark);
  doc.roundedRect(130, totalY, 80, 14, 3, 3, 'F');
  doc.setTextColor(180, 180, 180);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('TOTAL DUE', 136, totalY + 9);
  doc.setTextColor(...green);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(fmt(total), 206, totalY + 9, { align:'right' });

  // Notes
  if (invoice.notes) {
    const notesY = totalY + 22;
    doc.setTextColor(...grey);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('NOTES', 14, notesY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...dark);
    doc.text(doc.splitTextToSize(invoice.notes, 182), 14, notesY + 6);
  }

  // Footer
  doc.setFillColor(...dark);
  doc.rect(0, 282, 210, 15, 'F');
  doc.setTextColor(...grey);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('Generated by InvoiceZA · invoiceza.co.za', 105, 291, { align:'center' });

  doc.save(`${invoice.number || 'invoice'}.pdf`);
};