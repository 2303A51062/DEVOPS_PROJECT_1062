import React, { useEffect, useState } from 'react';
import { getDevices, addDevice, deleteDevice } from '../api';

export default function Devices() {
  const [devices, setDevices] = useState([]);
  const [form,    setForm]    = useState({ deviceId:'', location:'', area:'urban', connectionType:'wifi' });
  const [loading, setLoading] = useState(true);
  const [msg,     setMsg]     = useState('');

  const load = async () => {
    setLoading(true);
    try { const r = await getDevices(); setDevices(r.data); }
    catch { setMsg('❌ Could not load devices'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.deviceId || !form.location) return setMsg('❌ Please fill all fields');
    try {
      await addDevice(form);
      setMsg('✅ Device added successfully!');
      setForm({ deviceId:'', location:'', area:'urban', connectionType:'wifi' });
      await load();
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Error adding device'));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this device?')) return;
    await deleteDevice(id);
    setMsg('✅ Device deleted');
    await load();
  };

  return (
    <div>
      <div className="page-title">Devices</div>
      <div className="page-sub">Register and manage ESP32 IoT monitoring units</div>

      {msg && (
        <div className={`alert ${msg.includes('❌') ? 'alert-error' : 'alert-success'}`}>
          {msg} <button onClick={()=>setMsg('')} style={{ float:'right', background:'none', border:'none', cursor:'pointer', color:'inherit' }}>✕</button>
        </div>
      )}

      <div className="grid-2">
        {/* Add Device Form */}
        <div className="card">
          <div className="card-title">Add New Device</div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Device ID (e.g. DEV-001)</label>
              <input className="form-input" placeholder="DEV-001"
                value={form.deviceId} onChange={e => setForm({...form, deviceId: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Location / Address</label>
              <input className="form-input" placeholder="Dhaka, Mirpur"
                value={form.location} onChange={e => setForm({...form, location: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Area Type</label>
              <select className="form-select" value={form.area} onChange={e => setForm({...form, area: e.target.value})}>
                <option value="urban">Urban</option>
                <option value="rural">Rural</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Connection Type</label>
              <select className="form-select" value={form.connectionType} onChange={e => setForm({...form, connectionType: e.target.value})}>
                <option value="wifi">Wi-Fi</option>
                <option value="rs485">RS-485</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width:'100%' }}>
              + Add Device
            </button>
          </form>
        </div>

        {/* Device List */}
        <div className="card">
          <div className="card-title">Registered Devices ({devices.length})</div>
          {loading
            ? <div className="loading"><div className="spinner"/><div>Loading...</div></div>
            : devices.length === 0
              ? <div className="loading">No devices yet. Add one on the left.</div>
              : (
                <div className="table-wrap" style={{ maxHeight:400, overflowY:'auto' }}>
                  <table>
                    <thead>
                      <tr><th>Device ID</th><th>Location</th><th>Area</th><th>Conn.</th><th></th></tr>
                    </thead>
                    <tbody>
                      {devices.map(d => (
                        <tr key={d._id}>
                          <td style={{ fontFamily:'Space Mono', fontSize:12 }}>{d.deviceId}</td>
                          <td>{d.location}</td>
                          <td>
                            <span className={`badge ${d.area==='urban' ? 'badge-blue' : 'badge-amber'}`}>
                              {d.area}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${d.connectionType==='wifi' ? 'badge-teal' : 'badge-coral'}`}>
                              {d.connectionType}
                            </span>
                          </td>
                          <td>
                            <button className="btn btn-danger" style={{ padding:'4px 10px', fontSize:11 }}
                              onClick={() => handleDelete(d.deviceId)}>✕</button>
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