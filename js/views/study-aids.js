/* Code Ready: ways to take material in faster: a depth switch (30 seconds, 2 minutes, full), the CS Master
   concept map / check questions / plain words, and brute force beside the optimal solution. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;

  /* ---------- Depth switch. One saved choice; until you pick, each page keeps its usual amount. ---------- */
  var DEPTHS = [['short', '30 seconds'], ['mid', '2 minutes'], ['full', 'Full']];
  OR.depth = function (fallback) { var d = OR.store.get().drafts.depth; return d && d.v ? d.v : fallback; };
  OR.depthHTML = function (current) {
    return '<div class="seg depth" role="group" aria-label="How much to show">' + DEPTHS.map(function (d) {
      return '<button type="button" data-depth-go="' + d[0] + '" aria-pressed="' + (d[0] === current) + '">' + d[1] + '</button>';
    }).join('') + '</div>';
  };
  // root carries data-depth; CSS does the hiding.
  OR.depthSet = function (root, v, remember) {
    root.dataset.depth = v;
    OR.$$('[data-depth-go]', root).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.depthGo === v)); });
    OR.$$('.m-hard', root).forEach(function (d) { d.open = v === 'full'; });
    if (remember) OR.store.update(function (s) { s.drafts.depth = { v: v }; });
  };

  /* ---------- CS Master ---------- */
  function title(id) { var s = (OR.master || []).filter(function (x) { return x.id === id; })[0]; return s ? s.title : ''; }
  OR.conceptMapHTML = function (id) {
    var all = OR.masterNeeds || {}, needs = all[id] || [], leads = Object.keys(all).filter(function (k) { return all[k].indexOf(id) >= 0; });
    function col(label, ids, none) {
      return '<div><span class="faint">' + label + '</span>' + (ids.length ? ids.map(function (i) { return '<button class="chip" type="button" data-go="' + i + '">' + esc(title(i)) + '</button>'; }).join('') : '<span class="faint">' + none + '</span>') + '</div>';
    }
    return '<div class="m-map" role="group" aria-label="Where this fits">' + col('Read first', needs, 'Start here') + '<b aria-hidden="true">→</b><div><strong>' + esc(title(id)) + '</strong></div><b aria-hidden="true">→</b>' + col('Leads to', leads, 'Nothing further') + '</div>';
  };
  OR.hardHTML = function (id, h, i) {
    var a = ((OR.masterAids || {})[id] || [])[i];
    return '<details class="m-hard"><summary>' + esc(h[0]) + '</summary><div class="m-hard-in">' +
      (a ? '<button class="btn btn-sm" type="button" data-plain aria-pressed="false">Plain words</button><p class="m-plain" hidden>' + OR.inline(a[2]) + '</p>' : '') +
      '<div class="prose m-prose m-exact">' + OR.md(h[1]) + '</div>' +
      (a ? '<div class="m-check"><p><strong>Check yourself:</strong> ' + OR.inline(a[0]) + '</p><button class="btn btn-sm" type="button" data-answer aria-expanded="false">Show answer</button><p class="m-answer" role="status" hidden>' + OR.inline(a[1]) + '</p></div>' : '') +
      '</div></details>';
  };
  document.addEventListener('click', function (e) {
    var p = e.target.closest && e.target.closest('[data-plain],[data-answer]');
    if (!p) return;
    var box = p.closest('.m-hard-in');
    if (p.hasAttribute('data-plain')) {
      var on = p.getAttribute('aria-pressed') !== 'true';
      p.setAttribute('aria-pressed', String(on)); p.textContent = on ? 'Full explanation' : 'Plain words';
      box.querySelector('.m-plain').hidden = !on; box.querySelector('.m-exact').hidden = on;
    } else {
      var open = p.getAttribute('aria-expanded') !== 'true';
      p.setAttribute('aria-expanded', String(open)); p.textContent = open ? 'Hide answer' : 'Show answer';
      box.querySelector('.m-answer').hidden = !open;
    }
  });

  /* ---------- Brute force beside the optimal solution ---------- */
  function bare(line) { return line.replace(/\s*#.*$/, '').trim(); }
  OR.bruteHTML = function (lc, solution) {
    var brute = (OR.brute || {})[lc], best = solution && solution.code && (typeof solution.code === 'string' ? solution.code : solution.code.py);
    if (!brute || !best) return '';
    var had = {}; brute.split('\n').forEach(function (l) { had[bare(l)] = true; });
    var why = '';
    (OR.topics || []).forEach(function (t) { (t.worked || []).forEach(function (w) { if (!why && +w.lc === +lc && w.brute) why = w.brute; }); });
    function column(label, code, mark) {
      return '<figure><figcaption>' + label + '</figcaption><pre class="md-code"><code>' + code.replace(/\s+$/, '').split('\n').map(function (l) {
        var s = bare(l);
        return '<span class="bx-line' + (mark && s && !had[s] && !/^(class|def) /.test(s) ? ' bx-new' : '') + '">' + (esc(l) || ' ') + '</span>';
      }).join('') + '</code></pre></figure>';
    }
    return '<details class="tp-card bx"><summary>Compare with brute force</summary>' + (why ? '<div class="prose">' + OR.md(why) + '</div>' : '') +
      '<div class="sh-cmp">' + column('Brute force (Python)', brute, false) + column('Optimal (Python)', best, true) + '</div>' +
      '<p class="faint">Highlighted lines are the ones the optimal solution changes or adds.</p></details>';
  };
})();
