import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { employeeAPI, salaryAPI, attendanceAPI } from '../services/api';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({ employees: [], salaries: [], attendances: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const isPrivileged = user?.role === 'admin' || user?.role === 'manager';
    Promise.all([
      isPrivileged ? employeeAPI.getAll() : Promise.resolve({ data: [] }),
      salaryAPI.getAll(),
      attendanceAPI.getAll(),
    ]).then(([e, s, a]) => {
      setData({ employees: e.data, salaries: s.data, attendances: a.data });
    }).catch(console.error).finally(() => setLoading(false));
  }, [user]);

  if (loading) return <div className="loading"><div className="spin" />Loading dashboard...</div>;

  const isAdmin = user?.role === 'admin';
  const isManager = user?.role === 'manager';
  const isEmployee = user?.role === 'employee';

  const totalPayroll = data.salaries.reduce((s, r) => s + (r.netSalary || 0), 0);
  const avgAtt = data.attendances.length
    ? Math.round(data.attendances.reduce((s, a) => s + (a.daysPresent / a.totalWorkingDays) * 100, 0) / data.attendances.length)
    : 0;
  const overLeave = data.attendances.filter(a => a.leavesTaken > 5).length;

  return (
    <div>
      <div className="ph">
        <div className="ph-left">
          <h2>Dashboard</h2>
          <p>Welcome back, {user?.name} · {new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}</p>
        </div>
        <span className={`role-chip rc-${user?.role}`}>{user?.role}</span>
      </div>

      {/* Stats */}
      <div className="stats">
        {(isAdmin || isManager) && (
          <div className="stat purple">
            <div className="stat-ic purple">👥</div>
            <div className="stat-val">{data.employees.length}</div>
            <div className="stat-lbl">Employees</div>
          </div>
        )}
        <div className={`stat ${isEmployee ? 'purple' : 'green'}`}>
          <div className={`stat-ic ${isEmployee ? 'purple' : 'green'}`}>💰</div>
          <div className="stat-val">
            {isEmployee ? data.salaries.length : `₹${(totalPayroll / 100000).toFixed(1)}L`}
          </div>
          <div className="stat-lbl">{isEmployee ? 'Salary Slips' : 'Monthly Payroll'}</div>
        </div>
        <div className="stat amber">
          <div className="stat-ic amber">📅</div>
          <div className="stat-val">{isEmployee ? data.attendances.length : `${avgAtt}%`}</div>
          <div className="stat-lbl">{isEmployee ? 'Attendance Records' : 'Avg Attendance'}</div>
        </div>
        {(isAdmin || isManager) && (
          <div className="stat pink">
            <div className="stat-ic pink">⚠️</div>
            <div className="stat-val">{overLeave}</div>
            <div className="stat-lbl">Excess Leaves</div>
          </div>
        )}
      </div>

      {/* Role-specific content */}
      {isEmployee
        ? <EmployeeDashboard data={data} />
        : <AdminManagerDashboard data={data} role={user?.role} />
      }
    </div>
  );
}

function AdminManagerDashboard({ data, role }) {
  return (
    <div className="dash-grid">
      <div className="card">
        <div className="card-title">Recent Employees <span className="card-sub">Latest additions</span></div>
        {data.employees.length === 0
          ? <div style={{ color:'var(--text-2)', padding:'20px 0', fontSize:13 }}>No employees added yet</div>
          : data.employees.slice(0, 5).map((emp, i) => (
            <div className="emp-row" key={emp._id}>
              <div className={`emp-av av${i % 5}`}>{emp.name.charAt(0)}</div>
              <div className="emp-row-info">
                <div className="emp-row-name">{emp.name}</div>
                <div className="emp-row-dept">{emp.designation} · {emp.department}</div>
              </div>
              <span className="badge b-purple">{emp.empId}</span>
            </div>
          ))}
      </div>

      <div className="card">
        <div className="card-title">
          Salary Overview
          <span className="card-sub">{role === 'manager' ? 'Can view & edit' : 'Full control'}</span>
        </div>
        {data.salaries.length === 0
          ? <div style={{ color:'var(--text-2)', padding:'20px 0', fontSize:13 }}>No salary records yet</div>
          : data.salaries.slice(0, 5).map(sal => (
            <div key={sal._id} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid rgba(31,31,56,0.5)' }}>
              <div>
                <div style={{ fontSize:13, fontWeight:500 }}>{sal.empId}</div>
                <div style={{ fontSize:11, color:'var(--text-2)', marginTop:1 }}>{sal.month} {sal.year}</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ color:'var(--green)', fontFamily:'Syne', fontWeight:700, fontSize:13 }}>₹{sal.netSalary?.toLocaleString()}</div>
                <span className={`badge ${sal.status === 'paid' ? 'b-green' : 'b-amber'}`} style={{ fontSize:10 }}>{sal.status}</span>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

function EmployeeDashboard({ data }) {
  const latest = data.salaries[0];
  const latestAtt = data.attendances[0];
  return (
    <div className="dash-grid">
      <div className="card">
        <div className="card-title">Latest Salary <span className="card-sub">{latest?.month} {latest?.year}</span></div>
        {latest ? (
          <>
            {[
              ['Basic Salary', `₹${latest.basicSalary?.toLocaleString()}`],
              ['HRA', `₹${latest.hra?.toLocaleString()}`],
              ['DA', `₹${latest.da?.toLocaleString()}`],
              ['Bonus', `₹${latest.bonus?.toLocaleString()}`],
            ].map(([l, v]) => (
              <div className="sal-row" key={l}><span>{l}</span><span>{v}</span></div>
            ))}
            {(latest.leaveDeduction + latest.deduction) > 0 &&
              <div className="sal-row deduct"><span>Deductions</span><span>-₹{(latest.leaveDeduction + latest.deduction).toLocaleString()}</span></div>}
            <div className="sal-row total"><span>Net Salary</span><span>₹{latest.netSalary?.toLocaleString()}</span></div>
          </>
        ) : <div style={{ color:'var(--text-2)', padding:'16px 0' }}>No salary records yet. Contact HR.</div>}
      </div>
      <div className="card">
        <div className="card-title">Latest Attendance <span className="card-sub">{latestAtt?.month}</span></div>
        {latestAtt ? (
          <div className="info-grid">
            {[
              { l:'Working Days', v: latestAtt.totalWorkingDays },
              { l:'Days Present', v: latestAtt.daysPresent },
              { l:'Leaves Taken', v: latestAtt.leavesTaken, warn: latestAtt.leavesTaken > 5 },
              { l:'Attendance', v: `${Math.round((latestAtt.daysPresent/latestAtt.totalWorkingDays)*100)}%` },
            ].map(item => (
              <div className="info-item" key={item.l}>
                <label>{item.l}</label>
                <div className="info-val" style={{ color: item.warn ? 'var(--red)' : 'var(--text)' }}>{item.v}</div>
              </div>
            ))}
          </div>
        ) : <div style={{ color:'var(--text-2)', padding:'16px 0' }}>No attendance records yet.</div>}
      </div>
    </div>
  );
}
