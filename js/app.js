/* ============================================================
   MindSpark — shared app code: theme, session, helpers, nav, footer
   ============================================================ */
"use strict";

/* ---------- Theme (light pink/white + dark) ---------- */
function initTheme() {
  var t = localStorage.getItem("ms_theme") || "light";
  document.documentElement.setAttribute("data-theme", t);
}

function toggleTheme() {
  var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  var next = cur === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("ms_theme", next);
  var btn = document.getElementById("themeBtn");
  if (btn) btn.textContent = next === "dark" ? "☀️" : "🌙";
  toast(next === "dark" ? "Dark mode on" : "Light mode on", "ok");
}

/* ---------- Session helpers ---------- */
function user() {
  try {
    return JSON.parse(localStorage.getItem("ms_user") || "null");
  } catch (e) {
    return null;
  }
}

function logout() {
  localStorage.removeItem("ms_user");
  toast("Logged out. See you soon!", "ok");
  setTimeout(function () { window.location.href = "index.html"; }, 600);
}

/* ---------- Toast notifications ---------- */
function toast(msg, type) {
  var wrap = document.getElementById("toasts");
  if (!wrap) return;
  var el = document.createElement("div");
  el.className = "toast " + (type === "err" ? "toast-err" : "toast-ok");
  el.textContent = msg;
  wrap.appendChild(el);
  requestAnimationFrame(function () { el.classList.add("show"); });
  setTimeout(function () {
    el.classList.remove("show");
    el.classList.add("out");
    setTimeout(function () { el.remove(); }, 350);
  }, 2600);
}

/* ---------- Small utilities ---------- */
function fmtTime(sec) {
  var m = Math.floor(sec / 60);
  var s = sec % 60;
  return m + ":" + (s < 10 ? "0" : "") + s;
}

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function quizById(id) {
  return getQuizzes().find(function (q) { return q.id === id; }) || null;
}

function catById(id) {
  return getCats().find(function (c) { return c.id === id; }) || null;
}

/* ---------- Route guards ---------- */
function requireLogin() {
  if (!user()) {
    toast("Please log in first", "err");
    setTimeout(function () { window.location.href = "login.html"; }, 800);
    return false;
  }
  return true;
}

function requireAdmin() {
  var u = user();
  if (!u || u.role !== "admin") {
    toast("Admins only", "err");
    setTimeout(function () { window.location.href = "index.html"; }, 800);
    return false;
  }
  return true;
}

/* ---------- MindSpark logo (spark bolt + wordmark) ---------- */
function logoSvg() {
  return '' +
  '<a class="brand" href="index.html" aria-label="MindSpark home">' +
    '<span class="logo-mark" aria-hidden="true">' +
      '<svg viewBox="0 0 32 32" width="30" height="30" fill="none">' +
        '<defs>' +
          '<linearGradient id="msGrad" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#f472b6"/>' +
            '<stop offset="1" stop-color="#db2777"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<rect x="1.5" y="1.5" width="29" height="29" rx="9" fill="url(#msGrad)"/>' +
        '<path d="M17.5 5.5 10 18h5l-1.5 8.5L21 13.5h-5l1.5-8z" fill="#fff"/>' +
      '</svg>' +
    '</span>' +
    '<span class="brand-name">Mind<span class="brand-accent">Spark</span></span>' +
  '</a>';
}

/* ---------- Nav link builder ---------- */
function a(href, label, active) {
  return '<a href="' + href + '" class="' + (active ? "active" : "") + '">' + label + "</a>";
}

