async function renderTeacherDashboard() {
  const content = document.getElementById('content-area');
  content.innerHTML = renderLoading();
  try {
    const data = await api.get('/dashboard/teacher');
    const { subjects, todaySignIn, attendanceHistory } = data;
    const presentDays = attendanceHistory.filter(a => a.status === 'present').length;
    const attRate = attendanceHistory.length > 0 ? Math.round((presentDays / attendanceHistory.length) * 100) : 0;

    content.innerHTML = `
      <div class="page-header">
        <h2>Teacher Dashboard</h2>
        <p>Welcome back, ${currentUser.name}</p>
      </div>
      <div class="stats-grid">
        ${renderStatCard('My Courses', subjects.length, 'Active this term', 'blue', iconSubjects())}
        ${renderStatCard('Attendance Rate', `${attRate}%`, 'Last 30 days', getPercentageColor(attRate), iconAttendance())}
        ${renderStatCard('Days Present', presentDays, 'Out of ' + attendanceHistory.length, 'green', iconCheck())}
        ${renderStatCard('Sign In Today', todaySignIn ? 'Done ✓' : 'Pending', todaySignIn ? 'Signed in at ' + formatDate(todaySignIn.date) : 'Not yet signed in', todaySignIn ? 'green' : 'gold', iconCheck())}
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <span class="card-title">My Courses</span>
            <button class="btn-secondary" onclick="navigateTo('teacher-courses')">Manage</button>
          </div>
          ${subjects.map(s => {
            const done = s.topics?.filter(t => t.completed).length || 0;
            const total = s.topics?.length || 0;
            const pct = total ? Math.round((done/total)*100) : 0;
            return `<div style="margin-bottom:16px">
              <div class="flex justify-between items-center mb-2">
                <div>
                  <span class="font-mono text-xs text-accent">${s.code}</span>
                  <div class="font-bold text-sm">${s.name}</div>
                  <div class="text-xs text-muted">Class: ${s.class}</div>
                </div>
                <span class="badge badge-blue">${pct}%</span>
              </div>
              <div class="progress-bar"><div class="progress-fill blue" style="width:${pct}%"></div></div>
            </div>`;
          }).join('') || renderEmpty('No courses assigned')}
        </div>
        <div class="card">
          <div class="card-header"><span class="card-title">Attendance History</span></div>
          <div class="timeline">
            ${attendanceHistory.slice(0, 10).map(a => `
              <div class="timeline-item">
                <div class="timeline-dot ${a.status}"></div>
                <div class="timeline-date">${formatDate(a.date)}</div>
                <div class="timeline-status" style="color:${a.status === 'present' ? 'var(--green)' : 'var(--red)'}">${a.status}</div>
              </div>`).join('') || '<p class="text-muted text-sm">No records yet</p>'}
          </div>
        </div>
      </div>`;
  } catch (e) {
    content.innerHTML = `<div class="error-msg">${e.message}</div>`;
  }
}

