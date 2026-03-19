import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm]       = useState({ name:'', email:'', password:'', business:'' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const { register }          = useAuth();
  const navigate              = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.business);
      navigate('/dashboard');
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
        <div style={styles.sub}>Create your free account</div>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          {[['name','Your Name','text','e.g. Lungile Sibitani'],
            ['business','Business Name','text','e.g. LS Dev Studio'],
            ['email','Email','email','you@business.co.za'],
            ['password','Password','password','Min 6 characters']
          ].map(([k, label, type, ph]) => (
            <div key={k} style={styles.group}>
              <label style={styles.label}>{label}</label>
              <input style={styles.input} type={type} placeholder={ph}
                value={form[k]} onChange={e => set(k, e.target.value)}
                required={k !== 'business'} />
            </div>
          ))}
          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
        <p style={styles.foot}>Already have an account? <Link to="/login" style={styles.link}>Sign in</Link></p>
      </div>
    </div>
  );
}

const styles = {
  page:  { minHeight:'100vh', background:'#0d0f14', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'DM Sans, sans-serif' },
  card:  { background:'#141720', border:'1px solid #252a38', borderRadius:16, padding:'40px 36px', width:'100%', maxWidth:420 },
  logo:  { fontFamily:'Syne, sans-serif', fontSize:28, fontWeight:800, color:'#00e5a0', marginBottom:6 },
  sub:   { color:'#6b7280', fontSize:14, marginBottom:28 },
  error: { background:'rgba(255,77,109,0.1)', border:'1px solid rgba(255,77,109,0.2)', color:'#ff4d6d', borderRadius:8, padding:'10px 14px', fontSize:13, marginBottom:16 },
  group: { marginBottom:16 },
  label: { display:'block', fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:'1px', marginBottom:6, fontWeight:500 },
  input: { width:'100%', background:'#1c2030', border:'1px solid #252a38', borderRadius:8, color:'#e8eaf0', padding:'10px 12px', fontSize:13, fontFamily:'DM Sans, sans-serif', outline:'none', boxSizing:'border-box' },
  btn:   { width:'100%', background:'#00e5a0', color:'#0d0f14', border:'none', borderRadius:8, padding:'11px', fontSize:14, fontWeight:600, cursor:'pointer', marginTop:8, fontFamily:'DM Sans, sans-serif' },
  foot:  { textAlign:'center', marginTop:20, fontSize:13, color:'#6b7280' },
  link:  { color:'#00e5a0', textDecoration:'none' },
};