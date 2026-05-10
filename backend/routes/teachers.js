const express = require('express');
const router = express.Router();
const Teacher = require('../models/Teacher');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');

// Get all teachers
router.get('/', authenticate, async (req, res) => {
  try {
    const teachers = await Teacher.find({ isActive: true })
      .populate('user', 'name email avatar')
      .populate('subjects', 'name code');
    res.json(teachers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get teacher profile
router.get('/profile', authenticate, authorize('teacher'), async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id })
      .populate('user', 'name email avatar')
      .populate('subjects');
    res.json(teacher);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get teacher by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id)
      .populate('user', 'name email avatar')
      .populate('subjects');
    if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
    res.json(teacher);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create teacher
router.post('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { name, email, password, teacherId, department, qualification, phone } = req.body;
    const user = await User.create({ name, email, password, role: 'teacher' });
    const teacher = await Teacher.create({ user: user._id, teacherId, department, qualification, phone });
    res.status(201).json(teacher);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update teacher
router.put('/:id', authenticate, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const teacher = await Teacher.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(teacher);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Teacher sign-in (clock in)
router.post('/signin', authenticate, authorize('teacher'), async (req, res) => {
  try {
    const Attendance = require('../models/Attendance');
    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) return res.status(404).json({ message: 'Teacher not found' });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const existing = await Attendance.findOne({ teacher: teacher._id, date: { $gte: today }, type: 'teacher' });
    if (existing) return res.status(400).json({ message: 'Already signed in today' });

    const attendance = await Attendance.create({
      teacher: teacher._id,
      date: new Date(),
      status: 'present',
      type: 'teacher',
      markedBy: req.user._id
    });
    res.json({ message: 'Signed in successfully', attendance });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
