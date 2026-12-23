/* Code Ready: Algorithm catalog (#/algorithms, #/algorithms/<id>).
   Every algorithm and data-structure entry in the answer bank (data/qa), grouped by category, with search. Opening a card shows the
   tested implementation in the language you picked (Python first), why it works, its cost, links into the lessons, a visualizer when
   one exists, and a button that asks the tutor. Cards build their body when opened, so a thousand entries stay fast. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;

  // Entries written for the catalog carry `cat`; the older answer-bank files get a category from their id prefix and title.
  function catOf(e) {
    if (e.cat) return e.cat;
    var t = (e.title + ' ' + (e.tags || '')).toLowerCase(), p = e.id.split('-')[0];
    if (p === 'gr') {
      if (/dijkstra|bellman|floyd|shortest|0-1|a\*|cheapest|network delay|minimum effort/.test(t)) return 'Graphs: shortest paths';
      if (/kruskal|prim|spanning|union|scc|strongly|kosaraju|tarjan|bridge|articulation|bipartite|cycle|topolog|euler|course schedule/.test(t)) return 'Graphs: spanning trees and connectivity';
      if (/tree|lca|bst|traversal|diameter|serialize|level|zigzag|subtree|path sum|flatten|morris|depth|ancestor/.test(t)) return 'Graphs: trees';
      if (/bfs|dfs|flood|island|word ladder|connected|clone|all paths|implicit|search/.test(t)) return 'Graphs: search';
      return 'Graphs: other';
    }
    if (p === 'al') {
      var ti = e.title.toLowerCase();
      if (/heap/.test(ti)) return 'Heaps';
      if (/interval|meeting|arrows|overlap/.test(ti)) return 'Intervals';
      if (/binary search|lower bound|upper bound|bisect|search insert|rotated|peak element|koko|ship capacity|square root|2-d matrix|first bad|first and last|off-by-one|linear search|jump search|interpolation search|exponential search/.test(ti)) return 'Binary search';
      if (/sort|quickselect|merge two sorted|partition|dutch/.test(ti)) return 'Sorting';
      if (/window|prefix sum|difference array|subarray|kadane|substring|anagrams of a pattern/.test(ti)) return 'Windows, prefix sums and Kadane';
      if (/two sum|3sum|two pointers|remove duplicates|move zeroes|container|palindrome|anagram|duplicate|majority|missing number|top k/.test(ti)) return 'Two pointers and hashing';
      return 'Array and matrix tricks';
    }
    if (p === 'dp') {
      if (/trie/.test(t) && !/dynamic/.test(t)) return 'Tries';
      if (/dynamic programming|coin change|subset sum|partition equal|decode ways|matrix chain|travelling salesman|tsp\b|reconstruct the actual|knapsack|bitmask dp/.test(t)) return 'Dynamic programming';
      if (/kmp|z-function|rolling hash|rabin|manacher|boyer|suffix|palindrom.*substring/.test(t)) return 'Strings: matching';
      if (/backtrack|permutation|subset|combination|queens|sudoku|greedy|jump|gas station|task schedul|huffman|word search|parenthes|letter/.test(t)) return 'Backtracking and greedy';
      if (/gcd|sieve|prime|modul|power|exponent|ncr|factorial|bit|xor|reverse integer|base conversion|fibonacci matrix/.test(t)) return 'Number theory';
      return 'Dynamic programming';
    }
    if (p === 'ds') {
      var td = e.title.toLowerCase();
      if (/trie|autocomplete|word search ii/.test(td)) return 'Tries';
      if (/graph as|adjacency|build weighted|edge list/.test(td)) return 'Graph representations';
      if (/heap|priority queue|running median|top k/.test(td)) return 'Heaps';
      if (/hash|collision|load factor/.test(td)) return 'Hash tables';
      if (/stack|queue|deque|circular buffer|monotonic|postfix|parenthes|next greater/.test(td)) return 'Stacks and queues';
      if (/linked list|dynamic array|python list|sorted list|bisect/.test(td)) return 'Arrays and linked lists';
      if (/tree|bst|avl|traversal|ancestor|serialize|invert|path sum|height|diameter|floor and ceiling|successor|inorder|preorder|postorder|level order/.test(td)) return 'Binary trees and BSTs';
      return 'Data structures: core';
    }
    return '';
  }
  var CATALOG_PREFIX = { gr: 1, al: 1, dp: 1, ds: 1 };
  /* The catalog is laid out as a learning path: numbered stages that build on each other, and inside each topic the smaller
     implementations come before the bigger ones (Starter, Core, Deep). Stage order is the order to study in. */
  var STAGES = [
    { t: 'Foundations: everyday data structures', d: 'Arrays, linked lists, stacks, queues and hash tables. Everything else is built from these.', cats: ['Arrays and linked lists', 'Stacks and queues', 'Hash tables', 'Heaps', 'Binary trees and BSTs', 'Tries', 'Graph representations', 'Data structures: core'] },
    { t: 'Searching, sorting and array techniques', d: 'Binary search, the sorts, two pointers, sliding windows and prefix sums.', cats: ['Binary search', 'Sorting', 'Two pointers and hashing', 'Windows, prefix sums and Kadane', 'Intervals', 'Array and matrix tricks', 'Searching and sorting', 'Array and string techniques'] },
    { t: 'Recursion, backtracking and greedy', d: 'Try choices and undo them, or commit to the best local choice. Needs stage 2.', cats: ['Backtracking and greedy'] },
    { t: 'Dynamic programming', d: 'Remember sub-answers so you never solve the same problem twice. Needs stage 3.', cats: ['Dynamic programming'] },
    { t: 'Graph search and trees', d: 'BFS, DFS, heuristic search and tree algorithms. Needs stages 1 and 3.', cats: ['Graphs: search', 'Graphs: trees'] },
    { t: 'Shortest paths, spanning trees and connectivity', d: 'Dijkstra, Bellman-Ford, Kruskal, union-find and friends. Needs stage 5.', cats: ['Graphs: shortest paths', 'Graphs: spanning trees and connectivity'] },
    { t: 'Strings', d: 'Pattern matching, string data structures, alignment and compression.', cats: ['Strings: matching', 'Strings: structures', 'Strings: sequence alignment and compression'] },
    { t: 'Math: number theory, counting and numerics', d: 'Primes, modular arithmetic, combinatorics and numerical methods.', cats: ['Number theory', 'Combinatorics and randomness', 'Numerical methods'] },
    { t: 'Advanced data structures', d: 'Balanced trees, range-query structures and offline techniques. Needs stages 1 and 5.', cats: ['Data structures: advanced'] },
    { t: 'Advanced graphs: flow, matching and more', d: 'Max flow, matching, SCC-based tricks and hard graph problems. Needs stage 6.', cats: ['Graphs: flow and matching', 'Graphs: other'] },
    { t: 'Geometry', d: 'Orientation tests, convex hulls, sweep lines and closest pairs.', cats: ['Geometry'] },
    { t: 'Search, optimisation and machine learning', d: 'Game trees, local search, gradient methods and learning basics.', cats: ['Game and AI search', 'Optimization and heuristics', 'Machine learning basics', 'Puzzles and simulations', 'Searching and sorting: advanced'] }
  ];
  var STAGE_OF = {}; STAGES.forEach(function (st, i) { st.n = i + 1; st.cats.forEach(function (c) { STAGE_OF[c] = st; }); });
  var MORE_STAGE = { n: STAGES.length + 1, t: 'More', d: 'Everything else.', cats: [] };
  function level(e) { var n = ((e.code && (e.code.py || e.code.js)) || '').split('\n').length; return n <= 14 ? 0 : n <= 34 ? 1 : 2; }
  var LEVELS = ['Starter', 'Core', 'Deep'];
  function learned() { var d = OR.store.get().drafts.algoLearned; return d && typeof d === 'object' ? d : {}; }
  function entries() {
    var out = (OR.qa || []).filter(function (e) { return e.cat || (CATALOG_PREFIX[e.id.split('-')[0]] && e.code && e.code.py); });
    out.forEach(function (e, i) { e._cat = catOf(e); e._i = i; e._lv = level(e); e._stage = STAGE_OF[e._cat] || MORE_STAGE; });
    return out;
  }
  // Study order inside a category: Starter before Core before Deep, the author's order within a level.
  function byLevel(a, b) { return a._lv - b._lv || a._i - b._i; }
  OR.algCatalog = { entries: entries, stages: STAGES };
  // A visualizer that shows the algorithm in motion, when the app has one.
  var VIZ = [[/^a\*|a-star|a star/i, 'astar'], [/dijkstra/i, 'dijkstra'], [/\bbfs\b|breadth|\bdfs\b|depth-first|flood fill|number of islands/i, 'grid-search'], [/topological/i, 'topo-sort'],
    [/union-find|disjoint set/i, 'union-find'], [/\bkmp\b/i, 'kmp'], [/\btrie\b/i, 'trie'], [/segment tree/i, 'segment-tree'], [/fenwick|binary indexed/i, 'fenwick'], [/sieve/i, 'sieve'],
    [/kruskal|prim|minimum spanning/i, 'mst'], [/tarjan|strongly connected|kosaraju/i, 'tarjan'], [/longest increasing/i, 'lis'], [/knapsack/i, 'dp-knapsack'], [/edit distance|longest common subsequence/i, 'dp-strings'],
    [/sliding window/i, 'sliding-window'], [/binary search\b/i, 'binary-search'], [/\bheap\b/i, 'heap'], [/lru cache/i, 'lru'], [/monotonic/i, 'monotonic-stack'], [/prefix sum/i, 'prefix-sum'], [/kadane|maximum subarray/i, 'kadane'],
    [/n-queens|queens/i, 'nqueens'], [/tower of hanoi|hanoi/i, 'hanoi'], [/floyd-warshall|all-pairs/i, 'floyd'], [/convex hull/i, 'convex-hull'], [/avl|rotation/i, 'avl'], [/b-tree|b\+ tree/i, 'btree'],
    [/binary search tree|bst/i, 'bst'], [/adjacency|graph as/i, 'graph-reps'], [/linked list/i, 'linked-ops'], [/dynamic array/i, 'array-ops'], [/running median|median with two heaps/i, 'median-stream'],
    [/manacher|longest palindromic/i, 'palindromes'], [/postfix|calculator|shunting/i, 'shunting-yard'], [/partition schemes|dutch|3-way/i, 'partition'], [/page table|virtual memory/i, 'page-table'],
    [/merge intervals|interval/i, 'intervals'], [/merge sort|quick sort|quicksort|sorting algorithms/i, 'sorting-race'], [/kruskal/i, 'mst']];
  function vizFor(e) { if (e.viz && OR.viz[e.viz]) return e.viz; for (var i = 0; i < VIZ.length; i++) if (VIZ[i][0].test(e.title) && OR.viz[VIZ[i][1]]) return VIZ[i][1]; return null; }

  var cleanups = [];
  function bodyHTML(e) {
    var see = OR.qaEngine.links(e), v = vizFor(e);
    return '<div class="prose">' + OR.md(e.a) + '</div>' +
      (e.code ? OR.codeBlock(e.code, { title: e.title }) : '') +
      (e.more ? '<div class="prose al-more">' + OR.md(e.more) + '</div>' : '') +
      (e.cx ? '<p class="al-cx"><strong>Cost:</strong> ' + OR.inline(e.cx) + '</p>' : '') +
      (v ? '<div class="al-viz"><h4 class="sub-title">See it run</h4><div class="al-viz-host" data-viz="' + esc(v) + '"></div></div>' : '') +
      '<div class="btn-row al-actions"><button class="btn btn-sm btn-primary" type="button" data-al="done" data-id="' + esc(e.id) + '" aria-pressed="false"></button><button class="btn btn-sm" type="button" data-al="ask" data-id="' + esc(e.id) + '">' + OR.icon('ai', 'icon-sm') + 'Ask the tutor about this</button>' +
      '<a class="btn btn-sm btn-ghost" href="#/algorithms/' + esc(e.id) + '">Link to this</a></div>' +
      (see.length ? '<p class="al-see">' + see.map(function (s) { return '<a class="chip" href="' + esc(s.href) + '">' + esc(s.title) + '</a>'; }).join(' ') + '</p>' : '');
  }
  function cardHTML(e, open, done) {
    return '<details class="al-card' + (done ? ' is-done' : '') + '" id="al-' + esc(e.id) + '" data-id="' + esc(e.id) + '"' + (open ? ' open' : '') + '><summary><span class="al-tick" aria-hidden="true">' + (done ? '✓' : '') + '</span><span class="al-title">' + esc(e.title) + '</span><span class="al-lv al-lv' + e._lv + '">' + LEVELS[e._lv] + '</span>' +
      (e.cx ? '<span class="al-cxs faint">' + esc(String(e.cx).replace(/\*\*/g, '').slice(0, 70)) + '</span>' : '') + '</summary><div class="al-body"></div></details>';
  }

  OR.views.algorithms = {
    title: function () { return 'Algorithm catalog'; },
    render: function (main, ctx) {
      var all = entries(), byId = {}; all.forEach(function (e) { byId[e.id] = e; });
      var state = { q: ctx.query.q || '', stage: ctx.query.stage || '', open: ctx.params.id || '', hideDone: false };
      var stagesUsed = STAGES.concat(all.some(function (e) { return e._stage === MORE_STAGE; }) ? [MORE_STAGE] : []).filter(function (st) { return all.some(function (e) { return e._stage === st; }); });
      main.innerHTML = '<div class="page al"><div class="page-head"><div><h1 class="page-title display">Algorithm catalog</h1>' +
        '<p class="page-lede">' + all.length + ' algorithms and data structures in a study order: ' + stagesUsed.length + ' stages that build on each other, and inside each topic the shorter implementations come first. Tick what you have learned and come back to continue.</p></div></div>' +
        '<div class="al-progress" id="al-progress"></div>' +
        '<div class="al-controls"><label class="al-search"><span class="sr-only">Search algorithms</span>' + OR.icon('search', 'icon-sm') + '<input class="input" type="search" id="al-q" placeholder="Search: a*, dijkstra, convex hull, max flow…" value="' + esc(state.q) + '"></label>' +
        '<div class="al-cats" role="group" aria-label="Stage"></div><label class="al-hide"><input type="checkbox" id="al-hide"> Hide what I have learned</label></div><p class="muted" id="al-count" aria-live="polite"></p><div id="al-list"></div></div>';
      var list = OR.$('#al-list', main), catsEl = OR.$('.al-cats', main), qEl = OR.$('#al-q', main), countEl = OR.$('#al-count', main), progEl = OR.$('#al-progress', main);

      function matches(e) {
        if (state.stage && String(e._stage.n) !== state.stage) return false;
        if (state.hideDone && learned()[e.id]) return false;
        if (!state.q) return true;
        var q = state.q.toLowerCase().split(/\s+/).filter(Boolean), hay = (e.title + ' ' + (e.tags || '') + ' ' + (e.q || []).join(' ')).toLowerCase();
        return q.every(function (w) { return hay.indexOf(w) >= 0; });
      }
      function ordered() { var out = []; stagesUsed.forEach(function (st) { st.cats.concat(all.filter(function (e) { return e._stage === st && st.cats.indexOf(e._cat) < 0; }).map(function (e) { return e._cat; }).filter(function (c, i, a) { return a.indexOf(c) === i; })).forEach(function (c) { out = out.concat(all.filter(function (e) { return e._stage === st && e._cat === c; }).sort(byLevel)); }); }); return out; }
      function nextUp() { var L = learned(), o = ordered(); for (var i = 0; i < o.length; i++) if (!L[o[i].id]) return o[i]; return null; }
      function paintProg() {
        var L = learned(), n = all.filter(function (e) { return L[e.id]; }).length, nx = nextUp();
        progEl.innerHTML = '<div class="al-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + all.length + '" aria-valuenow="' + n + '" aria-label="Algorithms learned"><span style="width:' + (all.length ? Math.round(n / all.length * 100) : 0) + '%"></span></div>' +
          '<p class="muted">' + n + ' of ' + all.length + ' learned.' + (nx ? ' <a href="#/algorithms/' + esc(nx.id) + '" data-next>Continue with “' + esc(nx.title) + '”</a> <span class="faint">(stage ' + nx._stage.n + ')</span>' : ' You have been through all of them.') + '</p>';
      }
      function paintCats() {
        catsEl.innerHTML = ['<button class="chip" type="button" data-stage="" aria-pressed="' + (!state.stage) + '">All stages</button>'].concat(stagesUsed.map(function (st) {
          return '<button class="chip" type="button" data-stage="' + st.n + '" aria-pressed="' + (state.stage === String(st.n)) + '">' + st.n + '. ' + esc(st.t.split(':')[0]) + '</button>';
        })).join('');
      }
      function paint() {
        var shown = all.filter(matches), L = learned(), html = '';
        countEl.textContent = shown.length + (shown.length === 1 ? ' result' : ' results');
        stagesUsed.forEach(function (st) {
          var inStage = shown.filter(function (e) { return e._stage === st; }); if (!inStage.length) return;
          var total = all.filter(function (e) { return e._stage === st; }), done = total.filter(function (e) { return L[e.id]; }).length, cats = {};
          inStage.forEach(function (e) { (cats[e._cat] = cats[e._cat] || []).push(e); });
          var order = st.cats.filter(function (c) { return cats[c]; }).concat(Object.keys(cats).filter(function (c) { return st.cats.indexOf(c) < 0; }));
          html += '<section class="al-group al-stage"><h2 class="section-title"><span class="al-n">Stage ' + st.n + '</span> ' + esc(st.t) + ' <span class="faint al-st-prog">' + done + ' of ' + total.length + ' learned</span></h2><p class="muted al-st-d">' + esc(st.d) + '</p>' +
            order.map(function (c) { return (order.length > 1 ? '<h3 class="sub-title al-cat">' + esc(c) + '</h3>' : '') + cats[c].sort(byLevel).map(function (e) { return cardHTML(e, e.id === state.open, L[e.id]); }).join(''); }).join('') + '</section>';
        });
        list.innerHTML = html || '<p class="empty">Nothing matches. Try another word, or ask the tutor.</p>';
        OR.$$('.al-card[open]', list).forEach(fill);
        paintProg();
      }
      function syncDone(card, on) { card.classList.toggle('is-done', on); OR.$('.al-tick', card).textContent = on ? '✓' : ''; var b = OR.$('[data-al="done"]', card); if (b) { b.setAttribute('aria-pressed', on); b.textContent = on ? 'Learned ✓ (tap to undo)' : 'Mark as learned'; } }
      function fill(card) {
        var body = OR.$('.al-body', card), e = byId[card.dataset.id]; if (!e) return;
        if (!body.firstChild) {
          body.innerHTML = bodyHTML(e);
          var host = OR.$('.al-viz-host', body);
          if (host) { try { var v = OR.viz[host.dataset.viz].mount(host, { topic: '', mark: function () {} }); if (v && v.destroy) cleanups.push(v.destroy); } catch (err) { console.error(err); host.innerHTML = '<p class="muted">The visualizer hit an error.</p>'; } }
        }
        syncDone(card, !!learned()[e.id]);
      }
      list.addEventListener('toggle', function (ev) { if (ev.target.classList.contains('al-card') && ev.target.open) fill(ev.target); }, true);
      list.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-al]'); if (!b) return; var e = byId[b.dataset.id]; if (!e) return;
        if (b.dataset.al === 'ask') { OR.assistant.ask(e.q[0]); return; }
        var on = !learned()[e.id]; OR.store.update(function (st) { var d = st.drafts.algoLearned = st.drafts.algoLearned || {}; if (on) d[e.id] = 1; else delete d[e.id]; });
        syncDone(b.closest('.al-card'), on); paintProg();
      });
      progEl.addEventListener('click', function (ev) { var a = ev.target.closest('[data-next]'); if (!a) return; ev.preventDefault(); var nx = nextUp(); if (!nx) return; state.q = ''; qEl.value = ''; state.stage = ''; state.hideDone = false; OR.$('#al-hide', main).checked = false; state.open = nx.id; paintCats(); paint(); var el = OR.$('#al-' + nx.id, list); if (el) { el.open = true; fill(el); el.scrollIntoView({ block: 'start', behavior: 'smooth' }); } });
      catsEl.addEventListener('click', function (ev) { var b = ev.target.closest('[data-stage]'); if (!b) return; state.stage = b.dataset.stage; paintCats(); paint(); });
      OR.$('#al-hide', main).addEventListener('change', function (ev) { state.hideDone = ev.target.checked; paint(); });
      qEl.addEventListener('input', OR.debounce(function () { state.q = qEl.value.trim(); paint(); }, 120));
      paintCats(); paint();
      if (state.open) { var el = OR.$('#al-' + state.open, list); if (el) { el.open = true; fill(el); setTimeout(function () { el.scrollIntoView({ block: 'start' }); }, 30); } }
      return function () { cleanups.splice(0).forEach(function (f) { try { f(); } catch (e2) { /* already gone */ } }); };
    }
  };

  OR.addSearch(function () {
    return entries().slice(0, 1500).map(function (e) { return { group: 'Algorithms', title: e.title, sub: (e._stage ? 'Stage ' + e._stage.n + ' · ' : '') + e._cat, icon: 'code', href: '#/algorithms/' + e.id, keywords: (e.tags || '') + ' ' + (e.q || []).slice(0, 3).join(' ') }; });
  });
})();
