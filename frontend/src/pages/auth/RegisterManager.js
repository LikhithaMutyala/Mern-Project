import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const DEPTS = ['Engineering','Sales','HR','Finance','Marketing','Operations','Legal','IT','Design','Product'];

export default function RegisterManager() {
  
  const { login } = useAuth();
  const [form, setForm] = useState({ name:'', email:'', password:'', confirmPassword:'', department:'' });
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const res = await authAPI.registerManager({ name: form.name, email: form.email, password: form.password, department: form.department });
      login(res.data.token, res.data.user);
      toast.success('Welcome, Manager ' + res.data.user.name + '!');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-root">
      <div className="auth-split">
        <div className="auth-left">
          <Link to="/" style={{ textDecoration:'none', color:'var(--text-2)', fontSize:12.5, display:'flex', alignItems:'center', gap:5, marginBottom:32 }}>← Back</Link>
          <div className="al-badge manager">👔 Manager Portal</div>
          <h2 className="al-headline">Manage Your<br />Team & Salaries</h2>
          <p className="al-sub">View all employee salaries and update compensation. Your department is set during registration.</p>
          <div className="al-perms">
            {[
              { ic:'👁️', title:'View All Salaries', desc:'Access complete salary info for every employee' },
              { ic:'✏️', title:'Update Salaries', desc:'Edit salary records including bonuses and deductions' },
              { ic:'📅', title:'Record Attendance', desc:'Log and update monthly attendance records' },
              { ic:'👥', title:'View Employees', desc:'Browse the full employee directory' },
            ].map(p => (
              <div className="al-perm" key={p.title}>
                <div className="al-perm-ic">{p.ic}</div>
                <div className="al-perm-info"><h5>{p.title}</h5><p>{p.desc}</p></div>
              </div>
            ))}
          </div>
          <div className="alert alert-warning" style={{ marginTop:16, marginBottom:0 }}>
            ⚠️ Managers cannot create or delete salary records — only Admins can.
          </div>
        </div>

        <div className="auth-right">
          <div className="ar-header">
            <h2>Manager Registration</h2>
            <p>Create your manager account below</p>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="fg">
              <label>Full Name</label>
              <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Your full name" required />
            </div>
            <div className="fg">
              <label>Email Address</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="manager@company.com" required />
            </div>
            <div className="fg">
              <label>Department</label>
              <select value={form.department} onChange={e => set('department', e.target.value)} required>
                <option value="">Select your department</option>
                {DEPTS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="fg">
              <label>Password</label>
              <div className="pw-wrap">
                <input type={showPw ? 'text' : 'password'} value={form.password} onChange={e => set('password', e.target.value)} placeholder="Min 6 characters" required />
                <button type="button" className="pw-toggle" onClick={() => setShowPw(p => !p)}>{showPw ? '🙈' : '👁️'}</button>
              </div>
            </div>
            <div className="fg">
              <label>Confirm Password</label>
              <div className="pw-wrap">
                <input type={showConfirm ? 'text' : 'password'} value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} placeholder="Repeat your password" required />
                <button type="button" className="pw-toggle" onClick={() => setShowConfirm(p => !p)}>{showConfirm ? '🙈' : '👁️'}</button>
              </div>
            </div>
            <button type="submit" className="btn btn-success btn-lg" style={{ width:'100%', justifyContent:'center' }} disabled={loading}>
              {loading ? 'Creating account...' : '👔 Create Manager Account'}
            </button>
          </form>

          <div style={{ margin:'20px 0', height:1, background:'var(--border)' }} />
          <div className="auth-footer">Already have an account? <Link to="/login">Sign in here</Link></div>
          <div className="auth-footer" style={{ marginTop:6 }}>Not a manager? <Link to="/">Go back</Link></div>
        </div>
      </div>
    </div>
  );
}
