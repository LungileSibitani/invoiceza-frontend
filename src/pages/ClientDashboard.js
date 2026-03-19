import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { generateInvoicePDF } from '../utils/generatePDF';

const fmt = (n) => 'R ' + Number(n||0).toLocaleString('en-ZA', { minimumFractionDigits:2 });

const API = axios.create({ baseURL: 'http://localhost:5000/api' });
API.interceptors.request.use(cfg => {
  const token = localStorage.getItem('client_token');
  if (token) cfg.headers.Authorization = 'Bearer ' + token;
  return cfg;
});

export default function ClientDashboard() {
  const [invoices, setInvoices] = useState([]);
  const [client, setClient]     = useState(null);
  const [loading, setLoading]   = useState(true);
  const navigate                = useNavigate();

  useEffect(() => {
    const info = localStorage.getItem('client_info');
    if (!info) { navigate('/client/login'); return; }
    setClient(JSON.parse(info));
    API.get('/client-portal/invoices')
      .then(r => setInvoices(r.data))
      .catch(() => { localStorage.removeItem('client_token'); navigate('/client/login'); })
      .finally(() => setLoading(false));
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem('client_token');
    localStorage.removeItem('client_info');
    navigate('/client/login');
  };

  const downloadPDF = async (inv) => {
    const res = await API.get('/client-portal/invoices/' + inv.id);
    generateInvoicePDF(res.data);
  };

  const total     = invoices.reduce((s, i) => s + parseFloat(i.total||0), 0);
  const paid      = invoices.filter(i => i.status === 'paid');
  const unpaid    = invoices.filter(i => i.status !== 'paid' && !i.is_overdue);
  const overdue   = invoices.filter(i => i.is_overdue);

  if (loading) return <div style={{ color:'#00e5a0', textAlign:'center', marginTop:100, fontFamily:'Syne,sans-serif', fontSize:20 }}>Loading...</div>;

  return (
    <div style={{ minHeight:'100vh', background:'#0d0f14', fontFamily:'DM Sans,sans-serif' }}>
      {/* Header */}
      <div style={{ background:'#141720', borderBottom:'1px solid #252a38', padding:'16px 32px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ fontFamily:'Syne,sans-serif', fontSize:20, fontWeight:800, color:'#00e5a0' }}>InvoiceZA</div>
          <span style={{ background:'rgba(91,141,245,0.15)', color:'#5b8df5', border:'1px solid rgba(91,141,245,0.3)', borderRadius:20, padding:'2px 10px', fontSize:11, fontWeight:600 }}>Client Portal</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:16 }}>
          <div style={{ fontSize:13, color:'#6b7280' }}>{client?.name}</div>
          <button onClick={logout} style={{ background:'rgba(255,77,109,0.1)', border:'1px solid rgba(255,77,109,0.2)', color:'#ff4d6d', borderRadius:8, padding:'6px 14px', fontSize:12, cursor:'pointer', fontFamily:'DM Sans,sans-serif' }}>Sign Out</button>
        </div>
      </div>

      <div style={{ padding:32 }}>
        <div style={{ fontFamily:'Syne,sans-serif', fontSize:24, fontWeight:700, color:'#e8eaf0', marginBottom:4 }}>My Invoices</div>
        <div style={{ color:'#6b7280', fontSize:13, marginBottom:24 }}>Welcome back, {client?.name}</div>

        {/* Stats */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:28 }}>
          {[
            { label:'Total Billed',  value:fmt(total),                        color:'#00e5a0', count: invoices.length + ' invoices' },
            { label:'Paid',          value:fmt(paid.reduce((s,i)=>s+parseFloat(i.total||0),0)),    color:'#5b8df5', count: paid.length + ' paid' },
            { label:'Outstanding',   value:fmt(unpaid.reduce((s,i)=>s+parseFloat(i.total||0),0)),  color:'#ff6b35', count: unpaid.length + ' pending' },
            { label:'Overdue',       value:fmt(overdue.reduce((s,i)=>s+parseFloat(i.total||0),0)), color:'#ff4d6d', count: overdue.length + ' overdue' },
          ].map(c => (
            <div key={c.label} style={{ background:'#141720', border:'1px solid #252a38', borderRadius:12, padding:20, borderTop:'3px solid ' + c.color }}>
              <div style={{ fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:8 }}>{c.label}</div>
              <div style={{ fontFamily:'Syne,sans-serif', fontSize:20, fontWeight:700, color:c.color }}>{c.value}</div>
              <div style={{ fontSize:12, color:'#6b7280', marginTop:4 }}>{c.count}</div>
            </div>
          ))}
        </div>

        {/* Invoice table */}
        <div style={{ background:'#141720', border:'1px solid #252a38', borderRadius:12, overflow:'hidden' }}>
          {invoices.length === 0
            ? <div style={{ textAlign:'center', padding:'60px 20px', color:'#6b7280' }}>No invoices yet</div>
            : <table style={{ width:'100%', borderCollapse:'collapse' }}>
                <thead><tr>
                  {['Invoice #','From','Issue Date','Due Date','Amount','Status','Action'].map(h => (
                    <th key={h} style={{ textAlign:'left', padding:'10px 16px', fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1.5px', borderBottom:'1px solid #252a38', fontWeight:500 }}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {invoices.map(inv => (
                    <tr key={inv.id} style={{ borderBottom:'1px solid #1c2030' }}>
                      <td style={{ padding:'13px 16px', fontSize:13, color:'#6b7280', fontFamily:'Syne,sans-serif', fontWeight:600 }}>{inv.number}</td>
                      <td style={{ padding:'13px 16px', fontSize:13, color:'#e8eaf0', fontWeight:500 }}>{inv.business_name}</td>
                      <td style={{ padding:'13px 16px', fontSize:13, color:'#6b7280' }}>{new Date(inv.issue_date).toLocaleDateString('en-ZA')}</td>
                      <td style={{ padding:'13px 16px', fontSize:13, color: inv.is_overdue ? '#ff4d6d' : '#6b7280' }}>{new Date(inv.due_date).toLocaleDateString('en-ZA')}</td>
                      <td style={{ padding:'13px 16px', fontSize:13, fontFamily:'Syne,sans-serif', fontWeight:600, color:'#e8eaf0' }}>{fmt(inv.total)}</td>
                      <td style={{ padding:'13px 16px' }}>
                        <span style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:500,
                          background: inv.status==='paid' ? 'rgba(0,229,160,0.12)' : inv.is_overdue ? 'rgba(255,77,109,0.12)' : 'rgba(251,191,36,0.12)',
                          color: inv.status==='paid' ? '#00e5a0' : inv.is_overdue ? '#ff4d6d' : '#fbbf24' }}>
                          {inv.status==='paid' ? 'Paid' : inv.is_overdue ? 'Overdue' : 'Unpaid'}
                        </span>
                      </td>
                      <td style={{ padding:'13px 16px' }}>
                        <button onClick={() => downloadPDF(inv)} style={{ background:'rgba(91,141,245,0.1)', border:'1px solid rgba(91,141,245,0.2)', color:'#5b8df5', borderRadius:8, padding:'5px 12px', fontSize:12, cursor:'pointer', fontFamily:'DM Sans,sans-serif' }}>
                          Download PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
          }
        </div>
      </div>
    </div>
  );
}