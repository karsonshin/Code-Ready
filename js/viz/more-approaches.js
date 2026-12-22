/* Code Ready: "same problem, different algorithm" visualizers. Each has an approach picker so the single-algorithm visualizers
   (two pointers, Kadane, KMP, sieve, DP, union-find, Dijkstra, LIS) have alternatives to switch to. Built on OR.vizKit. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc, K = OR.vizKit, F = K.facts;
  function cells(arr, o) {
    o = o || {};
    return '<div class="va" style="--n:' + arr.length + '"><div class="va-row">' + arr.map(function (x, i) {
      return '<span class="va-cell' + ((o.ok || []).indexOf(i) >= 0 ? ' ok' : (o.cur || []).indexOf(i) >= 0 ? ' cur' : '') + ((o.gone || []).indexOf(i) >= 0 ? ' gone' : '') + '"><b>' + esc(x) + '</b><small>' + (o.idx === false ? '' : i) + '</small></span>';
    }).join('') + '</div></div>';
  }
  function read(pairs) { return '<dl class="va-read">' + pairs.map(function (p) { return '<div><dt>' + p[0] + '</dt><dd>' + p[1] + '</dd></div>'; }).join('') + '</dl>'; }
  function opt(m) { return Object.keys(m).map(function (k) { return [k, m[k][0]]; }); }

  // ---- Two sum ----
  var TS = { brute: ['Brute force (all pairs)', 'O(n²) time, O(1) space', 'Nothing to set up, but checks every pair. Fine for tiny inputs.'], hash: ['Hash map', 'O(n) time, O(n) space', 'One pass; remembers what it has seen. The usual answer when order matters or data is unsorted.'], two: ['Sort + two pointers', 'O(n log n) time, O(1) extra', 'No extra memory beyond the sort, but you lose original positions unless you keep them.'] };
  K('two-sum', {
    label: 'Two sum, three ways',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'hash', options: opt(TS) }, { k: 'nums', label: 'Numbers (up to 10)', type: 'text', value: '8 3 11 5 2 9' }, { k: 't', label: 'Target sum', type: 'text', value: '14' }],
    presets: [['No answer', { t: '100' }], ['Answer at the end', { nums: '1 2 3 4 5 6 7 8', t: '15' }]],
    steps: { check: { label: 'Check', tone: 'accent' }, found: { label: 'Found', tone: 'ok' } },
    frames: function (v) {
      var a = K.nums(v.nums, 10, -99, 99), t = Number(v.t); if (!a || !isFinite(t)) return 'Use whole numbers.'; var out = [], ops = 0, i, j;
      function snap(step, note, hi, found, extra) { out.push({ step: step, note: note, a: a2.slice(), hi: hi, found: found || null, ops: ops, extra: extra || '' }); }
      var a2 = a.slice();
      if (v.algo === 'two') a2 = a.slice().sort(function (x, y) { return x - y; });
      snap('start', TS[v.algo][0] + ': find two numbers that add to ' + t + '.', []);
      var hit = null;
      if (v.algo === 'brute') { for (i = 0; i < a.length && !hit; i++) for (j = i + 1; j < a.length; j++) { ops++; var ok = a[i] + a[j] === t; snap(ok ? 'found' : 'check', a[i] + ' + ' + a[j] + ' = ' + (a[i] + a[j]) + (ok ? '. Found!' : ', not ' + t + '.'), [i, j], ok ? [i, j] : null); if (ok) { hit = 1; break; } } }
      else if (v.algo === 'hash') { var seen = {}; for (i = 0; i < a.length; i++) { ops++; var need = t - a[i]; var m = Object.keys(seen).map(function (k) { return k + '→' + seen[k]; }).join(', ');
        if (need in seen) { snap('found', a[i] + ' needs ' + need + ', and the map already has it (index ' + seen[need] + '). Found!', [seen[need], i], [seen[need], i], 'map: ' + m); hit = 1; break; }
        snap('check', a[i] + ' needs ' + need + '. Not in the map yet, so remember ' + a[i] + '.', [i], null, 'map: ' + (m || 'empty')); seen[a[i]] = i; } }
      else { var l = 0, r = a2.length - 1; while (l < r) { ops++; var s = a2[l] + a2[r]; if (s === t) { snap('found', a2[l] + ' + ' + a2[r] + ' = ' + t + '. Found!', [l, r], [l, r]); hit = 1; break; } snap('check', a2[l] + ' + ' + a2[r] + ' = ' + s + (s < t ? ', too small: move the left pointer right.' : ', too big: move the right pointer left.'), [l, r]); if (s < t) l++; else r--; } }
      snap('done', hit ? 'Done after ' + ops + ' check' + (ops === 1 ? '' : 's') + '.' : 'No pair adds to ' + t + ' (' + ops + ' checks).', [], out[out.length - 1].found);
      return out;
    },
    paint: function (stage, f) { stage.innerHTML = cells(f.a, { cur: f.hi, ok: f.found || [] }) + read([['checks', '<b class="num">' + f.ops + '</b>']]) + (f.extra ? '<p class="mono">' + esc(f.extra) + '</p>' : ''); },
    facts: function (v) { var s = TS[v.algo]; return F(s[0] + ': trade-offs', [['Cost', s[1]], ['Pick it when', s[2]]]); }
  });

  // ---- Maximum subarray ----
  var MS = { brute: ['Brute force', 'O(n²)', 'Try every start and end. Simple and obviously correct; use it to check the others.'], kadane: ['Kadane’s algorithm', 'O(n)', 'One pass keeping the best slice ending here. The standard answer.'], dc: ['Divide and conquer', 'O(n log n)', 'Best of left half, right half, or a slice crossing the middle. Slower than Kadane, but parallelisable.'] };
  K('max-subarray', {
    label: 'Maximum subarray, three ways',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'kadane', options: opt(MS) }, { k: 'nums', label: 'Numbers (up to 10, negatives welcome)', type: 'text', value: '-2 1 -3 4 -1 2 1 -5 4' }],
    presets: [['All negative', { nums: '-5 -2 -8 -1 -4' }], ['All positive', { nums: '3 1 4 1 5 9' }]],
    steps: { check: { label: 'Consider', tone: 'accent' }, best: { label: 'New best', tone: 'ok' } },
    frames: function (v) {
      var a = K.nums(v.nums, 10, -99, 99); if (!a) return 'Use whole numbers.'; var out = [], ops = 0, best = [-1, -1, -Infinity];
      function snap(step, note, rg) { out.push({ step: step, note: note, a: a, rg: rg, best: best.slice(), ops: ops }); }
      function upd(l, r, s, why) { ops++; if (s > best[2]) { best = [l, r, s]; snap('best', why + ' Sum ' + s + ' is the best so far.', [l, r]); } else snap('check', why + ' Sum ' + s + ' does not beat ' + best[2] + '.', [l, r]); }
      snap('start', MS[v.algo][0] + ': find the contiguous slice with the largest sum.', null);
      var i, j, s;
      if (v.algo === 'brute') { for (i = 0; i < a.length; i++) { s = 0; for (j = i; j < a.length; j++) { s += a[j]; upd(i, j, s, 'Slice ' + i + '..' + j + '.'); } } }
      else if (v.algo === 'kadane') { var cur = 0, st = 0; for (i = 0; i < a.length; i++) { if (cur < 0 || i === 0) { cur = a[i]; st = i; } else cur += a[i]; upd(st, i, cur, 'Best slice ending at ' + i + ' ' + (st === i ? 'restarts here (the running sum was not helping).' : 'extends the previous one.')); } }
      else { (function rec(lo, hi) { if (lo === hi) { upd(lo, lo, a[lo], 'Single item.'); return { l: lo, r: lo, s: a[lo] }; } var mid = (lo + hi) >> 1, L = rec(lo, mid), R = rec(mid + 1, hi), sl = -Infinity, cs = 0, bl = mid, k;
        for (k = mid; k >= lo; k--) { cs += a[k]; if (cs > sl) { sl = cs; bl = k; } } var sr = -Infinity, br = mid + 1; cs = 0; for (k = mid + 1; k <= hi; k++) { cs += a[k]; if (cs > sr) { sr = cs; br = k; } }
        var C = { l: bl, r: br, s: sl + sr }, win = [L, R, C].sort(function (x, y) { return y.s - x.s; })[0]; upd(win.l, win.r, win.s, 'Range ' + lo + '..' + hi + ': best of left, right and crossing the middle.'); return win; })(0, a.length - 1); }
      snap('done', 'Best slice is ' + best[0] + '..' + best[1] + ' with sum ' + best[2] + ', found with ' + ops + ' considerations.', [best[0], best[1]]); return out;
    },
    paint: function (stage, f) { var cur = [], ok = []; if (f.rg) for (var i = f.rg[0]; i <= f.rg[1]; i++) (f.step === 'best' || f.step === 'done' ? ok : cur).push(i); stage.innerHTML = cells(f.a, { cur: cur, ok: ok }) + read([['best sum', '<b class="num">' + (f.best[2] === -Infinity ? '—' : f.best[2]) + '</b>'], ['considered', '<b class="num">' + f.ops + '</b>']]); },
    facts: function (v) { var s = MS[v.algo]; return F(s[0] + ': trade-offs', [['Cost', s[1]], ['Pick it when', s[2]]]); }
  });

  // ---- Substring search ----
  var SS = { naive: ['Naive', 'O(n · m) worst', 'Slide the pattern one step and compare. Simplest; fine for short patterns and random text.'], kmp: ['KMP', 'O(n + m)', 'Never re-reads text letters thanks to a failure table. Guaranteed linear.'], rk: ['Rabin-Karp', 'O(n + m) average', 'Compares a hash of each window first and checks letters only on a hash match. Great for many patterns at once.'] };
  K('substring-search', {
    label: 'Substring search, three ways',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'kmp', options: opt(SS) }, { k: 't', label: 'Text (up to 24)', type: 'text', value: 'aabaabaaabaab' }, { k: 'p', label: 'Pattern (up to 8)', type: 'text', value: 'aabaaab' }],
    presets: [['Worst case for naive', { t: 'aaaaaaaaaaaaab', p: 'aaaab' }], ['No match', { t: 'abcdefghijkl', p: 'xyz' }]],
    steps: { cmp: { label: 'Compare', tone: 'accent' }, match: { label: 'Match', tone: 'ok' } },
    frames: function (v) {
      var T = v.t.slice(0, 24), P = v.p.slice(0, 8); if (!T || !P || P.length > T.length) return 'Type a text and a shorter pattern.'; var out = [], ops = 0, hits = [];
      function snap(step, note, off, ti, pj, ex) { out.push({ step: step, note: note, T: T, P: P, off: off, ti: ti, pj: pj, ops: ops, hits: hits.slice(), ex: ex || '' }); }
      snap('start', SS[v.algo][0] + ': find “' + P + '” inside “' + T + '”.', 0, -1, -1);
      var i, j;
      if (v.algo === 'naive') { for (i = 0; i + P.length <= T.length; i++) { for (j = 0; j < P.length; j++) { ops++; var eq = T[i + j] === P[j]; snap('cmp', 'Offset ' + i + ': ' + T[i + j] + ' vs ' + P[j] + (eq ? ' matches.' : ' differs, so slide by one.'), i, i + j, j); if (!eq) break; } if (j === P.length) { hits.push(i); snap('match', 'Whole pattern matches at offset ' + i + '.', i, -1, -1); } } }
      else if (v.algo === 'kmp') { var f = [0], k = 0; for (i = 1; i < P.length; i++) { while (k && P[i] !== P[k]) k = f[k - 1]; if (P[i] === P[k]) k++; f[i] = k; } var q = 0;
        for (i = 0; i < T.length; i++) { while (q && T[i] !== P[q]) { ops++; snap('cmp', T[i] + ' ≠ ' + P[q] + ': fall back using the table to pattern position ' + f[q - 1] + ' (no text letter is re-read).', i - q, i, q, 'failure table: ' + f.join(' ')); q = f[q - 1]; } ops++; var e = T[i] === P[q]; snap('cmp', T[i] + ' vs ' + P[q] + (e ? ' matches.' : ' differs at the start of the pattern.'), i - q, i, q, 'failure table: ' + f.join(' ')); if (e) q++; if (q === P.length) { hits.push(i - q + 1); snap('match', 'Whole pattern matches at offset ' + (i - q + 1) + '.', i - q + 1, -1, -1, 'failure table: ' + f.join(' ')); q = f[q - 1]; } } }
      else { var H = function (s) { var h = 0; for (var z = 0; z < s.length; z++) h = (h * 31 + s.charCodeAt(z)) % 997; return h; }, hp = H(P);
        for (i = 0; i + P.length <= T.length; i++) { var hw = H(T.slice(i, i + P.length)); ops++; if (hw !== hp) snap('cmp', 'Window hash ' + hw + ' ≠ pattern hash ' + hp + ': skip without comparing letters.', i, -1, -1, 'pattern hash ' + hp); else { var same = T.substr(i, P.length) === P; ops += P.length; snap(same ? 'match' : 'cmp', 'Hashes match (' + hw + '), so compare letters: ' + (same ? 'real match.' : 'a hash collision, not a match.'), i, -1, -1, 'pattern hash ' + hp); if (same) hits.push(i); } } }
      snap('done', hits.length ? 'Found at offset' + (hits.length > 1 ? 's ' : ' ') + hits.join(', ') + ' using ' + ops + ' operations.' : 'No match (' + ops + ' operations).', 0, -1, -1); return out;
    },
    paint: function (stage, f) {
      var pad = []; for (var i = 0; i < f.off; i++) pad.push('');
      var tt = f.T.split(''), pp = pad.concat(f.P.split('')); stage.innerHTML = '<p class="faint">text</p><div class="va" style="--n:' + tt.length + '"><div class="va-row">' + tt.map(function (c, i) { return '<span class="va-cell' + (f.hits.some(function (h) { return i >= h && i < h + f.P.length; }) ? ' ok' : '') + (i === f.ti ? ' cur' : '') + '"><b>' + esc(c) + '</b><small>' + i + '</small></span>'; }).join('') + '</div></div>' +
        '<p class="faint">pattern, slid to offset ' + f.off + '</p><div class="va" style="--n:' + tt.length + '"><div class="va-row">' + pp.map(function (c, i) { return c === '' ? '<span class="va-cell" style="visibility:hidden"><b>.</b></span>' : '<span class="va-cell' + (i - f.off === f.pj ? ' cur' : '') + '"><b>' + esc(c) + '</b></span>'; }).join('') + '</div></div>' + read([['operations', '<b class="num">' + f.ops + '</b>']]) + (f.ex ? '<p class="mono">' + esc(f.ex) + '</p>' : '');
    },
    facts: function (v) { var s = SS[v.algo]; return F(s[0] + ': trade-offs', [['Cost', s[1]], ['Pick it when', s[2]]]); }
  });

  // ---- Primes ----
  var PR = { trial: ['Trial division', 'O(n√n) overall', 'Tests each number on its own. Best for checking one number, wasteful for all numbers up to n.'], sieve: ['Sieve of Eratosthenes', 'O(n log log n)', 'Crosses out multiples of each prime. Best for every prime up to n; needs O(n) memory.'] };
  K('primes', {
    label: 'Finding primes, two ways',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'sieve', options: opt(PR) }, { k: 'n', label: 'Up to', type: 'select', value: '50', options: [['30', '30'], ['50', '50'], ['100', '100']] }],
    steps: { prime: { label: 'Prime', tone: 'ok' }, comp: { label: 'Composite', tone: 'accent' } },
    frames: function (v) {
      var n = +v.n, st = {}, out = [], ops = 0, i, j;
      function snap(step, note, cur) { var c = {}; Object.keys(st).forEach(function (k) { c[k] = st[k]; }); out.push({ step: step, note: note, n: n, st: c, cur: cur, ops: ops }); }
      snap('start', PR[v.algo][0] + ': green = prime, grey = composite.', -1);
      if (v.algo === 'trial') { for (i = 2; i <= n; i++) { var d = 2, comp = false; for (; d * d <= i; d++) { ops++; if (i % d === 0) { comp = true; break; } } st[i] = comp ? 'c' : 'p'; snap(comp ? 'comp' : 'prime', i + ': ' + (comp ? 'divisible by ' + d + ', composite.' : 'no divisor up to √' + i + ', prime.') + ' Running total of divisions: ' + ops + '.', i); } }
      else { for (i = 2; i <= n; i++) st[i] = 'u'; for (i = 2; i * i <= n; i++) if (st[i] === 'u') { for (j = i * i; j <= n; j += i) { if (st[j] === 'u') { st[j] = 'c'; } ops++; } snap('comp', i + ' is prime: cross out its multiples starting at ' + i * i + ' (' + ops + ' crossings so far).', i); }
        for (i = 2; i <= n; i++) if (st[i] === 'u') st[i] = 'p'; snap('prime', 'Everything left standing is prime.', -1); }
      var cnt = Object.keys(st).filter(function (k) { return st[k] === 'p'; }).length; snap('done', cnt + ' primes up to ' + n + ' using ' + ops + ' operations.', -1); return out;
    },
    paint: function (stage, f) { var items = []; for (var i = 2; i <= f.n; i++) items.push(i); stage.innerHTML = '<div class="va-row mv-chips">' + items.map(function (i) { return '<span class="va-cell ' + (f.st[i] === 'p' ? 'ok' : f.st[i] === 'c' ? 'gone' : '') + (i === f.cur ? ' cur' : '') + '" style="min-width:34px"><b>' + i + '</b></span>'; }).join('') + '</div>' + read([['operations', '<b class="num">' + f.ops + '</b>']]); },
    facts: function (v) { var s = PR[v.algo]; return F(s[0] + ': trade-offs', [['Cost', s[1]], ['Pick it when', s[2]]]); }
  });

  // ---- Fibonacci / DP styles ----
  var FB = { rec: ['Plain recursion', 'O(2ⁿ) time', 'Clear but recomputes the same values again and again.'], memo: ['Memoization (top-down)', 'O(n) time, O(n) space', 'Same recursion with a cache: each value computed once, only the ones needed.'], tab: ['Tabulation (bottom-up)', 'O(n) time, O(1) with two variables', 'Fill from the smallest upward. No recursion, easiest to optimise memory.'] };
  K('fib-dp', {
    label: 'Fibonacci: recursion, memoization, tabulation',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'rec', options: opt(FB) }, { k: 'n', label: 'n', type: 'select', value: '7', options: [['5', '5'], ['6', '6'], ['7', '7'], ['8', '8']] }],
    steps: { call: { label: 'Call', tone: 'accent' }, hit: { label: 'Cache hit', tone: 'ok' } },
    frames: function (v) {
      var n = +v.n, out = [], calls = 0, memo = {}, tab = [];
      function snap(step, note) { out.push({ step: step, note: note, calls: calls, memo: Object.keys(memo).map(function (k) { return [k, memo[k]]; }), tab: tab.slice() }); }
      snap('start', FB[v.algo][0] + ' computing fib(' + n + '). The counter shows how many function calls or steps it takes.');
      if (v.algo === 'rec') (function f(k) { calls++; if (k < 2) { snap('call', 'fib(' + k + ') = ' + k + ' (base case). Calls so far: ' + calls + '.'); return k; } var r = f(k - 1) + f(k - 2); snap('call', 'fib(' + k + ') = ' + r + ' after recomputing both children. Calls so far: ' + calls + '.'); return r; })(n);
      else if (v.algo === 'memo') (function f(k) { calls++; if (k in memo) { snap('hit', 'fib(' + k + ') is already cached: ' + memo[k] + '. No recomputation.'); return memo[k]; } var r = k < 2 ? k : f(k - 1) + f(k - 2); memo[k] = r; snap('call', 'Compute fib(' + k + ') = ' + r + ' and cache it.'); return r; })(n);
      else { tab = [0, 1]; snap('call', 'Start the table with fib(0) = 0 and fib(1) = 1.'); for (var i = 2; i <= n; i++) { calls++; tab.push(tab[i - 1] + tab[i - 2]); snap('call', 'fib(' + i + ') = fib(' + (i - 1) + ') + fib(' + (i - 2) + ') = ' + tab[i] + '.'); } }
      snap('done', 'Finished with ' + calls + ' call' + (calls === 1 ? '' : 's') + ' for fib(' + n + ').'); return out;
    },
    paint: function (stage, f) { stage.innerHTML = read([['calls / steps', '<b class="num">' + f.calls + '</b>']]) + (f.memo.length ? '<p class="faint">cache</p><div class="va-row mv-chips">' + f.memo.map(function (m) { return '<span class="va-cell ok"><b>' + m[1] + '</b><small>fib ' + m[0] + '</small></span>'; }).join('') + '</div>' : '') + (f.tab.length ? '<p class="faint">table</p>' + cells(f.tab, { ok: [f.tab.length - 1] }) : ''); },
    facts: function (v) { var s = FB[v.algo]; return F(s[0] + ': trade-offs', [['Cost', s[1]], ['Pick it when', s[2]]]); }
  });

  // ---- Connected components ----
  var CC = { dfs: ['Depth-first search', 'O(V + E)', 'Go deep with a stack. Short recursive code; deep graphs can overflow the call stack.'], bfs: ['Breadth-first search', 'O(V + E)', 'Spread in rings with a queue. Same cost; also gives shortest hop counts.'], uf: ['Union-find', 'About O(E · α(V))', 'Merge sets edge by edge. Best when edges arrive over time and you keep asking “same group?”.'] };
  K('components', {
    label: 'Connected components, three ways',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'dfs', options: opt(CC) }, { k: 'e', label: 'Edges a-b (nodes 0 to 9)', type: 'text', value: '0-1 1-2 3-4 5-6 6-7 7-5' }, { k: 'n', label: 'Nodes', type: 'select', value: '9', options: [['6', '6'], ['9', '9'], ['10', '10']] }],
    steps: { visit: { label: 'Visit', tone: 'accent' }, comp: { label: 'New group', tone: 'ok' } },
    frames: function (v) {
      var n = +v.n, E = v.e.split(/[\s,]+/).filter(Boolean).map(function (x) { return x.split('-').map(Number); });
      if (E.some(function (x) { return x.length !== 2 || !(x[0] >= 0 && x[0] < n && x[1] >= 0 && x[1] < n); })) return 'Write edges like 0-1 2-3, using nodes 0 to ' + (n - 1) + '.';
      var adj = [], i; for (i = 0; i < n; i++) adj.push([]); E.forEach(function (x) { adj[x[0]].push(x[1]); adj[x[1]].push(x[0]); });
      var col = [], out = [], g = 0, ex = ''; for (i = 0; i < n; i++) col.push(-1);
      function snap(step, note) { out.push({ step: step, note: note, col: col.slice(), n: n, ex: ex, g: g }); }
      snap('start', CC[v.algo][0] + ': colour every node by the group it belongs to.');
      if (v.algo === 'uf') { var par = []; for (i = 0; i < n; i++) par.push(i); var find = function (x) { while (par[x] !== x) x = par[x]; return x; };
        E.forEach(function (x) { var a = find(x[0]), b = find(x[1]); if (a !== b) par[a] = b; ex = 'parent: ' + par.join(' '); var roots = {}; for (var z = 0; z < n; z++) roots[find(z)] = 1; var ids = Object.keys(roots); for (z = 0; z < n; z++) col[z] = ids.indexOf(String(find(z))); g = ids.length; snap('visit', 'Edge ' + x[0] + '-' + x[1] + (a === b ? ': already in the same group, nothing to do.' : ': merge their groups.') + ' Groups now: ' + g + '.'); }); }
      else { for (var s = 0; s < n; s++) { if (col[s] >= 0) continue; var cur = g++, todo = [s]; col[s] = cur; ex = (v.algo === 'dfs' ? 'stack: ' : 'queue: ') + todo.join(' '); snap('comp', 'Node ' + s + ' is unvisited: start group ' + cur + '.');
          while (todo.length) { var u = v.algo === 'dfs' ? todo.pop() : todo.shift(); adj[u].forEach(function (w) { if (col[w] < 0) { col[w] = cur; todo.push(w); } }); ex = (v.algo === 'dfs' ? 'stack: ' : 'queue: ') + (todo.join(' ') || 'empty'); snap('visit', 'Visit ' + u + ', add its unvisited neighbours.'); } } ex = ''; }
      snap('done', g + ' connected group' + (g === 1 ? '' : 's') + '.'); return out;
    },
    paint: function (stage, f) { stage.innerHTML = '<div class="va-row mv-chips">' + f.col.map(function (c, i) { return '<span class="va-cell" style="min-width:40px;' + (c >= 0 ? 'background:hsl(' + (c * 67 + 20) + ' 60% 38%);color:#fff;border-color:transparent' : '') + '"><b>' + i + '</b><small style="color:inherit">' + (c >= 0 ? 'g' + c : '—') + '</small></span>'; }).join('') + '</div>' + read([['groups', '<b class="num">' + f.g + '</b>']]) + (f.ex ? '<p class="mono">' + esc(f.ex) + '</p>' : ''); },
    facts: function (v) { var s = CC[v.algo]; return F(s[0] + ': trade-offs', [['Cost', s[1]], ['Pick it when', s[2]]]); }
  });

  // ---- Longest increasing subsequence ----
  var LS = { dp: ['DP table', 'O(n²)', 'dp[i] = longest run ending at i. Easy to explain and to rebuild the actual sequence.'], pat: ['Patience + binary search', 'O(n log n)', 'Keeps the smallest tail for each length. Fastest, but the tails are not the sequence itself.'] };
  K('lis-ways', {
    label: 'Longest increasing subsequence, two ways',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'pat', options: opt(LS) }, { k: 'nums', label: 'Numbers (up to 10)', type: 'text', value: '10 9 2 5 3 7 101 18' }],
    steps: { step: { label: 'Process', tone: 'accent' } },
    frames: function (v) {
      var a = K.nums(v.nums, 10, -99, 99); if (!a) return 'Use whole numbers.'; var out = [], i, j;
      function snap(note, i, t, step) { out.push({ step: step || 'step', note: note, a: a, i: i, t: t.slice() }); }
      snap(LS[v.algo][0] + ' for the longest strictly increasing subsequence.', -1, []);
      if (v.algo === 'dp') { var dp = a.map(function () { return 1; }); for (i = 0; i < a.length; i++) { for (j = 0; j < i; j++) if (a[j] < a[i] && dp[j] + 1 > dp[i]) dp[i] = dp[j] + 1; snap('dp[' + i + '] = ' + dp[i] + ': the longest run ending at ' + a[i] + ' extends the best smaller earlier item.', i, dp); } var mx = Math.max.apply(null, dp); snap('Answer: the largest dp value, ' + mx + '.', -1, dp, 'step'); }
      else { var t = []; for (i = 0; i < a.length; i++) { var lo = 0, hi = t.length; while (lo < hi) { var m = (lo + hi) >> 1; if (t[m] < a[i]) lo = m + 1; else hi = m; } var rep = lo < t.length; t[lo] = a[i]; snap(a[i] + (rep ? ' replaces ' + 'the tail at length ' + (lo + 1) + ' (a smaller tail keeps more options open).' : ' is bigger than every tail, so the run grows to length ' + t.length + '.'), i, t); } snap('Answer: the number of tails, ' + t.length + '. (The tails themselves are not necessarily the sequence.)', -1, t); }
      return out;
    },
    paint: function (stage, f, v) { stage.innerHTML = cells(f.a, { cur: f.i >= 0 ? [f.i] : [] }) + '<p class="faint">' + (v.algo === 'dp' ? 'dp (best run ending at each index)' : 'tails (smallest end of a run of each length)') + '</p>' + (f.t.length ? cells(f.t, { idx: v.algo === 'dp' }) : '<p class="faint">empty</p>'); },
    facts: function (v) { var s = LS[v.algo]; return F(s[0] + ': trade-offs', [['Cost', s[1]], ['Pick it when', s[2]]]); }
  });

  // ---- Shortest paths ----
  var SP = { bfs: ['BFS (ignores weights)', 'O(V + E)', 'Counts edges, not cost. Correct only when every edge costs the same.'], dij: ['Dijkstra', 'O((V + E) log V)', 'Always settles the closest unsettled node. Correct for non-negative weights; wrong with negative edges.'], bf: ['Bellman-Ford', 'O(V · E)', 'Relaxes every edge V−1 times. Slower, but handles negative edges and detects negative cycles.'] };
  var NODES = ['A', 'B', 'C', 'D', 'E'], GR = { pos: [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 5], [3, 4, 3]], neg: [[0, 1, 1], [0, 2, 2], [2, 1, -2], [1, 3, 2], [2, 3, 5], [3, 4, 3]] };
  K('shortest-paths', {
    label: 'Shortest paths, three ways',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'dij', options: opt(SP) }, { k: 'g', label: 'Graph', type: 'select', value: 'pos', options: [['pos', 'All weights positive'], ['neg', 'Has a negative edge (C → B = −2)']] }],
    presets: [['Where Dijkstra goes wrong', { algo: 'dij', g: 'neg' }], ['BFS is not enough', { algo: 'bfs', g: 'pos' }]],
    steps: { relax: { label: 'Improve', tone: 'ok' }, settle: { label: 'Settle', tone: 'accent' } },
    frames: function (v) {
      var E = GR[v.g], d = [0, Infinity, Infinity, Infinity, Infinity], out = [], i; function show(x) { return x === Infinity ? '∞' : x; }
      function snap(step, note, hi) { out.push({ step: step, note: note, d: d.slice(), hi: hi || [], E: E }); }
      snap('start', SP[v.algo][0] + ' from A. Edges: ' + E.map(function (e) { return NODES[e[0]] + '→' + NODES[e[1]] + ' (' + e[2] + ')'; }).join(', ') + '.');
      if (v.algo === 'bf') { for (var r = 1; r < 5; r++) { var ch = false; E.forEach(function (e) { if (d[e[0]] + e[2] < d[e[1]]) { d[e[1]] = d[e[0]] + e[2]; ch = true; snap('relax', 'Round ' + r + ': ' + NODES[e[0]] + '→' + NODES[e[1]] + ' improves ' + NODES[e[1]] + ' to ' + d[e[1]] + '.', [e[1]]); } }); if (!ch) { snap('settle', 'Round ' + r + ': nothing improved, so we can stop.'); break; } } }
      else if (v.algo === 'dij') { var done = {}; for (i = 0; i < 5; i++) { var u = -1; for (var k = 0; k < 5; k++) if (!done[k] && d[k] < Infinity && (u < 0 || d[k] < d[u])) u = k; if (u < 0) break; done[u] = 1; snap('settle', 'Settle ' + NODES[u] + ' at distance ' + d[u] + ' (never revisited).', [u]); E.forEach(function (e) { if (e[0] === u && d[u] + e[2] < d[e[1]]) { if (done[e[1]]) { snap('settle', NODES[e[1]] + ' is already settled, so Dijkstra ignores the shorter route (' + (d[u] + e[2]) + ' < ' + d[e[1]] + ') through ' + NODES[u] + '. With a negative edge that makes its answer WRONG.', [e[1]]); } else { d[e[1]] = d[u] + e[2]; snap('relax', NODES[u] + '→' + NODES[e[1]] + ' improves ' + NODES[e[1]] + ' to ' + d[e[1]] + '.', [e[1]]); } } }); } }
      else { var seen = { 0: 1 }, q = [0], hop = { 0: 0 }; d = [0, Infinity, Infinity, Infinity, Infinity]; while (q.length) { var x = q.shift(); E.forEach(function (e) { if (e[0] === x && !(e[1] in seen)) { seen[e[1]] = 1; hop[e[1]] = hop[x] + 1; q.push(e[1]); d[e[1]] = hop[e[1]]; snap('relax', 'Reach ' + NODES[e[1]] + ' in ' + hop[e[1]] + ' hop' + (hop[e[1]] > 1 ? 's' : '') + ' (BFS counts edges, not weights).', [e[1]]); } }); } }
      var tr = d.map(show).join(', '); snap('done', 'Final distances A..E: ' + tr + '.'); return out;
    },
    paint: function (stage, f) { stage.innerHTML = '<div class="va-row mv-chips">' + f.d.map(function (x, i) { return '<span class="va-cell' + (f.hi.indexOf(i) >= 0 ? ' ok' : '') + '" style="min-width:54px"><b>' + (x === Infinity ? '∞' : x) + '</b><small>' + NODES[i] + '</small></span>'; }).join('') + '</div><p class="faint">distance from A (BFS shows hop count)</p>'; },
    facts: function (v) { var s = SP[v.algo]; return F(s[0] + ': trade-offs', [['Cost', s[1]], ['Pick it when', s[2]]]); }
  });
})();
