async function renderStudentDashboard() {
  const content = document.getElementById('content-area');
  content.innerHTML = renderLoading();
  try {
    const data = await api.get('/dashboard/student');
    const { stats, scores, subjects } = data;
    content.innerHTML = `
      <div class="page-header">
        <h2>Welcome back, ${currentUser.name.split(' ')[0]} 👋</h2>
        <p>Here's your academic overview for this term</p>
      </div>
      <div class="stats-grid">
        ${renderStatCard('Average Score', `${stats.avgScore}%`, 'Across all subjects', getPercentageColor(stats.avgScore), iconScores())}
        ${renderStatCard('Attendance Rate', `${stats.attendanceRate}%`, 'This term', getPercentageColor(stats.attendanceRate), iconAttendance())}
        ${renderStatCard('Subjects', stats.totalSubjects, 'Enrolled this term', 'blue', iconSubjects())}
        ${renderStatCard('Assessments', stats.totalScores, 'Completed', 'purple', iconCheck())}
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <span class="card-title">Recent Scores</span>
            <button class="btn-secondary" onclick="navigateTo('student-scores')">View All</button>
          </div>
          ${scores.slice(0, 5).map(s => `
            <div class="score-item">
              <div class="score-grade-badge grade-${s.grade?.replace('+','\\+')}">${s.grade}</div>
              <div class="score-info">
                <div class="score-subject">${s.subject?.name || 'Subject'}</div>
                <div class="score-type">${s.examType} • ${formatDateShort(s.date)}</div>
              </div>
              <div class="score-number font-mono">${s.score}<span class="text-muted text-xs">/${s.maxScore}</span></div>
            </div>`).join('') || renderEmpty('No scores yet')}
        </div>
        <div class="card">
          <div class="card-header">
            <span class="card-title">My Subjects</span>
          </div>
          ${subjects.slice(0, 4).map(sub => {
            const done = sub.topics?.filter(t => t.completed).length || 0;
            const total = sub.topics?.length || 0;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            return `<div style="margin-bottom:14px">
              <div class="flex justify-between items-center mb-2">
                <div>
                  <span class="font-mono text-xs text-accent">${sub.code}</span>
                  <div class="text-sm font-bold mt-1">${sub.name}</div>
                </div>
                <span class="badge badge-blue">${pct}%</span>
              </div>
              <div class="progress-bar"><div class="progress-fill blue" style="width:${pct}%"></div></div>
              <div class="text-xs text-muted mt-2">${done}/${total} topics covered</div>
            </div>`;
          }).join('') || renderEmpty('No subjects enrolled')}
        </div>
      </div>`;
  } catch (e) {
    content.innerHTML = `<div class="error-msg">${e.message}</div>`;
  }
}

async function renderStudentScores() {
  const content = document.getElementById('content-area');
  content.innerHTML = renderLoading();
  try {
    const { scores, bySubject, stats } = await api.get('/scores/my');
    const examTypes = ['quiz', 'midterm', 'final', 'assignment', 'project', 'lab'];

    content.innerHTML = `
      <div class="page-header">
        <h2>My Scores</h2>
        <p>Track your academic performance across all subjects</p>
      </div>
      <div class="stats-grid">
        ${renderStatCard('Total Assessments', stats.total, 'Completed', 'blue', iconScores())}
        ${renderStatCard('Overall Average', `${stats.average}%`, 'All subjects combined', getPercentageColor(stats.average), iconCheck())}
      </div>
      ${Object.entries(bySubject).map(([subject, subScores]) => {
        const avg = Math.round(subScores.reduce((a, s) => a + (s.score / s.maxScore) * 100, 0) / subScores.length);
        return `<div class="card mb-4">
          <div class="card-header">
            <span class="card-title-large">${subject}</span>
            <span class="badge badge-${getPercentageColor(avg) === 'green' ? 'green' : getPercentageColor(avg) === 'gold' ? 'gold' : 'red'}">${avg}% avg</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Type</th><th>Score</th><th>Grade</th><th>Date</th><th>Progress</th></tr></thead>
              <tbody>
              ${subScores.map(s => {
                const pct = Math.round((s.score / s.maxScore) * 100);
                return `<tr>
                  <td><span class="badge badge-blue" style="text-transform:capitalize">${s.examType}</span></td>
                  <td class="font-mono font-bold">${s.score}<span class="text-muted">/${s.maxScore}</span></td>
                  <td><span class="badge badge-${getGradeColor(s.grade) === 'green' ? 'green' : getGradeColor(s.grade) === 'blue' ? 'blue' : getGradeColor(s.grade) === 'gold' ? 'gold' : 'red'}">${s.grade}</span></td>
                  <td class="text-muted text-sm">${formatDateShort(s.date)}</td>
                  <td style="min-width:100px"><div class="progress-bar"><div class="progress-fill ${getPercentageColor(pct)}" style="width:${pct}%"></div></div></td>
                </tr>`;
              }).join('')}
              </tbody>
            </table>
          </div>
        </div>`;
      }).join('') || renderEmpty('No scores recorded yet')}`;
  } catch (e) {
    content.innerHTML = `<div class="error-msg">${e.message}</div>`;
  }
}

