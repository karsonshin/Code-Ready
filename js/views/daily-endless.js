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
  function record(type, owner, ok) {
    OR.store.update(function (s) {
      var d = s.drafts.dailyEndless = s.drafts.dailyEndless || {}; d.answered = (d.answered || 0) + 1; d.correct = (d.correct || 0) + (ok ? 1 : 0);
      var b = d.byType = d.byType || {}, r = b[type] = b[type] || [0, 0]; r[0] += ok ? 1 : 0; r[1]++;
      var o = d.byTopic = d.byTopic || {}, t = o[owner] = o[owner] || [0, 0]; t[0] += ok ? 1 : 0; t[1]++;
      if (session.best > (d.bestStreak || 0)) d.bestStreak = session.best;
    });
  }
  // "I was right": the answer was already counted as wrong, so move it to the right column.
  function recount(type, owner) {
    OR.store.update(function (s) {
      var d = s.drafts.dailyEndless; if (!d) return;
      d.correct = (d.correct || 0) + 1;
      if (d.byType && d.byType[type]) d.byType[type][0]++;
      if (d.byTopic && d.byTopic[owner]) d.byTopic[owner][0]++;
      if (session.best > (d.bestStreak || 0)) d.bestStreak = session.best;
    });
  }
  // Put a question in the review bank, or take it out.
  function bankSet(q, keep) {
    OR.store.update(function (s) {
      var d = s.drafts.dailyEndless = s.drafts.dailyEndless || {}, u = d.unknown = d.unknown || {};
      if (!keep) { delete u[q.id]; return; }
      u[q.id] = Object.assign({}, q, { at: Date.now() });
      var ids = Object.keys(u); if (ids.length > 300) delete u[ids.sort(function (a, b) { return u[a].at - u[b].at; })[0]];
    });
  }
  function celebrate(n) {
    if (n !== 5 && n !== 10 && n % 25 !== 0) return;
    OR.toast(n + ' in a row!', { tone: 'ok' });
    if (navigator.vibrate) navigator.vibrate(n >= 25 ? [60, 40, 60, 40, 120] : [40, 40, 80]);
    var box = document.createElement('div'); box.className = 'de-burst'; box.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 24; i++) { var bit = document.createElement('i'); bit.style.setProperty('--a', i * 15 + 'deg'); bit.style.setProperty('--d', (90 + (i % 3) * 40) + 'px'); box.appendChild(bit); }
    document.body.appendChild(box); setTimeout(function () { box.remove(); }, 1000);
  }
  // Weakest topics first; needs 3 answers before a topic counts.
  function weakHTML() {
    var by = totals().byTopic || {}, names = Object.keys(by).filter(function (k) { return k && by[k][1] >= 3 && by[k][0] < by[k][1]; });
    names.sort(function (a, b) { return by[a][0] / by[a][1] - by[b][0] / by[b][1] || by[b][1] - by[a][1]; });
    var types = totals().byType || {};
    var rows = names.slice(0, 5).map(function (k) {
      return '<li><span>' + esc(k) + '</span><span class="num">' + Math.round(100 * by[k][0] / by[k][1]) + '% of ' + by[k][1] + '</span><button class="btn btn-sm" type="button" data-drill="' + esc(k) + '">Drill</button></li>';
    }).join('');
    var byType = Object.keys(types).filter(function (k) { return LABEL[k]; }).map(function (k) { return LABEL[k] + ' ' + Math.round(100 * types[k][0] / types[k][1]) + '%'; }).join(' · ');
    return '<details class="tp-card de-weak"' + (run.weakOpen ? ' open' : '') + '><summary>Weak spots</summary>' +
      (rows ? '<ul>' + rows + '</ul>' : '<p class="faint">Nothing stands out yet. A topic shows up once you have answered 3 of its questions and missed one.</p>') +
      (byType ? '<p class="faint">' + esc(byType) + '</p>' : '') + '</details>';
  }
  function confidenceOn() { return totals().confidence !== false; }
  // Questions marked "I don't know" or answered wrong (drafts.dailyEndless.unknown, snapshots keyed by question id) come back about one time in four.
  function unknown() { var u = totals().unknown; return u && typeof u === 'object' ? u : {}; }
  function nextQ() {
    var back = Object.keys(unknown()).filter(function (id) { var q = unknown()[id]; return (!run.q || q.id !== run.q.id) && matches(q); });
    if (back.length && Math.random() < 0.25) return unknown()[back[Math.floor(Math.random() * back.length)]];
    if (!run.queue.length) run.queue = shuffle(build().filter(matches));
    return run.queue.pop();
  }
  function matches(q) { return run.topic ? q.owner === run.topic : run.type === 'all' || q.t === run.type; }
  // Draw a question and fix its on-screen choice order (authors mostly list the right answer first).
  function draw() {
    run.q = nextQ(); run.state = null; run.pending = null;
    run.order = run.q && run.q.choices ? shuffle(run.q.choices.map(function (c, n) { return n; })) : null;
  }
  function check(q, val) {
    if (q.accept) { var v = norm(val); return v !== '' && q.accept.some(function (a) { return norm(a) === v; }); }
    return +val === q.answer;
  }
  function body(q, st) {
    var held = !st && run.pending != null, lock = st || held, val = st ? st.val : run.pending;
    var h = '<article class="daily-question"><p class="eyebrow">' + esc(LABEL[q.t]) + (q.owner ? ' · ' + esc(q.owner) : '') + '</p><h1 class="display">' + OR.md(q.q) + '</h1>';
    if (q.code) h += q.t === 'fill' || q.t === 'output' ? '<pre class="md-code"><code>' + esc(q.code) + '</code></pre>' : OR.codeBlock(q.code, { lang: q.lang || 'py' });
    if (q.accept) {
      h += '<form class="daily-type" data-type-form><label class="sr-only" for="de-ans">Your answer</label><input class="input mono" id="de-ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type your answer"' + (lock ? ' value="' + esc(val) + '" disabled' : '') + '>' +
        (lock ? '' : '<button class="btn btn-primary" type="submit">Check</button><button class="btn btn-ghost" type="button" data-skip>I don’t know</button>') + '</form>';
    } else {
      h += '<div class="daily-choices">' + run.order.map(function (n) {
        var c = q.choices[n], mine = lock && val !== '' && n === +val;
        var cls = (st ? (n === q.answer ? ' is-right' : ' is-wrong') : '') + (mine ? ' is-picked' : '');
        return '<button class="daily-choice' + cls + '" type="button" data-choice="' + n + '"' + (lock ? ' disabled' : '') + '>' + (q.t === 'syntax' || q.t === 'output' ? '<code>' + esc(c) + '</code>' : OR.md(c)) + '</button>';
      }).join('') + '</div>' + (lock ? '' : '<p class="de-skip"><button class="btn btn-ghost" type="button" data-skip>I don’t know</button></p>');
    }
    if (held) h += '<div class="daily-feedback de-conf" role="group" aria-label="How sure are you?"><strong>How sure are you?</strong><div class="btn-row"><button class="btn btn-primary" type="button" data-conf="sure">I’m sure</button><button class="btn" type="button" data-conf="guess">Just guessing</button></div></div>';
    if (st) {
      var note = st.ok ? (st.guess ? 'Lucky guess. It goes to your review bank so you can lock it in.' : st.cleared ? 'Out of your review bank. Nice.' : '')
        : (st.sure ? 'You felt sure about this one, so give the explanation a second read. ' : '') + 'Saved to your review bank. It comes back here' + (q.choices ? ', and in the Daily check-in,' : '') + ' until you get it right.';
      h += '<div class="daily-feedback" role="status"><strong>' + (st.ok ? (st.overridden ? 'Marked as right.' : 'Correct.') : st.skipped ? 'No problem, here is the answer.' : 'Not quite.') + '</strong>' + (q.accept && (!st.ok || st.overridden) ? '<p>Accepted: <code>' + esc(q.accept[0]) + '</code></p>' : '') + '<p>' + OR.md(q.explain || (q.choices ? q.choices[q.answer] : '')) + '</p>' + (note ? '<p class="faint">' + note + '</p>' : '') +
        '<div class="btn-row">' + (q.accept && !st.ok && !st.skipped ? '<button class="btn" type="button" data-override>' + OR.icon('check', 'icon-sm') + 'I was right</button>' : '') +
        (st.ok ? '' : OR.askWhyButton(q.q, q.accept ? q.accept[0] : q.choices[q.answer])) + '</div><button class="btn btn-primary de-next" type="button" data-next>Next question</button></div>';
    }
    return h + '</article>';
  }
  function paint(main, q, st) {
    var d = totals(), pct = session.n ? Math.round(100 * session.ok / session.n) : 0, all = d.answered ? Math.round(100 * d.correct / d.answered) : 0;
    main.innerHTML = '<div class="page daily"><header class="daily-game-head"><a href="#/daily">Back to Daily Signal</a><span class="chip">' + build().length + ' questions in the bank</span></header>' +
      '<div class="de-stats" role="status" aria-live="polite"><div><b class="num">' + session.n + '</b><span>this session</span></div><div><b class="num">' + session.ok + '</b><span>correct</span></div><div><b class="num">' + pct + '%</b><span>score</span></div><div><b class="num">' + session.streak + '</b><span>streak (best ' + session.best + ')</span></div>' +
      '<div class="de-all"><b class="num">' + (d.answered || 0) + '</b><span>all time · ' + all + '% right</span></div></div>' +
      '<div class="seg de-types" role="group" aria-label="Question type">' + TYPES.map(function (t) { return '<button type="button" data-type="' + t[0] + '" aria-pressed="' + (!run.topic && run.type === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      '<p class="de-opts"><button class="btn btn-ghost btn-sm" type="button" data-confidence aria-pressed="' + confidenceOn() + '">Confidence check: ' + (confidenceOn() ? 'on' : 'off') + '</button>' +
      (run.topic ? '<button class="chip" type="button" data-type="all">Drilling ' + esc(run.topic) + ' ' + OR.icon('x', 'icon-sm') + '<span class="sr-only">Stop</span></button>' : '') + '</p>' +
      body(q, st) + weakHTML() + '<p class="faint de-foot"><button class="btn btn-ghost btn-sm" type="button" data-reset-session>Reset session</button> <button class="btn btn-ghost btn-sm" type="button" data-reset-all>Reset all-time totals</button></p></div>';
    var inp = OR.$('#de-ans', main); if (inp && !st && run.pending == null) inp.focus({ preventScroll: true });
    var nx = OR.$('[data-next], [data-conf]', main); if (nx) nx.focus({ preventScroll: true });
    var w = OR.$('.de-weak', main); w.addEventListener('toggle', function () { run.weakOpen = w.open; });
  }
  function answer(main, q, val, skipped, conf) {
    var ok = !skipped && check(q, val), guess = conf === 'guess', prev = session.streak;
    session.n++; if (ok) { session.ok++; session.streak++; if (session.streak > session.best) session.best = session.streak; } else session.streak = 0;
    record(q.t, q.owner, ok); OR.store.logActivity && OR.store.logActivity('quiz', 1);
    var keep = !ok || guess, cleared = !keep && !!unknown()[q.id];
    if (keep || cleared) bankSet(q, keep);
    run.pending = null;
    run.state = { val: skipped ? '' : val, ok: ok, skipped: !!skipped, cleared: cleared, guess: ok && guess, sure: !ok && conf === 'sure', prev: prev };
    paint(main, run.q, run.state);
    if (ok) celebrate(session.streak);
  }
  function override(main) {
    var st = run.state; st.ok = true; st.overridden = true; st.sure = false;
    session.ok++; session.streak = st.prev + 1; if (session.streak > session.best) session.best = session.streak;
    recount(run.q.t, run.q.owner); bankSet(run.q, false);
    paint(main, run.q, st); celebrate(session.streak);
  }
  // With the confidence check on, the pick is held until you say how sure you are.
  function submit(main, val) {
    if (!confidenceOn()) return answer(main, run.q, val);
    run.pending = val; paint(main, run.q, null);
  }
  function render(main) {
    run = { type: 'all', topic: '', queue: [], q: null, state: null, pending: null };
    if (!build().length) { main.innerHTML = '<div class="page empty"><h1 class="empty-title display">No questions loaded</h1></div>'; return; }
    draw(); paint(main, run.q, null);
    main.addEventListener('click', onClick); main.addEventListener('submit', onSubmit);
    function next() { draw(); paint(main, run.q, null); }
    function restart(type, topic) { run.type = type; run.topic = topic; run.queue = []; next(); }
    function onClick(e) {
      var t = e.target.closest('[data-type],[data-drill],[data-choice],[data-conf],[data-confidence],[data-override],[data-next],[data-skip],[data-reset-session],[data-reset-all]'); if (!t || !main.contains(t)) return;
      if (t.dataset.type) restart(t.dataset.type, '');
      else if (t.dataset.drill != null) { restart('all', t.dataset.drill); window.scrollTo(0, 0); }
      else if (t.dataset.choice != null && !run.state && run.pending == null) submit(main, t.dataset.choice);
      else if (t.dataset.conf && run.pending != null) answer(main, run.q, run.pending, false, t.dataset.conf);
      else if (t.hasAttribute('data-confidence')) { var on = !confidenceOn(); OR.store.update(function (s) { (s.drafts.dailyEndless = s.drafts.dailyEndless || {}).confidence = on; }); if (!on && run.pending != null) answer(main, run.q, run.pending); else paint(main, run.q, run.state); }
      else if (t.hasAttribute('data-override') && run.state && !run.state.ok) override(main);
      else if (t.hasAttribute('data-skip') && !run.state) answer(main, run.q, '', true);
      else if (t.hasAttribute('data-next')) next();
      else if (t.hasAttribute('data-reset-session')) { session = { n: 0, ok: 0, streak: 0, best: 0 }; paint(main, run.q, run.state); }
      else if (t.hasAttribute('data-reset-all')) OR.confirm({ title: 'Reset all-time totals?', body: 'Your answered and correct counts and weak spots for unlimited practice go back to zero. The review bank stays.', ok: 'Reset', danger: true }).then(function (ok) { if (ok) { OR.store.update(function (s) { var d = s.drafts.dailyEndless || {}; s.drafts.dailyEndless = { unknown: d.unknown || {}, confidence: d.confidence }; }); paint(main, run.q, run.state); } });
    }
    function onSubmit(e) { if (!e.target.matches('[data-type-form]')) return; e.preventDefault(); var v = OR.$('#de-ans', main).value; if (run.state || run.pending != null || !v.trim()) return; submit(main, v); }
    function onKey(e) { if (e.key === 'Enter' && run.state && !/^(BUTTON|INPUT|TEXTAREA|SUMMARY|A)$/.test(e.target.tagName)) next(); }
    document.addEventListener('keydown', onKey);
    return function () { main.removeEventListener('click', onClick); main.removeEventListener('submit', onSubmit); document.removeEventListener('keydown', onKey); };
  }
  OR.dailyPractice = render;
})();
