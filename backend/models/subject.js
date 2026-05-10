const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  duration: { type: Number, default: 1 }, // in hours
  completed: { type: Boolean, default: false },
  completedDate: { type: Date },
  resources: [{ type: String }]
});

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  description: { type: String },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  class: { type: String, required: true },
  creditHours: { type: Number, default: 3 },
  topics: [topicSchema],
  schedule: [{
    day: { type: String },
    startTime: { type: String },
    endTime: { type: String },
    room: { type: String }
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Subject', subjectSchema);
