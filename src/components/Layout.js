import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import NotificationBell from './NotificationBell';

export default function Layout() {
  const { user, logout } = useAuth();
  const { dark, toggle, bg, surface, border, text, muted, input } = useTheme();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login'); };

  const navStyle = ({ isActive }) => ({
    display:'flex', alignItems:'center', gap:10, padding:'10px 12px',
    borderRadius:8, cursor:'pointer', fontSize:14, textDecoration:'none', marginBottom:4,
    color: isActive ? '#00e5a0' : muted,
    background: isActive ? 'rgba(0,229,160,0.1)' : 'transparent',
    fontWeight: isActive ? 500 : 400, transition:'all 0.15s',
  });

  return (
    <div style={{ display:'flex', minHeight:'100vh', fontFamily:'DM Sans, sans-serif', background: bg, transition:'background 0.2s' }}>
      {/* Sidebar */}
      <aside style={{ width:220, background: surface, borderRight:'1px solid ' + border, display:'flex', flexDirection:'column', position:'fixed', top:0, left:0, bottom:0, transition:'background 0.2s' }}>
        <div style={{ padding:'28px 20px 20px', borderBottom:'1px solid ' + border }}>
          <div style={{ fontFamily:'Syne,sans-serif', fontSize:20, fontWeight:800, color:'#00e5a0' }}>InvoiceZA</div>
          <div style={{ fontSize:10, color: muted, letterSpacing:2, textTransform:'uppercase', marginTop:2 }}>SMME Tracker</div>
        </div>
        <nav style={{ padding:'16px 12px', flex:1 }}>
          <div style={{ fontSize:10, color: muted, letterSpacing:2, textTransform:'uppercase', padding:'0 8px', marginBottom:8 }}>Menu</div>
          <NavLink to="/dashboard"  style={navStyle}>◈ Dashboard</NavLink>
          <NavLink to="/invoices"   style={navStyle}>🧾 Invoices</NavLink>
          <NavLink to="/quotes"     style={navStyle}>📋 Quotes</NavLink>
          <NavLink to="/tax-report" style={navStyle}>📊 Tax Report</NavLink>
          <NavLink to="/clients"    style={navStyle}>👥 Clients</NavLink>
          <div style={{ fontSize:10, color: muted, letterSpacing:2, textTransform:'uppercase', padding:'16px 8px 8px', marginTop:8 }}>Settings</div>
          <NavLink to="/profile"    style={navStyle}>⚙️ Business Profile</NavLink>
        </nav>
        <div style={{ padding:'16px 20px', borderTop:'1px solid ' + border }}>
          <div style={{ fontSize:12, color: text, marginBottom:2 }}>{user?.name}</div>
          <div style={{ fontSize:11, color: muted, marginBottom:12 }}>{user?.email}</div>
          <button onClick={handleLogout} style={{ width:'100%', background:'rgba(255,77,109,0.1)', border:'1px solid rgba(255,77,109,0.2)', color:'#ff4d6d', borderRadius:8, padding:'8px', fontSize:12, cursor:'pointer', fontFamily:'DM Sans,sans-serif' }}>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div style={{ marginLeft:220, flex:1, display:'flex', flexDirection:'column' }}>
        <header style={{ background: surface, borderBottom:'1px solid ' + border, padding:'12px 32px', display:'flex', justifyContent:'space-between', alignItems:'center', transition:'background 0.2s' }}>
          {/* Theme toggle */}
          <button onClick={toggle} title="Toggle theme" style={{ background: input, border:'1px solid ' + border, borderRadius:20, padding:'6px 14px', cursor:'pointer', fontSize:13, color: text, display:'flex', alignItems:'center', gap:8, fontFamily:'DM Sans,sans-serif', transition:'all 0.2s' }}>
            <span style={{ fontSize:16 }}>{dark ? '☀️' : '🌙'}</span>
            <span style={{ fontSize:12 }}>{dark ? 'Light mode' : 'Dark mode'}</span>
          </button>
          <NotificationBell />
        </header>
        <main style={{ flex:1, padding:32, transition:'background 0.2s' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}