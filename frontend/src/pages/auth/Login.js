import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authAPI.login(form);
      toast.success('Welcome back, ' + res.data.user.name + '!');
      login(res.data.token, res.data.user); // redirects to /dashboard internally
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
      setLoading(false);
    }
  };

  return (
    <div className="auth-root">
      <div className="auth-split">

        {/* Left panel */}
        <div className="auth-left">
          <Link to="/" style={{ textDecoration:'none', color:'var(--text-2)', fontSize:12.5, display:'flex', alignItems:'center', gap:5, marginBottom:32 }}>
            ← Back
          </Link>
          <div className="al-badge admin">🛡️ EMS Portal</div>
          <h2 className="al-headline">Sign in to your<br />Account</h2>
          <p className="al-sub">One login page for all roles. Your dashboard and permissions are determined automatically based on your role.</p>

          <div className="al-perms">
            {[
              { ic:'🛡️', title:'Admin', desc:'Full access — employees, all salaries, attendance, system control' },
              { ic:'👔', title:'Manager', desc:'View all salaries, update records, manage attendance' },
              { ic:'👤', title:'Employee', desc:'View only your own salary and attendance records' },
            ].map(p => (
              <div className="al-perm" key={p.title}>
                <div className="al-perm-ic">{p.ic}</div>
                <div className="al-perm-info"><h5>{p.title}</h5><p>{p.desc}</p></div>
              </div>
            ))}
          </div>
        </div>

        {/* Right panel */}
        <div className="auth-right">
          <div className="ar-header">
            <h2>Sign In</h2>
            <p>Enter your credentials to continue</p>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="fg">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="you@company.com"
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                required
                autoFocus
              />
            </div>
            <div className="fg">
              <label>Password</label>
              <div className="pw-wrap">
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Your password"
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  required
                />
                <button type="button" className="pw-toggle" onClick={() => setShowPw(p => !p)}>
                  {showPw ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width:'100%', justifyContent:'center' }}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
          </form>

          <div style={{ margin:'22px 0', height:1, background:'var(--border)' }} />

          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            <div style={{ fontSize:11, fontWeight:700, color:'var(--text-3)', textTransform:'uppercase', letterSpacing:1, marginBottom:2 }}>
              New here? Create an account
            </div>
            <Link to="/register/manager" className="btn btn-secondary" style={{ justifyContent:'center' }}>
              👔 Register as Manager
            </Link>
            <Link to="/register/employee" className="btn btn-secondary" style={{ justifyContent:'center' }}>
              👤 Register as Employee
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
