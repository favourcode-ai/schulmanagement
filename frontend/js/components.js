function setupSidebar() {
  const name = currentUser?.name || 'User';
  document.getElementById('sidebar-name').textContent = name;
  document.getElementById('sidebar-role').textContent = currentUser?.role || '';
  document.getElementById('sidebar-avatar').textContent = name.charAt(0).toUpperCase();

  const navEl = document.getElementById('sidebar-nav');
  const navItems = getNavItems();
  navEl.innerHTML = navItems.map(item =>
    item.section
      ? `<div class="nav-section-label">${item.section}</div>`
      : `<button class="nav-item" data-page="${item.page}">
          ${item.icon}
          <span>${item.label}</span>
        </button>`
  ).join('');

  navEl.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      navigateTo(btn.dataset.page);
      document.getElementById('sidebar').classList.remove('open');
    });
  });
}

function getNavItems() {
  const role = currentUser?.role;
  if (role === 'student') return [
    { section: 'Overview' },
    { page: 'student-dashboard', label: 'Dashboard', icon: iconDashboard() },
    { section: 'Academics' },
    { page: 'student-scores', label: 'My Scores', icon: iconScores() },
    { page: 'student-subjects', label: 'Subjects', icon: iconSubjects() },
    { page: 'student-attendance', label: 'Attendance', icon: iconAttendance() },
  ];
  if (role === 'teacher') return [
    { section: 'Overview' },
    { page: 'teacher-dashboard', label: 'Dashboard', icon: iconDashboard() },
    { section: 'Teaching' },
    { page: 'teacher-signin', label: 'Sign In / Attendance', icon: iconAttendance() },
    { page: 'teacher-courses', label: 'My Courses', icon: iconSubjects() },
    { page: 'teacher-mark-attendance', label: 'Mark Attendance', icon: iconCheck() },
    { page: 'teacher-scores', label: 'Manage Scores', icon: iconScores() },
  ];
  if (role === 'admin') return [
    { section: 'Overview' },
    { page: 'admin-dashboard', label: 'Dashboard', icon: iconDashboard() },
    { section: 'Management' },
    { page: 'admin-students', label: 'Students', icon: iconStudents() },
    { page: 'admin-teachers', label: 'Teachers', icon: iconTeachers() },
    { page: 'admin-subjects', label: 'Subjects', icon: iconSubjects() },
  ];
  return [];
}

function setActiveNav(page) {
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.page === page);
  });
}

function renderLoading() {
  return `<div class="loading"><div class="spinner"></div><p>Loading...</p></div>`;
}

function renderEmpty(msg = 'No data found') {
  return `<div class="empty-state"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0H4"/></svg><p>${msg}</p></div>`;
}

function renderStatCard(label, value, sub, colorClass, icon) {
  return `<div class="stat-card ${colorClass}">
    <div class="stat-label">${label}</div>
    <div class="stat-value">${value}</div>
    ${sub ? `<div class="stat-sub">${sub}</div>` : ''}
    <div class="stat-icon">${icon}</div>
  </div>`;
}

// Icons
function iconDashboard() { return `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M3 4a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 8a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H4a1 1 0 01-1-1v-4zm8-8a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V4zm0 8a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z"/></svg>`; }
function iconScores() { return `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/><path d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z"/></svg>`; }
function iconSubjects() { return `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z"/></svg>`; }
function iconAttendance() { return `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"/></svg>`; }
function iconCheck() { return `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>`; }
function iconStudents() { return `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906zM12 12a5 5 0 00-5 5v3h10v-3a5 5 0 00-5-5z"/></svg>`; }
function iconTeachers() { return `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838l-2.727 1.17 1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zm5.99 7.176A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z"/></svg>`; }
