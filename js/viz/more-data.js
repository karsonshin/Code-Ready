/* Code Ready: data and ML visualizers with option pickers: SQL joins, gradient descent, k-means. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc, K = OR.vizKit, F = K.facts;

  // ---- SQL joins ----
  var CUST = [[1, 'Ana'], [2, 'Ben'], [3, 'Cy']], ORD = [[101, 1, 'book'], [102, 1, 'pen'], [103, 2, 'lamp'], [104, 9, 'mug']];
  var JN = {
    inner: ['INNER JOIN', 'Only rows with a match on both sides. Unmatched customers and orphan orders disappear.', 'You only care about related pairs (customers who ordered).', 'FROM customers c JOIN orders o ON o.cust = c.id'],
    left: ['LEFT JOIN', 'Every left row, with NULLs where the right has no match. Keeps customers with no orders.', 'You need all of one side, matched or not (report every customer).', 'FROM customers c LEFT JOIN orders o ON o.cust = c.id'],
    right: ['RIGHT JOIN', 'Every right row, NULLs on the left. A LEFT JOIN with the tables swapped; most teams just write LEFT.', 'Rare; same as swapping the table order.', 'FROM customers c RIGHT JOIN orders o ON o.cust = c.id'],
    full: ['FULL OUTER JOIN', 'Everything from both sides, matched where possible. Shows orphans on both sides.', 'Reconciliation and data-quality checks.', 'FROM customers c FULL JOIN orders o ON o.cust = c.id'],
    cross: ['CROSS JOIN', 'Every left row paired with every right row (3 × 4 = 12). No condition; size multiplies.', 'Generating combinations (sizes × colours). Dangerous by accident.', 'FROM customers c CROSS JOIN orders o'],
    anti: ['Anti-join (LEFT … WHERE NULL)', 'Left rows with NO match. Left join, then keep the rows where the right side is NULL.', 'Finding gaps: customers who never ordered.', 'FROM customers c LEFT JOIN orders o ON o.cust = c.id WHERE o.id IS NULL']
  };
  function joinFrames(t) {
    var out = [], rows = [], C = function (c) { return c ? c[1] : 'NULL'; }, O = function (o) { return o ? o[2] : 'NULL'; };
    function snap(step, note, c, o, m) { out.push({ step: step, note: note, c: c, o: o, rows: rows.slice(), m: m || [] }); }
    snap('start', JN[t][0] + ': ' + JN[t][3] + '. Watch which result rows appear.', -1, -1);
    if (t === 'cross') { CUST.forEach(function (c, i) { ORD.forEach(function (o) { rows.push([C(c), O(o)]); }); snap('emit', 'Pair ' + c[1] + ' with every order: ' + ORD.length + ' new rows.', i, -1); }); }
    else if (t === 'right') { ORD.forEach(function (o, j) { var m = CUST.filter(function (c) { return c[0] === o[1]; }); rows.push([C(m[0]), O(o)]); snap(m.length ? 'emit' : 'null', 'Order ' + o[0] + ' (' + o[2] + '): ' + (m.length ? 'customer ' + m[0][1] + ' matches.' : 'no such customer, so the customer side is NULL.'), m.length ? CUST.indexOf(m[0]) : -1, j); }); }
    else {
      CUST.forEach(function (c, i) {
        var m = ORD.filter(function (o) { return o[1] === c[0]; });
        if (m.length) { if (t !== 'anti') m.forEach(function (o) { rows.push([C(c), O(o)]); }); snap(t === 'anti' ? 'skip' : 'emit', c[1] + ' has ' + m.length + ' matching order' + (m.length > 1 ? 's' : '') + (t === 'anti' ? ', so the anti-join drops this customer.' : ': ' + m.length + ' row' + (m.length > 1 ? 's' : '') + ' emitted.'), i, ORD.indexOf(m[0])); }
        else if (t === 'inner') snap('skip', c[1] + ' has no orders, so INNER JOIN drops this customer.', i, -1);
        else { rows.push([C(c), 'NULL']); snap('null', c[1] + ' has no orders: kept with NULL on the right.', i, -1); }
      });
      if (t === 'full') ORD.forEach(function (o, j) { if (!CUST.some(function (c) { return c[0] === o[1]; })) { rows.push(['NULL', O(o)]); snap('null', 'Order ' + o[0] + ' belongs to customer ' + o[1] + ', who does not exist: kept with NULL on the left.', -1, j); } });
    }
    snap('done', rows.length + ' result row' + (rows.length === 1 ? '' : 's') + '.', -1, -1); return out;
  }
  K('sql-joins', {
    label: 'SQL join types',
    inputs: [{ k: 't', label: 'Join type', type: 'select', value: 'inner', options: Object.keys(JN).map(function (k) { return [k, JN[k][0]]; }) }],
    steps: { emit: { label: 'Rows emitted', tone: 'ok' }, null: { label: 'Kept with NULL', tone: 'accent' }, skip: { label: 'Dropped', tone: 'hard' } },
    frames: function (v) { return joinFrames(v.t); },
    paint: function (stage, f) {
      function tbl(h, data, cur) { return '<table class="mv-tbl"><thead><tr>' + h.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + data.map(function (r, i) { return '<tr' + (i === cur ? ' class="cur"' : '') + '>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; }
      stage.innerHTML = '<div class="mv-two"><div><p class="faint">customers c</p>' + tbl(['id', 'name'], CUST, f.c) + '</div><div><p class="faint">orders o</p>' + tbl(['id', 'cust', 'item'], ORD, f.o) + '</div></div><p class="faint">Result</p>' +
        tbl(['name', 'item'], f.rows.length ? f.rows : [['', '']], f.rows.length - 1);
    },
    facts: function (v) { var s = JN[v.t]; return F(s[0] + ': trade-offs', [['What you get', s[1]], ['Pick it when', s[2]], ['SQL', s[3]]]); }
  });

  // ---- Gradient descent ----
  var FN = { bowl: [function (x) { return x * x; }, function (x) { return 2 * x; }, 'A bowl, f(x) = x²: one minimum at 0.'], bumpy: [function (x) { return x * x * x * x - 3 * x * x + x; }, function (x) { return 4 * x * x * x - 6 * x + 1; }, 'Two valleys: f(x) = x⁴ − 3x² + x. The left valley is deeper (global), the right is a local minimum.'] };
  var OPT = { plain: ['Plain gradient descent', 'Step downhill by learning rate × slope. Easy to reason about; slow in flat areas and gets stuck in local minima.', 'Convex problems, simple baselines.'], momentum: ['Momentum', 'Keeps a running velocity, so it rolls through flat areas and small bumps. Can overshoot and wobble.', 'Bumpy surfaces and ravines; most deep learning optimizers (Adam) build on it.'] };
  K('gradient-descent', {
    label: 'Gradient descent and learning rate',
    inputs: [{ k: 'fn', label: 'Landscape', type: 'select', value: 'bowl', options: [['bowl', 'Bowl'], ['bumpy', 'Two valleys']] },
      { k: 'opt', label: 'Optimizer', type: 'select', value: 'plain', options: Object.keys(OPT).map(function (k) { return [k, OPT[k][0]]; }) },
      { k: 'lr', label: 'Learning rate', type: 'select', value: '0.1', options: [['0.02', '0.02 (tiny)'], ['0.1', '0.1 (good)'], ['0.4', '0.4 (fast)'], ['0.9', '0.9 (bouncing)'], ['1.05', '1.05 (diverges)']] },
      { k: 'x0', label: 'Start x', type: 'text', value: '1.8' }],
    presets: [['Stuck in the local valley', { fn: 'bumpy', opt: 'plain', lr: '0.02', x0: '1.8' }], ['Momentum escapes', { fn: 'bumpy', opt: 'momentum', lr: '0.02', x0: '1.8' }], ['Too big a step', { fn: 'bowl', opt: 'plain', lr: '1.05', x0: '1' }]],
    steps: { step: { label: 'Step', tone: 'accent' } },
    frames: function (v) {
      var x = Number(v.x0), lr = Number(v.lr), f = FN[v.fn], g = f[1], vel = 0, out = []; if (!isFinite(x)) return 'Start x must be a number between -2.2 and 2.2.'; x = Math.max(-2.2, Math.min(2.2, x));
      out.push({ step: 'start', note: f[2] + ' The dot starts at x = ' + x.toFixed(2) + '.', x: x, trail: [x] });
      for (var i = 1; i <= 30; i++) { var gr = g(x); if (v.opt === 'momentum') { vel = 0.9 * vel - lr * gr; x += vel; } else x -= lr * gr; x = Math.max(-3, Math.min(3, x)); var tr = out[out.length - 1].trail.concat([x]);
        out.push({ step: 'step', note: 'Step ' + i + ': slope ' + gr.toFixed(2) + ', move to x = ' + x.toFixed(2) + ', loss f(x) = ' + f[0](x).toFixed(2) + '.', x: x, trail: tr }); }
      return out;
    },
    paint: function (stage, f, v) {
      var fn = FN[v.fn][0], W = 360, H = 170, xs = -2.4, xe = 2.4, ys = fn === FN.bowl[0] ? [0, 6] : [-4.5, 9];
      function px(x) { return (x - xs) / (xe - xs) * W; } function py(y) { return H - (Math.max(ys[0], Math.min(ys[1], y)) - ys[0]) / (ys[1] - ys[0]) * H; }
      var path = ''; for (var i = 0; i <= 80; i++) { var x = xs + (xe - xs) * i / 80; path += (i ? 'L' : 'M') + px(x).toFixed(1) + ' ' + py(fn(x)).toFixed(1); }
      stage.innerHTML = '<svg class="mv-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Loss curve with the current point"><path d="' + path + '" class="mv-curve"/>' +
        f.trail.map(function (t) { return '<circle cx="' + px(t).toFixed(1) + '" cy="' + py(fn(t)).toFixed(1) + '" r="2.5" class="mv-trail"/>'; }).join('') + '<circle cx="' + px(f.x).toFixed(1) + '" cy="' + py(fn(f.x)).toFixed(1) + '" r="6" class="mv-dot"/></svg>' +
        '<dl class="va-read"><div><dt>x</dt><dd><b class="num">' + f.x.toFixed(2) + '</b></dd></div><div><dt>loss</dt><dd><b class="num">' + fn(f.x).toFixed(2) + '</b></dd></div></dl>';
    },
    facts: function (v) { var s = OPT[v.opt]; return F(s[0] + ': trade-offs', [['Behaviour', s[1]], ['Pick it when', s[2]], ['Learning rate', 'Too small: slow. Too large: bounces or diverges. Start around 0.1 (or 1e-3 for neural nets) and adjust; schedules shrink it over time.']]); }
  });

  // ---- k-means ----
  var PTS = (function () { var s = 7, r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }, p = []; [[25, 30], [70, 25], [50, 75]].forEach(function (c) { for (var i = 0; i < 8; i++) p.push([c[0] + (r() - 0.5) * 28, c[1] + (r() - 0.5) * 28]); }); return p; })();
  var INIT = { first: ['First k points', 'Fast but can start with all centres in one clump and converge to a poor split.'], spread: ['Spread out (k-means++ style)', 'Picks each new centre far from the existing ones, so it usually converges faster and to better clusters.'] };
  function dist(a, b) { return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]); }
  K('kmeans', {
    label: 'k-means clustering',
    inputs: [{ k: 'k', label: 'Clusters (k)', type: 'select', value: '3', options: [['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']] }, { k: 'init', label: 'Starting centres', type: 'select', value: 'spread', options: Object.keys(INIT).map(function (k) { return [k, INIT[k][0]]; }) }],
    presets: [['Bad start, k = 3', { k: '3', init: 'first' }], ['Wrong k = 2', { k: '2', init: 'spread' }]],
    steps: { assign: { label: 'Assign', tone: 'accent' }, move: { label: 'Move centres', tone: 'ok' } },
    frames: function (v) {
      var k = +v.k, c = [], out = [], lab = PTS.map(function () { return -1; });
      if (v.init === 'first') c = PTS.slice(0, k).map(function (p) { return p.slice(); });
      else { c.push(PTS[0].slice()); while (c.length < k) { var best = null, bd = -1; PTS.forEach(function (p) { var d = Math.min.apply(null, c.map(function (q) { return dist(p, q); })); if (d > bd) { bd = d; best = p; } }); c.push(best.slice()); } }
      out.push({ step: 'start', note: 'Start with ' + k + ' centres (squares) on top of data points.', c: c.map(function (x) { return x.slice(); }), lab: lab.slice() });
      for (var it = 1; it <= 8; it++) {
        var nl = PTS.map(function (p) { var b = 0; c.forEach(function (q, j) { if (dist(p, q) < dist(p, c[b])) b = j; }); return b; }), moved = nl.some(function (x, i) { return x !== lab[i]; }); lab = nl;
        out.push({ step: 'assign', note: 'Round ' + it + ': colour every point by its nearest centre.', c: c.map(function (x) { return x.slice(); }), lab: lab.slice() }); if (!moved) { out[out.length - 1].note += ' Nothing changed, so it has converged.'; break; }
        c = c.map(function (q, j) { var m = PTS.filter(function (p, i) { return lab[i] === j; }); return m.length ? [m.reduce(function (s, p) { return s + p[0]; }, 0) / m.length, m.reduce(function (s, p) { return s + p[1]; }, 0) / m.length] : q; });
        out.push({ step: 'move', note: 'Move each centre to the average of its points.', c: c.map(function (x) { return x.slice(); }), lab: lab.slice() });
      }
      return out;
    },
    paint: function (stage, f) {
      stage.innerHTML = '<svg class="mv-svg" viewBox="0 0 100 100" role="img" aria-label="Points coloured by cluster">' + PTS.map(function (p, i) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.2" fill="' + (f.lab[i] < 0 ? 'var(--ink-3)' : 'hsl(' + (f.lab[i] * 67 + 20) + ' 70% 55%)') + '"/>'; }).join('') +
        f.c.map(function (q, j) { return '<rect x="' + (q[0] - 2.6).toFixed(1) + '" y="' + (q[1] - 2.6).toFixed(1) + '" width="5.2" height="5.2" fill="hsl(' + (j * 67 + 20) + ' 70% 40%)" stroke="var(--ink)" stroke-width=".6"/>'; }).join('') + '</svg>';
    },
    facts: function (v) { return F('k-means: trade-offs', [['Starting centres', INIT[v.init][0] + ': ' + INIT[v.init][1]], ['Strengths', 'Fast, simple, scales to millions of points.'], ['Weaknesses', 'You must choose k; assumes round, similar-size clusters; sensitive to outliers and the start (run several times).'], ['Alternatives', 'DBSCAN (finds odd shapes and outliers), hierarchical clustering (a tree of merges), Gaussian mixtures (soft membership).']]); }
  });
})();
