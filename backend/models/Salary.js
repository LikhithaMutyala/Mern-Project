const mongoose = require('mongoose');

const salarySchema = new mongoose.Schema({
  salaryId:      { type: String, required: true, unique: true, trim: true },
  empId:         { type: String, required: true, trim: true },
  month:         { type: String, required: true },
  year:          { type: Number, required: true },
  basicSalary:   { type: Number, required: true, default: 0 },
  hra:           { type: Number, default: 0 },
  da:            { type: Number, default: 0 },
  bonus:         { type: Number, default: 0 },
  deduction:     { type: Number, default: 0 },
  leaveDeduction:{ type: Number, default: 0 },
  netSalary:     { type: Number, default: 0 },
  status:        { type: String, enum: ['pending', 'paid'], default: 'pending' },
}, { timestamps: true });

salarySchema.pre('save', function (next) {
  this.netSalary = this.basicSalary + this.hra + this.da + this.bonus - this.deduction - this.leaveDeduction;
  next();
});

module.exports = mongoose.model('Salary', salarySchema);
