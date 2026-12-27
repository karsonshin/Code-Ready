/* Code Ready: the daily coding problem on the Daily Signal page. One problem per date, picked from the whole bank,
   solved on the normal problem page. drafts.dailyCode.done[date] = { lc, late }; only on-the-day solves build the streak. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;

  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return (h ^ (h >>> 13)) >>> 0; }
  // Lowest hash of date + number wins, so adding problems to the bank leaves almost every past day unchanged. Premium ones are skipped.
  var cache = {};
  function pick(date) {
    if (!cache[date]) {
      var best = null, low = Infinity;
      OR.problems.forEach(function (p) { if (p.premium) return; var h = hash(date + ':' + p.lc); if (h < low) { low = h; best = p; } });
      cache[date] = best;
    }
    return cache[date];
  }
  function done() { var d = (OR.store.get().drafts.dailyCode || {}).done; return d && typeof d === 'object' ? d : {}; }
  function onTime(d, date) { return d[date] && !d[date].late; }
  function streaks() {
    var d = done(), day = OR.today(), now = 0, best = 0, run = 0, prev = '';
    if (!onTime(d, day)) day = OR.addDays(day, -1);   // today still open: yesterday's run is alive
    while (onTime(d, day)) { now++; day = OR.addDays(day, -1); }
    Object.keys(d).filter(function (k) { return onTime(d, k); }).sort().forEach(function (k) { run = prev && OR.addDays(prev, 1) === k ? run + 1 : 1; prev = k; if (run > best) best = run; });
    return { now: now, best: best, total: Object.keys(d).length };
  }
  function mark(date, lc, solved) {
    OR.store.update(function (s) {
      var c = s.drafts.dailyCode = s.drafts.dailyCode || {}, d = c.done = c.done || {};
      if (!solved) delete d[date];
      else if (!d[date]) d[date] = { lc: lc, late: date !== OR.today() };
    });
  }
  function viewedDate() { var m = location.hash.match(/[?&]daily=(\d{4}-\d{2}-\d{2})/); return m && m[1] <= OR.today() ? m[1] : ''; }
  // Any way of marking a problem solved counts. The timer saves status too, with minutes; that is not a solve.
  var setProblem = OR.store.setProblem;
  OR.store.setProblem = function (num, patch) {
    var out = setProblem.apply(this, arguments);
    if (patch.status && patch.minutes === undefined) {
      var solved = patch.status === 'solved' || patch.status === 'clean', past = viewedDate();
      [OR.today(), past].forEach(function (date) {
        if (date && pick(date).lc === +num && (solved || date === OR.today())) mark(date, +num, solved);
      });
      paintBanner(+num);
    }
    return out;
  };

  /* ---------- On the problem page ---------- */
  function bannerHTML(lc) {
    var past = viewedDate(), date = past && pick(past).lc === lc ? past : pick(OR.today()).lc === lc ? OR.today() : '';
    if (!date) return '';
    var rec = done()[date], today = date === OR.today(), s = streaks();
    return '<div class="dc-banner' + (rec ? ' is-done' : '') + '" data-date="' + date + '"><p><strong>' + (today ? 'Today’s daily problem' : 'Daily problem for ' + esc(OR.fmtDate(date, { month: 'short', day: 'numeric' }))) + '</strong> ' +
      (rec ? 'Done' + (rec.late ? ' (late, so it does not count toward the streak)' : '. Streak: ' + OR.plural(s.now, 'day')) + '.' : today ? 'Mark it solved to ' + (s.now ? 'keep your ' + s.now + '-day streak.' : 'start a streak.') : 'Past days fill the calendar but not the streak.') + '</p>' +
      '<div class="btn-row">' + (rec ? '' : '<button class="btn btn-sm btn-primary" type="button" data-dc-solved>I solved it</button>') + '<a class="btn btn-sm" href="#/daily">Calendar</a></div></div>';
  }
  function paintBanner(lc) { var el = document.getElementById('dc-slot'); if (el && +el.dataset.lc === lc) el.innerHTML = bannerHTML(lc); }
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('[data-dc-solved]')) return;
    var lc = +document.getElementById('dc-slot').dataset.lc, r = OR.store.problem(lc);
    var radio = document.querySelector('[data-status="' + (OR.isSolved(r.status) ? r.status : r.hints || r.sawSolution ? 'solved' : 'clean') + '"]');
    if (radio) radio.click();   // the page's own status control, so its record and review queue update too
  });

  /* ---------- On the Daily Signal page ---------- */
  var month = '';
  function calendarHTML() {
    var today = OR.today(), d = done(), y = +month.slice(0, 4), m = +month.slice(5, 7);
    var first = new Date(y, m - 1, 1).getDay(), days = new Date(y, m, 0).getDate(), cells = '';
    for (var i = 0; i < first; i++) cells += '<span></span>';
    for (var n = 1; n <= days; n++) {
      var date = month + '-' + String(n).padStart(2, '0'), rec = d[date];
      if (date > today) { cells += '<span class="dc-day is-future">' + n + '</span>'; continue; }
      var p = pick(date), label = OR.fmtDate(date, { month: 'long', day: 'numeric' }) + ': ' + p.title + ', ' + p.difficulty + (rec ? rec.late ? ', done late' : ', done' : ', not done');
      cells += '<a class="dc-day' + (rec ? rec.late ? ' is-late' : ' is-done' : '') + (date === today ? ' is-today' : '') + '" href="#/problem/' + p.lc + (date === today ? '' : '?daily=' + date) + '" aria-label="' + esc(label) + '" title="' + esc(p.title) + '">' + n + (rec ? '<i aria-hidden="true">✓</i>' : '') + '</a>';
    }
    return '<div class="dc-cal-head"><button class="btn btn-sm" type="button" data-dc-month="-1" aria-label="Previous month">' + OR.icon('chevron-left', 'icon-sm') + '</button>' +
      '<strong aria-live="polite">' + esc(OR.fmtDate(month + '-01', { month: 'long', year: 'numeric' })) + '</strong>' +
      '<button class="btn btn-sm" type="button" data-dc-month="1" aria-label="Next month"' + (month >= today.slice(0, 7) ? ' disabled' : '') + '>' + OR.icon('chevron-right', 'icon-sm') + '</button></div>' +
      '<div class="dc-grid">' + ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(function (w) { return '<b aria-hidden="true">' + w + '</b>'; }).join('') + cells + '</div>';
  }
  OR.dailyCodingHTML = function () {
    var today = OR.today(), p = pick(today), s = streaks(), rec = done()[today], meta = OR.topicMeta(p.topic) || {};
    month = today.slice(0, 7);
    return '<section class="dc" aria-labelledby="dc-h"><div class="dc-main"><h2 class="section-title" id="dc-h">Daily coding problem</h2>' +
      '<p class="dc-title"><span class="bib-tag">' + p.lc + '</span> <strong>' + esc(p.title) + '</strong></p>' +
      '<p class="pd-meta"><span class="diff diff-' + p.difficulty + '">' + p.difficulty + '</span><span>' + esc(meta.title || p.topic) + '</span></p>' +
      '<p><a class="btn btn-primary btn-lg" href="#/problem/' + p.lc + '">' + (rec ? 'Solved today. Open it again' : 'Solve today’s problem') + '</a></p>' +
      '<dl class="dc-stats"><div><dt>Streak</dt><dd class="num">' + s.now + '</dd></div><div><dt>Best</dt><dd class="num">' + s.best + '</dd></div><div><dt>Days solved</dt><dd class="num">' + s.total + '</dd></div></dl>' +
      '<p class="faint">A new problem each day. Mark it Solved on its page that day to build the streak. Tap a past date to catch up.</p></div>' +
      '<div class="dc-cal">' + calendarHTML() + '</div></section>';
  };
  OR.dailyCodingBind = function (root) {
    var cal = root && root.querySelector('.dc-cal');
    if (cal) cal.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dc-month]'); if (!b) return;
      var dt = new Date(+month.slice(0, 4), +month.slice(5, 7) - 1 + +b.dataset.dcMonth, 1);
      month = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0');
      cal.innerHTML = calendarHTML();
      var again = cal.querySelector('[data-dc-month="' + b.dataset.dcMonth + '"]:not([disabled])'); if (again) again.focus();
    });
  };
  OR.dailyCodingBanner = function (lc) { return '<div id="dc-slot" data-lc="' + lc + '">' + bannerHTML(lc) + '</div>'; };
})();
