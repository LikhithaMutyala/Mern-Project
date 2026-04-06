import React from 'react';
import { Link } from 'react-router-dom';

export default function RoleSelect() {
  return (
    <div className="auth-root">
      <div className="role-select-page">

        <div className="rs-brand">
          <h1>EMS<span>.</span></h1>
          <p>Employee Management System — Register or sign in to continue</p>
        </div>

        <div className="rs-cards" style={{ gridTemplateColumns: '1fr 1fr', maxWidth: 560 }}>
          <Link to="/register/manager" className="rs-card manager">
            <div className="rs-icon">👔</div>
            <h3>Manager</h3>
            <p>View all employee salaries and update salary records for your team.</p>
            <div className="rs-action">Register as Manager <span>→</span></div>
          </Link>

          <Link to="/register/employee" className="rs-card employee">
            <div className="rs-icon">👤</div>
            <h3>Employee</h3>
            <p>View your own salary slips, attendance history and personal profile.</p>
            <div className="rs-action">Register as Employee <span>→</span></div>
          </Link>
        </div>

        <div className="rs-login-link">
          Already have an account? <Link to="/login">Sign in here</Link>
        </div>

        <div style={{
          marginTop: 28, padding: '12px 20px',
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 10, maxWidth: 560, width: '100%',
          display: 'flex', alignItems: 'center', gap: 10
        }}>
          <span style={{ fontSize: 18 }}>🛡️</span>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-h)', marginBottom: 2 }}>Admin Access</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-2)', lineHeight: 1.5 }}>
              Admin accounts are created by the system administrator via the server setup script.
              Use the <Link to="/login" style={{ color: 'var(--accent-h)' }}>login page</Link> if you already have admin credentials.
            </div>
          </div>
        </div>

        <div style={{ marginTop: 32, maxWidth: 560, width: '100%' }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: 2, textAlign: 'center', marginBottom: 10 }}>
            Access Permissions
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
            {[
              { role: 'Admin', color: 'var(--accent-h)', perms: ['View ALL salaries','Manage employees','Create / delete salary records','Full system control'] },
              { role: 'Manager', color: 'var(--green)', perms: ['View ALL salaries','Update salary records','Manage attendance','Cannot delete records'] },
              { role: 'Employee', color: 'var(--amber)', perms: ['View OWN salary only','View own attendance','View own profile','No access to others'] },
            ].map(item => (
              <div key={item.role} style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, padding:12 }}>
                <div style={{ fontSize:11, fontWeight:700, color:item.color, marginBottom:6, textTransform:'uppercase', letterSpacing:0.5 }}>{item.role}</div>
                {item.perms.map(p => (
                  <div key={p} style={{ fontSize:11, color:'var(--text-2)', padding:'2px 0', display:'flex', gap:5 }}>
                    <span style={{ color:item.color, fontSize:9, marginTop:2, flexShrink:0 }}>✓</span> {p}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
