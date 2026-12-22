/* Code Ready: algorithm-option visualizers: sorting, searching, Huffman coding, Bloom filter. Built on OR.vizKit. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc, K = OR.vizKit;

  // ---- Sorting, one algorithm at a time ----
  var SORT_FACTS = {
    bubble: ['Bubble sort', 'O(n) already sorted · O(n²) average and worst', 'O(1)', 'Yes', 'Tiny and simple, but slow. Only worth it for teaching or nearly sorted tiny lists.'],
    selection: ['Selection sort', 'O(n²) always', 'O(1)', 'No', 'Does the fewest swaps (at most n−1), handy when writes are expensive. Always O(n²) comparisons.'],
    insertion: ['Insertion sort', 'O(n) nearly sorted · O(n²) worst', 'O(1)', 'Yes', 'Fast on small or nearly sorted data and online (can sort as items arrive). Used inside real hybrid sorts.'],
    merge: ['Merge sort', 'O(n log n) always', 'O(n)', 'Yes', 'Predictable and stable, great for linked lists and external data, but needs extra memory.'],
    quick: ['Quick sort', 'O(n log n) average · O(n²) worst', 'O(log n)', 'No', 'Usually the fastest in practice (cache friendly, in place). A bad pivot hurts, so real versions randomise or use medians.'],
    heap: ['Heap sort', 'O(n log n) always', 'O(1)', 'No', 'In place with a guaranteed bound, but slower in practice than quick sort because of poor cache locality.']
  };
  function sortFrames(algo, a0) {
    var a = a0.slice(), n = a.length, out = [], cmp = 0, sw = 0, done = {};
    function snap(step, note, hi) { out.push({ step: step, note: note, a: a.slice(), hi: hi || [], sorted: Object.keys(done).map(Number), cmp: cmp, sw: sw }); }
    function swap(i, j) { var t = a[i]; a[i] = a[j]; a[j] = t; sw++; }
    function cmpSnap(i, j) { cmp++; snap('compare', 'Compare ' + a[i] + ' (position ' + i + ') with ' + a[j] + ' (position ' + j + ').', [i, j]); }
    snap('start', SORT_FACTS[algo][0] + ' on ' + n + ' numbers. Bars are the values; the highlighted pair is being looked at.');
    var i, j;
    if (algo === 'bubble') {
      for (i = 0; i < n - 1; i++) { var any = false;
        for (j = 0; j < n - 1 - i; j++) { cmpSnap(j, j + 1); if (a[j] > a[j + 1]) { swap(j, j + 1); any = true; snap('swap', 'Out of order, so swap. The larger value bubbles right.', [j, j + 1]); } }
        done[n - 1 - i] = 1; if (!any) { for (j = 0; j < n; j++) done[j] = 1; break; } }
    } else if (algo === 'selection') {
      for (i = 0; i < n - 1; i++) { var m = i;
        for (j = i + 1; j < n; j++) { cmpSnap(m, j); if (a[j] < a[m]) m = j; }
        if (m !== i) { swap(i, m); snap('swap', 'Smallest of the rest is ' + a[i] + '. Swap it into position ' + i + '.', [i, m]); }
        done[i] = 1; }
    } else if (algo === 'insertion') {
      for (i = 1; i < n; i++) { j = i;
        while (j > 0) { cmpSnap(j - 1, j); if (a[j - 1] > a[j]) { swap(j - 1, j); snap('swap', 'Slide the new item left past the larger value.', [j - 1, j]); j--; } else break; }
        for (var k = 0; k <= i; k++) done[k] = 1; }
    } else if (algo === 'merge') {
      (function ms(lo, hi) {
        if (hi - lo < 2) return; var mid = (lo + hi) >> 1; ms(lo, mid); ms(mid, hi);
        var t = [], x = lo, y = mid;
        while (x < mid && y < hi) { cmpSnap(x, y); t.push(a[x] <= a[y] ? a[x++] : a[y++]); }
        while (x < mid) t.push(a[x++]); while (y < hi) t.push(a[y++]);
        for (var q = 0; q < t.length; q++) a[lo + q] = t[q];
        var r = []; for (q = lo; q < hi; q++) r.push(q);
        if (hi - lo === n) r.forEach(function (z) { done[z] = 1; });
        snap('place', 'Merged the sorted halves [' + lo + '..' + (hi - 1) + '] back in order.', r);
      })(0, n);
    } else if (algo === 'quick') {
      (function qs(lo, hi) {
        if (lo > hi) return; if (lo === hi) { done[lo] = 1; return; }
        var p = a[hi], s = lo;
        snap('place', 'Pivot is the last item, ' + p + '. Smaller values go left of it.', [hi]);
        for (var q = lo; q < hi; q++) { cmpSnap(q, hi); if (a[q] < p) { if (s !== q) { swap(s, q); snap('swap', 'Smaller than the pivot, so move it to the left part.', [s, q]); } s++; } }
        if (s !== hi) swap(s, hi); done[s] = 1; snap('place', 'Pivot ' + p + ' lands in its final spot, position ' + s + '.', [s]);
        qs(lo, s - 1); qs(s + 1, hi);
      })(0, n - 1);
    } else {
      var sift = function (size, r0) { var r = r0;
        for (;;) { var l = 2 * r + 1, rr = l + 1, big = r;
          if (l < size) { cmp++; if (a[l] > a[big]) big = l; } if (rr < size) { cmp++; if (a[rr] > a[big]) big = rr; }
          snap('compare', 'Check node ' + r + ' against its children.', [r, l < size ? l : r, rr < size ? rr : r]);
          if (big === r) return; swap(r, big); snap('swap', 'A child is larger: swap it up the heap.', [r, big]); r = big; } };
      for (i = (n >> 1) - 1; i >= 0; i--) sift(n, i);
      for (var end = n - 1; end > 0; end--) { swap(0, end); done[end] = 1; snap('swap', 'The max (front) goes to its final place at the end.', [0, end]); sift(end, 0); }
      done[0] = 1;
    }
    for (i = 0; i < n; i++) done[i] = 1;
    snap('done', 'Sorted with ' + cmp + ' comparisons and ' + sw + ' swaps.');
    return out;
  }
  K('sort-steps', {
    label: 'Sorting algorithm step by step',
    inputs: [{ k: 'algo', label: 'Algorithm', type: 'select', value: 'bubble', options: Object.keys(SORT_FACTS).map(function (k) { return [k, SORT_FACTS[k][0]]; }) },
      { k: 'nums', label: 'Numbers (up to 12)', type: 'text', value: '5 2 9 1 7 3 8 4' }],
    presets: [['Reversed', { nums: '9 8 7 6 5 4 3 2 1' }], ['Nearly sorted', { nums: '1 2 3 5 4 6 7 8' }], ['Many equal', { nums: '3 1 3 1 3 1 3 1' }]],
    steps: { compare: { label: 'Compare', tone: 'accent' }, swap: { label: 'Swap', tone: 'hard' }, place: { label: 'Place', tone: 'ok' } },
    frames: function (v) { var a = K.nums(v.nums, 12, 1, 99); return a ? sortFrames(v.algo, a) : 'Use whole numbers separated by spaces.'; },
    paint: function (stage, f) {
      var mx = Math.max.apply(null, f.a);
      stage.innerHTML = '<div class="mv-bars">' + f.a.map(function (x, i) { return '<span class="mv-bar' + (f.hi.indexOf(i) >= 0 ? ' cur' : '') + (f.sorted.indexOf(i) >= 0 ? ' ok' : '') + '" style="height:' + (10 + 80 * x / mx) + '%"><b>' + x + '</b></span>'; }).join('') + '</div>' +
        '<dl class="va-read"><div><dt>comparisons</dt><dd><b class="num">' + f.cmp + '</b></dd></div><div><dt>swaps</dt><dd><b class="num">' + f.sw + '</b></dd></div></dl>';
    },
    facts: function (v) { var s = SORT_FACTS[v.algo]; return K.facts(s[0] + ': trade-offs', [['Time', s[1]], ['Extra space', s[2]], ['Stable', s[3]], ['Pick it when', s[4]]]); }
  });

  // ---- Searching, one algorithm at a time ----
  var SEARCH_FACTS = {
    linear: ['Linear search', 'O(n)', 'Works on any list, sorted or not. Best for tiny or unsorted data.'],
    binary: ['Binary search', 'O(log n)', 'Needs sorted, random-access data. The default choice for sorted arrays.'],
    jump: ['Jump search', 'O(√n)', 'Sorted data where going backwards is costly (tapes, linked structures with skip). Slower than binary, simpler to reason about.'],
    interp: ['Interpolation search', 'O(log log n) on uniform data · O(n) worst', 'Sorted, evenly spread numbers (like a phone book). Guesses the position from the values; falls apart on skewed data.'],
    expo: ['Exponential search', 'O(log i) where i is the answer position', 'Sorted data of unknown or huge size, or when the target is probably near the front. Doubles the range, then binary searches.']
  };
  function searchFrames(algo, a, t) {
    var n = a.length, out = [], checks = 0;
    function snap(step, note, idx, lo, hi, found) { out.push({ step: step, note: note, a: a, idx: idx, lo: lo, hi: hi, found: found || false, checks: checks }); }
    function look(i, lo, hi) { checks++; var r = a[i] === t; snap(r ? 'found' : 'check', 'Look at position ' + i + ': ' + a[i] + (r ? ' equals ' + t + '. Found!' : a[i] < t ? ' is less than ' + t + '.' : ' is greater than ' + t + '.'), i, lo, hi, r); return r; }
    snap('start', SEARCH_FACTS[algo][0] + ' for ' + t + ' in a sorted list of ' + n + '.', -1, 0, n - 1);
    var i, lo = 0, hi = n - 1, hit = -1;
    if (algo === 'linear') { for (i = 0; i < n; i++) if (look(i, 0, n - 1)) { hit = i; break; } }
    else if (algo === 'binary' || algo === 'interp') {
      while (lo <= hi && t >= a[lo] && t <= a[hi]) {
        var mid = algo === 'binary' ? (lo + hi) >> 1 : (a[hi] === a[lo] ? lo : lo + Math.floor((t - a[lo]) * (hi - lo) / (a[hi] - a[lo])));
        if (look(mid, lo, hi)) { hit = mid; break; } if (a[mid] < t) lo = mid + 1; else hi = mid - 1;
      }
    } else if (algo === 'jump') {
      var step = Math.max(1, Math.floor(Math.sqrt(n))), prev = 0, cur = Math.min(step, n) - 1;
      while (cur < n && a[cur] < t) { look(cur, prev, cur); prev = cur + 1; cur = Math.min(cur + step, n - 1); if (prev >= n - 1 && a[cur] < t) break; }
      for (i = prev; i <= Math.min(cur, n - 1); i++) if (look(i, prev, cur)) { hit = i; break; }
    } else {
      if (a[0] === t) { look(0, 0, 0); hit = 0; }
      else { var b = 1; while (b < n && a[b] <= t) { look(b, 0, b); if (a[b] === t) { hit = b; break; } b *= 2; }
        if (hit < 0) { lo = b >> 1; hi = Math.min(b, n - 1); while (lo <= hi) { var m2 = (lo + hi) >> 1; if (look(m2, lo, hi)) { hit = m2; break; } if (a[m2] < t) lo = m2 + 1; else hi = m2 - 1; } } }
    }
    snap('done', hit >= 0 ? 'Found ' + t + ' at position ' + hit + ' after ' + checks + ' look' + (checks === 1 ? '' : 's') + '.' : t + ' is not in the list (' + checks + ' looks).', hit, 0, n - 1, hit >= 0);
    return out;
  }
  K('search-steps', {
    label: 'Searching algorithm step by step',
    inputs: [{ k: 'algo', label: 'Algorithm', type: 'select', value: 'binary', options: Object.keys(SEARCH_FACTS).map(function (k) { return [k, SEARCH_FACTS[k][0]]; }) },
      { k: 'nums', label: 'Sorted numbers (up to 16)', type: 'text', value: '2 5 8 12 16 23 38 42 56 61 72 80' }, { k: 't', label: 'Target', type: 'text', value: '23' }],
    presets: [['Missing target', { t: '40' }], ['First item', { t: '2' }], ['Last item', { t: '80' }]],
    steps: { check: { label: 'Look', tone: 'accent' }, found: { label: 'Found', tone: 'ok' } },
    frames: function (v) { var a = K.nums(v.nums, 16, -999, 999), t = Number(v.t); if (!a || v.t === '' || !isFinite(t)) return 'Use whole numbers.'; a.sort(function (x, y) { return x - y; }); return searchFrames(v.algo, a, Math.round(t)); },
    paint: function (stage, f) {
      stage.innerHTML = '<div class="va" style="--n:' + f.a.length + '"><div class="va-row">' + f.a.map(function (x, i) {
        return '<span class="va-cell' + (i === f.idx ? (f.found ? ' ok' : ' cur') : '') + ((i < f.lo || i > f.hi) && f.step !== 'start' ? ' gone' : '') + '"><b>' + x + '</b><small>' + i + '</small></span>'; }).join('') + '</div></div>' +
        '<dl class="va-read"><div><dt>looks so far</dt><dd><b class="num">' + f.checks + '</b></dd></div></dl>';
    },
    facts: function (v) { var s = SEARCH_FACTS[v.algo]; return K.facts(s[0] + ': trade-offs', [['Time', s[1]], ['Needs sorted data', v.algo === 'linear' ? 'No' : 'Yes'], ['Pick it when', s[2]]]); }
  });

  // ---- Huffman coding ----
  function huffman(text) {
    var freq = {}, out = [], id = 0; text.split('').forEach(function (c) { freq[c] = (freq[c] || 0) + 1; });
    var nodes = Object.keys(freq).sort().map(function (c) { return { id: id++, ch: c, w: freq[c] }; });
    function name(x) { return x.ch !== undefined ? (x.ch === ' ' ? '␣' : x.ch) : '(' + x.w + ')'; }
    function snap(step, note, hot) { out.push({ step: step, note: note, nodes: nodes.map(function (x) { return { label: name(x), w: x.w, hot: hot && hot.indexOf(x.id) >= 0 }; }) }); }
    snap('start', 'Count each letter. Every letter starts as its own node with its frequency as weight.');
    while (nodes.length > 1) {
      nodes.sort(function (p, q) { return p.w - q.w || p.id - q.id; });
      var l = nodes.shift(), r = nodes.shift(), m = { id: id++, w: l.w + r.w, l: l, r: r };
      nodes.push(m); snap('merge', 'Merge the two lightest nodes (' + l.w + ' and ' + r.w + ') into one of weight ' + m.w + '. Rare letters end up deeper in the tree.', [m.id]);
    }
    var codes = {}; (function walk(x, p) { if (x.ch !== undefined) codes[x.ch] = p || '0'; else { walk(x.l, p + '0'); walk(x.r, p + '1'); } })(nodes[0], '');
    var bits = text.split('').reduce(function (s, c) { return s + codes[c].length; }, 0);
    out.push({ step: 'done', note: 'Left edge = 0, right edge = 1. Encoded in ' + bits + ' bits instead of ' + 8 * text.length + ' (' + Math.round(100 * bits / (8 * text.length)) + '% of the size).', nodes: [], codes: Object.keys(codes).map(function (c) { return [c === ' ' ? '␣' : c, freq[c], codes[c]]; }) });
    return out;
  }
  K('huffman', {
    label: 'Huffman coding',
    inputs: [{ k: 'text', label: 'Text (up to 30 characters)', type: 'text', value: 'abracadabra' }],
    presets: [['mississippi', { text: 'mississippi' }], ['aaaaaaab', { text: 'aaaaaaab' }], ['all different', { text: 'abcdefgh' }]],
    steps: { merge: { label: 'Merge', tone: 'accent' } },
    frames: function (v) { var t = v.text.slice(0, 30); return t.length < 2 || !/\S/.test(t) || new Set(t.split('')).size < 2 ? 'Type at least two different characters.' : huffman(t); },
    paint: function (stage, f) {
      stage.innerHTML = f.codes
        ? '<table class="mv-tbl"><thead><tr><th>Letter</th><th>Count</th><th>Code</th></tr></thead><tbody>' + f.codes.map(function (r) { return '<tr><td class="mono">' + esc(r[0]) + '</td><td>' + r[1] + '</td><td class="mono">' + r[2] + '</td></tr>'; }).join('') + '</tbody></table>'
        : '<div class="va-row mv-chips">' + f.nodes.map(function (n) { return '<span class="va-cell' + (n.hot ? ' ok' : '') + '"><b>' + esc(n.label) + '</b><small>' + n.w + '</small></span>'; }).join('') + '</div>';
    },
    facts: function () { return K.facts('Huffman vs other encodings', [['Fixed-length (ASCII)', 'Simple and fast, 8 bits for every letter regardless of frequency.'], ['Huffman', 'Optimal for symbol-by-symbol prefix codes. Needs the code table, and two passes (count, then encode).'], ['LZ77 / DEFLATE', 'Finds repeated phrases, then Huffman codes the result: better on real text, used in gzip and PNG.'], ['Arithmetic / ANS', 'Closer to the entropy limit than Huffman, a bit more complex; used in modern codecs.']]); }
  });

  // ---- Bloom filter ----
  var M = 16, KH = 3;
  function hashes(w) { var r = []; for (var i = 0; i < KH; i++) { var h = 7 + i * 13; for (var j = 0; j < w.length; j++) h = (h * 31 + w.charCodeAt(j) * (i + 3)) % 9973; r.push(h % M); } return r; }
  K('bloom', {
    label: 'Bloom filter',
    inputs: [{ k: 'add', label: 'Words to add', type: 'text', value: 'cat dog fish' }, { k: 'q', label: 'Words to check', type: 'text', value: 'cat bird dog tiger cow' }],
    presets: [['Few words', { add: 'cat dog', q: 'cat bird tiger' }], ['Overfilled', { add: 'a b c d e f g h i j k l', q: 'zebra yak xylophone walrus' }]],
    steps: { add: { label: 'Add', tone: 'ok' }, maybe: { label: 'Maybe in set', tone: 'accent' }, no: { label: 'Definitely not', tone: 'hard' } },
    frames: function (v) {
      var add = v.add.split(/\s+/).filter(Boolean).slice(0, 14), q = v.q.split(/\s+/).filter(Boolean).slice(0, 10), bits = []; if (!add.length && !q.length) return 'Type some words.';
      for (var i = 0; i < M; i++) bits.push(0); var set = {}, out = [{ step: 'start', note: 'A row of ' + M + ' bits, all 0. Each word is hashed ' + KH + ' ways to ' + KH + ' positions.', bits: bits.slice(), idx: [] }];
      add.forEach(function (w) { var h = hashes(w); h.forEach(function (x) { bits[x] = 1; }); set[w] = 1; out.push({ step: 'add', note: 'Add “' + w + '”: set bits ' + h.join(', ') + ' to 1.', bits: bits.slice(), idx: h }); });
      q.forEach(function (w) { var h = hashes(w), all = h.every(function (x) { return bits[x]; });
        out.push({ step: all ? 'maybe' : 'no', note: all ? (set[w] ? '“' + w + '”: all ' + KH + ' bits are 1, so “probably in the set”. It really is.' : '“' + w + '”: all ' + KH + ' bits are 1 by coincidence (other words set them). A FALSE POSITIVE: the filter says maybe, but it was never added.') : '“' + w + '”: bit ' + h.filter(function (x) { return !bits[x]; })[0] + ' is 0, so it is DEFINITELY not in the set. Bloom filters never give a false negative.', bits: bits.slice(), idx: h }); });
      return out;
    },
    paint: function (stage, f) { stage.innerHTML = '<div class="va" style="--n:' + M + '"><div class="va-row">' + f.bits.map(function (b, i) { return '<span class="va-cell' + (f.idx.indexOf(i) >= 0 ? (b ? ' ok' : ' dup') : '') + '"><b>' + b + '</b><small>' + i + '</small></span>'; }).join('') + '</div></div>'; },
    facts: function () { return K.facts('Bloom filter vs a hash set', [['Hash set', 'Exact answers, but stores every key (memory grows with the data).'], ['Bloom filter', 'A few bits per item, “no” is certain, “yes” can be wrong at a tunable rate. Cannot delete (counting Bloom filters can) or list items.'], ['Used for', 'Skipping disk lookups (LSM databases, caches), safe-browsing checks, “have I seen this URL?”']]); }
  });
})();
