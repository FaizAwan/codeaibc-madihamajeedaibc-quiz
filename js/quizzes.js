/* quizzes.html — browse all quizzes with search + category filter */
(function () {
  'use strict';

  var grid = document.getElementById('quizGrid');
  if (!grid) return;

  var searchInput = document.getElementById('searchQuiz');
  var catFilters = document.getElementById('catFilters');
  var emptyBox = document.getElementById('quizEmpty');
  var activeCat = 'all';

  function allQuizzes() { return getQuizzes(); }
  function allCats() { return getCats(); }

  function quizCount(catId) {
    return allQuizzes().filter(function (q) { return q.catId === catId; }).length;
  }

  function card(q) {
    var cat = catById(q.catId);
    var count = (q.questions || []).length;
    return '' +
      '<article class="quiz-card card">' +
        '<div class="cat-tag">' + esc(cat ? cat.icon + ' ' + cat.name : 'General') + '</div>' +
        '<h3>' + esc(q.title) + '</h3>' +
        '<p class="quiz-meta">' + esc(q.description || 'Test your knowledge.') + '</p>' +
        '<p class="quiz-meta small">' + count + ' question' + (count === 1 ? '' : 's') +
          ' &middot; ' + (q.duration || 5) + ' min</p>' +
        '<a class="btn btn-primary btn-sm" href="quiz.html?id=' + encodeURIComponent(q.id) + '">Start quiz</a>' +
      '</article>';
  }

  function render() {
    var term = searchInput ? searchInput.value.trim().toLowerCase() : '';
    var list = allQuizzes().filter(function (q) {
      var okCat = activeCat === 'all' || q.catId === activeCat;
      var okTerm = !term ||
        String(q.title).toLowerCase().indexOf(term) !== -1 ||
        String(q.description || '').toLowerCase().indexOf(term) !== -1;
      return okCat && okTerm;
    });

    grid.innerHTML = list.length
      ? list.map(card).join('')
      : '';

    if (emptyBox) emptyBox.classList.toggle('hidden', list.length > 0);
  }

  function renderCatFilters() {
    if (!catFilters) return;
    var html = '<button class="btn btn-sm' + (activeCat === 'all' ? ' btn-primary' : ' btn-ghost') +
      '" data-cat="all">All</button>';
    allCats().forEach(function (c) {
      html += '<button class="btn btn-sm' + (activeCat === c.id ? ' btn-primary' : ' btn-ghost') +
        '" data-cat="' + esc(c.id) + '">' + esc(c.icon + ' ' + c.name) +
        ' (' + quizCount(c.id) + ')</button>';
    });
    catFilters.innerHTML = html;

    catFilters.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-cat]');
      if (!btn) return;
      activeCat = btn.getAttribute('data-cat');
      renderCatFilters();
      render();
    });
  }

  if (searchInput) searchInput.addEventListener('input', render);

  renderCatFilters();
  render();
})();