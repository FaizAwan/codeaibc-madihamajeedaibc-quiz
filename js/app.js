/* ============================================================
   MindSpark - shared app shell: theme, nav, footer, helpers
   ============================================================ */

/* ---------- Theme (dark / light) ---------- */
const THEME_KEY = "ms_theme";

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
}

function toggleTheme() {
  const cur = document.documentElement.getAttribute("data-theme");
  const next = cur === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem(THEME_KEY, next);
  const btn = document.getElementById("themeBtn");
  if (btn) btn.innerHTML = next === "dark" ? ICON_SUN : ICON_MOON;
  toast(next === "dark" ? "Dark mode on" : "Light mode on", "ok");
}

const ICON_SUN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const ICON_MOON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

/* ---------- Session helpers ---------- */
function user() {
  try { return JSON.parse(localStorage.getItem("ms_user") || "null"); }
  catch (e) { return null; }
}

function logout() {
  localStorage.removeItem("ms_user");
  toast("Logged out. See you soon!", "ok");
  setTimeout(() => { location.href = "index.html"; }, 600);
}

/* ---------- Toast notifications ---------- */
function toast(msg, type) {
  let root = document.getElementById("toasts");
  if (!root) {
    root = document.createElement("div");
    root.id = "toasts";
    document.body.appendChild(root);
  }
  const t = document.createElement("div");
  t.className = "toast-item " + (type === "err" ? "toast-err" : "toast-ok");
  t.textContent = msg;
  root.appendChild(t);
  requestAnimationFrame(() => t.classList.add("show"));
  setTimeout(() => {
    t.classList.remove("show");
    t.classList.add("out");
    setTimeout(() => t.remove(), 350);
  }, 2600);
}

/* ---------- Small utilities ---------- */
function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m + ":" + String(s).padStart(2, "0");
}

