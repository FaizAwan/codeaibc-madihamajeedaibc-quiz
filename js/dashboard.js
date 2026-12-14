/* ===== Student dashboard ===== */
(function(){
  if(!App.requireLogin()) return;
  const user = App.user();
  const results = DB.get(K.results,[]).filter(r=>r.userId===user.id).sort((a,b)=>b.date-a.date);

  document.getElementById('profileCard').innerHTML = `
    <div class="profile-card">
      <div class="avatar">${App.esc(user.name[0].toUpperCase())}</div>
      <div><h2>${App.esc(user.name)}</h2><p>${App.esc(user.email)} · ${user.role==='admin'?'Administrator':'Student'}</p></div>
      <div class="spacer"><a href="quizzes.html" class="btn btn-sm" style="background:#fff;color:var(--primary)">Take a Quiz</a>
      <button class="btn btn-ghost btn-sm" id="logoutBtn2"><i class="fa-solid fa-right-from-bracket"></i> Logout</button></div>
    </div>`;

  const attempted = results.length;
  const avg = attempted ? Math.round(results.reduce((a,r)=>a+r.percent,0)/attempted) : 0;
  const best = attempted ? Math.max(...results.map(r=>r.percent)) : 0;
  const kpis = [
    ['fa-clipboard-list', attempted, 'Quizzes Attempted'],
    ['fa-chart-line', avg+'%', 'Average Score'],
    ['fa-trophy', best+'%', 'Best Score']
  ];
  document.getElementById('kpiRow').innerHTML = kpis.map(([ic,v,l])=>`
    <div class="card kpi"><i class="fa-solid ${ic}"></i><div><strong>${v}</strong><span>${l}</span></div></div>`).join('');

  // History table
  const hist = document.getElementById('historyBody');
  if(attempted===0){ document.getElementById('histEmpty').classList.remove('hidden'); }
  else hist.innerHTML = results.slice(0,8).map(r=>{
    const q = App.quizById(r.quizId);
    return `<tr><td>${q?App.esc(q.title):'Quiz'}</td><td>${r.score}/${r.total}</td>
      <td><strong>${r.percent}%</strong></td>
      <td><span class="status ${r.pass?'pass':'fail'}" style="font-size:.75rem;padding:.2rem .6rem">${r.pass?'Pass':'Fail'}</span></td>
      <td>${new Date(r.date).toLocaleDateString()}</td>
      <td><a href="quiz.html?id=${r.quizId}" class="btn btn-ghost btn-sm">Retake</a></td></tr>`;
  }).join('');

  // Achievements
  const pcts = results.map(r=>r.percent);
  const badges = [
    ['fa-seedling','First Quiz', attempted>=1],
    ['fa-bolt','5 Quizzes', attempted>=5],
    ['fa-star','Perfect Score', pcts.includes(100)],
    ['fa-arrow-up','80% Average', attempted>0 && avg>=80],
    ['fa-fire','10 Quizzes', attempted>=10],
    ['fa-stopwatch','Speed Runner', results.some(r=>r.time<=180 && r.pass)]
  ];
  document.getElementById('badgeGrid').innerHTML = badges.map(([ic,label,earned])=>`
    <div class="badge-item ${earned?'earned':''}"><i class="fa-solid ${ic}"></i><span>${label}</span></div>`).join('');

  document.getElementById('logoutBtn2').addEventListener('click', ()=>{ App.logout(); App.toast('Logged out','success'); });
})();