import React, { useEffect, useState } from 'react';
import { getViewings } from '../api';

function fmtDuration(secs) {
  if (!secs) return '—';
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function fmtDate(dt) {
  if (!dt) return '—';
  return new Date(dt).toLocaleString('en-BD', {
    month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'
  });
}

export default function Viewings() {
  const [viewings, setViewings] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filters,  setFilters]  = useState({ deviceId:'', channelNumber:'', date:'' });
  const [msg,      setMsg]      = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.deviceId)      params.deviceId      = filters.deviceId;
      if (filters.channelNumber) params.channelNumber  = filters.channelNumber;
      if (filters.date)          params.date           = filters.date;
      const r = await getViewings(params);
      setViewings(r.data);
    } catch {
      setMsg('❌ Could not load viewing sessions');
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const handleFilter = (e) => {
    e.preventDefault();
    load();
  };

  const clearFilters = () => {
    setFilters({ deviceId:'', channelNumber:'', date:'' });
    setTimeout(load, 100);
  };

  return (
    <div>
      <div className="page-title">Viewing Sessions</div>
      <div className="page-sub">Browse all logged channel viewing events from IoT devices</div>

      {msg && (
        <div className="alert alert-error">
          {msg}
          <button onClick={() => setMsg('')}
            style={{ float:'right', background:'none', border:'none', cursor:'pointer', color:'inherit' }}>✕</button>
        </div>
      )}

      {/* Filters */}
      <div className="card" style={{ marginBottom:20 }}>
        <div className="card-title">Filter Sessions</div>
        <form onSubmit={handleFilter}
          style={{ display:'flex', gap:12, flexWrap:'wrap', alignItems:'flex-end' }}>
          <div style={{ flex:'1 1 150px' }}>
            <label className="form-label">Device ID</label>
            <input className="form-input" placeholder="DEV-001"
              value={filters.deviceId}
              onChange={e => setFilters({ ...filters, deviceId: e.target.value })} />
          </div>
          <div style={{ flex:'1 1 120px' }}>
            <label className="form-label">Channel #</label>
            <input className="form-input" type="number" placeholder="1"
              value={filters.channelNumber}
              onChange={e => setFilters({ ...filters, channelNumber: e.target.value })} />
          </div>
          <div style={{ flex:'1 1 150px' }}>
            <label className="form-label">Date</label>
            <input className="form-input" type="date"
              value={filters.date}
              onChange={e => setFilters({ ...filters, date: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary">Search</button>
          <button type="button" className="btn" onClick={clearFilters}>Clear</button>
        </form>
      </div>

      {/* Results */}
      <div className="card">
        <div className="card-title">
          Results — {viewings.length} session{viewings.length !== 1 ? 's' : ''}
        </div>

        {loading
          ? <div className="loading"><div className="spinner" /><div>Loading sessions...</div></div>
          : viewings.length === 0
            ? (
              <div className="loading" style={{ padding:'40px 0' }}>
                <div style={{ fontSize:32, marginBottom:10 }}>📭</div>
                <div>No sessions found.</div>
                <div style={{ fontSize:12, color:'#64748b', marginTop:6 }}>
                  Try seeding demo data from the Dashboard page.
                </div>
              </div>
            )
            : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Device</th>
                      <th>Channel</th>
                      <th>Location</th>
                      <th>Start Time</th>
                      <th>Duration</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewings.map(v => (
                      <tr key={v._id}>
                        <td style={{ fontFamily:'Space Mono', fontSize:12 }}>{v.deviceId}</td>
                        <td>
                          <span style={{ fontWeight:500 }}>{v.channelName}</span>
                          <span style={{ fontSize:11, color:'#64748b', marginLeft:6 }}>
                            Ch.{v.channelNumber}
                          </span>
                        </td>
                        <td style={{ color:'#64748b', fontSize:12 }}>{v.location || '—'}</td>
                        <td style={{ fontSize:12, color:'#64748b' }}>{fmtDate(v.startTime)}</td>
                        <td style={{ fontFamily:'Space Mono', fontSize:12 }}>
                          {fmtDuration(v.durationSeconds)}
                        </td>
                        <td>
                          {v.endTime
                            ? <span className="badge badge-teal">Completed</span>
                            : <span className="badge badge-coral">Live</span>
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
        }
      </div>
    </div>
  );
}