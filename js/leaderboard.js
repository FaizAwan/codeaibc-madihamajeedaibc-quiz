/* ===== Leaderboard: top 10 by total points ===== */
(function(){
  const results = DB.get(K.results,[]), users = DB.get(K.users,[]).filter(u=>u.role!=='admin');
  const byUser = {};
  results.forEach(r=>{
    if(!byUser[r.userId]) byUser[r.userId] = {points:0, count:0, pcts:[]};
    byUser[r.userId].points += r.score; byUser[r.userId].count++; byUser[r.userId].pcts.push(r.percent);
  });
  const rows = Object.entries(byUser).map(([uid,d])=>{
    const u = users.find(x=>x.id===uid); if(!u) return null;
    const avg = Math.round(d.pcts.reduce((a,b)=>a+b,0)/d.count);
    return {name:u.name, points:d.points, count:d.count, avg};
  }).filter(Boolean).sort((a,b)=>b.points-a.points).slice(0,10);

  if(rows.length===0){ document.getElementById('lbEmpty').classList.remove('hidden'); document.getElementById('podium').remove(); document.getElementById('lbTable').remove(); return; }

  const medals = ['fa-medal','fa-medal','fa-medal'], mColors = ['var(--accent)','var(--muted)','#c2410c'];
  document.getElementById('podium').innerHTML = rows.slice(0,3).map((r,i)=>`
    <div class="podium-card ${i===0?'first':''}">
      <div class="medal" style="color:${mColors[i]}"><i class="fa-solid ${medals[i]}"></i></div>
      <h3>${App.esc(r.name)}</h3>
      <strong>${r.points} pts</strong><br><small style="color:var(--muted)">Avg ${r.avg}% · ${r.count} quizzes</small>
    </div>`).join('');

  const badge = i => i===0?'<span class="badge-chip"><i class="fa-solid fa-crown"></i> Champion</span>'
    : i===1?'<span class="badge-chip"><i class="fa-solid fa-medal"></i> Runner-up</span>'
    : i===2?'<span class="badge-chip"><i class="fa-solid fa-award"></i> 3rd Place</span>'
    : i<6?'<span class="badge-chip"><i class="fa-solid fa-star"></i> Top 6</span>':'—';
  document.getElementById('lbBody').innerHTML = rows.map((r,i)=>`
    <tr><td><span class="rank-badge rank-${i+1}">${i+1}</span></td>
    <td><strong>${App.esc(r.name)}</strong></td><td>${r.count}</td><td>${r.avg}%</td><td><strong>${r.points}</strong></td><td>${badge(i)}</td></tr>`).join('');
})();