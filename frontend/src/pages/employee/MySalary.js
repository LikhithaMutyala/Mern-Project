import React, { useEffect, useState } from 'react';
import { salaryAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function MySalary() {
  const { user } = useAuth();
  const [salaries, setSalaries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    salaryAPI.getAll().then(r => setSalaries(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spin" />Loading your salary...</div>;

  if (!user?.empId) return (
    <div>
      <div className="ph"><div className="ph-left"><h2>My Salary</h2></div></div>
      <div className="alert alert-warning">⚠️ Your account is not linked to an Employee ID. Please contact your HR Admin to link your ID (<strong>Employee ID field</strong> in your profile).</div>
    </div>
  );

  const latest = salaries[0];
  const totalPaid = salaries.filter(s => s.status === 'paid').reduce((a, s) => a + s.netSalary, 0);
  const totalDeductions = salaries.reduce((a, s) => a + (s.leaveDeduction + s.deduction), 0);

  return (
    <div>
      <div className="ph">
        <div className="ph-left">
          <h2>My Salary</h2>
          <p>Private salary records for {user?.name} · {user?.empId} · Only you can see this</p>
        </div>
        <div className="alert alert-success" style={{ marginBottom:0, padding:'6px 12px' }}>🔒 Private View</div>
      </div>

      <div className="stats">
        <div className="stat purple"><div className="stat-ic purple">📋</div><div className="stat-val">{salaries.length}</div><div className="stat-lbl">Total Records</div></div>
        <div className="stat green"><div className="stat-ic green">✅</div><div className="stat-val">₹{(totalPaid/1000).toFixed(0)}K</div><div className="stat-lbl">Total Received</div></div>
        <div className="stat amber"><div className="stat-ic amber">💰</div><div className="stat-val">{latest ? `₹${(latest.netSalary/1000).toFixed(0)}K` : '—'}</div><div className="stat-lbl">Latest Month</div></div>
        <div className={`stat ${totalDeductions > 0 ? 'pink' : 'green'}`}>
          <div className={`stat-ic ${totalDeductions > 0 ? 'pink' : 'green'}`}>📉</div>
          <div className="stat-val">{totalDeductions > 0 ? `₹${(totalDeductions/1000).toFixed(1)}K` : '₹0'}</div>
          <div className="stat-lbl">Total Deducted</div>
        </div>
      </div>

      {salaries.length === 0 ? (
        <div className="empty"><div className="empty-ic">💰</div><h3>No salary records yet</h3><p>Your salary slips will appear here once processed by HR</p></div>
      ) : (
        <>
          {/* Latest Salary Detail Card */}
          {latest && (
            <div className="card" style={{ marginBottom:18 }}>
              <div className="card-title">
                Latest Salary Slip — {latest.month} {latest.year}
                <span className={`badge ${latest.status==='paid'?'b-green':'b-amber'}`}>{latest.status}</span>
              </div>
              <div className="info-grid" style={{ gridTemplateColumns:'repeat(3,1fr)' }}>
                {[
                  { l:'Basic Salary', v:`₹${latest.basicSalary?.toLocaleString()}`, c:'var(--text)' },
                  { l:'HRA', v:`₹${latest.hra?.toLocaleString()}`, c:'var(--text)' },
                  { l:'DA', v:`₹${latest.da?.toLocaleString()}`, c:'var(--text)' },
                  { l:'Bonus', v:`₹${latest.bonus?.toLocaleString()}`, c:'var(--green)' },
                  { l:'Leave Deduction', v: latest.leaveDeduction > 0 ? `-₹${latest.leaveDeduction?.toLocaleString()}` : 'None', c: latest.leaveDeduction > 0 ? 'var(--red)' : 'var(--green)' },
                  { l:'Other Deductions', v: latest.deduction > 0 ? `-₹${latest.deduction?.toLocaleString()}` : 'None', c: latest.deduction > 0 ? 'var(--red)' : 'var(--text-2)' },
                ].map(item => (
                  <div key={item.l} className="info-item">
                    <label>{item.l}</label>
                    <div className="info-val" style={{ color:item.c }}>{item.v}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop:14, padding:'13px 16px', background:'var(--surface2)', borderRadius:10, border:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <span style={{ fontFamily:'Syne', fontWeight:700, fontSize:14 }}>Net Salary</span>
                <span style={{ fontFamily:'Syne', fontWeight:800, fontSize:22, color:'var(--green)' }}>₹{latest.netSalary?.toLocaleString()}</span>
              </div>
              {(latest.leaveDeduction > 0) && (
                <div className="alert alert-warning" style={{ marginTop:12, marginBottom:0 }}>
                  ⚠️ ₹{latest.leaveDeduction?.toLocaleString()} was deducted due to excess leaves. Check your attendance for details.
                </div>
              )}
            </div>
          )}

          {/* History table */}
          <div className="table-wrap">
            <div className="table-head"><div className="table-title">Salary History</div></div>
            <table>
              <thead><tr>
                <th>Salary ID</th><th>Month</th><th>Basic</th><th>HRA</th><th>DA</th><th>Bonus</th><th>Deductions</th><th>Net Salary</th><th>Status</th>
              </tr></thead>
              <tbody>
                {salaries.map(sal => (
                  <tr key={sal._id}>
                    <td><span className="badge b-blue">{sal.salaryId}</span></td>
                    <td><span className="badge b-purple">{sal.month} {sal.year}</span></td>
                    <td>₹{sal.basicSalary?.toLocaleString()}</td>
                    <td>₹{sal.hra?.toLocaleString()}</td>
                    <td>₹{sal.da?.toLocaleString()}</td>
                    <td>₹{sal.bonus?.toLocaleString()}</td>
                    <td>{(sal.deduction + sal.leaveDeduction) > 0
                      ? <span className="badge b-red">-₹{(sal.deduction+sal.leaveDeduction).toLocaleString()}</span>
                      : <span className="badge b-green">₹0</span>}
                    </td>
                    <td><strong style={{ color:'var(--green)', fontFamily:'Syne' }}>₹{sal.netSalary?.toLocaleString()}</strong></td>
                    <td><span className={`badge ${sal.status==='paid'?'b-green':'b-amber'}`}>{sal.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
