/* Code Ready: Visualizers (#/viz, #/viz/:topic). Index of every topic's visualizer; each opens on its own, the
   same one the lesson's "See it run" shows (without the template-line sync, which lives in the lesson). */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;
  // Visualizers that are not the main one of any topic: id -> [title, lesson link, blurb]
  var MORE = [['sort-steps', 'Sorting algorithms, one by one', '#/topic/sorting', 'Bubble, selection, insertion, merge, quick and heap sort on your own numbers, with trade-offs.'],
    ['search-steps', 'Searching algorithms', '#/topic/binary-search', 'Linear, binary, jump, interpolation and exponential search compared.'],
    ['huffman', 'Huffman coding', '#/theory/data-representation', 'Build the shortest code for a text and see the bits saved.'],
    ['bloom', 'Bloom filter', '#/cs/databases-deep', 'A tiny “have I seen this?” structure and where it gives false positives.'],
    ['cpu-sched', 'CPU scheduling', '#/cs/os', 'FCFS, SJF, SRTF and round robin on a Gantt chart with waiting times.'],
    ['cache-evict', 'Cache and page replacement', '#/cs/os', 'FIFO, LRU, LFU and optimal on the same requests.'],
    ['rate-limit', 'Rate limiting', '#/cs/rest-api', 'Fixed window, sliding log, token bucket and leaky bucket.'],
    ['load-balancer', 'Load balancing', '#/cs/distributed-systems', 'Round robin, least connections, weighted and hash routing.'],
    ['net-flows', 'Network message flows', '#/cs/networking', 'TCP handshake and loss, DNS lookup, TLS handshake and HTTP caching, message by message.'],
    ['sql-joins', 'SQL joins', '#/cs/sql-basics', 'INNER, LEFT, RIGHT, FULL, CROSS and anti-joins row by row.'],
    ['gradient-descent', 'Gradient descent', '#/cs/machine-learning', 'Learning rate, momentum and local minima on a loss curve.'],
    ['two-sum', 'Two sum, three ways', '#/topic/arrays-hashing', 'Brute force, hash map or sort + two pointers on the same input.'],
    ['max-subarray', 'Maximum subarray, three ways', '#/topic/kadane', 'Brute force, Kadane and divide and conquer.'],
    ['substring-search', 'Substring search, three ways', '#/topic/string-algos', 'Naive, KMP and Rabin-Karp sliding along a text.'],
    ['primes', 'Finding primes', '#/topic/math', 'Trial division versus the sieve of Eratosthenes.'],
    ['fib-dp', 'Recursion, memoization, tabulation', '#/topic/dp-1d', 'Fibonacci three ways, counting the calls each needs.'],
    ['components', 'Connected components', '#/topic/union-find', 'DFS, BFS and union-find colouring the same graph.'],
    ['lis-ways', 'LIS: DP vs patience sorting', '#/topic/lis', 'DP table versus patience sorting with binary search.'],
    ['shortest-paths', 'Shortest paths compared', '#/topic/shortest-paths', 'BFS, Dijkstra and Bellman-Ford, including where Dijkstra fails.'],
    ['coin-change', 'Coin change', '#/topic/knapsack', 'Greedy, DP and brute force, including coins where greedy fails.'],
    ['knapsack-ways', 'Knapsack: greedy vs DP', '#/topic/knapsack', 'Greedy by ratio, the DP table and all subsets.'],
    ['top-k', 'Top k elements', '#/topic/heaps', 'Sort, min-heap of size k and quickselect.'],
    ['majority', 'Majority element', '#/topic/arrays-hashing', 'Hash counts, sorting and Boyer-Moore voting.'],
    ['cycle-detect', 'Cycle detection in a linked list', '#/topic/linked-lists', 'A hash set versus Floyd’s tortoise and hare.'],
    ['topo-ways', 'Topological sort: Kahn vs DFS', '#/topic/topo-sort', 'Two ways to order tasks, and how each spots a cycle.'],
    ['hash-tables', 'Hash table collisions', '#/topic/hashing-internals', 'Chaining, linear probing and double hashing.'],
    ['union-find-ways', 'Union-find optimisations', '#/topic/union-find', 'Naive, union by size and path compression.'],
    ['linear-sorts', 'Sorting without comparisons', '#/topic/sorting', 'Counting, radix and bucket sort.'],
    ['power-ways', 'Fast exponentiation', '#/topic/math', 'Loop versus square-and-multiply.'],
    ['gcd-ways', 'Greatest common divisor', '#/topic/math', 'Subtraction, Euclid and binary GCD.'],
    ['next-greater', 'Next greater element', '#/topic/monotonic', 'Nested loops versus a monotonic stack.'],
    ['kmeans', 'k-means clustering', '#/cs/machine-learning', 'Assign points, move centres, repeat; see bad starts and the wrong k.'],
    ['array-ops', 'Arrays: append, insert, delete, find', '#/topic/arrays-hashing', 'Dynamic versus fixed arrays: resizing, shifting and what each operation costs.'],
    ['linked-ops', 'Linked list operations', '#/topic/linked-lists', 'Singly, tail-pointer and doubly linked lists: insert, delete, find, counting pointer hops.'],
    ['bst', 'Binary search tree', '#/topic/trees', 'Insert, search, min, max and the three delete cases.'],
    ['avl', 'AVL rotations vs plain BST', '#/topic/trees', 'Watch left and right rotations keep a tree balanced, and sorted input ruin a plain BST.'],
    ['btree', 'B-tree', '#/cs/databases-deep', 'Insert keys into a B-tree and watch full nodes split.'],
    ['graph-reps', 'Graph representations and traversal', '#/topic/graphs', 'Adjacency list, matrix and edge list side by side, with BFS or DFS.'],
    ['floyd', 'Floyd-Warshall all-pairs shortest paths', '#/topic/shortest-paths', 'The distance matrix improving one middle node at a time.'],
    ['nqueens', 'N-Queens backtracking', '#/topic/backtracking', 'Place, test, undo: backtracking on a chessboard.'],
    ['hanoi', 'Tower of Hanoi', '#/topic/recursion', 'Recursion as moves: 2^n - 1 steps for n disks.'],
    ['partition', 'Partitioning: Lomuto, Hoare, 3-way', '#/topic/sorting', 'The partition step behind quicksort and quickselect, three ways.'],
    ['palindromes', 'Longest palindromic substring', '#/topic/string-algos', 'Expand around centres versus Manacher’s linear algorithm.'],
    ['shunting-yard', 'Expression evaluation with stacks', '#/topic/stacks', 'Infix to postfix with the shunting-yard algorithm, then evaluate it.'],
    ['median-stream', 'Running median with two heaps', '#/topic/heaps', 'Low and high heaps keeping the median at the top.'],
    ['convex-hull', 'Convex hull', '#/topic/math', 'Monotone chain and gift wrapping around a point set.'],
    ['page-table', 'Virtual memory: page table and TLB', '#/cs/os', 'Split an address, hit or miss the TLB, walk the table, or take a page fault.'],
    ['number-repr', 'Number representation', '#/theory/data-representation', 'Floats (IEEE 754) and two’s complement, bit by bit.']];
  var EXTRA = { astar: ['A* search vs Dijkstra', '#/topic/shortest-paths', 'Same shortest path, far fewer cells looked at. Compare A*, Dijkstra and greedy best-first on a grid you edit.'] };
  MORE.forEach(function (m) { EXTRA[m[0]] = [m[1], m[2], m[3]]; });
  var CATS = ['Arrays and strings', 'Searching and sorting', 'Graphs and trees', 'Dynamic programming and recursion', 'Data structures', 'Math, bits and complexity', 'Operating systems and networks', 'Databases, data and ML', 'More'];
  var CAT = {};
  [['Arrays and strings', 'two-pointers sliding-window prefix-sum kadane kmp hashmap monotonic-stack intervals matrix jump-game two-sum max-subarray substring-search majority next-greater array-ops palindromes shunting-yard'],
   ['Searching and sorting', 'binary-search sorting-race sort-steps search-steps linear-sorts partition'],
   ['Graphs and trees', 'grid-search dijkstra astar mst topo-sort tarjan union-find tree-traversal tree-dp components shortest-paths topo-ways cycle-detect bst avl graph-reps floyd convex-hull'],
   ['Dynamic programming and recursion', 'dp-1d dp-grid dp-interval dp-knapsack dp-strings lis lis-ways recursion-tree backtracking-tree bitmask fib-dp coin-change knapsack-ways nqueens hanoi'],
   ['Data structures', 'heap trie segment-tree fenwick lru linked-list stack-queue deque hashing containers bloom hash-tables union-find-ways top-k linked-ops btree median-stream'],
   ['Math, bits and complexity', 'bits sieve primes growth huffman power-ways gcd-ways number-repr'],
   ['Operating systems and networks', 'cpu-sched cache-evict rate-limit load-balancer net-flows page-table'],
   ['Databases, data and ML', 'sql-joins gradient-descent kmeans']].forEach(function (g) { g[1].split(' ').forEach(function (id) { CAT[id] = g[0]; }); });
  function vizOf(t) { var l = OR.plan.topic(t.id); return l && l.viz && OR.viz[l.viz] ? l.viz : null; }

  OR.views.viz = {
    title: function (ctx) { var m = ctx.params.id && OR.topicMeta(ctx.params.id); return m ? m.title + ' visualizer' : 'Visualizers'; },
    render: function (main, ctx) {
      var id = ctx.params.id, m = id && OR.topicMeta(id);
      if (id && EXTRA[id] && OR.viz[id]) {
        main.innerHTML = '<div class="page"><div class="page-head"><div><h1 class="page-title display">' + esc(EXTRA[id][0]) + '</h1><p class="page-lede"><a href="#/viz">All visualizers</a> · <a href="' + EXTRA[id][1] + '">Read the lesson</a> · <a href="#/algorithms">Algorithm catalog</a></p></div></div><div class="tp-viz" id="viz-host"></div></div>';
        var ev = OR.viz[id].mount(OR.$('#viz-host', main), { mark: function () {} });
        return function () { if (ev && ev.destroy) ev.destroy(); };
      }
      if (m && vizOf(m)) {
        main.innerHTML = '<div class="page"><div class="page-head"><div><h1 class="page-title display">' + esc(m.title) + '</h1><p class="page-lede"><a href="#/viz">All visualizers</a> · <a href="#/topic/' + id + '">Read the lesson</a></p></div></div><div class="tp-viz" id="viz-host"></div></div>';
        var v; try { v = OR.viz[vizOf(m)].mount(OR.$('#viz-host', main), { topic: id, mark: function () {} }); }
        catch (e) { console.error(e); OR.$('#viz-host', main).innerHTML = '<p class="muted">The visualizer hit an error: ' + esc(e.message) + '</p>'; }
        return function () { if (v && v.destroy) v.destroy(); };
      }
      var entries = [];
      Object.keys(EXTRA).filter(function (k) { return OR.viz[k]; }).forEach(function (k) { entries.push({ id: k, href: '#/viz/' + k, title: EXTRA[k][0], blurb: EXTRA[k][2], cat: CAT[k] || 'More', multi: !!(OR.vizKit && OR.vizKit.defs[k]) }); });
      OR.curriculum.filter(vizOf).forEach(function (t) { var vid = vizOf(t); entries.push({ id: vid, href: '#/viz/' + t.id, title: t.title, blurb: OR.plan.phase(t.phase).name, cat: CAT[vid] || 'More' }); });
      var cats = CATS.filter(function (c) { return entries.some(function (e) { return e.cat === c; }); }), cat = 'all', q = '';
      main.innerHTML = '<div class="page"><div class="page-head"><div><h1 class="page-title display">Visualizers</h1><p class="page-lede">' + entries.length + ' visualizers, grouped by area. Pick an algorithm or edit the input, scrub the timeline, then read the lesson. Ones marked <span class="chip">switch algorithm</span> let you run the same problem several different ways.</p></div></div>' +
        '<div class="learn-index-tools"><label class="al-search"><span class="sr-only">Search visualizers</span>' + OR.icon('search', 'icon-sm') + '<input class="input" type="search" data-viz-q placeholder="Search visualizers"></label></div>' +
        '<div class="al-cats" role="group" aria-label="Area">' + ['all'].concat(cats).map(function (c) { return '<button class="chip" type="button" data-cat="' + esc(c) + '" aria-pressed="' + (c === 'all') + '">' + (c === 'all' ? 'All' : esc(c)) + '</button>'; }).join('') + '</div><div data-viz-list></div></div>';
      function paintIdx() {
        var w = q.toLowerCase().split(/\s+/).filter(Boolean), html = '', n = 0;
        cats.forEach(function (c) {
          if (cat !== 'all' && cat !== c) return;
          var rows = entries.filter(function (e) { return e.cat === c && w.every(function (x) { return (e.title + ' ' + e.blurb + ' ' + c).toLowerCase().indexOf(x) >= 0; }); }); if (!rows.length) return; n += rows.length;
          html += '<h2 class="section-title">' + esc(c) + ' <span class="faint">' + rows.length + '</span></h2><ul class="viz-grid">' + rows.map(function (e) { return '<li><a href="' + e.href + '"><strong>' + esc(e.title) + '</strong>' + (e.multi ? '<span class="chip">switch algorithm</span>' : '') + '<span class="faint">' + esc(e.blurb) + '</span></a></li>'; }).join('') + '</ul>';
        });
        OR.$('[data-viz-list]', main).innerHTML = html || '<p class="muted">No visualizers match.</p>';
      }
      main.addEventListener('input', function (e) { if (e.target.matches('[data-viz-q]')) { q = e.target.value; paintIdx(); } });
      main.addEventListener('click', function (e) { var b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; OR.$$('[data-cat]', main).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); paintIdx(); });
      paintIdx();
    }
  };
})();