/* Escape user data before inserting into HTML (XSS-safe) */
function esc(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function quizById(id) {
  return getQuizzes().find((q) => q.id === id) || null;
}

function catById(id) {
  return getCats().find((c) => c.id === id) || null;
}

/* ---------- Route guards ---------- */
function requireLogin() {
  if (!user()) {
    toast("Please log in first", "err");
    setTimeout(() => { location.href = "login.html"; }, 800);
    return false;
  }
  return true;
}

function requireAdmin() {
  const u = user();
  if (!u || u.role !== "admin") {
    toast("Admin access only", "err");
    setTimeout(() => { location.href = "login.html"; }, 800);
    return false;
  }
  return true;
}

/* ---------- MindSpark logo (spark bolt mark + wordmark) ---------- */
function logoSvg(withText) {
  const mark =
    '<span class="logo-mark" aria-hidden="true">' +
    '<svg width="34" height="34" viewBox="0 0 40 40" fill="none">' +
    '<rect x="1.5" y="1.5" width="37" height="37" rx="11" fill="url(#msGrad)"/>' +
    '<path d="M22.5 7 12 22h6.5L17 33l11-15.5h-6.8L22.5 7z" fill="#fff"/>' +
    '<defs><linearGradient id="msGrad" x1="0" y1="0" x2="40" y2="40">' +
    '<stop stop-color="#f472b6"/><stop offset="1" stop-color="#db2777"/>' +
    "</linearGradient></defs></svg></span>";
  if (!withText) return mark;
  return (
    '<a class="brand" href="index.html" aria-label="MindSpark home">' +
    mark +
    '<span class="brand-name">Mind<span>Spark</span></span></a>'
  );
}

/* ---------- Navigation ---------- */
const NAV_LINKS = [
  { href: "index.html", label: "Home" },
  { href: "quizzes.html", label: "Quizzes" },
  { href: "leaderboard.html", label: "Leaderboard" },
  { href: "dashboard.html", label: "Dashboard" }
];

/* Build one nav link, marking the current page as active */
function a(link) {
  const page = location.pathname.split("/").pop() || "index.html";
  const active = page === link.href ? ' class="active" aria-current="page"' : "";
  return '<a href="' + link.href + '"' + active + ">" + link.label + "</a>";
}

function renderNav() {
  const nav = document.getElementById("nav");
  if (!nav) return;
  const u = user();
  const dark = document.documentElement.getAttribute("data-theme") === "dark";

  let links = NAV_LINKS.map(a).join("");
  if (u && u.role === "admin") links += '<a href="admin.html">Admin</a>';

  let actions;
  if (u) {
    actions =
      '<div class="nav-user">' +
      '<span class="avatar avatar-sm" aria-hidden="true">' + esc(u.name.charAt(0).toUpperCase()) + "</span>" +
      '<span class="nav-uname">' + esc(u.name) + "</span>" +
      '<button id="logoutBtn" class="btn btn-ghost btn-sm" type="button">Logout</button>' +
      "</div>";
  } else {
    actions = '<a class="btn btn-primary btn-sm" href="login.html">Login / Sign up</a>';
  }

  nav.innerHTML =
    '<div class="container nav-inner">' +
    logoSvg(true) +
    '<nav class="nav-links" aria-label="Main navigation">' + links + "</nav>" +
    '<div class="nav-actions">' +
    '<button id="themeBtn" class="icon-btn" type="button" aria-label="Toggle dark mode">' +
    (dark ? ICON_SUN : ICON_MOON) + "</button>" +
    actions +
    '<button id="menuBtn" class="icon-btn hamburger" type="button" aria-label="Open menu" aria-expanded="false">' +
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>' +
    "</button>" +
    "</div></div>" +
    '<div id="mobileMenu" class="mobile-menu">' +
    NAV_LINKS.map(a).join("") +
    (u && u.role === "admin" ? '<a href="admin.html">Admin</a>' : "") +
    (u
      ? '<button id="mLogout" class="btn btn-ghost btn-block" type="button">Logout</button>'
      : '<a class="btn btn-primary btn-block" href="login.html">Login / Sign up</a>') +
    "</div>";

  /* wire events */
  document.getElementById("themeBtn").addEventListener("click", toggleTheme);
  const menuBtn = document.getElementById("menuBtn");
  const menu = document.getElementById("mobileMenu");
  menuBtn.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  menu.querySelectorAll("a").forEach((el) =>
    el.addEventListener("click", () => menu.classList.remove("open"))
  );
  const lb = document.getElementById("logoutBtn");
  if (lb) lb.addEventListener("click", logout);
  const ml = document.getElementById("mLogout");
  if (ml) ml.addEventListener("click", logout);
}

/* ---------- Footer ---------- */
const SOCIALS = [
  { name: "Facebook", d: "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" },
  { name: "Twitter", d: "M23 3a10.9 10.9 0 0 1-3.14 1.53A4.48 4.48 0 0 0 12 8v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" },
  { name: "Instagram", d: "M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01M2 8a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" },
  { name: "YouTube", d: "M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33 2.78 2.78 0 0 0 1.94 2C5.12 19.5 12 19.5 12 19.5s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.29 29 29 0 0 0-.46-5.33z" }
];

function soc(s) {
  return (
    '<a href="#" class="social" aria-label="' + s.name + '" data-social="' + s.name + '">' +
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + s.d + '"/></svg></a>'
  );
}

function renderFooter() {
  const footer = document.getElementById("footer");
  if (!footer) return;
  footer.innerHTML =
    '<div class="container footer-grid">' +
    "<div>" +
    logoSvg(true) +
    '<p class="footer-tag">Spark your mind with fun, fast quizzes across eight subjects. Learn, compete and climb the leaderboard.</p>' +
    '<div class="socials">' + SOCIALS.map(soc).join("") + "</div>" +
    "</div>" +
    "<div><h4>Explore</h4>" +
    '<a href="quizzes.html">All Quizzes</a>' +
    '<a href="leaderboard.html">Leaderboard</a>' +
    '<a href="dashboard.html">My Dashboard</a>' +
    "</div>" +
    "<div><h4>Categories</h4>" +
    getCats().slice(0, 5).map((c) => '<a href="quizzes.html?cat=' + encodeURIComponent(c.id) + '">' + esc(c.name) + "</a>").join("") +
    "</div>" +
    "<div><h4>Account</h4>" +
    '<a href="login.html">Login</a>' +
    '<a href="login.html">Create account</a>' +
    '<a href="admin.html">Admin panel</a>' +
    "</div>" +
    "</div>" +
    '<div class="container footer-bottom">&copy; ' + new Date().getFullYear() +
    " MindSpark. Built for curious minds. All demo data is stored in your browser.</div>";

  /* social icons show a friendly note instead of dead links */
  footer.querySelectorAll(".social").forEach((el) =>
    el.addEventListener("click", (e) => {
      e.preventDefault();
      toast(el.dataset.social + " page coming soon", "ok");
    })
  );
}

/* ---------- Boot ---------- */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderNav();
  renderFooter();
});