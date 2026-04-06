const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'employee') {
      if (!req.user.empId) return res.json([]);
      query = { empId: req.user.empId };
    }
    const records = await Attendance.find(query).sort({ year: -1, createdAt: -1 });
    res.json(records);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/employee/:empId', async (req, res) => {
  try {
    if (req.user.role === 'employee' && req.user.empId !== req.params.empId)
      return res.status(403).json({ message: 'Access denied' });
    const records = await Attendance.find({ empId: req.params.empId }).sort({ year: -1 });
    res.json(records);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', authorize('admin', 'manager'), async (req, res) => {
  try {
    if (await Attendance.findOne({ attendanceId: req.body.attendanceId }))
      return res.status(400).json({ message: 'Attendance ID already exists' });
    if (Number(req.body.daysPresent) > Number(req.body.totalWorkingDays))
      return res.status(400).json({ message: 'Days present cannot exceed working days' });
    const record = await Attendance.create(req.body);
    res.status(201).json(record);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.put('/:id', authorize('admin', 'manager'), async (req, res) => {
  try {
    if (Number(req.body.daysPresent) > Number(req.body.totalWorkingDays))
      return res.status(400).json({ message: 'Days present cannot exceed working days' });
    const leavesTaken = Number(req.body.totalWorkingDays) - Number(req.body.daysPresent);
    const record = await Attendance.findOneAndUpdate(
      { attendanceId: req.params.id },
      { ...req.body, leavesTaken },
      { new: true }
    );
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json(record);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete('/:id', authorize('admin'), async (req, res) => {
  try {
    const record = await Attendance.findOneAndDelete({ attendanceId: req.params.id });
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
