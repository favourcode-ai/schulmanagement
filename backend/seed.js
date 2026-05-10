require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Student = require('./models/Student');
const Teacher = require('./models/Teacher');
const Subject = require('./models/Subject');
const Score = require('./models/Score');
const Attendance = require('./models/Attendance');

const MONGO_URI = process.env.'mongodb://localhost:27017/school_database';

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await Promise.all([User.deleteMany(), Student.deleteMany(), Teacher.deleteMany(), Subject.deleteMany(), Score.deleteMany(), Attendance.deleteMany()]);
  console.log('Cleared existing data');

  // Create Admin
  const adminUser = await User.create({ name: 'Admin User', email: 'admin@school.com', password: 'admin123', role: 'admin' });

  // Create Teachers
  const teacher1User = await User.create({ name: 'Dr. Sarah Johnson', email: 'sarah@school.com', password: 'teacher123', role: 'teacher' });
  const teacher2User = await User.create({ name: 'Mr. James Wilson', email: 'james@school.com', password: 'teacher123', role: 'teacher' });
  const teacher3User = await User.create({ name: 'Ms. Emily Chen', email: 'emily@school.com', password: 'teacher123', role: 'teacher' });

  const teacher1 = await Teacher.create({ user: teacher1User._id, teacherId: 'T001', department: 'Mathematics', qualification: 'PhD Mathematics', phone: '+1-555-0101' });
  const teacher2 = await Teacher.create({ user: teacher2User._id, teacherId: 'T002', department: 'Science', qualification: 'MSc Physics', phone: '+1-555-0102' });
  const teacher3 = await Teacher.create({ user: teacher3User._id, teacherId: 'T003', department: 'Languages', qualification: 'MA English', phone: '+1-555-0103' });

  // Create Subjects
  const mathSubject = await Subject.create({
    name: 'Advanced Mathematics',
    code: 'MATH101',
    description: 'Calculus, Algebra and Statistics',
    teacher: teacher1._id,
    class: '10A',
    creditHours: 4,
    topics: [
      { title: 'Introduction to Calculus', description: 'Limits and derivatives', duration: 3, completed: true, completedDate: new Date('2024-09-15') },
      { title: 'Differential Equations', description: 'First order ODEs', duration: 4, completed: true, completedDate: new Date('2024-10-01') },
      { title: 'Integration Techniques', description: 'Substitution and by parts', duration: 3, completed: false },
      { title: 'Statistics & Probability', description: 'Mean, variance, distributions', duration: 4, completed: false },
      { title: 'Linear Algebra', description: 'Matrices and vectors', duration: 3, completed: false }
    ],
    schedule: [{ day: 'Monday', startTime: '09:00', endTime: '10:30', room: 'R101' }, { day: 'Wednesday', startTime: '09:00', endTime: '10:30', room: 'R101' }]
  });

  const physicsSubject = await Subject.create({
    name: 'Physics',
    code: 'PHY101',
    description: 'Mechanics, Waves and Electromagnetism',
    teacher: teacher2._id,
    class: '10A',
    creditHours: 4,
    topics: [
      { title: 'Kinematics', description: 'Motion in 1D and 2D', duration: 3, completed: true, completedDate: new Date('2024-09-20') },
      { title: 'Newton\'s Laws', description: 'Force and motion', duration: 3, completed: true, completedDate: new Date('2024-10-05') },
      { title: 'Energy and Work', description: 'Conservation of energy', duration: 2, completed: false },
      { title: 'Wave Motion', description: 'Transverse and longitudinal waves', duration: 3, completed: false }
    ],
    schedule: [{ day: 'Tuesday', startTime: '11:00', endTime: '12:30', room: 'R102' }, { day: 'Thursday', startTime: '11:00', endTime: '12:30', room: 'Lab1' }]
  });

  const englishSubject = await Subject.create({
    name: 'English Literature',
    code: 'ENG101',
    description: 'Classic and modern literature analysis',
    teacher: teacher3._id,
    class: '10A',
    creditHours: 3,
    topics: [
      { title: 'Shakespeare\'s Hamlet', description: 'Tragedy and revenge', duration: 4, completed: true, completedDate: new Date('2024-09-25') },
      { title: 'Modern Poetry', description: 'Post-war poets', duration: 2, completed: false },
      { title: 'Essay Writing', description: 'Critical analysis techniques', duration: 3, completed: false }
    ],
    schedule: [{ day: 'Monday', startTime: '14:00', endTime: '15:30', room: 'R103' }, { day: 'Friday', startTime: '10:00', endTime: '11:30', room: 'R103' }]
  });

  // Update teachers' subjects
  await Teacher.findByIdAndUpdate(teacher1._id, { subjects: [mathSubject._id] });
  await Teacher.findByIdAndUpdate(teacher2._id, { subjects: [physicsSubject._id] });
  await Teacher.findByIdAndUpdate(teacher3._id, { subjects: [englishSubject._id] });

  // Create Students
  const studentData = [
    { name: 'Alice Thompson', email: 'alice@student.com', id: 'S001' },
    { name: 'Bob Martinez', email: 'bob@student.com', id: 'S002' },
    { name: 'Carol Williams', email: 'carol@student.com', id: 'S003' },
  ];

  const students = [];
  for (const s of studentData) {
    const user = await User.create({ name: s.name, email: s.email, password: 'student123', role: 'student' });
    const student = await Student.create({ user: user._id, studentId: s.id, class: '10A', section: 'A', parentName: `Parent of ${s.name}`, parentPhone: '+1-555-1000' });
    students.push(student);
  }

  // Create Scores
  const scoreTypes = ['quiz', 'midterm', 'assignment'];
  const subjects = [mathSubject, physicsSubject, englishSubject];
  for (const student of students) {
    for (const subject of subjects) {
      for (const examType of scoreTypes) {
        const score = Math.floor(Math.random() * 30) + 65;
        await Score.create({ student: student._id, subject: subject._id, examType, score, maxScore: 100, term: 'Term 1', academicYear: '2024-2025' });
      }
    }
  }

  // Create Attendance records (last 30 days)
  for (let i = 0; i < 30; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    if (date.getDay() === 0 || date.getDay() === 6) continue; // Skip weekends

    for (const student of students) {
      const statuses = ['present', 'present', 'present', 'present', 'absent'];
      for (const subject of subjects) {
        await Attendance.create({ student: student._id, subject: subject._id, date, status: statuses[Math.floor(Math.random() * statuses.length)], type: 'student', markedBy: adminUser._id });
      }
    }

    // Teacher attendance
    for (const teacher of [teacher1, teacher2, teacher3]) {
      await Attendance.create({ teacher: teacher._id, date, status: Math.random() > 0.1 ? 'present' : 'absent', type: 'teacher', markedBy: adminUser._id });
    }
  }

  console.log('\n✅ Database seeded successfully!');
  console.log('\nLogin Credentials:');
  console.log('👤 Admin:   admin@school.com / admin123');
  console.log('👩‍🏫 Teacher: sarah@school.com / teacher123');
  console.log('👨‍🏫 Teacher: james@school.com / teacher123');
  console.log('🎓 Student: alice@student.com / student123');
  console.log('🎓 Student: bob@student.com   / student123');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
