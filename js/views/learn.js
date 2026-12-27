/* Code Ready: Quick Learn (#/learn, #/learn/:id).
   Bite-sized interactive lessons for spare moments, built for a phone: one card at a time, big tap targets, swipe to move.
   Two lengths: 10 minutes and 30 minutes. Sources:
     1. authored bites (data/quick/*.js, OR.bites): learn / check / order / match / fill / code / recap cards;
     2. generated from the library: every DSA topic lesson (a 10-minute pattern bite), every Tech pulse article (a 5-minute news bite),
        and every CS track, certification guide and skill page (10-minute single-section bites and 30-minute three-section sprints).
   Progress lives in drafts['ql'] = { done: { id: { at, right, total } }, days: { date: n }, pos: { id: index }, focus: [areas] },
   so it is backed up and synced with everything else. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;
  var AREAS = ['CS fundamentals', 'Data engineering', 'SQL', 'Data science', 'Cloud', 'System design', 'Patterns', 'Algorithms', 'AI', 'Tools', 'Career', 'General Education', 'Certifications', 'My stack', 'Resume projects', 'News'];
  var DEFAULT_FOCUS = ['CS fundamentals', 'Data engineering', 'SQL', 'Data science', 'General Education', 'Certifications', 'My stack'];

  /* ---------- State ---------- */
  function st() { return OR.store.get().drafts.ql || {}; }
  function put(fn) { OR.store.update(function (s) { var q = s.drafts.ql = s.drafts.ql || {}; q.done = q.done || {}; q.days = q.days || {}; q.pos = q.pos || {}; fn(q); }); }
  function focus() { return st().focus || DEFAULT_FOCUS; }
  function streak() {
    var days = st().days || {}, n = 0, d = OR.today();
    if (!days[d]) d = OR.addDays(d, -1);           // today not done yet still keeps yesterday's streak alive
    while (days[d]) { n++; d = OR.addDays(d, -1); }
    return n;
  }

  /* ---------- Generated bites ---------- */
  function words(s) { return String(s || '').split(/\s+/).length; }
  // Split markdown into cards of about `max` words, never inside a code fence.
  function chunks(md, max) {
    var blocks = [], acc = [], fence = false, out = [], cur = '';
    String(md || '').split('\n').forEach(function (line) {
      if (/^```/.test(line.trim())) fence = !fence;
      if (!fence && line.trim() === '') { if (acc.length) { blocks.push(acc.join('\n')); acc = []; } } else acc.push(line);
    });
    if (acc.length) blocks.push(acc.join('\n'));
    blocks.forEach(function (b) { if (cur && words(cur) + words(b) > max) { out.push(cur); cur = b; } else cur = cur ? cur + '\n\n' + b : b; });
    if (cur) out.push(cur);
    return out;
  }
  function quizCard(q) { return q && q.choices && !Array.isArray(q.answer) ? { t: 'check', q: q.q, code: q.code, choices: q.choices, answer: q.answer, explain: q.explain } : null; }
  function firstSentence(s) { var m = String(s || '').replace(/\s+/g, ' ').match(/^.*?[.!?](\s|$)/); return (m ? m[0] : String(s || '')).trim(); }

  function fromTopic(t) {
    var m = OR.topicMeta && OR.topicMeta(t.id); if (!m) return null;
    var ex = (OR.extras || {})[t.id] || {}, p = ex.primer || t.primer || {}, cards = [], qz = (t.quiz || []).map(quizCard).filter(Boolean);
    cards.push({ t: 'learn', title: 'The big idea', body: t.hook || '' });
    cards.push({ t: 'learn', title: 'Why it matters', body: m.blurb || t.hook || '' });
    var before = (m.prereqs || []).map(function (id) { var x = OR.topicMeta(id); return x && x.title; }).filter(Boolean);
    var after = (OR.curriculum || []).filter(function (x) { return (x.prereqs || []).indexOf(t.id) >= 0; }).map(function (x) { return x.title; }).slice(0, 3);
    if (before.length || after.length) cards.push({ t: 'learn', title: 'Where it fits in CS', body:
      (before.length ? 'Builds on: **' + before.join('**, **') + '**. ' : 'This is a foundation topic. ') +
      (after.length ? 'It helps with: **' + after.join('**, **') + '**.' : 'It feeds into mixed problem-solving practice.') });
    if (t.id === 'queues') cards.push({ t: 'learn', title: 'A familiar analogy', body: 'A queue is like waiting in line at a café: the first person who arrives is usually the first served (**FIFO**, first in, first out). New arrivals join at the back; serving removes the person at the front. That is why queues fit task scheduling and breadth-first search.' });
    if (p.what) cards.push({ t: 'learn', title: 'What it is', body: p.what });
    if (qz[0]) cards.push(qz[0]);
    if (p.does) cards.push({ t: 'learn', title: 'What it buys you', body: p.does });
    if ((t.cues || []).length) cards.push({ t: 'learn', title: 'When to reach for it', body: t.cues.slice(0, 4).map(function (c) { return '- ' + c; }).join('\n') });
    if (qz[1]) cards.push(qz[1]);
    if (t.template && t.template.code) cards.push({ t: 'code', title: t.template.title || 'The template', code: t.template.code, note: t.template.note || '' });
    if (t.complexity) cards.push({ t: 'learn', title: 'What it costs', body: '**Time:** ' + t.complexity.time + '  \n**Space:** ' + t.complexity.space + '\n\n' + (t.complexity.why || '') });
    if (qz[2]) cards.push(qz[2]);
    var short = (t.flashcards || []).filter(function (c) { return String(c.back).length < 110 && String(c.front).length < 90; }).slice(0, 4);
    if (short.length >= 3) cards.push({ t: 'match', prompt: 'Match each question to its answer', pairs: short.map(function (c) { return [c.front, c.back]; }) });
    if ((t.mistakes || []).length) cards.push({ t: 'learn', title: 'The classic mistake', body: t.mistakes[0] });
    if (qz[3]) cards.push(qz[3]);
    cards.push({ t: 'recap', points: [firstSentence(p.does || t.hook), t.complexity ? 'Cost: ' + t.complexity.time : '', (t.cues || [])[0] ? 'Cue: ' + t.cues[0] : ''].filter(Boolean) });
    return { id: 'topic-' + t.id, gen: 'Lesson', source: 'DSA topics', title: m.title, minutes: 10, area: 'Patterns', level: 'intermediate', hook: firstSentence(String(t.hook || '').replace(/[*_`]/g, '')), cards: cards, next: '#/topic/' + t.id };
  }
  function fromNews(e) {
    var cards = [{ t: 'learn', title: e.title, body: e.summary + '\n\n*' + e.source + ', ' + e.date + '*' }, { t: 'learn', title: 'Why it matters', body: e.why }];
    var terms = e.terms || [];
    if (terms.length >= 3) cards.push({ t: 'match', prompt: 'Match each term to its meaning', pairs: terms.slice(0, 4).map(function (x) { return [x[0], x[1]]; }) });
    else terms.forEach(function (x) { cards.push({ t: 'learn', title: x[0], body: x[1] }); });
    if (terms.length >= 2) {
      var x = terms[0], wrong = terms.slice(1).map(function (y) { return y[1]; }).slice(0, 2);
      cards.push({ t: 'check', q: 'What does **' + x[0] + '** mean here?', choices: [x[1]].concat(wrong), answer: 0, explain: x[0] + ': ' + x[1] });
    }
    cards.push({ t: 'learn', title: 'Bring it up in an interview', body: e.interview });
    cards.push({ t: 'recap', points: [firstSentence(e.summary), firstSentence(e.why)] });
    return { id: 'news-' + e.id, gen: 'News', source: 'Tech Pulse', title: e.title, minutes: 5, area: 'News', level: 'beginner', hook: firstSentence(e.why), cards: cards, next: '#/tech', refs: [['Read the original: ' + e.source, e.url]] };
  }
  function areaOf(t, kind) {
    if (kind === 'certs') return 'Certifications';
    if (kind === 'gened') return 'General Education';
    if (kind === 'projects') return 'Resume projects';
    var tag = t.tag || '', id = t.id;
    if (/sql/.test(id)) return 'SQL';
    if (tag === 'Data engineering') return 'Data engineering';
    if (tag === 'Data science') return 'Data science';
    if (/ai-/.test(id)) return 'AI';
    if (kind === 'skills') return 'My stack';
    return 'CS fundamentals';
  }
  function sourceName(kind) {
    return { cs: 'CS fundamentals', certs: 'Certifications', skills: 'My stack', gened: 'General Education', projects: 'Resume projects' }[kind] || 'Quick Learn';
  }
  function fromTrack(t, kind, base) {
    var out = [], area = areaOf(t, kind), qz = (t.quiz || []).map(quizCard).filter(Boolean), secs = t.sections || [], qi = 0, source = sourceName(kind);
    var intro = { t: 'learn', title: 'Why this track matters', body: t.blurb || t.title };
    function secCards(s, max) { return chunks(s.body, max).map(function (b, i) { return { t: 'learn', title: s.title + (i ? ' (cont.)' : ''), body: b }; }); }
    secs.forEach(function (s, i) {
      var cards = secCards(s, 140), q = qz.length ? qz[(i * 2) % qz.length] : null, q2 = qz.length > 1 ? qz[(i * 2 + 1) % qz.length] : null;
      if (q) cards.splice(Math.min(2, cards.length), 0, q);
      if (q2 && q2 !== q) cards.push(q2);
      cards.push({ t: 'recap', points: [firstSentence(String(s.body).replace(/[#*_`>|]/g, '')), 'Go deeper: ' + t.title] });
      out.push({ id: kind + '-' + t.id + '-' + s.id, gen: 'Section', source: source, title: s.title, minutes: 10, area: area, level: 'intermediate', hook: t.title, cards: [intro].concat(cards), next: base + t.id });
    });
    for (var k = 0; k + 1 < secs.length; k += 3) {
      var part = secs.slice(k, k + 3), cards = [];
      part.forEach(function (s) { cards = cards.concat(secCards(s, 160)); for (var j = 0; j < 2 && qz.length; j++) { var qc = qz[(qi++) % qz.length]; if (cards.indexOf(qc) < 0) cards.push(qc); } });
      var fc = (t.cards || []).filter(function (c) { return String(c.back).length < 110; }).slice(k, k + 4);
      if (fc.length >= 3) cards.push({ t: 'match', prompt: 'Match each card to its answer', pairs: fc.map(function (c) { return [c.front, c.back]; }) });
      cards.push({ t: 'recap', points: part.map(function (s) { return s.title; }) });
      out.push({ id: kind + '-' + t.id + '-sprint-' + (k / 3 + 1), gen: 'Sprint', source: source, title: t.title + ': part ' + (k / 3 + 1), minutes: 30, area: area, level: 'intermediate', hook: part.map(function (s) { return s.title; }).join(' · '), cards: [intro].concat(cards), next: base + t.id });
    }
    return out;
  }
  function projectTrack(p) {
    var sections = [
      { id: 'architecture', title: 'Architecture', body: '**What it is:** ' + p.what + '\n\n**Audience:** ' + p.audience + '\n\n' + p.architecture }
    ].concat((p.flow || []).map(function (x, i) {
      return { id: 'flow-' + (i + 1), title: x.title, body: x.body + ((x.terms || []).length ? '\n\n**Connected concepts:** ' + x.terms.join(', ') : '') };
    })).concat([
      { id: 'tradeoffs', title: 'Design decisions', body: (p.choices || []).map(function (x) { return '**' + x.title + '**\n\n' + x.body; }).join('\n\n') },
      { id: 'story', title: 'Tell the story', body: p.story }
    ]);
    return { id: p.id, title: p.title, blurb: p.what, sections: sections, quiz: [], cards: (p.questions || []).map(function (q, i) { return { id: 'interview-' + (i + 1), front: q.q, back: q.answer }; }) };
  }
  var cache = null;
  function bites() {
    if (cache) return cache;
    var all = (OR.bites || []).map(function (b) { return Object.assign({ gen: '', source: 'Quick Learn originals' }, b); });
    try {
      (OR.topics || []).forEach(function (t) { var b = fromTopic(t); if (b) all.push(b); });
      ((OR.tech && OR.tech.items) || []).forEach(function (e) { all.push(fromNews(e)); });
      [[OR.cs, 'cs', '#/cs/'], [OR.certs, 'certs', '#/certs/'], [OR.skills, 'skills', '#/skills/']].forEach(function (r) { (r[0] || []).forEach(function (t) { all = all.concat(fromTrack(t, r[1], r[2])); }); });
      (OR.gened || []).forEach(function (t) { all = all.concat(fromTrack(Object.assign({}, t, { quiz: t.questions || [] }), 'gened', '#/general-education/')); });
      (OR.projects || []).forEach(function (p) { all = all.concat(fromTrack(projectTrack(p), 'projects', '#/projects/')); });
      (OR.quickSources || []).forEach(function (f) { all = all.concat(f()); });
    } catch (e) { console.error('quick learn', e); }
    var seen = {}; cache = all.filter(function (b) { if (seen[b.id]) return false; seen[b.id] = 1; return b.cards && b.cards.length; });
    return cache;
  }
  function bite(id) { return bites().filter(function (b) { return b.id === id; })[0]; }
  OR.quickLearn = { bites: bites, recommend: function (m, n) { return recommend(m, n); }, streak: function () { return streak(); } };

  // Recommendations: authored first, unseen, in a focus area; a little day-seeded variety so the list changes daily.
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function recommend(mins, n) {
    var done = st().done || {}, f = focus(), day = OR.today();
    return bites().filter(function (b) { return !done[b.id] && (mins === 30 ? b.minutes === 30 : b.minutes <= 10); }).map(function (b) {
      var s = (b.gen ? 0 : 6) + (f.indexOf(b.area) >= 0 ? 4 : 0) + (b.level === 'beginner' ? 1 : 0) + (hash(b.id + day) % 1000) / 250;
      return { b: b, s: s };
    }).sort(function (a, c) { return c.s - a.s; }).slice(0, n).map(function (x) { return x.b; });
  }

  /* ---------- Index ---------- */
  function cardHTML(b) {
    var d = (st().done || {})[b.id];
    return '<a class="ql-item" href="#/learn/' + encodeURIComponent(b.id) + '" data-area="' + esc(b.area) + '"><span class="ql-item-top"><span class="chip">' + esc(b.area) + '</span><span class="faint num">' + b.minutes + ' min</span>' +
      '<span class="faint">' + esc(b.source || 'Quick Learn') + '</span>' + (d ? '<span class="ql-done">' + OR.icon('check', 'icon-sm') + 'Done</span>' : '') + '</span>' +
      '<strong class="ql-item-title">' + esc(b.title) + '</strong><span class="ql-item-hook">' + OR.inline(b.hook || '') + '</span></a>';
  }
  function renderIndex(main, ctx) {
    var mins = ctx.query && ctx.query.m === '30' ? 30 : 10, state = { area: '', q: '', src: 'all', status: 'all' }, s = st(), today = (s.days || {})[OR.today()] || 0;
    var nDone = Object.keys(s.done || {}).length;
    var sources = [];
    bites().forEach(function (b) { if (sources.indexOf(b.source) < 0) sources.push(b.source); });
    sources.sort();
    main.innerHTML = '<div class="page ql"><header class="ql-hero"><div><h1 class="page-title display">Quick Learn</h1><p class="page-lede">Learn one thing in ' + (mins === 30 ? 'half an hour' : 'ten minutes') + '. Tap through cards, answer as you go, ask the tutor when something is unclear.</p><p class="ql-master"><a class="btn btn-primary" href="#/cs-master">' + OR.icon('cpu', 'icon-sm') + 'CS Master: everything on one page</a> <a class="btn" href="#/index">' + OR.icon('search', 'icon-sm') + 'Concept index</a></p></div>' +
      '<div class="ql-stats"><span><strong class="num">' + streak() + '</strong> day streak</span><span><strong class="num">' + today + '</strong> today</span><span><strong class="num">' + nDone + '</strong> learned</span></div></header>' +
      '<div class="seg ql-mode" role="radiogroup" aria-label="Length"><button type="button" role="radio" aria-checked="' + (mins === 10) + '" data-m="10">10 minutes</button><button type="button" role="radio" aria-checked="' + (mins === 30) + '" data-m="30">30 minutes</button></div>' +
      '<section aria-labelledby="ql-up"><div class="ql-row-head"><h2 class="section-title" id="ql-up">Up next for you</h2><button class="btn btn-sm" type="button" id="ql-surprise">' + OR.icon('zap', 'icon-sm') + 'Surprise me</button></div>' +
      '<div class="ql-list" id="ql-rec"></div><details class="ql-focus"><summary>Tune what you see first</summary><div class="al-cats" role="group" aria-label="Focus areas">' +
      AREAS.map(function (a) { return '<button class="chip" type="button" data-focus="' + esc(a) + '" aria-pressed="' + (focus().indexOf(a) >= 0) + '">' + esc(a) + '</button>'; }).join('') + '</div></details></section>' +
      '<section class="section" aria-labelledby="ql-all"><h2 class="section-title" id="ql-all">Everything</h2>' +
      '<div class="tn-controls"><label class="al-search"><span class="sr-only">Search bites</span>' + OR.icon('search', 'icon-sm') + '<input class="input" type="search" id="ql-q" placeholder="Search: kafka, joins, heaps, CAP…"></label>' +
      '<label class="ql-src"><span class="sr-only">Source</span><select class="select" id="ql-src"><option value="all">All sources</option>' + sources.map(function (x) { return '<option value="' + esc(x) + '">' + esc(x) + '</option>'; }).join('') + '</select></label>' +
      '<label class="ql-src"><span class="sr-only">Completion</span><select class="select" id="ql-status"><option value="all">All completion states</option><option value="todo">Not completed</option><option value="done">Completed</option></select></label></div>' +
      '<div class="al-cats" id="ql-areas" role="group" aria-label="Area"></div><p class="muted" id="ql-count" aria-live="polite"></p><div class="ql-list" id="ql-list"></div></section></div>';
    var root = main.firstChild;
    function pool() { return bites().filter(function (b) { return mins === 30 ? b.minutes === 30 : b.minutes <= 10; }); }
    function paintRec() { var r = recommend(mins, 3); OR.$('#ql-rec', root).innerHTML = r.length ? r.map(cardHTML).join('') : '<p class="muted">You have done everything in this length. Try the other one.</p>'; }
    function paintAreas() {
      var n = {}; pool().forEach(function (b) { n[b.area] = (n[b.area] || 0) + 1; });
      OR.$('#ql-areas', root).innerHTML = '<button class="chip" type="button" data-a="" aria-pressed="' + !state.area + '">All</button>' + AREAS.filter(function (a) { return n[a]; }).map(function (a) {
        return '<button class="chip" type="button" data-a="' + esc(a) + '" aria-pressed="' + (state.area === a) + '">' + esc(a) + ' <span class="num">' + n[a] + '</span></button>'; }).join('');
    }
    var LIMIT = 60;
    function paint() {
      var w = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      var hit = pool().filter(function (b) {
        var done = !!(st().done || {})[b.id];
        if (state.status !== 'all' && (state.status === 'done') !== done) return false;
        if (state.area && b.area !== state.area) return false;
        if (state.src !== 'all' && b.source !== state.src) return false;
        var hay = (b.title + ' ' + b.hook + ' ' + (b.tags || '') + ' ' + b.area + ' ' + (b.source || '')).toLowerCase();
        return w.every(function (x) { return hay.indexOf(x) >= 0; });
      });
      OR.$('#ql-count', root).textContent = OR.plural(hit.length, 'bite') + (hit.length > LIMIT ? ', showing the first ' + LIMIT + '. Search or pick an area to narrow it.' : '.');
      OR.$('#ql-list', root).innerHTML = hit.slice(0, LIMIT).map(cardHTML).join('') || '<p class="muted">Nothing matches.</p>';
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-m],[data-a],[data-focus],#ql-surprise'); if (!b) return;
      if (b.dataset.m) OR.go('#/learn' + (b.dataset.m === '30' ? '?m=30' : ''));
      else if (b.id === 'ql-surprise') { var p = pool().filter(function (x) { return !(st().done || {})[x.id]; }); p = p.length ? p : pool(); OR.go('#/learn/' + encodeURIComponent(p[Math.floor(Math.random() * p.length)].id)); }
      else if (b.dataset.focus != null) {
        var a = b.dataset.focus; put(function (q) { var f = (q.focus || DEFAULT_FOCUS).slice(), i = f.indexOf(a); if (i >= 0) f.splice(i, 1); else f.push(a); q.focus = f; });
        b.setAttribute('aria-pressed', focus().indexOf(a) >= 0); paintRec();
      } else { state.area = b.dataset.a; paintAreas(); paint(); }
    });
    OR.$('#ql-q', root).addEventListener('input', OR.debounce(function (e) { state.q = e.target.value.trim(); paint(); }, 120));
    OR.$('#ql-src', root).addEventListener('change', function (e) { state.src = e.target.value; paint(); });
    OR.$('#ql-status', root).addEventListener('change', function (e) { state.status = e.target.value; paint(); });
    paintRec(); paintAreas(); paint();
  }

  /* ---------- Player ---------- */
  function shuffle(a) { a = a.slice(); for (var j = a.length - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)), t = a[j]; a[j] = a[r]; a[r] = t; } return a; }
  function norm(s) { return String(s || '').toLowerCase().replace(/[`*_]/g, '').replace(/[^a-z0-9+#.]+/g, ' ').trim(); }
  var TYPE = { learn: 'Learn', check: 'Quick check', order: 'Put in order', match: 'Match up', fill: 'Fill the gap', code: 'See it in code', recap: 'Recap' };

  function renderPlayer(main, b) {
    var cards = b.cards, i = Math.min((st().pos || {})[b.id] || 0, cards.length - 1), res = {}, t0 = Date.now(), ui = {};
    main.innerHTML = '<div class="page ql-play"><header class="ql-top"><a class="icon-btn" href="#/learn' + (b.minutes === 30 ? '?m=30' : '') + '" aria-label="Back to Quick Learn">' + OR.icon('x') + '</a>' +
      '<div class="ql-bar" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="' + cards.length + '"><span></span></div><span class="faint num ql-pos"></span></header>' +
      '<p class="ql-title"><span class="chip">' + esc(b.area) + '</span> ' + esc(b.title) + '</p>' + OR.learningTools.readingHTML() + '<div class="ql-stage" id="ql-stage" aria-live="polite"></div>' +
      '<nav class="ql-foot" aria-label="Card navigation"><button class="btn" type="button" data-act="prev">' + OR.icon('chevron-left', 'icon-sm') + '<span>Back</span></button>' +
      '<button class="btn btn-ghost" type="button" data-act="ask">' + OR.icon('ai', 'icon-sm') + '<span>Ask</span></button>' +
      '<button class="btn btn-primary" type="button" data-act="next"><span>Next</span>' + OR.icon('chevron-right', 'icon-sm') + '</button></nav></div>';
    var root = main.firstChild, stage = OR.$('#ql-stage', root);
    OR.learningTools.bind(root);
    function savePos() { put(function (q) { q.pos[b.id] = i; }); }
    function lock(ok) { if (res[i] == null) res[i] = ok; }
    function feedback(ok, explain) {
      return '<div class="ql-fb ' + (ok ? 'is-ok' : 'is-no') + '" role="status">' + OR.icon(ok ? 'check' : 'x', 'icon-sm') + '<strong>' + (ok ? pick(['Nice.', 'Exactly.', 'Yes.', 'Spot on.']) : 'Not quite.') + '</strong>' + (explain ? '<div class="prose">' + OR.md(explain) + '</div>' : '') + '</div>';
    }
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function markQuestionSeen(c) {
      if (c.t !== 'check') return;
      var id = 'quick:' + b.id + ':' + i, fingerprint = OR.questionFingerprint(c);
      var seen = st().seenQuestions || {};
      if (seen[id] === fingerprint) return;
      put(function (q) { q.seenQuestions = q.seenQuestions || {}; q.seenQuestions[id] = fingerprint; });
      if (!OR.store.flush()) OR.toast('This question could not be saved as seen. Daily Signal may not include it later.', { tone: 'error' });
    }
    function paint() {
      var c = cards[i], h = '';
      markQuestionSeen(c);
      OR.$('.ql-bar span', root).style.transform = 'scaleX(' + ((i + 1) / cards.length) + ')';
      OR.$('.ql-bar', root).setAttribute('aria-valuenow', i + 1);
      OR.$('.ql-pos', root).textContent = (i + 1) + '/' + cards.length;
      OR.$('[data-act="prev"]', root).disabled = i === 0;
      OR.$('[data-act="next"] span', root).textContent = i === cards.length - 1 ? 'Finish' : 'Next';
      h += '<p class="ql-kind">' + esc(TYPE[c.t] || '') + '</p>';
      if (c.t === 'learn') h += '<h2 class="ql-h">' + esc(c.title) + '</h2><div class="prose">' + OR.md(c.body) + '</div>';
      else if (c.t === 'code') h += '<h2 class="ql-h">' + esc(c.title || 'In code') + '</h2>' + OR.codeBlock(c.code, { title: '', lang: c.lang || 'py' }) + (c.note ? '<div class="prose">' + OR.md(c.note) + '</div>' : '');
      else if (c.t === 'check') {
        ui.order = ui.order || {}; var ord = ui.order[i] = ui.order[i] || shuffle(c.choices.map(function (_, k) { return k; }));
        h += '<div class="prose ql-q">' + OR.md(c.q) + '</div>' + (c.code ? OR.codeBlock(c.code, { lang: c.lang || 'py' }) : '') + '<div class="ql-choices">' + ord.map(function (k) {
          var st2 = res[i] == null ? '' : (k === c.answer ? ' is-right' : ' is-wrong') + (ui.picked && ui.picked[i] === k ? ' is-picked' : '');
          return '<button type="button" class="ql-choice' + st2 + '" data-choice="' + k + '"' + (res[i] != null ? ' disabled' : '') + '><span class="prose">' + OR.inline(c.choices[k]) + '</span></button>';
        }).join('') + '</div>' + (res[i] != null ? feedback(res[i], c.explain) + (res[i] ? '' : OR.askWhyButton(c.q, c.choices[c.answer], c.explain, c.choices[ui.picked[i]])) : '');
      } else if (c.t === 'fill') {
        h += '<div class="prose ql-q">' + OR.md(c.prompt.replace('___', 'QLBLANKQL')).replace('QLBLANKQL', '<span class="ql-blank">' + (res[i] != null ? esc(c.answer) : '&#8203;') + '</span>') + '</div>' +
          (res[i] == null ? '<form class="ql-fill"><label class="sr-only" for="ql-in">Your answer</label><input class="input" id="ql-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the missing word"><button class="btn btn-primary" type="submit">Check</button><button class="btn btn-ghost" type="button" data-act="reveal">Show me</button></form>' : feedback(res[i], (res[i] ? '' : 'Answer: **' + c.answer + '**. ') + (c.explain || '')) +
            (res[i] || !(ui.typed && ui.typed[i]) ? '' : '<p class="faint">You typed: ' + esc(ui.typed[i]) + '</p><div class="btn-row"><button class="btn" type="button" data-act="override">' + OR.icon('check', 'icon-sm') + 'I was right</button>' + OR.askWhyButton(c.prompt, c.answer, c.explain, ui.typed[i]) + '</div>'));
      } else if (c.t === 'order') {
        ui.ord = ui.ord || {}; var o = ui.ord[i] = ui.ord[i] || { pool: shuffle(c.items.map(function (_, k) { return k; })), got: [] };
        h += '<h2 class="ql-h">' + esc(c.prompt) + '</h2><ol class="ql-got">' + o.got.map(function (k, n) { var ok = res[i] != null ? k === n : null; return '<li class="' + (ok === true ? 'is-right' : ok === false ? 'is-wrong' : '') + '"><button type="button" data-unpick="' + n + '"' + (res[i] != null ? ' disabled' : '') + '>' + OR.inline(c.items[k]) + '</button></li>'; }).join('') + '</ol>' +
          (res[i] == null ? '<p class="faint">Tap the steps in order. Tap a placed step to take it back.</p><div class="ql-pool">' + o.pool.filter(function (k) { return o.got.indexOf(k) < 0; }).map(function (k) { return '<button type="button" class="ql-chip" data-take="' + k + '">' + OR.inline(c.items[k]) + '</button>'; }).join('') + '</div>' +
            (o.got.length === c.items.length ? '<button class="btn btn-primary" type="button" data-act="check-order">Check order</button>' : '') : feedback(res[i], res[i] ? '' : 'Right order: ' + c.items.map(function (x, k) { return (k + 1) + '. ' + x; }).join('  \n')));
      } else if (c.t === 'match') {
        ui.mt = ui.mt || {}; var m = ui.mt[i] = ui.mt[i] || { right: shuffle(c.pairs.map(function (_, k) { return k; })), sel: null, done: {}, miss: 0 };
        h += '<h2 class="ql-h">' + esc(c.prompt) + '</h2><div class="ql-match"><div class="ql-col">' + c.pairs.map(function (p, k) {
          return '<button type="button" class="ql-m' + (m.done[k] ? ' is-right' : m.sel === k ? ' is-sel' : '') + '" data-ml="' + k + '"' + (m.done[k] ? ' disabled' : '') + ' aria-pressed="' + (m.sel === k) + '">' + OR.inline(p[0]) + '</button>'; }).join('') + '</div><div class="ql-col">' +
          m.right.map(function (k) { return '<button type="button" class="ql-m' + (m.done[k] ? ' is-right' : '') + '" data-mr="' + k + '"' + (m.done[k] ? ' disabled' : '') + '>' + OR.inline(c.pairs[k][1]) + '</button>'; }).join('') + '</div></div>' +
          (res[i] != null ? feedback(res[i], res[i] ? 'All matched on the first try.' : 'All matched, with ' + OR.plural(m.miss, 'miss', 'misses') + ' along the way.') : '<p class="faint">Tap a term, then its meaning.</p>');
      } else if (c.t === 'recap') {
        var inter = Object.keys(res).length, right = Object.keys(res).filter(function (k) { return res[k]; }).length;
        h += '<h2 class="ql-h">What you learned</h2><ul class="ql-recap">' + c.points.map(function (p) { return '<li>' + OR.inline(p) + '</li>'; }).join('') + '</ul>' +
          (inter ? '<p class="ql-score"><strong class="num">' + right + '/' + inter + '</strong> checks right on the first try.</p>' : '') +
          ((b.refs || []).length ? '<p class="ql-refs"><strong>Read more:</strong> ' + b.refs.map(function (r) { return '<a href="' + esc(r[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(r[0]) + OR.icon('external', 'icon-sm') + '</a>'; }).join(' · ') + '</p>' : '') +
          (b.next ? '<p><a class="btn" href="' + esc(b.next) + '">Go deeper' + OR.icon('arrow-right', 'icon-sm') + '</a></p>' : '');
      }
      stage.innerHTML = '<article class="ql-card ql-' + c.t + '">' + h + '</article>';
      var inp = OR.$('#ql-in', stage); if (inp && !matchMedia('(pointer: coarse)').matches) inp.focus();
    }
    function finish() {
      var inter = Object.keys(res).length, right = Object.keys(res).filter(function (k) { return res[k]; }).length, today = OR.today();
      put(function (q) { q.done[b.id] = { at: Date.now(), right: right, total: inter }; q.days[today] = (q.days[today] || 0) + 1; delete q.pos[b.id]; });
      OR.store.logMinutes(today, Math.min(b.minutes * 1.5, (Date.now() - t0) / 60000));
      if (!OR.store.flush()) OR.toast('Your result is saved for this session, but browser storage could not save it. Export a backup before closing.', { tone: 'error' });
      var nx = recommend(b.minutes === 30 ? 30 : 10, 3).filter(function (x) { return x.id !== b.id; });
      var recap = cards.filter(function (c) { return c.t === 'recap'; })[0], model = recap ? recap.points.join(' ') : b.hook;
      stage.innerHTML = '<article class="ql-card ql-end"><p class="ql-kind">Done</p><h2 class="ql-h display">' + pick(['Learned.', 'Another one down.', 'That’s in your head now.']) + '</h2>' +
        '<p>' + (inter ? '<strong class="num">' + right + '/' + inter + '</strong> on the first try. ' : '') + '<strong class="num">' + streak() + '</strong>-day streak.</p>' +
        '<div class="btn-row">' + (nx[0] ? '<a class="btn btn-primary" href="#/learn/' + encodeURIComponent(nx[0].id) + '">Next: ' + esc(nx[0].title) + '</a>' : '') + '<a class="btn" href="#/learn' + (b.minutes === 30 ? '?m=30' : '') + '">More bites</a></div>' +
        OR.learningTools.explainHTML('quick:' + b.id, model, b.title, false) + '</article>';
      OR.$('.ql-foot', root).hidden = true;
      OR.announce('Bite finished');
    }
    function go(d) {
      if (d > 0 && i === cards.length - 1) return finish();
      i = OR.clamp(i + d, 0, cards.length - 1); savePos(); paint(); root.scrollIntoView({ block: 'start' });
    }
    root.addEventListener('click', function (e) {
      var el = e.target.closest('[data-act],[data-choice],[data-take],[data-unpick],[data-ml],[data-mr]'); if (!el || el.disabled) return;
      var c = cards[i], a = el.dataset.act;
      if (a === 'prev') go(-1);
      else if (a === 'next') go(1);
      else if (a === 'ask') OR.assistant && OR.assistant.ask('Explain ' + (c.title || c.prompt || b.title).replace(/[`*_]/g, '') + (c.title ? ' (' + b.title + ')' : ''));
      else if (a === 'reveal') { lock(false); paint(); }
      else if (a === 'override') { res[i] = true; paint(); }
      else if (a === 'check-order') { var o = ui.ord[i]; lock(o.got.every(function (k, n) { return k === n; })); paint(); }
      else if (el.dataset.choice != null) { ui.picked = ui.picked || {}; ui.picked[i] = +el.dataset.choice; lock(+el.dataset.choice === c.answer); paint(); }
      else if (el.dataset.take != null) { ui.ord[i].got.push(+el.dataset.take); paint(); }
      else if (el.dataset.unpick != null) { ui.ord[i].got.splice(+el.dataset.unpick, 1); paint(); }
      else if (el.dataset.ml != null) { ui.mt[i].sel = +el.dataset.ml; paint(); }
      else if (el.dataset.mr != null) {
        var m = ui.mt[i]; if (m.sel == null) return;
        if (+el.dataset.mr === m.sel) { m.done[m.sel] = 1; m.sel = null; if (Object.keys(m.done).length === c.pairs.length) lock(!m.miss); paint(); }
        else { m.miss++; el.classList.add('is-wrong'); setTimeout(function () { el.classList.remove('is-wrong'); }, 450); }
      }
    });
    root.addEventListener('submit', function (e) {
      e.preventDefault(); var c = cards[i], v = norm(OR.$('#ql-in', root).value); if (!v) return;
      ui.typed = ui.typed || {}; ui.typed[i] = OR.$('#ql-in', root).value;
      lock([c.answer].concat(c.alts || []).some(function (x) { return norm(x) === v; })); paint();
    });
    // Swipe between cards (horizontal, not while scrolling a code block or dragging in a field).
    var sx = null, sy = 0;
    stage.addEventListener('touchstart', function (e) { if (e.target.closest('pre, input, .ql-match')) { sx = null; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (sx == null) return; var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) go(dx < 0 ? 1 : -1);
    }, { passive: true });
    function key(e) {
      if (e.target.closest('input, textarea, select, [contenteditable]') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    }
    document.addEventListener('keydown', key);
    paint();
    return function () { document.removeEventListener('keydown', key); };
  }

  OR.views.learn = {
    title: function (ctx) { var b = ctx.params.id && bite(decodeURIComponent(ctx.params.id)); return b ? b.title : 'Quick Learn'; },
    render: function (main, ctx) {
      if (!ctx.params.id) return renderIndex(main, ctx);
      var b = bite(decodeURIComponent(ctx.params.id));
      if (!b) { main.innerHTML = '<div class="page empty"><h1 class="empty-title display">That bite isn’t here</h1><a class="btn btn-primary" href="#/learn">Quick Learn</a></div>'; return; }
      return renderPlayer(main, b);
    }
  };

  OR.addSearch(function () {
    var out = [{ group: 'Quick Learn', title: 'Quick Learn', sub: '10 and 30 minute lessons', icon: 'zap', href: '#/learn', keywords: 'quick learn bite short lesson ten minutes' }];
    bites().filter(function (b) { return !b.gen || b.gen === 'Lesson' || b.gen === 'Sprint'; }).forEach(function (b) {
      out.push({ group: 'Quick Learn', title: b.title, sub: b.minutes + ' min · ' + b.area, icon: 'zap', href: '#/learn/' + encodeURIComponent(b.id), keywords: (b.tags || '') + ' ' + b.hook });
    });
    return out;
  });
})();
