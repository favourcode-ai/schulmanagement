async function renderAdminDashboard() {
  const content = document.getElementById('content-area');
  content.innerHTML = renderLoading();
  try {
    const data = await api.get('/dashboard/admin');
    const { totalStudents, totalTeachers, totalSubjects, todayAttendance, recentScores } = data;

    content.innerHTML = `
      <div class="page-header">
        <h2>Admin Dashboard</h2>
        <p>School overview and management</p>
      </div>
      <div class="stats-grid">
        ${renderStatCard('Total Students', totalStudents, 'Active enrollments', 'blue', iconStudents())}
        ${renderStatCard('Total Teachers', totalTeachers, 'Active staff', 'purple', iconTeachers())}
        ${renderStatCard('Subjects', totalSubjects, 'This semester', 'gold', iconSubjects())}
        ${renderStatCard('Today\'s Attendance', todayAttendance, 'Students present', 'green', iconAttendance())}
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="card-header"><span class="card-title">Recent Scores</span></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Student</th><th>Subject</th><th>Grade</th><th>Score</th></tr></thead>
              <tbody>
                ${(recentScores || []).map(s => `<tr>
                  <td class="text-sm font-bold">${s.student?.user?.name || 'Student'}</td>
                  <td class="text-sm text-muted">${s.subject?.name || '—'}</td>
                  <td><span class="badge badge-${getGradeColor(s.grade) === 'green' ? 'green' : getGradeColor(s.grade) === 'blue' ? 'blue' : getGradeColor(s.grade) === 'gold' ? 'gold' : 'red'}">${s.grade}</span></td>
                  <td class="font-mono text-sm">${s.score}/${s.maxScore}</td>
                </tr>`).join('') || '<tr><td colspan="4" class="text-muted text-sm" style="text-align:center;padding:20px">No recent scores</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><span class="card-title">Quick Actions</span></div>
          <div class="flex flex-col gap-3">
            <button class="btn-secondary w-full" onclick="navigateTo('admin-students')" style="justify-content:flex-start;padding:14px 16px">
              ${iconStudents()}<span>Manage Students</span>
            </button>
            <button class="btn-secondary w-full" onclick="navigateTo('admin-teachers')" style="justify-content:flex-start;padding:14px 16px">
              ${iconTeachers()}<span>Manage Teachers</span>
            </button>
            <button class="btn-secondary w-full" onclick="navigateTo('admin-subjects')" style="justify-content:flex-start;padding:14px 16px">
              ${iconSubjects()}<span>Manage Subjects</span>
            </button>
          </div>
        </div>
      </div>`;
  } catch (e) {
    content.innerHTML = `<div class="error-msg">${e.message}</div>`;
  }
}

async function renderAdminStudents() {
  const content = document.getElementById('content-area');
  content.innerHTML = renderLoading();
  try {
    const students = await api.get('/students');
    content.innerHTML = `
      <div class="page-header flex justify-between items-center">
        <div><h2>Students</h2><p>Manage all enrolled students</p></div>
        <button class="btn-primary" onclick="showAddStudentModal()">+ Add Student</button>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Student ID</th><th>Class</th><th>Email</th><th>Parent</th><th>Status</th></tr></thead>
            <tbody>
              ${students.map(s => `<tr>
                <td>
                  <div class="flex items-center gap-3">
                    <div style="width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent2));display:flex;align-items:center;justify-content:center;font-weight:700;font-size:0.8rem;flex-shrink:0">
                      ${(s.user?.name || 'S').charAt(0)}
                    </div>
                    <span class="font-bold text-sm">${s.user?.name || '—'}</span>
                  </div>
                </td>
                <td class="font-mono text-sm text-accent">${s.studentId}</td>
                <td><span class="badge badge-purple">${s.class} ${s.section}</span></td>
                <td class="text-sm text-muted">${s.user?.email || '—'}</td>
                <td class="text-sm">${s.parentName || '—'}</td>
                <td><span class="badge badge-green">Active</span></td>
              </tr>`).join('') || '<tr><td colspan="6" class="text-muted text-sm" style="text-align:center;padding:20px">No students found</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>`;

    window.showAddStudentModal = () => {
      const overlay = openModal(`<div class="modal">
        <div class="modal-header">
          <span class="modal-title">Add New Student</span>
          <button class="modal-close" onclick="this.closest('.modal-overlay').remove()"><svg viewBox="0 0 20 20" fill="currentColor"><path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"/></svg></button>
        </div>
        <div class="grid-2">
          <div class="form-group"><label>Full Name</label><input type="text" id="st-name" placeholder="John Doe"></div>
          <div class="form-group"><label>Email</label><input type="email" id="st-email" placeholder="john@student.com"></div>
        </div>
        <div class="grid-2">
          <div class="form-group"><label>Password</label><input type="password" id="st-pass" placeholder="Password"></div>
          <div class="form-group"><label>Student ID</label><input type="text" id="st-id" placeholder="S004"></div>
        </div>
        <div class="grid-2">
          <div class="form-group"><label>Class</label><input type="text" id="st-class" placeholder="10A"></div>
          <div class="form-group"><label>Section</label><input type="text" id="st-section" placeholder="A" value="A"></div>
        </div>
        <div class="grid-2">
          <div class="form-group"><label>Parent Name</label><input type="text" id="st-parent"></div>
          <div class="form-group"><label>Parent Phone</label><input type="text" id="st-phone"></div>
        </div>
        <div id="st-error" class="error-msg hidden"></div>
        <div class="modal-actions">
          <button class="btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
          <button class="btn-primary" id="save-st-btn"><span>Create Student</span></button>
        </div>
      </div>`);
      overlay.querySelector('#save-st-btn').addEventListener('click', async () => {
        const errEl = overlay.querySelector('#st-error');
        try {
          await api.post('/students', {
            name: overlay.querySelector('#st-name').value,
            email: overlay.querySelector('#st-email').value,
            password: overlay.querySelector('#st-pass').value,
            studentId: overlay.querySelector('#st-id').value,
            class: overlay.querySelector('#st-class').value,
            section: overlay.querySelector('#st-section').value,
            parentName: overlay.querySelector('#st-parent').value,
            parentPhone: overlay.querySelector('#st-phone').value,
          });
          overlay.remove();
          showToast('Student created!', 'success');
          renderAdminStudents();
        } catch (e) {
          errEl.textContent = e.message; errEl.classList.remove('hidden');
        }
      });
    };
  } catch (e) {
    content.innerHTML = `<div class="error-msg">${e.message}</div>`;
  }
}

