/* ============================================================
   MindSpark — shared shell: theme, toasts, helpers, nav, footer
   ============================================================ */

/* Apply the saved theme immediately (before first paint). */
(function initTheme(){
  document.documentElement.setAttribute('data-theme', localStorage.getItem(MS.themeKey) || 'light');
})();

function toggleTheme(){
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  localStorage.setItem(MS.themeKey, next);
  document.documentElement.setAttribute('data-theme', next);
  toast(next === 'dark' ? 'Dark mode on 🌙' : 'Light mode on ☀️', 'ok');
}

/* ---- Session & data helpers ---- */
function user(){
  try { return JSON.parse(localStorage.getItem(MS.sessionKey)); } catch(e){ return null; }
}
function logout(){
  localStorage.removeItem(MS.sessionKey);
  toast('Logged out. See you soon!', 'ok');
  setTimeout(() => location.href = 'index.html', 500);
}
function toast(msg, type){
  const wrap = document.getElementById('toasts');
  if (!wrap) return;
  const t = document.createElement('div');
  t.className = 'toast' + (type === 'ok' ? ' ok' : type === 'err' ? ' err' : '');
  t.textContent = msg;
  wrap.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, 3000);
}
function fmtTime(sec){
  const m = Math.floor(sec / 60), s = sec % 60;
  return String(m).padStart(2,'0') + ':' + String(s).padStart(2,'0');
}
function esc(s){
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function quizById(id){ return getQuizzes().find(q => q.id === id) || null; }
function catById(id){ return getCats().find(c => c.id === id) || null; }
function requireLogin(){
  if (!user()){ toast('Please login to continue', 'err'); setTimeout(() => location.href = 'login.html', 700); return false; }
  return true;
}
function requireAdmin(){
  const u = user();
  if (!u || u.role !== 'admin'){ toast('Admin access only', 'err'); setTimeout(() => location.href = 'login.html', 700); return false; }
  return true;
}

/* ---- Brand logo (spark bolt in a pink gradient tile) ---- */
function logoSvg gid(){
}
function logoSvg(gid){
  return '<svg class="logo-mark" viewBox="0 0 40 40" role="img" aria-label="MindSpark logo">'
    + '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">'
    + '<stop offset="0" stop-color="#f472b6"/><stop offset="1" stop-color="#db2777"/></linearGradient></defs>'
    + '<rect width="40" height="40" rx="11" fill="url(#' + gid + ')"/>'
    + '<path d="M23 7 12 23h6.4l-2.4 10L27 17h-6.4L23 7z" fill="#fff"/>'
    + '<circle cx="30" cy="9" r="2" fill="#fff" opacity=".85"/></svg>';
}

/* ---- Navigation ---- */
function renderNav(){
  const mount = document.getElementById('nav');
  if (!mount) return;
  const u = user();
  const page = location.pathname.split('/').pop() || 'index.html';
  const links = [['index.html','Home'],['quizzes.html','Quizzes'],['leaderboard.html','Leaderboard']];
  if (u) links.push(['dashboard.html','Dashboard']);
  if (u && u.role === 'admin') links.push(['admin.html','Admin']);
  const a = l => '<a href="' + l[0] + '" class="' + (page === l[0] ? 'active' : '') + '">' + l[1] + '</a>';
  const auth = u
    ? '<div class="nav-user"><span class="avatar avatar-sm">' + esc((u.name[0] || 'U').toUpperCase()) + '</span>'
      + '<span class="nav-uname">' + esc(u.name.split(' ')[0]) + '</span>'
      + '<button class="btn btn-ghost btn-sm" id="logoutBtn">Logout</button></div>'
    : '<a href="login.html" class="btn btn-primary btn-sm">Login / Sign Up</a>';
  mount.innerHTML =
    '<header class="nav"><div class="container nav-inner">'
    + '<a class="brand" href="index.html" aria-label="MindSpark home">' + logoSvg('msLGnav') + '<span class="brand-name">Mind<em>Spark</em></span></a>'
    + '<nav class="nav-links" aria-label="Main navigation">' + links.map(a).join('') + '</nav>'
    + '<div class="nav-actions">'
    + '<button class="icon-btn" id="themeBtn" aria-label="Toggle dark or light mode">'
    + '<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>'
    + '<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
    + '</button>' + auth
    + '<button class="icon-btn hamburger" id="menuBtn" aria-label="Open menu" aria-expanded="false">'
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>'
    + '</button></div></div>'
    + '<div class="mobile-menu" id="mobileMenu">' + links.map(a).join('')
    + (u ? '<button class="btn btn-ghost btn-block" id="mLogout">Logout</button>'
         : '<a href="login.html" class="btn btn-primary btn-block">Login / Sign Up</a>')
    + '</div></header>';

  document.getElementById('themeBtn').addEventListener('click', toggleTheme);
  const menuBtn = document.getElementById('menuBtn'), menu = document.getElementById('mobileMenu');
  menuBtn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  menu.querySelectorAll('a').forEach(x => x.addEventListener('click', () => menu.classList.remove('open')));
  const lb = document.getElementById('logoutBtn'), ml = document.getElementById('mLogout');
  if (lb) lb.addEventListener('click', logout);
  if (ml) ml.addEventListener('click', logout);
}

/* ---- Footer ---- */
function renderFooter(){
  const mount = document.getElementById('footer');
  if (!mount) return;
  const soc = (label, path) =>
    '<a href="#" aria-label="' + label + '" onclick="toast(\'Demo link — connect your real profile here\',\'ok\');return false;">'
    + '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + path + '"/></svg></a>';
  mount.innerHTML =
    '<footer class="footer"><div class="container">'
    + '<div class="footer-grid">'
    + '<div><a class="brand" href="index.html">' + logoSvg('msLGfoot') + '<span class="brand-name">Mind<em>Spark</em></span></a>'
    + '<p>Spark your mind with fun, timed quizzes across 8 categories. Learn, compete and climb the leaderboard.</p>'
    + '<div class="socials">'
    + soc('Facebook','M13.5 9H16l.5-3h-3V4.5c0-.9.3-1.5 1.6-1.5H16.6V.2C16.3.2 15.3 0 14.1 0 11.6 0 10 1.5 10 4.2V6H7v3h3v9h3.5V9z')
    + soc('X (Twitter)','M18.9 2H22l-6.8 7.8L23 22h-6.3l-4.9-6.4L6.2 22H3l7.3-8.3L1.5 2h6.4l4.4 5.9L18.9 2zm-1.1 18h1.7L7.1 3.9H5.3L17.8 20z')
    + soc('Instagram','M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9-.1-1.3-.1-1.6-.1-4.8s0-3.6.1-4.8C2.4 4 4 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 3.6a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-10.5a1.4 1.4 0 1 0 0-2.9 1.4 1.4 0 0 0 0 2.9z')
    + soc('YouTube','M23 7.2s-.2-1.6-.9-2.3c-.9-.9-1.9-.9-2.4-1C16.6 3.6 12 3.6 12 3.6s-4.6 0-7.7.3c-.5.1-1.5.1-2.4 1-.7.7-.9 2.3-.9 2.3S.8 9.1.8 11v1.8c0 1.9.2 3.8.2 3.8s.2 1.6.9 2.3c.9.9 2 .9 2.5 1 1.9.2 7.6.3 7.6.3s4.6 0 7.7-.3c.5-.1 1.5-.1 2.4-1 .7-.7.9-2.3.9-2.3s.2-1.9.2-3.8V11c0-1.9-.2-3.8-.2-3.8zM9.8 15.1V8.5l6.2 3.3-6.2 3.3z')
    + soc('LinkedIn','M4.98 3.5C4.98 4.9 3.9 6 2.5 6S0 4.9 0 3.5 1.1 1 2.5 1s2.48 1.1 2.48 2.5zM.2 8h4.6v14H.2V8zm7.4 0h4.4v1.9h.1c.6-1.1 2.1-2.3 4.3-2.3 4.6 0 5.5 3 5.5 7V22h-4.6v-6.5c0-1.6 0-3.6-2.2-3.6s-2.6 1.7-2.6 3.5V22H7.6V8z')
    + '</div></div>'
    + '<div><h4>Explore</h4><a href="index.html">Home</a><a href="quizzes.html">All Quizzes</a><a href="leaderboard.html">Leaderboard</a><a href="dashboard.html">My Dashboard</a></div>'
    + '<div><h4>Account</h4><a href="login.html">Login</a><a href="login.html">Create Account</a><a href="admin.html">Admin Panel</a></div>'
    + '<div><h4>Categories</h4><a href="quizzes.html?cat=computer">Computer Science</a><a href="quizzes.html?cat=math">Mathematics</a><a href="quizzes.html?cat=programming">Programming</a><a href="quizzes.html?cat=islamic">Islamic Studies</a></div>'
    + '</div>'
    + '<div class="footer-bottom">© ' + new Date().getFullYear() + ' MindSpark — demo project. All data is stored in your browser (localStorage).</div>'
    + '</div></footer>';
}

document.addEventListener('DOMContentLoaded', () => { renderNav(); renderFooter(); });