async function renderTeacherSignIn() {
  const content = document.getElementById('content-area');
  content.innerHTML = renderLoading();
  try {
    const { todaySignIn, attendanceHistory } = await api.get('/dashboard/teacher');
    const presentDays = attendanceHistory.filter(a => a.status === 'present').length;
    const attRate = attendanceHistory.length > 0 ? Math.round((presentDays / attendanceHistory.length) * 100) : 0;

    content.innerHTML = `
      <div class="page-header">
        <h2>Sign In & Attendance</h2>
        <p>Mark your daily attendance</p>
      </div>
      <div class="signin-section">
        <div class="signin-icon">${iconAttendance()}</div>
        ${todaySignIn
          ? `<h3>You're all set for today!</h3>
             <p>You signed in on ${formatDate(todaySignIn.date)}</p>
             <div class="signed-in-badge mt-3">
               <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>
               Signed In — Present
             </div>`
          : `<h3>Sign in for today</h3>
             <p>You haven't signed in yet. Mark your attendance for ${new Date().toLocaleDateString('en-US', {weekday:'long', month:'long', day:'numeric'})}.</p>
             <button class="btn-primary mt-3" id="signin-btn" style="display:inline-flex">
               <span>Sign In Now</span>
               <svg viewBox="0 0 20 20" fill="currentColor" style="width:18px;height:18px"><path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"/></svg>
             </button>`}
      </div>
      <div class="stats-grid">
        ${renderStatCard('Attendance Rate', `${attRate}%`, 'Last 30 days', getPercentageColor(attRate), iconAttendance())}
        ${renderStatCard('Days Present', presentDays, 'In last 30 days', 'green', iconCheck())}
        ${renderStatCard('Days Absent', attendanceHistory.length - presentDays, 'In last 30 days', 'red', iconCheck())}
      </div>
      <div class="card">
        <div class="card-header"><span class="card-title">Attendance Log</span></div>
        <div class="timeline">
          ${attendanceHistory.map(a => `
            <div class="timeline-item">
              <div class="timeline-dot ${a.status}"></div>
              <div class="timeline-date">${formatDate(a.date)}</div>
              <div class="timeline-status" style="color:${a.status === 'present' ? 'var(--green)' : 'var(--red)'}">${a.status.charAt(0).toUpperCase() + a.status.slice(1)}</div>
            </div>`).join('') || '<p class="text-muted text-sm">No records</p>'}
        </div>
      </div>`;

    const signInBtn = document.getElementById('signin-btn');
    if (signInBtn) {
      signInBtn.addEventListener('click', async () => {
        try {
          signInBtn.disabled = true;
          await api.post('/teachers/signin', {});
          showToast('Signed in successfully!', 'success');
          renderTeacherSignIn();
        } catch (e) {
          showToast(e.message, 'error');
          signInBtn.disabled = false;
        }
      });
    }
  } catch (e) {
    content.innerHTML = `<div class="error-msg">${e.message}</div>`;
  }
}

async function renderTeacherCourses() {
  const content = document.getElementById('content-area');
  content.innerHTML = renderLoading();
  try {
    const subjects = await api.get('/subjects/my-subjects');
    content.innerHTML = `
      <div class="page-header flex justify-between items-center">
        <div><h2>My Courses</h2><p>Manage your course topics and curriculum</p></div>
      </div>
      ${subjects.map(sub => {
        const done = sub.topics?.filter(t => t.completed).length || 0;
        const total = sub.topics?.length || 0;
        const pct = total ? Math.round((done/total)*100) : 0;
        return `<div class="card mb-4">
          <div class="card-header">
            <div>
              <span class="font-mono text-xs text-accent">${sub.code}</span>
              <div class="card-title-large">${sub.name}</div>
              <div class="text-sm text-muted">Class ${sub.class} • ${sub.creditHours} credit hours</div>
            </div>
            <button class="btn-primary" onclick="showAddTopicModal('${sub._id}')">+ Add Topic</button>
          </div>
          <div class="mb-4">
            <div class="flex justify-between mb-2">
              <span class="text-sm text-muted">Progress: ${done}/${total} topics</span>
              <span class="font-mono text-sm font-bold">${pct}%</span>
            </div>
            <div class="progress-bar"><div class="progress-fill blue" style="width:${pct}%"></div></div>
          </div>
          <div class="topics-list">
            ${(sub.topics || []).map(t => `
              <div class="topic-item ${t.completed ? 'completed' : ''}">
                <div class="topic-check ${t.completed ? 'done' : 'pending'}">
                  ${t.completed ? `<svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>` : ''}
                </div>
                <div class="topic-info">
                  <div class="topic-title">${t.title}</div>
                  <div class="topic-desc">${t.description || ''}</div>
                  <div class="topic-meta">${t.duration}h duration • ${t.completed ? 'Completed ' + formatDateShort(t.completedDate) : 'Pending'}</div>
                </div>
                ${!t.completed ? `<button class="btn-success" onclick="markTopicComplete('${sub._id}','${t._id}')">Mark Done</button>` : ''}
              </div>`).join('') || '<p class="text-muted text-sm">No topics added yet. Add your first topic!</p>'}
          </div>
        </div>`;
      }).join('') || renderEmpty('No courses assigned yet')}`;
  } catch (e) {
    content.innerHTML = `<div class="error-msg">${e.message}</div>`;
  }
}

