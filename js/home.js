/* ===== Homepage rendering ===== */
(function(){
  const cats = DB.get(K.cats,[]), quizzes = DB.get(K.quizzes,[]), results = DB.get(K.results,[]);
  // Hero + band stats
  const totalQ = quizzes.reduce((n,q)=>n+q.questions.length,0);
  const students = new Set(results.map(r=>r.userId)).size;
  const stats = [['Total Quizzes', quizzes.length, 'fa-layer-group'], ['Questions', totalQ, 'fa-circle-question'], ['Students', students + 120, 'fa-users'], ['Categories', cats.length, 'fa-folder-open']];
  document.getElementById('heroStats').innerHTML = stats.slice(0,3).map(([l,v])=>`<div><strong data-n="${v}">0</strong><span>${l}</span></div>`).join('');
  document.getElementById('statsBand').innerHTML = stats.map(([l,v,ic])=>`
    <div class="stat-box reveal"><i class="fa-solid ${ic}"></i><strong>${v}</strong><span>${l}</span></div>`).join('');
  // Animated counters
  document.querySelectorAll('[data-n]').forEach(el=>{
    const target = +el.dataset.n; let cur = 0;
    const step = Math.max(1, Math.round(target/40));
    const t = setInterval(()=>{ cur += step; if(cur>=target){ cur = target; clearInterval(t);} el.textContent = cur + (target>=100?'+':''); }, 30);
  });
  // Category cards
  document.getElementById('catGrid').innerHTML = cats.map(c=>{
    const count = quizzes.filter(q=>q.cat===c.id).length;
    return `<a href="quizzes.html?cat=${c.id}" class="cat-card reveal">
      <div class="cat-icon"><i class="${c.icon}"></i></div>
      <h3>${App.esc(c.name)}</h3><p>${App.esc(c.desc)}</p>
      <span class="cat-meta">${count} quiz${count!==1?'zes':''} →</span></a>`;
  }).join('');
  // Popular quizzes (most attempted, fallback to first 6)
  const attempts = {};
  results.forEach(r=> attempts[r.quizId] = (attempts[r.quizId]||0)+1);
  const popular = [...quizzes].sort((a,b)=>(attempts[b.id]||0)-(attempts[a.id]||0)).slice(0,6);
  document.getElementById('popGrid').innerHTML = popular.map(q=>{
    const c = App.catById(q.cat);
    return `<a href="quiz.html?id=${q.id}" class="quiz-card reveal">
      <span class="cat-tag">${c?App.esc(c.name):''}</span>
      <h3>${App.esc(q.title)}</h3><p>${App.esc(q.desc)}</p>
      <div class="quiz-meta"><span><i class="fa-solid fa-circle-question"></i>${q.questions.length} Qs</span>
      <span><i class="fa-solid fa-stopwatch"></i>${q.duration} min</span>
      <span><i class="fa-solid fa-user-group"></i>${attempts[q.id]||0} attempts</span></div></a>`;
  }).join('');
})();