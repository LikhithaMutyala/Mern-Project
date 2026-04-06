const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

// GET all — admin sees all, manager sees their department, employee sees only own
router.get('/', async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'employee') {
      if (!req.user.empId) return res.json([]);
      query = { empId: req.user.empId };
    } else if (req.user.role === 'manager' && req.user.department) {
      query = { department: req.user.department };
    }
    const employees = await Employee.find(query).sort({ createdAt: -1 });
    res.json(employees);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET own profile (employee)
router.get('/me', async (req, res) => {
  try {
    if (!req.user.empId) return res.status(404).json({ message: 'No employee record linked' });
    const emp = await Employee.findOne({ empId: req.user.empId });
    if (!emp) return res.status(404).json({ message: 'Employee record not found' });
    res.json(emp);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET by ID — admin + manager
router.get('/:empId', authorize('admin', 'manager'), async (req, res) => {
  try {
    const emp = await Employee.findOne({ empId: req.params.empId });
    if (!emp) return res.status(404).json({ message: 'Employee not found' });
    res.json(emp);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST create — admin only
router.post('/', authorize('admin'), async (req, res) => {
  try {
    if (await Employee.findOne({ empId: req.body.empId }))
      return res.status(400).json({ message: 'Employee ID already exists' });
    const emp = await Employee.create(req.body);
    res.status(201).json(emp);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PUT update — admin only
router.put('/:empId', authorize('admin'), async (req, res) => {
  try {
    const emp = await Employee.findOneAndUpdate({ empId: req.params.empId }, req.body, { new: true, runValidators: true });
    if (!emp) return res.status(404).json({ message: 'Employee not found' });
    res.json(emp);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// DELETE — admin only
router.delete('/:empId', authorize('admin'), async (req, res) => {
  try {
    const emp = await Employee.findOneAndDelete({ empId: req.params.empId });
    if (!emp) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