async function renderStudentSubjects() {
  const content = document.getElementById('content-area');
  content.innerHTML = renderLoading();
  try {
    const subjects = await api.get('/subjects?class=' + (currentProfile?.class || '10A'));
    content.innerHTML = `
      <div class="page-header">
        <h2>My Subjects</h2>
        <p>Course topics and curriculum progress</p>
      </div>
      <div class="grid-auto">
        ${subjects.map(sub => {
          const done = sub.topics?.filter(t => t.completed).length || 0;
          const total = sub.topics?.length || 0;
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;
          const teacherName = sub.teacher?.user?.name || 'TBA';
          return `<div class="subject-card" onclick="renderSubjectDetail('${sub._id}')">
            <div class="subject-card-header">
              <div>
                <div class="subject-code">${sub.code}</div>
                <div class="subject-name">${sub.name}</div>
                <div class="subject-teacher">👩‍🏫 ${teacherName}</div>
              </div>
              <span class="badge badge-blue">${sub.creditHours} cr</span>
            </div>
            <div class="topic-progress">
              <div class="topic-progress-label">
                <span>Topics Progress</span>
                <span>${done}/${total}</span>
              </div>
              <div class="progress-bar"><div class="progress-fill blue" style="width:${pct}%"></div></div>
            </div>
            <div class="mt-3 flex gap-2 flex-wrap">
              ${(sub.schedule || []).slice(0, 2).map(s => `<span class="badge badge-purple">${s.day} ${s.startTime}</span>`).join('')}
            </div>
          </div>`;
        }).join('') || renderEmpty('No subjects found')}
      </div>`;
  } catch (e) {
    content.innerHTML = `<div class="error-msg">${e.message}</div>`;
  }
}

