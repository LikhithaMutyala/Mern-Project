import React, { useEffect, useState } from 'react';
import { attendanceAPI, employeeAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const FREE = 5;

export function MyAttendance() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { attendanceAPI.getAll().then(r => setRecords(r.data)).finally(() => setLoading(false)); }, []);

  if (loading) return <div className="loading"><div className="spin" />Loading...</div>;

  if (!user?.empId) return (
    <div><div className="ph"><div className="ph-left"><h2>My Attendance</h2></div></div>
      <div className="alert alert-warning">⚠️ No Employee ID linked. Contact your Admin.</div></div>
  );

  const avgPct = records.length ? Math.round(records.reduce((s, r) => s + (r.daysPresent / r.totalWorkingDays) * 100, 0) / records.length) : 0;
  const totalExcess = records.reduce((s, r) => s + Math.max(0, r.leavesTaken - FREE), 0);

  return (
    <div>
      <div className="ph">
        <div className="ph-left"><h2>My Attendance</h2><p>Monthly attendance records · {user?.empId} · Private</p></div>
      </div>

      <div className="stats">
        <div className="stat purple"><div className="stat-ic purple">📅</div><div className="stat-val">{records.length}</div><div className="stat-lbl">Months</div></div>
        <div className="stat green"><div className="stat-ic green">📊</div><div className="stat-val">{avgPct}%</div><div className="stat-lbl">Avg Attendance</div></div>
        <div className={`stat ${totalExcess > 0 ? 'pink' : 'green'}`}>
          <div className={`stat-ic ${totalExcess > 0 ? 'pink' : 'green'}`}>{totalExcess > 0 ? '⚠️' : '✅'}</div>
          <div className="stat-val">{totalExcess}</div>
          <div className="stat-lbl">Excess Leaves</div>
        </div>
      </div>

      {totalExcess > 0 && <div className="alert alert-warning">⚠️ You have {totalExcess} total excess leave(s) which triggered salary deductions.</div>}

      {records.length === 0
        ? <div className="empty"><div className="empty-ic">📅</div><h3>No attendance records</h3><p>Records appear here once your HR logs them</p></div>
        : (
          <div className="table-wrap">
            <div className="table-head"><div className="table-title">Attendance History</div></div>
            <table>
              <thead><tr>
                <th>Month</th><th>Working Days</th><th>Present</th><th>Leaves</th><th>Free Leaves</th><th>Excess</th><th>%</th><th>Status</th>
              </tr></thead>
              <tbody>
                {records.map(rec => {
                  const pct = Math.round((rec.daysPresent / rec.totalWorkingDays) * 100);
                  const ex = Math.max(0, rec.leavesTaken - FREE);
                  const col = pct >= 90 ? 'var(--green)' : pct >= 75 ? 'var(--amber)' : 'var(--red)';
                  return (
                    <tr key={rec._id}>
                      <td><span className="badge b-purple">{rec.month} {rec.year}</span></td>
                      <td style={{ textAlign:'center' }}>{rec.totalWorkingDays}</td>
                      <td style={{ textAlign:'center' }}>{rec.daysPresent}</td>
                      <td style={{ textAlign:'center' }}>{rec.leavesTaken}</td>
                      <td>
                        <div className="leave-dots">
                          {Array.from({length: Math.min(rec.leavesTaken, FREE)}, (_,i) => <div key={i} className="ld free" />)}
                          {Array.from({length: Math.max(0, FREE-rec.leavesTaken)}, (_,i) => <div key={`e${i}`} className="ld" />)}
                        </div>
                        <div style={{ fontSize:10, color:'var(--text-2)', marginTop:2 }}>{Math.min(rec.leavesTaken, FREE)}/5</div>
                      </td>
                      <td>{ex > 0 ? <span className="badge b-red">{ex} excess</span> : <span className="badge b-green">None</span>}</td>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                          <div className="prog-bar" style={{ width:50 }}><div className="prog-fill" style={{ width:`${pct}%`, background:col }} /></div>
                          <span style={{ fontSize:11.5 }}>{pct}%</span>
                        </div>
                      </td>
                      <td>
                        {ex > 0 ? <span className="badge b-red">Deduction</span>
                          : rec.leavesTaken === 0 ? <span className="badge b-green">Perfect</span>
                          : <span className="badge b-amber">Good</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
    </div>
  );
}

export function MyProfile() {
  const { user } = useAuth();
  const [emp, setEmp] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.empId) {
      employeeAPI.getMe().then(r => setEmp(r.data)).catch(() => {}).finally(() => setLoading(false));
    } else { setLoading(false); }
  }, [user]);

  if (loading) return <div className="loading"><div className="spin" />Loading...</div>;

  const avCls = user?.role === 'admin' ? 's-av-admin' : user?.role === 'manager' ? 's-av-manager' : 's-av-employee';

  return (
    <div>
      <div className="ph"><div className="ph-left"><h2>My Profile</h2><p>Your account and employee details</p></div></div>

      <div className="profile-hero">
        <div className={`profile-av ${avCls}`}>{user?.name?.charAt(0).toUpperCase()}</div>
        <div className="profile-info">
          <h2>{user?.name}</h2>
          <p>{emp ? `${emp.designation} · ${emp.department}` : user?.email}</p>
          <div className="profile-tags">
            <span className={`role-chip rc-${user?.role}`}>{user?.role}</span>
            {emp && <span className="badge b-purple">{emp.empId}</span>}
          </div>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        <div className="card">
          <div className="card-title">Account Info</div>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {[['Name', user?.name], ['Email', user?.email], ['Role', user?.role], ['Employee ID', user?.empId || 'Not linked']].map(([l,v]) => (
              <div key={l} className="info-item"><label>{l}</label><div className="info-val">{v}</div></div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-title">Employee Details</div>
          {emp ? (
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {[
                ['Employee ID', emp.empId],
                ['Department', emp.department],
                ['Designation', emp.designation],
                ['Phone', emp.phoneNumber],
                ['Joining Date', new Date(emp.joiningDate).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })],
              ].map(([l,v]) => (
                <div key={l} className="info-item"><label>{l}</label><div className="info-val">{v}</div></div>
              ))}
            </div>
          ) : (
            <div className="alert alert-warning" style={{ marginBottom:0 }}>
              ⚠️ No employee record linked. Ask your HR Admin to create a record with your Employee ID.
              {user?.empId && <div style={{ marginTop:6 }}>Your Employee ID: <strong>{user.empId}</strong></div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
