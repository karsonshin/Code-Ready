/* Code Ready: Daily Signal, a repeatable five-question learning check-in. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc, ROUND_SIZE = 5;
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function dailyState() { var d = OR.store.get().drafts.daily5; return isObj(d) ? d : {}; }
  function history() { var h = dailyState().history; return isObj(h) ? h : {}; }
  function compareText(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
  function save(fn) {
    OR.store.update(function (s) {
      var d = s.drafts.daily5;
      if (!isObj(d)) d = s.drafts.daily5 = {};
      if (!isObj(d.history)) d.history = {};
      fn(d);
    });
  }
  function validQuestion(q) {
    return q && typeof q.q === 'string' && Array.isArray(q.choices) && q.choices.length >= 2 &&
      typeof q.answer === 'number' && isFinite(q.answer) && Math.floor(q.answer) === q.answer &&
      q.answer >= 0 && q.answer < q.choices.length;
  }
  function quizRows(list, prefix, label) {
    var out = [];
    var st = OR.store.get(), seen = st.drafts.quizSeen || {};
    (list || []).forEach(function (item) {
      (item.quiz || item.questions || []).forEach(function (q, i) {
        var id = prefix + ':' + item.id + ':' + i, saved = seen[id];
        if (!validQuestion(q) || !((st.quizzes[prefix + ':' + item.id] || {}).checked || {})[i]) return;
        if (saved && saved !== OR.questionFingerprint(q)) return;
        out.push({ id: id, type: 'lesson', source: label, q: q.q, code: q.code, lang: q.lang, choices: q.choices.slice(), answer: q.answer, explain: q.explain || '', owner: item.title });
      });
    });
    return out;
  }
  function pool() {
    var st = OR.store.get(), ql = st.drafts.ql || {}, seenQuick = ql.seenQuestions || {}, doneQuick = ql.done || {};
    var rows = quizRows(OR.topics, 'topic', 'DSA lesson')
      .concat(quizRows(OR.cs, 'cs', 'CS fundamentals'))
      .concat(quizRows(OR.certs, 'cert', 'Certification'))
      .concat(quizRows(OR.skills, 'skill', 'My stack'))
      .concat(quizRows(OR.gened, 'gened', 'General Education'));
    if (OR.quickLearn) OR.quickLearn.bites().forEach(function (b) {
      (b.cards || []).forEach(function (c, i) {
        var id = 'quick:' + b.id + ':' + i;
        if (c.t !== 'check' || !validQuestion(c)) return;
        var savedFingerprint = seenQuick[id], fingerprint = OR.questionFingerprint(c);
        if (savedFingerprint ? savedFingerprint !== fingerprint : !doneQuick[b.id]) return;
        rows.push({ id: id, type: 'quick', source: 'Quick Learn', q: c.q, code: c.code, lang: c.lang, choices: c.choices.slice(), answer: c.answer, explain: c.explain || '', owner: b.title });
      });
    });
    var shown = st.drafts['fc:shown'] || {};
    var seenCards = (OR.allCards ? OR.allCards() : OR.flashcards || []).filter(function (c) {
      return c && typeof c.front === 'string' && c.front && typeof c.back === 'string' && c.back &&
        (shown[c.id] || (st.cards[c.id] || {}).seen > 0);
    });
    seenCards.forEach(function (c) {
      var distractors = seenCards.filter(function (x) { return x.id !== c.id && x.back !== c.back; }).slice(0, 3);
      if (!distractors.length) return;
      var choices = [{ text: c.back, right: true }].concat(distractors.map(function (x) { return { text: x.back, right: false }; }));
      choices.sort(function (a, b) { return hash(c.id + ':' + a.text) - hash(c.id + ':' + b.text); });
      rows.push({ id: 'card:' + c.id, type: 'card', source: 'Flashcards', q: c.front, choices: choices.map(function (x) { return x.text; }), answer: choices.map(function (x) { return x.right; }).indexOf(true), explain: c.back, owner: c.deckName || c.deck || 'Flashcard review' });
    });
    var miss = (st.drafts.dailyEndless || {}).unknown || {};   // marked "I don't know" in unlimited practice
    Object.keys(miss).forEach(function (id) {
      var q = miss[id];
      if (validQuestion(q)) rows.push({ id: 'unk:' + id, type: 'lesson', source: 'Review bank', q: q.q, code: q.code, lang: q.lang, choices: q.choices.slice(), answer: q.answer, explain: q.explain || '', owner: q.owner || 'Unlimited practice' });
    });
    var unique = {}, out = [];
    rows.forEach(function (q) { if (!unique[q.id]) { unique[q.id] = true; out.push(q); } });
    return out;
  }
  // Authors mostly list the right answer first. Order by a day-seeded hash so friends still get the same round.
  function mixChoices(q, day) {
    var order = q.choices.map(function (c, n) { return n; }).sort(function (a, b) { return hash(day + q.id + ':' + a) - hash(day + q.id + ':' + b) || a - b; });
    return Object.assign({}, q, { choices: order.map(function (n) { return q.choices[n]; }), answer: order.indexOf(q.answer) });
  }
  function round(day) {
    var eligible = pool();
    if (eligible.length < ROUND_SIZE) throw new Error('Only ' + eligible.length + ' previously seen questions are ready. Study or review at least ' + ROUND_SIZE + ' questions first.');
    return eligible.sort(function (a, b) {
      return hash(day + ':' + a.id) - hash(day + ':' + b.id) || compareText(a.id, b.id);
    }).slice(0, ROUND_SIZE).map(function (q) { return mixChoices(q, day); });
  }
  function formatTime(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function questionSignature(questions) {
    return hash(JSON.stringify(questions.map(function (q) { return [q.id, q.q, q.code || '', q.choices, q.answer]; }))).toString(36);
  }
  function roundSignature(day) { return questionSignature(round(day)); }
  function code(day, score, seconds, signature) {
    return 'DS5-' + day.replace(/-/g, '') + '-' + score + '-' + seconds + '-' + (signature || roundSignature(day)).toUpperCase();
  }
  function streak() {
    var past = history(), d = OR.today(), n = 0;
    if (!past[d]) d = OR.addDays(d, -1);
    while (past[d]) { n++; d = OR.addDays(d, -1); }
    return n;
  }
  function intro(main, day, error) {
    var old = history()[day], available = pool().length, canStart = available >= ROUND_SIZE;
    main.innerHTML = '<div class="page daily"><header class="page-head"><div><p class="eyebrow">One small check-in, every day</p><h1 class="page-title display">Daily Signal</h1>' +
      '<p class="page-lede">A five-question daily check-in drawn only from questions you have already encountered. Follow the clue, choose the strongest answer, and see what you want to review.</p></div></header>' +
      (error ? '<p class="banner" role="alert">' + OR.icon('warning') + '<span>' + esc(error) + '</span></p>' : '') +
      '<section class="daily-start"><p class="daily-date">' + esc(OR.fmtDate(day, { weekday: 'long', month: 'long', day: 'numeric' })) + '</p><p><strong>Today’s streak: ' + streak() + '</strong> · ' + available + ' previously seen questions available.</p>' +
      '<p class="muted">Questions count after you check a lesson quiz, reach a Quick Learn check, or flip a flashcard. New material never appears here before you have seen it.</p>' +
      '<p class="muted">No account or server is involved. Finish the round and share its result code to compare scores with a classmate.</p>' +
      '<button class="btn btn-primary btn-lg" type="button" data-daily-start' + (canStart ? '' : ' disabled') + '>' + (old ? 'Play today again' : 'Start today’s check-in') + '</button>' +
      (!canStart ? '<p class="muted">Review at least ' + ROUND_SIZE + ' questions in Quick Learn, a lesson quiz, or flashcards to unlock today’s round.</p>' : '') +
      (old ? '<p class="muted">Your best today: ' + old.score + '/5 in ' + formatTime(old.seconds) + '.</p>' : '') + '</section>' +
      '<section class="daily-more"><p><strong>Want more than five?</strong> Unlimited practice mixes multiple choice, syntax, code output, fill-in-the-code and typed answers, and keeps your totals.</p><a class="btn btn-lg" href="#/daily/practice">' + OR.icon('zap', 'icon-sm') + 'Practice unlimited questions</a></section>' +
      (OR.dailyCodingHTML ? OR.dailyCodingHTML() : '') +
      '<section class="daily-how"><h2 class="section-title">How scoring works</h2><p>One point for each correct answer. Your score comes first; time breaks ties. A wrong answer is a cue for review, not a judgment about your ability.</p></section></div>';
    var root = main.firstChild;
    if (OR.dailyCodingBind) OR.dailyCodingBind(root);
    root.addEventListener('click', function (e) {
      if (!e.target.closest('[data-daily-start]')) return;
      var questions;
      try { questions = round(day); }
      catch (err) { OR.toast(err.message, { tone: 'error' }); return; }
      save(function (d) {
        d.current = {
          date: day,
          signature: questionSignature(questions),
          questions: questions.map(function (q) { return Object.assign({}, q, { choices: q.choices.slice() }); }),
          picks: [],
          index: 0,
          startedAt: Date.now()
        };
      });
      if (!OR.store.flush()) OR.toast('Your check-in could not be saved to browser storage. Your progress may be lost if you close this page.', { tone: 'error' });
      renderGame(main, day, questions);
    });
  }
  function resultHTML(day, result, inline) {
    var token = code(day, result.score, result.seconds, result.signature);
    return '<section class="daily-result' + (inline ? ' daily-result-inline' : '') + '"><p class="eyebrow">Your result</p><p class="daily-score display">' + result.score + '<span>/5</span></p>' +
      '<p>' + (result.score === 5 ? 'Perfect signal.' : result.score >= 3 ? 'Good work. Review the ones you missed.' : 'You found a few useful review targets.') + ' · ' + formatTime(result.seconds) + '</p>' +
      '<label class="field-label" for="daily-code">Shareable result code</label><div class="daily-share"><input class="input mono" id="daily-code" readonly value="' + token + '"><button class="btn" type="button" data-copy-code>Copy code</button></div>' +
      '<p class="faint">The code contains the date, score, time, and question-set tag—no name or account. Send it to someone with the same daily round.</p>' +
      '<form class="daily-compare"><label class="field-label" for="friend-code">Compare a friend’s code</label><div class="daily-share"><input class="input mono" id="friend-code" placeholder="DS5-YYYYMMDD-score-seconds-tag" autocomplete="off"><button class="btn" type="submit">Compare</button></div><p class="daily-compare-result" data-compare-result role="status"></p></form></section>';
  }
  function finish(main, day, questions, run) {
    if (!run || !Array.isArray(run.picks) || run.picks.length !== questions.length ||
        typeof run.startedAt !== 'number' || !isFinite(run.startedAt)) {
      intro(main, day, 'Your saved answers are incomplete. Start a new round to try again.');
      return;
    }
    var signature = questionSignature(questions);
    if (run.signature !== signature) {
      intro(main, day, 'The question set changed after this round started. Start a fresh round for a comparable score.');
      return;
    }
    var score = run.picks.filter(function (x, i) { return x === questions[i].answer; }).length;
    var seconds = Math.min(86400, Math.max(0, Math.round((Date.now() - run.startedAt) / 1000))), old = history()[day] || {};
    if (old.signature && old.signature !== signature) old = {};
    var best = typeof old.score !== 'number' || score > old.score || (score === old.score && seconds < old.seconds);
    var result = best ? { score: score, seconds: seconds, completedAt: Date.now(), signature: signature } : old;
    save(function (d) {
      d.history[day] = result;
      d.current = null;
    });
    OR.store.logActivity('quiz', 5, day);
    if (!OR.store.flush()) OR.toast('Your result could not be saved to browser storage. Export a backup before closing.', { tone: 'error' });
    showResult(main, day, result);
  }
  function showResult(main, day, result) {
    main.innerHTML = '<div class="page daily"><div class="page-head"><div><p class="eyebrow">Daily Signal · ' + esc(OR.fmtDate(day, { month: 'short', day: 'numeric' })) + '</p><h1 class="page-title display">Check-in complete</h1></div><a class="btn" href="#/learn">Review a Quick Learn lesson</a></div>' +
      resultHTML(day, result, false) + '<button class="btn btn-ghost" type="button" data-daily-again>Try again</button>' +
      '<section class="daily-more"><p><strong>Want more than five?</strong> Unlimited practice keeps your totals.</p><a class="btn btn-lg" href="#/daily/practice">' + OR.icon('zap', 'icon-sm') + 'Practice unlimited questions</a></section>' + (OR.dailyCodingHTML ? OR.dailyCodingHTML() : '') + '</div>';
    var root = main.firstChild;
    if (OR.dailyCodingBind) OR.dailyCodingBind(root);
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-copy-code],[data-daily-again]'); if (!b) return;
      if (b.dataset.copyCode != null) {
        var field = OR.$('#daily-code', root);
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(field.value).then(function () { OR.toast('Result code copied.', { tone: 'ok' }); }, function () { field.select(); OR.toast('Select and copy your result code.', { tone: 'info' }); });
        else { field.select(); OR.toast('Select and copy your result code.', { tone: 'info' }); }
      } else intro(main, day);
    });
    root.addEventListener('submit', function (e) {
      if (!e.target.matches('.daily-compare')) return;
      e.preventDefault();
      var val = OR.$('#friend-code', root).value.trim().toUpperCase(), m = val.match(/^DS5-(\d{4})(\d{2})(\d{2})-([0-5])-(\d{1,5})-([A-Z0-9]{1,8})$/);
      var out = OR.$('[data-compare-result]', root);
      if (!m) { out.textContent = 'That code does not match the expected format.'; return; }
      var friendDay = m[1] + '-' + m[2] + '-' + m[3], theirScore = +m[4], theirSeconds = +m[5];
      if (friendDay !== day || OR.daysBetween(friendDay, OR.today()) !== 0 || theirSeconds > 86400) { out.textContent = 'That result is not for today’s round.'; return; }
      if (m[6] !== (result.signature || roundSignature(day)).toUpperCase()) { out.textContent = 'That code is for a different question set. Make sure both of you have the same app version.'; return; }
      var ahead = result.score > theirScore || (result.score === theirScore && result.seconds < theirSeconds);
      var tie = result.score === theirScore && result.seconds === theirSeconds;
      out.textContent = tie ? 'Exact tie: same score and time.' : ahead ? 'You are ahead on today’s score.' : 'Your friend is ahead on today’s score.';
    });
  }
  function renderGame(main, day, questions) {
    var current = dailyState().current;
    if (!current || current.date !== day || !Array.isArray(current.picks) ||
        typeof current.index !== 'number' || Math.floor(current.index) !== current.index ||
        current.index < 0 || current.index >= questions.length) {
      intro(main, day, 'Your saved check-in could not be resumed. Start a new round to continue.');
      return;
    }
    if (current.signature !== questionSignature(questions)) {
      intro(main, day, 'The question set changed after this round started. Start a fresh round to continue.');
      return;
    }
    var i = current.index, q = questions[i], picked = current.picks[i];
    main.innerHTML = '<div class="page daily"><header class="daily-game-head"><a href="#/today">Exit check-in</a><span>Question ' + (i + 1) + ' of ' + questions.length + '</span><span class="chip">' + esc(q.source) + '</span></header>' +
      '<div class="daily-progress" role="progressbar" aria-label="Daily check-in progress" aria-valuemin="0" aria-valuemax="' + questions.length + '" aria-valuenow="' + (i + 1) + '"><span style="width:' + Math.round((i + 1) / questions.length * 100) + '%"></span></div>' +
      '<article class="daily-question"><p class="eyebrow">' + esc(q.owner) + '</p><h1 class="display">' + OR.md(q.q) + '</h1>' + (q.code ? OR.codeBlock(q.code, { lang: q.lang || 'py' }) : '') +
      '<div class="daily-choices">' + q.choices.map(function (c, n) {
        var cls = picked == null ? '' : (n === q.answer ? ' is-right' : ' is-wrong') + (n === picked ? ' is-picked' : '');
        return '<button class="daily-choice' + cls + '" type="button" data-daily-choice="' + n + '"' + (picked != null ? ' disabled' : '') + '>' + OR.md(c) + '</button>';
      }).join('') + '</div>' +
      (picked != null ? '<div class="daily-feedback" role="status"><strong>' + (picked === q.answer ? 'Correct.' : 'Not quite.') + '</strong><p>' + OR.md(q.explain || q.choices[q.answer]) + '</p>' + (picked === q.answer ? '' : OR.askWhyButton(q.q, q.choices[q.answer], q.explain, q.choices[picked])) + '<button class="btn btn-primary" type="button" data-daily-next>' + (i === questions.length - 1 ? 'See my score' : 'Next prompt') + '</button></div>' : '') +
      '</article></div>';
    var root = main.firstChild;
    root.addEventListener('click', function (e) {
      var choice = e.target.closest('[data-daily-choice]'), next = e.target.closest('[data-daily-next]');
      if (choice && picked == null) {
        var answer = +choice.dataset.dailyChoice;
        save(function (d) { d.current.picks[i] = answer; });
        if (answer === q.answer && q.id.indexOf('unk:') === 0) OR.store.update(function (s) { delete ((s.drafts.dailyEndless || {}).unknown || {})[q.id.slice(4)]; });
        if (!OR.store.flush()) OR.toast('Your answer could not be saved to browser storage. Your progress may be lost if you close this page.', { tone: 'error' });
        renderGame(main, day, questions);
      } else if (next) {
        var nextIndex = i + 1;
        if (nextIndex >= questions.length) {
          var run = dailyState().current;
          finish(main, day, questions, run);
        } else {
          save(function (d) { d.current.index = nextIndex; });
          if (!OR.store.flush()) OR.toast('Your check-in could not be saved to browser storage. Your progress may be lost if you close this page.', { tone: 'error' });
          renderGame(main, day, questions);
        }
      }
    });
  }
  OR.views.daily = {
    title: function () { return 'Daily Signal'; },
    render: function (main, ctx) {
      if (ctx && ctx.params && ctx.params.mode === 'practice' && OR.dailyPractice) return OR.dailyPractice(main);
      var day = OR.today(), current = dailyState().current;
      if (current && current.date === day) {
        try {
          var saved = current.questions;
          if (!Array.isArray(saved) || saved.length !== ROUND_SIZE || !saved.every(validQuestion)) saved = round(day);
          renderGame(main, day, saved);
        }
        catch (e) { intro(main, day, e.message); }
      } else if (history()[day]) showResult(main, day, history()[day]);
      else intro(main, day);
    }
  };
  OR.addSearch(function () {
    return [{ group: 'Practice', title: 'Daily Signal', sub: 'Five-question daily check-in', icon: 'zap', href: '#/daily', keywords: 'daily warm up game score compare' }];
  });
})();
