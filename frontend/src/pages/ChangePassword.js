import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';

export default function ChangePassword() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [show, setShow] = useState({});
  const [loading, setLoading] = useState(false);

  const toggle = (k) => setShow(p => ({ ...p, [k]: !p[k] }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) { toast.error('New passwords do not match'); return; }
    if (form.newPassword.length < 6) { toast.error('New password must be at least 6 characters'); return; }
    if (form.newPassword === form.currentPassword) { toast.error('New password must differ from current'); return; }
    setLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Password changed successfully!');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  const F = ({ id, label, placeholder }) => (
    <div className="fg">
      <label>{label}</label>
      <div className="pw-wrap">
        <input type={show[id] ? 'text' : 'password'} value={form[id]} onChange={e => setForm(p => ({ ...p, [id]: e.target.value }))} placeholder={placeholder} required />
        <button type="button" className="pw-toggle" onClick={() => toggle(id)}>{show[id] ? '🙈' : '👁️'}</button>
      </div>
    </div>
  );

  return (
    <div>
      <div className="ph"><div className="ph-left"><h2>Change Password</h2><p>Update your account security</p></div></div>
      <div style={{ maxWidth:460 }}>
        <div className="alert alert-info">🔐 Choose a strong password with at least 6 characters.</div>
        <div className="card">
          <form onSubmit={handleSubmit} className="gap16">
            <F id="currentPassword" label="Current Password" placeholder="Your current password" />
            <F id="newPassword" label="New Password" placeholder="At least 6 characters" />
            <F id="confirmPassword" label="Confirm New Password" placeholder="Repeat new password" />
            <button type="submit" className="btn btn-primary" style={{ justifyContent:'center', padding:'12px' }} disabled={loading}>
              {loading ? 'Updating...' : '🔑 Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
