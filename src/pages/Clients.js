import React, { useEffect, useState } from 'react';
import { clients as clientApi } from '../services/api';

export default function Clients() {
  const [clientList, setClientList] = useState([]);
  const [showForm, setShowForm]     = useState(false);
  const [editItem, setEditItem]     = useState(null);
  const [form, setForm]             = useState({ name:'', email:'', phone:'', address:'', vat_number:'' });
  const [error, setError]           = useState('');

  const load = () => clientApi.getAll().then(r => setClientList(r.data));
  useEffect(() => { load(); }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const openNew  = () => { setForm({ name:'', email:'', phone:'', address:'', vat_number:'' }); setEditItem(null); setShowForm(true); };
  const openEdit = (c) => { setForm({ name:c.name, email:c.email, phone:c.phone||'', address:c.address||'', vat_number:c.vat_number||'' }); setEditItem(c); setShowForm(true); };

  const save = async () => {
    setError('');
    try {
      if (editItem) await clientApi.update(editItem.id, form);
      else await clientApi.create(form);
      setShowForm(false); load();
    } catch (err) { setError(err.response?.data?.message || 'Error saving client'); }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this client?')) return;
    try { await clientApi.remove(id); load(); }
    catch (err) { alert(err.response?.data?.message || 'Cannot delete client'); }
  };

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:28 }}>
        <div>
          <div style={{ fontFamily:'Syne,sans-serif', fontSize:26, fontWeight:700, color:'#e8eaf0' }}>Clients</div>
          <div style={{ color:'#6b7280', fontSize:13, marginTop:4 }}>{clientList.length} clients on record</div>
        </div>
        <button onClick={openNew} style={btnStyle}>+ Add Client</button>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14 }}>
        {clientList.map(c => (
          <div key={c.id} style={{ background:'#141720', border:'1px solid #252a38', borderRadius:12, padding:18 }}>
            <div style={{ width:40, height:40, borderRadius:10, background:'linear-gradient(135deg,#5b8df5,#00e5a0)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:16, color:'white', marginBottom:12 }}>{c.name[0]}</div>
            <div style={{ fontWeight:600, fontSize:14, color:'#e8eaf0', marginBottom:2 }}>{c.name}</div>
            <div style={{ fontSize:12, color:'#6b7280', marginBottom:4 }}>{c.email}</div>
            {c.phone && <div style={{ fontSize:12, color:'#6b7280', marginBottom:4 }}>{c.phone}</div>}
            {c.vat_number && <div style={{ fontSize:11, color:'#3d4452' }}>VAT: {c.vat_number}</div>}
            <div style={{ display:'flex', gap:8, marginTop:12 }}>
              <button onClick={() => openEdit(c)} style={{ ...btnSmall, background:'#1c2030', color:'#e8eaf0', border:'1px solid #252a38' }}>Edit</button>
              <button onClick={() => remove(c.id)} style={{ ...btnSmall, background:'rgba(255,77,109,0.1)', color:'#ff4d6d', border:'1px solid rgba(255,77,109,0.2)' }}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div style={overlay}>
          <div style={modal}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
              <span style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:18, color:'#e8eaf0' }}>{editItem ? 'Edit Client' : 'New Client'}</span>
              <button onClick={() => setShowForm(false)} style={{ background:'none', border:'none', color:'#6b7280', fontSize:22, cursor:'pointer' }}>×</button>
            </div>
            {error && <div style={errStyle}>{error}</div>}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              {[['name','Business Name *','text','Moja Creative'],['email','Email *','email','hello@biz.co.za'],
                ['phone','Phone','text','011 000 0000'],['vat_number','VAT Number','text','Optional']].map(([k,l,t,p]) => (
                <div key={k}>
                  <label style={lbl}>{l}</label>
                  <input style={inp} type={t} placeholder={p} value={form[k]} onChange={e => set(k, e.target.value)} />
                </div>
              ))}
              <div style={{ gridColumn:'1/-1' }}>
                <label style={lbl}>Address</label>
                <textarea style={{ ...inp, minHeight:70, resize:'vertical' }} placeholder="Street, City, Province" value={form.address} onChange={e => set('address', e.target.value)} />
              </div>
            </div>
            <div style={{ display:'flex', gap:8, justifyContent:'flex-end', marginTop:20 }}>
              <button onClick={() => setShowForm(false)} style={{ ...btnSmall, padding:'9px 18px', background:'#1c2030', color:'#e8eaf0', border:'1px solid #252a38' }}>Cancel</button>
              <button onClick={save} style={{ ...btnSmall, padding:'9px 18px', background:'#00e5a0', color:'#0d0f14', border:'none' }}>💾 Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const btnStyle  = { background:'#00e5a0', color:'#0d0f14', border:'none', borderRadius:8, padding:'9px 18px', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'DM Sans,sans-serif' };
const btnSmall  = { borderRadius:8, padding:'6px 14px', fontSize:12, fontWeight:500, cursor:'pointer', fontFamily:'DM Sans,sans-serif' };
const overlay   = { position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:999, backdropFilter:'blur(4px)' };
const modal     = { background:'#141720', border:'1px solid #252a38', borderRadius:16, padding:24, width:'100%', maxWidth:560, maxHeight:'90vh', overflowY:'auto' };
const lbl       = { display:'block', fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1px', marginBottom:6, fontWeight:500 };
const inp       = { width:'100%', background:'#1c2030', border:'1px solid #252a38', borderRadius:8, color:'#e8eaf0', padding:'9px 12px', fontSize:13, fontFamily:'DM Sans,sans-serif', outline:'none', boxSizing:'border-box' };
const errStyle  = { background:'rgba(255,77,109,0.1)', border:'1px solid rgba(255,77,109,0.2)', color:'#ff4d6d', borderRadius:8, padding:'10px 14px', fontSize:13, marginBottom:16 };