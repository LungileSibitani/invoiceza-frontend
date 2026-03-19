import React, { useEffect, useState } from 'react';
import API from '../services/api';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const fmt  = (n) => 'R ' + Number(n||0).toLocaleString('en-ZA', { minimumFractionDigits:2 });
const perc = (a, b) => b > 0 ? ((a/b)*100).toFixed(1) + '%' : '0%';

const getTaxYear = () => {
  const now = new Date();
  const y   = now.getMonth() >= 2 ? now.getFullYear() : now.getFullYear() - 1;
  return { from: y + '-03-01', to: (y+1) + '-02-28' };
};

export default function TaxReport() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [mode, setMode]       = useState('taxYear');
  const [range, setRange]     = useState(getTaxYear());
  const profile = JSON.parse(localStorage.getItem('invoiceza_profile') || '{}');

  const load = async () => {
    setLoading(true); setError('');
    try {
      const res = await API.get('/tax/summary', { params: { from: range.from, to: range.to } });
      setData(res.data);
    } catch(err) { setError('Failed to load tax report.'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (mode === 'taxYear') setRange(getTaxYear());
  }, [mode]);

  useEffect(() => { load(); }, [range]);

  const exportExcel = () => {
    if (!data) return;
    const wb = XLSX.utils.book_new();

    // Summary sheet
    const summaryData = [
      ['SARS TAX SUMMARY REPORT', ''],
      ['Business:', profile.business || 'My Business'],
      ['VAT Number:', profile.vat_number || 'N/A'],
      ['Period:', data.period.from + ' to ' + data.period.to],
      [''],
      ['REVENUE SUMMARY', ''],
      ['Total Invoiced (excl VAT)', Number(data.summary.total_subtotal).toFixed(2)],
      ['Total VAT Collected', Number(data.summary.total_vat).toFixed(2)],
      ['Total Revenue (incl VAT)', Number(data.summary.total_revenue).toFixed(2)],
      [''],
      ['COLLECTED (PAID INVOICES)', ''],
      ['Revenue Collected (excl VAT)', Number(data.summary.paid_subtotal).toFixed(2)],
      ['VAT Collected', Number(data.summary.paid_vat).toFixed(2)],
      ['Total Collected (incl VAT)', Number(data.summary.paid_revenue).toFixed(2)],
      [''],
      ['Outstanding VAT', Number(data.summary.outstanding_vat).toFixed(2)],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summaryData), 'Summary');

    // Monthly sheet
    const monthlyRows = [['Month','Invoices','Subtotal','VAT','Total','Paid','Paid VAT']];
    data.monthly.forEach(m => monthlyRows.push([m.month_label, m.invoice_count, Number(m.subtotal).toFixed(2), Number(m.vat).toFixed(2), Number(m.total).toFixed(2), Number(m.paid_total).toFixed(2), Number(m.paid_vat).toFixed(2)]));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(monthlyRows), 'Monthly Breakdown');

    // VAT periods sheet
    const vatRows = [['VAT Period','Subtotal','VAT Invoiced','VAT Collected','Total']];
    data.vatPeriods.forEach(p => vatRows.push([p.period, Number(p.subtotal).toFixed(2), Number(p.vat).toFixed(2), Number(p.collected_vat).toFixed(2), Number(p.total).toFixed(2)]));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(vatRows), 'VAT201 Periods');

    // By client sheet
    const clientRows = [['Client','Invoices','Subtotal','VAT','Total','Paid']];
    data.byClient.forEach(c => clientRows.push([c.client_name, c.invoice_count, Number(c.subtotal).toFixed(2), Number(c.vat).toFixed(2), Number(c.total).toFixed(2), Number(c.paid_total).toFixed(2)]));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(clientRows), 'By Client');

    XLSX.writeFile(wb, 'InvoiceZA_SARS_Report_' + data.period.from + '_to_' + data.period.to + '.xlsx');
  };

  const exportPDF = () => {
    if (!data) return;
    const doc  = new jsPDF();
    const green = [0, 229, 160];
    const dark  = [20, 23, 32];

    // Header
    doc.setFillColor(...dark);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(...green);
    doc.setFontSize(20); doc.setFont('helvetica','bold');
    doc.text('SARS Tax Summary Report', 14, 18);
    doc.setFontSize(9); doc.setFont('helvetica','normal');
    doc.setTextColor(180,180,180);
    doc.text('Business: ' + (profile.business||'My Business'), 14, 27);
    doc.text('VAT No: ' + (profile.vat_number||'N/A'), 14, 33);
    doc.text('Period: ' + data.period.from + ' to ' + data.period.to, 120, 27);
    doc.text('Generated: ' + new Date().toLocaleDateString('en-ZA'), 120, 33);

    // Summary boxes
    const s = data.summary;
    const boxes = [
      { label:'Total Revenue', value: fmt(s.total_revenue), sub:'incl VAT', color: green },
      { label:'VAT Collected', value: fmt(s.paid_vat),      sub:'from paid invoices', color: [91,141,245] },
      { label:'Outstanding VAT', value: fmt(s.outstanding_vat), sub:'unpaid invoices', color: [255,107,53] },
      { label:'Total Invoices', value: s.total_invoices,    sub: s.paid_invoices + ' paid', color: [251,191,36] },
    ];
    boxes.forEach((b, i) => {
      const x = 14 + i * 46;
      doc.setFillColor(245,246,250);
      doc.roundedRect(x, 48, 43, 22, 3, 3, 'F');
      doc.setTextColor(...b.color);
      doc.setFontSize(7); doc.setFont('helvetica','bold');
      doc.text(b.label.toUpperCase(), x+3, 55);
      doc.setFontSize(11);
      doc.text(String(b.value), x+3, 63);
      doc.setTextColor(150,150,150);
      doc.setFontSize(7); doc.setFont('helvetica','normal');
      doc.text(b.sub, x+3, 68);
    });

    // Monthly breakdown table
    doc.setTextColor(...dark);
    doc.setFontSize(11); doc.setFont('helvetica','bold');
    doc.text('Monthly Breakdown', 14, 82);
    autoTable(doc, {
      startY: 85,
      head: [['Month','Invoices','Subtotal (excl VAT)','VAT','Total (incl VAT)','Collected']],
      body: data.monthly.map(m => [m.month_label, m.invoice_count, fmt(m.subtotal), fmt(m.vat), fmt(m.total), fmt(m.paid_total)]),
      styles: { fontSize:8, cellPadding:4, textColor:dark },
      headStyles: { fillColor:dark, textColor:green, fontStyle:'bold', fontSize:7 },
      alternateRowStyles: { fillColor:[248,249,252] },
      margin: { left:14, right:14 },
    });

    // VAT201 periods table
    const y1 = doc.lastAutoTable.finalY + 8;
    doc.setTextColor(...dark);
    doc.setFontSize(11); doc.setFont('helvetica','bold');
    doc.text('VAT201 Return Periods (2-Monthly)', 14, y1);
    autoTable(doc, {
      startY: y1 + 3,
      head: [['Period','Subtotal','VAT Invoiced','VAT Collected','Total']],
      body: data.vatPeriods.map(p => [p.period, fmt(p.subtotal), fmt(p.vat), fmt(p.collected_vat), fmt(p.total)]),
      styles: { fontSize:8, cellPadding:4, textColor:dark },
      headStyles: { fillColor:dark, textColor:green, fontStyle:'bold', fontSize:7 },
      alternateRowStyles: { fillColor:[248,249,252] },
      margin: { left:14, right:14 },
    });

    // By client table
    const y2 = doc.lastAutoTable.finalY + 8;
    doc.setTextColor(...dark);
    doc.setFontSize(11); doc.setFont('helvetica','bold');
    doc.text('Revenue by Client', 14, y2);
    autoTable(doc, {
      startY: y2 + 3,
      head: [['Client','Invoices','Subtotal','VAT','Total','Paid']],
      body: data.byClient.map(c => [c.client_name, c.invoice_count, fmt(c.subtotal), fmt(c.vat), fmt(c.total), fmt(c.paid_total)]),
      styles: { fontSize:8, cellPadding:4, textColor:dark },
      headStyles: { fillColor:dark, textColor:green, fontStyle:'bold', fontSize:7 },
      alternateRowStyles: { fillColor:[248,249,252] },
      margin: { left:14, right:14 },
    });

    // Footer
    doc.setFillColor(...dark);
    doc.rect(0, 282, 210, 15, 'F');
    doc.setTextColor(107,114,128);
    doc.setFontSize(7); doc.setFont('helvetica','normal');
    doc.text('Generated by InvoiceZA · This report is for reference only. Consult your accountant for SARS submissions.', 105, 291, { align:'center' });

    doc.save('SARS_Tax_Report_' + data.period.from + '_to_' + data.period.to + '.pdf');
  };

  if (!data && loading) return (
    <div style={{ textAlign:'center', marginTop:80, color:'#00e5a0', fontFamily:'Syne,sans-serif', fontSize:18 }}>Loading report...</div>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28 }}>
        <div>
          <div style={{ fontFamily:'Syne,sans-serif', fontSize:26, fontWeight:700, color:'#e8eaf0' }}>SARS Tax Report</div>
          <div style={{ color:'#6b7280', fontSize:13, marginTop:4 }}>VAT & revenue summary for SARS submissions</div>
        </div>
        {data && (
          <div style={{ display:'flex', gap:8 }}>
            <button onClick={exportExcel} style={btnOutline}>Export Excel</button>
            <button onClick={exportPDF}   style={btnStyle}>Download PDF</button>
          </div>
        )}
      </div>

      {/* Date filter */}
      <div style={{ background:'#141720', border:'1px solid #252a38', borderRadius:12, padding:20, marginBottom:24 }}>
        <div style={{ display:'flex', gap:12, alignItems:'center', flexWrap:'wrap' }}>
          <div style={{ display:'flex', gap:4, background:'#1c2030', padding:4, borderRadius:8 }}>
            {[['taxYear','Current Tax Year'],['custom','Custom Range']].map(([v,l]) => (
              <button key={v} onClick={() => setMode(v)} style={{ padding:'6px 14px', borderRadius:6, fontSize:12, fontWeight:500, cursor:'pointer', border:'none', fontFamily:'DM Sans,sans-serif', background: mode===v ? '#141720' : 'transparent', color: mode===v ? '#e8eaf0' : '#6b7280' }}>{l}</button>
            ))}
          </div>
          {mode === 'custom' && (
            <>
              <div>
                <label style={lbl}>From</label>
                <input style={inp} type="date" value={range.from} onChange={e => setRange(r => ({...r, from: e.target.value}))} />
              </div>
              <div>
                <label style={lbl}>To</label>
                <input style={inp} type="date" value={range.to} onChange={e => setRange(r => ({...r, to: e.target.value}))} />
              </div>
              <button onClick={load} style={{ ...btnStyle, marginTop:20 }}>Generate Report</button>
            </>
          )}
          {data && <div style={{ fontSize:12, color:'#6b7280', marginLeft:'auto' }}>Period: {data.period.from} to {data.period.to}</div>}
        </div>
      </div>

      {error && <div style={{ background:'rgba(255,77,109,0.1)', border:'1px solid rgba(255,77,109,0.2)', color:'#ff4d6d', borderRadius:8, padding:'12px 16px', marginBottom:20 }}>{error}</div>}

      {data && (
        <>
          {/* Summary cards */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 }}>
            {[
              { label:'Total Revenue',    value: fmt(data.summary.total_revenue),    sub: data.summary.total_invoices + ' invoices', color:'#00e5a0' },
              { label:'VAT Invoiced',     value: fmt(data.summary.total_vat),        sub:'Output VAT (excl VAT: ' + fmt(data.summary.total_subtotal) + ')', color:'#5b8df5' },
              { label:'VAT Collected',    value: fmt(data.summary.paid_vat),         sub:'From ' + data.summary.paid_invoices + ' paid invoices', color:'#ff6b35' },
              { label:'Outstanding VAT',  value: fmt(data.summary.outstanding_vat),  sub:'From ' + data.summary.unpaid_invoices + ' unpaid invoices', color:'#ff4d6d' },
            ].map(c => (
              <div key={c.label} style={{ background:'#141720', border:'1px solid #252a38', borderRadius:12, padding:20, borderTop:'3px solid ' + c.color }}>
                <div style={{ fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:8 }}>{c.label}</div>
                <div style={{ fontFamily:'Syne,sans-serif', fontSize:20, fontWeight:700, color:c.color }}>{c.value}</div>
                <div style={{ fontSize:11, color:'#6b7280', marginTop:6 }}>{c.sub}</div>
              </div>
            ))}
          </div>

          {/* VAT201 Periods */}
          <div style={{ background:'#141720', border:'1px solid #252a38', borderRadius:12, padding:20, marginBottom:20 }}>
            <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15, color:'#e8eaf0', marginBottom:4 }}>VAT201 Return Periods</div>
            <div style={{ fontSize:12, color:'#6b7280', marginBottom:16 }}>SARS VAT returns are submitted every 2 months</div>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead><tr>
                {['Period','Subtotal (excl VAT)','VAT Invoiced','VAT Collected','Total (incl VAT)'].map(h => (
                  <th key={h} style={{ textAlign:'left', padding:'8px 12px', fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1.5px', borderBottom:'1px solid #252a38', fontWeight:500 }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {data.vatPeriods.map((p, i) => (
                  <tr key={i} style={{ borderBottom:'1px solid #1c2030' }}>
                    <td style={{ padding:'12px', fontSize:13, fontWeight:500, color:'#e8eaf0' }}>{p.period}</td>
                    <td style={{ padding:'12px', fontSize:13, color:'#6b7280' }}>{fmt(p.subtotal)}</td>
                    <td style={{ padding:'12px', fontSize:13, color:'#5b8df5', fontWeight:500 }}>{fmt(p.vat)}</td>
                    <td style={{ padding:'12px', fontSize:13, color:'#00e5a0', fontWeight:500 }}>{fmt(p.collected_vat)}</td>
                    <td style={{ padding:'12px', fontSize:13, fontFamily:'Syne,sans-serif', fontWeight:600, color:'#e8eaf0' }}>{fmt(p.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Monthly breakdown */}
          <div style={{ background:'#141720', border:'1px solid #252a38', borderRadius:12, padding:20, marginBottom:20 }}>
            <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15, color:'#e8eaf0', marginBottom:16 }}>Monthly Breakdown</div>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead><tr>
                {['Month','Invoices','Subtotal (excl VAT)','VAT','Total (incl VAT)','Collected'].map(h => (
                  <th key={h} style={{ textAlign:'left', padding:'8px 12px', fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1.5px', borderBottom:'1px solid #252a38', fontWeight:500 }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {data.monthly.length === 0
                  ? <tr><td colSpan={6} style={{ textAlign:'center', padding:'40px', color:'#6b7280' }}>No invoices in this period</td></tr>
                  : data.monthly.map((m, i) => (
                  <tr key={i} style={{ borderBottom:'1px solid #1c2030' }}>
                    <td style={{ padding:'12px', fontSize:13, fontWeight:500, color:'#e8eaf0' }}>{m.month_label}</td>
                    <td style={{ padding:'12px', fontSize:13, color:'#6b7280' }}>{m.invoice_count}</td>
                    <td style={{ padding:'12px', fontSize:13, color:'#6b7280' }}>{fmt(m.subtotal)}</td>
                    <td style={{ padding:'12px', fontSize:13, color:'#5b8df5', fontWeight:500 }}>{fmt(m.vat)}</td>
                    <td style={{ padding:'12px', fontSize:13, fontFamily:'Syne,sans-serif', fontWeight:600, color:'#e8eaf0' }}>{fmt(m.total)}</td>
                    <td style={{ padding:'12px', fontSize:13, color:'#00e5a0', fontWeight:500 }}>{fmt(m.paid_total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* By client */}
          <div style={{ background:'#141720', border:'1px solid #252a38', borderRadius:12, padding:20 }}>
            <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15, color:'#e8eaf0', marginBottom:16 }}>Revenue by Client</div>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead><tr>
                {['Client','Invoices','Subtotal','VAT','Total','Paid','% Paid'].map(h => (
                  <th key={h} style={{ textAlign:'left', padding:'8px 12px', fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1.5px', borderBottom:'1px solid #252a38', fontWeight:500 }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {data.byClient.map((c, i) => (
                  <tr key={i} style={{ borderBottom:'1px solid #1c2030' }}>
                    <td style={{ padding:'12px', fontSize:13, fontWeight:500, color:'#e8eaf0' }}>{c.client_name}</td>
                    <td style={{ padding:'12px', fontSize:13, color:'#6b7280' }}>{c.invoice_count}</td>
                    <td style={{ padding:'12px', fontSize:13, color:'#6b7280' }}>{fmt(c.subtotal)}</td>
                    <td style={{ padding:'12px', fontSize:13, color:'#5b8df5' }}>{fmt(c.vat)}</td>
                    <td style={{ padding:'12px', fontSize:13, fontFamily:'Syne,sans-serif', fontWeight:600, color:'#e8eaf0' }}>{fmt(c.total)}</td>
                    <td style={{ padding:'12px', fontSize:13, color:'#00e5a0' }}>{fmt(c.paid_total)}</td>
                    <td style={{ padding:'12px', fontSize:13, color: parseFloat(c.paid_total)>=parseFloat(c.total) ? '#00e5a0' : '#fbbf24' }}>{perc(c.paid_total, c.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Disclaimer */}
          <div style={{ background:'rgba(251,191,36,0.08)', border:'1px solid rgba(251,191,36,0.2)', borderRadius:8, padding:'12px 16px', marginTop:20 }}>
            <div style={{ fontSize:12, color:'#fbbf24' }}>⚠️ Disclaimer: This report is for reference purposes only. Please consult your accountant or tax practitioner before submitting to SARS.</div>
          </div>
        </>
      )}
    </div>
  );
}

const btnStyle  = { background:'#00e5a0', color:'#0d0f14', border:'none', borderRadius:8, padding:'9px 18px', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'DM Sans,sans-serif' };
const btnOutline = { background:'transparent', color:'#e8eaf0', border:'1px solid #252a38', borderRadius:8, padding:'9px 18px', fontSize:13, fontWeight:500, cursor:'pointer', fontFamily:'DM Sans,sans-serif' };
const lbl = { display:'block', fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1px', marginBottom:4, fontWeight:500 };
const inp = { background:'#1c2030', border:'1px solid #252a38', borderRadius:8, color:'#e8eaf0', padding:'8px 12px', fontSize:13, fontFamily:'DM Sans,sans-serif', outline:'none' };