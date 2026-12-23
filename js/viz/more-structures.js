/* Code Ready: data-structure visualizers with option pickers: dynamic array, linked lists, BST, AVL, B-tree, graph representations.
   Built on OR.vizKit (see kit.js). Trees are drawn as SVG from a snapshot, so stepping back just repaints an earlier frame. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc, K = OR.vizKit, F = K.facts;
  function opt(m) { return Object.keys(m).map(function (k) { return [k, m[k][0]]; }); }
  function read(pairs) { return '<dl class="va-read">' + pairs.map(function (p) { return '<div><dt>' + p[0] + '</dt><dd>' + p[1] + '</dd></div>'; }).join('') + '</dl>'; }
  function facts(m) { return function (v) { var s = m[v.algo]; return F(s[0] + ': trade-offs', [['Cost', s[1]], ['Pick it when', s[2]]]); }; }
  function ops(t) { return String(t).split(/[,;]+/).map(function (x) { return x.trim().split(/\s+/).filter(Boolean); }).filter(function (x) { return x.length; }); }
  function clone(n) { return n ? { v: n.v, h: n.h, l: clone(n.l), r: clone(n.r) } : null; }
  function ht(n) { return n ? n.h : 0; }
  function upd(n) { n.h = 1 + Math.max(ht(n.l), ht(n.r)); }

  /* ---- shared tree drawing (BST / AVL) ---- */
  function svgTree(root, o) {
    o = o || {};
    if (!root) return '<p class="muted">The tree is empty.</p>';
    var pos = [], i = 0, depth = 0;
    (function walk(n, d) { if (!n) return; walk(n.l, d + 1); n.__x = i++; n.__d = d; depth = Math.max(depth, d); pos.push(n); walk(n.r, d + 1); })(root, 0);
    var W = Math.max(i, 2) * 44, H = (depth + 1) * 58 + 10, e = '', nd = '';
    pos.forEach(function (n) {
      var x = n.__x * 44 + 22, y = n.__d * 58 + 26;
      [n.l, n.r].forEach(function (c) { if (c) e += '<line class="st-e" x1="' + x + '" y1="' + y + '" x2="' + (c.__x * 44 + 22) + '" y2="' + (c.__d * 58 + 26) + '"/>'; });
    });
    pos.forEach(function (n) {
      var x = n.__x * 44 + 22, y = n.__d * 58 + 26, cl = (o.hi || []).indexOf(n.v) >= 0 ? ' cur' : (o.ok || []).indexOf(n.v) >= 0 ? ' ok' : (o.bad || []).indexOf(n.v) >= 0 ? ' bad' : '';
      nd += '<g class="st-n' + cl + '"><circle cx="' + x + '" cy="' + y + '" r="17"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle">' + esc(n.v) + '</text>' +
        (o.bf ? '<text class="st-bf" x="' + (x + 17) + '" y="' + (y - 14) + '" text-anchor="middle">' + (ht(n.l) - ht(n.r)) + '</text>' : '') + '</g>';
    });
    return '<svg class="st-svg" viewBox="0 0 ' + W + ' ' + H + '" style="max-width:' + Math.max(W, 120) + 'px" role="img" aria-label="Binary tree">' + e + nd + '</svg>';
  }

  // ---- Dynamic array ----
  var AR = { grow: ['Dynamic array (doubles when full)', 'push O(1) amortised, insert/delete O(n), get O(1)', 'Fast random access and cheap appends. Inserting near the front shifts everything after it.'],
    fixed: ['Fixed-size array', 'push fails when full; insert/delete O(n)', 'Simple and predictable memory. You must know the size in advance.'] };
  K('array-ops', {
    label: 'Array operations: append, insert, delete, find',
    inputs: [{ k: 'algo', label: 'Array kind', type: 'select', value: 'grow', options: opt(AR) }, { k: 'ops', label: 'Operations', type: 'text', value: 'push 4, push 7, push 1, push 9, push 5, insert 1 6, del 0, get 2, find 9' }, { k: 'cap', label: 'Starting capacity', type: 'select', value: '4', options: [['2', '2'], ['4', '4'], ['6', '6']] }],
    hint: 'Words: push x, insert i x, del i, get i, find x. Up to 14 items.',
    presets: [['Shifting cost', { ops: 'push 1, push 2, push 3, push 4, insert 0 9, del 0' }], ['Resizing', { algo: 'grow', ops: 'push 1, push 2, push 3, push 4, push 5, push 6, push 7, push 8, push 9', cap: '2' }]],
    steps: { op: { label: 'Operation', tone: 'accent' }, move: { label: 'Shift / copy', tone: 'warn' }, done: { label: 'Result', tone: 'ok' } },
    frames: function (v) {
      var list = ops(v.ops).slice(0, 16); if (!list.length) return 'Write some operations, such as push 4, insert 1 9, del 0.';
      var a = [], cap = +v.cap, grow = v.algo === 'grow', out = [], moves = 0, i;
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, a: a.slice(), cap: cap, hi: [], ok: [], moves: moves }, o)); }
      snap('op', AR[v.algo][0] + ' with room for ' + cap + ' items.');
      for (var q = 0; q < list.length; q++) {
        var c = list[q], name = c[0], x = c[1], y = c[2]; if (['push', 'insert', 'del', 'get', 'find'].indexOf(name) < 0) return 'Unknown operation “' + name + '”. Use push, insert, del, get or find.';
        if (name === 'push') {
          if (a.length === cap) { if (!grow) { snap('done', 'push ' + x + ': the array is full (' + cap + '), so it is rejected. A fixed array cannot grow.'); continue; }
            snap('move', 'Full! Allocate a new array of ' + cap * 2 + ' slots and copy all ' + a.length + ' items across (cost ' + a.length + ').', { hi: a.map(function (_, k) { return k; }) }); moves += a.length; cap *= 2; }
          a.push(x); snap('done', 'push ' + x + ': write it in the next free slot. O(1).', { ok: [a.length - 1] });
        } else if (name === 'insert') {
          var p = +x; if (!(p >= 0 && p <= a.length) || y === undefined) return 'insert needs a position from 0 to ' + a.length + ' and a value.';
          if (a.length === cap) { if (!grow) { snap('done', 'insert ' + p + ' ' + y + ': the array is full, so it is rejected.'); continue; } snap('move', 'Full: grow to ' + cap * 2 + ' slots and copy ' + a.length + ' items.', { hi: a.map(function (_, k) { return k; }) }); moves += a.length; cap *= 2; }
          var shifted = []; for (i = a.length; i > p; i--) shifted.push(i);
          a.splice(p, 0, y); moves += shifted.length;
          snap('move', 'insert ' + y + ' at ' + p + ': shift the ' + shifted.length + ' items after it one slot right (cost ' + shifted.length + ').', { hi: shifted });
          snap('done', 'Put ' + y + ' into slot ' + p + '.', { ok: [p] });
        } else if (name === 'del') {
          var d = +x; if (!(d >= 0 && d < a.length)) return 'del needs a position from 0 to ' + (a.length - 1) + '.';
          var sh = []; for (i = d + 1; i < a.length; i++) sh.push(i - 1);
          var gone = a[d]; a.splice(d, 1); moves += sh.length;
          snap('move', 'del ' + d + ' (' + gone + '): shift the ' + sh.length + ' items after it one slot left (cost ' + sh.length + ').', { hi: sh });
        } else if (name === 'get') {
          var g = +x; snap('done', g >= 0 && g < a.length ? 'get ' + g + ' = ' + a[g] + '. Jump straight to the address: O(1).' : 'get ' + g + ': out of range.', { ok: g >= 0 && g < a.length ? [g] : [] });
        } else {
          var f = -1; for (i = 0; i < a.length; i++) { if (a[i] === x) { f = i; break; } }
          var upto = f < 0 ? a.length : f + 1; moves += upto;
          snap('done', f < 0 ? 'find ' + x + ': checked all ' + a.length + ' items, not found. O(n).' : 'find ' + x + ': found at index ' + f + ' after ' + upto + ' checks. O(n).', { ok: f < 0 ? [] : [f], hi: a.slice(0, upto).map(function (_, k) { return k; }) });
        }
      }
      return out;
    },
    paint: function (stage, f) {
      var cells = [], k; for (k = 0; k < f.cap; k++) cells.push(k < f.a.length ? '<span class="va-cell' + (f.ok.indexOf(k) >= 0 ? ' ok' : f.hi.indexOf(k) >= 0 ? ' dup' : '') + '"><b>' + esc(f.a[k]) + '</b><small>' + k + '</small></span>' : '<span class="va-cell gone"><b>&nbsp;</b><small>' + k + '</small></span>');
      stage.innerHTML = '<div class="va-row mv-chips">' + cells.join('') + '</div>' + read([['length', '<b class="num">' + f.a.length + '</b>'], ['capacity', '<b class="num">' + f.cap + '</b>'], ['items moved or checked so far', '<b class="num">' + f.moves + '</b>']]);
    },
    facts: facts(AR)
  });

  // ---- Linked list operations ----
  var LL = { single: ['Singly linked list', 'head insert O(1), tail insert O(n), delete/find O(n)', 'Cheap inserts at the front and no wasted space. You can only walk forward.'],
    tail: ['Singly linked list with a tail pointer', 'head and tail insert O(1), delete/find O(n)', 'You append often (queues). Deleting the tail is still O(n) because you need its predecessor.'],
    double: ['Doubly linked list', 'both ends O(1), delete a known node O(1), find O(n)', 'You need to walk both ways or remove a node you already hold (LRU caches).'] };
  K('linked-ops', {
    label: 'Linked list: insert, delete, find, and the pointer hops each costs',
    inputs: [{ k: 'algo', label: 'List kind', type: 'select', value: 'single', options: opt(LL) }, { k: 'ops', label: 'Operations', type: 'text', value: 'addHead 3, addTail 5, addTail 8, insert 1 4, find 8, del 0' }],
    hint: 'Words: addHead x, addTail x, insert i x, del i, find x.',
    steps: { hop: { label: 'Follow a pointer', tone: 'accent' }, edit: { label: 'Relink', tone: 'warn' }, done: { label: 'Result', tone: 'ok' } },
    frames: function (v) {
      var list = ops(v.ops).slice(0, 12); if (!list.length) return 'Write some operations, such as addHead 3, addTail 5, del 0.';
      var a = [], hops = 0, out = [], dbl = v.algo === 'double', tail = v.algo !== 'single';
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, a: a.slice(), cur: -1, hops: hops, dbl: dbl, tail: tail, ok: -1 }, o)); }
      snap('done', LL[v.algo][0] + ', empty to start.');
      function walk(to, why) { for (var i = 0; i <= to; i++) { if (i > 0) hops++; snap('hop', (i === 0 ? 'Start at the head. ' : 'Follow next to node ' + i + '. ') + why, { cur: i }); } }
      for (var q = 0; q < list.length && a.length <= 10; q++) {
        var c = list[q], n = c[0], x = c[1], y = c[2];
        if (n === 'addHead') { a.unshift(x); snap('edit', 'addHead ' + x + ': new node points at the old head, head moves to it. 0 hops.', { cur: 0, ok: 0 }); }
        else if (n === 'addTail') { if (tail) { a.push(x); snap('edit', 'addTail ' + x + ': the tail pointer jumps straight to the end. 0 hops.', { cur: a.length - 1, ok: a.length - 1 }); }
          else { if (a.length) walk(a.length - 1, 'Looking for the last node.'); a.push(x); snap('edit', 'addTail ' + x + ': link the last node to the new one.', { cur: a.length - 1, ok: a.length - 1 }); } }
        else if (n === 'insert') { var p = +x; if (!(p >= 0 && p <= a.length) || y === undefined) return 'insert needs a position from 0 to ' + a.length + ' and a value.';
          if (p > 0) walk(p - 1, 'Stop at the node before position ' + p + '.'); a.splice(p, 0, y); snap('edit', 'insert ' + y + ' at ' + p + ': point the new node at its neighbour, then the previous node at it.', { cur: p, ok: p }); }
        else if (n === 'del') { var d = +x; if (!(d >= 0 && d < a.length)) return 'del needs a position from 0 to ' + (a.length - 1) + '.';
          if (d > 0) walk(d - 1, 'Stop at the node before position ' + d + '.'); var g = a[d]; a.splice(d, 1); snap('edit', 'del ' + d + ' (' + g + '): skip the previous node’s pointer past it.', { cur: Math.min(d, a.length - 1) }); }
        else if (n === 'find') { var f = -1; for (var i = 0; i < a.length; i++) { if (i > 0) hops++; snap('hop', 'Check node ' + i + ' (' + a[i] + ')' + (a[i] === x ? ': match!' : '.'), { cur: i }); if (a[i] === x) { f = i; break; } }
          snap('done', f < 0 ? 'find ' + x + ': reached the end, not found.' : 'find ' + x + ': found at position ' + f + '.', { ok: f }); }
        else return 'Unknown operation “' + n + '”. Use addHead, addTail, insert, del or find.';
      }
      return out;
    },
    paint: function (stage, f) {
      var h = f.a.map(function (x, i) { return '<span class="ll-node' + (i === f.ok ? ' ok' : i === f.cur ? ' cur' : '') + '"><b>' + esc(x) + '</b><small>' + i + '</small></span>' + (i < f.a.length - 1 ? '<span class="ll-arr" aria-hidden="true">' + (f.dbl ? '⇄' : '→') + '</span>' : ''); }).join('');
      stage.innerHTML = '<div class="ll-row"><span class="ll-tag">head</span>' + (h || '<span class="muted">empty</span>') + (f.a.length ? '<span class="ll-arr" aria-hidden="true">→</span><span class="ll-tag">null</span>' : '') + '</div>' +
        (f.tail && f.a.length ? '<p class="faint">tail pointer → node ' + (f.a.length - 1) + '</p>' : '') + read([['length', '<b class="num">' + f.a.length + '</b>'], ['pointer hops so far', '<b class="num">' + f.hops + '</b>']]);
    },
    facts: facts(LL)
  });

  // ---- BST ----
  function bstInsert(root, x, trace) {
    if (!root) return { v: x, h: 1, l: null, r: null };
    var n = root; while (true) { trace.push(n.v); if (x === n.v) return root; if (x < n.v) { if (!n.l) { n.l = { v: x, h: 1, l: null, r: null }; break; } n = n.l; } else { if (!n.r) { n.r = { v: x, h: 1, l: null, r: null }; break; } n = n.r; } }
    return root;
  }
  function recompute(n) { if (!n) return 0; n.h = 1 + Math.max(recompute(n.l), recompute(n.r)); return n.h; }
  K('bst', {
    label: 'Binary search tree: insert, search, delete',
    inputs: [{ k: 'start', label: 'Starting values (up to 12)', type: 'text', value: '8 3 10 1 6 14 4 7 13' }, { k: 'ops', label: 'Operations', type: 'text', value: 'search 6, search 5, insert 5, delete 3, delete 8, min, max' }],
    hint: 'Words: insert x, search x, delete x, min, max. Delete handles all three cases.',
    presets: [['Sorted input (a chain)', { start: '1 2 3 4 5 6 7', ops: 'search 7' }], ['Delete a node with two children', { start: '8 3 10 1 6 14 4 7 13', ops: 'delete 3, delete 8' }]],
    steps: { cmp: { label: 'Compare', tone: 'accent' }, edit: { label: 'Change tree', tone: 'warn' }, done: { label: 'Result', tone: 'ok' } },
    frames: function (v) {
      var st = K.nums(v.start, 12, -99, 99), list = ops(v.ops).slice(0, 10); if (!st || !list.length) return 'Use whole numbers for the starting values and write some operations.';
      var root = null, out = [], t = [];
      st.forEach(function (x) { root = bstInsert(root, x, t); recompute(root); });
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, t: clone(root), hi: [], ok: [], bad: [] }, o)); }
      snap('done', 'Tree built by inserting ' + st.join(', ') + ' in that order. Height ' + ht(root) + '.');
      function find(x, verb) { var n = root, vis = []; while (n) { vis.push(n.v); snap('cmp', verb + ' ' + x + ': compare with ' + n.v + (x === n.v ? ' (equal).' : x < n.v ? ': smaller, go left.' : ': larger, go right.'), { hi: [n.v] }); if (x === n.v) return true; n = x < n.v ? n.l : n.r; } return false; }
      for (var q = 0; q < list.length; q++) {
        var c = list[q], name = c[0], x = +c[1];
        if (name === 'min' || name === 'max') { var n = root; if (!n) { snap('done', 'The tree is empty.'); continue; } while (name === 'min' ? n.l : n.r) { snap('cmp', name + ': keep going ' + (name === 'min' ? 'left' : 'right') + ' from ' + n.v + '.', { hi: [n.v] }); n = name === 'min' ? n.l : n.r; } snap('done', name + ' is ' + n.v + ' (the ' + (name === 'min' ? 'left' : 'right') + '-most node).', { ok: [n.v] }); }
        else if (name === 'search') { if (isNaN(x)) return 'search needs a number.'; var ok = find(x, 'search'); snap('done', ok ? x + ' found.' : x + ' is not in the tree (we fell off the bottom).', { ok: ok ? [x] : [] }); }
        else if (name === 'insert') { if (isNaN(x)) return 'insert needs a number.'; if (find(x, 'insert')) { snap('done', x + ' is already there, nothing to add.'); continue; } root = bstInsert(root, x, []); recompute(root); snap('edit', 'Empty spot found: ' + x + ' becomes a new leaf.', { ok: [x] }); }
        else if (name === 'delete') {
          if (isNaN(x)) return 'delete needs a number.'; if (!find(x, 'delete')) { snap('done', x + ' is not in the tree, nothing to delete.'); continue; }
          var par = null, node = root; while (node.v !== x) { par = node; node = x < node.v ? node.l : node.r; }
          var setChild = function (nw) { if (!par) root = nw; else if (par.l === node) par.l = nw; else par.r = nw; };
          if (!node.l && !node.r) { setChild(null); recompute(root); snap('edit', x + ' is a leaf: just remove it.'); }
          else if (!node.l || !node.r) { setChild(node.l || node.r); recompute(root); snap('edit', x + ' has one child: that child takes its place.'); }
          else { var sp = node, s = node.r; while (s.l) { sp = s; s = s.l; } snap('cmp', x + ' has two children: take the in-order successor, the smallest value on its right side (' + s.v + ').', { ok: [s.v] });
            node.v = s.v; if (sp === node) sp.r = s.r; else sp.l = s.r; recompute(root); snap('edit', 'Copy ' + s.v + ' into the node, then delete the successor (it has no left child, so this is easy).', { ok: [s.v] }); }
        } else return 'Unknown operation “' + name + '”. Use insert, search, delete, min or max.';
      }
      return out;
    },
    paint: function (stage, f) { stage.innerHTML = svgTree(f.t, f) + read([['height', '<b class="num">' + ht(f.t) + '</b>'], ['rule', 'left &lt; node &lt; right']]); },
    facts: function () { return F('BST: trade-offs', [['Cost', 'O(height): O(log n) when balanced, O(n) when it degenerates into a chain'], ['Pick it when', 'You need ordered data with insert, delete and range queries. Use AVL or red-black trees to keep the height small.']]); }
  });

  // ---- AVL ----
  function rotR(y) { var x = y.l; y.l = x.r; x.r = y; upd(y); upd(x); return x; }
  function rotL(x) { var y = x.r; x.r = y.l; y.l = x; upd(x); upd(y); return y; }
  var AV = { avl: ['AVL tree (self-balancing)', 'O(log n) for every operation', 'You need guaranteed fast lookups, even for sorted input.'], plain: ['Plain BST (no balancing)', 'O(n) worst case', 'Only when the data arrives in random order. Sorted input turns it into a linked list.'] };
  K('avl', {
    label: 'AVL rotations versus a plain BST',
    inputs: [{ k: 'algo', label: 'Tree', type: 'select', value: 'avl', options: opt(AV) }, { k: 'nums', label: 'Insert in this order (up to 12)', type: 'text', value: '10 20 30 40 50 25' }],
    presets: [['Left-left', { nums: '30 20 10' }], ['Left-right', { nums: '30 10 20' }], ['Sorted input', { nums: '1 2 3 4 5 6 7' }]],
    steps: { ins: { label: 'Insert', tone: 'accent' }, rot: { label: 'Rotate', tone: 'warn' }, done: { label: 'Balanced', tone: 'ok' } },
    frames: function (v) {
      var a = K.nums(v.nums, 12, -99, 99); if (!a) return 'Use whole numbers.';
      var root = null, out = [], avl = v.algo === 'avl';
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, t: clone(root), hi: [], ok: [], bad: [], bf: avl }, o)); }
      snap('done', AV[v.algo][0] + ': insert ' + a.join(', ') + '. Small numbers beside each node are balance factors (left height − right height).');
      a.forEach(function (x) {
        if (!root) { root = { v: x, h: 1, l: null, r: null }; snap('ins', 'Insert ' + x + ': it becomes the root.', { ok: [x] }); return; }
        var path = [], n = root, dup = false; while (true) { path.push(n); if (x === n.v) { dup = true; break; } var nx = x < n.v ? n.l : n.r; if (!nx) { nx = { v: x, h: 1, l: null, r: null }; if (x < n.v) n.l = nx; else n.r = nx; path.push(nx); break; } n = nx; }
        if (dup) { snap('ins', x + ' is already in the tree.'); return; }
        for (var i = path.length - 1; i >= 0; i--) upd(path[i]);
        snap('ins', 'Insert ' + x + ' like a normal BST.', { ok: [x] });
        if (!avl) return;
        for (i = path.length - 2; i >= 0; i--) {
          var z = path[i], bf = ht(z.l) - ht(z.r); if (Math.abs(bf) <= 1) continue;
          var par = path[i - 1], nr, kind;
          if (bf > 1) { if (ht(z.l.l) >= ht(z.l.r)) { kind = 'left-left'; snap('rot', 'Node ' + z.v + ' is out of balance (' + bf + '): a ' + kind + ' case. Rotate right around ' + z.v + '.', { bad: [z.v] }); nr = rotR(z); }
            else { kind = 'left-right'; snap('rot', 'Node ' + z.v + ' is out of balance: a ' + kind + ' case. First rotate left around ' + z.l.v + '.', { bad: [z.v] }); z.l = rotL(z.l); upd(z); snap('rot', 'Now it is left-left. Rotate right around ' + z.v + '.', { bad: [z.v] }); nr = rotR(z); } }
          else { if (ht(z.r.r) >= ht(z.r.l)) { kind = 'right-right'; snap('rot', 'Node ' + z.v + ' is out of balance (' + bf + '): a ' + kind + ' case. Rotate left around ' + z.v + '.', { bad: [z.v] }); nr = rotL(z); }
            else { kind = 'right-left'; snap('rot', 'Node ' + z.v + ' is out of balance: a ' + kind + ' case. First rotate right around ' + z.r.v + '.', { bad: [z.v] }); z.r = rotR(z.r); upd(z); snap('rot', 'Now it is right-right. Rotate left around ' + z.v + '.', { bad: [z.v] }); nr = rotL(z); } }
          if (!par) root = nr; else if (par.l === z) par.l = nr; else par.r = nr;
          recompute(root); snap('done', 'Balanced again. Height is now ' + ht(root) + '.', { ok: [nr.v] }); break;
        }
      });
      snap('done', 'Final tree: ' + a.length + ' values, height ' + ht(root) + (avl ? ' (a perfectly balanced tree of that size would be ' + Math.ceil(Math.log2(a.length + 1)) + ').' : ' (a balanced tree of that size would be ' + Math.ceil(Math.log2(a.length + 1)) + ').'));
      return out;
    },
    paint: function (stage, f) { stage.innerHTML = svgTree(f.t, f) + read([['height', '<b class="num">' + ht(f.t) + '</b>']]); },
    facts: facts(AV)
  });

  // ---- B-tree ----
  function bnode(leaf) { return { k: [], c: [], leaf: leaf }; }
  function has(n, x) { if (n.k.indexOf(x) >= 0) return true; if (n.leaf) return false; var j = 0; while (j < n.k.length && x > n.k[j]) j++; return has(n.c[j], x); }
  function bclone(n) { return { k: n.k.slice(), leaf: n.leaf, c: n.c.map(bclone) }; }
  K('btree', {
    label: 'B-tree: insert and node splits',
    inputs: [{ k: 'algo', label: 'Max keys per node', type: 'select', value: '3', options: [['3', '3 (a 2-3-4 tree)'], ['5', '5']] }, { k: 'nums', label: 'Insert in this order (up to 16)', type: 'text', value: '10 20 5 6 12 30 7 17 3 25' }],
    presets: [['Sorted input', { nums: '1 2 3 4 5 6 7 8 9 10 11 12' }]],
    steps: { ins: { label: 'Insert', tone: 'accent' }, split: { label: 'Split a full node', tone: 'warn' }, done: { label: 'Result', tone: 'ok' } },
    frames: function (v) {
      var a = K.nums(v.nums, 16, -99, 99); if (!a) return 'Use whole numbers.';
      var M = +v.algo, t = Math.ceil((M + 1) / 2), root = bnode(true), out = [], marks = [];
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, t: bclone(root), hi: [], M: M }, o)); }
      snap('done', 'A B-tree node holds at most ' + M + ' keys. A full node is split in two and its middle key moves up, so all leaves stay at the same depth.');
      function split(p, i) { var y = p.c[i], z = bnode(y.leaf), mid = y.k[t - 1]; z.k = y.k.splice(t); y.k.pop(); if (!y.leaf) z.c = y.c.splice(t); p.c.splice(i + 1, 0, z); p.k.splice(i, 0, mid); return mid; }
      function insertNonFull(n, x) { var i = n.k.length - 1; if (n.leaf) { while (i >= 0 && x < n.k[i]) i--; n.k.splice(i + 1, 0, x); return; } while (i >= 0 && x < n.k[i]) i--; i++;
        if (n.c[i].k.length === M) { var mid = split(n, i); marks.push(mid); if (x > mid) i++; } insertNonFull(n.c[i], x); }
      a.forEach(function (x) {
        marks = []; if (has(root, x)) { snap('ins', x + ' is already stored.'); return; }
        if (root.k.length === M) { var s = bnode(false); s.c.push(root); root = s; var mid = split(s, 0); marks.push(mid); }
        insertNonFull(root, x);
        snap(marks.length ? 'split' : 'ins', 'Insert ' + x + (marks.length ? ': a full node on the way down was split (middle key' + (marks.length > 1 ? 's ' : ' ') + marks.join(', ') + ' moved up).' : ': it fits in a leaf with room to spare.'), { hi: [x], up: marks });
      });
      var d = 0, n = root; while (!n.leaf) { d++; n = n.c[0]; }
      snap('done', 'Done: depth ' + (d + 1) + ' level' + (d ? 's' : '') + ' for ' + a.length + ' keys. Real databases use this with hundreds of keys per node, so a few levels hold millions of rows.');
      return out;
    },
    paint: function (stage, f) {
      var lv = [], mx = 0; (function w(n, d) { (lv[d] = lv[d] || []).push(n); n.c.forEach(function (c) { w(c, d + 1); }); })(f.t, 0);
      stage.innerHTML = '<div class="bt">' + lv.map(function (row) { return '<div class="bt-row">' + row.map(function (n) { return '<span class="bt-node">' + (n.k.length ? n.k.map(function (k) { return '<b class="' + (f.hi.indexOf(k) >= 0 ? 'cur' : (f.up || []).indexOf(k) >= 0 ? 'ok' : '') + '">' + esc(k) + '</b>'; }).join('') : '<b>&nbsp;</b>') + '</span>'; }).join('') + '</div>'; }).join('') + '</div>';
    },
    facts: function () { return F('B-tree: trade-offs', [['Cost', 'O(log n) with a huge base, so very few disk reads'], ['Pick it when', 'Data lives on disk or in pages (database indexes, file systems). Wide nodes mean fewer slow reads than a binary tree.']]); }
  });

  // ---- Graph representations and traversal ----
  var GR = { list: ['Adjacency list', 'O(V + E) memory; list a node’s neighbours in O(degree)', 'Most graphs: they have far fewer edges than V². BFS and DFS both run in O(V + E).'],
    matrix: ['Adjacency matrix', 'O(V²) memory; edge lookup O(1); neighbours O(V)', 'Dense graphs, or when you often ask “is there an edge between a and b?”.'],
    edges: ['Edge list', 'O(E) memory; neighbours O(E)', 'Sorting edges (Kruskal) or when you just stream every edge once.'] };
  K('graph-reps', {
    label: 'Graph: three ways to store it, then BFS or DFS',
    inputs: [{ k: 'algo', label: 'Representation', type: 'select', value: 'list', options: opt(GR) }, { k: 'walk', label: 'Traversal', type: 'select', value: 'bfs', options: [['bfs', 'Breadth-first (queue)'], ['dfs', 'Depth-first (stack)']] }, { k: 'edges', label: 'Edges (nodes 0 to 7)', type: 'text', value: '0-1 0-2 1-3 2-3 3-4 2-5' }, { k: 'start', label: 'Start node', type: 'text', value: '0' }],
    steps: { visit: { label: 'Visit a node', tone: 'accent' }, done: { label: 'Finished', tone: 'ok' } },
    frames: function (v) {
      var E = v.edges.split(/\s+/).filter(Boolean).slice(0, 14).map(function (s) { var m = s.split('-').map(Number); return m; });
      if (!E.length || E.some(function (e) { return e.length !== 2 || !(e[0] >= 0 && e[0] <= 7 && e[1] >= 0 && e[1] <= 7) || e[0] === e[1] || e[0] !== Math.round(e[0]) || e[1] !== Math.round(e[1]); })) return 'Write undirected edges like 0-1 0-2 1-3, using nodes 0 to 7.';
      var n = 0; E.forEach(function (e) { n = Math.max(n, e[0] + 1, e[1] + 1); });
      var adj = []; for (var i = 0; i < n; i++) adj.push([]); E.forEach(function (e) { if (adj[e[0]].indexOf(e[1]) < 0) { adj[e[0]].push(e[1]); adj[e[1]].push(e[0]); } }); adj.forEach(function (l) { l.sort(function (a, b) { return a - b; }); });
      var s = Math.round(Number(v.start)); if (!(s >= 0 && s < n)) return 'The start node must be one of 0 to ' + (n - 1) + '.';
      var seen = [s], order = [], fr = [s], out = [], bfs = v.walk === 'bfs';
      function snap(step, note, o) { out.push(Object.assign({ step: step, note: note, n: n, adj: adj, E: E, order: order.slice(), seen: seen.slice(), fr: fr.slice(), cur: -1, rep: v.algo, bfs: bfs }, o)); }
      snap('visit', GR[v.algo][0] + ' on the left; ' + (bfs ? 'breadth-first' : 'depth-first') + ' search from node ' + s + '.');
      while (fr.length) { var u = bfs ? fr.shift() : fr.pop(); order.push(u); var nb = adj[u].filter(function (w) { return seen.indexOf(w) < 0; });
        nb.forEach(function (w) { seen.push(w); fr.push(w); });
        snap('visit', 'Visit ' + u + (nb.length ? ': new neighbours ' + nb.join(', ') + ' join the ' + (bfs ? 'queue' : 'stack') + '.' : ': no unseen neighbours.') + ' (lookup cost here: ' + (v.algo === 'list' ? adj[u].length + ' neighbours' : v.algo === 'matrix' ? n + ' cells in its row' : E.length + ' edges scanned') + ')', { cur: u }); }
      snap('done', 'Order visited: ' + order.join(' → ') + (order.length < n ? '. Nodes ' + adj.map(function (_, k) { return k; }).filter(function (k) { return order.indexOf(k) < 0; }).join(', ') + ' are in a different component.' : '. Every node was reached.'));
      return out;
    },
    paint: function (stage, f) {
      var R = 82, cx = 100, cy = 96, pts = []; for (var i = 0; i < f.n; i++) { var ang = -Math.PI / 2 + 2 * Math.PI * i / f.n; pts.push([cx + R * Math.cos(ang), cy + R * Math.sin(ang)]); }
      var ed = f.E.map(function (e) { return '<line class="st-e" x1="' + pts[e[0]][0].toFixed(1) + '" y1="' + pts[e[0]][1].toFixed(1) + '" x2="' + pts[e[1]][0].toFixed(1) + '" y2="' + pts[e[1]][1].toFixed(1) + '"/>'; }).join('');
      var nd = pts.map(function (p, i) { var cl = i === f.cur ? ' cur' : f.order.indexOf(i) >= 0 ? ' ok' : f.fr.indexOf(i) >= 0 ? ' in' : ''; return '<g class="st-n' + cl + '"><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="15"/><text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 4).toFixed(1) + '" text-anchor="middle">' + i + '</text></g>'; }).join('');
      var rep;
      if (f.rep === 'list') rep = '<table class="gr-tbl"><tbody>' + f.adj.map(function (l, i) { return '<tr class="' + (i === f.cur ? 'cur' : '') + '"><th scope="row">' + i + '</th><td>' + (l.length ? l.join(', ') : '–') + '</td></tr>'; }).join('') + '</tbody></table>';
      else if (f.rep === 'matrix') rep = '<table class="gr-tbl gr-mx"><thead><tr><td></td>' + f.adj.map(function (_, i) { return '<th scope="col">' + i + '</th>'; }).join('') + '</tr></thead><tbody>' + f.adj.map(function (l, i) { return '<tr class="' + (i === f.cur ? 'cur' : '') + '"><th scope="row">' + i + '</th>' + f.adj.map(function (_, j) { return '<td class="' + (l.indexOf(j) >= 0 ? 'one' : '') + '">' + (l.indexOf(j) >= 0 ? 1 : 0) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
      else rep = '<table class="gr-tbl"><tbody>' + f.E.map(function (e) { return '<tr class="' + (e[0] === f.cur || e[1] === f.cur ? 'cur' : '') + '"><td>(' + e[0] + ', ' + e[1] + ')</td></tr>'; }).join('') + '</tbody></table>';
      stage.innerHTML = '<div class="gr"><svg class="st-svg" viewBox="0 0 200 192" role="img" aria-label="Graph">' + ed + nd + '</svg><div class="gr-rep">' + rep + '</div></div>' + read([[f.bfs ? 'queue' : 'stack', f.fr.length ? f.fr.join(', ') : 'empty'], ['visited order', f.order.length ? f.order.join(' → ') : 'none yet']]);
    },
    facts: facts(GR)
  });
})();
