const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Subject = require('../models/Subject');
const Score = require('../models/Score');
const Attendance = require('../models/Attendance');

// Admin dashboard stats
router.get('/admin', authenticate, authorize('admin'), async (req, res) => {
  try {
    const [totalStudents, totalTeachers, totalSubjects] = await Promise.all([
      Student.countDocuments({ isActive: true }),
      Teacher.countDocuments({ isActive: true }),
      Subject.countDocuments()
    ]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayAttendance = await Attendance.countDocuments({ date: { $gte: today }, status: 'present', type: 'student' });

    const recentScores = await Score.find().populate('student').populate('subject', 'name').sort({ date: -1 }).limit(10);

    res.json({ totalStudents, totalTeachers, totalSubjects, todayAttendance, recentScores });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Student dashboard
router.get('/student', authenticate, authorize('student'), async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const scores = await Score.find({ student: student._id }).populate('subject', 'name code');
    const attendance = await Attendance.find({ student: student._id, type: 'student' });
    const subjects = await Subject.find({ class: student.class });

    const avgScore = scores.length > 0
      ? Math.round(scores.reduce((acc, s) => acc + (s.score / s.maxScore) * 100, 0) / scores.length)
      : 0;

    const attendanceRate = attendance.length > 0
      ? Math.round((attendance.filter(a => a.status === 'present').length / attendance.length) * 100)
      : 0;

    res.json({ student, scores, attendance, subjects, stats: { avgScore, attendanceRate, totalSubjects: subjects.length, totalScores: scores.length } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Teacher dashboard
router.get('/teacher', authenticate, authorize('teacher'), async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id }).populate('subjects');
    if (!teacher) return res.status(404).json({ message: 'Teacher not found' });

    const subjects = await Subject.find({ teacher: teacher._id });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todaySignIn = await Attendance.findOne({ teacher: teacher._id, date: { $gte: today }, type: 'teacher' });
    const attendanceHistory = await Attendance.find({ teacher: teacher._id, type: 'teacher' }).sort({ date: -1 }).limit(30);

    res.json({ teacher, subjects, todaySignIn, attendanceHistory });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
