const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  attendanceId:   { type: String, required: true, unique: true, trim: true },
  empId:          { type: String, required: true, trim: true },
  month:          { type: String, required: true },
  year:           { type: Number, required: true },
  totalWorkingDays:{ type: Number, required: true },
  daysPresent:    { type: Number, required: true },
  leavesTaken:    { type: Number, default: 0 },
}, { timestamps: true });

attendanceSchema.pre('save', function (next) {
  this.leavesTaken = Math.max(0, this.totalWorkingDays - this.daysPresent);
  next();
});

module.exports = mongoose.model('Attendance', attendanceSchema);
