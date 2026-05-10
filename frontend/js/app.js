function navigateTo(page) {
  setActiveNav(page);
  const handlers = {
    // Student pages
    'student-dashboard': renderStudentDashboard,
    'student-scores': renderStudentScores,
    'student-subjects': renderStudentSubjects,
    'student-attendance': renderStudentAttendance,
    // Teacher pages
    'teacher-dashboard': renderTeacherDashboard,
    'teacher-signin': renderTeacherSignIn,
    'teacher-courses': renderTeacherCourses,
    'teacher-mark-attendance': renderTeacherMarkAttendance,
    'teacher-scores': renderTeacherScores,
    // Admin pages
    'admin-dashboard': renderAdminDashboard,
    'admin-students': renderAdminStudents,
    'admin-teachers': renderAdminTeachers,
    'admin-subjects': renderAdminSubjects,
  };
  const handler = handlers[page];
  if (handler) handler();
  else document.getElementById('content-area').innerHTML = `<div class="page-header"><h2>Page Not Found</h2></div>`;
}

// Login tab switching (cosmetic only — same form works for all roles)
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// Boot
document.addEventListener('DOMContentLoaded', initAuth);
