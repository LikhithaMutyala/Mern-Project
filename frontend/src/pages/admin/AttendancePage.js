import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { attendanceAPI, employeeAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const FREE = 5;
const EMPTY = { attendanceId:'', empId:'', month:'', year: new Date().getFullYear(), totalWorkingDays:'', daysPresent:'' };

export default function AttendancePage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [del, setDel] = useState(null);

  const load = async () => {
    try {
      const [a, e] = await Promise.all([attendanceAPI.getAll(), employeeAPI.getAll()]);
      setRecords(a.data); setEmployees(e.data);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const leaves = Math.max(0, Number(form.totalWorkingDays||0) - Number(form.daysPresent||0));
  const excess = Math.max(0, leaves - FREE);

  const handleSave = async (ev) => {
    ev.preventDefault();
    if (Number(form.daysPresent) > Number(form.totalWorkingDays)) { toast.error('Days present > working days'); return; }
    setSaving(true);
    try {
      const p = { ...form, totalWorkingDays: Number(form.totalWorkingDays), daysPresent: Number(form.daysPresent), year: Number(form.year) };
      if (modal === 'add') { await attendanceAPI.create(p); toast.success('Attendance recorded!'); }
      else { await attendanceAPI.update(form.attendanceId, p); toast.success('Updated!'); }
      setModal(null); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const getEmpName = (id) => employees.find(e => e.empId === id)?.name || id;
  const filtered = records.filter(r => [r.empId, r.attendanceId, r.month, getEmpName(r.empId)].some(v => v?.toLowerCase().includes(search.toLowerCase())));

  return (
    <div>
      <div className="ph">
        <div className="ph-left">
          <h2>Attendance</h2>
          <p>{records.length} records · 5 free leaves policy</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setForm(EMPTY); setModal('add'); }}>+ Record Attendance</button>
      </div>

      <div className="table-wrap">
        <div className="table-head">
          <div className="table-title">Attendance Records</div>
          <div className="search-box"><span>🔍</span><input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        </div>
        {loading ? <div className="loading"><div className="spin" />Loading...</div>
          : filtered.length === 0 ? <div className="empty"><div className="empty-ic">📅</div><h3>No records</h3></div>
          : (
            <table>
              <thead><tr>
                <th>ID</th><th>Employee</th><th>Month</th><th>Working Days</th><th>Present</th><th>Leaves</th><th>Attendance %</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {filtered.map(rec => {
                  const pct = Math.round((rec.daysPresent / rec.totalWorkingDays) * 100);
                  const col = pct >= 90 ? 'var(--green)' : pct >= 75 ? 'var(--amber)' : 'var(--red)';
                  const ex = Math.max(0, rec.leavesTaken - FREE);
                  return (
                    <tr key={rec._id}>
                      <td><span className="badge b-blue">{rec.attendanceId}</span></td>
                      <td><div style={{ fontWeight:500 }}>{getEmpName(rec.empId)}</div><div style={{ fontSize:11, color:'var(--text-2)' }}>{rec.empId}</div></td>
                      <td><span className="badge b-purple">{rec.month} {rec.year}</span></td>
                      <td style={{ textAlign:'center' }}>{rec.totalWorkingDays}</td>
                      <td style={{ textAlign:'center' }}>{rec.daysPresent}</td>
                      <td>
                        {rec.leavesTaken}
                        {ex > 0 && <span className="badge b-red" style={{ marginLeft:6 }}>+{ex} excess</span>}
                      </td>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <div className="prog-bar" style={{ width:60 }}><div className="prog-fill" style={{ width:`${pct}%`, background:col }} /></div>
                          <span style={{ fontSize:12 }}>{pct}%</span>
                        </div>
                      </td>
                      <td>
                        <div className="acts">
                          <button className="btn btn-secondary btn-sm" onClick={() => { setForm({ ...rec }); setModal('edit'); }}>✏️</button>
                          {isAdmin && <button className="btn btn-danger btn-sm" onClick={() => setDel(rec.attendanceId)}>🗑️</button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
      </div>

      {modal && (
        <div className="overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-hd">
              <h3>{modal === 'add' ? 'Record Attendance' : 'Edit Attendance'}</h3>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-bd">
                <div className="fg2">
                  <div className="fg"><label>Attendance ID *</label><input value={form.attendanceId} onChange={e => setForm({...form, attendanceId:e.target.value})} placeholder="ATT001" disabled={modal==='edit'} required /></div>
                  <div className="fg">
                    <label>Employee *</label>
                    <select value={form.empId} onChange={e => setForm({...form, empId:e.target.value})} required disabled={modal==='edit'}>
                      <option value="">Select employee</option>
                      {employees.map(e => <option key={e.empId} value={e.empId}>{e.empId} - {e.name}</option>)}
                    </select>
                  </div>
                  <div className="fg">
                    <label>Month *</label>
                    <select value={form.month} onChange={e => setForm({...form, month:e.target.value})} required>
                      <option value="">Select</option>
                      {MONTHS.map(m => <option key={m}>{m}</option>)}
                    </select>
                  </div>
                  <div className="fg"><label>Year *</label><input type="number" value={form.year} onChange={e => setForm({...form, year:e.target.value})} min="2020" max="2030" required /></div>
                  <div className="fg"><label>Total Working Days *</label><input type="number" value={form.totalWorkingDays} onChange={e => setForm({...form, totalWorkingDays:e.target.value})} placeholder="26" min="1" max="31" required /></div>
                  <div className="fg"><label>Days Present *</label><input type="number" value={form.daysPresent} onChange={e => setForm({...form, daysPresent:e.target.value})} placeholder="24" min="0" max={form.totalWorkingDays||31} required /></div>
                </div>

                {form.totalWorkingDays && form.daysPresent !== '' && (
                  <div className="sal-preview" style={{ marginTop:14 }}>
                    <div className="sal-preview-lbl">📅 Leave Summary</div>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                      <span style={{ fontSize:13 }}>{leaves} leave(s) taken</span>
                      <span className={`badge ${excess > 0 ? 'b-red' : leaves > 0 ? 'b-amber' : 'b-green'}`}>
                        {excess > 0 ? `${excess} excess` : leaves === 0 ? 'Full attendance' : `${FREE-leaves} more free`}
                      </span>
                    </div>
                    <div className="leave-dots">
                      {Array.from({length: Math.min(leaves, 12)}, (_,i) => <div key={i} className={`ld ${i < FREE ? 'free' : 'excess'}`} />)}
                      {Array.from({length: Math.max(0, FREE-leaves)}, (_,i) => <div key={`f${i}`} className="ld" />)}
                    </div>
                    <div style={{ fontSize:12, marginTop:8, color: excess > 0 ? 'var(--red)' : leaves === 0 ? 'var(--green)' : 'var(--amber)' }}>
                      {excess > 0 ? `⚠️ Salary deduction will apply for ${excess} excess leave(s)` : leaves === 0 ? '✓ Perfect attendance — no deduction' : `Within the 5-leave free limit`}
                    </div>
                  </div>
                )}
              </div>
              <div className="modal-ft">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : modal==='add' ? 'Record' : 'Update'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {del && (
        <div className="overlay" onClick={() => setDel(null)}>
          <div className="modal" style={{ maxWidth:380 }} onClick={e => e.stopPropagation()}>
            <div className="modal-hd"><h3>Delete Record</h3><button className="modal-close" onClick={() => setDel(null)}>✕</button></div>
            <div className="modal-bd"><div className="confirm-icon">⚠️</div><p className="confirm-txt">Delete attendance record <strong>{del}</strong>?</p></div>
            <div className="modal-ft">
              <button className="btn btn-secondary" onClick={() => setDel(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={async () => { await attendanceAPI.delete(del); toast.success('Deleted'); setDel(null); load(); }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
