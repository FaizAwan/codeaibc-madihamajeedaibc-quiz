/* ===== Quizzes page: search + category filter ===== */
(function(){
  const cats = DB.get(K.cats,[]);
  const params = new URLSearchParams(location.search);
  let activeCat = params.get('cat') || 'all';
  const grid = document.getElementById('quizGrid'), empty = document.getElementById('emptyState');

  const sel = document.getElementById('catFilter');
  sel.innerHTML = `<option value="all">All Categories</option>` + cats.map(c=>`<option value="${c.id}">${App.esc(c.name)}</option>`).join('');
  sel.value = activeCat;
  sel.addEventListener('change', ()=>{ activeCat = sel.value; render(); });

  document.getElementById('searchInput').addEventListener('input', render);

  function render(){
    const term = document.getElementById('searchInput').value.trim().toLowerCase();
    const list = DB.get(K.quizzes,[]).filter(q=>{
      const matchCat = activeCat==='all' || q.cat===activeCat;
      const matchTerm = !term || q.title.toLowerCase().includes(term) || q.desc.toLowerCase().includes(term);
      return matchCat && matchTerm;
    });
    empty.classList.toggle('hidden', list.length>0);
    grid.innerHTML = list.map(q=>{
      const c = App.catById(q.cat);
      return `<a href="quiz.html?id=${q.id}" class="quiz-card">
        <span class="cat-tag">${c?App.esc(c.name):'General'}</span>
        <h3>${App.esc(q.title)}</h3><p>${App.esc(q.desc)}</p>
        <div class="quiz-meta"><span><i class="fa-solid fa-circle-question"></i>${q.questions.length} Qs</span>
        <span><i class="fa-solid fa-stopwatch"></i>${q.duration} min</span></div>
        <span class="btn btn-primary btn-sm" style="align-self:flex-start">Start Quiz <i class="fa-solid fa-arrow-right"></i></span></a>`;
    }).join('');
  }
  render();
})();