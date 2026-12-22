/* Code Ready: more "same problem, different algorithm" visualizers (second batch). Built on OR.vizKit; see more-approaches.js. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc, K = OR.vizKit, F = K.facts;
  function cells(arr, o) {
    o = o || {};
    return '<div class="va" style="--n:' + arr.length + '"><div class="va-row">' + arr.map(function (x, i) {
      return '<span class="va-cell' + ((o.ok || []).indexOf(i) >= 0 ? ' ok' : (o.cur || []).indexOf(i) >= 0 ? ' cur' : '') + ((o.gone || []).indexOf(i) >= 0 ? ' gone' : '') + '"><b>' + esc(x) + '</b><small>' + (o.lbl ? esc(o.lbl[i]) : o.idx === false ? '' : i) + '</small></span>';
    }).join('') + '</div></div>';
  }
  function read(pairs) { return '<dl class="va-read">' + pairs.map(function (p) { return '<div><dt>' + p[0] + '</dt><dd>' + p[1] + '</dd></div>'; }).join('') + '</dl>'; }
  function opt(m) { return Object.keys(m).map(function (k) { return [k, m[k][0]]; }); }
  function facts(m) { return function (v) { var s = m[v.algo]; return F(s[0] + ': trade-offs', [['Cost', s[1]], ['Pick it when', s[2]]]); }; }
  var INF = 1e9;

  // ---- Coin change ----
  var CO = { greedy: ['Greedy (largest coin first)', 'O(coins)', 'Fast and simple, but only correct for “canonical” coin systems (like 1, 5, 10, 25). Try 1 5 6 9 with 11.'], dp: ['Dynamic programming', 'O(amount × coins)', 'Always optimal: best[i] is the fewest coins for amount i, built from smaller amounts.'], brute: ['Brute-force recursion', 'Exponential', 'Tries every coin at every step; recomputes the same amounts again and again.'] };
  K('coin-change', {
    label: 'Coin change: greedy, DP and brute force',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'greedy', options: opt(CO) }, { k: 'coins', label: 'Coins', type: 'text', value: '1 5 6 9' }, { k: 'amt', label: 'Amount (up to 30)', type: 'text', value: '11' }],
    presets: [['Greedy fails', { coins: '1 5 6 9', amt: '11' }], ['Greedy works', { coins: '1 5 10 25', amt: '41' }]],
    steps: { pick: { label: 'Pick / fill', tone: 'accent' }, best: { label: 'Result', tone: 'ok' } },
    frames: function (v) {
      var c = K.nums(v.coins, 6, 1, 50), A = Math.round(Number(v.amt)); if (!c || !(A >= 1 && A <= 30)) return 'Use whole-number coins and an amount from 1 to 30.';
      c = c.filter(function (x, i) { return c.indexOf(x) === i; }).sort(function (a, b) { return a - b; });
      var dp = [0], i, j; for (i = 1; i <= A; i++) { dp[i] = INF; c.forEach(function (x) { if (x <= i && dp[i - x] + 1 < dp[i]) dp[i] = dp[i - x] + 1; }); }
      var opt1 = dp[A] >= INF ? null : dp[A], out = [], calls = 0;
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, picks: [], tbl: null, calls: 0, rem: A }, o)); }
      snap('start', CO[v.algo][0] + ' for amount ' + A + ' with coins ' + c.join(', ') + '. Optimal answer: ' + (opt1 === null ? 'impossible' : opt1 + ' coins') + '.');
      if (v.algo === 'greedy') { var rem = A, picks = []; for (i = c.length - 1; i >= 0; i--) while (rem >= c[i]) { rem -= c[i]; picks.push(c[i]); snap('pick', 'Take the largest coin that fits: ' + c[i] + '. ' + rem + ' left.', { picks: picks.slice(), rem: rem }); }
        snap('best', rem ? 'Stuck with ' + rem + ' left: greedy fails here.' : 'Greedy used ' + picks.length + ' coins' + (opt1 === picks.length ? ', which is optimal.' : ', but the optimum is ' + opt1 + '. Greedy is NOT always optimal.'), { picks: picks, rem: rem }); }
      else if (v.algo === 'dp') { var part = [0]; for (i = 1; i <= A; i++) { part.push(dp[i] >= INF ? '∞' : dp[i]); snap('pick', 'best[' + i + '] = ' + part[i] + ' (one coin plus the best for the smaller amount).', { tbl: part.slice() }); } snap('best', opt1 === null ? 'Impossible.' : 'Fewest coins for ' + A + ' is ' + opt1 + '.', { tbl: part }); }
      else { (function f(a) { calls++; if (a === 0) return 0; var b = INF; c.forEach(function (x) { if (x <= a) b = Math.min(b, f(a - x) + 1); }); return b; })(A);
        snap('best', 'Brute force made ' + calls.toLocaleString('en-US') + ' recursive calls for amount ' + A + ' (DP needs ' + A * c.length + ' steps). Answer: ' + (opt1 === null ? 'impossible' : opt1 + ' coins') + '.', { calls: calls }); }
      return out;
    },
    paint: function (stage, f) { stage.innerHTML = (f.picks.length ? '<p class="faint">coins taken</p><div class="va-row mv-chips">' + f.picks.map(function (x) { return '<span class="va-cell ok"><b>' + x + '</b></span>'; }).join('') + '</div>' : '') + (f.tbl ? '<p class="faint">fewest coins for each amount</p>' + cells(f.tbl, { ok: [f.tbl.length - 1] }) : '') + read([['remaining', '<b class="num">' + f.rem + '</b>']].concat(f.calls ? [['calls', '<b class="num">' + f.calls.toLocaleString('en-US') + '</b>']] : [])); },
    facts: facts(CO)
  });

  // ---- 0/1 knapsack ----
  var KN = { greedy: ['Greedy by value ÷ weight', 'O(n log n)', 'Fast, but can miss the best answer when items cannot be split.'], dp: ['Dynamic programming', 'O(n × capacity)', 'Exact. Tracks the best value for every capacity as items are added.'], brute: ['Brute force (all subsets)', 'O(2ⁿ)', 'Exact but doubles with every item; only for tiny n.'] };
  K('knapsack-ways', {
    label: '0/1 knapsack: greedy, DP and brute force',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'greedy', options: opt(KN) }, { k: 'items', label: 'Items weight:value (up to 6)', type: 'text', value: '1:1 3:4 4:5 5:7' }, { k: 'cap', label: 'Capacity', type: 'text', value: '7' }],
    presets: [['Greedy fails', { items: '10:60 20:100 30:120', cap: '50' }], ['Greedy works', { items: '1:1 3:4 4:5 5:7', cap: '7' }]],
    steps: { try: { label: 'Try', tone: 'accent' }, best: { label: 'New best', tone: 'ok' } },
    frames: function (v) {
      var it = v.items.split(/\s+/).filter(Boolean).slice(0, 6).map(function (x) { var m = x.split(':').map(Number); return { w: m[0], v: m[1] }; }), C = Math.round(Number(v.cap));
      if (!it.length || it.some(function (x) { return !(x.w >= 1 && x.v >= 0); }) || !(C >= 1 && C <= 60)) return 'Write items like 3:4 5:7 (weight:value) and a capacity from 1 to 60.';
      var n = it.length, out = [], best = 0, i;
      var dpv = [], cc; for (cc = 0; cc <= C; cc++) dpv.push(0); it.forEach(function (x) { for (cc = C; cc >= x.w; cc--) dpv[cc] = Math.max(dpv[cc], dpv[cc - x.w] + x.v); }); var opt1 = dpv[C];
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, it: it, chosen: [], dp: null, best: best, C: C }, o)); }
      snap('start', KN[v.algo][0] + '. Capacity ' + C + '. Optimal value: ' + opt1 + '.');
      if (v.algo === 'greedy') { var ord = it.map(function (x, k) { return k; }).sort(function (a, b) { return it[b].v / it[b].w - it[a].v / it[a].w; }), w = 0, val = 0, ch = []; ord.forEach(function (k) { if (w + it[k].w <= C) { w += it[k].w; val += it[k].v; ch.push(k); snap('try', 'Item ' + k + ' (ratio ' + (it[k].v / it[k].w).toFixed(2) + ') fits: weight ' + w + '/' + C + ', value ' + val + '.', { chosen: ch.slice(), best: val }); } else snap('try', 'Item ' + k + ' (weight ' + it[k].w + ') does not fit, skip it.', { chosen: ch.slice(), best: val }); }); snap('best', 'Greedy value ' + val + (val === opt1 ? ' is optimal.' : ' but the optimum is ' + opt1 + ': greedy is not always optimal for 0/1 knapsack.'), { chosen: ch, best: val }); }
      else if (v.algo === 'dp') { var d = []; for (cc = 0; cc <= C; cc++) d.push(0); it.forEach(function (x, k) { for (cc = C; cc >= x.w; cc--) d[cc] = Math.max(d[cc], d[cc - x.w] + x.v); snap('try', 'After item ' + k + ' (w ' + x.w + ', v ' + x.v + '): d[c] = best value using the first ' + (k + 1) + ' item(s) at capacity c.', { dp: d.slice(), best: d[C] }); }); snap('best', 'Best value at capacity ' + C + ' is ' + d[C] + '.', { dp: d, best: d[C] }); }
      else { var bm = 0; for (var m = 0; m < 1 << n; m++) { var w2 = 0, v2 = 0, ch2 = []; for (i = 0; i < n; i++) if (m >> i & 1) { w2 += it[i].w; v2 += it[i].v; ch2.push(i); } var ok = w2 <= C; if (ok && v2 > best) { best = v2; bm = m; } snap(ok && v2 === best && m === bm ? 'best' : 'try', 'Subset {' + ch2.join(', ') + '}: weight ' + w2 + ', value ' + v2 + (ok ? '.' : ' (too heavy).'), { chosen: ch2, best: best }); } snap('best', 'Checked all ' + (1 << n) + ' subsets. Best value ' + best + '.', { chosen: it.map(function (x, k) { return k; }).filter(function (k) { return bm >> k & 1; }), best: best }); }
      return out;
    },
    paint: function (stage, f) { stage.innerHTML = '<div class="va-row mv-chips">' + f.it.map(function (x, i) { return '<span class="va-cell' + (f.chosen.indexOf(i) >= 0 ? ' ok' : '') + '" style="min-width:60px"><b>' + x.w + ' / ' + x.v + '</b><small>item ' + i + '</small></span>'; }).join('') + '</div><p class="faint">weight / value</p>' + (f.dp ? '<p class="faint">best value at each capacity</p>' + cells(f.dp) : '') + read([['best value', '<b class="num">' + f.best + '</b>']]); },
    facts: facts(KN)
  });

  // ---- Top-k ----
  var TK = { sort: ['Sort everything', 'O(n log n)', 'Simplest. Fine when n is small or you need the whole order anyway.'], heap: ['Min-heap of size k', 'O(n log k)', 'Streams well and uses only O(k) memory. Best when k is much smaller than n.'], qs: ['Quickselect', 'O(n) average, O(n²) worst', 'Fastest on average and in place, but changes the array and has a bad worst case.'] };
  K('top-k', {
    label: 'Top k largest: sort, heap, quickselect',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'heap', options: opt(TK) }, { k: 'nums', label: 'Numbers (up to 12)', type: 'text', value: '7 2 9 4 11 5 8 1' }, { k: 'k', label: 'k', type: 'select', value: '3', options: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']] }],
    steps: { step: { label: 'Step', tone: 'accent' }, best: { label: 'Answer', tone: 'ok' } },
    frames: function (v) {
      var a = K.nums(v.nums, 12, -99, 99), k = +v.k; if (!a || a.length < k) return 'Use at least k whole numbers.'; var out = [], ops = 0, i;
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, a: a.slice(), hi: [], ops: ops, extra: '' }, o)); }
      snap('start', TK[v.algo][0] + ': find the ' + k + ' largest of ' + a.length + ' numbers.');
      if (v.algo === 'sort') { var s = a.slice().sort(function (x, y) { return y - x; }); ops = a.length * Math.ceil(Math.log2(a.length)); out.push({ step: 'step', note: 'Sort everything from largest to smallest (about n log n = ' + ops + ' operations).', a: s, hi: [], ops: ops, extra: '' }); out.push({ step: 'best', note: 'The first ' + k + ' are the answer: ' + s.slice(0, k).join(', ') + '.', a: s, hi: s.slice(0, k).map(function (x, j) { return j; }), ops: ops, extra: '' }); }
      else if (v.algo === 'heap') { var h = []; a.forEach(function (x, j) { ops++; if (h.length < k) { h.push(x); h.sort(function (p, q) { return p - q; }); snap('step', 'Heap not full: add ' + x + '.', { hi: [j], extra: 'heap (smallest first): ' + h.join(', ') }); } else if (x > h[0]) { var old = h[0]; h[0] = x; h.sort(function (p, q) { return p - q; }); snap('step', x + ' beats the heap’s smallest (' + old + '): replace it.', { hi: [j], extra: 'heap (smallest first): ' + h.join(', ') }); } else snap('step', x + ' is not bigger than the smallest in the heap (' + h[0] + '): ignore.', { hi: [j], extra: 'heap (smallest first): ' + h.join(', ') }); }); snap('best', 'The heap holds the ' + k + ' largest: ' + h.slice().reverse().join(', ') + '.', { extra: 'heap: ' + h.join(', ') }); }
      else { var t = a.length - k, lo = 0, hi = a.length - 1; while (lo <= hi) { var p = a[hi], st = lo; for (i = lo; i < hi; i++) { ops++; if (a[i] < p) { var tmp = a[i]; a[i] = a[st]; a[st] = tmp; st++; } } var tm = a[st]; a[st] = a[hi]; a[hi] = tm; snap('step', 'Partition [' + lo + '..' + hi + '] around ' + p + ': it lands at position ' + st + '. We want position ' + t + ' as the boundary.', { hi: [st] }); if (st === t) break; if (st < t) lo = st + 1; else hi = st - 1; } snap('best', 'Everything from position ' + t + ' onward is the top ' + k + ': ' + a.slice(t).join(', ') + ' (unordered).', { hi: a.map(function (x, j) { return j; }).slice(t) }); }
      return out;
    },
    paint: function (stage, f) { stage.innerHTML = cells(f.a, { cur: f.step === 'best' ? [] : f.hi, ok: f.step === 'best' ? f.hi : [] }) + read([['operations', '<b class="num">' + f.ops + '</b>']]) + (f.extra ? '<p class="mono">' + esc(f.extra) + '</p>' : ''); },
    facts: facts(TK)
  });

  // ---- Majority element ----
  var MJ = { hash: ['Hash map counts', 'O(n) time, O(n) space', 'Easy and general (works for any frequency question).'], sort: ['Sort and take the middle', 'O(n log n)', 'If a majority exists it must sit in the middle after sorting. Simple, but slower.'], vote: ['Boyer-Moore voting', 'O(n) time, O(1) space', 'Cancels out pairs of different values; the survivor is the only possible majority.'] };
  K('majority', {
    label: 'Majority element: hash, sort, voting',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'vote', options: opt(MJ) }, { k: 'nums', label: 'Numbers (up to 12)', type: 'text', value: '2 2 1 1 2 3 2 2 1' }],
    presets: [['No majority', { nums: '1 2 3 1 2 3 1 2' }]],
    steps: { step: { label: 'Step', tone: 'accent' }, best: { label: 'Answer', tone: 'ok' } },
    frames: function (v) {
      var a = K.nums(v.nums, 12, -99, 99); if (!a) return 'Use whole numbers.'; var out = [], n = a.length, i;
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, a: a, i: -1, extra: '' }, o)); }
      snap('start', MJ[v.algo][0] + ': find the value that appears more than ' + n + '/2 times, if any.');
      var cnt = {}; a.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; }); var maj = null; Object.keys(cnt).forEach(function (k) { if (cnt[k] > n / 2) maj = k; });
      if (v.algo === 'hash') { var c = {}; a.forEach(function (x, j) { c[x] = (c[x] || 0) + 1; snap('step', 'Count ' + x + ': now ' + c[x] + '.', { i: j, extra: 'counts: ' + Object.keys(c).map(function (k) { return k + '×' + c[k]; }).join(', ') }); }); }
      else if (v.algo === 'sort') { var s = a.slice().sort(function (x, y) { return x - y; }); out.push({ step: 'step', note: 'Sorted. A majority value would have to cover the middle position ' + (n >> 1) + ', which holds ' + s[n >> 1] + '.', a: s, i: n >> 1, extra: '' }); }
      else { var cand = null, ct = 0; a.forEach(function (x, j) { if (ct === 0) { cand = x; ct = 1; snap('step', 'Counter is 0: adopt ' + x + ' as the candidate.', { i: j, extra: 'candidate ' + cand + ', counter ' + ct }); } else { ct += x === cand ? 1 : -1; snap('step', x + (x === cand ? ' matches the candidate: counter up.' : ' differs: it cancels one vote.'), { i: j, extra: 'candidate ' + cand + ', counter ' + ct }); } }); }
      snap('best', maj !== null ? 'The majority element is ' + maj + ' (' + cnt[maj] + ' of ' + n + ').' + (v.algo === 'vote' ? ' (Voting only gives a candidate: a second pass verifies it.)' : '') : 'There is no majority element' + (v.algo === 'vote' ? ' (the final candidate fails the verification pass).' : '.'), { i: -1 });
      return out;
    },
    paint: function (stage, f) { stage.innerHTML = cells(f.a, { cur: f.i >= 0 ? [f.i] : [] }) + (f.extra ? '<p class="mono">' + esc(f.extra) + '</p>' : ''); },
    facts: facts(MJ)
  });

  // ---- Linked-list cycle detection ----
  var CY = { set: ['Hash set of visited nodes', 'O(n) time, O(n) space', 'Obvious and also tells you where the loop starts, but uses memory.'], floyd: ['Floyd’s tortoise and hare', 'O(n) time, O(1) space', 'A slow and a fast pointer meet inside any loop. No extra memory.'] };
  K('cycle-detect', {
    label: 'Cycle detection in a linked list',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'floyd', options: opt(CY) }, { k: 'len', label: 'Nodes', type: 'select', value: '8', options: [['6', '6'], ['8', '8'], ['10', '10']] }, { k: 'tail', label: 'Last node links back to', type: 'select', value: '3', options: [['none', 'nothing (no cycle)'], ['0', 'node 0'], ['2', 'node 2'], ['3', 'node 3'], ['5', 'node 5']] }],
    presets: [['No cycle', { tail: 'none' }], ['Cycle at 0', { tail: '0' }]],
    steps: { step: { label: 'Move', tone: 'accent' }, best: { label: 'Result', tone: 'ok' } },
    frames: function (v) {
      var n = +v.len, t = v.tail === 'none' ? -1 : +v.tail; if (t >= n) return 'The loop target must be inside the list.'; var next = function (i) { return i < 0 ? -1 : i === n - 1 ? t : i + 1; }, out = [], ops = 0;
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, n: n, t: t, slow: -1, fast: -1, seen: [], ops: ops }, o)); }
      snap('start', CY[v.algo][0] + ': does following next pointers ever end? The last node ' + (t < 0 ? 'points to nothing.' : 'points back to node ' + t + '.'));
      if (v.algo === 'set') { var seen = [], p = 0; while (p >= 0) { ops++; if (seen.indexOf(p) >= 0) { snap('best', 'Node ' + p + ' was already visited: there is a cycle, and it starts at node ' + p + '.', { slow: p, seen: seen.slice() }); return out; } seen.push(p); snap('step', 'Visit node ' + p + ' and remember it.', { slow: p, seen: seen.slice() }); p = next(p); } snap('best', 'Reached the end: no cycle.', { seen: seen }); }
      else { var s = 0, f = 0; for (var g = 0; g < 40; g++) { s = next(s); f = next(next(f)); ops++; if (f < 0 || s < 0) { snap('best', 'The fast pointer fell off the end: no cycle.', { slow: s, fast: f }); return out; } snap('step', 'Slow moves 1, fast moves 2: slow at ' + s + ', fast at ' + f + '.', { slow: s, fast: f }); if (s === f) { var m = s; s = 0; snap('step', 'They met at node ' + m + ': a cycle exists. Restart slow at 0; both move 1 step to find the loop start.', { slow: 0, fast: m }); while (s !== m) { s = next(s); m = next(m); ops++; snap('step', 'Slow ' + s + ', fast ' + m + '.', { slow: s, fast: m }); } snap('best', 'They meet at node ' + s + ': the cycle starts there.', { slow: s, fast: m }); return out; } } }
      return out;
    },
    paint: function (stage, f) { var items = []; for (var i = 0; i < f.n; i++) items.push(i); stage.innerHTML = '<div class="va-row mv-chips">' + items.map(function (i) { var tag = (i === f.slow ? 'S' : '') + (i === f.fast ? 'F' : ''); return '<span class="va-cell' + (f.seen.indexOf(i) >= 0 ? ' ok' : '') + (tag ? ' cur' : '') + '" style="min-width:42px"><b>' + i + '</b><small>' + (tag || (i === f.n - 1 ? (f.t < 0 ? 'null' : '→' + f.t) : '')) + '</small></span>'; }).join('') + '</div>' + read([['steps', '<b class="num">' + f.ops + '</b>']]); },
    facts: facts(CY)
  });

  // ---- Topological sort ----
  var TP = { kahn: ['Kahn’s algorithm (BFS)', 'O(V + E)', 'Repeatedly takes nodes with no remaining prerequisites. Spots cycles because some nodes never become ready.'], dfs: ['DFS post-order', 'O(V + E)', 'Short recursive code: finish all descendants first, then reverse. Detects a cycle with a back edge.'] };
  K('topo-ways', {
    label: 'Topological sort: Kahn vs DFS',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'kahn', options: opt(TP) }, { k: 'e', label: 'Edges a>b (a before b), nodes 0 to 6', type: 'text', value: '0>1 0>2 1>3 2>3 3>4 5>4' }],
    presets: [['Has a cycle', { e: '0>1 1>2 2>0 2>3' }]],
    steps: { step: { label: 'Step', tone: 'accent' }, best: { label: 'Result', tone: 'ok' } },
    frames: function (v) {
      var E = v.e.split(/[\s,]+/).filter(Boolean).map(function (x) { return x.split('>').map(Number); }), N = 7; if (!E.length || E.some(function (x) { return x.length !== 2 || !(x[0] >= 0 && x[0] < N && x[1] >= 0 && x[1] < N); })) return 'Write edges like 0>1 1>2 using nodes 0 to 6.';
      var adj = [], ind = [], i; for (i = 0; i < N; i++) { adj.push([]); ind.push(0); } E.forEach(function (e) { adj[e[0]].push(e[1]); ind[e[1]]++; });
      var used = {}; E.forEach(function (e) { used[e[0]] = used[e[1]] = 1; }); var nodes = Object.keys(used).map(Number).sort(); var out = [], order = [];
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, order: order.slice(), ind: ind.slice(), nodes: nodes, extra: '' }, o)); }
      snap('start', TP[v.algo][0] + ' on edges ' + E.map(function (e) { return e[0] + '→' + e[1]; }).join(' ') + '.');
      if (v.algo === 'kahn') { var q = nodes.filter(function (x) { return ind[x] === 0; }); while (q.length) { var u = q.shift(); order.push(u); adj[u].forEach(function (w) { ind[w]--; if (ind[w] === 0) q.push(w); }); snap('step', 'Take ' + u + ' (no prerequisites left), lower its neighbours’ counts.', { extra: 'ready queue: ' + (q.join(' ') || 'empty') }); } }
      else { var st = {}, cyc = false, post = []; (function dfs(u) { st[u] = 1; adj[u].forEach(function (w) { if (st[w] === 1) cyc = true; else if (!st[w]) dfs(w); }); st[u] = 2; post.push(u); order = post.slice().reverse(); snap('step', 'Finish ' + u + ' (all its descendants are done): add it to the front.', { extra: 'finished in order: ' + post.join(' ') }); })(0); nodes.forEach(function (x) { if (!st[x]) (function dfs(u) { st[u] = 1; adj[u].forEach(function (w) { if (st[w] === 1) cyc = true; else if (!st[w]) dfs(w); }); st[u] = 2; post.push(u); order = post.slice().reverse(); snap('step', 'Finish ' + u + '.', { extra: 'finished in order: ' + post.join(' ') }); })(x); }); if (cyc) order = []; }
      var ok = order.length === nodes.length;
      snap('best', ok ? 'Valid order: ' + order.join(' → ') + '.' : 'A cycle exists, so no valid order. ' + (v.algo === 'kahn' ? 'Some nodes never reached zero prerequisites.' : 'DFS found a back edge to a node still being visited.'), { order: ok ? order : [] });
      return out;
    },
    paint: function (stage, f) { stage.innerHTML = '<p class="faint">order so far</p>' + (f.order.length ? cells(f.order, { ok: f.order.map(function (x, i) { return i; }), idx: false }) : '<p class="faint">empty</p>') + (f.extra ? '<p class="mono">' + esc(f.extra) + '</p>' : ''); },
    facts: facts(TP)
  });

  // ---- Hash tables: collision strategies ----
  var HT = { chain: ['Separate chaining', 'O(1) average', 'Each slot holds a list. Simple and tolerant of a high load factor.'], linear: ['Linear probing', 'O(1) average, clusters hurt', 'Try the next slot. Very cache friendly but builds clusters.'], double: ['Double hashing', 'O(1) average', 'A second hash sets the step size, which avoids clusters but costs more to compute.'] };
  K('hash-tables', {
    label: 'Hash table collision strategies',
    inputs: [{ k: 'algo', label: 'Strategy', type: 'select', value: 'linear', options: opt(HT) }, { k: 'keys', label: 'Keys to insert (up to 9)', type: 'text', value: '15 25 35 5 45 12' }, { k: 'm', label: 'Table size', type: 'select', value: '10', options: [['7', '7'], ['10', '10']] }],
    presets: [['Everything collides', { keys: '10 20 30 40 50 60', m: '10' }]],
    steps: { ins: { label: 'Insert', tone: 'ok' }, col: { label: 'Collision', tone: 'hard' } },
    frames: function (v) {
      var keys = K.nums(v.keys, 9, 0, 999), m = +v.m; if (!keys) return 'Use whole numbers.'; var tbl = [], i, out = [], probes = 0; for (i = 0; i < m; i++) tbl.push(v.algo === 'chain' ? [] : null);
      function snap(step, note, hi) { out.push({ step: step, note: note, tbl: tbl.map(function (x) { return Array.isArray(x) ? x.slice() : x; }), hi: hi, probes: probes }); }
      snap('start', HT[v.algo][0] + ' in a table of ' + m + ' slots. First hash: key mod ' + m + '.');
      keys.forEach(function (k) { var h = k % m, step = v.algo === 'double' ? 7 - (k % 7) : 1, p = h, tries = 0;
        if (v.algo === 'chain') { probes++; var col = tbl[h].length > 0; tbl[h].push(k); snap(col ? 'col' : 'ins', k + ' → slot ' + h + (col ? ' already has items: add to its list.' : ' is empty.'), h); return; }
        while (tbl[p] !== null && tries < m) { probes++; snap('col', k + ' → slot ' + p + ' is taken (collision). ' + (v.algo === 'linear' ? 'Try the next slot.' : 'Jump by the second hash, ' + step + '.'), p); p = (p + step) % m; tries++; }
        if (tries >= m) { snap('col', 'Table full or the probe sequence is stuck: could not place ' + k + '.', p); return; } probes++; tbl[p] = k; snap('ins', 'Place ' + k + ' in slot ' + p + (tries ? ' after ' + tries + ' collision' + (tries > 1 ? 's' : '') + '.' : '.'), p); });
      snap('done', 'Inserted ' + keys.length + ' keys with ' + probes + ' probes in total.', -1); return out;
    },
    paint: function (stage, f) { stage.innerHTML = '<div class="va-row mv-chips">' + f.tbl.map(function (x, i) { var txt = Array.isArray(x) ? x.join(', ') : (x === null ? '' : x); return '<span class="va-cell' + (i === f.hi ? ' cur' : x !== null && (!Array.isArray(x) || x.length) ? ' ok' : '') + '" style="min-width:52px;height:auto;min-height:44px"><b style="word-break:break-word">' + esc(txt) + '</b><small>' + i + '</small></span>'; }).join('') + '</div>' + read([['probes', '<b class="num">' + f.probes + '</b>']]); },
    facts: facts(HT)
  });

  // ---- Union-find optimisations ----
  var UF = { naive: ['Naive linking', 'O(n) per find (a chain)', 'Simplest, but a bad union order builds a long chain and every find walks it.'], size: ['Union by size', 'O(log n) per find', 'Always hang the smaller tree under the larger, keeping trees shallow.'], comp: ['Union by size + path compression', 'Nearly O(1) (inverse Ackermann)', 'Also flattens the path on every find. The standard choice.'] };
  K('union-find-ways', {
    label: 'Union-find: naive vs optimised',
    inputs: [{ k: 'algo', label: 'Version', type: 'select', value: 'naive', options: opt(UF) }, { k: 'u', label: 'Unions a-b (nodes 0 to 9)', type: 'text', value: '0-1 1-2 2-3 3-4 4-5 5-6 6-7' }],
    presets: [['Chain-building order', { u: '0-1 1-2 2-3 3-4 4-5 5-6 6-7' }], ['Balanced order', { u: '0-1 2-3 4-5 6-7 0-2 4-6 0-4' }]],
    steps: { union: { label: 'Union', tone: 'accent' }, find: { label: 'Find', tone: 'ok' } },
    frames: function (v) {
      var U = v.u.split(/[\s,]+/).filter(Boolean).map(function (x) { return x.split('-').map(Number); }); if (!U.length || U.some(function (x) { return x.length !== 2 || !(x[0] >= 0 && x[0] < 10 && x[1] >= 0 && x[1] < 10); })) return 'Write unions like 0-1 2-3 using nodes 0 to 9.';
      var par = [], sz = [], i, out = [], steps = 0; for (i = 0; i < 10; i++) { par.push(i); sz.push(1); }
      function find(x) { var path = [x]; while (par[x] !== x) { x = par[x]; path.push(x); steps++; } if (v.algo === 'comp') path.forEach(function (p) { par[p] = x; }); return x; }
      function snap(step, note) { out.push({ step: step, note: note, par: par.slice(), steps: steps }); }
      snap('start', UF[v.algo][0] + ': every node starts as its own root. “steps” counts parent links followed.');
      U.forEach(function (e) { var a = find(e[0]), b = find(e[1]); if (a === b) { snap('union', e[0] + '-' + e[1] + ' already connected.'); return; } if (v.algo === 'naive') par[a] = b; else if (sz[a] < sz[b]) { par[a] = b; sz[b] += sz[a]; } else { par[b] = a; sz[a] += sz[b]; } snap('union', 'Union ' + e[0] + ' and ' + e[1] + ': link root ' + a + ' with root ' + b + '.'); });
      var before = steps; for (i = 0; i < 10; i++) { find(i); } snap('find', 'Now ask find() for every node: ' + (steps - before) + ' more link-steps. Total ' + steps + '.'); before = steps; for (i = 0; i < 10; i++) { find(i); } snap('find', 'Ask again for every node: ' + (steps - before) + ' link-steps' + (v.algo === 'comp' ? ' (path compression flattened the trees, so repeat finds are almost free).' : ' (the same long paths are walked again).'));
      return out;
    },
    paint: function (stage, f) { var depth = f.par.map(function (p, i) { var d = 0, x = i; while (f.par[x] !== x) { x = f.par[x]; d++; } return d; }); stage.innerHTML = cells(f.par, { lbl: f.par.map(function (p, i) { return 'node ' + i; }), cur: f.par.map(function (p, i) { return p === i ? i : -1; }).filter(function (x) { return x >= 0; }) }) + '<p class="faint">parent of each node (outlined = root)</p>' + read([['link-steps', '<b class="num">' + f.steps + '</b>'], ['tallest tree', '<b class="num">' + Math.max.apply(null, depth) + '</b>']]); },
    facts: facts(UF)
  });

  // ---- Non-comparison sorts ----
  var LSRT = { count: ['Counting sort', 'O(n + k)', 'Counts each value, then writes them back in order. Needs small integer keys.'], radix: ['Radix sort (LSD)', 'O(d · (n + b))', 'Sorts digit by digit, least significant first, with a stable pass each time. Good for fixed-width integers.'], bucket: ['Bucket sort', 'O(n) average if evenly spread', 'Spreads values into ranges, sorts each small bucket. Degrades if everything lands in one bucket.'] };
  K('linear-sorts', {
    label: 'Sorting without comparisons',
    inputs: [{ k: 'algo', label: 'Algorithm', type: 'select', value: 'count', options: opt(LSRT) }, { k: 'nums', label: 'Numbers 0 to 99 (up to 12)', type: 'text', value: '53 7 21 89 7 40 66 3' }],
    steps: { step: { label: 'Step', tone: 'accent' }, best: { label: 'Sorted', tone: 'ok' } },
    frames: function (v) {
      var a = K.nums(v.nums, 12, 0, 99), out = []; if (!a) return 'Use whole numbers from 0 to 99.';
      function snap(step, note, rows) { out.push({ step: step, note: note, rows: rows }); }
      snap('start', LSRT[v.algo][0] + ' never compares two items with each other.', [['input', a.join(' ')]]);
      if (v.algo === 'count') { var mx = Math.max.apply(null, a), c = []; for (var i = 0; i <= mx; i++) c.push(0); a.forEach(function (x) { c[x]++; }); snap('step', 'Count how many times each value appears (a count array up to the maximum, ' + mx + ').', [['input', a.join(' ')], ['counts (value×times)', c.map(function (n, x) { return n ? x + '×' + n : ''; }).filter(Boolean).join('  ')]]);
        var r = []; c.forEach(function (n, x) { while (n--) r.push(x); }); snap('best', 'Write each value out as many times as it was counted.', [['sorted', r.join(' ')]]); }
      else if (v.algo === 'radix') { var cur = a.slice(); [1, 10].forEach(function (d) { cur = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].reduce(function (acc, dg) { return acc.concat(cur.filter(function (x) { return Math.floor(x / d) % 10 === dg; })); }, []); snap('step', 'Stable sort by the ' + (d === 1 ? 'ones' : 'tens') + ' digit.', [['after the ' + (d === 1 ? 'ones' : 'tens') + ' pass', cur.join(' ')]]); }); snap('best', 'After the last digit, the list is sorted.', [['sorted', cur.join(' ')]]); }
      else { var B = [[], [], [], [], []]; a.forEach(function (x) { B[Math.min(4, Math.floor(x / 20))].push(x); }); snap('step', 'Drop each value in a bucket by range (0–19, 20–39, 40–59, 60–79, 80–99).', B.map(function (b, i) { return ['bucket ' + i, b.join(' ') || '—']; })); var sb = B.map(function (b) { return b.slice().sort(function (x, y) { return x - y; }); }); snap('step', 'Sort each small bucket on its own.', sb.map(function (b, i) { return ['bucket ' + i, b.join(' ') || '—']; })); snap('best', 'Join the buckets in order.', [['sorted', [].concat.apply([], sb).join(' ')]]); }
      return out;
    },
    paint: function (stage, f) { stage.innerHTML = '<table class="mv-tbl"><tbody>' + f.rows.map(function (r) { return '<tr><th>' + esc(r[0]) + '</th><td class="mono">' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table>'; },
    facts: facts(LSRT)
  });

  // ---- Power and GCD ----
  var PW = { loop: ['Repeated multiplication', 'O(n) multiplications', 'Easy, but far too slow for big exponents.'], fast: ['Fast exponentiation (square and multiply)', 'O(log n) multiplications', 'Halve the exponent each time: square the base, multiply in when the bit is 1.'] };
  K('power-ways', {
    label: 'Powers: loop vs fast exponentiation',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'fast', options: opt(PW) }, { k: 'b', label: 'Base', type: 'text', value: '3' }, { k: 'e', label: 'Exponent (1 to 40)', type: 'text', value: '13' }],
    steps: { mul: { label: 'Multiply', tone: 'accent' } },
    frames: function (v) {
      var b = Math.round(Number(v.b)), e = Math.round(Number(v.e)); if (!(b >= 2 && b <= 9 && e >= 1 && e <= 40)) return 'Use a base from 2 to 9 and an exponent from 1 to 40.'; var out = [], mul = 0, M = 1000003;
      function snap(note, r) { out.push({ step: 'mul', note: note, mul: mul, r: r }); }
      out.push({ step: 'start', note: PW[v.algo][0] + ': compute ' + b + '^' + e + ' (shown mod 1,000,003 so numbers stay small).', mul: 0, r: 1 });
      if (v.algo === 'loop') { var r = 1; for (var i = 1; i <= e; i++) { r = r * b % M; mul++; snap('Multiply by ' + b + ' (' + i + ' of ' + e + ').', r); } }
      else { var res = 1, base = b % M, x = e; while (x > 0) { if (x & 1) { res = res * base % M; mul++; snap('Exponent bit is 1: multiply the result by the current base (' + base + ').', res); } x >>= 1; if (x > 0) { base = base * base % M; mul++; snap('Square the base and halve the exponent (now ' + x + ').', res); } } }
      out.push({ step: 'done', note: 'Done with ' + mul + ' multiplication' + (mul === 1 ? '' : 's') + ' (the loop needs ' + e + ').', mul: mul, r: out[out.length - 1].r }); return out;
    },
    paint: function (stage, f) { stage.innerHTML = read([['multiplications', '<b class="num">' + f.mul + '</b>'], ['result so far', '<b class="num">' + f.r + '</b>']]); },
    facts: facts(PW)
  });
  var GC = { sub: ['Repeated subtraction', 'O(max(a, b)) worst', 'The original Euclid. Correct but slow when the numbers differ a lot.'], mod: ['Euclid with remainder', 'O(log min(a, b))', 'Replace (a, b) with (b, a mod b). The standard answer.'], bin: ['Binary GCD', 'O(log a + log b)', 'Uses shifts instead of division; handy on hardware without fast division.'] };
  K('gcd-ways', {
    label: 'Greatest common divisor, three ways',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'mod', options: opt(GC) }, { k: 'a', label: 'a', type: 'text', value: '1071' }, { k: 'b', label: 'b', type: 'text', value: '462' }],
    presets: [['Very different sizes', { a: '1000', b: '7' }]],
    steps: { step: { label: 'Step', tone: 'accent' } },
    frames: function (v) {
      var a = Math.round(Number(v.a)), b = Math.round(Number(v.b)); if (!(a >= 1 && b >= 1 && a <= 5000 && b <= 5000)) return 'Use whole numbers from 1 to 5000.'; var out = [{ step: 'start', note: GC[v.algo][0] + ' of ' + a + ' and ' + b + '.', a: a, b: b, n: 0 }], n = 0;
      function snap(note) { out.push({ step: 'step', note: note, a: a, b: b, n: n }); }
      if (v.algo === 'sub') { while (a !== b && n < 400) { n++; if (a > b) { a -= b; snap('a is bigger: a − b = ' + a + '.'); } else { b -= a; snap('b is bigger: b − a = ' + b + '.'); } } }
      else if (v.algo === 'mod') { while (b) { n++; var t = a % b; snap(a + ' mod ' + b + ' = ' + t + ': continue with (' + b + ', ' + t + ').'); a = b; b = t; } }
      else { var sh = 0; while (a !== b && a > 0 && b > 0 && n < 200) { n++; if (!(a & 1) && !(b & 1)) { a >>= 1; b >>= 1; sh++; snap('Both even: halve both and remember a factor of 2.'); } else if (!(a & 1)) { a >>= 1; snap('a is even: halve it.'); } else if (!(b & 1)) { b >>= 1; snap('b is even: halve it.'); } else if (a > b) { a = (a - b) >> 1; snap('Both odd: (a − b) / 2 = ' + a + '.'); } else { b = (b - a) >> 1; snap('Both odd: (b − a) / 2 = ' + b + '.'); } } a = a << sh; }
      out.push({ step: 'done', note: 'GCD = ' + (v.algo === 'mod' ? a : a) + ' after ' + n + ' step' + (n === 1 ? '' : 's') + '.', a: a, b: b, n: n }); return out;
    },
    paint: function (stage, f) { stage.innerHTML = read([['a', '<b class="num">' + f.a + '</b>'], ['b', '<b class="num">' + f.b + '</b>'], ['steps', '<b class="num">' + f.n + '</b>']]); },
    facts: facts(GC)
  });

  // ---- Next greater element ----
  var NG = { brute: ['Nested loops', 'O(n²)', 'For each item scan right until something bigger appears. Simple, but repeats work.'], stack: ['Monotonic stack', 'O(n)', 'Each item is pushed and popped once; a bigger arrival resolves everything smaller on the stack.'] };
  K('next-greater', {
    label: 'Next greater element: loops vs monotonic stack',
    inputs: [{ k: 'algo', label: 'Approach', type: 'select', value: 'stack', options: opt(NG) }, { k: 'nums', label: 'Numbers (up to 10)', type: 'text', value: '4 5 2 25 7 8 3' }],
    steps: { step: { label: 'Step', tone: 'accent' }, found: { label: 'Answer', tone: 'ok' } },
    frames: function (v) {
      var a = K.nums(v.nums, 10, -99, 99); if (!a) return 'Use whole numbers.'; var out = [], ops = 0, res = a.map(function () { return '–'; }), i, j;
      function snap(step, note, hi, extra) { out.push({ step: step, note: note, a: a, res: res.slice(), hi: hi, ops: ops, extra: extra || '' }); }
      snap('start', NG[v.algo][0] + ': for each item find the next bigger value to its right.', []);
      if (v.algo === 'brute') { for (i = 0; i < a.length; i++) { for (j = i + 1; j < a.length; j++) { ops++; if (a[j] > a[i]) { res[i] = a[j]; snap('found', a[i] + ' → ' + a[j] + ' (scanned ' + (j - i) + ' item' + (j - i > 1 ? 's' : '') + ').', [i, j]); break; } } if (res[i] === '–') snap('step', a[i] + ' has nothing bigger to its right.', [i]); } }
      else { var st = []; for (i = 0; i < a.length; i++) { while (st.length && a[st[st.length - 1]] < a[i]) { ops++; var t = st.pop(); res[t] = a[i]; snap('found', a[i] + ' is bigger than ' + a[t] + ': pop it, its answer is ' + a[i] + '.', [t, i], 'stack (indices): ' + st.join(' ')); } st.push(i); ops++; snap('step', 'Push ' + a[i] + '.', [i], 'stack (indices): ' + st.join(' ')); } }
      snap('done', 'Answers: ' + res.join(', ') + ' in ' + ops + ' operations.', []); return out;
    },
    paint: function (stage, f) { stage.innerHTML = cells(f.a, { cur: f.hi }) + '<p class="faint">next greater</p>' + cells(f.res, { ok: f.res.map(function (x, i) { return x === '–' ? -1 : i; }).filter(function (x) { return x >= 0; }), idx: false }) + read([['operations', '<b class="num">' + f.ops + '</b>']]) + (f.extra ? '<p class="mono">' + esc(f.extra) + '</p>' : ''); },
    facts: facts(NG)
  });
})();
