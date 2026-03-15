import React, { useEffect, useState } from 'react';
import { getChannels, addChannel, deleteChannel } from '../api';

const CATEGORIES = ['general','news','entertainment','sports','kids','music'];
const BADGE_MAP  = { news:'badge-blue', entertainment:'badge-teal', sports:'badge-coral',
                     kids:'badge-amber', music:'badge-teal', general:'badge-blue' };

export default function Channels() {
  const [channels, setChannels] = useState([]);
  const [form, setForm]         = useState({ channelNumber:'', channelName:'', category:'general', irCode:'' });
  const [loading, setLoading]   = useState(true);
  const [msg, setMsg]           = useState('');

  const load = async () => {
    setLoading(true);
    try { const r = await getChannels(); setChannels(r.data); }
    catch { setMsg('❌ Could not load channels'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.channelNumber || !form.channelName) return setMsg('❌ Channel number and name are required');
    try {
      await addChannel({ ...form, channelNumber: Number(form.channelNumber) });
      setMsg('✅ Channel added!');
      setForm({ channelNumber:'', channelName:'', category:'general', irCode:'' });
      await load();
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Error adding channel'));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this channel?')) return;
    try { await deleteChannel(id); setMsg('✅ Channel deleted'); await load(); }
    catch { setMsg('❌ Could not delete channel'); }
  };

  return (
    <div>
      <div className="page-title">Channels</div>
      <div className="page-sub">Manage analog cable channel registry and IR code mappings</div>

      {msg && (
        <div className={`alert ${msg.includes('❌') ? 'alert-error' : 'alert-success'}`}>
          {msg}
          <button onClick={() => setMsg('')}
            style={{ float:'right', background:'none', border:'none', cursor:'pointer', color:'inherit' }}>✕</button>
        </div>
      )}

      <div className="grid-2">
        {/* Add Form */}
        <div className="card">
          <div className="card-title">Add New Channel</div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Channel Number</label>
              <input className="form-input" type="number" placeholder="1"
                value={form.channelNumber}
                onChange={e => setForm({ ...form, channelNumber: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Channel Name</label>
              <input className="form-input" placeholder="BTV"
                value={form.channelName}
                onChange={e => setForm({ ...form, channelName: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">IR Code (optional)</label>
              <input className="form-input" placeholder="0x20DF10EF"
                value={form.irCode}
                onChange={e => setForm({ ...form, irCode: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width:'100%' }}>
              + Add Channel
            </button>
          </form>
        </div>

        {/* Channel List */}
        <div className="card">
          <div className="card-title">Channel Registry ({channels.length})</div>
          {loading
            ? <div className="loading"><div className="spinner" /><div>Loading...</div></div>
            : channels.length === 0
              ? <div className="loading">No channels yet. Add one on the left.</div>
              : (
                <div className="table-wrap" style={{ maxHeight: 420, overflowY: 'auto' }}>
                  <table>
                    <thead>
                      <tr><th>Ch#</th><th>Name</th><th>Category</th><th>IR Code</th><th></th></tr>
                    </thead>
                    <tbody>
                      {channels.map(ch => (
                        <tr key={ch._id}>
                          <td style={{ fontFamily:'Space Mono', fontSize:12, color:'#64748b' }}>
                            {String(ch.channelNumber).padStart(2,'0')}
                          </td>
                          <td style={{ fontWeight:500 }}>{ch.channelName}</td>
                          <td>
                            <span className={`badge ${BADGE_MAP[ch.category] || 'badge-blue'}`}>
                              {ch.category}
                            </span>
                          </td>
                          <td style={{ fontFamily:'Space Mono', fontSize:11, color:'#64748b' }}>
                            {ch.irCode || '—'}
                          </td>
                          <td>
                            <button className="btn btn-danger"
                              style={{ padding:'4px 10px', fontSize:11 }}
                              onClick={() => handleDelete(ch._id)}>✕</button>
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
    </div>
  );
}