async function renderAdminTeachers() {
  const content = document.getElementById('content-area');
  content.innerHTML = renderLoading();
  try {
    const teachers = await api.get('/teachers');
    content.innerHTML = `
      <div class="page-header flex justify-between items-center">
        <div><h2>Teachers</h2><p>Manage teaching staff</p></div>
        <button class="btn-primary" onclick="showAddTeacherModal()">+ Add Teacher</button>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Teacher ID</th><th>Department</th><th>Subjects</th><th>Email</th><th>Joined</th></tr></thead>
            <tbody>
              ${teachers.map(t => `<tr>
                <td>
                  <div class="flex items-center gap-3">
                    <div style="width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,var(--accent2),#9d4edd);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:0.8rem;flex-shrink:0">
                      ${(t.user?.name || 'T').charAt(0)}
                    </div>
                    <div>
                      <div class="font-bold text-sm">${t.user?.name || '—'}</div>
                      <div class="text-xs text-muted">${t.qualification || ''}</div>
                    </div>
                  </div>
                </td>
                <td class="font-mono text-sm text-accent">${t.teacherId}</td>
                <td class="text-sm">${t.department || '—'}</td>
                <td>${(t.subjects || []).map(s => `<span class="badge badge-blue" style="margin-right:4px">${s.code || s.name}</span>`).join('') || '—'}</td>
                <td class="text-sm text-muted">${t.user?.email || '—'}</td>
                <td class="text-sm text-muted">${formatDate(t.joinDate)}</td>
              </tr>`).join('') || '<tr><td colspan="6" class="text-muted text-sm" style="text-align:center;padding:20px">No teachers found</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>`;

    window.showAddTeacherModal = () => {
      const overlay = openModal(`<div class="modal">
        <div class="modal-header">
          <span class="modal-title">Add New Teacher</span>
          <button class="modal-close" onclick="this.closest('.modal-overlay').remove()"><svg viewBox="0 0 20 20" fill="currentColor"><path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"/></svg></button>
        </div>
        <div class="grid-2">
          <div class="form-group"><label>Full Name</label><input type="text" id="tc-name" placeholder="Dr. Jane Smith"></div>
          <div class="form-group"><label>Email</label><input type="email" id="tc-email" placeholder="jane@school.com"></div>
        </div>
        <div class="grid-2">
          <div class="form-group"><label>Password</label><input type="password" id="tc-pass" placeholder="Password"></div>
          <div class="form-group"><label>Teacher ID</label><input type="text" id="tc-id" placeholder="T004"></div>
        </div>
        <div class="grid-2">
          <div class="form-group"><label>Department</label><input type="text" id="tc-dept" placeholder="Mathematics"></div>
          <div class="form-group"><label>Qualification</label><input type="text" id="tc-qual" placeholder="PhD Mathematics"></div>
        </div>
        <div class="form-group"><label>Phone</label><input type="text" id="tc-phone" placeholder="+1-555-0100"></div>
        <div id="tc-error" class="error-msg hidden"></div>
        <div class="modal-actions">
          <button class="btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
          <button class="btn-primary" id="save-tc-btn"><span>Create Teacher</span></button>
        </div>
      </div>`);
      overlay.querySelector('#save-tc-btn').addEventListener('click', async () => {
        const errEl = overlay.querySelector('#tc-error');
        try {
          await api.post('/teachers', {
            name: overlay.querySelector('#tc-name').value,
            email: overlay.querySelector('#tc-email').value,
            password: overlay.querySelector('#tc-pass').value,
            teacherId: overlay.querySelector('#tc-id').value,
            department: overlay.querySelector('#tc-dept').value,
            qualification: overlay.querySelector('#tc-qual').value,
            phone: overlay.querySelector('#tc-phone').value,
          });
          overlay.remove();
          showToast('Teacher created!', 'success');
          renderAdminTeachers();
        } catch (e) {
          errEl.textContent = e.message; errEl.classList.remove('hidden');
        }
      });
    };
  } catch (e) {
    content.innerHTML = `<div class="error-msg">${e.message}</div>`;
  }
}

