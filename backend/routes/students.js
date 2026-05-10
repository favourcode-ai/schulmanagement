const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');

// Get all students (admin/teacher)
router.get('/', authenticate, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const students = await Student.find({ isActive: true }).populate('user', 'name email avatar');
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get student profile
router.get('/profile', authenticate, authorize('student'), async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id }).populate('user', 'name email avatar');
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get student by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('user', 'name email avatar');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create student
router.post('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { name, email, password, studentId, class: cls, section, parentName, parentPhone } = req.body;
    const user = await User.create({ name, email, password, role: 'student' });
    const student = await Student.create({ user: user._id, studentId, class: cls, section, parentName, parentPhone });
    res.status(201).json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update student
router.put('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