/* ---------- Navbar ---------- */
function renderNav() {
  var nav = document.getElementById("nav");
  if (!nav) return;
  var page = location.pathname.split("/").pop() || "index.html";
  var u = user();

  var links = [
    a("index.html", "Home", page === "index.html"),
    a("quizzes.html", "Quizzes", page === "quizzes.html"),
    a("leaderboard.html", "Leaderboard", page === "leaderboard.html")
  ];
  if (u) links.push(a("dashboard.html", "Dashboard", page === "dashboard.html"));
  if (u && u.role === "admin") links.push(a("admin.html", "Admin", page === "admin.html"));

  var actions = '<button id="themeBtn" class="icon-btn" aria-label="Toggle theme">' +
    (document.documentElement.getAttribute("data-theme") === "dark" ? "☀️" : "🌙") + "</button>";

  if (u) {
    actions += '<span class="nav-user">' +
      '<span class="avatar" aria-hidden="true">' + esc((u.name || "U").charAt(0).toUpperCase()) + "</span>" +
      '<span class="nav-uname">' + esc(u.name) + "</span></span>" +
      '<button id="logoutBtn" class="btn btn-ghost btn-sm">Logout</button>';
  } else {
    actions += '<a href="login.html" class="btn btn-primary btn-sm">Login / Sign up</a>';
  }

  nav.innerHTML =
    '<div class="container nav-inner">' +
      logoSvg() +
      '<nav class="nav-links" aria-label="Main">' + links.join("") + "</nav>" +
      '<div class="nav-actions">' + actions + "</div>" +
      '<button id="menuBtn" class="hamburger" aria-label="Open menu" aria-expanded="false">' +
        '<span></span><span></span><span></span>' +
      "</button>" +
    "</div>" +
    '<div id="mobileMenu" class="mobile-menu">' + links.join("") +
      (u
        ? '<button id="mLogout" class="btn btn-ghost btn-block">Logout</button>'
        : '<a href="login.html" class="btn btn-primary btn-block">Login / Sign up</a>') +
    "</div>";

  var themeBtn = document.getElementById("themeBtn");
  if (themeBtn) themeBtn.addEventListener("click", toggleTheme);

  var lb = document.getElementById("logoutBtn");
  if (lb) lb.addEventListener("click", logout);
  var ml = document.getElementById("mLogout");
  if (ml) ml.addEventListener("click", logout);

  var mb = document.getElementById("menuBtn");
  var mm = document.getElementById("mobileMenu");
  if (mb && mm) {
    mb.addEventListener("click", function () {
      var open = mm.classList.toggle("open");
      mb.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
}

/* ---------- Footer ---------- */
function soc(href, label, path) {
  return '<a href="' + href + '" aria-label="' + label + '" rel="noopener">' +
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">' + path + "</svg></a>";
}

function renderFooter() {
  var f = document.getElementById("footer");
  if (!f) return;
  var cats = getCats().slice(0, 4);
  f.innerHTML =
    '<div class="container footer-grid">' +
      "<div>" +
        logoSvg() +
        '<p class="small">Bite-sized quizzes that spark your curiosity. Learn, play and climb the leaderboard.</p>' +
        '<div class="socials">' +
          soc("#", "MindSpark on X", '<path d="M18.9 2H22l-6.8 7.8L23 22h-6.3l-4.9-6.4L6.2 22H3l7.3-8.3L1.5 2h6.4l4.4 5.9L18.9 2z"/>') +
          soc("#", "MindSpark on GitHub", '<path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5A3.9 3.9 0 0 1 6.7 8.7a3.6 3.6 0 0 1 .1-2.7s.8-.2 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.2 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.8c0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/>') +
          soc("#", "MindSpark on Instagram", '<path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.9.2 2.3.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1.1.4 2.3.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.2 1.9-.4 2.3-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1.1.4-2.3.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.9-.2-2.3-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1.1-.4-2.3C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.2-1.9.4-2.3.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1.1-.4 2.3-.4C8.4 2.2 8.8 2.2 12 2.2zm0 4.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4zm0 8.6a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8zm5.4-8.8a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0z"/>') +
        "</div>" +
      "</div>" +
      "<div><h4>Categories</h4><ul>" +
        cats.map(function (c) {
          return '<li><a href="quizzes.html?cat=' + encodeURIComponent(c.id) + '">' + esc(c.name) + "</a></li>";
        }).join("") +
      "</ul></div>" +
      "<div><h4>Explore</h4><ul>" +
        '<li><a href="quizzes.html">All quizzes</a></li>' +
        '<li><a href="leaderboard.html">Leaderboard</a></li>' +
        '<li><a href="login.html">Login / Sign up</a></li>' +
      "</ul></div>" +
      "<div><h4>Newsletter</h4>" +
        '<p class="small">New quizzes every week — get them in your inbox.</p>' +
        '<form id="newsForm" class="news-form" novalidate>' +
          '<label class="sr-only" for="newsEmail">Email address</label>' +
          '<input id="newsEmail" type="email" placeholder="you@example.com" required />' +
          '<button class="btn btn-primary btn-sm" type="submit">Join</button>' +
        "</form>" +
      "</div>" +
    "</div>" +
    '<div class="container footer-bottom"><span>© ' + new Date().getFullYear() +
      " MindSpark. All rights reserved.</span><span>Made with 💗 for curious minds.</span></div>";

  var nf = document.getElementById("newsForm");
  if (nf) {
    nf.addEventListener("submit", function (e) {
      e.preventDefault();
      var em = document.getElementById("newsEmail");
      if (!em.value || em.value.indexOf("@") < 1) {
        toast("Please enter a valid email", "err");
        return;
      }
      toast("Subscribed! Welcome to MindSpark ✨", "ok");
      nf.reset();
    });
  }
}

/* ---------- Boot ---------- */
document.addEventListener("DOMContentLoaded", function () {
  initTheme();
  renderNav();
  renderFooter();
});