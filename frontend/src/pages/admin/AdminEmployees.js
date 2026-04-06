import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { employeeAPI } from '../../services/api';

const DEPTS = ['Engineering','Sales','HR','Finance','Marketing','Operations','Legal','IT','Design','Product'];
const DESIGS = ['Manager','Senior Engineer','Engineer','Analyst','Executive','Lead','Director','Associate','Intern'];
const EMPTY = { empId:'', name:'', email:'', department:'', designation:'', phoneNumber:'', joiningDate:'' };

export default function AdminEmployees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [del, setDel] = useState(null);

  const load = () => employeeAPI.getAll().then(r => setEmployees(r.data)).catch(() => toast.error('Failed')).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(EMPTY); setModal('add'); };
  const openEdit = (e) => { setForm({ ...e, joiningDate: e.joiningDate?.split('T')[0] || '', email: e.email || '' }); setModal('edit'); };

  const handleSave = async (ev) => {
    ev.preventDefault(); setSaving(true);
    try {
      if (modal === 'add') { await employeeAPI.create(form); toast.success('Employee added!'); }
      else { await employeeAPI.update(form.empId, form); toast.success('Updated!'); }
      setModal(null); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await employeeAPI.delete(del); toast.success('Employee deleted'); setDel(null); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const filtered = employees.filter(e =>
    [e.name, e.empId, e.department, e.designation].some(v => v?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <div className="ph">
        <div className="ph-left">
          <h2>Employees</h2>
          <p>{employees.length} employees · Admin can add, edit and delete</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Employee</button>
      </div>

      <div className="table-wrap">
        <div className="table-head">
          <div className="table-title">Employee Directory</div>
          <div className="search-box"><span>🔍</span><input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        </div>
        {loading ? <div className="loading"><div className="spin" />Loading...</div>
          : filtered.length === 0 ? <div className="empty"><div className="empty-ic">👥</div><h3>No employees found</h3><p>Add your first employee</p></div>
          : (
            <table>
              <thead><tr>
                <th>ID</th><th>Name</th><th>Department</th><th>Designation</th><th>Phone</th><th>Joining</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {filtered.map((emp, i) => (
                  <tr key={emp._id}>
                    <td><span className="badge b-purple">{emp.empId}</span></td>
                    <td><div className="emp-cell"><div className={`emp-av av${i%5}`}>{emp.name.charAt(0)}</div><span>{emp.name}</span></div></td>
                    <td>{emp.department}</td>
                    <td>{emp.designation}</td>
                    <td style={{ color:'var(--text-2)' }}>{emp.phoneNumber}</td>
                    <td style={{ color:'var(--text-2)' }}>{new Date(emp.joiningDate).toLocaleDateString()}</td>
                    <td>
                      <div className="acts">
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(emp)}>✏️ Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDel(emp.empId)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>

      {modal && (
        <div className="overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-hd">
              <h3>{modal === 'add' ? 'Add Employee' : 'Edit Employee'}</h3>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-bd">
                <div className="fg2">
                  <div className="fg"><label>Employee ID *</label><input value={form.empId} onChange={e => setForm({...form, empId:e.target.value})} placeholder="EMP001" disabled={modal==='edit'} required /></div>
                  <div className="fg"><label>Full Name *</label><input value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="John Doe" required /></div>
                  <div className="fg"><label>Email *</label><input type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} placeholder="emp@company.com" required /></div>
                  <div className="fg"><label>Phone *</label><input value={form.phoneNumber} onChange={e => setForm({...form, phoneNumber:e.target.value})} placeholder="+91 9876543210" required /></div>
                  <div className="fg"><label>Department *</label>
                    <select value={form.department} onChange={e => setForm({...form, department:e.target.value})} required>
                      <option value="">Select...</option>{DEPTS.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="fg"><label>Designation *</label>
                    <select value={form.designation} onChange={e => setForm({...form, designation:e.target.value})} required>
                      <option value="">Select...</option>{DESIGS.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="fg"><label>Joining Date *</label><input type="date" value={form.joiningDate} onChange={e => setForm({...form, joiningDate:e.target.value})} required /></div>
                </div>
              </div>
              <div className="modal-ft">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : modal === 'add' ? 'Add Employee' : 'Update'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {del && (
        <div className="overlay" onClick={() => setDel(null)}>
          <div className="modal" style={{ maxWidth:380 }} onClick={e => e.stopPropagation()}>
            <div className="modal-hd"><h3>Delete Employee</h3><button className="modal-close" onClick={() => setDel(null)}>✕</button></div>
            <div className="modal-bd"><div className="confirm-icon">⚠️</div><p className="confirm-txt">Delete employee <strong>{del}</strong>? This action cannot be undone.</p></div>
            <div className="modal-ft">
              <button className="btn btn-secondary" onClick={() => setDel(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
