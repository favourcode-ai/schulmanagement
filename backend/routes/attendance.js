const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const { authenticate, authorize } = require('../middleware/auth');

// Get attendance for current student
router.get('/my', authenticate, authorize('student'), async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    const { month, year } = req.query;
    let query = { student: student._id, type: 'student' };
    if (month && year) {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0);
      query.date = { $gte: start, $lte: end };
    }
    const attendance = await Attendance.find(query)
      .populate('subject', 'name code')
      .sort({ date: -1 });

    const total = attendance.length;
    const present = attendance.filter(a => a.status === 'present').length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

    res.json({ attendance, stats: { total, present, absent: total - present, percentage } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark student attendance (teacher)
router.post('/mark', authenticate, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { records, subjectId, date } = req.body;
    const Teacher = require('../models/Teacher');
    const teacher = await Teacher.findOne({ user: req.user._id });

    const ops = records.map(r => ({
      updateOne: {
        filter: { student: r.studentId, subject: subjectId, date: new Date(date) },
        update: { $set: { status: r.status, teacher: teacher?._id, markedBy: req.user._id, type: 'student' } },
        upsert: true
      }
    }));

    await Attendance.bulkWrite(ops);
    res.json({ message: 'Attendance marked successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get class attendance (teacher)
router.get('/class/:class', authenticate, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const students = await Student.find({ class: req.params.class, isActive: true });
    const { date } = req.query;
    const queryDate = date ? new Date(date) : new Date();
    queryDate.setHours(0, 0, 0, 0);
    const endDate = new Date(queryDate);
    endDate.setHours(23, 59, 59, 999);

    const attendance = await Attendance.find({
      student: { $in: students.map(s => s._id) },
      date: { $gte: queryDate, $lte: endDate },
      type: 'student'
    }).populate('student').populate('subject', 'name');

    res.json({ students, attendance });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get teacher attendance stats
router.get('/teacher/stats', authenticate, authorize('teacher'), async (req, res) => {
  try {
    const Teacher = require('../models/Teacher');
    const teacher = await Teacher.findOne({ user: req.user._id });
    const records = await Attendance.find({ teacher: teacher._id, type: 'teacher' }).sort({ date: -1 }).limit(30);
    const present = records.filter(r => r.status === 'present').length;
    res.json({ records, stats: { total: records.length, present, percentage: records.length > 0 ? Math.round((present / records.length) * 100) : 0 } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
