const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

const sendAuth = (res, status, user, token) => res.status(status).json({
  token,
  user: { id: user._id, name: user.name, email: user.email, role: user.role, empId: user.empId, department: user.department }
});

// ─── MANAGER REGISTRATION ─────────────────────────────────────────────────────
// POST /api/auth/register/manager
router.post('/register/manager', async (req, res) => {
  try {
    const { name, email, password, department } = req.body;
    if (!name || !email || !password || !department) return res.status(400).json({ message: 'All fields required including department' });
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({ name, email, password, role: 'manager', department });
    sendAuth(res, 201, user, signToken(user._id));
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// ─── EMPLOYEE REGISTRATION ────────────────────────────────────────────────────
// POST /api/auth/register/employee
router.post('/register/employee', async (req, res) => {
  try {
    const { name, email, password, empId } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password required' });
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({ name, email, password, role: 'employee', empId: empId || null });
    sendAuth(res, 201, user, signToken(user._id));
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// ─── LOGIN (shared) ───────────────────────────────────────────────────────────
// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' });
    if (!user.isActive)
      return res.status(401).json({ message: 'Account deactivated. Contact admin.' });

    sendAuth(res, 200, user, signToken(user._id));
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => {
  const u = req.user;
  res.json({ user: { id: u._id, name: u.name, email: u.email, role: u.role, empId: u.empId, department: u.department } });
});

// PUT /api/auth/change-password
router.put('/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    if (!(await user.matchPassword(currentPassword)))
      return res.status(400).json({ message: 'Current password incorrect' });
    if (newPassword.length < 6)
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password changed successfully' });
  } catch (err) { res.status(400).json({ message: err.message }); }
});

module.exports = router;
