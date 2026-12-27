/* Code Ready: extras for solving on the problem page: phone key row, saved solution history, complexity guess, teach it back. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;

  /* ---------- Phone key row ---------- */
  var KEYS = [['Tab', '    '], ['(', '()'], [')', ')'], ['[', '[]'], ['{', '{}'], [':', ':'], ['=', ' = '], ['.', '.'], ['_', '_'], ['"', '""'], ['<', ' < '], ['>', ' > '], ['+', ' + '], ['-', ' - ']];
  OR.keyRowHTML = function () {
    return '<div class="keyrow" role="toolbar" aria-label="Code keys">' + KEYS.map(function (k) { return '<button type="button" data-key="' + esc(k[1]) + '">' + esc(k[0]) + '</button>'; }).join('') +
      '<button type="button" data-move="-1" aria-label="Cursor left">←</button><button type="button" data-move="1" aria-label="Cursor right">→</button></div>';
  };

  /* ---------- Solution history: every run is kept (last 10), to reload or compare ---------- */
  function list(key) { var h = OR.store.get().drafts['hist:' + key]; return Array.isArray(h) ? h : []; }
  OR.solutionHistory = {
    add: function (key, lang, code, r) {
      var h = list(key); if (!code.trim() || (h[0] && h[0].code === code && h[0].lang === lang)) return;
      var cases = r.cases || [];
      OR.store.update(function (s) { s.drafts['hist:' + key] = [{ at: Date.now(), lang: lang, code: code.slice(0, 8000), pass: cases.filter(function (c) { return c.pass; }).length, total: cases.length }].concat(h).slice(0, 10); });
    },
    mount: function (host, key, load) {
      var picked = [], open = false;
      function label(x) { return new Date(x.at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' · ' + OR.langName(x.lang) + (x.total ? ' · ' + x.pass + '/' + x.total : ''); }
      function paint() {
        var h = list(key);
        host.innerHTML = !h.length ? '' : '<details class="tp-card sh"' + (open ? ' open' : '') + '><summary>My solutions (' + h.length + ')</summary><ul>' + h.map(function (x, i) {
          return '<li><label><input type="checkbox" data-cmp="' + i + '"' + (picked.indexOf(i) >= 0 ? ' checked' : '') + '> ' + esc(label(x)) + '</label><button class="btn btn-sm" type="button" data-load="' + i + '">Load</button></li>';
        }).join('') + '</ul><p class="faint">Tick two to compare them side by side.</p>' + (picked.length === 2 ? '<div class="sh-cmp">' + picked.map(function (i) { return '<figure><figcaption>' + esc(label(h[i])) + '</figcaption><pre class="md-code"><code>' + esc(h[i].code) + '</code></pre></figure>'; }).join('') + '</div>' : '') + '</details>';
        var d = host.querySelector('details'); if (d) d.addEventListener('toggle', function () { open = d.open; });
      }
      host.addEventListener('change', function (e) { var c = e.target.closest('[data-cmp]'); if (!c) return; var i = +c.dataset.cmp; picked = picked.filter(function (x) { return x !== i; }); if (c.checked) picked = picked.concat(i).slice(-2); paint(); });
      host.addEventListener('click', function (e) { var b = e.target.closest('[data-load]'); if (b) load(list(key)[+b.dataset.load]); });
      paint();
      return { refresh: function () { picked = []; paint(); } };
    }
  };

  /* ---------- Complexity guess, before the solution is shown ---------- */
  var BIG = ['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)', 'O(m + n)', 'O(m · n)', 'Something else'];
  function guesses(lc) { return OR.store.get().drafts['guess:' + lc] || {}; }
  OR.guessHTML = function (lc) {
    var g = guesses(lc);
    return '<div class="cx-guess"><p><strong>Guess first:</strong> what should the solution cost?</p>' + ['time', 'space'].map(function (k) {
      return '<label>' + (k === 'time' ? 'Time' : 'Space') + ' <select class="select select-sm" data-guess="' + k + '"><option value="">Pick one</option>' + BIG.map(function (o) { return '<option' + (g[k] === o ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></label>';
    }).join('') + '</div>';
  };
  OR.complexityOf = function (sol) {
    if (!sol) return null;
    if (sol.time) return { time: sol.time, space: sol.space };
    var t = String(sol.explain || ''), time = t.match(/(O\([^()]*(?:\([^()]*\))?[^()]*\))\s*time/i) || t.match(/time[^.O]{0,12}(O\([^()]*(?:\([^()]*\))?[^()]*\))/i), space = t.match(/(O\([^()]*(?:\([^()]*\))?[^()]*\))\s*(?:extra |auxiliary )?space/i) || t.match(/space[^.O]{0,12}(O\([^()]*(?:\([^()]*\))?[^()]*\))/i);
    return time || space ? { time: time && time[1], space: space && space[1] } : null;
  };
  OR.complexityHTML = function (sol, lc) {
    var c = OR.complexityOf(sol); if (!c) return '';
    var g = guesses(lc), said = [g.time && 'time ' + g.time, g.space && 'space ' + g.space].filter(Boolean).join(', ');
    return '<p class="cx-answer"><strong>Time:</strong> ' + esc(c.time || 'see above') + ' <strong>Space:</strong> ' + esc(c.space || 'see above') + (said ? '<br><span class="faint">You guessed ' + esc(said) + '.</span>' : '') + '</p>';
  };
  document.addEventListener('change', function (e) {
    var s = e.target.closest && e.target.closest('[data-guess]'), slot = document.getElementById('pd-solution');
    if (!s || !slot) return;
    var lc = slot.dataset.lc;
    OR.store.update(function (st) { var g = st.drafts['guess:' + lc] = st.drafts['guess:' + lc] || {}; g[s.dataset.guess] = s.value; });
  });

  /* ---------- Teach it back ---------- */
  var POINTS = ['Restated the problem in my own words', 'Walked through an example and an edge case', 'Described the brute force and why it is too slow', 'Explained the key idea', 'Gave time and space complexity', 'Said how I would test it'];
  OR.teachBack = function (host, lc) {
    var key = 'teach:' + lc, saved = OR.store.get().drafts[key] || {}, SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null;
    host.innerHTML = '<p class="field-hint">Explain your solution as if to an interviewer, out loud or in writing, then tick what you covered.</p>' +
      (SR ? '<button class="btn btn-sm" type="button" data-mic>' + OR.icon('play', 'icon-sm') + 'Start talking</button>' : '<p class="faint">Speech to text is not available in this browser, so type it (your keyboard’s microphone works too).</p>') +
      '<label class="sr-only" for="tb-text">Your explanation</label><textarea class="textarea" id="tb-text" rows="4">' + esc(saved.text || '') + '</textarea>' +
      '<ul class="tb-points">' + POINTS.map(function (p, i) { return '<li><label><input type="checkbox" data-point="' + i + '"' + ((saved.done || [])[i] ? ' checked' : '') + '> ' + p + '</label></li>'; }).join('') + '</ul>';
    var ta = host.querySelector('textarea'), mic = host.querySelector('[data-mic]');
    function save() { OR.store.update(function (s) { s.drafts[key] = { text: ta.value, done: OR.$$('[data-point]', host).map(function (c) { return c.checked; }) }; }); }
    var soon = OR.debounce(save, 500);
    ta.addEventListener('input', soon); host.addEventListener('change', save);
    function stop() { if (!rec) return; var r = rec; rec = null; r.stop(); mic.innerHTML = OR.icon('play', 'icon-sm') + 'Start talking'; }
    if (mic) mic.addEventListener('click', function () {
      if (rec) return stop();
      rec = new SR(); rec.continuous = true; rec.lang = 'en-US';
      rec.onresult = function (e) { for (var k = e.resultIndex; k < e.results.length; k++) if (e.results[k].isFinal) ta.value += (ta.value ? ' ' : '') + e.results[k][0].transcript.trim(); soon(); };
      rec.onend = function () { stop(); };
      rec.start(); mic.innerHTML = OR.icon('stop', 'icon-sm') + 'Stop';
    });
    return stop;
  };
})();
