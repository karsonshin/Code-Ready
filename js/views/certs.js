/* Code Ready: Certifications (#/certs, #/certs/:id, #/certs/:id/practice).
   Guides come from data/certs/*.js (OR.certs): the track format (sections, quiz, cards) plus `exam` (official outline,
   domains with weights, tips, plan, labs) and `practice` (original exam-style questions tagged with a domain).
   Practice runs and scores live in drafts['cert:<id>'] so they back up and sync like everything else. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;
  function certs() { return (OR.certs || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); }); }
  function cert(id) { return certs().filter(function (c) { return c.id === id; })[0]; }
  OR.trackCards(certs(), 'certs');

  function rec(id) { return OR.store.get().drafts['cert:' + id] || {}; }
  function saveRec(id, fn) { OR.store.update(function (s) { var r = s.drafts['cert:' + id] = s.drafts['cert:' + id] || {}; fn(r); }); }
  function attempts(id) { var a = rec(id).attempts || {}; return Object.keys(a).sort().map(function (k) { return a[k]; }); }
  function best(id) { return attempts(id).reduce(function (m, a) { return a.total >= 10 ? Math.max(m, Math.round(100 * a.score / a.total)) : m; }, -1); }
  // Per-domain hit rate across every attempt: { domainId: [right, seen] }.
  function domainStats(id) {
    var out = {};
    attempts(id).forEach(function (a) { Object.keys(a.byDomain || {}).forEach(function (d) { var x = out[d] = out[d] || [0, 0]; x[0] += a.byDomain[d][0]; x[1] += a.byDomain[d][1]; }); });
    return out;
  }
  function pct(x) { return x && x[1] ? Math.round(100 * x[0] / x[1]) + '%' : '–'; }
  function shuffle(a) { a = a.slice(); for (var j = a.length - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)), t = a[j]; a[j] = a[r]; a[r] = t; } return a; }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }

  /* ---------- Index ---------- */
  function renderIndex(main) {
    var list = certs(), filter = { status: 'all', query: '' };
    main.innerHTML = '<div class="page csf"><div class="page-head"><div><h1 class="page-title display">Certifications</h1>' +
      '<p class="page-lede">Study guides for the cloud and data certifications, built from each exam’s official skills outline: every objective taught, a practice exam weighted like the real one, a study plan and free hands-on labs.</p></div>' +
      '<a class="btn" href="#/flashcards/certs">' + OR.icon('cards', 'icon-sm') + 'Study the certification cards</a></div>' +
      '<p class="banner">' + OR.icon('info') + '<span>Exam outlines, prices and rules change. Each guide says the date it was checked against the official page; confirm there before you book.</span></p>' +
      '<div class="learn-index-tools"><label class="al-search"><span class="sr-only">Search certification guides</span>' + OR.icon('search', 'icon-sm') + '<input class="input" type="search" data-cert-search placeholder="Search certification guides"></label><label class="field-label">Completion <select class="select select-sm" data-cert-status><option value="all">All</option><option value="todo">Not completed</option><option value="done">Completed</option></select></label></div><p class="muted" data-cert-count aria-live="polite"></p>' +
      '<div class="csf-grid-cards" data-cert-list></div></div>';
    var root = main.firstChild;
    function paint() {
      var words = filter.query.toLowerCase().split(/\s+/).filter(Boolean);
      var shown = list.filter(function (c) {
        return (filter.status === 'all' || (filter.status === 'done') === OR.learningTools.done('cert:' + c.id)) &&
          words.every(function (word) { return (c.title + ' ' + c.blurb + ' ' + ((c.exam || {}).code || '')).toLowerCase().indexOf(word) >= 0; });
      });
      OR.$('[data-cert-count]', root).textContent = shown.length + ' of ' + list.length + ' guides.';
      OR.$('[data-cert-list]', root).innerHTML = shown.length ? shown.map(function (c) {
        var i = list.indexOf(c);
        var b = best(c.id), x = c.exam || {};
        return '<a class="csf-card" href="#/certs/' + c.id + '"><span class="bib-tag cert-ico" aria-hidden="true">' + OR.icon('badge') + '</span><span class="csf-card-body"><strong class="csf-card-title">' + esc(c.title) + '</strong>' +
          '<span class="csf-card-blurb">' + esc(c.blurb) + '</span><span class="csf-card-meta">' + esc(x.provider || '') + ' · ' + (x.domains || []).length + ' domains · ' + (c.practice || []).length + ' practice questions' +
          (OR.learningTools.done('cert:' + c.id) ? ' · Completed' : ' · Not completed') + (b >= 0 ? ' · best practice score ' + b + '%' : '') + '</span></span></a>';
      }).join('') : '<p class="empty">' + (list.length ? 'No guides match those filters.' : 'No guides are loaded yet.') + '</p>';
    }
    OR.$('[data-cert-search]', root).addEventListener('input', OR.debounce(function (e) { filter.query = e.target.value.trim(); paint(); }, 120));
    OR.$('[data-cert-status]', root).addEventListener('change', function (e) { filter.status = e.target.value; paint(); });
    paint();
  }

  /* ---------- A guide ---------- */
  function renderGuide(main, c) {
    var x = c.exam || {}, ds = domainStats(c.id), b = best(c.id);
    var top = '<section class="tp-sec ce-over" id="csf-over" aria-labelledby="ce-h"><h2 class="tp-h" id="ce-h">The exam</h2>' +
      '<p><strong>' + esc(x.name || c.title) + '</strong> · ' + esc(x.provider || '') + ' · <span class="faint">checked ' + esc(x.asOf || '') + '</span></p>' +
      (x.format ? '<div class="prose">' + OR.md(x.format) + '</div>' : '') +
      '<div class="table-wrap"><table class="table"><caption class="sr-only">Exam domains</caption><thead><tr><th scope="col">Domain</th><th scope="col">Weight</th><th scope="col">Your practice</th><th scope="col">Study</th></tr></thead><tbody>' +
      (x.domains || []).map(function (d) {
        return '<tr><th scope="row">' + esc(d.name) + '</th><td class="num">' + esc(d.weight || '') + '</td><td class="num">' + pct(ds[d.id]) + '</td><td>' +
          (d.sections || []).map(function (sid) { var s = c.sections.filter(function (z) { return z.id === sid; })[0]; return s ? '<a href="#/certs/' + c.id + '" data-jump="' + esc(sid) + '">' + esc(s.title) + '</a>' : ''; }).join('<br>') + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="btn-row"><a class="btn btn-primary" href="#/certs/' + c.id + '/practice?n=all">' + OR.icon('mock', 'icon-sm') + 'Full practice exam (' + (c.practice || []).length + ')</a>' +
      '<a class="btn" href="#/certs/' + c.id + '/practice?n=10">' + OR.icon('zap', 'icon-sm') + '10-question drill, weakest domains first</a>' +
      (x.officialUrl ? '<a class="btn btn-ghost" href="' + esc(x.officialUrl) + '" target="_blank" rel="noopener noreferrer">Official exam page' + OR.icon('external', 'icon-sm') + '</a>' : '') + '</div>' +
      (b >= 0 ? '<p class="muted">Best practice score: <strong class="num">' + b + '%</strong> over ' + OR.plural(attempts(c.id).length, 'attempt') + '. Aim for 85% or more on fresh questions before booking (a rule of thumb, not an official bar).</p>' : '') + '</section>';
    function list(id, title, arr) { return arr && arr.length ? '<section class="tp-sec" id="csf-' + id + '" aria-labelledby="csf-h-' + id + '"><h2 class="tp-h" id="csf-h-' + id + '">' + title + '</h2><div class="prose"><ul>' + arr.map(function (m) { return '<li>' + OR.md(m) + '</li>'; }).join('') + '</ul></div></section>' : ''; }
    var extraToc = [], extra = '';
    [['plan', 'Study plan', x.plan], ['tips', 'Exam tips and traps', x.tips], ['labs', 'Free hands-on practice', x.labs]].forEach(function (r) { if (r[2] && r[2].length) { extraToc.push([r[0], r[1]]); extra += list(r[0], r[1], r[2]); } });
    var root = OR.renderTrack(main, c, { href: '#/certs/' + c.id, home: ['Certifications', '#/certs'], n: certs().indexOf(c) + 1, deck: ['certs', 'Certifications'], quizKey: 'cert:' + c.id,
      completionKey: 'cert:' + c.id, top: top, extraToc: [['over', 'The exam', 'top']].concat(extraToc), extra: extra, meta: [['Exam', '<span class="num">' + esc(x.code || '') + '</span>']] });
    root.addEventListener('click', function (e) {
      var a = e.target.closest('[data-jump]'); if (!a) return; e.preventDefault();
      var el = OR.$('#csf-' + a.dataset.jump, root); if (el) el.scrollIntoView({ block: 'start', behavior: OR.reducedMotion() ? 'auto' : 'smooth' });
    });
    return root._diagramCleanup;
  }

  /* ---------- Practice exam ---------- */
  // Picks the questions for a run: all of them shuffled, or n drawn mostly from the weakest domains.
  function pickRun(c, n) {
    var qs = c.practice || [], all = shuffle(range(qs.length));
    if (n === 'all' || +n >= qs.length) return all;
    var ds = domainStats(c.id), rate = function (i) { var d = ds[qs[i].domain]; return d && d[1] ? d[0] / d[1] : 0.5; };
    var seen = rec(c.id).seen || {};
    all.sort(function (a, b) { return (seen[a] || 0) - (seen[b] || 0) || rate(a) - rate(b); });   // unseen first, then weakest domain
    return all.slice(0, +n || 10);
  }
  function renderPractice(main, c, ctx) {
    var qs = c.practice || [], r = rec(c.id).run;
    var want = (ctx.query && ctx.query.n) || 'all';
    if (!r || r.done || (r.n !== want && !Object.keys(r.picks || {}).length)) {
      var ids = pickRun(c, want), order = {};
      ids.forEach(function (i) { order[i] = shuffle(range(qs[i].choices.length)); });
      r = { n: want, ids: ids, order: order, picks: {}, flags: {}, i: 0, start: Date.now() };
      saveRec(c.id, function (x) { x.run = r; });
    }
    function put(fn) { saveRec(c.id, function (x) { fn(x.run); r = x.run; }); }
    var host;
    main.innerHTML = '<div class="page ce-ex"><div class="page-head"><div><p class="eyebrow"><a href="#/certs/' + c.id + '">' + esc((c.exam || {}).code || c.title) + '</a></p><h1 class="page-title display">Practice exam</h1>' +
      '<p class="page-lede">' + OR.plural(r.ids.length, 'question') + '. Answer, flag anything you want to revisit, then submit to see your score by domain with every explanation.</p></div></div><div id="ce-host"></div></div>';
    host = OR.$('#ce-host', main);
    function paintQ() {
      var qi = r.ids[r.i], q = qs[qi], ord = r.order[qi], pick = r.picks[qi];
      var answered = Object.keys(r.picks).length;
      host.innerHTML = '<div class="ce-bar"><span class="num">Question ' + (r.i + 1) + ' of ' + r.ids.length + '</span><span class="faint num">' + answered + ' answered</span>' +
        '<div class="ce-dots" role="group" aria-label="Jump to a question">' + r.ids.map(function (id, k) {
          return '<button type="button" class="ce-dot' + (k === r.i ? ' is-cur' : '') + (r.picks[id] != null ? ' is-done' : '') + (r.flags[id] ? ' is-flag' : '') + '" data-go="' + k + '" aria-label="Question ' + (k + 1) + '">' + (k + 1) + '</button>';
        }).join('') + '</div></div>' +
        '<article class="ce-q"><div class="prose">' + OR.md(q.q) + '</div><div class="ce-choices" role="radiogroup" aria-label="Choices">' + ord.map(function (ci, k) {
          return '<button type="button" role="radio" class="ce-choice" aria-checked="' + (pick === ci) + '" data-pick="' + ci + '"><span class="ce-key">' + 'ABCDEFG'[k] + '</span><span class="prose">' + OR.inline(q.choices[ci]) + '</span></button>';
        }).join('') + '</div></article>' +
        '<div class="btn-row ce-nav"><button class="btn" type="button" data-act="prev"' + (r.i ? '' : ' disabled') + '>' + OR.icon('chevron-left', 'icon-sm') + 'Back</button>' +
        '<button class="btn btn-ghost" type="button" data-act="flag" aria-pressed="' + !!r.flags[qi] + '">' + OR.icon('flag', 'icon-sm') + (r.flags[qi] ? 'Flagged' : 'Flag') + '</button>' +
        (r.i < r.ids.length - 1 ? '<button class="btn btn-primary" type="button" data-act="next">Next' + OR.icon('chevron-right', 'icon-sm') + '</button>' : '') +
        '<button class="btn' + (r.i === r.ids.length - 1 ? ' btn-primary' : '') + '" type="button" data-act="submit">Submit</button>' +
        '<button class="btn btn-ghost" type="button" data-act="restart">Start over</button></div>';
    }
    function submit() {
      var score = 0, byDomain = {};
      r.ids.forEach(function (qi) { var q = qs[qi], ok = r.picks[qi] === q.answer, d = byDomain[q.domain] = byDomain[q.domain] || [0, 0]; d[1]++; if (ok) { d[0]++; score++; } });
      var at = Date.now();
      saveRec(c.id, function (x) {
        x.run.done = true; x.attempts = x.attempts || {}; x.attempts[at] = { at: at, score: score, total: r.ids.length, byDomain: byDomain, min: Math.round((at - r.start) / 60000) };
        x.seen = x.seen || {}; r.ids.forEach(function (qi) { x.seen[qi] = (x.seen[qi] || 0) + 1; });
      });
      OR.store.logMinutes(OR.today(), Math.min(120, (at - r.start) / 60000));
      paintResult(score, byDomain);
    }
    function paintResult(score, byDomain) {
      var doms = (c.exam || {}).domains || [], p = Math.round(100 * score / r.ids.length);
      host.innerHTML = '<section class="ce-result"><p class="ce-score display num">' + p + '%</p><p>' + score + ' of ' + r.ids.length + ' right.</p>' +
        '<div class="table-wrap"><table class="table"><caption class="sr-only">Score by domain</caption><thead><tr><th scope="col">Domain</th><th scope="col">This run</th></tr></thead><tbody>' +
        doms.filter(function (d) { return byDomain[d.id]; }).map(function (d) { return '<tr><th scope="row">' + esc(d.name) + '</th><td class="num">' + byDomain[d.id][0] + ' / ' + byDomain[d.id][1] + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<div class="btn-row"><a class="btn btn-primary" href="#/certs/' + c.id + '/practice?n=10">Another drill</a><a class="btn" href="#/certs/' + c.id + '">Back to the guide</a></div>' +
        '<h2 class="section-title">Review</h2>' + r.ids.map(function (qi, k) {
          var q = qs[qi], ok = r.picks[qi] === q.answer;
          return '<details class="tp-card ce-rev"' + (ok ? '' : ' open') + '><summary>' + OR.icon(ok ? 'check' : 'x', 'icon-sm') + ' ' + (k + 1) + '. ' + OR.inline(String(q.q).split('\n')[0].slice(0, 160)) + '</summary><div class="prose">' + OR.md(q.q) +
            '<ul class="ce-marks">' + r.order[qi].map(function (ci) {
              return '<li class="' + (ci === q.answer ? 'is-right' : 'is-wrong') + (r.picks[qi] === ci ? ' is-picked' : '') + '"><span class="sr-only">' + (ci === q.answer ? 'Right: ' : 'Wrong: ') + '</span>' + OR.inline(q.choices[ci]) + '</li>';
            }).join('') + '</ul>' + (r.picks[qi] == null ? '<p class="faint">Not answered.</p>' : '') + OR.md(q.explain) + (ok ? '' : OR.askWhyButton(q.q, q.choices[q.answer], q.explain, q.choices[r.picks[qi]])) + '</div></details>';
        }).join('') + '</section>';
      host.scrollIntoView({ block: 'start' });
    }
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pick],[data-act],[data-go]'); if (!b) return;
      var qi = r.ids[r.i];
      if (b.dataset.pick != null) { var v = +b.dataset.pick; put(function (x) { x.picks[qi] = v; }); paintQ(); return; }
      if (b.dataset.go != null) { var g = +b.dataset.go; put(function (x) { x.i = g; }); paintQ(); return; }
      var a = b.dataset.act;
      if (a === 'prev' || a === 'next') { put(function (x) { x.i += a === 'next' ? 1 : -1; }); paintQ(); }
      else if (a === 'flag') { put(function (x) { x.flags[qi] = !x.flags[qi]; }); paintQ(); }
      else if (a === 'restart') { saveRec(c.id, function (x) { delete x.run; }); renderPractice(main, c, ctx); }
      else if (a === 'submit') {
        var left = r.ids.length - Object.keys(r.picks).length;
        if (!left) submit(); else OR.confirm({ title: 'Submit with ' + OR.plural(left, 'question') + ' unanswered?', body: 'Unanswered questions count as wrong.', ok: 'Submit' }).then(function (y) { if (y) submit(); });
      }
    });
    paintQ();
  }

  OR.views.certs = {
    title: function (ctx) { var c = cert(ctx.params.id); return c ? (ctx.params.mode ? 'Practice: ' : '') + c.title : 'Certifications'; },
    render: function (main, ctx) {
      var id = ctx.params.id; if (!id) return renderIndex(main);
      var c = cert(id);
      if (!c) { main.innerHTML = '<div class="page empty"><h1 class="empty-title display">No guide called “' + esc(id) + '”</h1><a class="btn btn-primary" href="#/certs">All certifications</a></div>'; return; }
      if (ctx.params.mode === 'practice') return renderPractice(main, c, ctx);
      return renderGuide(main, c);
    }
  };

  OR.addSearch(function () {
    var out = [{ group: 'Certifications', title: 'Certifications', sub: 'All guides', icon: 'badge', href: '#/certs' }];
    certs().forEach(function (c) {
      var code = (c.exam || {}).code || '';
      out.push({ group: 'Certifications', title: c.title, sub: code, icon: 'badge', href: '#/certs/' + c.id, keywords: code + ' ' + c.blurb });
      out.push({ group: 'Certifications', title: 'Practice exam: ' + code, sub: c.title, icon: 'mock', href: '#/certs/' + c.id + '/practice?n=all', keywords: 'practice test exam ' + code });
      c.sections.forEach(function (s) { out.push({ group: 'Certifications', title: s.title, sub: code, icon: 'badge', href: '#/certs/' + c.id }); });
    });
    return out;
  });
})();
