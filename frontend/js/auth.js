let currentUser = null;
let currentProfile = null;

async function initAuth() {
  const token = localStorage.getItem('token');
  if (token) {
    try {
      const { user, profile } = await api.get('/auth/me');
      currentUser = user;
      currentProfile = profile;
      showApp();
    } catch (e) {
      localStorage.removeItem('token');
      showLogin();
    }
  } else {
    showLogin();
  }
}

function showLogin() {
  document.getElementById('login-page').classList.add('active');
  document.getElementById('app-page').classList.remove('active');
}

function showApp() {
  document.getElementById('login-page').classList.remove('active');
  document.getElementById('app-page').classList.add('active');
  setupSidebar();
  navigateTo(getDefaultPage());
}

function getDefaultPage() {
  if (!currentUser) return 'login';
  return { student: 'student-dashboard', teacher: 'teacher-dashboard', admin: 'admin-dashboard' }[currentUser.role];
}

// Login form
document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const errEl = document.getElementById('login-error');
  const btn = e.target.querySelector('button[type=submit]');

  try {
    btn.disabled = true;
    btn.querySelector('span').textContent = 'Signing in...';
    errEl.classList.add('hidden');

    const { token, user, profile } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', token);
    currentUser = user;
    currentProfile = profile;
    showApp();
  } catch (err) {
    errEl.textContent = err.message;
    errEl.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btn.querySelector('span').textContent = 'Sign In';
  }
});

// Quick-fill demo creds
document.querySelectorAll('.cred-item').forEach(el => {
  el.addEventListener('click', () => {
    document.getElementById('login-email').value = el.dataset.email;
    document.getElementById('login-password').value = el.dataset.pass;
  });
});

// Logout
document.getElementById('logout-btn').addEventListener('click', () => {
  localStorage.removeItem('token');
  currentUser = null;
  currentProfile = null;
  showLogin();
});

// Mobile sidebar toggle
document.getElementById('mobile-nav-btn').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});
