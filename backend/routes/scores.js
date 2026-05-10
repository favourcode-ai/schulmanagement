const express = require('express');
const router = express.Router();
const Score = require('../models/Score');
const Student = require('../models/Student');
const { authenticate, authorize } = require('../middleware/auth');

// Get scores for current student
router.get('/my', authenticate, authorize('student'), async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    const scores = await Score.find({ student: student._id })
      .populate('subject', 'name code')
      .sort({ date: -1 });

    // Group by subject
    const bySubject = {};
    scores.forEach(s => {
      const subName = s.subject?.name || 'Unknown';
      if (!bySubject[subName]) bySubject[subName] = [];
      bySubject[subName].push(s);
    });

    const avgScore = scores.length > 0
      ? Math.round(scores.reduce((acc, s) => acc + (s.score / s.maxScore) * 100, 0) / scores.length)
      : 0;

    res.json({ scores, bySubject, stats: { total: scores.length, average: avgScore } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get scores for a student (teacher/admin)
router.get('/student/:studentId', authenticate, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const scores = await Score.find({ student: req.params.studentId })
      .populate('subject', 'name code')
      .sort({ date: -1 });
    res.json(scores);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add score
router.post('/', authenticate, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const Teacher = require('../models/Teacher');
    const teacher = await Teacher.findOne({ user: req.user._id });
    const score = await Score.create({ ...req.body, teacher: teacher?._id });
    res.status(201).json(score);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update score
router.put('/:id', authenticate, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const score = await Score.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json(score);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete score
router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    await Score.findByIdAndDelete(req.params.id);
    res.json({ message: 'Score deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
