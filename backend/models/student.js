const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentId: { type: String, required: true, unique: true },
  class: { type: String, required: true },
  section: { type: String, default: 'A' },
  parentName: { type: String },
  parentPhone: { type: String },
  address: { type: String },
  dateOfBirth: { type: Date },
  enrollmentDate: { type: Date, default: Date.now },
  isActive: {dd type: Boolean, default: true }
});

module.exports = mongoose.model('Student', studentSchema);
