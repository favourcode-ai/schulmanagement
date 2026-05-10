const express = require('express');
const router = express.Router();
const Subject = require('../models/Subject');
const Teacher = require('../models/Teacher');
const { authenticate, authorize } = require('../middleware/auth');

// Get all subjects
router.get('/', authenticate, async (req, res) => {
  try {
    const { class: cls } = req.query;
    const query = cls ? { class: cls } : {};
    const subjects = await Subject.find(query).populate({
      path: 'teacher',
      populate: { path: 'user', select: 'name email' }
    });
    res.json(subjects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get subjects for current teacher
router.get('/my-subjects', authenticate, authorize('teacher'), async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id });
    const subjects = await Subject.find({ teacher: teacher._id });
    res.json(subjects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get subject by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id).populate({
      path: 'teacher',
      populate: { path: 'user', select: 'name email' }
    });
    if (!subject) return res.status(404).json({ message: 'Subject not found' });
    res.json(subject);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create subject
router.post('/', authenticate, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const subject = await Subject.create(req.body);
    res.status(201).json(subject);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update subject
router.put('/:id', authenticate, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(subject);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add topic to subject
router.post('/:id/topics', authenticate, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);
    subject.topics.push(req.body);
    await subject.save();
    res.json(subject);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update topic completion
router.put('/:id/topics/:topicId', authenticate, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);
    const topic = subject.topics.id(req.params.topicId);
    Object.assign(topic, req.body);
    if (req.body.completed) topic.completedDate = new Date();
    await subject.save();
    res.json(subject);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