function showAddTopicModal(subjectId) {
  const overlay = openModal(`<div class="modal">
    <div class="modal-header">
      <span class="modal-title">Add New Topic</span>
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove()"><svg viewBox="0 0 20 20" fill="currentColor"><path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"/></svg></button>
    </div>
    <div class="form-group"><label>Topic Title</label><input type="text" id="topic-title" placeholder="e.g. Introduction to Calculus"></div>
    <div class="form-group"><label>Description</label><textarea id="topic-desc" rows="3" placeholder="Brief description..." style="resize:vertical"></textarea></div>
    <div class="form-group"><label>Duration (hours)</label><input type="number" id="topic-duration" value="2" min="0.5" step="0.5"></div>
    <div id="topic-error" class="error-msg hidden"></div>
    <div class="modal-actions">
      <button class="btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
      <button class="btn-primary" id="save-topic-btn"><span>Add Topic</span></button>
    </div>
  </div>`);
  overlay.querySelector('#save-topic-btn').addEventListener('click', async () => {
    const title = overlay.querySelector('#topic-title').value.trim();
    const description = overlay.querySelector('#topic-desc').value.trim();
    const duration = parseFloat(overlay.querySelector('#topic-duration').value);
    const errEl = overlay.querySelector('#topic-error');
    if (!title) { errEl.textContent = 'Title is required'; errEl.classList.remove('hidden'); return; }
    try {
      await api.post(`/subjects/${subjectId}/topics`, { title, description, duration });
      overlay.remove();
      showToast('Topic added!', 'success');
      renderTeacherCourses();
    } catch (e) {
      errEl.textContent = e.message; errEl.classList.remove('hidden');
    }
  });
}

async function markTopicComplete(subjectId, topicId) {
  try {
    await api.put(`/subjects/${subjectId}/topics/${topicId}`, { completed: true });
    showToast('Topic marked as complete!', 'success');
    renderTeacherCourses();
  } catch (e) {
    showToast(e.message, 'error');
  }
}

