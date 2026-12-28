/* Code Ready: Topics index (#/topics), the owner's pick "Season lanes" (2026-10-02).
   One lane per phase in plan order, with each phase's week range; a row fills as its mastery grows. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;

  var SRC = [['dsa', 'Interview topics', 'Plan-ordered lessons for coding interviews'], ['cs', 'CS fundamentals', 'OS, networks, databases, cloud, security, web, data and AI'], ['theory', 'Theory & design', 'UML, design principles, automata, logic, math, systems']];
  function count(k) { return k === 'dsa' ? (OR.curriculum || []).length + ' topics' : (k === 'cs' ? (OR.cs || []).length + SPECIAL.length : (OR.theory || []).length) + ' tracks'; }
  var SPECIAL = [['sql-lab', 'SQL lab', 'A real SQL database in your browser with graded questions.'], ['sql', 'SQL practice', 'Joins, grouping, windows and NULL traps with exact expected results.'], ['quick', 'Quick hits', 'Rapid question and answer pairs across every track.']];
  function trackCards(kind, q) {
    var list = (kind === 'cs' ? OR.cs : OR.theory || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); }), words = q.toLowerCase().split(/\s+/).filter(Boolean), tags = [], by = {};
    var key = kind + ':';
    list.forEach(function (t) {
      if (!words.every(function (w) { return (t.title + ' ' + t.blurb + ' ' + t.sections.map(function (x) { return x.title; }).join(' ')).toLowerCase().indexOf(w) >= 0; })) return;
      var tag = t.tag || 'Core'; if (!by[tag]) { by[tag] = []; tags.push(tag); }
      by[tag].push('<a class="csf-card" href="#/' + kind + '/' + t.id + '"><span class="bib-tag">' + String(list.indexOf(t) + 1).padStart(2, '0') + '</span><span class="csf-card-body"><strong class="csf-card-title">' + esc(t.title) + '</strong><span class="csf-card-blurb">' + esc(t.blurb) + '</span><span class="csf-card-meta">' + t.sections.length + ' sections, ' + (t.quiz || []).length + ' quiz questions · ' + (OR.learningTools.done(key + t.id) ? 'Completed' : 'Not completed') + '</span></span></a>');
    });
    if (kind === 'cs') SPECIAL.forEach(function (x) { if (words.every(function (w) { return (x[1] + ' ' + x[2]).toLowerCase().indexOf(w) >= 0; })) { (by.Practice = by.Practice || []).push('<a class="csf-card csf-card-alt" href="#/cs/' + x[0] + '"><span class="bib-tag">+</span><span class="csf-card-body"><strong class="csf-card-title">' + esc(x[1]) + '</strong><span class="csf-card-blurb">' + esc(x[2]) + '</span></span></a>'); if (tags.indexOf('Practice') < 0) tags.push('Practice'); } });
    return tags.map(function (g) { return '<h2 class="section-title" id="tg-' + g.replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '">' + esc(g) + '</h2><div class="csf-grid-cards">' + by[g].join('') + '</div>'; }).join('') || '<p class="muted">No topics match.</p>';
  }

  OR.views.topics = {
    title: function () { return 'Topics'; },
    render: function (main, ctx) {
      var plan = OR.plan.ensure(), weeks = {}, lanes = {}, filter = { status: 'all', query: '', src: (ctx && ctx.query && ctx.query.src) || 'dsa' };
      if (plan) plan.weeks.forEach(function (w) { var r = weeks[w.phase] = weeks[w.phase] || { a: w.n, b: w.n }; r.b = w.n; });
      OR.curriculum.forEach(function (t, k) { (lanes[t.phase] = lanes[t.phase] || []).push({ t: t, n: k + 1 }); });

      main.innerHTML = '<div class="page"><div class="page-head"><div><h1 class="page-title display">Topics</h1>' +
        '<p class="page-lede">Everything you can learn, in one place: interview topics in plan order, CS fundamentals, and theory and design. Pick a shelf, then search it.</p></div>' +
        '<p class="lane-legend" data-lane-legend><span><i data-level="learning"></i>Learning</span><span><i data-level="practicing"></i>Practicing</span><span><i data-level="mastered"></i>Mastered</span></p></div>' +
        '<div class="tp-shelves" role="group" aria-label="Topic shelf">' + SRC.map(function (x) { return '<button type="button" class="tp-shelf" data-src="' + x[0] + '"><strong>' + x[1] + '</strong><span class="tp-shelf-n">' + count(x[0]) + '</span><span class="tp-shelf-d">' + x[2] + '</span></button>'; }).join('') + '</div>' +
        '<nav class="tp-jump" data-tp-jump aria-label="Jump to a group"></nav>' +
        '<div class="learn-index-tools"><label class="al-search"><span class="sr-only">Search topics</span>' + OR.icon('search', 'icon-sm') + '<input class="input" type="search" data-topic-search placeholder="Search topics"></label><label class="field-label">Completion <select class="select select-sm" data-topic-status><option value="all">All</option><option value="todo">Not completed</option><option value="done">Completed</option></select></label></div><p class="muted" data-topic-count aria-live="polite"></p><div class="lanes" data-topic-lanes></div><div data-topic-tracks></div></div>';
      var root = main.firstChild;
      function paint() {
        OR.$$('[data-src]', root).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.src === filter.src)); });
        var dsa = filter.src === 'dsa';
        OR.$('[data-topic-lanes]', root).hidden = !dsa; OR.$('[data-lane-legend]', root).hidden = !dsa; OR.$('[data-topic-tracks]', root).hidden = dsa;
        OR.$('[data-topic-status]', root).closest('label').hidden = !dsa;
        var jump = OR.$('[data-tp-jump]', root); jump.hidden = dsa;
        if (!dsa) { OR.$('[data-topic-tracks]', root).innerHTML = trackCards(filter.src, filter.query);
          jump.innerHTML = OR.$$('[data-topic-tracks] h2', root).map(function (h) { return '<button type="button" class="chip" data-jump="' + h.id + '">' + esc(h.textContent) + '</button>'; }).join(''); OR.$('[data-topic-count]', root).textContent = ''; return; }
        var q = filter.query.toLowerCase().split(/\s+/).filter(Boolean), completed = 0, visible = 0;
        var html = Object.keys(lanes).map(function (ph) {
          var r = weeks[ph];
          var rows = lanes[ph].filter(function (x) {
            var done = !!(OR.store.get().topics[x.t.id] || {}).done;
            if (done) completed++;
            var matches = (filter.status === 'all' || (filter.status === 'done') === done) &&
              q.every(function (word) { return (x.t.title + ' ' + x.t.blurb).toLowerCase().indexOf(word) >= 0; });
            if (matches) visible++;
            return matches;
          });
          if (!rows.length) return '';
          return '<section class="lane" aria-labelledby="lane-' + ph + '"><header class="lane-head"><h2 id="lane-' + ph + '">' + esc(OR.plan.phase(+ph).name) + '</h2>' +
            (r ? '<span class="faint num">W' + r.a + (r.b > r.a ? '–' + r.b : '') + '</span>' : '') + '</header><ol>' +
            rows.map(function (x) {
              var score = OR.plan.mastery(x.t.id).score, lv = OR.plan.masteryLevel(score);
              return '<li><a href="#/topic/' + x.t.id + '" data-level="' + lv.id + '"><span class="lane-n">' + String(x.n).padStart(2, '0') + '</span>' +
                '<span>' + esc(x.t.title) + ((OR.store.get().topics[x.t.id] || {}).done ? '<span class="sr-only">, completed</span>' : '') + (lv.id === 'new' ? '' : '<span class="sr-only">, ' + lv.label.toLowerCase() + '</span>') + '</span>' +
                '<span class="lane-fill" style="width:' + Math.round(score * 100) + '%"></span></a></li>';
            }).join('') + '</ol></section>';
        }).join('');
        OR.$('[data-topic-count]', root).textContent = completed + ' completed · ' + (OR.curriculum.length - completed) + ' not completed · showing ' + visible + '.';
        OR.$('[data-topic-lanes]', root).innerHTML = html || '<p class="muted">No topics match those filters.</p>';
      }
      OR.$('[data-topic-search]', root).addEventListener('input', OR.debounce(function (e) { filter.query = e.target.value.trim(); paint(); }, 120));
      OR.$('[data-topic-status]', root).addEventListener('change', function (e) { filter.status = e.target.value; paint(); });
      root.addEventListener('click', function (e) { var j = e.target.closest('[data-jump]'); if (j) { var h = document.getElementById(j.dataset.jump); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; } var b = e.target.closest('[data-src]'); if (b) { filter.src = b.dataset.src; history.replaceState(history.state, '', '#/topics' + (filter.src === 'dsa' ? '' : '?src=' + filter.src)); paint(); } });
      paint();
    }
  };
})();
