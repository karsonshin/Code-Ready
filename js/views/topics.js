/* Offer Ready: Topics index (#/topics), the owner's pick "Season lanes" (2026-10-02).
   One lane per phase in plan order, with each phase's week range; a row fills as its mastery grows. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;

  OR.views.topics = {
    title: function () { return 'Topics'; },
    render: function (main) {
      var plan = OR.plan.ensure(), weeks = {}, lanes = {}, filter = { status: 'all', query: '' };
      if (plan) plan.weeks.forEach(function (w) { var r = weeks[w.phase] = weeks[w.phase] || { a: w.n, b: w.n }; r.b = w.n; });
      OR.curriculum.forEach(function (t, k) { (lanes[t.phase] = lanes[t.phase] || []).push({ t: t, n: k + 1 }); });

      main.innerHTML = '<div class="page"><div class="page-head"><div><h1 class="page-title display">Topics</h1>' +
        '<p class="page-lede">All ' + OR.curriculum.length + ' topics in the order your plan teaches them, one lane per phase. A row fills as you learn, practice and master it.</p></div>' +
        '<p class="lane-legend"><span><i data-level="learning"></i>Learning</span><span><i data-level="practicing"></i>Practicing</span><span><i data-level="mastered"></i>Mastered</span></p></div>' +
        '<div class="learn-index-tools"><label class="al-search"><span class="sr-only">Search topics</span>' + OR.icon('search', 'icon-sm') + '<input class="input" type="search" data-topic-search placeholder="Search topics"></label><label class="field-label">Completion <select class="select select-sm" data-topic-status><option value="all">All</option><option value="todo">Not completed</option><option value="done">Completed</option></select></label></div><p class="muted" data-topic-count aria-live="polite"></p><div class="lanes" data-topic-lanes></div></div>';
      var root = main.firstChild;
      function paint() {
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
      paint();
    }
  };
})();