async function renderTeacherMarkAttendance() {
  const content = document.getElementById('content-area');
  content.innerHTML = renderLoading();
  try {
    const [subjects, studentsData] = await Promise.all([
      api.get('/subjects/my-subjects'),
      api.get('/students')
    ]);

    if (!subjects.length) { content.innerHTML = renderEmpty('No subjects assigned'); return; }

    const today = new Date().toISOString().split('T')[0];
    let currentSubject = subjects[0];
    let students = studentsData.filter(s => s.class === currentSubject.class);
    let attendanceMap = {};
    students.forEach(s => attendanceMap[s._id] = 'present');

    function renderAttForm() {
      return `
        <div class="page-header"><h2>Mark Attendance</h2><p>Record student attendance for your class</p></div>
        <div class="card mb-4">
          <div class="card-header"><span class="card-title">Select Subject & Date</span></div>
          <div class="grid-2">
            <div class="form-group">
              <label>Subject</label>
              <select id="att-subject-select">
                ${subjects.map(s => `<option value="${s._id}" data-class="${s.class}">${s.name} (${s.class})</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Date</label>
              <input type="date" id="att-date" value="${today}" max="${today}">
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <span class="card-title">Students — ${currentSubject.class}</span>
            <div class="flex gap-2">
              <button class="btn-success" onclick="markAll('present')">All Present</button>
              <button class="btn-danger" onclick="markAll('absent')">All Absent</button>
            </div>
          </div>
          <div id="student-att-list">
            ${students.map(s => `
              <div class="flex items-center justify-between" style="padding:12px 0;border-bottom:1px solid var(--border)">
                <div class="flex items-center gap-3">
                  <div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent2));display:flex;align-items:center;justify-content:center;font-weight:700;font-size:0.85rem">
                    ${(s.user?.name || 'S').charAt(0)}
                  </div>
                  <div>
                    <div class="font-bold text-sm">${s.user?.name || 'Student'}</div>
                    <div class="text-xs text-muted font-mono">${s.studentId}</div>
                  </div>
                </div>
                <div class="flex gap-2">
                  ${['present','absent','late'].map(status => `
                    <button class="att-status-btn ${attendanceMap[s._id] === status ? 'active-'+status : ''}"
                      data-student="${s._id}" data-status="${status}"
                      style="padding:6px 12px;border-radius:6px;border:1px solid var(--border);background:${attendanceMap[s._id] === status ? (status==='present'?'rgba(52,211,153,0.15)':status==='absent'?'rgba(239,68,68,0.15)':'rgba(245,158,11,0.15)') : 'var(--bg2)'};color:${attendanceMap[s._id] === status ? (status==='present'?'var(--green)':status==='absent'?'var(--red)':'var(--gold)') : 'var(--text3)'};cursor:pointer;font-size:0.78rem;font-weight:600;transition:all 0.15s">
                      ${status.charAt(0).toUpperCase() + status.slice(1)}
                    </button>`).join('')}
                </div>
              </div>`).join('') || renderEmpty('No students in this class')}
          </div>
          <div class="mt-4">
            <button class="btn-primary" id="submit-att-btn"><span>Submit Attendance</span></button>
          </div>
        </div>`;
    }

    content.innerHTML = renderAttForm();

    // Event listeners
    content.querySelector('#att-subject-select').addEventListener('change', e => {
      currentSubject = subjects.find(s => s._id === e.target.value);
      students = studentsData.filter(s => s.class === currentSubject.class);
      attendanceMap = {};
      students.forEach(s => attendanceMap[s._id] = 'present');
      content.innerHTML = renderAttForm();
      addAttListeners();
    });

    function addAttListeners() {
      content.querySelectorAll('.att-status-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const sid = btn.dataset.student;
          attendanceMap[sid] = btn.dataset.status;
          content.innerHTML = renderAttForm();
          addAttListeners();
        });
      });
      content.querySelector('#submit-att-btn').addEventListener('click', submitAtt);
      content.querySelector('#att-subject-select').addEventListener('change', e => {
        currentSubject = subjects.find(s => s._id === e.target.value);
        students = studentsData.filter(s => s.class === currentSubject.class);
        attendanceMap = {};
        students.forEach(s => attendanceMap[s._id] = 'present');
        content.innerHTML = renderAttForm();
        addAttListeners();
      });
    }

    window.markAll = (status) => {
      students.forEach(s => attendanceMap[s._id] = status);
      content.innerHTML = renderAttForm();
      addAttListeners();
    };

    async function submitAtt() {
      const subjectId = content.querySelector('#att-subject-select').value;
      const date = content.querySelector('#att-date').value;
      const records = students.map(s => ({ studentId: s._id, status: attendanceMap[s._id] || 'present' }));
      try {
        await api.post('/attendance/mark', { subjectId, date, records });
        showToast('Attendance submitted!', 'success');
      } catch (e) {
        showToast(e.message, 'error');
      }
    }

    addAttListeners();
  } catch (e) {
    content.innerHTML = `<div class="error-msg">${e.message}</div>`;
  }
}

async function renderTeacherScores() {
  const content = document.getElementById('content-area');
  content.innerHTML = renderLoading();
  try {
    const [subjects, students] = await Promise.all([
      api.get('/subjects/my-subjects'),
      api.get('/students')
    ]);

    content.innerHTML = `
      <div class="page-header flex justify-between items-center">
        <div><h2>Manage Scores</h2><p>Record and update student grades</p></div>
        <button class="btn-primary" onclick="showAddScoreModal(${JSON.stringify(subjects).replace(/"/g,'&quot;')}, ${JSON.stringify(students).replace(/"/g,'&quot;')})">+ Add Score</button>
      </div>
      <div class="card">
        <div class="card-header"><span class="card-title">Select Subject to View Scores</span></div>
        <div class="flex gap-2 flex-wrap mb-4">
          ${subjects.map(s => `<button class="btn-secondary" onclick="loadSubjectScores('${s._id}','${s.name}')">${s.name}</button>`).join('')}
        </div>
        <div id="scores-table-area">${renderEmpty('Select a subject to view scores')}</div>
      </div>`;

    window.loadSubjectScores = async (subjectId, subName) => {
      const area = document.getElementById('scores-table-area');
      area.innerHTML = renderLoading();
      const classStudents = students.slice(0, 10);
      let allScores = [];
      for (const s of classStudents) {
        const scores = await api.get(`/scores/student/${s._id}`);
        const subScores = scores.filter(sc => sc.subject?._id === subjectId || sc.subject === subjectId);
        subScores.forEach(sc => allScores.push({ ...sc, studentName: s.user?.name }));
      }
      area.innerHTML = allScores.length ? `
        <div class="table-wrap">
          <table>
            <thead><tr><th>Student</th><th>Type</th><th>Score</th><th>Grade</th><th>Date</th></tr></thead>
            <tbody>
              ${allScores.map(s => `<tr>
                <td class="font-bold text-sm">${s.studentName}</td>
                <td><span class="badge badge-blue" style="text-transform:capitalize">${s.examType}</span></td>
                <td class="font-mono">${s.score}/${s.maxScore}</td>
                <td><span class="badge badge-${getGradeColor(s.grade) === 'green' ? 'green' : getGradeColor(s.grade) === 'blue' ? 'blue' : getGradeColor(s.grade) === 'gold' ? 'gold' : 'red'}">${s.grade}</span></td>
                <td class="text-muted text-sm">${formatDateShort(s.date)}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>` : renderEmpty(`No scores for ${subName} yet`);
    };

    window.showAddScoreModal = (subs, studs) => {
      const overlay = openModal(`<div class="modal">
        <div class="modal-header">
          <span class="modal-title">Add Score</span>
          <button class="modal-close" onclick="this.closest('.modal-overlay').remove()"><svg viewBox="0 0 20 20" fill="currentColor"><path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"/></svg></button>
        </div>
        <div class="form-group"><label>Student</label>
          <select id="score-student">${studs.map(s => `<option value="${s._id}">${s.user?.name || 'Student'}</option>`).join('')}</select>
        </div>
        <div class="form-group"><label>Subject</label>
          <select id="score-subject">${subs.map(s => `<option value="${s._id}">${s.name}</option>`).join('')}</select>
        </div>
        <div class="form-group"><label>Exam Type</label>
          <select id="score-type"><option value="quiz">Quiz</option><option value="midterm">Midterm</option><option value="final">Final</option><option value="assignment">Assignment</option><option value="project">Project</option></select>
        </div>
        <div class="grid-2">
          <div class="form-group"><label>Score</label><input type="number" id="score-value" min="0" max="100" placeholder="e.g. 85"></div>
          <div class="form-group"><label>Max Score</label><input type="number" id="score-max" value="100"></div>
        </div>
        <div class="form-group"><label>Feedback (optional)</label><textarea id="score-feedback" rows="2" placeholder="Comments..."></textarea></div>
        <div id="score-error" class="error-msg hidden"></div>
        <div class="modal-actions">
          <button class="btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
          <button class="btn-primary" id="save-score-btn"><span>Save Score</span></button>
        </div>
      </div>`);
      overlay.querySelector('#save-score-btn').addEventListener('click', async () => {
        const student = overlay.querySelector('#score-student').value;
        const subject = overlay.querySelector('#score-subject').value;
        const examType = overlay.querySelector('#score-type').value;
        const score = parseFloat(overlay.querySelector('#score-value').value);
        const maxScore = parseFloat(overlay.querySelector('#score-max').value);
        const feedback = overlay.querySelector('#score-feedback').value;
        const errEl = overlay.querySelector('#score-error');
        if (!score && score !== 0) { errEl.textContent = 'Score is required'; errEl.classList.remove('hidden'); return; }
        try {
          await api.post('/scores', { student, subject, examType, score, maxScore, feedback });
          overlay.remove();
          showToast('Score saved!', 'success');
        } catch (e) {
          errEl.textContent = e.message; errEl.classList.remove('hidden');
        }
      });
    };
  } catch (e) {
    content.innerHTML = `<div class="error-msg">${e.message}</div>`;
  }
}
