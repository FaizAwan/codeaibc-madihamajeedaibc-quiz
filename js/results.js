/* ===== Results page: score summary + answer review ===== */
(function(){
  const raw = localStorage.getItem('qm_lastResult');
  if(!raw){ document.getElementById('resultArea').innerHTML = `<div class="empty"><i class="fa-solid fa-clipboard-question"></i><h3>No result found</h3><p>Take a quiz to see your results here.</p><a href="quizzes.html" class="btn btn-primary">Browse Quizzes</a></div>`; return; }
  const r = JSON.parse(raw);
  const quiz = App.quizById(r.quizId);
  if(!quiz){ location.href = 'quizzes.html'; return; }
  const wrong = r.total - r.score - (r.total - Object.keys(r.answers).length);
  const unanswered = r.total - Object.keys(r.answers).length;
  const ringColor = r.pass ? 'var(--success)' : 'var(--error)';

  document.getElementById('resultArea').innerHTML = `
    <div class="result-hero">
      <div class="score-ring" style="--p:${r.percent};background:conic-gradient(${ringColor} calc(var(--p)*1%),var(--border) 0)">
        <div class="score-ring-inner"><div><strong>${r.percent}%</strong><br><small style="color:var(--muted)">${r.score}/${r.total}</small></div></div>
      </div>
      <h2>${App.esc(quiz.title)}</h2>
      <span class="status ${r.pass?'pass':'fail'}">${r.pass?'PASSED':'FAILED'} · ${r.percent}%</span>
      <p style="color:var(--muted)">Time taken: <strong>${App.fmtTime(r.time)}</strong>${r.auto?' · auto-submitted (time expired)':''}</p>
      <div class="hero-actions center">
        <button class="btn btn-ghost" id="reviewBtn"><i class="fa-solid fa-magnifying-glass"></i> Review Answers</button>
        <a href="quiz.html?id=${quiz.id}" class="btn btn-primary"><i class="fa-solid fa-rotate-right"></i> Retake Quiz</a>
        <a href="dashboard.html" class="btn btn-ghost"><i class="fa-solid fa-gauge"></i> Dashboard</a>
      </div>
    </div>
    <div class="res-stats">
      <div class="res-stat"><strong>${r.total}</strong><span>Total Questions</span></div>
      <div class="res-stat ok"><strong>${r.score}</strong><span>Correct</span></div>
      <div class="res-stat bad"><strong>${Math.max(0,wrong)}</strong><span>Wrong</span></div>
      <div class="res-stat"><strong>${unanswered}</strong><span>Unanswered</span></div>
      <div class="res-stat"><strong>${r.percent}%</strong><span>Final Score</span></div>
    </div>`;

  document.getElementById('reviewBtn').addEventListener('click', ()=>{
    const sec = document.getElementById('reviewSection');
    sec.classList.remove('hidden');
    sec.scrollIntoView({behavior:'smooth'});
    if(!sec.dataset.done){
      sec.dataset.done = '1';
      document.getElementById('reviewList').innerHTML = quiz.questions.map((q,i)=>{
        const pick = r.answers[i];
        const state = pick===undefined ? 'skipped' : (pick===q.answer ? 'correct' : 'wrong');
        const tag = state==='correct'?'Correct':state==='wrong'?'Incorrect':'Not answered';
        return `<div class="review-item ${state}">
          <span class="rev-tag">${tag}</span>
          <h4>${i+1}. ${App.esc(q.q)}</h4>
          ${q.options.map((opt,oi)=>{
            let cls = '';
            if(oi===q.answer) cls='correct';
            else if(oi===pick) cls='wrong-pick';
            const mark = oi===q.answer?'<i class="fa-solid fa-check" style="color:var(--success)"></i>':(oi===pick?'<i class="fa-solid fa-xmark" style="color:var(--error)"></i>':'');
            return `<div class="rev-opt ${cls}"><span class="opt-key" style="width:26px;height:26px;border:1px solid var(--border);border-radius:7px;display:inline-grid;place-items:center;font-size:.75rem;font-weight:700">${'ABCD'[oi]}</span> ${App.esc(opt)} ${mark}</div>`;
          }).join('')}</div>`;
      }).join('');
    }
  });
})();