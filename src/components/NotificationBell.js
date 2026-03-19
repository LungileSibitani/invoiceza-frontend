import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

export default function NotificationBell() {
  const [data, setData]       = useState({ notifications:[], unread:0 });
  const [open, setOpen]       = useState(false);
  const ref                   = useRef();
  const navigate              = useNavigate();

  const load = () => API.get('/notifications').then(r => setData(r.data)).catch(()=>{});

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000); // poll every 30s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = async () => {
    await API.patch('/notifications/read-all');
    load();
  };

  const handleClick = async (n) => {
    await API.patch('/notifications/' + n.id + '/read');
    setOpen(false);
    if (n.link) navigate(n.link);
    load();
  };

  const typeIcon = (type) => {
    if (type==='invoice') return '🧾';
    if (type==='quote')   return '📋';
    if (type==='payment') return '💰';
    if (type==='overdue') return '⚠️';
    return '🔔';
  };

  const timeAgo = (date) => {
    const diff = Math.floor((Date.now() - new Date(date)) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return Math.floor(diff/60) + 'm ago';
    if (diff < 86400) return Math.floor(diff/3600) + 'h ago';
    return Math.floor(diff/86400) + 'd ago';
  };

  return (
    <div ref={ref} style={{ position:'relative' }}>
      <button onClick={() => setOpen(o => !o)} style={{ position:'relative', background:'#1c2030', border:'1px solid #252a38', borderRadius:10, padding:'8px 12px', cursor:'pointer', color:'#e8eaf0', fontSize:16 }}>
        🔔
        {data.unread > 0 && (
          <span style={{ position:'absolute', top:-6, right:-6, background:'#ff4d6d', color:'white', borderRadius:'50%', width:18, height:18, fontSize:10, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Syne,sans-serif' }}>
            {data.unread > 9 ? '9+' : data.unread}
          </span>
        )}
      </button>

      {open && (
        <div style={{ position:'absolute', right:0, top:'calc(100% + 8px)', width:340, background:'#141720', border:'1px solid #252a38', borderRadius:12, boxShadow:'0 20px 60px rgba(0,0,0,0.5)', zIndex:1000, overflow:'hidden' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'14px 16px', borderBottom:'1px solid #252a38' }}>
            <span style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:14, color:'#e8eaf0' }}>Notifications</span>
            {data.unread > 0 && (
              <button onClick={markAllRead} style={{ background:'none', border:'none', color:'#00e5a0', fontSize:11, cursor:'pointer', fontFamily:'DM Sans,sans-serif' }}>Mark all read</button>
            )}
          </div>
          <div style={{ maxHeight:360, overflowY:'auto' }}>
            {data.notifications.length === 0
              ? <div style={{ padding:'32px 16px', textAlign:'center', color:'#6b7280', fontSize:13 }}>No notifications yet</div>
              : data.notifications.map(n => (
                <div key={n.id} onClick={() => handleClick(n)}
                  style={{ padding:'12px 16px', borderBottom:'1px solid #1c2030', cursor:'pointer', background: n.is_read ? 'transparent' : 'rgba(0,229,160,0.04)', display:'flex', gap:12, alignItems:'flex-start' }}>
                  <span style={{ fontSize:18, marginTop:1 }}>{typeIcon(n.type)}</span>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:13, fontWeight: n.is_read ? 400 : 600, color: n.is_read ? '#6b7280' : '#e8eaf0', marginBottom:2 }}>{n.title}</div>
                    <div style={{ fontSize:12, color:'#6b7280', marginBottom:4, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{n.message}</div>
                    <div style={{ fontSize:11, color:'#3d4452' }}>{timeAgo(n.created_at)}</div>
                  </div>
                  {!n.is_read && <div style={{ width:7, height:7, borderRadius:'50%', background:'#00e5a0', marginTop:4, flexShrink:0 }} />}
                </div>
              ))
            }
          </div>
        </div>
      )}
    </div>
  );
}