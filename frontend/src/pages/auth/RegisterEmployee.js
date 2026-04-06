import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function RegisterEmployee() {
  
  const { login } = useAuth();
  const [form, setForm] = useState({ name:'', email:'', password:'', confirmPassword:'', empId:'' });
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
      const res = await authAPI.registerEmployee({ name: form.name, email: form.email, password: form.password, empId: form.empId || null });
      login(res.data.token, res.data.user);
      toast.success('Welcome, ' + res.data.user.name + '!');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-root">
      <div className="auth-split">
        <div className="auth-left">
          <Link to="/" style={{ textDecoration:'none', color:'var(--text-2)', fontSize:12.5, display:'flex', alignItems:'center', gap:5, marginBottom:32 }}>← Back</Link>
          <div className="al-badge employee">👤 Employee Portal</div>
          <h2 className="al-headline">Access Your<br />Personal Records</h2>
          <p className="al-sub">Securely view your own salary slips, attendance records and profile. Your data is private — only you can see it.</p>
          <div className="al-perms">
            {[
              { ic:'💰', title:'View Your Salary',  desc:'See salary breakdowns, deductions and payment status' },
              { ic:'📅', title:'Check Attendance',  desc:'Review your monthly attendance and leave balance' },
              { ic:'👤', title:'Your Profile',       desc:'View your employee info, department and designation' },
              { ic:'🔒', title:'Privacy Guaranteed', desc:'You can only see your own data — never others' },
            ].map(p => (
              <div className="al-perm" key={p.title}>
                <div className="al-perm-ic">{p.ic}</div>
                <div className="al-perm-info"><h5>{p.title}</h5><p>{p.desc}</p></div>
              </div>
            ))}
          </div>
        </div>

        <div className="auth-right">
          <div className="ar-header">
            <h2>Employee Registration</h2>
            <p>Create your account to access your records</p>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="fg">
              <label>Full Name</label>
              <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Your full name" required />
            </div>
            <div className="fg">
              <label>Email Address</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@company.com" required />
            </div>
            <div className="fg">
              <label>Employee ID <span style={{ color:'var(--text-3)', fontWeight:400, textTransform:'none', fontSize:11 }}>(get from your HR Admin)</span></label>
              <input value={form.empId} onChange={e => set('empId', e.target.value)} placeholder="e.g. EMP001 — links your account to salary records" />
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
            <div className="alert alert-info" style={{ marginBottom:0 }}>
              💡 Your Employee ID links your account to salary and attendance records. Contact HR to get it.
            </div>
            <button type="submit" className="btn btn-lg" style={{ width:'100%', justifyContent:'center', background:'var(--amber)', color:'#fff' }} disabled={loading}>
              {loading ? 'Creating account...' : '👤 Create Employee Account'}
            </button>
          </form>

          <div style={{ margin:'20px 0', height:1, background:'var(--border)' }} />
          <div className="auth-footer">Already have an account? <Link to="/login">Sign in here</Link></div>
          <div className="auth-footer" style={{ marginTop:6 }}>Not an employee? <Link to="/">Go back</Link></div>
        </div>
      </div>
    </div>
  );
}
