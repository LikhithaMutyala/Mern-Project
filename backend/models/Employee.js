const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  empId:       { type: String, required: true, unique: true, trim: true },
  name:        { type: String, required: true, trim: true },
  email:       { type: String, required: true, trim: true },
  department:  { type: String, required: true, trim: true },
  designation: { type: String, required: true, trim: true },
  phoneNumber: { type: String, required: true, trim: true },
  joiningDate: { type: Date, required: true },
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

module.exports = mongoose.model('Employee', employeeSchema);
