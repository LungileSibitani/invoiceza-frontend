import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

export default function ClientRegister() {
  const [form, setForm]       = useState({ email:'', password:'', client_code:'' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const navigate              = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/client-auth/register', form);
      localStorage.setItem('client_token', res.data.token);
      localStorage.setItem('client_info', JSON.stringify(res.data.client));
      navigate('/client/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>InvoiceZA</div>
        <div style={styles.badge}>Client Portal</div>
        <div style={styles.sub}>Create your client account</div>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div style={styles.group}>
            <label style={styles.label}>Your Email</label>
            <input style={styles.input} type="email" placeholder="you@email.com"
              value={form.email} onChange={e => set('email', e.target.value)} required />
          </div>
          <div style={styles.group}>
            <label style={styles.label}>Password</label>
            <input style={styles.input} type="password" placeholder="Min 6 characters"
              value={form.password} onChange={e => set('password', e.target.value)} required />
          </div>
          <div style={styles.group}>
            <label style={styles.label}>Your Client Email (given by your SMME)</label>
            <input style={styles.input} type="text" placeholder="email your SMME registered you with"
              value={form.client_code} onChange={e => set('client_code', e.target.value)} required />
            <div style={styles.hint}>Ask your service provider for this. It is the email they used when adding you as a client.</div>
          </div>
          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
        <p style={styles.foot}>Already have an account? <Link to="/client/login" style={styles.link}>Sign in</Link></p>
        <p style={styles.foot}><Link to="/login" style={styles.linkMuted}>Are you an SMME? Sign in here</Link></p>
      </div>
    </div>
  );
}

const styles = {
  page:     { minHeight:'100vh', background:'#0d0f14', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'DM Sans, sans-serif' },
  card:     { background:'#141720', border:'1px solid #252a38', borderRadius:16, padding:'40px 36px', width:'100%', maxWidth:420 },
  logo:     { fontFamily:'Syne, sans-serif', fontSize:26, fontWeight:800, color:'#00e5a0', marginBottom:6 },
  badge:    { display:'inline-block', background:'rgba(91,141,245,0.15)', color:'#5b8df5', border:'1px solid rgba(91,141,245,0.3)', borderRadius:20, padding:'3px 12px', fontSize:11, fontWeight:600, letterSpacing:1, marginBottom:12 },
  sub:      { color:'#6b7280', fontSize:14, marginBottom:24 },
  error:    { background:'rgba(255,77,109,0.1)', border:'1px solid rgba(255,77,109,0.2)', color:'#ff4d6d', borderRadius:8, padding:'10px 14px', fontSize:13, marginBottom:16 },
  group:    { marginBottom:16 },
  label:    { display:'block', fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1px', marginBottom:6, fontWeight:500 },
  input:    { width:'100%', background:'#1c2030', border:'1px solid #252a38', borderRadius:8, color:'#e8eaf0', padding:'10px 12px', fontSize:13, fontFamily:'DM Sans, sans-serif', outline:'none', boxSizing:'border-box' },
  hint:     { fontSize:11, color:'#3d4452', marginTop:6 },
  btn:      { width:'100%', background:'#5b8df5', color:'white', border:'none', borderRadius:8, padding:'11px', fontSize:14, fontWeight:600, cursor:'pointer', marginTop:8, fontFamily:'DM Sans, sans-serif' },
  foot:     { textAlign:'center', marginTop:14, fontSize:13, color:'#6b7280' },
  link:     { color:'#5b8df5', textDecoration:'none' },
  linkMuted:{ color:'#3d4452', textDecoration:'none', fontSize:12 },
};