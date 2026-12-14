/* ===== Admin panel: quizzes, questions, categories, results, users ===== */
(function(){
  if(!App.requireAdmin()) return;
  const modalRoot = document.getElementById('modalRoot');

  // Tabs
  document.querySelectorAll('#adminTabs .tab').forEach(t=> t.addEventListener('click', ()=>{
    document.querySelectorAll('#adminTabs .tab').forEach(x=>x.classList.remove('active'));
    t.classList.add('active');
    document.querySelectorAll('.tab-panel').forEach(p=>p.classList.add('hidden'));
    document.getElementById('tab-'+t.dataset.tab).classList.remove('hidden');
  }));

  function closeModal(){ modalRoot.innerHTML=''; }
  function openModal(html){ modalRoot.innerHTML = `<div class="mini-modal"><div class="box">${html}</div></div>`;
    modalRoot.querySelector('.mini-modal').addEventListener('click', e=>{ if(e.target.classList.contains('mini-modal')) closeModal(); }); }

  /* ---- Quizzes ---- */
  function renderQuizzes(){
    const quizzes = DB.get(K.quizzes,[]);
    document.getElementById('quizAdminBody').innerHTML = quizzes.map(q=>{
      const c = App.catById(q.cat);
      return `<tr><td><strong>${App.esc(q.title)}</strong></td><td>${c?App.esc(c.name):'—'}</td>
      <td>${q.questions.length}</td><td>${q.duration} min</td>
      <td><div class="q-admin-actions">
        <button class="btn btn-ghost btn-sm" data-edit="${q.id}"><i class="fa-solid fa-pen"></i></button>
        <button class="btn btn-danger btn-sm" data-del="${q.id}"><i class="fa-solid fa-trash"></i></button>
      </div></td></tr>`;
    }).join('');
    document.querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',()=>editQuiz(b.dataset.edit)));
    document.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',()=>{
      const q = App.quizById(b.dataset.del);
      if(confirm(`Delete quiz "${q.title}" and all its questions?`)){
        DB.set(K.quizzes, DB.get(K.quizzes,[]).filter(x=>x.id!==q.id));
        App.toast('Quiz deleted','success'); renderAll();
      }
    }));
  }
  function quizForm(existing){
    const cats = DB.get(K.cats,[]);
    openModal(`<h3>${existing?'Edit Quiz':'New Quiz'}</h3>
      <form id="quizForm">
        <div class="field"><label>Title</label><input id="fTitle" required value="${existing?App.esc(existing.title):''}"></div>
        <div class="field"><label>Description</label><input id="fDesc" required value="${existing?App.esc(existing.desc):''}"></div>
        <div class="field"><label>Category</label><select id="fCat">${cats.map(c=>`<option value="${c.id}" ${existing&&existing.cat===c.id?'selected':''}>${App.esc(c.name)}</option>`).join('')}</select></div>
        <div class="field"><label>Duration (minutes)</label><input id="fDur" type="number" min="1" max="120" required value="${existing?existing.duration:10}"></div>
        <p class="form-err" id="qfErr"></p>
        <button class="btn btn-primary btn-block">Save Quiz</button>
      </form>`);
    document.getElementById('quizForm').addEventListener('submit', e=>{
      e.preventDefault();
      const title = document.getElementById('fTitle').value.trim();
      const desc = document.getElementById('fDesc').value.trim();
      const dur = +document.getElementById('fDur').value;
      if(!title || !desc || !dur){ document.getElementById('qfErr').textContent = 'All fields are required.'; return; }
      let quizzes = DB.get(K.quizzes,[]);
      if(existing){ Object.assign(existing, {title, desc, cat:document.getElementById('fCat').value, duration:dur}); }
      else quizzes.push({id:'q'+Date.now(), title, desc, cat:document.getElementById('fCat').value, duration:dur, questions:[]});
      DB.set(K.quizzes, quizzes);
      closeModal(); App.toast(existing?'Quiz updated':'Quiz created','success'); renderAll();
    });
  }
  function editQuiz(id){ quizForm(App.quizById(id)); }
  document.getElementById('newQuizBtn').addEventListener('click', ()=>quizForm(null));

  /* ---- Questions ---- */
  let currentQuizId = null;
  function renderQuestions(){
    const panel = document.getElementById('questionPanel');
    if(!currentQuizId){ panel.classList.add('hidden'); return; }
    panel.classList.remove('hidden');
    const quiz = App.quizById(currentQuizId);
    document.getElementById('qPanelTitle').textContent = 'Questions · ' + quiz.title;
    document.getElementById('qList').innerHTML = quiz.questions.length===0
      ? `<div class="empty small"><p>No questions yet. Add the first one.</p></div>`
      : quiz.questions.map((q,i)=>`
        <div class="q-admin-item"><p>Q${i+1}. ${App.esc(q.q)}</p>
          <small>${q.options.map((o,oi)=>`${oi===q.answer?'✔':'○'} ${App.esc(o)}`).join(' · ')}</small>
          <div class="q-admin-actions">
            <button class="btn btn-ghost btn-sm" data-qe="${i}"><i class="fa-solid fa-pen"></i> Edit</button>
            <button class="btn btn-danger btn-sm" data-qd="${i}"><i class="fa-solid fa-trash"></i> Delete</button>
          </div></div>`).join('');
    document.querySelectorAll('[data-qe]').forEach(b=>b.addEventListener('click',()=>questionForm(+b.dataset.qe)));
    document.querySelectorAll('[data-qd]').forEach(b=>b.addEventListener('click',()=>{
      if(confirm('Delete this question?')){
        const quiz = App.quizById(currentQuizId);
        quiz.questions.splice(+b.dataset.qd,1);
        DB.set(K.quizzes, DB.get(K.quizzes,[]));
        App.toast('Question deleted','success'); renderQuestions(); renderQuizzes();
      }
    }));
  }
  function questionForm(index){
    const quiz = App.quizById(currentQuizId);
    const q = index!==null ? quiz.questions[index] : null;
    openModal(`<h3>${q?'Edit Question':'Add Question'}</h3>
      <form id="qForm">
        <div class="field"><label>Question</label><textarea id="fq" rows="2" required>${q?App.esc(q.q):''}</textarea></div>
        ${[0,1,2,3].map(i=>`<div class="field"><label>Option ${'ABCD'[i]}</label><input id="fo${i}" required value="${q?App.esc(q.options[i]):''}"></div>`).join('')}
        <div class="field"><label>Correct option</label><select id="fa">${[0,1,2,3].map(i=>`<option value="${i}" ${q&&q.answer===i?'selected':''}>Option ${'ABCD'[i]}</option>`).join('')}</select></div>
        <p class="form-err" id="qErr"></p>
        <button class="btn btn-primary btn-block">Save Question</button>
      </form>`);
    document.getElementById('qForm').addEventListener('submit', e=>{
      e.preventDefault();
      const opts = [0,1,2,3].map(i=>document.getElementById('fo'+i).value.trim());
      const text = document.getElementById('fq').value.trim();
      if(!text || opts.some(o=>!o)){ document.getElementById('qErr').textContent = 'All fields are required.'; return; }
      if(new Set(opts).size<4){ document.getElementById('qErr').textContent = 'Options must be unique.'; return; }
      const obj = {q:text, options:opts, answer:+document.getElementById('fa').value};
      if(q) quiz.questions[index] = obj; else quiz.questions.push(obj);
      DB.set(K.quizzes, DB.get(K.quizzes,[]));
      closeModal(); App.toast(q?'Question updated':'Question added','success'); renderQuestions(); renderQuizzes();
    });
  }
  document.getElementById('newQBtn').addEventListener('click', ()=>{
    if(!currentQuizId){ App.toast('Select a quiz first — click a quiz title in the table','error'); return; }
    questionForm(null);
  });
  // Click a quiz row title to load its questions
  document.getElementById('quizAdminBody').addEventListener('click', e=>{
    const tr = e.target.closest('tr'); if(!tr || e.target.closest('button')) return;
    const title = tr.querySelector('td strong'); if(!title) return;
    const quiz = DB.get(K.quizzes,[]).find(q=>q.title===title.textContent);
    if(quiz){ currentQuizId = quiz.id; renderQuestions(); App.toast('Quiz selected: '+quiz.title); }
  });

  /* ---- Categories ---- */
  function renderCats(){
    const cats = DB.get(K.cats,[]), quizzes = DB.get(K.quizzes,[]);
    document.getElementById('catAdminBody').innerHTML = cats.map(c=>`
      <tr><td><strong>${App.esc(c.name)}</strong></td><td><i class="${c.icon}"></i></td>
      <td>${quizzes.filter(q=>q.cat===c.id).length}</td>
      <td><div class="q-admin-actions">
        <button class="btn btn-ghost btn-sm" data-ce="${c.id}"><i class="fa-solid fa-pen"></i></button>
        <button class="btn btn-danger btn-sm" data-cd="${c.id}"><i class="fa-solid fa-trash"></i></button>
      </div></td></tr>`).join('');
    document.querySelectorAll('[data-ce]').forEach(b=>b.addEventListener('click',()=>{
      const c = App.catById(b.dataset.ce);
      document.getElementById('catFormTitle').textContent = 'Edit Category';
      document.getElementById('catId').value = c.id;
      document.getElementById('catName').value = c.name;
      document.getElementById('catIcon').value = c.icon;
      document.getElementById('catDesc').value = c.desc;
    }));
    document.querySelectorAll('[data-cd]').forEach(b=>b.addEventListener('click',()=>{
      const c = App.catById(b.dataset.cd);
      if(DB.get(K.quizzes,[]).some(q=>q.cat===c.id)){ App.toast('Move or delete its quizzes first','error'); return; }
      if(confirm(`Delete category "${c.name}"?`)){
        DB.set(K.cats, DB.get(K.cats,[]).filter(x=>x.id!==c.id));
        App.toast('Category deleted','success'); renderCats();
      }
    }));
  }
  document.getElementById('catForm').addEventListener('submit', e=>{
    e.preventDefault();
    const id = document.getElementById('catId').value;
    const name = document.getElementById('catName').value.trim();
    const icon = document.getElementById('catIcon').value.trim();
    const desc = document.getElementById('catDesc').value.trim();
    if(!name || !icon || !desc){ App.toast('All fields are required','error'); return; }
    const cats = DB.get(K.cats,[]);
    if(id){ Object.assign(cats.find(c=>c.id===id), {name, icon, desc}); }
    else cats.push({id:'c'+Date.now(), name, icon, desc});
    DB.set(K.cats, cats);
    document.getElementById('catForm').reset(); document.getElementById('catId').value='';
    document.getElementById('catFormTitle').textContent = 'Add Category';
    App.toast(id?'Category updated':'Category added','success'); renderCats();
  });

  /* ---- Results ---- */
  function renderResults(){
    const results = DB.get(K.results,[]).sort((a,b)=>b.date-a.date);
    document.getElementById('resAdminBody').innerHTML = results.length===0
      ? '<tr><td colspan="6" style="text-align:center;color:var(--muted)">No results yet.</td></tr>'
      : results.map(r=>{
        const u = DB.get(K.users,[]).find(x=>x.id===r.userId);
        const q = App.quizById(r.quizId);
        return `<tr><td>${u?App.esc(u.name):'Unknown'}</td><td>${q?App.esc(q.title):'—'}</td>
        <td>${r.score}/${r.total}</td><td><strong>${r.percent}%</strong></td><td>${App.fmtTime(r.time)}</td>
        <td>${new Date(r.date).toLocaleDateString()}</td></tr>`;
      }).join('');
  }
  document.getElementById('exportBtn').addEventListener('click', ()=>{
    const rows = [['Student','Quiz','Score','Percent','Time (s)','Date']];
    DB.get(K.results,[]).forEach(r=>{
      const u = DB.get(K.users,[]).find(x=>x.id===r.userId), q = App.quizById(r.quizId);
      rows.push([u?u.name:'Unknown', q?q.title:'—', `${r.score}/${r.total}`, r.percent, r.time, new Date(r.date).toISOString()]);
    });
    const csv = rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
    a.download = 'quizmaster-results.csv'; a.click(); URL.revokeObjectURL(a.href);
    App.toast('CSV exported','success');
  });

  /* ---- Users ---- */
  function renderUsers(){
    const users = DB.get(K.users,[]), results = DB.get(K.results,[]);
    document.getElementById('userAdminBody').innerHTML = users.map(u=>`
      <tr><td><strong>${App.esc(u.name)}</strong></td><td>${App.esc(u.email)}</td>
      <td><span class="badge-chip" style="${u.role==='admin'?'':'background:color-mix(in srgb,var(--secondary) 12%,transparent);color:var(--secondary)'}">${u.role}</span></td>
      <td>${results.filter(r=>r.userId===u.id).length}</td>
      <td><div class="q-admin-actions">
        <button class="btn btn-ghost btn-sm" data-ur="${u.id}"><i class="fa-solid fa-user-shield"></i> ${u.role==='admin'?'Make Student':'Make Admin'}</button>
        <button class="btn btn-danger btn-sm" data-ud="${u.id}" ${u.id===DB.get(K.session,null)?'disabled title="Cannot delete yourself"':''}><i class="fa-solid fa-trash"></i></button>
      </div></td></tr>`).join('');
    document.querySelectorAll('[data-ur]').forEach(b=>b.addEventListener('click',()=>{
      const users = DB.get(K.users,[]), u = users.find(x=>x.id===b.dataset.ur);
      u.role = u.role==='admin'?'student':'admin';
      DB.set(K.users, users); App.toast('Role updated','success'); renderUsers();
    }));
    document.querySelectorAll('[data-ud]').forEach(b=>b.addEventListener('click',()=>{
      if(!confirm('Delete this user and their results?')) return;
      const uid = b.dataset.ud;
      DB.set(K.users, DB.get(K.users,[]).filter(x=>x.id!==uid));
      DB.set(K.results, DB.get(K.results,[]).filter(r=>r.userId!==uid));
      App.toast('User deleted','success'); renderUsers();
    }));
  }

  function renderAll(){ renderQuizzes(); renderCats(); renderResults(); renderUsers(); }
  renderAll();
  if(currentQuizId===null) document.getElementById('questionPanel').classList.add('hidden');
})();