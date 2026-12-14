/* ===== Shared shell: nav, footer, theme, toasts, auth helpers ===== */
const App = {
  user(){ const id = DB.get(K.session,null); return DB.get(K.users,[]).find(u=>u.id===id) || null; },
  logout(){ localStorage.removeItem(K.session); location.href = 'index.html'; },
  toast(msg, type='info'){
    const icons = {info:'fa-circle-info', success:'fa-circle-check', error:'fa-circle-exclamation'};
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.innerHTML = `<i class="fa-solid ${icons[type]||icons.info}"></i><span></span>`;
    el.querySelector('span').textContent = msg; // textContent prevents XSS
    document.getElementById('toasts').appendChild(el);
    setTimeout(()=>{ el.style.opacity='0'; el.style.transition='opacity .3s'; setTimeout(()=>el.remove(),300); }, 3200);
  },
  fmtTime(s){ const m = Math.floor(s/60), r = s%60; return `${m}:${String(r).padStart(2,'0')}`; },
  esc(str){ const d = document.createElement('div'); d.textContent = str; return d.innerHTML; },
  quizById(id){ return DB.get(K.quizzes,[]).find(q=>q.id===id) || null; },
  catById(id){ return DB.get(K.cats,[]).find(c=>c.id===id) || null; },
  requireLogin(){ if(!this.user()){ this.toast('Please login to continue','error'); setTimeout(()=>location.href='login.html',900); return false; } return true; },
  requireAdmin(){ const u = this.user(); if(!u || u.role!=='admin'){ this.toast('Admin access only','error'); setTimeout(()=>location.href='login.html',900); return false; } return true; }
};

function initTheme(){
  const saved = DB.get(K.theme,'light');
  document.documentElement.setAttribute('data-theme', saved);
}
function toggleTheme(){
  const cur = document.documentElement.getAttribute('data-theme')==='dark' ? 'light':'dark';
  document.documentElement.setAttribute('data-theme', cur);
  DB.set(K.theme, cur);
}

function renderNav(){
  const user = App.user();
  const page = (location.pathname.split('/').pop() || 'index.html');
  const links = [
    ['index.html','Home'],['quizzes.html','Quizzes'],['leaderboard.html','Leaderboard'],
    ['dashboard.html','Dashboard'],['admin.html','Admin']
  ];
  const desk = links.map(([h,l])=>`<a href="${h}" class="${page===h?'active':''}">${l}</a>`).join('');
  const authBtn = user
    ? `<button class="btn btn-ghost btn-sm" id="logoutBtn"><i class="fa-solid fa-right-from-bracket"></i> ${App.esc(user.name.split(' ')[0])}</button>`
    : `<a href="login.html" class="btn btn-primary btn-sm">Login</a>`;
  document.getElementById('nav').innerHTML = `
    <nav class="nav"><div class="container nav-inner">
      <a class="brand" href="index.html"><span class="logo-mark"><i class="fa-solid fa-graduation-cap"></i></span> QuizMaster</a>
      <div class="nav-links">${desk}
        <button class="icon-btn" id="themeBtn" aria-label="Toggle dark mode"><i class="fa-solid fa-moon"></i></button>
        ${authBtn}
        <button class="icon-btn hamburger" id="menuBtn" aria-label="Open menu"><i class="fa-solid fa-bars"></i></button>
      </div>
    </div>
    <div class="mobile-menu" id="mobileMenu">
      ${links.map(([h,l])=>`<a href="${h}" class="${page===h?'active':''}">${l}</a>`).join('')}
      ${user ? '<a href="#" id="mLogout">Logout</a>' : '<a href="login.html">Login / Register</a>'}
    </div></nav>`;
  document.getElementById('themeBtn').addEventListener('click', toggleTheme);
  document.getElementById('menuBtn').addEventListener('click', ()=> document.getElementById('mobileMenu').classList.toggle('open'));
  const lb = document.getElementById('logoutBtn'); if(lb) lb.addEventListener('click', ()=>{ App.logout(); App.toast('Logged out successfully','success'); });
  const ml = document.getElementById('mLogout'); if(ml) ml.addEventListener('click', (e)=>{ e.preventDefault(); App.logout(); });
}

function renderFooter(){
  document.getElementById('footer').innerHTML = `
  <footer><div class="container">
    <div class="footer-grid">
      <div>
        <a class="brand" href="index.html"><span class="logo-mark"><i class="fa-solid fa-graduation-cap"></i></span> QuizMaster</a>
        <p style="margin-top:.7rem">A modern online examination platform to practise, compete and grow your knowledge.</p>
        <div class="socials">
          <a href="index.html" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
          <a href="index.html" aria-label="Twitter"><i class="fa-brands fa-x-twitter"></i></a>
          <a href="index.html" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
          <a href="index.html" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a>
        </div>
      </div>
      <div><h4>Explore</h4><a href="quizzes.html">All Quizzes</a><a href="leaderboard.html">Leaderboard</a><a href="dashboard.html">Dashboard</a></div>
      <div><h4>Account</h4><a href="login.html">Login</a><a href="login.html">Register</a><a href="admin.html">Admin Panel</a></div>
      <div><h4>Support</h4><a href="index.html">About</a><a href="index.html">Contact</a><a href="index.html">Privacy Policy</a></div>
    </div>
    <div class="footer-bottom">© ${new Date().getFullYear()} QuizMaster. All rights reserved. Demo data stored in your browser.</div>
  </div></footer>`;
}

initTheme();
renderNav();
renderFooter();