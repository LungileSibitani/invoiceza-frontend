import React, { useEffect, useState } from 'react';
import { invoices as invoiceApi, clients as clientApi } from '../services/api';
import { generateInvoicePDF } from '../utils/generatePDF';
import { exportInvoicesToExcel } from '../utils/exportExcel';
import InvoicePreview from '../components/InvoicePreview';
import API from '../services/api';

const fmt = (n) => 'R ' + Number(n||0).toLocaleString('en-ZA', { minimumFractionDigits: 2 });
const today   = () => new Date().toISOString().split('T')[0];
const addDays = (d, n) => { const dt = new Date(d); dt.setDate(dt.getDate() + n); return dt.toISOString().split('T')[0]; };

export default function Invoices() {
  const [list, setList]           = useState([]);
  const [clients, setClients]     = useState([]);
  const [filter, setFilter]       = useState('all');
  const [showForm, setShowForm]   = useState(false);
  const [preview, setPreview]     = useState(null);
  const [form, setForm]           = useState({ client_id:'', issue_date:today(), due_date:addDays(today(),30), notes:'', items:[{ description:'', qty:1, rate:'' }] });
  const [error, setError]         = useState('');
  const [emailStatus, setEmailStatus] = useState({});

  const load = () => invoiceApi.getAll().then(r => setList(r.data));
  useEffect(() => { load(); clientApi.getAll().then(r => setClients(r.data)); }, []);

  const setF    = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setItem = (i, k, v) => setForm(f => { const items = [...f.items]; items[i] = { ...items[i], [k]: v }; return { ...f, items }; });
  const addItem    = () => setForm(f => ({ ...f, items: [...f.items, { description:'', qty:1, rate:'' }] }));
  const removeItem = (i) => setForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }));

  const subtotal = form.items.reduce((s, it) => s + (parseFloat(it.qty||0) * parseFloat(it.rate||0)), 0);
  const vat   = subtotal * 0.15;
  const total = subtotal + vat;

  const openNew = () => {
    setForm({ client_id: clients[0]?.id || '', issue_date: today(), due_date: addDays(today(), 30), notes:'', items:[{ description:'', qty:1, rate:'' }] });
    setShowForm(true);
  };

  const save = async () => {
    setError('');
    try {
      const payload = { ...form, items: form.items.map(it => ({ ...it, qty: parseFloat(it.qty), rate: parseFloat(it.rate) })) };
      await invoiceApi.create(payload);
      setShowForm(false);
      load();
    } catch(err) { setError(err.response?.data?.message || 'Error saving invoice'); }
  };

  const markPaid = async (id) => { await invoiceApi.setStatus(id, 'paid'); load(); };
  const remove   = async (id) => { if (!window.confirm('Delete invoice?')) return; await invoiceApi.remove(id); load(); };

  const openPreview = async (inv) => {
    try { const res = await invoiceApi.getOne(inv.id); setPreview(res.data); }
    catch(e) { console.error(e); }
  };

  const downloadPDF = async (inv) => {
    try { const res = await invoiceApi.getOne(inv.id); generateInvoicePDF(res.data); }
    catch(e) { console.error(e); }
  };

  const sendEmail = async (inv) => {
    setEmailStatus(s => ({ ...s, [inv.id]: 'sending' }));
    try {
      const res = await API.post('/email/invoice/' + inv.id);
      setEmailStatus(s => ({ ...s, [inv.id]: 'sent' }));
      setTimeout(() => setEmailStatus(s => ({ ...s, [inv.id]: null })), 4000);
      alert(res.data.message);
    } catch(err) {
      setEmailStatus(s => ({ ...s, [inv.id]: null }));
      alert(err.response?.data?.message || 'Failed to send email');
    }
  };

  const filtered = list.filter(inv => {
    if (filter === 'paid')    return inv.status === 'paid';
    if (filter === 'unpaid')  return inv.status === 'unpaid' && !inv.is_overdue;
    if (filter === 'overdue') return inv.is_overdue;
    return true;
  });

  return (
    <div>
      <div style={{ fontFamily:'Syne,sans-serif', fontSize:26, fontWeight:700, color:'#e8eaf0', marginBottom:4 }}>Invoices</div>
      <div style={{ color:'#6b7280', fontSize:13, marginBottom:20 }}>{list.length} total invoices</div>

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
        <div style={{ display:'flex', gap:4, background:'#1c2030', padding:4, borderRadius:8 }}>
          {['all','paid','unpaid','overdue'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{ padding:'6px 14px', borderRadius:6, fontSize:12, fontWeight:500, cursor:'pointer', border:'none', fontFamily:'DM Sans,sans-serif', background: filter===f ? '#141720' : 'transparent', color: filter===f ? '#e8eaf0' : '#6b7280' }}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <button onClick={() => exportInvoicesToExcel(list)} style={{ ...btnOutline }}>Export Excel</button>
          <button onClick={openNew} style={{ ...btnStyle }}>+ New Invoice</button>
        </div>
      </div>

      <div style={{ background:'#141720', border:'1px solid #252a38', borderRadius:12, overflow:'hidden' }}>
        {filtered.length === 0
          ? <div style={{ textAlign:'center', padding:'60px 20px', color:'#6b7280' }}>No invoices found</div>
          : <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead><tr>
                {['#','Client','Issue Date','Due Date','Amount','Status','Actions'].map(h => (
                  <th key={h} style={{ textAlign:'left', padding:'10px 14px', fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1.5px', borderBottom:'1px solid #252a38', fontWeight:500 }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {filtered.map(inv => (
                  <tr key={inv.id} style={{ borderBottom:'1px solid #1c2030' }}>
                    <td style={{ padding:'13px 14px', fontSize:13, color:'#6b7280', fontFamily:'Syne,sans-serif', fontWeight:600 }}>{inv.number}</td>
                    <td style={{ padding:'13px 14px', fontSize:13, fontWeight:500, color:'#e8eaf0' }}>{inv.client_name}</td>
                    <td style={{ padding:'13px 14px', fontSize:13, color:'#6b7280' }}>{new Date(inv.issue_date).toLocaleDateString('en-ZA')}</td>
                    <td style={{ padding:'13px 14px', fontSize:13, color: inv.is_overdue ? '#ff4d6d' : '#6b7280' }}>{new Date(inv.due_date).toLocaleDateString('en-ZA')}</td>
                    <td style={{ padding:'13px 14px', fontSize:13, fontFamily:'Syne,sans-serif', fontWeight:600, color:'#e8eaf0' }}>{fmt(inv.total)}</td>
                    <td style={{ padding:'13px 14px' }}>
                      <span style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:500,
                        background: inv.status==='paid' ? 'rgba(0,229,160,0.12)' : inv.is_overdue ? 'rgba(255,77,109,0.12)' : 'rgba(251,191,36,0.12)',
                        color: inv.status==='paid' ? '#00e5a0' : inv.is_overdue ? '#ff4d6d' : '#fbbf24' }}>
                        {inv.status==='paid' ? 'Paid' : inv.is_overdue ? 'Overdue' : 'Unpaid'}
                      </span>
                    </td>
                    <td style={{ padding:'13px 14px' }}>
                      <div style={{ display:'flex', gap:5 }}>
                        <button onClick={() => openPreview(inv)} style={iconBtn('#a78bfa')} title="Preview">👁</button>
                        <button onClick={() => downloadPDF(inv)} style={iconBtn('#5b8df5')} title="Download PDF">⬇</button>
                        <button onClick={() => sendEmail(inv)} style={iconBtn('#fbbf24')} title="Email to client" disabled={emailStatus[inv.id]==='sending'}>
                          {emailStatus[inv.id]==='sending' ? '...' : emailStatus[inv.id]==='sent' ? '✓' : '✉'}
                        </button>
                        {inv.status !== 'paid' && <button onClick={() => markPaid(inv.id)} style={iconBtn('#00e5a0')} title="Mark Paid">✓</button>}
                        <button onClick={() => remove(inv.id)} style={iconBtn('#ff4d6d')} title="Delete">🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
        }
      </div>

      {preview && <InvoicePreview invoice={preview} onClose={() => setPreview(null)} />}

      {showForm && (
        <div style={overlay}>
          <div style={modal}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
              <span style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:18, color:'#e8eaf0' }}>New Invoice</span>
              <button onClick={() => setShowForm(false)} style={{ background:'none', border:'none', color:'#6b7280', fontSize:22, cursor:'pointer' }}>x</button>
            </div>
            {error && <div style={errStyle}>{error}</div>}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <div style={{ gridColumn:'1/-1' }}>
                <label style={lbl}>Client</label>
                <select style={inp} value={form.client_id} onChange={e => setF('client_id', e.target.value)}>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div><label style={lbl}>Issue Date</label><input style={inp} type="date" value={form.issue_date} onChange={e => setF('issue_date', e.target.value)} /></div>
              <div><label style={lbl}>Due Date</label><input style={inp} type="date" value={form.due_date} onChange={e => setF('due_date', e.target.value)} /></div>
            </div>
            <div style={{ marginTop:16 }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 80px 100px 36px', gap:8, marginBottom:8 }}>
                {['Description','Qty','Rate (excl VAT)',''].map((h,i) => <span key={i} style={{ fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1px' }}>{h}</span>)}
              </div>
              {form.items.map((it, i) => (
                <div key={i} style={{ display:'grid', gridTemplateColumns:'1fr 80px 100px 36px', gap:8, marginBottom:8 }}>
                  <input style={inp} placeholder="e.g. Web Development" value={it.description} onChange={e => setItem(i,'description',e.target.value)} />
                  <input style={inp} type="number" min="1" value={it.qty} onChange={e => setItem(i,'qty',e.target.value)} />
                  <input style={inp} type="number" min="0" placeholder="0.00" value={it.rate} onChange={e => setItem(i,'rate',e.target.value)} />
                  <button onClick={() => removeItem(i)} disabled={form.items.length===1} style={{ background:'rgba(255,77,109,0.1)', border:'1px solid rgba(255,77,109,0.15)', color:'#ff4d6d', borderRadius:6, cursor:'pointer', fontSize:16 }}>x</button>
                </div>
              ))}
              <button onClick={addItem} style={{ background:'#1c2030', border:'1px solid #252a38', color:'#e8eaf0', borderRadius:8, padding:'6px 14px', fontSize:12, cursor:'pointer', fontFamily:'DM Sans,sans-serif', marginTop:4 }}>+ Add Line</button>
            </div>
            <div style={{ background:'#1c2030', borderRadius:8, padding:'14px 16px', marginTop:12 }}>
              {[['Subtotal', fmt(subtotal)], ['VAT (15%)', fmt(vat)]].map(([l,v]) => (
                <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'4px 0', fontSize:13, color:'#6b7280' }}><span>{l}</span><span>{v}</span></div>
              ))}
              <div style={{ display:'flex', justifyContent:'space-between', padding:'10px 0 0', fontSize:16, fontFamily:'Syne,sans-serif', fontWeight:700, color:'#00e5a0', borderTop:'1px solid #252a38', marginTop:8 }}>
                <span>Total</span><span>{fmt(total)}</span>
              </div>
            </div>
            <div style={{ marginTop:14 }}>
              <label style={lbl}>Notes</label>
              <textarea style={{ ...inp, minHeight:60, resize:'vertical' }} placeholder="Payment terms, banking details..." value={form.notes} onChange={e => setF('notes', e.target.value)} />
            </div>
            <div style={{ display:'flex', gap:8, justifyContent:'flex-end', marginTop:20 }}>
              <button onClick={() => setShowForm(false)} style={{ ...btnStyle, background:'#1c2030', color:'#e8eaf0', border:'1px solid #252a38' }}>Cancel</button>
              <button onClick={save} style={btnStyle}>Save Invoice</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const btnStyle  = { background:'#00e5a0', color:'#0d0f14', border:'none', borderRadius:8, padding:'9px 18px', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'DM Sans,sans-serif' };
const btnOutline = { background:'transparent', color:'#e8eaf0', border:'1px solid #252a38', borderRadius:8, padding:'9px 18px', fontSize:13, fontWeight:500, cursor:'pointer', fontFamily:'DM Sans,sans-serif' };
const iconBtn   = (color) => ({ background:'rgba(0,0,0,0.2)', border:'1px solid #252a38', color, borderRadius:8, padding:'5px 9px', cursor:'pointer', fontSize:12 });
const overlay   = { position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:999, backdropFilter:'blur(4px)' };
const modal     = { background:'#141720', border:'1px solid #252a38', borderRadius:16, padding:24, width:'100%', maxWidth:580, maxHeight:'90vh', overflowY:'auto' };
const lbl       = { display:'block', fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1px', marginBottom:6, fontWeight:500 };
const inp       = { width:'100%', background:'#1c2030', border:'1px solid #252a38', borderRadius:8, color:'#e8eaf0', padding:'9px 12px', fontSize:13, fontFamily:'DM Sans,sans-serif', outline:'none', boxSizing:'border-box' };
const errStyle  = { background:'rgba(255,77,109,0.1)', border:'1px solid rgba(255,77,109,0.2)', color:'#ff4d6d', borderRadius:8, padding:'10px 14px', fontSize:13, marginBottom:16 };