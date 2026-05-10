const mongoose = require('mongoose');

const scoreSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  examType: {
    type: String,
    enum: ['quiz', 'midterm', 'final', 'assignment', 'project', 'lab'],
    required: true
  },
  score: { type: Number, required: true, min: 0 },
  maxScore: { type: Number, required: true, default: 100 },
  grade: { type: String },
  feedback: { type: String },
  date: { type: Date, default: Date.now },
  term: { type: String, default: 'Term 1' },
  academicYear: { type: String, default: '2024-2025' }
});

// Auto-calculate grade
scoreSchema.pre('save', function(next) {
  const percentage = (this.score / this.maxScore) * 100;
  if (percentage >= 90) this.grade = 'A+';
  else if (percentage >= 80) this.grade = 'A';
  else if (percentage >= 70) this.grade = 'B';
  else if (percentage >= 60) this.grade = 'C';
  else if (percentage >= 50) this.grade = 'D';
  else this.grade = 'F';
  next();
});

module.exports = mongoose.model('Score', scoreSchema);
