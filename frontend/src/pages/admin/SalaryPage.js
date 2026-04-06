import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { salaryAPI, employeeAPI, attendanceAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const FREE_LEAVES = 5;
const EMPTY = { salaryId:'', empId:'', month:'', year: new Date().getFullYear(), basicSalary:'', hra:'', da:'', bonus:'', deduction:'', status:'pending' };

export default function SalaryPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isManager = user?.role === 'manager';

  const [salaries, setSalaries] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [attendances, setAttendances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'add' | 'edit'
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [del, setDel] = useState(null);

  const load = async () => {
    try {
      const [s, e, a] = await Promise.all([salaryAPI.getAll(), employeeAPI.getAll(), attendanceAPI.getAll()]);
      setSalaries(s.data); setEmployees(e.data); setAttendances(a.data);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const getAtt = () => attendances.find(a => a.empId === form.empId && a.month === form.month && String(a.year) === String(form.year));
  const calcLD = (basic, leaves) => (!leaves || leaves <= FREE_LEAVES) ? 0 : Math.round((Number(basic) / 26) * (leaves - FREE_LEAVES));

  const { att, ld, total } = (() => {
    const att = getAtt();
    const ld = calcLD(form.basicSalary, att?.leavesTaken);
    const total = Number(form.basicSalary||0) + Number(form.hra||0) + Number(form.da||0) + Number(form.bonus||0) - Number(form.deduction||0) - ld;
    return { att, ld, total };
  })();

  const handleSave = async (ev) => {
    ev.preventDefault(); setSaving(true);
    try {
      const payload = { ...form, basicSalary: Number(form.basicSalary), hra: Number(form.hra||0), da: Number(form.da||0), bonus: Number(form.bonus||0), deduction: Number(form.deduction||0), year: Number(form.year) };
      if (modal === 'add') { await salaryAPI.create(payload); toast.success('Salary record created!'); }
      else { await salaryAPI.update(form.salaryId, payload); toast.success('Salary updated!'); }
      setModal(null); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const getEmpName = (id) => employees.find(e => e.empId === id)?.name || id;

  const filtered = salaries.filter(s =>
    [s.empId, s.salaryId, s.month, getEmpName(s.empId)].some(v => v?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <div className="ph">
        <div className="ph-left">
          <h2>Salary Management</h2>
          <p>
            {isAdmin ? 'Admin: View all, create, edit & delete salary records' : ''}
            {isManager ? 'Manager: View all salaries, update existing records' : ''}
          </p>
        </div>
        {/* Only Admin can create new salary records */}
        {isAdmin && <button className="btn btn-primary" onClick={() => { setForm(EMPTY); setModal('add'); }}>+ Add Salary Record</button>}
      </div>

      {isManager && (
        <div className="alert alert-info">
          👔 <strong>Manager Access:</strong> You can view all employee salaries and edit existing salary records. To create or delete records, contact the Admin.
        </div>
      )}

      <div className="alert alert-warning" style={{ marginBottom: 20 }}>
        💰 <strong>Leave Policy:</strong> 5 free leaves/month. Beyond 5: <strong>Deduction = (Basic ÷ 26) × Excess Leaves</strong>
      </div>

      <div className="table-wrap">
        <div className="table-head">
          <div className="table-title">All Salary Records <span style={{ fontSize:11, color:'var(--text-2)', fontWeight:400, marginLeft:8 }}>{salaries.length} total</span></div>
          <div className="search-box"><span>🔍</span><input placeholder="Search emp, month..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        </div>
        {loading ? <div className="loading"><div className="spin" />Loading...</div>
          : filtered.length === 0 ? <div className="empty"><div className="empty-ic">💰</div><h3>No salary records</h3><p>{isAdmin ? 'Add the first salary record' : 'No records available yet'}</p></div>
          : (
            <table>
              <thead><tr>
                <th>Salary ID</th><th>Employee</th><th>Month</th><th>Basic</th><th>HRA</th><th>DA</th><th>Bonus</th><th>Leave Deduct</th><th>Net Salary</th><th>Status</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {filtered.map(sal => (
                  <tr key={sal._id}>
                    <td><span className="badge b-blue">{sal.salaryId}</span></td>
                    <td>
                      <div style={{ fontWeight:500 }}>{getEmpName(sal.empId)}</div>
                      <div style={{ fontSize:11, color:'var(--text-2)' }}>{sal.empId}</div>
                    </td>
                    <td><span className="badge b-purple">{sal.month} {sal.year}</span></td>
                    <td>₹{sal.basicSalary?.toLocaleString()}</td>
                    <td>₹{sal.hra?.toLocaleString()}</td>
                    <td>₹{sal.da?.toLocaleString()}</td>
                    <td>₹{sal.bonus?.toLocaleString()}</td>
                    <td>{sal.leaveDeduction > 0 ? <span className="badge b-red">-₹{sal.leaveDeduction?.toLocaleString()}</span> : <span className="badge b-green">₹0</span>}</td>
                    <td><strong style={{ color:'var(--green)', fontFamily:'Syne' }}>₹{sal.netSalary?.toLocaleString()}</strong></td>
                    <td><span className={`badge ${sal.status==='paid'?'b-green':'b-amber'}`}>{sal.status}</span></td>
                    <td>
                      <div className="acts">
                        {/* Both admin and manager can edit */}
                        <button className="btn btn-secondary btn-sm" onClick={() => { setForm({ ...sal }); setModal('edit'); }}>✏️ Edit</button>
                        {/* Only admin can delete */}
                        {isAdmin && <button className="btn btn-danger btn-sm" onClick={() => setDel(sal.salaryId)}>🗑️</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>

      {/* Add/Edit Modal - Admin can add, both can edit */}
      {modal && (
        <div className="overlay" onClick={() => setModal(null)}>
          <div className="modal" style={{ maxWidth:600 }} onClick={e => e.stopPropagation()}>
            <div className="modal-hd">
              <h3>{modal === 'add' ? 'Add Salary Record' : 'Edit Salary Record'}</h3>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-bd">
                <div className="fg2">
                  {modal === 'add' && (
                    <div className="fg"><label>Salary ID *</label><input value={form.salaryId} onChange={e => setForm({...form, salaryId:e.target.value})} placeholder="SAL001" required /></div>
                  )}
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
                      <option value="">Select month</option>
                      {MONTHS.map(m => <option key={m}>{m}</option>)}
                    </select>
                  </div>
                  <div className="fg"><label>Year *</label><input type="number" value={form.year} onChange={e => setForm({...form, year:e.target.value})} min="2020" max="2030" required /></div>
                  <div className="fg"><label>Basic Salary (₹) *</label><input type="number" value={form.basicSalary} onChange={e => setForm({...form, basicSalary:e.target.value})} placeholder="50000" min="0" required /></div>
                  <div className="fg"><label>HRA (₹)</label><input type="number" value={form.hra} onChange={e => setForm({...form, hra:e.target.value})} placeholder="10000" min="0" /></div>
                  <div className="fg"><label>DA (₹)</label><input type="number" value={form.da} onChange={e => setForm({...form, da:e.target.value})} placeholder="5000" min="0" /></div>
                  <div className="fg"><label>Bonus (₹)</label><input type="number" value={form.bonus} onChange={e => setForm({...form, bonus:e.target.value})} placeholder="2000" min="0" /></div>
                  <div className="fg"><label>Other Deductions (₹)</label><input type="number" value={form.deduction} onChange={e => setForm({...form, deduction:e.target.value})} placeholder="0" min="0" /></div>
                  <div className="fg">
                    <label>Status</label>
                    <select value={form.status||'pending'} onChange={e => setForm({...form, status:e.target.value})}>
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                    </select>
                  </div>
                </div>

                {form.basicSalary && (
                  <div className="sal-preview">
                    <div className="sal-preview-lbl">💰 Live Salary Preview</div>
                    {att ? (
                      <div style={{ marginBottom:10 }}>
                        <div style={{ fontSize:11.5, color:'var(--text-2)', marginBottom:5 }}>Attendance: {att.daysPresent}/{att.totalWorkingDays} · {att.leavesTaken} leaves taken</div>
                        <div className="leave-dots">
                          {Array.from({length: Math.min(att.leavesTaken, 12)}, (_,i) => <div key={i} className={`ld ${i < FREE_LEAVES ? 'free' : 'excess'}`} />)}
                        </div>
                        {att.leavesTaken > FREE_LEAVES && <div style={{ fontSize:11.5, color:'var(--red)', marginTop:5 }}>⚠️ {att.leavesTaken-FREE_LEAVES} excess leave(s) → -₹{ld.toLocaleString()}</div>}
                      </div>
                    ) : form.empId && form.month ? <div style={{ fontSize:11.5, color:'var(--text-2)', marginBottom:10 }}>No attendance found for {form.empId} in {form.month} {form.year}</div> : null}
                    <div className="sal-row"><span>Basic</span><span>₹{Number(form.basicSalary||0).toLocaleString()}</span></div>
                    <div className="sal-row"><span>HRA + DA</span><span>₹{(Number(form.hra||0)+Number(form.da||0)).toLocaleString()}</span></div>
                    <div className="sal-row"><span>Bonus</span><span>₹{Number(form.bonus||0).toLocaleString()}</span></div>
                    {ld > 0 && <div className="sal-row deduct"><span>Leave Deduction</span><span>-₹{ld.toLocaleString()}</span></div>}
                    {Number(form.deduction) > 0 && <div className="sal-row deduct"><span>Other Deductions</span><span>-₹{Number(form.deduction).toLocaleString()}</span></div>}
                    <div className="sal-row total"><span>Net Salary</span><span>₹{total.toLocaleString()}</span></div>
                  </div>
                )}
              </div>
              <div className="modal-ft">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : modal === 'add' ? 'Create Record' : 'Update Salary'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {del && (
        <div className="overlay" onClick={() => setDel(null)}>
          <div className="modal" style={{ maxWidth:380 }} onClick={e => e.stopPropagation()}>
            <div className="modal-hd"><h3>Delete Salary Record</h3><button className="modal-close" onClick={() => setDel(null)}>✕</button></div>
            <div className="modal-bd"><div className="confirm-icon">⚠️</div><p className="confirm-txt">Delete salary record <strong>{del}</strong>? This cannot be undone.</p></div>
            <div className="modal-ft">
              <button className="btn btn-secondary" onClick={() => setDel(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={async () => { await salaryAPI.delete(del); toast.success('Deleted'); setDel(null); load(); }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
