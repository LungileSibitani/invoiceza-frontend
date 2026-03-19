import React, { useState, useEffect } from 'react';
import { auth } from '../services/api';

export default function Profile() {
  const [form, setForm]       = useState({ name:'', business:'', email:'', phone:'', address:'', vat_number:'' });
  const [logo, setLogo]       = useState(null);
  const [preview, setPreview] = useState(null);
  const [saved, setSaved]     = useState(false);
  const [error, setError]     = useState('');

  useEffect(() => {
    auth.me().then(r => {
      setForm({
        name:       r.data.name        || '',
        business:   r.data.business    || '',
        email:      r.data.email       || '',
        phone:      r.data.phone       || '',
        address:    r.data.address     || '',
        vat_number: r.data.vat_number  || '',
      });
    });
    const savedLogo = localStorage.getItem('invoiceza_logo');
    if (savedLogo) setPreview(savedLogo);
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleLogo = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPreview(ev.target.result);
      setLogo(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const save = async () => {
    setError('');
    try {
      if (logo) localStorage.setItem('invoiceza_logo', logo);
      localStorage.setItem('invoiceza_profile', JSON.stringify(form));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError('Failed to save profile.');
    }
  };

  const fields = [
    ['name',       'Your Full Name',    'text', 'Lungile Sibitani'],
    ['business',   'Business Name',     'text', 'LS Dev Studio'],
    ['email',      'Business Email',    'email','hello@lsdevstudio.co.za'],
    ['phone',      'Phone Number',      'text', '011 000 0000'],
    ['vat_number', 'VAT Number',        'text', 'Optional'],
  ];

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <div style={{ fontFamily:'Syne,sans-serif', fontSize:26, fontWeight:700, color:'#e8eaf0' }}>Business Profile</div>
        <div style={{ color:'#6b7280', fontSize:13, marginTop:4 }}>This info appears on your invoices and PDFs</div>
      </div>

      {saved && (
        <div style={{ background:'rgba(0,229,160,0.1)', border:'1px solid rgba(0,229,160,0.2)', color:'#00e5a0', borderRadius:8, padding:'10px 16px', fontSize:13, marginBottom:20 }}>
          ✅ Profile saved successfully!
        </div>
      )}
      {error && (
        <div style={{ background:'rgba(255,77,109,0.1)', border:'1px solid rgba(255,77,109,0.2)', color:'#ff4d6d', borderRadius:8, padding:'10px 16px', fontSize:13, marginBottom:20 }}>
          {error}
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap:20 }}>
        {/* Logo */}
        <div style={{ background:'#141720', border:'1px solid #252a38', borderRadius:12, padding:20 }}>
          <div style={{ fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:16, fontWeight:500 }}>Business Logo</div>
          <div style={{ width:'100%', aspectRatio:'1', background:'#1c2030', border:'2px dashed #252a38', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', marginBottom:14, overflow:'hidden', cursor:'pointer' }}
            onClick={() => document.getElementById('logo-input').click()}>
            {preview
              ? <img src={preview} alt="logo" style={{ width:'100%', height:'100%', objectFit:'contain', padding:10 }} />
              : <div style={{ textAlign:'center', color:'#6b7280' }}>
                  <div style={{ fontSize:32, marginBottom:8 }}>🏢</div>
                  <div style={{ fontSize:12 }}>Click to upload logo</div>
                  <div style={{ fontSize:11, marginTop:4, color:'#3d4452' }}>PNG, JPG recommended</div>
                </div>
            }
          </div>
          <input id="logo-input" type="file" accept="image/*" style={{ display:'none' }} onChange={handleLogo} />
          <button onClick={() => document.getElementById('logo-input').click()}
            style={{ width:'100%', background:'#1c2030', border:'1px solid #252a38', color:'#e8eaf0', borderRadius:8, padding:'8px', fontSize:12, cursor:'pointer', fontFamily:'DM Sans,sans-serif' }}>
            {preview ? '🔄 Change Logo' : '📁 Upload Logo'}
          </button>
          {preview && (
            <button onClick={() => { setPreview(null); setLogo(null); localStorage.removeItem('invoiceza_logo'); }}
              style={{ width:'100%', background:'rgba(255,77,109,0.1)', border:'1px solid rgba(255,77,109,0.2)', color:'#ff4d6d', borderRadius:8, padding:'8px', fontSize:12, cursor:'pointer', fontFamily:'DM Sans,sans-serif', marginTop:8 }}>
              🗑 Remove Logo
            </button>
          )}
        </div>

        {/* Details */}
        <div style={{ background:'#141720', border:'1px solid #252a38', borderRadius:12, padding:20 }}>
          <div style={{ fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:16, fontWeight:500 }}>Business Details</div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
            {fields.map(([k, label, type, ph]) => (
              <div key={k}>
                <label style={lbl}>{label}</label>
                <input style={inp} type={type} placeholder={ph} value={form[k]} onChange={e => set(k, e.target.value)} />
              </div>
            ))}
            <div style={{ gridColumn:'1/-1' }}>
              <label style={lbl}>Business Address</label>
              <textarea style={{ ...inp, minHeight:80, resize:'vertical' }}
                placeholder="123 Main Street, Pretoria, 0001"
                value={form.address} onChange={e => set('address', e.target.value)} />
            </div>
          </div>
          <div style={{ marginTop:20, display:'flex', justifyContent:'flex-end' }}>
            <button onClick={save} style={{ background:'#00e5a0', color:'#0d0f14', border:'none', borderRadius:8, padding:'10px 24px', fontSize:14, fontWeight:600, cursor:'pointer', fontFamily:'DM Sans,sans-serif' }}>
              💾 Save Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const lbl = { display:'block', fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1px', marginBottom:6, fontWeight:500 };
const inp = { width:'100%', background:'#1c2030', border:'1px solid #252a38', borderRadius:8, color:'#e8eaf0', padding:'9px 12px', fontSize:13, fontFamily:'DM Sans,sans-serif', outline:'none', boxSizing:'border-box' };