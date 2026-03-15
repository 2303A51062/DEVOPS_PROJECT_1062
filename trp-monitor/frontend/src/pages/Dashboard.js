import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';
import { getDashboardStats, getTRPData, getHourlyData, getLocations, seedData } from '../api';

const COLORS = ['#3b82f6','#14b8a6','#f59e0b','#f97316','#a855f7','#ec4899','#22c55e','#ef4444','#06b6d4','#84cc16'];

export default function Dashboard() {
  const [stats,   setStats]   = useState(null);
  const [trp,     setTrp]     = useState([]);
  const [hourly,  setHourly]  = useState([]);
  const [locs,    setLocs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [msg,     setMsg]     = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [s, t, h, l] = await Promise.all([
        getDashboardStats(), getTRPData(), getHourlyData(), getLocations()
      ]);
      setStats(s.data); setTrp(t.data); setHourly(h.data); setLocs(l.data);
    } catch {
      setMsg('❌ Could not connect to backend. Is the server running?');
    }
    setLoading(false);
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const r = await seedData();
      setMsg(r.data.message);
      await loadAll();
    } catch { setMsg('❌ Seeding failed'); }
    setSeeding(false);
  };

  useEffect(() => { loadAll(); }, []);

  if (loading) return (
    <div className="loading"><div className="spinner"/><div>Loading dashboard...</div></div>
  );

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:24 }}>
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-sub">Real-time TRP analytics for analog cable viewership</div>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button className="btn btn-success" onClick={handleSeed} disabled={seeding}>
            {seeding ? 'Seeding...' : '🌱 Seed Demo Data'}
          </button>
          <button className="btn" onClick={loadAll}>↻ Refresh</button>
        </div>
      </div>

      {msg && (
        <div className={`alert ${msg.includes('❌') ? 'alert-error' : 'alert-success'}`}>
          {msg}
        </div>
      )}

      {/* Metric Cards */}
      {stats && (
        <div className="metrics-grid">
          <div className="metric-card m-blue">
            <div className="m-label">Total Devices</div>
            <div className="m-value">{stats.totalDevices}</div>
            <div className="m-sub">Registered IoT meters</div>
          </div>
          <div className="metric-card m-teal">
            <div className="m-label">Total Sessions</div>
            <div className="m-value">{stats.totalViewings.toLocaleString()}</div>
            <div className="m-sub">Viewing events logged</div>
          </div>
          <div className="metric-card m-amber">
            <div className="m-label">Watch Hours</div>
            <div className="m-value">{stats.totalWatchHours}</div>
            <div className="m-sub">Total cumulative hours</div>
          </div>
          <div className="metric-card m-coral">
            <div className="m-label">Active Channels</div>
            <div className="m-value">{stats.activeChannels}</div>
            <div className="m-sub">Channels with viewership</div>
          </div>
        </div>
      )}

      {/* TRP Bar Chart + Pie */}
      <div className="grid-3" style={{ marginBottom:24 }}>
        <div className="card">
          <div className="card-title">TRP by Channel</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={trp.slice(0,10)} margin={{ top:0, right:10, bottom:0, left:-10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#252a38" />
              <XAxis dataKey="channelName" tick={{ fontSize:10, fill:'#64748b' }} />
              <YAxis tick={{ fontSize:10, fill:'#64748b' }} />
              <Tooltip
                contentStyle={{ background:'#13161e', border:'1px solid #252a38', borderRadius:8, fontSize:12 }}
                formatter={(v,n) => [v, n==='trp'?'TRP':'Sessions']}
              />
              <Bar dataKey="trp" name="TRP" radius={[4,4,0,0]}>
                {trp.slice(0,10).map((_, i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-title">Viewership Share</div>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={trp.slice(0,6)} dataKey="share" nameKey="channelName"
                cx="50%" cy="45%" outerRadius={80} innerRadius={40} paddingAngle={3}>
                {trp.slice(0,6).map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip
                contentStyle={{ background:'#13161e', border:'1px solid #252a38', borderRadius:8, fontSize:12 }}
                formatter={v => [`${v}%`, 'Share']}
              />
              <Legend iconSize={8} wrapperStyle={{ fontSize:11 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Hourly + Locations */}
      <div className="grid-2">
        <div className="card">
          <div className="card-title">Viewing Activity — Last 24 Hours</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={hourly} margin={{ top:0, right:10, bottom:0, left:-10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#252a38" />
              <XAxis dataKey="hour" tickFormatter={h => h===0?'12am':h<12?`${h}am`:h===12?'12pm':`${h-12}pm`}
                tick={{ fontSize:10, fill:'#64748b' }} />
              <YAxis tick={{ fontSize:10, fill:'#64748b' }} />
              <Tooltip contentStyle={{ background:'#13161e', border:'1px solid #252a38', borderRadius:8, fontSize:12 }} />
              <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2}
                dot={{ fill:'#3b82f6', r:3 }} name="Sessions" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-title">Top Locations</div>
          {locs.length === 0
            ? <div className="loading" style={{ padding:'30px 0' }}>No location data yet</div>
            : locs.slice(0,6).map((l, i) => {
                const max = locs[0].count;
                return (
                  <div key={i} style={{ marginBottom:12 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                      <span style={{ fontSize:12, color:'#e2e8f0' }}>{l.location}</span>
                      <span style={{ fontSize:11, color:'#64748b' }}>{l.count} sessions</span>
                    </div>
                    <div style={{ background:'#1a1e2a', borderRadius:4, height:6, overflow:'hidden' }}>
                      <div style={{ width:`${(l.count/max)*100}%`, height:'100%',
                        background: COLORS[i], borderRadius:4 }} />
                    </div>
                  </div>
                );
              })
          }
        </div>
      </div>

      {/* TRP Table */}
      <div className="card" style={{ marginTop:24 }}>
        <div className="card-title">Full TRP Rankings</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Channel</th>
                <th>Sessions</th>
                <th>TRP Score</th>
                <th>Share %</th>
                <th>TRP Bar</th>
              </tr>
            </thead>
            <tbody>
              {trp.map((ch, i) => (
                <tr key={i}>
                  <td style={{ color:'#64748b', fontFamily:'Space Mono', fontSize:12 }}>{i+1}</td>
                  <td style={{ fontWeight:500 }}>{ch.channelName}</td>
                  <td>{ch.viewingCount}</td>
                  <td style={{ fontFamily:'Space Mono', color: i===0 ? '#3b82f6' : '#e2e8f0' }}>
                    {ch.trp}
                  </td>
                  <td style={{ color:'#64748b' }}>{ch.share}%</td>
                  <td>
                    <div className="trp-bar-wrap">
                      <div className="trp-bar" style={{ width:`${Math.min(ch.trp,100)}%`,
                        background: COLORS[i%COLORS.length] }} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}