async function renderSubjectDetail(subjectId) {
  const content = document.getElementById('content-area');
  content.innerHTML = renderLoading();
  try {
    const sub = await api.get(`/subjects/${subjectId}`);
    const done = sub.topics?.filter(t => t.completed).length || 0;
    const total = sub.topics?.length || 0;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;

    content.innerHTML = `
      <div class="page-header flex items-center gap-3">
        <button class="btn-secondary" onclick="renderStudentSubjects()">← Back</button>
        <div>
          <h2>${sub.name}</h2>
          <p class="font-mono text-accent">${sub.code} • ${sub.description}</p>
        </div>
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="card-header"><span class="card-title">Course Topics</span>
            <span class="badge badge-${pct >= 80 ? 'green' : 'blue'}">${pct}% complete</span>
          </div>
          <div class="progress-bar mb-4"><div class="progress-fill blue" style="width:${pct}%"></div></div>
          <div class="topics-list">
            ${(sub.topics || []).map((t, i) => `
              <div class="topic-item ${t.completed ? 'completed' : ''}">
                <div class="topic-check ${t.completed ? 'done' : 'pending'}">
                  ${t.completed ? `<svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>` : `<span style="font-size:0.7rem;color:var(--text3)">${i+1}</span>`}
                </div>
                <div class="topic-info">
                  <div class="topic-title">${t.title}</div>
                  <div class="topic-desc">${t.description}</div>
                  <div class="topic-meta">${t.duration}h ${t.completed ? '• Completed ' + formatDateShort(t.completedDate) : '• Pending'}</div>
                </div>
              </div>`).join('') || '<p class="text-muted text-sm">No topics defined</p>'}
          </div>
        </div>
        <div>
          <div class="card mb-4">
            <div class="card-header"><span class="card-title">Schedule</span></div>
            ${(sub.schedule || []).map(s => `
              <div class="flex items-center gap-3 mb-3">
                <span class="badge badge-purple">${s.day}</span>
                <span class="text-sm">${s.startTime} – ${s.endTime}</span>
                <span class="text-xs text-muted">Room ${s.room}</span>
              </div>`).join('') || '<p class="text-muted text-sm">No schedule set</p>'}
          </div>
          <div class="card">
            <div class="card-header"><span class="card-title">Instructor</span></div>
            <div class="flex items-center gap-3">
              <div style="width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent2));display:flex;align-items:center;justify-content:center;font-weight:700">
                ${(sub.teacher?.user?.name || 'T').charAt(0)}
              </div>
              <div>
                <div class="font-bold">${sub.teacher?.user?.name || 'TBA'}</div>
                <div class="text-sm text-muted">${sub.teacher?.department || ''}</div>
                <div class="text-xs text-muted">${sub.teacher?.qualification || ''}</div>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  } catch (e) {
    content.innerHTML = `<div class="error-msg">${e.message}</div>`;
  }
}

async function renderStudentAttendance() {
  const content = document.getElementById('content-area');
  content.innerHTML = renderLoading();
  try {
    const { attendance, stats } = await api.get('/attendance/my');
    const bySubject = {};
    attendance.forEach(a => {
      const sub = a.subject?.name || 'General';
      if (!bySubject[sub]) bySubject[sub] = { present: 0, absent: 0, late: 0, total: 0 };
      bySubject[sub][a.status]++;
      bySubject[sub].total++;
    });

    content.innerHTML = `
      <div class="page-header">
        <h2>Attendance</h2>
        <p>Your attendance record this term</p>
      </div>
      <div class="stats-grid">
        ${renderStatCard('Total Classes', stats.total, 'Sessions recorded', 'blue', iconAttendance())}
        ${renderStatCard('Present', stats.present, 'Classes attended', 'green', iconCheck())}
        ${renderStatCard('Absent', stats.absent, 'Classes missed', 'red', iconCheck())}
        ${renderStatCard('Attendance Rate', `${stats.percentage}%`, 'Overall this term', getPercentageColor(stats.percentage), iconAttendance())}
      </div>
      <div class="card">
        <div class="card-header"><span class="card-title">By Subject</span></div>
        ${Object.entries(bySubject).map(([sub, data]) => {
          const pct = data.total > 0 ? Math.round((data.present / data.total) * 100) : 0;
          return `<div style="margin-bottom:18px">
            <div class="flex justify-between items-center mb-2">
              <span class="font-bold text-sm">${sub}</span>
              <div class="flex gap-2 items-center">
                <span class="badge badge-green">${data.present} present</span>
                ${data.absent > 0 ? `<span class="badge badge-red">${data.absent} absent</span>` : ''}
                <span class="font-mono text-sm font-bold">${pct}%</span>
              </div>
            </div>
            <div class="progress-bar"><div class="progress-fill ${getPercentageColor(pct)}" style="width:${pct}%"></div></div>
          </div>`;
        }).join('') || renderEmpty('No attendance records yet')}
      </div>
      <div class="card">
        <div class="card-header"><span class="card-title">Recent Records</span></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Subject</th><th>Status</th></tr></thead>
            <tbody>
              ${attendance.slice(0, 20).map(a => `<tr>
                <td class="text-sm">${formatDate(a.date)}</td>
                <td class="text-sm">${a.subject?.name || '—'}</td>
                <td><span class="badge badge-${a.status === 'present' ? 'green' : a.status === 'absent' ? 'red' : 'gold'}">${a.status}</span></td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  } catch (e) {
    content.innerHTML = `<div class="error-msg">${e.message}</div>`;
  }
}
