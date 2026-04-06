const express = require('express');
const router = express.Router();
const Salary = require('../models/Salary');
const Attendance = require('../models/Attendance');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

const FREE_LEAVES = 5;
const calcLeaveDeduction = (basic, leaves) => {
  if (!leaves || leaves <= FREE_LEAVES) return 0;
  return Math.round((basic / 26) * (leaves - FREE_LEAVES));
};

// ─── GET ALL SALARIES ─────────────────────────────────────────────────────────
// Admin: sees ALL salaries
// Manager: sees all salaries (read-only, cannot create/delete)
// Employee: sees ONLY their own
router.get('/', async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'employee') {
      if (!req.user.empId) return res.json([]);
      query = { empId: req.user.empId };
    }
    // admin and manager both get all salaries (manager can view all)
    const salaries = await Salary.find(query).sort({ year: -1, createdAt: -1 });
    res.json(salaries);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET by empId
router.get('/employee/:empId', async (req, res) => {
  try {
    // Employee can only fetch their own
    if (req.user.role === 'employee' && req.user.empId !== req.params.empId)
      return res.status(403).json({ message: 'Access denied' });
    const salaries = await Salary.find({ empId: req.params.empId }).sort({ year: -1, createdAt: -1 });
    res.json(salaries);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ─── CREATE SALARY ────────────────────────────────────────────────────────────
// Admin only — managers cannot create salary records
router.post('/', authorize('admin'), async (req, res) => {
  try {
    if (await Salary.findOne({ salaryId: req.body.salaryId }))
      return res.status(400).json({ message: 'Salary ID already exists' });

    const att = await Attendance.findOne({
      empId: req.body.empId,
      month: req.body.month,
      year: Number(req.body.year)
    });
    const leaveDeduction = att ? calcLeaveDeduction(Number(req.body.basicSalary), att.leavesTaken) : 0;

    const salary = await Salary.create({ ...req.body, leaveDeduction });
    res.status(201).json(salary);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// ─── UPDATE SALARY ────────────────────────────────────────────────────────────
// Admin + Manager can update salary
router.put('/:salaryId', authorize('admin', 'manager'), async (req, res) => {
  try {
    const att = await Attendance.findOne({
      empId: req.body.empId,
      month: req.body.month,
      year: Number(req.body.year)
    });
    const leaveDeduction = att
      ? calcLeaveDeduction(Number(req.body.basicSalary), att.leavesTaken)
      : Number(req.body.leaveDeduction || 0);

    const netSalary =
      Number(req.body.basicSalary) +
      Number(req.body.hra || 0) +
      Number(req.body.da || 0) +
      Number(req.body.bonus || 0) -
      Number(req.body.deduction || 0) -
      leaveDeduction;

    const salary = await Salary.findOneAndUpdate(
      { salaryId: req.params.salaryId },
      { ...req.body, leaveDeduction, netSalary },
      { new: true, runValidators: true }
    );
    if (!salary) return res.status(404).json({ message: 'Salary record not found' });
    res.json(salary);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// ─── DELETE SALARY ────────────────────────────────────────────────────────────
// Admin only
router.delete('/:salaryId', authorize('admin'), async (req, res) => {
  try {
    const salary = await Salary.findOneAndDelete({ salaryId: req.params.salaryId });
    if (!salary) return res.status(404).json({ message: 'Salary record not found' });
    res.json({ message: 'Salary record deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
