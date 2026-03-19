import React from 'react';
import { generateInvoicePDF } from '../utils/generatePDF';

const fmt = (n) => 'R ' + Number(n || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2 });

export default function InvoicePreview({ invoice, onClose }) {
  if (!invoice) return null;

  const profile  = JSON.parse(localStorage.getItem('invoiceza_profile') || '{}');
  const logoData = localStorage.getItem('invoiceza_logo');
  const business = profile.business || 'LS Dev Studio';
  const items    = invoice.items || [];
  const subtotal = invoice.subtotal || invoice.total / 1.15;
  const vat      = invoice.vat      || invoice.total - subtotal;
  const total    = invoice.total    || 0;

  const statusColor = invoice.status === 'paid' ? '#00e5a0' : invoice.is_overdue ? '#ff4d6d' : '#fbbf24';
  const statusLabel = invoice.status === 'paid' ? 'PAID'    : invoice.is_overdue ? 'OVERDUE' : 'UNPAID';

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.8)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, backdropFilter:'blur(6px)' }}>
      <div style={{ background:'#ffffff', borderRadius:16, width:'100%', maxWidth:680, maxHeight:'92vh', overflowY:'auto', boxShadow:'0 24px 80px rgba(0,0,0,0.5)' }}>

        {/* Header */}
        <div style={{ background:'#141720', borderRadius:'16px 16px 0 0', padding:'24px 32px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div style={{ display:'flex', alignItems:'center', gap:16 }}>
            {logoData
              ? <img src={logoData} alt="logo" style={{ height:48, width:48, objectFit:'contain', borderRadius:8, background:'white', padding:4 }} />
              : <div style={{ fontFamily:'Syne,sans-serif', fontSize:22, fontWeight:800, color:'#00e5a0' }}>InvoiceZA</div>
            }
            <div>
              <div style={{ fontFamily:'Syne,sans-serif', fontSize:16, fontWeight:700, color:'#e8eaf0' }}>{business}</div>
              {profile.email    && <div style={{ fontSize:11, color:'#6b7280' }}>{profile.email}</div>}
              {profile.phone    && <div style={{ fontSize:11, color:'#6b7280' }}>{profile.phone}</div>}
            </div>
          </div>
          <div style={{ textAlign:'right' }}>
            <div style={{ fontFamily:'Syne,sans-serif', fontSize:18, fontWeight:700, color:'#00e5a0' }}>{invoice.number}</div>
            <div style={{ fontSize:11, color:'#6b7280', marginBottom:8 }}>TAX INVOICE</div>
            <span style={{ background: statusColor + '22', color: statusColor, border: '1px solid ' + statusColor + '44', borderRadius:20, padding:'3px 12px', fontSize:11, fontWeight:600 }}>
              {statusLabel}
            </span>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding:'28px 32px' }}>

          {/* From / To */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:24 }}>
            <div>
              <div style={{ fontSize:10, color:'#6b7280', textTransform:'uppercase', letterSpacing:2, marginBottom:8, fontWeight:600 }}>From</div>
              <div style={{ fontWeight:600, fontSize:14, color:'#111827', marginBottom:4 }}>{business}</div>
              {[profile.email, profile.phone, profile.address, profile.vat_number ? 'VAT: ' + profile.vat_number : ''].filter(Boolean).map((l,i) => (
                <div key={i} style={{ fontSize:12, color:'#6b7280' }}>{l}</div>
              ))}
            </div>
            <div>
              <div style={{ fontSize:10, color:'#6b7280', textTransform:'uppercase', letterSpacing:2, marginBottom:8, fontWeight:600 }}>Bill To</div>
              <div style={{ fontWeight:600, fontSize:14, color:'#111827', marginBottom:4 }}>{invoice.client_name}</div>
              {[invoice.client_email, invoice.client_phone, invoice.client_address].filter(Boolean).map((l,i) => (
                <div key={i} style={{ fontSize:12, color:'#6b7280' }}>{l}</div>
              ))}
            </div>
          </div>

          {/* Dates */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, background:'#f4f5f7', borderRadius:10, padding:'14px 20px', marginBottom:24 }}>
            <div>
              <div style={{ fontSize:10, color:'#6b7280', textTransform:'uppercase', letterSpacing:2, marginBottom:4 }}>Issue Date</div>
              <div style={{ fontWeight:600, fontSize:14, color:'#111827' }}>{new Date(invoice.issue_date).toLocaleDateString('en-ZA')}</div>
            </div>
            <div>
              <div style={{ fontSize:10, color:'#6b7280', textTransform:'uppercase', letterSpacing:2, marginBottom:4 }}>Due Date</div>
              <div style={{ fontWeight:600, fontSize:14, color: invoice.is_overdue ? '#ff4d6d' : '#111827' }}>{new Date(invoice.due_date).toLocaleDateString('en-ZA')}</div>
            </div>
          </div>

          {/* Items */}
          <table style={{ width:'100%', borderCollapse:'collapse', marginBottom:20 }}>
            <thead>
              <tr style={{ background:'#141720' }}>
                {['Description','Qty','Unit Price','Amount'].map(h => (
                  <th key={h} style={{ textAlign: h === 'Description' ? 'left' : 'right', padding:'10px 14px', fontSize:11, color:'#00e5a0', textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? '#f9fafb' : '#ffffff' }}>
                  <td style={{ padding:'10px 14px', fontSize:13, color:'#111827' }}>{it.description}</td>
                  <td style={{ padding:'10px 14px', fontSize:13, color:'#6b7280', textAlign:'right' }}>{it.qty}</td>
                  <td style={{ padding:'10px 14px', fontSize:13, color:'#6b7280', textAlign:'right' }}>{fmt(it.rate)}</td>
                  <td style={{ padding:'10px 14px', fontSize:13, fontWeight:600, color:'#111827', textAlign:'right' }}>{fmt(it.qty * it.rate)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:24 }}>
            <div style={{ width:260 }}>
              {[['Subtotal', fmt(subtotal)], ['VAT (15%)', fmt(vat)]].map(([l,v]) => (
                <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'6px 0', fontSize:13, color:'#6b7280', borderBottom:'1px solid #e2e4e9' }}>
                  <span>{l}</span><span>{v}</span>
                </div>
              ))}
              <div style={{ display:'flex', justifyContent:'space-between', padding:'12px 16px', marginTop:8, background:'#141720', borderRadius:10 }}>
                <span style={{ fontSize:14, fontWeight:600, color:'#e8eaf0' }}>Total Due</span>
                <span style={{ fontFamily:'Syne,sans-serif', fontSize:16, fontWeight:700, color:'#00e5a0' }}>{fmt(total)}</span>
              </div>
            </div>
          </div>

          {invoice.notes && (
            <div style={{ background:'#f4f5f7', borderRadius:10, padding:'14px 16px', marginBottom:24 }}>
              <div style={{ fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:2, marginBottom:6 }}>Notes</div>
              <div style={{ fontSize:13, color:'#374151' }}>{invoice.notes}</div>
            </div>
          )}

          {/* Actions */}
          <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
            <button onClick={onClose} style={{ background:'#f4f5f7', border:'1px solid #e2e4e9', color:'#374151', borderRadius:8, padding:'10px 20px', fontSize:13, fontWeight:500, cursor:'pointer', fontFamily:'DM Sans,sans-serif' }}>
              Close
            </button>
            <button onClick={() => generateInvoicePDF(invoice)} style={{ background:'#00e5a0', border:'none', color:'#0d0f14', borderRadius:8, padding:'10px 20px', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'DM Sans,sans-serif' }}>
              Download PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}