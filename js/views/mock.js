/* Code Ready: Mock interview room (#/mock). A 45-minute timed session with five phases, a problem picked from
   your weakest topic (or any medium), and a self-scoring rubric. The running session lives in drafts['mock:run']
   so a reload keeps the clock; finished sessions go to store.mocks (date, lc, scores, total out of 20). */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc, KEY = 'mock:run';
  var PHASES = [
    { id: 'clarify', name: 'Clarify', min: 5, say: 'Restate the problem. Ask about input size, duplicates, empty input, and what to return. Write two examples.' },
    { id: 'approach', name: 'Approach', min: 7, say: 'Start with brute force and its cost, then improve. Name the pattern. Get a nod from the interviewer before coding.' },
    { id: 'code', name: 'Code', min: 20, say: 'Write it cleanly, narrating as you go. Use clear names. No silent stretches longer than a minute.' },
    { id: 'test', name: 'Test', min: 8, say: 'Trace a small example by hand, then edge cases: empty, one element, duplicates, extremes. Fix what breaks.' },
    { id: 'wrap', name: 'Wrap up', min: 5, say: 'State time and space complexity. Say what you would change with more time. Ask one real question.' }
  ];
  var BASE = PHASES.reduce(function (a, p) { return a + p.min; }, 0), MAX_MIN = 180;   // the clock stops by itself after 3 hours
  var cfg = { kind: 'coding', min: 45, diff: 'any', company: 'any' }, TOTAL = BASE;
  function scaled(r) { var f = (r && r.min || 45) / BASE; return PHASES.map(function (x) { return Object.assign({}, x, { min: Math.max(1, Math.round(x.min * f)) }); }); }
  function elapsed(r) { return Math.max(0, Math.floor(((r.pausedAt || Date.now()) - r.start - (r.pausedMs || 0)) / 1000)); }
  var RUBRIC = [
    ['clarify', 'Clarifying', 'Asked about constraints and edge cases before solving'],
    ['approach', 'Approach', 'Brute force first, then a justified improvement'],
    ['code', 'Code', 'Correct, readable, finished in time'],
    ['test', 'Testing', 'Traced an example and caught your own bugs'],
    ['talk', 'Communication', 'Narrated thinking; no long silences']
  ];

  function run() { var r = OR.store.get().drafts[KEY]; return r && (r.lc || r.kq) ? r : null; }
  function setRun(r) { OR.store.update(function (s) { if (r) s.drafts[KEY] = r; else delete s.drafts[KEY]; }); }
  function prob(lc) { return OR.problems.filter(function (p) { return p.lc === lc; })[0]; }
  function solved(lc) { return OR.isSolved(OR.store.problem(lc).status); }

  // Weakest topic that still has an unsolved medium; falls back to any unsolved medium, then any problem.
  function pick(avoid) {
    var meds = OR.problems.filter(function (p) { return (cfg.diff === 'any' ? p.difficulty === 'Medium' : p.difficulty === cfg.diff) && (cfg.company === 'any' || (p.companies || []).indexOf(cfg.company) >= 0) && !p.premium && p.lc !== avoid; });
    var open = meds.filter(function (p) { return !solved(p.lc); });
    var pool = open.length ? open : meds.length ? meds : OR.problems;
    var best = null;
    pool.forEach(function (p) {
      var m = OR.topicMeta(p.topic) ? OR.plan.mastery(p.topic).score : 1;
      // Only topics you've started: a mock on something never taught is a lesson, not a mock.
      if (m > 0 && (!best || m < best.m)) best = { p: p, m: m };
    });
    return (best && best.p) || pool[Math.floor(Math.random() * pool.length)];
  }

  // Non-coding rounds draw a question from the behavioral bank or a system-design case.
  function otherQuestion(kind) {
    if (kind === 'behavioral' && OR.behavioral) { var q = OR.behavioral.questions[Math.floor(Math.random() * OR.behavioral.questions.length)]; return { kq: q.id, title: q.q, body: '**What they are really testing:** ' + (q.tests || '') + '\n\nUse STAR: Situation, Task, Action, Result (and Learning).' }; }
    var cs = (OR.sd && OR.sd.cases) || [], c = cs[Math.floor(Math.random() * cs.length)];
    return c ? { kq: c.id, title: c.title, body: c.short || '' } : null;
  }
  function otherById(r) { if (r.kind === 'behavioral') { var q = OR.behavioral.questions.filter(function (x) { return x.id === r.kq; })[0]; return q && { title: q.q, body: '**What they are really testing:** ' + (q.tests || '') + '\n\nUse STAR: Situation, Task, Action, Result (and Learning).' }; } var c = ((OR.sd && OR.sd.cases) || []).filter(function (x) { return x.id === r.kq; })[0]; return c && { title: c.title, body: c.short || '' }; }
  var FOLLOW = ['What is the time and space complexity, and can either be improved?', 'What breaks if the input is 1000 times bigger?', 'How would you test this? Name three tests you would write first.', 'What changes if the data arrives as a stream?', 'Where could this fail in production, and how would you notice?', 'Explain this to someone who has never seen the problem.'];

  function splitHTML(ph) {
    return '<ol class="mk-split" id="mk-steps">' + ph.map(function (x) {
      return '<li data-p="' + x.id + '" style="flex:' + x.min + '"><span>' + x.name + '</span><span class="num faint">' + x.min + '</span></li>';
    }).join('') + '</ol>';
  }
  function phaseAt(ph, sec) { var t = 0; for (var i = 0; i < ph.length; i++) { t += ph[i].min * 60; if (sec < t) return i; } return ph.length - 1; }
  function fmtLong(sec) { var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), x = sec % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); }

  function trendHTML(list) {
    if (!list.length) return '<p class="muted">No mocks yet. Your scores will chart here, so a rising line is the point.</p>';
    var rows = list.slice(-8).reverse().map(function (m) {
      return '<li><span class="faint num">' + OR.fmtDate(m.date, { month: 'short', day: 'numeric' }) + '</span>' + (m.lc ? '<a href="#/problem/' + m.lc + '">' + esc(m.title) + '</a>' : '<span>' + esc(m.title) + '</span>') +
        '<span class="mk-bar"><span style="width:' + Math.round(m.total / 20 * 100) + '%"></span></span><span class="num">' + m.total + '/20</span></li>';
    }).join('');
    var avg = Math.round(list.reduce(function (a, m) { return a + m.total; }, 0) / list.length * 10) / 10;
    var sums = {}; list.forEach(function (m) { Object.keys(m.scores || {}).forEach(function (k) { var a = sums[k] = sums[k] || [0, 0]; a[0] += m.scores[k]; a[1]++; }); });
    var weak = Object.keys(sums).sort(function (a, b) { return sums[a][0] / sums[a][1] - sums[b][0] / sums[b][1]; })[0], wl = RUBRIC.filter(function (c) { return c[0] === weak; })[0];
    return '<p class="muted">' + OR.plural(list.length, 'mock') + ', average ' + avg + ' / 20.' + (wl ? ' Weakest area so far: <strong>' + wl[1] + '</strong>.' : '') + '</p><ul class="mk-trend">' + rows + '</ul>';
  }
  function companies() { var m = {}; OR.problems.forEach(function (p) { (p.companies || []).forEach(function (c) { m[c] = (m[c] || 0) + 1; }); }); return Object.keys(m).sort(); }

  OR.views.mock = {
    title: function () { return 'Mock interview'; },
    render: function (main) {
      var tick = null, wb = null, rec = null;
      function stop() { clearInterval(tick); tick = null; if (wb) wb.destroy(); wb = null; if (rec) { try { rec.stop(); } catch (e) { /* not started */ } rec = null; } }

      function setup(item) {
        stop();
        var done = OR.store.get().mocks, coding = cfg.kind === 'coding', cos = companies();
        item = item || (coding ? pick() : otherQuestion(cfg.kind));
        var head = coding && item ? '<span class="bib" aria-hidden="true">' + item.lc + '</span><div class="mk-race-main"><h2 class="mk-race-title">' + esc(item.title) + ' <span class="diff diff-' + item.difficulty + '">' + item.difficulty + '</span></h2><p class="muted">From ' + esc((OR.topicMeta(item.topic) || {}).title || item.topic) + '. The statement stays hidden until you start.</p></div>' :
          '<div class="mk-race-main"><h2 class="mk-race-title">' + esc(item ? item.title : 'No question available') + '</h2><p class="muted">Shown in full when you start.</p></div>';
        main.innerHTML = '<div class="page"><div class="page-head"><div><h1 class="page-title display">Mock interview</h1>' +
          '<p class="page-lede">Pick a kind of interview and a length, say everything out loud, draw on the whiteboard, then score yourself honestly. The clock stops by itself after 3 hours.</p></div></div>' +
          '<div class="mk-setup"><fieldset><legend>Kind</legend><div class="seg" role="group">' + [['coding', 'Coding'], ['behavioral', 'Behavioral'], ['design', 'System design']].map(function (k) { return '<button type="button" data-cfg="kind" data-v="' + k[0] + '" aria-pressed="' + (cfg.kind === k[0]) + '">' + k[1] + '</button>'; }).join('') + '</div></fieldset>' +
          '<fieldset><legend>Length</legend><div class="seg" role="group">' + [30, 45, 60, 90].map(function (m) { return '<button type="button" data-cfg="min" data-v="' + m + '" aria-pressed="' + (cfg.min === m) + '">' + m + ' min</button>'; }).join('') + '</div></fieldset>' +
          (coding ? '<label class="field-label">Difficulty <select class="select select-sm" data-cfg-sel="diff">' + ['any', 'Easy', 'Medium', 'Hard'].map(function (d) { return '<option value="' + d + '"' + (cfg.diff === d ? ' selected' : '') + '>' + (d === 'any' ? 'Medium (default)' : d) + '</option>'; }).join('') + '</select></label>' +
            (cos.length ? '<label class="field-label">Company <select class="select select-sm" data-cfg-sel="company"><option value="any">Any</option>' + cos.map(function (c) { return '<option' + (cfg.company === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></label>' : '') : '') + '</div>' +
          '<section class="mk-race" aria-label="Your question">' + head + '<div class="mk-race-clock num" aria-label="' + cfg.min + ' minutes">' + cfg.min + ':00</div></section>' +
          splitHTML(scaled({ min: cfg.min })) +
          '<div class="btn-row"><button class="btn btn-primary btn-lg" data-act="start"' + (item ? '' : ' disabled') + '>' + OR.icon('play', 'icon-sm') + 'Start mock</button><button class="btn btn-ghost" data-act="another">Pick another</button></div>' +
          '<section class="section"><h2 class="section-title">What each phase is for</h2><dl class="mk-phases">' + PHASES.map(function (x) { return '<div><dt>' + x.name + '</dt><dd class="muted">' + esc(x.say) + '</dd></div>'; }).join('') + '</dl></section>' +
          '<section class="section"><h2 class="section-title">In the room</h2><ul class="mk-tools muted"><li>A <strong>whiteboard</strong> with pens, shapes, an eraser and undo/redo, and a <strong>notepad</strong>, between the question and your code.</li><li><strong>Pause</strong> the clock if you are interrupted; it stops on its own at 3 hours.</li><li><strong>Think-aloud transcript</strong> (where your browser supports speech recognition) so you can read back what you said.</li><li>A <strong>follow-up round</strong> at the end, like a real interviewer’s “what if”.</li></ul></section>' +
          '<section class="section"><h2 class="section-title">Your trend</h2>' + trendHTML(done) + '</section></div>';
        main.onclick = function (e) {
          var b = e.target.closest('[data-cfg]'); if (!b) return;
          cfg[b.dataset.cfg] = b.dataset.cfg === 'min' ? +b.dataset.v : b.dataset.v; setup(b.dataset.cfg === 'kind' ? null : item);
        };
        OR.$$('[data-cfg-sel]', main).forEach(function (el) { el.onchange = function () { cfg[el.dataset.cfgSel] = el.value; setup(); }; });
        OR.$('[data-act="start"]', main).onclick = function () { main.onclick = null; setRun(coding ? { lc: item.lc, kind: 'coding', min: cfg.min, start: Date.now() } : { kq: item.kq, kind: cfg.kind, min: cfg.min, start: Date.now(), qtitle: item.title }); running(); };
        OR.$('[data-act="another"]', main).onclick = function () { setup(coding ? pick(item && item.lc) : otherQuestion(cfg.kind)); };
      }

      function running() {
        var r = run(); if (!r) { setup(); return; }
        var coding = !!r.lc, p = coding ? prob(r.lc) : null, o = coding ? null : otherById(r), ph = scaled(r), total = r.min * 60;
        if (coding && !p || !coding && !o) { setRun(null); setup(); return; }
        var st = coding && OR.statements && OR.statements[p.lc], title = coding ? p.title : o.title, key = 'mock:wb:' + (r.lc || r.kq) + ':' + r.start;
        main.innerHTML = '<div class="page mk-live"><div class="mk-top"><div class="mk-top-id">' + (coding ? '<span class="bib" aria-hidden="true">' + p.lc + '</span>' : '') + '<h1 class="page-title display">' + esc(title) + '</h1></div>' +
          '<div class="mk-clockbox"><div class="mk-clock num" role="timer" aria-label="Time left" id="mk-clock"></div><button class="btn btn-sm" type="button" data-act="pause"></button></div></div>' +
          '<p class="banner" id="mk-cap" role="alert" hidden>' + OR.icon('warning') + '<span>The clock stopped after 3 hours. Score what you did.</span></p>' +
          splitHTML(ph) +
          '<section class="section"><h2 class="section-title" id="mk-now"></h2><p id="mk-say"></p></section>' +
          '<section class="section"><h2 class="section-title">The question</h2><div class="prose">' + (coding ? (st ? OR.md(st.q + '\n\n' + st.ex) + (OR.constraintsHTML ? OR.constraintsHTML(p.lc) : '') : '<p>Open it on <a href="https://leetcode.com/problems/' + esc(p.slug) + '/" target="_blank" rel="noopener">LeetCode</a>.</p>' + (OR.constraintsHTML ? OR.constraintsHTML(p.lc) : '')) : OR.md(o.body)) + '</div>' +
          '<details class="tp-card" id="mk-follow" hidden><summary>Follow-up questions (open when you reach Wrap up)</summary><ul>' + shuffleF().map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></details></section>' +
          '<section class="section"><h2 class="section-title">Your ideas</h2><div id="mk-wb"></div></section>' +
          (coding ? '<section class="section"><h2 class="section-title">Your code</h2><div id="mk-panel"></div></section>' : '') +
          '<section class="section"><details class="tp-card"><summary>Think-aloud transcript</summary><p class="faint" id="mk-voice-note"></p><div class="btn-row"><button class="btn btn-sm" type="button" data-act="voice">' + OR.icon('play', 'icon-sm') + 'Start listening</button></div><textarea class="textarea" id="mk-transcript" rows="4" placeholder="What you say appears here if speech recognition is available. You can also type."></textarea></details></section>' +
          '<div class="btn-row"><button class="btn" data-act="end">Finish and score</button><button class="btn btn-ghost" data-act="abort">Abandon</button></div></div>';
        function paint() {
          var rr = run(); if (!rr) { stop(); return; }
          var sec = elapsed(rr), capped = sec >= MAX_MIN * 60;
          if (capped) { sec = MAX_MIN * 60; if (!rr.pausedAt) { OR.store.update(function (s) { s.drafts[KEY].pausedAt = Date.now(); s.drafts[KEY].capped = true; }); } }
          var left = total - sec, i = phaseAt(ph, sec), cl = OR.$('#mk-clock', main);
          cl.textContent = (left < 0 ? '+' : '') + fmtLong(Math.abs(left)); cl.classList.toggle('is-over', left < 0);
          OR.$$('#mk-steps li', main).forEach(function (li, k) { li.classList.toggle('is-now', k === i); li.classList.toggle('is-past', k < i); });
          OR.$('#mk-now', main).textContent = ph[i].name + ' (' + ph[i].min + ' min)'; OR.$('#mk-say', main).textContent = ph[i].say;
          OR.$('#mk-follow', main).hidden = i < ph.length - 1 && !capped;
          OR.$('#mk-cap', main).hidden = !capped;
          var pb = OR.$('[data-act="pause"]', main); pb.hidden = capped;
          pb.innerHTML = OR.icon(rr.pausedAt ? 'play' : 'pause', 'icon-sm') + (rr.pausedAt ? 'Resume' : 'Pause');
          if (capped) { clearInterval(tick); tick = null; }
        }
        wb = OR.whiteboard(OR.$('#mk-wb', main), { key: key });
        if (coding) { var x = (OR.problemExtras && OR.problemExtras(p.lc)) || {}; OR.codePanel(OR.$('#mk-panel', main), { key: 'mock:code:' + p.lc, label: p.title, starter: x.starter, tests: x.tests }); }
        var tr = OR.$('#mk-transcript', main), SR = window.SpeechRecognition || window.webkitSpeechRecognition, vb = OR.$('[data-act="voice"]', main);
        tr.value = (OR.store.get().drafts[KEY] || {}).transcript || '';
        var saveTr = OR.debounce(function () { OR.store.update(function (s) { if (s.drafts[KEY]) s.drafts[KEY].transcript = tr.value; }); }, 600); tr.addEventListener('input', saveTr);
        if (!SR) { vb.hidden = true; OR.$('#mk-voice-note', main).textContent = 'Speech recognition is not available in this browser. Type notes about what you said instead.'; }
        else vb.onclick = function () {
          if (rec) { rec.stop(); rec = null; vb.innerHTML = OR.icon('play', 'icon-sm') + 'Start listening'; return; }
          rec = new SR(); rec.continuous = true; rec.interimResults = false; rec.lang = 'en-US';
          rec.onresult = function (e) { for (var k = e.resultIndex; k < e.results.length; k++) if (e.results[k].isFinal) tr.value += (tr.value ? ' ' : '') + e.results[k][0].transcript.trim(); saveTr(); };
          rec.onend = function () { if (rec) { try { rec.start(); } catch (err) { rec = null; vb.innerHTML = OR.icon('play', 'icon-sm') + 'Start listening'; } } };
          rec.start(); vb.innerHTML = OR.icon('stop', 'icon-sm') + 'Stop listening';
        };
        paint(); tick = setInterval(paint, 1000);
        OR.$('[data-act="pause"]', main).onclick = function () {
          OR.store.update(function (s) { var d = s.drafts[KEY]; if (d.pausedAt) { d.pausedMs = (d.pausedMs || 0) + Date.now() - d.pausedAt; d.pausedAt = 0; } else d.pausedAt = Date.now(); });
          paint();
        };
        OR.$('[data-act="end"]', main).onclick = function () { var rr = run(), tx = tr.value; stop(); score(rr, title, tx); };
        OR.$('[data-act="abort"]', main).onclick = function () {
          OR.confirm({ title: 'Abandon this mock?', body: 'Nothing is saved.', ok: 'Abandon' }).then(function (y) { if (y) { stop(); setRun(null); setup(); } });
        };
        if (r.capped || elapsed(r) >= MAX_MIN * 60) paint();
      }
      function shuffleF() { return FOLLOW.slice().sort(function () { return Math.random() - .5; }).slice(0, 3); }

      function score(r, title, transcript) {
        var mins = Math.min(MAX_MIN, Math.round(elapsed(r) / 60));
        main.innerHTML = '<div class="page"><div class="page-head"><div><h1 class="page-title display">Score it</h1><p class="page-lede">' + esc(title) + ', ' + mins + ' min. Score what an interviewer would have seen, not what you meant. 0 missed, 4 strong.</p></div></div>' +
          '<form id="mk-form" class="mk-form">' + RUBRIC.map(function (c) {
            return '<fieldset><legend>' + c[1] + '</legend><p class="muted">' + c[2] + '</p><div class="mk-pick" role="radiogroup">' +
              [0, 1, 2, 3, 4].map(function (n) { return '<label><input type="radio" name="' + c[0] + '" value="' + n + '"' + (n === 2 ? ' checked' : '') + '><span>' + n + '</span></label>'; }).join('') + '</div></fieldset>';
          }).join('') +
          '<label class="mk-note">What to fix next time<textarea name="note" rows="3" class="input"></textarea></label>' +
          '<div class="btn-row"><button class="btn btn-primary" type="submit">Save mock</button></div></form></div>';
        OR.$('#mk-form', main).onsubmit = function (e) {
          e.preventDefault();
          var f = new FormData(e.target), sc = {}, total = 0;
          RUBRIC.forEach(function (c) { sc[c[0]] = +f.get(c[0]); total += sc[c[0]]; });
          var weak = RUBRIC.slice().sort(function (a, b) { return sc[a[0]] - sc[b[0]]; })[0];
          OR.store.update(function (s) { s.mocks.push({ date: OR.today(), lc: r.lc || 0, kind: r.kind || 'coding', title: title, minutes: mins, scores: sc, total: total, note: String(f.get('note') || ''), transcript: String(transcript || '').slice(0, 4000) }); });
          OR.store.logMinutes(null, mins);
          setRun(null);
          OR.toast('Mock saved: ' + total + ' / 20. Focus next on ' + weak[1].toLowerCase() + '.', { tone: 'ok' });
          setup();
        };
      }

      if (run()) running(); else setup();
      return stop;
    }
  };
})();
