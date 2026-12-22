/* Code Ready: Patterns (#/patterns).
   The LeetCode patterns playbook (data/patterns/playbook.js, OR.patterns: track format) with, on top, a tool that reads
   the input bounds and says which running time will pass and which algorithms fit. The bounds table is a rule of thumb
   (about 10^8 simple operations per second in C++/Java, several times fewer in Python), and the page says so. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;
  OR.patterns = OR.patterns || [];
  // [max n, target complexity, what usually fits]
  var BOUNDS = [
    [11, 'O(n!) or O(n · n!)', 'All permutations; brute-force every ordering ([[backtracking|backtracking]]).'],
    [22, 'O(2ⁿ · n) or O(2ⁿ · n²)', 'Every subset, [[bitmask-dp|bitmask DP]] over subsets (traveling salesman style), meet in the middle up to about 40.'],
    [100, 'O(n⁴)', 'Four nested loops; DP over pairs of pairs.'],
    [500, 'O(n³)', '[[interval-dp|Interval DP]], Floyd–Warshall [[shortest-paths|all-pairs shortest paths]], triple loops.'],
    [5000, 'O(n²)', 'Double loops, [[dp-2d|2D DP]] (edit distance, LCS), all pairs, O(n²) [[lis|LIS]].'],
    [100000, 'O(n log n) or O(n √n)', '[[sorting|Sorting]], [[heaps|heaps]], [[binary-search|binary search]] (also on the answer), [[segment-tree|segment]] / [[fenwick|Fenwick]] trees, [[shortest-paths|Dijkstra]].'],
    [1000000, 'O(n) or O(n log n) with a small constant', '[[sliding-window|Sliding window]], [[two-pointers|two pointers]], [[prefix-sums|prefix sums]], [[arrays-hashing|hash maps]], [[monotonic|monotonic stack]], [[graphs|BFS/DFS]] on V + E, [[union-find|union-find]].'],
    [1e9, 'O(log n) or O(√n)', '[[binary-search|Binary search on the answer]], [[math|math]] (gcd, fast power), checking divisors up to √n.'],
    [Infinity, 'O(1) or O(log n)', 'A formula, fast exponentiation, digit-by-digit work, or binary search over a value range.']
  ];
  function wiki(s) { return String(s).replace(/\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g, function (_, id, label) { return '<a href="#/topic/' + id + '">' + esc(label) + '</a>'; }); }
  function parseN(v) {
    v = String(v || '').trim().toLowerCase().replace(/[, _]/g, '');
    var m = v.match(/^(\d+(?:\.\d+)?)(?:\*?(?:10\^|e)(\d+))?$/) || v.match(/^10\^(\d+)$/);
    if (!m) return NaN;
    if (/^10\^/.test(v)) return Math.pow(10, +m[1]);
    return +m[1] * (m[2] ? Math.pow(10, +m[2]) : 1);
  }
  function tool() {
    return '<section class="tp-sec pt-tool" id="csf-bounds" aria-labelledby="pt-h"><h2 class="tp-h" id="pt-h">Read the constraints first</h2>' +
      '<p>The input bounds tell you how fast the solution must be. A typical judge allows about 1–2 seconds, roughly <strong>10⁸ simple operations</strong> in C++ or Java, and several times fewer in Python. Type the largest <code>n</code> from the constraints.</p>' +
      '<form class="pt-form" id="pt-form"><label class="field-label" for="pt-n">Largest n</label><input class="input" id="pt-n" inputmode="text" autocomplete="off" placeholder="e.g. 10^5, 2*10^5, 5000, 20"><button class="btn btn-primary" type="submit">What fits?</button></form>' +
      '<p class="pt-out" id="pt-out" aria-live="polite"></p>' +
      '<div class="table-wrap"><table class="table pt-table"><caption class="sr-only">Input size to target running time</caption><thead><tr><th scope="col">n up to about</th><th scope="col">Aim for</th><th scope="col">What usually fits</th></tr></thead><tbody>' +
      BOUNDS.map(function (r, k) { return '<tr data-k="' + k + '"><th scope="row" class="num">' + (r[0] === Infinity ? 'larger than 10⁹' : r[0] >= 1e9 ? '10⁹' : r[0].toLocaleString('en-US')) + '</th><td class="num">' + esc(r[1]) + '</td><td>' + wiki(r[2]) + '</td></tr>'; }).join('') +
      '</tbody></table></div><p class="faint">A rule of thumb, not a law: constants, the language and the number of test cases matter. Two inputs (n and m, or n queries) multiply: n = m = 10⁵ rules out O(n · m). Values up to 10⁹ but n small usually means work on n, not on the values; values small (≤ 10⁶) can mean counting arrays or a sieve.</p></section>';
  }
  function renderPage(main) {
    var t = OR.patterns[0], cleanup;
    if (!t) {
      main.innerHTML = '<div class="page csf tp"><h1 class="page-title display">Patterns</h1>' + tool() + '<p class="muted">The full playbook is loading in a later update. Meanwhile see the <a href="#/cheatsheets/patterns">pattern cheat sheet</a> and <a href="#/detective">Pattern Detective</a>.</p></div>';
    } else {
      OR.renderTrack(main, t, { href: '#/patterns', home: ['Learn', '#/topics'], n: 1, deck: ['patterns', 'Patterns'], quizKey: 'patterns:' + t.id, top: tool(), extraToc: [['bounds', 'Read the constraints first', 'top']] });
      cleanup = main.firstChild._diagramCleanup;
    }
    var root = main.firstChild, out = OR.$('#pt-out', root);
    var dtHost = document.createElement('section'); dtHost.className = 'section pt-detective'; var bnd = OR.$('#csf-bounds', root); if (bnd && bnd.parentNode) bnd.parentNode.insertBefore(dtHost, bnd); else root.appendChild(dtHost);
    var dtOff = OR.detectiveMount ? OR.detectiveMount(dtHost) : null;
    OR.$('#pt-form', root).addEventListener('submit', function (e) {
      e.preventDefault();
      var n = parseN(OR.$('#pt-n', root).value);
      OR.$$('.pt-table tr', root).forEach(function (tr) { tr.classList.remove('is-hit'); });
      if (!(n > 0)) { out.textContent = 'Type a number like 100000, 10^5 or 2*10^5.'; return; }
      var k = 0; while (n > BOUNDS[k][0]) k++;
      OR.$('.pt-table tr[data-k="' + k + '"]', root).classList.add('is-hit');
      out.innerHTML = 'n ≈ ' + esc(n.toLocaleString('en-US')) + ': aim for <strong>' + esc(BOUNDS[k][1]) + '</strong>. ' + wiki(BOUNDS[k][2]);
    });
    return function () { if (dtOff) dtOff(); if (cleanup) cleanup(); };
  }
  OR.trackCards(OR.patterns, 'patterns');
  OR.views.patterns = { title: function () { return 'Patterns'; }, render: renderPage };
  OR.addSearch(function () {
    var out = [{ group: 'Patterns', title: 'Patterns playbook', sub: 'Constraints to complexity, every pattern', icon: 'grid', href: '#/patterns', keywords: 'leetcode patterns constraints input size big o complexity which algorithm' }];
    (OR.patterns[0] ? OR.patterns[0].sections : []).forEach(function (s) { out.push({ group: 'Patterns', title: s.title, sub: 'Patterns playbook', icon: 'grid', href: '#/patterns' }); });
    return out;
  });
})();
