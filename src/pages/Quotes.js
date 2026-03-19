import React, { useEffect, useState } from 'react';
import { clients as clientApi } from '../services/api';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';

const fmt = (n) => 'R ' + Number(n||0).toLocaleString('en-ZA', { minimumFractionDigits:2 });
const today   = () => new Date().toISOString().split('T')[0];
const addDays = (d,n) => { const dt=new Date(d); dt.setDate(dt.getDate()+n); return dt.toISOString().split('T')[0]; };

export default function Quotes() {
  const [list, setList]         = useState([]);
  const [clients, setClients]   = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [converting, setConverting] = useState(null);
  const [form, setForm] = useState({ client_id:'', issue_date:today(), expiry_date:addDays(today(),30), notes:'', items:[{description:'',qty:1,rate:''}] });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const load = () => API.get('/quotes').then(r => setList(r.data));
  useEffect(() => { load(); clientApi.getAll().then(r => setClients(r.data)); }, []);

  const setF    = (k,v) => setForm(f => ({...f,[k]:v}));
  const setItem = (i,k,v) => setForm(f => { const items=[...f.items]; items[i]={...items[i],[k]:v}; return {...f,items}; });
  const addItem    = () => setForm(f => ({...f,items:[...f.items,{description:'',qty:1,rate:''}]}));
  const removeItem = (i) => setForm(f => ({...f,items:f.items.filter((_,idx)=>idx!==i)}));

  const subtotal = form.items.reduce((s,it)=>s+(parseFloat(it.qty||0)*parseFloat(it.rate||0)),0);
  const vat=subtotal*0.15, total=subtotal+vat;

  const save = async () => {
    setError('');
    try {
      const payload = {...form, items: form.items.map(it=>({...it,qty:parseFloat(it.qty),rate:parseFloat(it.rate)}))};
      await API.post('/quotes', payload);
      setShowForm(false); load();
    } catch(err) { setError(err.response?.data?.message||'Error saving quote'); }
  };

  const convert = async (q) => {
    if (!window.confirm('Convert this quote to an invoice?')) return;
    setConverting(q.id);
    try {
      const res = await API.post('/quotes/' + q.id + '/convert');
      alert(res.data.message);
      load();
      navigate('/invoices');
    } catch(err) { alert(err.response?.data?.message||'Error converting'); }
    finally { setConverting(null); }
  };

  const updateStatus = async (id, status) => {
    await API.patch('/quotes/' + id + '/status', { status });
    load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this quote?')) return;
    await API.delete('/quotes/' + id);
    load();
  };

  const statusColor = (q) => {
    if (q.status==='accepted')  return '#00e5a0';
    if (q.status==='converted') return '#5b8df5';
    if (q.status==='declined')  return '#ff4d6d';
    if (q.is_expired)           return '#ff6b35';
    return '#fbbf24';
  };

  const statusLabel = (q) => {
    if (q.status==='converted') return 'Converted';
    if (q.status==='accepted')  return 'Accepted';
    if (q.status==='declined')  return 'Declined';
    if (q.is_expired)           return 'Expired';
    if (q.status==='sent')      return 'Sent';
    return 'Draft';
  };

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:28 }}>
        <div>
          <div style={{ fontFamily:'Syne,sans-serif', fontSize:26, fontWeight:700, color:'#e8eaf0' }}>Quotes</div>
          <div style={{ color:'#6b7280', fontSize:13, marginTop:4 }}>{list.length} quotes total</div>
        </div>
        <button onClick={() => setShowForm(true)} style={btnStyle}>+ New Quote</button>
      </div>

      <div style={{ background:'#141720', border:'1px solid #252a38', borderRadius:12, overflow:'hidden' }}>
        {list.length===0
          ? <div style={{ textAlign:'center', padding:'60px 20px', color:'#6b7280' }}>No quotes yet — create your first one!</div>
          : <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead><tr>
                {['Quote #','Client','Issue Date','Expiry','Amount','Status','Actions'].map(h=>(
                  <th key={h} style={{ textAlign:'left', padding:'10px 14px', fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1.5px', borderBottom:'1px solid #252a38', fontWeight:500 }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {list.map(q => (
                  <tr key={q.id} style={{ borderBottom:'1px solid #1c2030' }}>
                    <td style={{ padding:'13px 14px', fontSize:13, color:'#6b7280', fontFamily:'Syne,sans-serif', fontWeight:600 }}>{q.number}</td>
                    <td style={{ padding:'13px 14px', fontSize:13, fontWeight:500, color:'#e8eaf0' }}>{q.client_name}</td>
                    <td style={{ padding:'13px 14px', fontSize:13, color:'#6b7280' }}>{new Date(q.issue_date).toLocaleDateString('en-ZA')}</td>
                    <td style={{ padding:'13px 14px', fontSize:13, color: q.is_expired?'#ff4d6d':'#6b7280' }}>{new Date(q.expiry_date).toLocaleDateString('en-ZA')}</td>
                    <td style={{ padding:'13px 14px', fontSize:13, fontFamily:'Syne,sans-serif', fontWeight:600, color:'#e8eaf0' }}>{fmt(q.total)}</td>
                    <td style={{ padding:'13px 14px' }}>
                      <span style={{ display:'inline-flex', alignItems:'center', padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:500, background: statusColor(q)+'22', color: statusColor(q) }}>
                        {statusLabel(q)}
                      </span>
                    </td>
                    <td style={{ padding:'13px 14px' }}>
                      <div style={{ display:'flex', gap:5 }}>
                        {q.status!=='converted' && q.status!=='accepted' && (
                          <button onClick={()=>updateStatus(q.id,'accepted')} style={iconBtn('#00e5a0')} title="Accept">✓</button>
                        )}
                        {q.status==='accepted' && (
                          <button onClick={()=>convert(q)} disabled={converting===q.id} style={iconBtn('#5b8df5')} title="Convert to Invoice">
                            {converting===q.id ? '...' : 'Convert'}
                          </button>
                        )}
                        {q.status!=='converted' && q.status!=='declined' && (
                          <button onClick={()=>updateStatus(q.id,'declined')} style={iconBtn('#ff6b35')} title="Decline">✗</button>
                        )}
                        <button onClick={()=>remove(q.id)} style={iconBtn('#ff4d6d')} title="Delete">🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
        }
      </div>

      {showForm && (
        <div style={overlay}>
          <div style={modal}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
              <span style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:18, color:'#e8eaf0' }}>New Quote</span>
              <button onClick={()=>setShowForm(false)} style={{ background:'none', border:'none', color:'#6b7280', fontSize:22, cursor:'pointer' }}>x</button>
            </div>
            {error && <div style={errStyle}>{error}</div>}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <div style={{ gridColumn:'1/-1' }}>
                <label style={lbl}>Client</label>
                <select style={inp} value={form.client_id} onChange={e=>setF('client_id',e.target.value)}>
                  <option value="">Select client...</option>
                  {clients.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div><label style={lbl}>Issue Date</label><input style={inp} type="date" value={form.issue_date} onChange={e=>setF('issue_date',e.target.value)}/></div>
              <div><label style={lbl}>Expiry Date</label><input style={inp} type="date" value={form.expiry_date} onChange={e=>setF('expiry_date',e.target.value)}/></div>
            </div>
            <div style={{ marginTop:16 }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 80px 100px 36px', gap:8, marginBottom:8 }}>
                {['Description','Qty','Rate (excl VAT)',''].map((h,i)=><span key={i} style={{ fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1px' }}>{h}</span>)}
              </div>
              {form.items.map((it,i)=>(
                <div key={i} style={{ display:'grid', gridTemplateColumns:'1fr 80px 100px 36px', gap:8, marginBottom:8 }}>
                  <input style={inp} placeholder="e.g. Website Design" value={it.description} onChange={e=>setItem(i,'description',e.target.value)}/>
                  <input style={inp} type="number" min="1" value={it.qty} onChange={e=>setItem(i,'qty',e.target.value)}/>
                  <input style={inp} type="number" min="0" placeholder="0.00" value={it.rate} onChange={e=>setItem(i,'rate',e.target.value)}/>
                  <button onClick={()=>removeItem(i)} disabled={form.items.length===1} style={{ background:'rgba(255,77,109,0.1)', border:'1px solid rgba(255,77,109,0.15)', color:'#ff4d6d', borderRadius:6, cursor:'pointer', fontSize:16 }}>x</button>
                </div>
              ))}
              <button onClick={addItem} style={{ background:'#1c2030', border:'1px solid #252a38', color:'#e8eaf0', borderRadius:8, padding:'6px 14px', fontSize:12, cursor:'pointer', fontFamily:'DM Sans,sans-serif', marginTop:4 }}>+ Add Line</button>
            </div>
            <div style={{ background:'#1c2030', borderRadius:8, padding:'14px 16px', marginTop:12 }}>
              {[['Subtotal',fmt(subtotal)],['VAT (15%)',fmt(vat)]].map(([l,v])=>(
                <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'4px 0', fontSize:13, color:'#6b7280' }}><span>{l}</span><span>{v}</span></div>
              ))}
              <div style={{ display:'flex', justifyContent:'space-between', padding:'10px 0 0', fontSize:16, fontFamily:'Syne,sans-serif', fontWeight:700, color:'#00e5a0', borderTop:'1px solid #252a38', marginTop:8 }}><span>Total</span><span>{fmt(total)}</span></div>
            </div>
            <div style={{ marginTop:14 }}>
              <label style={lbl}>Notes</label>
              <textarea style={{...inp,minHeight:60,resize:'vertical'}} placeholder="Quote validity, terms..." value={form.notes} onChange={e=>setF('notes',e.target.value)}/>
            </div>
            <div style={{ display:'flex', gap:8, justifyContent:'flex-end', marginTop:20 }}>
              <button onClick={()=>setShowForm(false)} style={{...btnStyle,background:'#1c2030',color:'#e8eaf0',border:'1px solid #252a38'}}>Cancel</button>
              <button onClick={save} style={btnStyle}>Save Quote</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const btnStyle = { background:'#00e5a0', color:'#0d0f14', border:'none', borderRadius:8, padding:'9px 18px', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'DM Sans,sans-serif' };
const iconBtn  = (color) => ({ background:'rgba(0,0,0,0.2)', border:'1px solid #252a38', color, borderRadius:8, padding:'5px 9px', cursor:'pointer', fontSize:12 });
const overlay  = { position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:999, backdropFilter:'blur(4px)' };
const modal    = { background:'#141720', border:'1px solid #252a38', borderRadius:16, padding:24, width:'100%', maxWidth:580, maxHeight:'90vh', overflowY:'auto' };
const lbl      = { display:'block', fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1px', marginBottom:6, fontWeight:500 };
const inp      = { width:'100%', background:'#1c2030', border:'1px solid #252a38', borderRadius:8, color:'#e8eaf0', padding:'9px 12px', fontSize:13, fontFamily:'DM Sans,sans-serif', outline:'none', boxSizing:'border-box' };
const errStyle = { background:'rgba(255,77,109,0.1)', border:'1px solid rgba(255,77,109,0.2)', color:'#ff4d6d', borderRadius:8, padding:'10px 14px', fontSize:13, marginBottom:16 };