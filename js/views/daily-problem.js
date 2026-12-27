/* Code Ready: the daily coding problem on the Daily Signal page. One problem per date, picked from the whole bank,
   solved on the normal problem page. drafts.dailyCode.done[date] = { lc, late }; only on-the-day solves build the streak. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;

  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return (h ^ (h >>> 13)) >>> 0; }
  // Lowest hash of date + number wins, so adding problems to the bank leaves almost every past day unchanged. Premium ones are skipped.
  var cache = {};
  function pick(date) {
    var rec = done()[date];
    if (rec && OR.problem(rec.lc)) return OR.problem(rec.lc);   // a finished day keeps its problem even after the bank grows
    if (!cache[date]) {
      var best = null, low = Infinity;
      OR.problems.forEach(function (p) { if (p.premium) return; var h = hash(date + ':' + p.lc); if (h < low) { low = h; best = p; } });
      cache[date] = best;
    }
    return cache[date];
  }
  function done() { var d = (OR.store.get().drafts.dailyCode || {}).done; return d && typeof d === 'object' ? d : {}; }
  function onTime(d, date) { return d[date] && !d[date].late; }
  // Walk the days in order. Every 7th day of a run earns a freeze (3 at most); a missed day spends one instead of ending the run.
  function streaks() {
    var d = done(), today = OR.today(), keys = Object.keys(d).filter(function (k) { return onTime(d, k); }).sort();
    var now = 0, best = 0, freezes = 0, frozen = {};
    for (var day = keys[0]; day && day <= today; day = OR.addDays(day, 1)) {
      if (onTime(d, day)) { now++; if (now > best) best = now; if (now % 7 === 0 && freezes < 3) freezes++; }
      else if (day === today) break;                       // today is still open
      else if (now && freezes) { freezes--; frozen[day] = true; }
      else { now = 0; freezes = 0; }
    }
    return { now: now, best: best, total: Object.keys(d).length, freezes: freezes, frozen: frozen };
  }
  /* Weekly challenge: one Hard problem per week, counted if marked solved during that week. */
  function weekStart(date) { var dt = OR.parseDate(date); return OR.addDays(date, -((dt.getDay() + 6) % 7)); }
  function weekly(week) {
    var best = null, low = Infinity;
    OR.problems.forEach(function (p) { if (p.premium || p.difficulty !== 'Hard') return; var h = hash('week:' + week + ':' + p.lc); if (h < low) { low = h; best = p; } });
    return best;
  }
  function weeksDone() { var w = (OR.store.get().drafts.dailyCode || {}).weeks; return w && typeof w === 'object' ? w : {}; }
  /* A month badge needs every one of its days done (late catch-ups count). */
  function badges() {
    var by = {}; Object.keys(done()).forEach(function (k) { var m = k.slice(0, 7); by[m] = (by[m] || 0) + 1; });
    return Object.keys(by).sort().filter(function (m) { return by[m] === new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate(); });
  }
  function reminder(time) {
    var stamp = OR.today().replace(/-/g, ''), t = time.replace(':', '') + '00';
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Code Ready//Daily//EN', 'BEGIN:VEVENT', 'UID:code-ready-daily-' + stamp + '@code-ready', 'DTSTAMP:' + stamp + 'T000000Z',
      'DTSTART:' + stamp + 'T' + t, 'DURATION:PT20M', 'RRULE:FREQ=DAILY', 'SUMMARY:Code Ready daily problem', 'DESCRIPTION:Solve today’s problem to keep your streak.',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Daily problem', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'code-ready-daily.ics';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function mark(date, lc, solved) {
    OR.store.update(function (s) {
      var c = s.drafts.dailyCode = s.drafts.dailyCode || {}, d = c.done = c.done || {};
      if (!solved) delete d[date];
      else if (!d[date]) d[date] = { lc: lc, late: date !== OR.today() };
    });
  }
  function viewedDate() { var m = location.hash.match(/[?&]daily=(\d{4}-\d{2}-\d{2})/); return m && m[1] <= OR.today() ? m[1] : ''; }
  // Any way of marking a problem solved counts. Timer, hint and run saves carry other fields too; those are not a solve.
  var setProblem = OR.store.setProblem;
  OR.store.setProblem = function (num, patch) {
    var out = setProblem.apply(this, arguments);
    if (patch.status && Object.keys(patch).length === 1) {
      var solved = patch.status === 'solved' || patch.status === 'clean', past = viewedDate();
      [OR.today(), past].forEach(function (date) {
        if (date && pick(date).lc === +num && (solved || date === OR.today())) mark(date, +num, solved);
      });
      var week = weekStart(OR.today());
      if (solved && weekly(week) && weekly(week).lc === +num && !weeksDone()[week]) {
        OR.store.update(function (s) { var c = s.drafts.dailyCode = s.drafts.dailyCode || {}; (c.weeks = c.weeks || {})[week] = +num; });
        OR.toast('Weekly challenge done. Badge earned.', { tone: 'ok' });
      }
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
    var today = OR.today(), d = done(), frozen = streaks().frozen, y = +month.slice(0, 4), m = +month.slice(5, 7);
    var first = new Date(y, m - 1, 1).getDay(), days = new Date(y, m, 0).getDate(), cells = '';
    for (var i = 0; i < first; i++) cells += '<span></span>';
    for (var n = 1; n <= days; n++) {
      var date = month + '-' + String(n).padStart(2, '0'), rec = d[date];
      if (date > today) { cells += '<span class="dc-day is-future">' + n + '</span>'; continue; }
      var p = pick(date), label = OR.fmtDate(date, { month: 'long', day: 'numeric' }) + ': ' + p.title + ', ' + p.difficulty + (rec ? rec.late ? ', done late' : ', done' : ', not done');
      cells += '<a class="dc-day' + (rec ? rec.late ? ' is-late' : ' is-done' : '') + (frozen[date] ? ' is-frozen' : '') + (date === today ? ' is-today' : '') + '" href="#/problem/' + p.lc + (date === today ? '' : '?daily=' + date) + '" aria-label="' + esc(label) + '" title="' + esc(p.title) + '">' + n + (frozen[date] ? '<i aria-hidden="true">❄</i>' : rec ? '<i aria-hidden="true">✓</i>' : '') + '</a>';
    }
    return '<div class="dc-cal-head"><button class="btn btn-sm" type="button" data-dc-month="-1" aria-label="Previous month">' + OR.icon('chevron-left', 'icon-sm') + '</button>' +
      '<strong aria-live="polite">' + esc(OR.fmtDate(month + '-01', { month: 'long', year: 'numeric' })) + '</strong>' +
      '<button class="btn btn-sm" type="button" data-dc-month="1" aria-label="Next month"' + (month >= today.slice(0, 7) ? ' disabled' : '') + '>' + OR.icon('chevron-right', 'icon-sm') + '</button></div>' +
      '<div class="dc-grid">' + ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(function (w) { return '<b aria-hidden="true">' + w + '</b>'; }).join('') + cells + '</div>';
  }
  function extrasHTML() {
    var week = weekStart(OR.today()), w = weekly(week), got = weeksDone(), months = badges(), n = Object.keys(got).length;
    var shelf = months.map(function (m) { return '<span class="chip dc-badge">🏅 ' + esc(OR.fmtDate(m + '-01', { month: 'short', year: 'numeric' })) + '</span>'; }).join('') +
      (n ? '<span class="chip dc-badge">⚔️ ' + OR.plural(n, 'weekly challenge') + '</span>' : '');
    return '<div class="dc-extra">' +
      (w ? '<div><h3 class="sub-title">Weekly challenge</h3><p><a href="#/problem/' + w.lc + '"><span class="num faint">' + w.lc + '</span> ' + esc(w.title) + '</a> <span class="diff diff-Hard">Hard</span></p><p class="faint">' + (got[week] ? 'Done this week.' : 'Mark it Solved by Sunday for a badge.') + '</p></div>' : '') +
      '<div><h3 class="sub-title">Badges</h3>' + (shelf ? '<p class="dc-shelf">' + shelf + '</p>' : '<p class="faint">Finish every daily problem in a month, or a weekly challenge, to earn one.</p>') + '</div>' +
      '<div><h3 class="sub-title">Reminder</h3><p class="dc-remind"><label class="sr-only" for="dc-time">Reminder time</label><input class="input" type="time" id="dc-time" value="09:00"><button class="btn" type="button" data-dc-ics>Add to calendar</button></p><p class="faint">Downloads a daily repeating event.</p></div></div>';
  }
  // Where you stand on today's problem, from the same record the problem page shows.
  function recordLine(lc) {
    var r = OR.store.problem(lc), bits = [];
    if (r.status && r.status !== 'todo') bits.push(OR.statusLabel(r.status));
    if (r.runs && r.lastRun && r.lastRun.total) bits.push('last run ' + r.lastRun.pass + '/' + r.lastRun.total);
    if (r.minutes) bits.push(OR.fmtMin(r.minutes));
    return bits.length ? '<p class="faint dc-record">Your record: ' + esc(bits.join(' · ')) + '</p>' : '';
  }
  OR.dailyCodingHTML = function () {
    var today = OR.today(), p = pick(today), s = streaks(), rec = done()[today], meta = OR.topicMeta(p.topic) || {};
    month = today.slice(0, 7);
    return '<section class="dc" aria-labelledby="dc-h"><div class="dc-main"><h2 class="section-title" id="dc-h">Daily coding problem</h2>' +
      '<p class="dc-title"><span class="bib-tag">' + p.lc + '</span> <strong>' + esc(p.title) + '</strong></p>' +
      '<p class="pd-meta"><span class="diff diff-' + p.difficulty + '">' + p.difficulty + '</span><span>' + esc(meta.title || p.topic) + '</span></p>' +
      recordLine(p.lc) + '<p><a class="btn btn-primary btn-lg" href="#/problem/' + p.lc + '">' + (rec ? 'Solved today. Open it again' : 'Solve today’s problem') + '</a></p>' +
      '<dl class="dc-stats"><div><dt>Streak</dt><dd class="num">' + s.now + '</dd></div><div><dt>Best</dt><dd class="num">' + s.best + '</dd></div><div><dt>Days solved</dt><dd class="num">' + s.total + '</dd></div><div><dt>Freezes</dt><dd class="num">' + s.freezes + '</dd></div></dl>' +
      '<p class="faint">A new problem each day. Mark it Solved on its page that day to build the streak. Tap a past date to catch up. Every 7 days in a row earns a freeze that covers one missed day.</p></div>' +
      '<div class="dc-cal">' + calendarHTML() + '</div>' + extrasHTML() + '</section>';
  };
  OR.dailyCodingBind = function (root) {
    var ics = root && root.querySelector('[data-dc-ics]');
    if (ics) ics.addEventListener('click', function () { reminder(root.querySelector('#dc-time').value || '09:00'); });
    var cal = root && root.querySelector('.dc-cal');
    if (cal) cal.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dc-month]'); if (!b) return;
      var dt = new Date(+month.slice(0, 4), +month.slice(5, 7) - 1 + +b.dataset.dcMonth, 1);
      month = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0');
      cal.innerHTML = calendarHTML();
      var again = cal.querySelector('[data-dc-month="' + b.dataset.dcMonth + '"]:not([disabled])'); if (again) again.focus();
    });
  };
  OR.dailyCodingDates = function (lc) { var d = done(); return Object.keys(d).filter(function (k) { return d[k].lc === lc; }).sort(); };
  OR.dailyCodingRefresh = paintBanner;
  OR.dailyCodingStats = streaks;
  OR.dailyCodingFor = function (lc) { return pick(OR.today()).lc === lc || (viewedDate() && pick(viewedDate()).lc === lc); };
  OR.dailyCodingBanner = function (lc) { return '<div id="dc-slot" data-lc="' + lc + '">' + bannerHTML(lc) + '</div>'; };
})();