async function renderAdminSubjects() {
  const content = document.getElementById('content-area');
  content.innerHTML = renderLoading();
  try {
    const [subjects, teachers] = await Promise.all([api.get('/subjects'), api.get('/teachers')]);
    content.innerHTML = `
      <div class="page-header flex justify-between items-center">
        <div><h2>Subjects</h2><p>Manage courses and curriculum</p></div>
        <button class="btn-primary" onclick="showAddSubjectModal()">+ Add Subject</button>
      </div>
      <div class="grid-auto">
        ${subjects.map(s => {
          const done = s.topics?.filter(t => t.completed).length || 0;
          const total = s.topics?.length || 0;
          const pct = total ? Math.round((done/total)*100) : 0;
          const teacherName = s.teacher?.user?.name || 'Unassigned';
          return `<div class="subject-card">
            <div class="subject-card-header">
              <div>
                <div class="subject-code">${s.code}</div>
                <div class="subject-name">${s.name}</div>
                <div class="subject-teacher">👩‍🏫 ${teacherName}</div>
              </div>
              <span class="badge badge-purple">Class ${s.class}</span>
            </div>
            <div class="topic-progress">
              <div class="topic-progress-label"><span>Curriculum</span><span>${done}/${total} topics</span></div>
              <div class="progress-bar"><div class="progress-fill blue" style="width:${pct}%"></div></div>
            </div>
            <div class="mt-3">
              <span class="badge badge-gold">${s.creditHours} credit hrs</span>
            </div>
          </div>`;
        }).join('') || renderEmpty('No subjects yet')}
      </div>`;

    window.showAddSubjectModal = () => {
      const overlay = openModal(`<div class="modal">
        <div class="modal-header">
          <span class="modal-title">Add New Subject</span>
          <button class="modal-close" onclick="this.closest('.modal-overlay').remove()"><svg viewBox="0 0 20 20" fill="currentColor"><path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"/></svg></button>
        </div>
        <div class="grid-2">
          <div class="form-group"><label>Subject Name</label><input type="text" id="sub-name" placeholder="Advanced Mathematics"></div>
          <div class="form-group"><label>Subject Code</label><input type="text" id="sub-code" placeholder="MATH201"></div>
        </div>
        <div class="form-group"><label>Description</label><textarea id="sub-desc" rows="2" placeholder="Brief description..."></textarea></div>
        <div class="grid-2">
          <div class="form-group"><label>Class</label><input type="text" id="sub-class" placeholder="10A"></div>
          <div class="form-group"><label>Credit Hours</label><input type="number" id="sub-credits" value="3" min="1"></div>
        </div>
        <div class="form-group"><label>Assign Teacher</label>
          <select id="sub-teacher">
            <option value="">-- Select Teacher --</option>
            ${teachers.map(t => `<option value="${t._id}">${t.user?.name} (${t.department})</option>`).join('')}
          </select>
        </div>
        <div id="sub-error" class="error-msg hidden"></div>
        <div class="modal-actions">
          <button class="btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
          <button class="btn-primary" id="save-sub-btn"><span>Create Subject</span></button>
        </div>
      </div>`);
      overlay.querySelector('#save-sub-btn').addEventListener('click', async () => {
        const errEl = overlay.querySelector('#sub-error');
        try {
          await api.post('/subjects', {
            name: overlay.querySelector('#sub-name').value,
            code: overlay.querySelector('#sub-code').value,
            description: overlay.querySelector('#sub-desc').value,
            class: overlay.querySelector('#sub-class').value,
            creditHours: parseInt(overlay.querySelector('#sub-credits').value),
            teacher: overlay.querySelector('#sub-teacher').value || null,
          });
          overlay.remove();
          showToast('Subject created!', 'success');
          renderAdminSubjects();
        } catch (e) {
          errEl.textContent = e.message; errEl.classList.remove('hidden');
        }
      });
    };
  } catch (e) {
    content.innerHTML = `<div class="error-msg">${e.message}</div>`;
  }
}
