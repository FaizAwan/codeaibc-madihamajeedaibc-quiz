/* ===== Quiz player: timer, navigation, progress, auto-submit ===== */
(function(){
  const id = new URLSearchParams(location.search).get('id');
  const quiz = App.quizById(id);
  if(!quiz){ App.toast('Quiz not found','error'); setTimeout(()=>location.href='quizzes.html',900); return; }
  const cat = App.catById(quiz.cat);
  document.title = quiz.title + ' – QuizMaster';

  const answers = DB.get(K.progress, {})[quiz.id] || {};   // saved progress {qIndex: optionIndex}
  let current = 0, timeLeft = quiz.duration * 60, timerId = null, submitted = false;
  const startStamp = Date.now();

  document.getElementById('quizHeader').innerHTML = `
    <div><span class="cat-tag" style="color:var(--primary-2);font-weight:700;font-size:.8rem;text-transform:uppercase">${cat?App.esc(cat.name):''}</span>
    <h1>${App.esc(quiz.title)}</h1></div>
    <div class="timer" id="timer"><i class="fa-solid fa-stopwatch"></i> <span id="timeText">--:--</span></div>`;

  function saveProgress(){
    const all = DB.get(K.progress,{});
    all[quiz.id] = answers;
    DB.set(K.progress, all);
  }
  function tick(){
    timeLeft--;
    const t = document.getElementById('timeText');
    if(t) t.textContent = App.fmtTime(Math.max(0,timeLeft));
    const timer = document.getElementById('timer');
    if(timeLeft <= 30 && timer) timer.classList.add('danger');
    if(timeLeft <= 0){ clearInterval(timerId); App.toast('Time is up! Submitting automatically...','error'); submit(true); }
  }

  function renderQuestion(){
    const q = quiz.questions[current];
    const area = document.getElementById('questionArea');
    area.innerHTML = `
      <span class="q-count">Question ${current+1} of ${quiz.questions.length}</span>
      <div class="q-text">${App.esc(q.q)}</div>
      ${q.options.map((opt,i)=>`
        <button class="option ${answers[current]===i?'selected':''}" data-i="${i}">
          <span class="opt-key">${'ABCD'[i]}</span> ${App.esc(opt)}</button>`).join('')}`;
    area.querySelectorAll('.option').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        answers[current] = +btn.dataset.i;   // single selection enforced: we overwrite the value
        saveProgress(); renderQuestion(); renderNavPanel();
      });
    });
    document.getElementById('progressBar').style.width = ((current+1)/quiz.questions.length*100)+'%';
    document.getElementById('prevBtn').disabled = current===0;
    const last = current === quiz.questions.length-1;
    document.getElementById('nextBtn').classList.toggle('hidden', last);
    document.getElementById('submitBtn').classList.toggle('hidden', !last);
  }

  function renderNavPanel(){
    const nav = document.getElementById('qNav');
    nav.innerHTML = quiz.questions.map((_,i)=>
      `<button class="${i in answers?'answered':''} ${i===current?'current':''}" data-i="${i}" aria-label="Go to question ${i+1}">${i+1}</button>`).join('');
    nav.querySelectorAll('button').forEach(b=> b.addEventListener('click', ()=>{ current = +b.dataset.i; renderQuestion(); renderNavPanel(); }));
  }

  function submit(auto){
    if(submitted) return; submitted = true;
    clearInterval(timerId);
    let correct = 0;
    quiz.questions.forEach((q,i)=>{ if(answers[i]===q.answer) correct++; });
    const wrong = quiz.questions.length - correct - Object.keys(answers).filter(k=>quiz.questions[+k] && answers[k]!==undefined && quiz.questions[+k].answer!==answers[k]).length;
    const unanswered = quiz.questions.length - Object.keys(answers).length;
    const timeUsed = Math.min(quiz.duration*60, Math.floor((Date.now()-startStamp)/1000));
    const percent = Math.round(correct/quiz.questions.length*100);
    const result = {
      quizId: quiz.id, score: correct, total: quiz.questions.length,
      percent, time: timeUsed, pass: percent >= 50,
      answers: {...answers}, auto: !!auto, date: Date.now()
    };
    localStorage.setItem('qm_lastResult', JSON.stringify(result));
    // Save to history if logged in
    const user = App.user();
    if(user){
      const all = DB.get(K.results,[]);
      all.push({id:'r'+Date.now(), userId:user.id, quizId:quiz.id, score:correct, total:quiz.questions.length, percent, time:timeUsed, pass:percent>=50, date:Date.now()});
      DB.set(K.results, all);
    }
    const prog = DB.get(K.progress,{}); delete prog[quiz.id]; DB.set(K.progress, prog);
    location.href = 'results.html';
  }

  document.getElementById('prevBtn').addEventListener('click', ()=>{ if(current>0){ current--; renderQuestion(); renderNavPanel(); } });
  document.getElementById('nextBtn').addEventListener('click', ()=>{ if(current<quiz.questions.length-1){ current++; renderQuestion(); renderNavPanel(); } });
  document.getElementById('submitBtn').addEventListener('click', ()=>{
    const unanswered = quiz.questions.length - Object.keys(answers).length;
    if(unanswered>0 && !confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`)) return;
    submit(false);
  });
  document.getElementById('sideSubmit').addEventListener('click', ()=>{
    const unanswered = quiz.questions.length - Object.keys(answers).length;
    if(unanswered>0 && !confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`)) return;
    submit(false);
  });

  document.getElementById('timeText').textContent = App.fmtTime(timeLeft);
  timerId = setInterval(tick, 1000);
  renderQuestion(); renderNavPanel();
})();