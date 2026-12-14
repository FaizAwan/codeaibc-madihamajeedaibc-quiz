/* ============================================================
   MindSpark — homepage: stats, categories, popular quizzes
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  const cats = getCats(), quizzes = getQuizzes(), users = getUsers();
  const totalQuestions = quizzes.reduce((n, x) => n + x.questions.length, 0);

  /* Hero quick stats */
  const hero = document.getElementById('heroStats');
  hero.innerHTML =
    '<div class="hs"><b>' + quizzes.length + '</b><span>Quizzes</span></div>' +
    '<div class="hs"><b>' + totalQuestions + '</b><span>Questions</span></div>' +
    '<div class="hs"><b>' + cats.length + '</b><span>Categories</span></div>';

  /* Animated stats band (live demo data from this browser) */
  const band = document.getElementById('statsBand');
  const stats = [
    ['Quizzes', quizzes.length],
    ['Questions', totalQuestions],
    ['Students', users.length],
    ['Categories', cats.length]
  ];
  band.innerHTML = stats.map(s =>
    '<div class="stat-box"><b data-count="' + s[1] + '">0</b><span>' + s[0] + '</span></div>'
  ).join('') + '<p class="small" style="grid-column:1/-1;text-align:center">Live counts from this browser\'s demo data.</p>';

  const ease = p => 1 - Math.pow(1 - p, 3);
  band.querySelectorAll('[data-count]').forEach(el => {
    const to = +el.dataset.count, dur = 900, t0 = performance.now();
    (function step(t){
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(to * ease(p));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  });

  /* Category cards */
  document.getElementById('catGrid').innerHTML = cats.map(c => {
    const count = quizzes.filter(x => x.catId === c.id).length;
    return '<a class="cat-card card reveal" href="quizzes.html?cat=' + encodeURIComponent(c.id) + '">' +
      '<div class="cat-icon" aria-hidden="true">' + esc(c.icon) + '</div>' +
      '<h3>' + esc(c.name) + '</h3><p>' + esc(c.desc) + '</p>' +
      '<div class="cat-meta"><span>' + count + ' quiz' + (count === 1 ? '' : 'zes') + '</span><span style="color:var(--pink-2);font-weight:600">Play →</span></div></a>';
  }).join('');

  /* Popular quizzes */
  const pop = quizzes.filter(x => x.popular).slice(0, 6);
  document.getElementById('popGrid').innerHTML = pop.map(x => {
    const c = catById(x.catId);
    return '<div class="quiz-card card reveal">' +
      '<span class="cat-tag">' + esc(c ? c.name : 'General') + '</span>' +
      '<h3>' + esc(x.title) + '</h3><p>' + esc(x.desc) + '</p>' +
      '<div class="quiz-meta"><span>' + x.questions.length + ' questions</span><span>' + x.duration + ' min</span></div>' +
      '<a class="btn btn-primary btn-sm" href="quiz.html?id=' + encodeURIComponent(x.id) + '">Start Quiz</a></div>';
  }).join('');

  /* Scroll reveal */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
});