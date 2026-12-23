/* Code Ready: algorithm visualizers, batch three: Floyd-Warshall, N-Queens, Tower of Hanoi, partitioning, palindromes,
   expression parsing, running median, convex hull, address translation, number representation. Built on OR.vizKit. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc, K = OR.vizKit, F = K.facts, INF = 1e9;
  function opt(m) { return Object.keys(m).map(function (k) { return [k, m[k][0]]; }); }
  function read(pairs) { return '<dl class="va-read">' + pairs.map(function (p) { return '<div><dt>' + p[0] + '</dt><dd>' + p[1] + '</dd></div>'; }).join('') + '</dl>'; }
  function facts(m) { return function (v) { var s = m[v.algo]; return F(s[0] + ': trade-offs', [['Cost', s[1]], ['Pick it when', s[2]]]); }; }
  function cells(arr, o) {
    o = o || {};
    return '<div class="va" style="--n:' + arr.length + '"><div class="va-row">' + arr.map(function (x, i) {
      return '<span class="va-cell' + ((o.ok || []).indexOf(i) >= 0 ? ' ok' : (o.in || []).indexOf(i) >= 0 ? ' in' : (o.dup || []).indexOf(i) >= 0 ? ' dup' : '') + ((o.cur || []).indexOf(i) >= 0 ? ' cur' : '') + '"><b>' + esc(x) + '</b><small>' + (o.lbl ? esc(o.lbl[i] || '') : i) + '</small></span>';
    }).join('') + '</div></div>';
  }

  // ---- Floyd-Warshall ----
  K('floyd', {
    label: 'Floyd-Warshall: shortest paths between every pair',
    inputs: [{ k: 'edges', label: 'Directed edges a>b:weight (nodes 0 to 4)', type: 'text', value: '0>1:3 1>2:1 0>2:8 2>3:2 3>0:4 1>3:7' }, { k: 'detail', label: 'Detail', type: 'select', value: 'k', options: [['k', 'One step per middle node k'], ['all', 'Every improvement']] }],
    presets: [['Negative edge', { edges: '0>1:4 1>2:-2 0>2:5 2>3:1' }]],
    steps: { init: { label: 'Direct edges', tone: 'accent' }, relax: { label: 'Improve via k', tone: 'warn' }, done: { label: 'Done', tone: 'ok' } },
    frames: function (v) {
      var E = v.edges.split(/\s+/).filter(Boolean).slice(0, 12).map(function (s) { var m = s.match(/^(\d)>(\d):(-?\d+)$/); return m ? [+m[1], +m[2], +m[3]] : null; });
      if (!E.length || E.some(function (e) { return !e || e[0] > 4 || e[1] > 4 || e[0] === e[1]; })) return 'Write edges like 0>1:3 1>2:-2 using nodes 0 to 4.';
      var n = 0; E.forEach(function (e) { n = Math.max(n, e[0] + 1, e[1] + 1); });
      var d = [], i, j, k; for (i = 0; i < n; i++) { d.push([]); for (j = 0; j < n; j++) d[i].push(i === j ? 0 : INF); } E.forEach(function (e) { d[e[0]][e[1]] = Math.min(d[e[0]][e[1]], e[2]); });
      var out = [], all = v.detail === 'all';
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, d: d.map(function (r) { return r.slice(); }), n: n, hi: [], k: -1 }, o)); }
      snap('init', 'Start with the direct edges (∞ means no edge). d[i][j] = best known distance from i to j.');
      for (k = 0; k < n; k++) { var ch = [];
        for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (d[i][k] < INF && d[k][j] < INF && d[i][k] + d[k][j] < d[i][j]) { var old = d[i][j]; d[i][j] = d[i][k] + d[k][j]; ch.push([i, j]); if (all) snap('relax', 'Allow stops at ' + k + ': ' + i + '→' + k + '→' + j + ' costs ' + d[i][j] + ', better than ' + (old >= INF ? '∞' : old) + '.', { hi: [[i, j]], k: k }); }
        if (!all) snap('relax', 'Allow node ' + k + ' as a stop-over: ' + (ch.length ? ch.length + ' pair' + (ch.length > 1 ? 's' : '') + ' improved (' + ch.map(function (c) { return c[0] + '→' + c[1]; }).join(', ') + ').' : 'nothing improves.'), { hi: ch, k: k }); }
      var neg = false; for (i = 0; i < n; i++) if (d[i][i] < 0) neg = true;
      snap('done', neg ? 'A diagonal value is negative: there is a negative cycle, so shortest paths are not defined.' : 'Every pair now has its shortest distance after trying each node as a stop-over. O(n³) time, n² memory.');
      return out;
    },
    paint: function (stage, f) {
      var h = function (i, j) { return f.hi.some(function (c) { return c[0] === i && c[1] === j; }); };
      stage.innerHTML = '<table class="gr-tbl gr-mx"><thead><tr><td>from \\ to</td>' + f.d.map(function (_, j) { return '<th scope="col">' + j + '</th>'; }).join('') + '</tr></thead><tbody>' + f.d.map(function (r, i) { return '<tr><th scope="row">' + i + '</th>' + r.map(function (x, j) { return '<td class="' + (h(i, j) ? 'one' : '') + (i === f.k || j === f.k ? ' kk' : '') + '">' + (x >= INF ? '∞' : x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' + (f.k >= 0 ? '<p class="faint">Middle node k = ' + f.k + ' (its row and column are shaded).</p>' : '');
    },
    facts: function () { return F('Floyd-Warshall: trade-offs', [['Cost', 'O(V³) time, O(V²) memory'], ['Pick it when', 'You need all pairs and the graph is small or dense. For one source use Dijkstra (no negatives) or Bellman-Ford.']]); }
  });

  // ---- N-Queens ----
  K('nqueens', {
    label: 'N-Queens: backtracking',
    inputs: [{ k: 'n', label: 'Board size', type: 'select', value: '5', options: [['4', '4 × 4'], ['5', '5 × 5'], ['6', '6 × 6']] }],
    steps: { place: { label: 'Place', tone: 'accent' }, back: { label: 'Backtrack', tone: 'warn' }, done: { label: 'Solved', tone: 'ok' } },
    frames: function (v) {
      var n = +v.n, cols = [], out = [], found = false, tries = 0;
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, n: n, q: cols.slice(), bad: -1, tries: tries }, o)); }
      function safe(r, c) { for (var i = 0; i < r; i++) if (cols[i] === c || Math.abs(cols[i] - c) === r - i) return false; return true; }
      snap('place', 'Place one queen per row, left to right. If a row has no safe column, undo the last queen and try its next column.');
      (function go(r) { if (found) return; if (r === n) { found = true; snap('done', 'All ' + n + ' queens placed: no two share a row, column or diagonal. (' + tries + ' placements tried.)'); return; }
        for (var c = 0; c < n && !found; c++) { tries++; if (safe(r, c)) { cols.push(c); snap('place', 'Row ' + r + ', column ' + c + ' is safe: place a queen.'); go(r + 1); if (!found) { cols.pop(); snap('back', 'Dead end below row ' + r + ': remove the queen at column ' + c + ' and try the next column.'); } }
          else snap('back', 'Row ' + r + ', column ' + c + ' is attacked: skip it.', { bad: c, row: r }); } })(0);
      return out;
    },
    paint: function (stage, f) {
      var g = '<div class="nq" style="--n:' + f.n + '">'; for (var r = 0; r < f.n; r++) for (var c = 0; c < f.n; c++) g += '<span class="nq-c ' + ((r + c) % 2 ? 'dk' : '') + (f.q[r] === c ? ' q' : '') + (f.row === r && f.bad === c ? ' bad' : '') + '">' + (f.q[r] === c ? '♛' : '') + '</span>'; stage.innerHTML = g + '</div>' + read([['queens placed', '<b class="num">' + f.q.length + ' of ' + f.n + '</b>'], ['placements tried', '<b class="num">' + f.tries + '</b>']]);
    },
    facts: function () { return F('Backtracking: trade-offs', [['Cost', 'Exponential in the worst case, but pruning cuts most branches'], ['Pick it when', 'You build a solution step by step and can reject a partial answer early (puzzles, permutations, constraint problems).']]); }
  });

  // ---- Tower of Hanoi ----
  K('hanoi', {
    label: 'Tower of Hanoi: recursion in action',
    inputs: [{ k: 'n', label: 'Disks', type: 'select', value: '3', options: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']] }],
    steps: { move: { label: 'Move a disk', tone: 'accent' }, done: { label: 'Solved', tone: 'ok' } },
    frames: function (v) {
      var n = +v.n, p = [[], [], []], i, out = [], mv = 0, NM = ['A', 'B', 'C']; for (i = n; i >= 1; i--) p[0].push(i);
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, p: p.map(function (x) { return x.slice(); }), n: n, mv: mv }, o)); }
      snap('move', 'Move ' + n + ' disk' + (n > 1 ? 's' : '') + ' from A to C, never putting a bigger disk on a smaller one.');
      (function h(k, a, b, c, d) { if (k === 0) return; h(k - 1, a, c, b, d + 1); p[c].push(p[a].pop()); mv++; snap('move', 'Move disk ' + k + ' from ' + NM[a] + ' to ' + NM[c] + '. (Recursion depth ' + (d + 1) + ': first move the ' + (k - 1) + ' smaller disks out of the way.)', { to: c }); h(k - 1, b, a, c, d + 1); })(n, 0, 1, 2, 0);
      snap('done', 'Solved in ' + mv + ' moves = 2^' + n + ' − 1. Each extra disk doubles the work.');
      return out;
    },
    paint: function (stage, f) {
      stage.innerHTML = '<div class="hn">' + f.p.map(function (peg, i) { return '<div class="hn-peg"><div class="hn-stack">' + peg.slice().reverse().map(function (d) { return '<span class="hn-d' + (f.to === i && d === peg[peg.length - 1] ? ' cur' : '') + '" style="width:' + (28 + d * 14) + 'px">' + d + '</span>'; }).join('') + '</div><b>' + 'ABC'[i] + '</b></div>'; }).join('') + '</div>' + read([['moves so far', '<b class="num">' + f.mv + '</b>'], ['moves needed', '<b class="num">' + (Math.pow(2, f.n) - 1) + '</b>']]);
    },
    facts: function () { return F('Recursion: trade-offs', [['Cost', 'O(2ⁿ) moves: the problem itself is exponential'], ['Idea', 'To move n disks, move n−1 out of the way, move the biggest, then move the n−1 back on top. Same problem, smaller size.']]); }
  });

  // ---- Partitioning ----
  var PT = { lomuto: ['Lomuto partition', 'O(n) per pass, one write pointer', 'Quicksort and quickselect when you want the simplest code.'], hoare: ['Hoare partition', 'O(n) per pass, fewer swaps', 'Faster in practice: two pointers walk toward each other.'], dutch: ['Dutch national flag (3-way)', 'O(n), single pass', 'Many equal values, or sorting colours 0/1/2 in place.'] };
  K('partition', {
    label: 'Partitioning: Lomuto, Hoare and three-way',
    inputs: [{ k: 'algo', label: 'Scheme', type: 'select', value: 'lomuto', options: opt(PT) }, { k: 'nums', label: 'Numbers (up to 12)', type: 'text', value: '7 2 9 4 3 8 1 5' }],
    presets: [['Colours 0 1 2', { algo: 'dutch', nums: '2 0 2 1 1 0 2 0' }]],
    steps: { cmp: { label: 'Compare', tone: 'accent' }, swap: { label: 'Swap', tone: 'warn' }, done: { label: 'Partitioned', tone: 'ok' } },
    frames: function (v) {
      var a = K.nums(v.nums, 12, -99, 99); if (!a) return 'Use whole numbers.'; var n = a.length, out = [], sw = 0, i, j, t;
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, a: a.slice(), sw: sw, hi: [], ok: [], lbl: null }, o)); }
      function sp(x, y) { t = a[x]; a[x] = a[y]; a[y] = t; sw++; }
      if (v.algo === 'lomuto') { var p = a[n - 1], s = 0; snap('cmp', 'Pivot = last element (' + p + '). Items smaller than the pivot go left of pointer s.', { ok: [n - 1] });
        for (j = 0; j < n - 1; j++) { if (a[j] < p) { if (j !== s) { sp(s, j); snap('swap', a[s] + ' < ' + p + ': swap into position s=' + s + '.', { hi: [s, j], ok: [n - 1] }); } else snap('cmp', a[j] + ' < ' + p + ' is already in place; advance s.', { hi: [j], ok: [n - 1] }); s++; } else snap('cmp', a[j] + ' ≥ ' + p + ': leave it.', { hi: [j], ok: [n - 1] }); }
        sp(s, n - 1); snap('done', 'Swap the pivot into position ' + s + ': everything left is smaller, everything right is ≥ ' + p + '.', { ok: [s] }); }
      else if (v.algo === 'hoare') { var pv = a[0], l = -1, r = n; snap('cmp', 'Pivot = first element (' + pv + '). Pointers move inward and swap out-of-place pairs.', { ok: [0] });
        while (true) { do { l++; } while (a[l] < pv); do { r--; } while (a[r] > pv); if (l >= r) break; sp(l, r); snap('swap', 'Left found ' + a[r] + ' (too big), right found ' + a[l] + ' (too small): swap.', { hi: [l, r] }); }
        snap('done', 'Pointers crossed at ' + r + ': items up to index ' + r + ' are ≤ ' + pv + ' and the rest are ≥ ' + pv + '.', { ok: a.map(function (_, k) { return k; }).filter(function (k) { return k <= r; }) }); }
      else { var lo = 0, mid = 0, hi = n - 1, pm = a.length ? a[Math.floor(n / 2)] : 0; snap('cmp', 'Pivot value ' + pm + '. Keep three zones: < pivot | = pivot | > pivot, with a scanner in the unknown middle.');
        while (mid <= hi) { if (a[mid] < pm) { sp(lo, mid); snap('swap', a[lo] + ' < ' + pm + ': move to the left zone.', { hi: [lo, mid] }); lo++; mid++; } else if (a[mid] > pm) { sp(mid, hi); snap('swap', a[hi] + ' > ' + pm + ': move to the right zone (scan the swapped-in value next).', { hi: [mid, hi] }); hi--; } else { snap('cmp', a[mid] + ' equals the pivot: leave it, move on.', { hi: [mid] }); mid++; } }
        snap('done', 'Three zones done in one pass: smaller | equal | larger.', { ok: a.map(function (x, k) { return x === pm ? k : -1; }).filter(function (k) { return k >= 0; }) }); }
      return out;
    },
    paint: function (stage, f) { stage.innerHTML = cells(f.a, { cur: f.hi, ok: f.ok }) + read([['swaps so far', '<b class="num">' + f.sw + '</b>']]); },
    facts: facts(PT)
  });

  // ---- Palindromes ----
  var PL = { expand: ['Expand around each centre', 'O(n²) time, O(1) memory', 'Short strings and simple code.'], manacher: ['Manacher’s algorithm', 'O(n) time, O(n) memory', 'Long strings: reuses the mirror radius so no letter is compared too often.'] };
  K('palindromes', {
    label: 'Longest palindromic substring: expand vs Manacher',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'expand', options: opt(PL) }, { k: 's', label: 'Text (up to 14 letters)', type: 'text', value: 'babadada' }],
    steps: { centre: { label: 'Try a centre', tone: 'accent' }, best: { label: 'New best', tone: 'ok' } },
    frames: function (v) {
      var s = v.s.slice(0, 14); if (!s) return 'Write some text.'; var out = [], best = [0, 1], cmp = 0, i;
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, s: s, win: null, best: best.slice(), cmp: cmp }, o)); }
      snap('centre', PL[v.algo][0] + ' on “' + s + '”.');
      if (v.algo === 'expand') { for (i = 0; i < s.length; i++) [[i, i], [i, i + 1]].forEach(function (c) { var l = c[0], r = c[1]; while (l >= 0 && r < s.length) { cmp++; if (s[l] !== s[r]) break; l--; r++; } var len = r - l - 1; if (len > best[1] - best[0]) { best = [l + 1, r]; snap('best', 'Centre ' + (c[0] === c[1] ? 'on ' + i : 'between ' + i + ' and ' + (i + 1)) + ' grows to “' + s.slice(l + 1, r) + '”: new best.', { win: [l + 1, r] }); } else if (len > 0 || c[0] === c[1]) snap('centre', 'Centre ' + (c[0] === c[1] ? 'on ' + i : 'between ' + i + ' and ' + (i + 1)) + ': palindrome length ' + len + '.', { win: len ? [l + 1, r] : null }); }); }
      else { var t = '^#' + s.split('').join('#') + '#$', p = [], C = 0, R = 0; for (i = 0; i < t.length; i++) p.push(0);
        for (i = 1; i < t.length - 1; i++) { var m = 2 * C - i; if (i < R) p[i] = Math.min(R - i, p[m]); while (t[i + 1 + p[i]] === t[i - 1 - p[i]]) { p[i]++; cmp++; } cmp++; if (i + p[i] > R) { C = i; R = i + p[i]; } var st = (i - p[i]) >> 1, len = p[i];
          if (len > best[1] - best[0]) { best = [st, st + len]; snap('best', 'Centre ' + i + ' in the padded text: radius ' + p[i] + (i < R && m > 0 ? ' (started from its mirror)' : '') + ' → “' + s.slice(st, st + len) + '”, new best.', { win: [st, st + len] }); } else if (len > 0 && out.length < 40) snap('centre', 'Centre ' + i + ': radius ' + p[i] + ' reusing the mirror around ' + C + ' where possible.', { win: [st, st + len] }); } }
      snap('best', 'Longest palindrome: “' + s.slice(best[0], best[1]) + '” (' + (best[1] - best[0]) + ' letters). Character comparisons: ' + cmp + '.', { win: best.slice() });
      return out;
    },
    paint: function (stage, f) { var ix = []; if (f.win) for (var k = f.win[0]; k < f.win[1]; k++) ix.push(k); stage.innerHTML = cells(f.s.split(''), { in: ix, ok: f.step === 'best' && f.win ? ix : [] }) + read([['best so far', '“' + esc(f.s.slice(f.best[0], f.best[1])) + '”'], ['comparisons', '<b class="num">' + f.cmp + '</b>']]); },
    facts: facts(PL)
  });

  // ---- Expression parsing ----
  var SY = { post: ['Infix → postfix (shunting-yard)', 'O(n) with one operator stack', 'You parse expressions: calculators, compilers, query parsers.'], eval: ['Evaluate the postfix result', 'O(n) with one value stack', 'After converting, evaluation needs no precedence rules at all.'] };
  var PREC = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };
  K('shunting-yard', {
    label: 'Expression evaluation with stacks',
    inputs: [{ k: 'algo', label: 'Show', type: 'select', value: 'post', options: opt(SY) }, { k: 'expr', label: 'Expression (numbers, + - * / ^, parentheses)', type: 'text', value: '3 + 4 * 2 / ( 1 - 5 ) ^ 2' }],
    presets: [['Parentheses', { expr: '( 1 + 2 ) * ( 3 + 4 )' }]],
    steps: { tok: { label: 'Read a token', tone: 'accent' }, done: { label: 'Done', tone: 'ok' } },
    frames: function (v) {
      var tk = v.expr.replace(/([()+\-*/^])/g, ' $1 ').split(/\s+/).filter(Boolean).slice(0, 24); if (!tk.length || tk.some(function (t) { return !(PREC[t] || t === '(' || t === ')' || /^\d+(\.\d+)?$/.test(t)); })) return 'Use numbers, + - * / ^ and parentheses, separated by spaces.';
      var o = [], st = [], out = [], fr = [], i;
      function snap(step, note, x) { fr.push(Object.assign({ step: step, note: note, tk: tk, i: x && x.i, out: out.slice(), st: st.slice() }, x)); }
      snap('tok', 'Read tokens left to right. Numbers go straight to the output; operators wait on a stack until something of lower precedence arrives.', { i: -1 });
      for (i = 0; i < tk.length; i++) { var t = tk[i];
        if (/^\d/.test(t)) { out.push(t); snap('tok', 'Number ' + t + ' goes to the output.', { i: i }); }
        else if (t === '(') { st.push(t); snap('tok', 'Push “(”.', { i: i }); }
        else if (t === ')') { while (st.length && st[st.length - 1] !== '(') out.push(st.pop()); if (!st.length) return 'Unbalanced parentheses.'; st.pop(); snap('tok', 'Pop operators to the output until “(”, then discard it.', { i: i }); }
        else { while (st.length && st[st.length - 1] !== '(' && (PREC[st[st.length - 1]] > PREC[t] || (PREC[st[st.length - 1]] === PREC[t] && t !== '^'))) out.push(st.pop()); st.push(t); snap('tok', 'Operator ' + t + ': pop any stack operators that bind at least as tightly, then push it.', { i: i }); } }
      while (st.length) { var q = st.pop(); if (q === '(') return 'Unbalanced parentheses.'; out.push(q); } snap('done', 'Input finished: pop the rest. Postfix: ' + out.join(' ') + '.', { i: tk.length });
      if (v.algo === 'post') return fr;
      var pf = out.slice(), vs = []; fr = []; var base = out.slice(); out = []; st = vs;
      var e = [{ step: 'tok', note: 'Evaluate the postfix: numbers go on a stack; an operator pops two values and pushes the result.', tk: base, i: -1, out: [], st: [] }];
      pf.forEach(function (t, k) { if (PREC[t]) { var b = vs.pop(), a = vs.pop(), r = t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : t === '/' ? a / b : Math.pow(a, b); vs.push(Math.round(r * 1e6) / 1e6); e.push({ step: 'tok', note: t + ': pop ' + a + ' and ' + b + ', push ' + vs[vs.length - 1] + '.', tk: base, i: k, out: [], st: vs.slice() }); } else { vs.push(+t); e.push({ step: 'tok', note: 'Push ' + t + '.', tk: base, i: k, out: [], st: vs.slice() }); } });
      e.push({ step: 'done', note: 'Result: ' + vs[0] + '.', tk: base, i: base.length, out: [], st: vs.slice() }); return e;
    },
    paint: function (stage, f) { stage.innerHTML = cells(f.tk, { cur: f.i >= 0 && f.i < f.tk.length ? [f.i] : [], lbl: f.tk.map(function () { return ''; }) }) + read([['output queue', f.out.length ? esc(f.out.join(' ')) : '–'], ['stack (top at right)', f.st.length ? esc(f.st.join('  ')) : 'empty']]); },
    facts: facts(SY)
  });

  // ---- Running median ----
  K('median-stream', {
    label: 'Running median with two heaps',
    inputs: [{ k: 'nums', label: 'Numbers arriving (up to 12)', type: 'text', value: '5 15 1 3 8 7 9 10' }],
    steps: { add: { label: 'Add a number', tone: 'accent' }, bal: { label: 'Rebalance', tone: 'warn' }, done: { label: 'Median', tone: 'ok' } },
    frames: function (v) {
      var a = K.nums(v.nums, 12, -99, 99); if (!a) return 'Use whole numbers.'; var lo = [], hi = [], out = [];
      var med = function () { return lo.length > hi.length ? lo[lo.length - 1] : (lo[lo.length - 1] + hi[0]) / 2; };
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, lo: lo.slice(), hi: hi.slice(), m: lo.length ? med() : null }, o)); }
      snap('add', 'Keep the smaller half in a max-heap (low) and the larger half in a min-heap (high). The median sits at the tops.');
      a.forEach(function (x) { if (!lo.length || x <= lo[lo.length - 1]) lo.push(x); else hi.push(x); lo.sort(function (p, q) { return p - q; }); hi.sort(function (p, q) { return p - q; });
        snap('add', 'Add ' + x + ' to the ' + (lo.indexOf(x) >= 0 && (lo.length === 1 || x <= lo[lo.length - 1]) && (!hi.length || x <= hi[0]) ? 'low' : 'high') + ' half.', {});
        if (lo.length > hi.length + 1) { hi.unshift(lo.pop()); snap('bal', 'Low half is too big: move its largest value to the high half.', {}); } else if (hi.length > lo.length) { lo.push(hi.shift()); snap('bal', 'High half is bigger: move its smallest value to the low half.', {}); }
        snap('done', 'Median after ' + x + ' = ' + med() + '.', {}); });
      return out;
    },
    paint: function (stage, f) { stage.innerHTML = '<p class="faint">low half (max at right)</p>' + cells(f.lo, { ok: f.lo.length ? [f.lo.length - 1] : [] }) + '<p class="faint">high half (min at left)</p>' + cells(f.hi, { ok: f.hi.length ? [0] : [] }) + read([['median', f.m === null ? '–' : '<b class="num">' + f.m + '</b>']]); },
    facts: function () { return F('Two heaps: trade-offs', [['Cost', 'O(log n) per insert, O(1) to read the median'], ['Pick it when', 'Numbers stream in and you need the median at any moment (sorting after each insert would cost O(n log n) each time).']]); }
  });

  // ---- Convex hull ----
  function cross(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
  var CH = { monotone: ['Monotone chain (Andrew)', 'O(n log n)', 'The simple standard: sort once, then build the lower and upper hull with a stack.'], gift: ['Gift wrapping (Jarvis march)', 'O(n × h)', 'Few hull points (h small) or you want an output-sensitive method.'] };
  K('convex-hull', {
    label: 'Convex hull: monotone chain and gift wrapping',
    inputs: [{ k: 'algo', label: 'Algorithm', type: 'select', value: 'monotone', options: opt(CH) }, { k: 'pts', label: 'Points x,y (up to 14, 0 to 12)', type: 'text', value: '1,1 4,2 7,1 5,5 3,6 6,8 2,4 4,4' }],
    steps: { push: { label: 'Add to hull', tone: 'accent' }, pop: { label: 'Remove (not convex)', tone: 'warn' }, done: { label: 'Hull', tone: 'ok' } },
    frames: function (v) {
      var P = v.pts.split(/\s+/).filter(Boolean).slice(0, 14).map(function (s) { return s.split(',').map(Number); });
      if (P.length < 3 || P.some(function (p) { return p.length !== 2 || !(p[0] >= 0 && p[0] <= 12 && p[1] >= 0 && p[1] <= 12); })) return 'Write at least three points like 1,1 4,2 7,1 (numbers 0 to 12).';
      var out = [], h = [];
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, P: P, h: h.slice(), cand: -1 }, o)); }
      P.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
      if (v.algo === 'monotone') { snap('push', 'Sort the points left to right, then build the lower hull and the upper hull. Keep only left turns (counter-clockwise).');
        var build = function (pts, name) { var st = []; pts.forEach(function (p) { while (st.length >= 2 && cross(st[st.length - 2], st[st.length - 1], p) <= 0) { var rm = st.pop(); h = st.slice(); snap('pop', name + ': (' + p + ') makes a right turn at (' + rm + '), so remove it.', { cand: P.indexOf(p) }); } st.push(p); h = st.slice(); snap('push', name + ': add (' + p + ').', { cand: P.indexOf(p) }); }); return st; };
        var low = build(P, 'Lower hull'), up = build(P.slice().reverse(), 'Upper hull'); h = low.slice(0, -1).concat(up.slice(0, -1)); h.push(h[0]); snap('done', 'Hull has ' + (h.length - 1) + ' corners: ' + h.slice(0, -1).map(function (p) { return '(' + p + ')'; }).join(' '), {}); }
      else { var cur = P[0], hull = [cur]; snap('push', 'Start at the left-most point and repeatedly pick the point that has no other point to its right (wrap around the set).'); var steps = 0;
        do { var nx = P[0] === cur ? P[1] : P[0]; P.forEach(function (p) { if (p !== cur && (nx === cur || cross(cur, nx, p) < 0 || (cross(cur, nx, p) === 0 && Math.hypot(p[0] - cur[0], p[1] - cur[1]) > Math.hypot(nx[0] - cur[0], nx[1] - cur[1])))) nx = p; });
          cur = nx; hull.push(cur); h = hull.slice(); snap('push', 'From the previous corner, the most counter-clockwise point is (' + cur + '). Scanned all ' + P.length + ' points.', { cand: P.indexOf(cur) }); } while (cur !== P[0] && ++steps < 30);
        snap('done', 'Back at the start after ' + (hull.length - 1) + ' corners. Work = n × h = ' + P.length * (hull.length - 1) + ' checks.', {}); }
      return out;
    },
    paint: function (stage, f) {
      var S = 24, pts = f.P.map(function (p, i) { return '<circle class="ch-p' + (f.h.indexOf(p) >= 0 ? ' on' : '') + (i === f.cand ? ' cur' : '') + '" cx="' + (p[0] * S + 14) + '" cy="' + (12 * S + 14 - p[1] * S) + '" r="5"/>'; }).join('');
      var ln = f.h.length > 1 ? '<polyline class="ch-l" points="' + f.h.map(function (p) { return (p[0] * S + 14) + ',' + (12 * S + 14 - p[1] * S); }).join(' ') + '"/>' : '';
      stage.innerHTML = '<svg class="st-svg" viewBox="0 0 ' + (12 * S + 28) + ' ' + (12 * S + 28) + '" style="max-width:20rem" role="img" aria-label="Points and hull">' + ln + pts + '</svg>';
    },
    facts: facts(CH)
  });

  // ---- Address translation ----
  K('page-table', {
    label: 'Virtual memory: page table and TLB',
    inputs: [{ k: 'algo', label: 'Page size', type: 'select', value: '1024', options: [['256', '256 bytes'], ['1024', '1 KB'], ['4096', '4 KB']] }, { k: 'addr', label: 'Virtual addresses (decimal, up to 8)', type: 'text', value: '100 1124 2200 100 5000 1200' }],
    hint: 'Pages 0 to 5 are in memory (frames 3, 7, 2, 9, 0, 5); page 6 and up are not (a page fault).',
    steps: { split: { label: 'Split address', tone: 'accent' }, tlb: { label: 'TLB', tone: 'ok' }, walk: { label: 'Page-table walk', tone: 'warn' } },
    frames: function (v) {
      var A = K.nums(v.addr, 8, 0, 60000); if (!A) return 'Use whole-number addresses.'; var ps = +v.algo, table = [3, 7, 2, 9, 0, 5], tlb = [], out = [], hit = 0;
      A.forEach(function (a) { var pg = Math.floor(a / ps), off = a % ps; out.push({ step: 'split', note: 'Address ' + a + ' = page ' + pg + ' × ' + ps + ' + offset ' + off + '.', tlb: tlb.slice(), a: a, pg: pg, off: off });
        var ti = tlb.findIndex(function (e) { return e[0] === pg; });
        if (ti >= 0) { hit++; var e = tlb.splice(ti, 1)[0]; tlb.push(e); out.push({ step: 'tlb', note: 'TLB hit: page ' + pg + ' → frame ' + e[1] + ' with no memory access for the table. Physical address = ' + e[1] + ' × ' + ps + ' + ' + off + ' = ' + (e[1] * ps + off) + '.', tlb: tlb.slice(), a: a, pg: pg, off: off, fr: e[1] }); }
        else if (pg < table.length) { tlb.push([pg, table[pg]]); if (tlb.length > 2) tlb.shift(); out.push({ step: 'walk', note: 'TLB miss: read the page table in memory. Page ' + pg + ' → frame ' + table[pg] + '. Physical address = ' + (table[pg] * ps + off) + '. The mapping is cached in the TLB (size 2).', tlb: tlb.slice(), a: a, pg: pg, off: off, fr: table[pg] }); }
        else out.push({ step: 'walk', note: 'TLB miss, then the page table says page ' + pg + ' is not in memory: a page fault. The OS must load it from disk (millions of cycles).', tlb: tlb.slice(), a: a, pg: pg, off: off, fault: true }); });
      out.push({ step: 'tlb', note: 'TLB hits: ' + hit + ' of ' + A.length + '. A small cache of translations avoids most table reads.', tlb: tlb.slice(), a: -1, pg: -1, off: 0 }); return out;
    },
    paint: function (stage, f) { stage.innerHTML = '<div class="va-row mv-chips">' + [0, 1, 2, 3, 4, 5].map(function (p) { return '<span class="va-cell' + (f.pg === p ? ' cur' : '') + '"><b>' + [3, 7, 2, 9, 0, 5][p] + '</b><small>page ' + p + '</small></span>'; }).join('') + '</div>' + read([['TLB (page→frame)', f.tlb.length ? f.tlb.map(function (e) { return e[0] + '→' + e[1]; }).join(', ') : 'empty'], ['address', f.a < 0 ? '–' : f.a + (f.fault ? ' (fault)' : '')]]); },
    facts: function () { return F('Paging: trade-offs', [['Cost', 'A table read per access, unless the TLB has it'], ['Why', 'Programs use virtual addresses; the OS maps pages to frames, so processes are isolated and memory need not be contiguous.']]); }
  });

  // ---- Number representation ----
  var NR = { f32: ['32-bit float (IEEE 754)', '1 sign + 8 exponent + 23 fraction bits', 'Most decimal fractions cannot be stored exactly (try 0.1).'], i8: ['8-bit integer (two’s complement)', 'Range −128 to 127', 'The top bit has weight −128, so negatives need no separate sign handling.'] };
  K('number-repr', {
    label: 'How numbers are stored: floats and two’s complement',
    inputs: [{ k: 'algo', label: 'Format', type: 'select', value: 'f32', options: opt(NR) }, { k: 'x', label: 'Number', type: 'text', value: '0.1' }],
    presets: [['Why 0.1 + 0.2 ≠ 0.3', { algo: 'f32', x: '0.1' }], ['Negative byte', { algo: 'i8', x: '-5' }]],
    steps: { bits: { label: 'Bits', tone: 'accent' }, rebuild: { label: 'Decode', tone: 'ok' } },
    frames: function (v) {
      var x = Number(v.x); if (!isFinite(x)) return 'Write a number such as 0.1 or -5.'; var out = [];
      if (v.algo === 'i8') { x = Math.max(-128, Math.min(127, Math.round(x))); var u = x & 255, b = ('00000000' + u.toString(2)).slice(-8).split(''), w = [-128, 64, 32, 16, 8, 4, 2, 1];
        out.push({ step: 'bits', note: x + ' stored in 8 bits: ' + b.join(''), bits: b, groups: [8], names: w.map(String), val: null });
        out.push({ step: 'rebuild', note: 'The top bit counts as −128; the rest add normally: ' + b.map(function (c, i) { return c === '1' ? w[i] : null; }).filter(function (q) { return q !== null; }).join(' + ').replace(/\+ -/g, '− ') + ' = ' + x + '.', bits: b, groups: [8], names: w.map(String), val: x }); return out; }
      var dv = new DataView(new ArrayBuffer(4)); dv.setFloat32(0, x); var bits = ''; for (var i = 0; i < 4; i++) bits += ('00000000' + dv.getUint8(i).toString(2)).slice(-8); var b2 = bits.split(''), ex = parseInt(bits.slice(1, 9), 2), fr = bits.slice(9), stored = dv.getFloat32(0);
      out.push({ step: 'bits', note: x + ' as a 32-bit float: sign ' + bits[0] + ', exponent ' + bits.slice(1, 9) + ' (' + ex + '), fraction ' + fr + '.', bits: b2, groups: [1, 8, 23], names: ['sign', 'exponent', 'fraction'], val: null });
      out.push({ step: 'rebuild', note: ex === 0 ? 'Exponent 0 means zero or a tiny “subnormal” number.' : ex === 255 ? 'Exponent all ones means infinity or NaN.' : 'Value = (−1)^' + bits[0] + ' × 1.fraction × 2^(' + ex + ' − 127 = ' + (ex - 127) + ').', bits: b2, groups: [1, 8, 23], names: ['sign', 'exponent', 'fraction'], val: null });
      out.push({ step: 'rebuild', note: 'Stored value = ' + stored.toPrecision(12) + (stored !== x ? ', not exactly ' + x + ': a 23-bit fraction cannot hold it, so it is rounded.' : ', an exact match.'), bits: b2, groups: [1, 8, 23], names: ['sign', 'exponent', 'fraction'], val: stored }); return out;
    },
    paint: function (stage, f) { var i = 0, html = f.groups.map(function (g, gi) { var s = f.bits.slice(i, i + g); i += g; return '<span class="nr-g"><span class="nr-b">' + s.map(function (c, k) { return '<b class="' + (c === '1' ? 'one' : '') + '">' + c + '</b>'; }).join('') + '</span><small>' + esc(f.groups.length === 1 ? 'weights ' + f.names.join(' ') : f.names[gi]) + '</small></span>'; }).join(''); stage.innerHTML = '<div class="nr">' + html + '</div>' + (f.val !== null ? read([['decoded value', '<b class="num">' + (Number.isInteger(f.val) ? f.val : f.val.toPrecision(12)) + '</b>']]) : ''); },
    facts: facts(NR)
  });
})();
