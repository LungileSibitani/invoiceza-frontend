import React, { useEffect, useState } from "react";
import { invoices as invoiceApi } from "../services/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const fmt = (n) => "R " + Number(n || 0).toLocaleString("en-ZA", { minimumFractionDigits: 2 });
const fmtShort = (n) => { const v = Number(n||0); return v >= 1000 ? "R" + (v/1000).toFixed(1) + "k" : "R" + v.toFixed(0); };

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background:"#1c2030", border:"1px solid #252a38", borderRadius:8, padding:"10px 14px" }}>
        <div style={{ fontSize:12, color:"#6b7280", marginBottom:4 }}>{label}</div>
        <div style={{ fontSize:14, fontWeight:600, color:"#00e5a0", fontFamily:"Syne,sans-serif" }}>{fmt(payload[0].value)}</div>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [stats, setStats]   = useState(null);
  const [recent, setRecent] = useState([]);
  const [chart, setChart]   = useState([]);

  useEffect(() => {
    invoiceApi.getStats().then(r => setStats(r.data));
    invoiceApi.getAll().then(r => {
      const all = r.data;
      setRecent(all.slice(0, 5));
      const months = {};
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = d.toLocaleString("en-ZA", { month: "short", year: "2-digit" });
        months[key] = 0;
      }
      all.forEach(inv => {
        const d = new Date(inv.issue_date);
        const key = d.toLocaleString("en-ZA", { month: "short", year: "2-digit" });
        if (months[key] !== undefined) months[key] += parseFloat(inv.total || 0);
      });
      setChart(Object.entries(months).map(([month, total]) => ({ month, total })));
    });
  }, []);

  const cards = [
    { label:"Total Invoiced",  value: fmt(stats && stats.total_value),   sub:(stats ? stats.total_count : 0) + " invoices",  color:"#00e5a0" },
    { label:"Collected",       value: fmt(stats && stats.paid_value),    sub:(stats ? stats.paid_count : 0) + " paid",       color:"#5b8df5" },
    { label:"Outstanding",     value: fmt(stats && stats.unpaid_value),  sub:(stats ? stats.unpaid_count : 0) + " pending",  color:"#ff6b35" },
    { label:"Overdue",         value: fmt(stats && stats.overdue_value), sub:(stats ? stats.overdue_count : 0) + " overdue", color:"#ff4d6d" },
  ];

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <div style={{ fontFamily:"Syne,sans-serif", fontSize:26, fontWeight:700, color:"#e8eaf0" }}>Dashboard</div>
        <div style={{ color:"#6b7280", fontSize:13, marginTop:4 }}>Your business overview</div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
        {cards.map(c => (
          <div key={c.label} style={{ background:"#141720", border:"1px solid #252a38", borderRadius:12, padding:20, borderTop:"3px solid " + c.color }}>
            <div style={{ fontSize:11, color:"#6b7280", textTransform:"uppercase", letterSpacing:"1.5px", marginBottom:10 }}>{c.label}</div>
            <div style={{ fontFamily:"Syne,sans-serif", fontSize:22, fontWeight:700, color:c.color }}>{c.value}</div>
            <div style={{ fontSize:12, color:"#6b7280", marginTop:6 }}>{c.sub}</div>
          </div>
        ))}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1.6fr 1fr", gap:20 }}>
        <div style={{ background:"#141720", border:"1px solid #252a38", borderRadius:12, padding:20 }}>
          <div style={{ fontFamily:"Syne,sans-serif", fontWeight:700, fontSize:15, color:"#e8eaf0", marginBottom:4 }}>Revenue (Last 6 Months)</div>
          <div style={{ fontSize:12, color:"#6b7280", marginBottom:20 }}>Total invoiced per month</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chart} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#252a38" vertical={false} />
              <XAxis dataKey="month" tick={{ fill:"#6b7280", fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={fmtShort} tick={{ fill:"#6b7280", fontSize:11 }} axisLine={false} tickLine={false} width={55} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill:"rgba(255,255,255,0.03)" }} />
              <Bar dataKey="total" fill="#00e5a0" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background:"#141720", border:"1px solid #252a38", borderRadius:12, padding:20 }}>
          <div style={{ fontFamily:"Syne,sans-serif", fontWeight:700, fontSize:15, color:"#e8eaf0", marginBottom:16 }}>Recent Invoices</div>
          {recent.length === 0
            ? <div style={{ color:"#6b7280", fontSize:13 }}>No invoices yet!</div>
            : recent.map(inv => (
              <div key={inv.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:"1px solid #252a38" }}>
                <div>
                  <div style={{ fontSize:13, fontWeight:500, color:"#e8eaf0" }}>{inv.client_name}</div>
                  <div style={{ fontSize:12, color:"#6b7280" }}>#{inv.number}</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontFamily:"Syne,sans-serif", fontWeight:600, fontSize:13, color: inv.status==="paid" ? "#00e5a0" : inv.is_overdue ? "#ff4d6d" : "#fbbf24" }}>{fmt(inv.total)}</div>
                  <div style={{ fontSize:11, color:"#6b7280", marginTop:2 }}>{inv.status==="paid" ? "Paid" : inv.is_overdue ? "Overdue" : "Unpaid"}</div>
                </div>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
}