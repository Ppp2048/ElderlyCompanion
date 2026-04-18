// ─── Auth Guard & Utilities ────────────────
function getToken() { return localStorage.getItem('token'); }
function getUser() {
  try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/';
}

function requireAuth() {
  if (!getToken()) { window.location.href = '/login'; return false; }
  return true;
}

function updateNavUser() {
  const el = document.getElementById('userName');
  const user = getUser();
  if (el && user) el.textContent = `Hi, ${user.name} 👋`;
}

// Auto-run on protected pages
if (window.location.pathname === '/companion' || window.location.pathname === '/dashboard') {
  if (!requireAuth()) { /* redirected */ }
  else { updateNavUser(); }
}

// Update nav on landing if logged in
if (window.location.pathname === '/') {
  const token = getToken();
  const navAuth = document.getElementById('navAuth');
  if (token && navAuth) {
    const user = getUser();
    navAuth.innerHTML = `
      <span style="color:var(--text-secondary);font-size:0.9rem;">Hi, ${user?.name || 'User'}</span>
      <a href="/companion" class="btn btn-primary btn-sm">Open Companion</a>
      <button class="btn btn-ghost btn-sm" onclick="logout()">Log Out</button>
    `;
  }
}
