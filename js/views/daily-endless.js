/* Code Ready: Daily Signal, unlimited practice (#/daily/practice). Do as many questions as you like; your answered and correct
   totals are kept per question type. Sources: every lesson quiz (multiple choice), data/drill.js (syntax, code output, fill in the
   missing code or SQL, typed short answers), the concept index (type the term for a definition) and short flashcards (type the answer). */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;
  var TYPES = [['all', 'Everything'], ['mc', 'Multiple choice'], ['syntax', 'Syntax'], ['output', 'Code output'], ['fill', 'Fill in the code'], ['typed', 'Typed answer']];
  var LABEL = { mc: 'Multiple choice', syntax: 'Syntax', output: 'Code output', fill: 'Fill in the code', typed: 'Typed answer' };
  var bank = null, session = { n: 0, ok: 0, streak: 0, best: 0 }, run = null;

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function norm(s) { return String(s).toLowerCase().replace(/[\s'’"`.,;:!?]+/g, '').replace(/^(an?|the)(?=[a-z])/, ''); }
  function valid(q) { return q && typeof q.q === 'string' && Array.isArray(q.choices) && q.choices.length >= 2 && typeof q.answer === 'number' && q.answer >= 0 && q.answer < q.choices.length; }

  function build() {
    if (bank) return bank; bank = [];
    [['topic', OR.topics], ['cs', OR.cs], ['theory', OR.theory], ['cert', OR.certs], ['skill', OR.skills], ['gened', OR.gened]].forEach(function (g) {
      (g[1] || []).forEach(function (item) {
        (item.quiz || item.questions || []).forEach(function (q, i) {
          if (valid(q)) bank.push({ id: g[0] + ':' + item.id + ':' + i, t: 'mc', q: q.q, code: q.code, lang: q.lang, choices: q.choices, answer: q.answer, explain: q.explain || '', owner: item.title });
        });
      });
    });
    (OR.drill || []).forEach(function (d) {
      var o = Object.assign({}, d); if (d.t === 'syntax' || d.t === 'output') { o.owner = d.lang ? d.lang.toUpperCase() : ''; } else o.owner = d.lang ? d.lang.toUpperCase() : 'Short answer';
      bank.push(o);
    });
    (OR.glossary || []).forEach(function (r) {
      var term = r[1], def = r[3], x = r[6] || {};
      if (!term || !def || term.split(/\s+/).length > 3 || def.length > 220 || norm(def).indexOf(norm(term)) >= 0) return;
      bank.push({ id: 'term:' + r[0], t: 'typed', q: 'Which term is this? “' + def + '”', accept: [term].concat(x.aka ? x.aka.split(',') : []), explain: '**' + term + '.** ' + (r[4] || ''), owner: 'Concept index' });
    });
    (OR.flashcards || []).forEach(function (c) {
      if (!c || typeof c.front !== 'string' || typeof c.back !== 'string' || c.back.length > 36 || /\n|[.;]/.test(c.back) || c.front.length > 160) return;
      bank.push({ id: 'card:' + c.id, t: 'typed', q: c.front, accept: [c.back], explain: c.back, owner: 'Flashcards' });
    });
    return bank;
  }
  function totals() { var d = OR.store.get().drafts.dailyEndless; return d && typeof d === 'object' ? d : {}; }
  function record(type, ok) {
    OR.store.update(function (s) {
      var d = s.drafts.dailyEndless = s.drafts.dailyEndless || {}; d.answered = (d.answered || 0) + 1; d.correct = (d.correct || 0) + (ok ? 1 : 0);
      var b = d.byType = d.byType || {}, r = b[type] = b[type] || [0, 0]; r[0] += ok ? 1 : 0; r[1]++;
      if (session.best > (d.bestStreak || 0)) d.bestStreak = session.best;
    });
  }
  // Questions marked "I don't know" (drafts.dailyEndless.unknown, snapshots keyed by question id) come back about one time in four.
  function unknown() { var u = totals().unknown; return u && typeof u === 'object' ? u : {}; }
  function nextQ() {
    var back = Object.keys(unknown()).filter(function (id) { var q = unknown()[id]; return (!run.q || q.id !== run.q.id) && (run.type === 'all' || q.t === run.type); });
    if (back.length && Math.random() < 0.25) return unknown()[back[Math.floor(Math.random() * back.length)]];
    if (!run.queue.length) run.queue = shuffle(build().filter(function (q) { return run.type === 'all' || q.t === run.type || (run.type === 'mc' && false); }));
    return run.queue.pop();
  }
  function check(q, val) {
    if (q.accept) { var v = norm(val); return v !== '' && q.accept.some(function (a) { return norm(a) === v; }); }
    return +val === q.answer;
  }
  function body(q, st) {
    var h = '<article class="daily-question"><p class="eyebrow">' + esc(LABEL[q.t]) + (q.owner ? ' · ' + esc(q.owner) : '') + '</p><h1 class="display">' + OR.md(q.q) + '</h1>';
    if (q.code) h += q.t === 'fill' || q.t === 'output' ? '<pre class="md-code"><code>' + esc(q.code) + '</code></pre>' : OR.codeBlock(q.code, { lang: q.lang || 'py' });
    if (q.accept) {
      h += '<form class="daily-type" data-type-form><label class="sr-only" for="de-ans">Your answer</label><input class="input mono" id="de-ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type your answer"' + (st ? ' value="' + esc(st.val) + '" disabled' : '') + '>' +
        (st ? '' : '<button class="btn btn-primary" type="submit">Check</button><button class="btn btn-ghost" type="button" data-skip>I don’t know</button>') + '</form>';
    } else {
      h += '<div class="daily-choices">' + q.choices.map(function (c, n) {
        var cls = !st ? '' : n === q.answer ? ' is-right' : n === +st.val ? ' is-wrong' : '';
        return '<button class="daily-choice' + cls + '" type="button" data-choice="' + n + '"' + (st ? ' disabled' : '') + '>' + (q.t === 'syntax' || q.t === 'output' ? '<code>' + esc(c) + '</code>' : OR.md(c)) + '</button>';
      }).join('') + '</div>' + (st ? '' : '<p class="de-skip"><button class="btn btn-ghost" type="button" data-skip>I don’t know</button></p>');
    }
    if (st) h += '<div class="daily-feedback" role="status"><strong>' + (st.ok ? 'Correct.' : st.skipped ? 'No problem, here is the answer.' : 'Not quite.') + '</strong>' + (q.accept && !st.ok ? '<p>Accepted: <code>' + esc(q.accept[0]) + '</code></p>' : '') + '<p>' + OR.md(q.explain || (q.choices ? q.choices[q.answer] : '')) + '</p>' + (st.skipped ? '<p class="faint">Saved to your review bank. It comes back here, and in the Daily check-in, until you get it right.</p>' : st.cleared ? '<p class="faint">Out of your review bank. Nice.</p>' : '') + '<button class="btn btn-primary" type="button" data-next autofocus>Next question</button></div>';
    return h + '</article>';
  }
  function paint(main, q, st) {
    var d = totals(), pct = session.n ? Math.round(100 * session.ok / session.n) : 0, all = d.answered ? Math.round(100 * d.correct / d.answered) : 0;
    main.innerHTML = '<div class="page daily"><header class="daily-game-head"><a href="#/daily">Back to Daily Signal</a><span class="chip">' + build().length + ' questions in the bank</span></header>' +
      '<div class="de-stats" role="status" aria-live="polite"><div><b class="num">' + session.n + '</b><span>this session</span></div><div><b class="num">' + session.ok + '</b><span>correct</span></div><div><b class="num">' + pct + '%</b><span>score</span></div><div><b class="num">' + session.streak + '</b><span>streak (best ' + session.best + ')</span></div>' +
      '<div class="de-all"><b class="num">' + (d.answered || 0) + '</b><span>all time · ' + all + '% right</span></div></div>' +
      '<div class="seg de-types" role="group" aria-label="Question type">' + TYPES.map(function (t) { return '<button type="button" data-type="' + t[0] + '" aria-pressed="' + (run.type === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      body(q, st) + '<p class="faint de-foot"><button class="btn btn-ghost btn-sm" type="button" data-reset-session>Reset session</button> <button class="btn btn-ghost btn-sm" type="button" data-reset-all>Reset all-time totals</button></p></div>';
    var inp = OR.$('#de-ans', main); if (inp && !st) inp.focus({ preventScroll: true });
    var nx = OR.$('[data-next]', main); if (nx) nx.focus({ preventScroll: true });
  }
  function answer(main, q, val, skipped) {
    var ok = !skipped && check(q, val);
    session.n++; if (ok) { session.ok++; session.streak++; if (session.streak > session.best) session.best = session.streak; } else session.streak = 0;
    record(q.t, ok); OR.store.logActivity && OR.store.logActivity('quiz', 1);
    var cleared = ok && !!unknown()[q.id];
    if (skipped || cleared) OR.store.update(function (s) {
      var d = s.drafts.dailyEndless = s.drafts.dailyEndless || {}, u = d.unknown = d.unknown || {};
      if (skipped) { u[q.id] = Object.assign({}, q, { at: Date.now() }); var ids = Object.keys(u); if (ids.length > 300) delete u[ids.sort(function (a, b) { return u[a].at - u[b].at; })[0]]; } else delete u[q.id];
    });
    run.state = { val: skipped ? '' : val, ok: ok, skipped: !!skipped, cleared: cleared }; paint(main, q, run.state);
  }
  function render(main) {
    run = { type: 'all', queue: [], q: null, state: null };
    if (!build().length) { main.innerHTML = '<div class="page empty"><h1 class="empty-title display">No questions loaded</h1></div>'; return; }
    run.q = nextQ(); paint(main, run.q, null);
    main.addEventListener('click', onClick); main.addEventListener('submit', onSubmit);
    function onClick(e) {
      var t = e.target.closest('[data-type],[data-choice],[data-next],[data-skip],[data-reset-session],[data-reset-all]'); if (!t || !main.contains(t)) return;
      if (t.dataset.type) { run.type = t.dataset.type; run.queue = []; run.q = nextQ(); run.state = null; paint(main, run.q, null); }
      else if (t.dataset.choice != null && !run.state) answer(main, run.q, t.dataset.choice);
      else if (t.hasAttribute('data-skip') && !run.state) answer(main, run.q, '', true);
      else if (t.hasAttribute('data-next')) { run.q = nextQ(); run.state = null; paint(main, run.q, null); }
      else if (t.hasAttribute('data-reset-session')) { session = { n: 0, ok: 0, streak: 0, best: 0 }; paint(main, run.q, run.state); }
      else if (t.hasAttribute('data-reset-all')) OR.confirm({ title: 'Reset all-time totals?', body: 'Your answered and correct counts for unlimited practice go back to zero.', ok: 'Reset', danger: true }).then(function (ok) { if (ok) { OR.store.update(function (s) { var u = (s.drafts.dailyEndless || {}).unknown; delete s.drafts.dailyEndless; if (u) s.drafts.dailyEndless = { unknown: u }; }); paint(main, run.q, run.state); } });
    }
    function onSubmit(e) { if (!e.target.matches('[data-type-form]')) return; e.preventDefault(); if (run.state) return; answer(main, run.q, OR.$('#de-ans', main).value); }
    function onKey(e) { if (e.key === 'Enter' && run.state && !/^(BUTTON|INPUT|TEXTAREA)$/.test(e.target.tagName)) { run.q = nextQ(); run.state = null; paint(main, run.q, null); } }
    document.addEventListener('keydown', onKey);
    return function () { main.removeEventListener('click', onClick); main.removeEventListener('submit', onSubmit); document.removeEventListener('keydown', onKey); };
  }
  OR.dailyPractice = render;
})();
