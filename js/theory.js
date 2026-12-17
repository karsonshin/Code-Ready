/* Offer Ready: hand-placed SVG figures (state machines, activity, use case, sequence) and the three theory
   simulators (DFA runner, Turing machine, truth table). Colors come from tokens via css/theory.css. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc, uid = 0;
  var R = 24;

  function text(x, y, s, cls) {
    var lines = String(s).split('\n');
    return '<text class="' + cls + '" x="' + x + '" y="' + (y - (lines.length - 1) * 7) + '" text-anchor="middle" dominant-baseline="middle">' +
      lines.map(function (l, i) { return '<tspan x="' + x + '" dy="' + (i ? 14 : 0) + '">' + esc(l) + '</tspan>'; }).join('') + '</text>';
  }
  // Half sizes of a node, used to stop edges at its border.
  function size(n) {
    var k = n.kind || 'state';
    if (k === 'box' || k === 'round' || k === 'oval') return [(n.w || 112) / 2, (n.h || 42) / 2];
    if (k === 'diamond') return [34, 24];
    if (k === 'dot' || k === 'end') return [10, 10];
    if (k === 'actor') return [18, 34];
    return [R, R];
  }
  function border(n, tx, ty) {
    var s = size(n), dx = tx - n.x, dy = ty - n.y, len = Math.hypot(dx, dy) || 1, k = n.kind || 'state', t;
    if (k === 'state' || k === 'dot' || k === 'end') t = s[0] / len;
    else if (k === 'diamond') t = 1 / (Math.abs(dx) / s[0] + Math.abs(dy) / s[1] || 1);
    else if (k === 'oval') t = 1 / (Math.hypot(dx / s[0], dy / s[1]) || 1);
    else t = Math.min(dx ? s[0] / Math.abs(dx) : Infinity, dy ? s[1] / Math.abs(dy) : Infinity);
    return [n.x + dx * t, n.y + dy * t];
  }
  function node(n) {
    var k = n.kind || 'state', s = size(n), x = n.x, y = n.y, label = n.label == null ? n.id : n.label, b = '';
    if (k === 'state') b = '<circle class="tf-box" cx="' + x + '" cy="' + y + '" r="' + R + '"/>' + (n.accept ? '<circle class="tf-inner" cx="' + x + '" cy="' + y + '" r="' + (R - 4) + '"/>' : '') + text(x, y, label, 'tf-lbl');
    else if (k === 'box' || k === 'round') b = '<rect class="tf-box" x="' + (x - s[0]) + '" y="' + (y - s[1]) + '" width="' + s[0] * 2 + '" height="' + s[1] * 2 + '" rx="' + (k === 'round' ? 14 : 2) + '"/>' + text(x, y, label, 'tf-lbl');
    else if (k === 'oval') b = '<ellipse class="tf-box" cx="' + x + '" cy="' + y + '" rx="' + s[0] + '" ry="' + s[1] + '"/>' + text(x, y, label, 'tf-lbl');
    else if (k === 'diamond') b = '<path class="tf-box" d="M' + (x - 34) + ' ' + y + 'L' + x + ' ' + (y - 24) + 'L' + (x + 34) + ' ' + y + 'L' + x + ' ' + (y + 24) + 'Z"/>';
    else if (k === 'dot') b = '<circle class="tf-fill" cx="' + x + '" cy="' + y + '" r="9"/>';
    else if (k === 'end') b = '<circle class="tf-inner" cx="' + x + '" cy="' + y + '" r="10"/><circle class="tf-fill" cx="' + x + '" cy="' + y + '" r="6"/>';
    else if (k === 'actor') b = '<path class="tf-stick" d="M' + x + ' ' + (y - 18) + 'V' + (y + 8) + 'M' + (x - 14) + ' ' + (y - 8) + 'H' + (x + 14) + 'M' + x + ' ' + (y + 8) + 'L' + (x - 12) + ' ' + (y + 28) + 'M' + x + ' ' + (y + 8) + 'L' + (x + 12) + ' ' + (y + 28) + '"/><circle class="tf-box" cx="' + x + '" cy="' + (y - 26) + '" r="8"/>' + text(x, y + 42, label, 'tf-lbl');
    return '<g class="tf-node" data-id="' + esc(n.id) + '">' + b + '</g>';
  }
  function arrow(id) { return '<defs><marker id="' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path class="tf-head" d="M0 0L10 5L0 10z"/></marker></defs>'; }
  function wrapSVG(W, H, label, body) {
    return '<div class="tf-scroll" tabindex="0"><svg class="tf-svg" viewBox="0 0 ' + W + ' ' + H + '" style="max-width:' + Math.round(W * 1.2) + 'px;min-width:' + Math.round(W * 0.75) + 'px" role="img" aria-label="' + esc(label) + '">' + body + '</svg></div>';
  }

  // spec: { label, w, h, nodes:[{id,x,y,kind,label,accept}], edges:[[from,to,label,bend,dashed]], start: id }
  // A from === to edge is a self loop; bend > 0 curves to the left of the direction of travel.
  function graph(spec) {
    var by = {}, mk = 'tf' + (++uid);
    spec.nodes.forEach(function (n) { by[n.id] = n; });
    var edges = spec.edges.map(function (e) {
      var a = by[e[0]], b = by[e[1]], bend = e[3] || 0, d, lx, ly;
      if (a === b) {
        var up = bend < 0 ? -1 : 1, top = a.y - up * size(a)[1];
        d = 'M' + (a.x - 10) + ' ' + (top + up * 2) + 'C' + (a.x - 32) + ' ' + (top - up * 40) + ' ' + (a.x + 32) + ' ' + (top - up * 40) + ' ' + (a.x + 10) + ' ' + (top + up * 2);
        lx = a.x; ly = top - up * 39;
      } else {
        var dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy), nx = dy / len, ny = -dx / len;
        var cx = (a.x + b.x) / 2 + nx * bend, cy = (a.y + b.y) / 2 + ny * bend, p = border(a, cx, cy), q = border(b, cx, cy);
        d = 'M' + p[0] + ' ' + p[1] + 'Q' + cx + ' ' + cy + ' ' + q[0] + ' ' + q[1];
        var off = bend / 2 + (bend < 0 ? -11 : 11);
        lx = (a.x + b.x) / 2 + nx * off; ly = (a.y + b.y) / 2 + ny * off;
      }
      return '<g class="tf-edge" data-from="' + esc(e[0]) + '" data-to="' + esc(e[1]) + '"><path class="tf-line' + (e[4] ? ' is-dash' : '') + '" d="' + d + '"' + (spec.plain && !e[4] ? '' : ' marker-end="url(#' + mk + ')"') + '/>' + (e[2] ? text(lx, ly, e[2], 'tf-elbl') : '') + '</g>';
    }).join('');
    if (spec.start) {
      var s = by[spec.start];
      edges += '<path class="tf-line" d="M' + (s.x - R - 28) + ' ' + s.y + 'H' + (s.x - R) + '" marker-end="url(#' + mk + ')"/>';
    }
    return wrapSVG(spec.w, spec.h, spec.label, arrow(mk) + edges + spec.nodes.map(node).join(''));
  }
  // spec: { label, actors:[name], msgs:[[fromIndex, toIndex, text, isReply]] }
  function sequence(spec) {
    var mk = 'tf' + (++uid), GAP = 170, W = spec.actors.length * GAP, H = 70 + spec.msgs.length * 38;
    function x(i) { return GAP / 2 + i * GAP; }
    var out = spec.actors.map(function (a, i) {
      return '<path class="tf-life" d="M' + x(i) + ' 44V' + (H - 6) + '"/>' + node({ id: a, label: a, kind: 'box', x: x(i), y: 24, w: 124, h: 34 });
    }).join('') + spec.msgs.map(function (m, k) {
      var y = 74 + k * 38, a = x(m[0]), b = x(m[1]);
      var d = a === b ? 'M' + a + ' ' + (y - 10) + 'h34v18h-34' : 'M' + a + ' ' + y + 'H' + b;
      return '<path class="tf-line' + (m[3] ? ' is-dash' : '') + '" d="' + d + '" marker-end="url(#' + mk + ')"/>' +
        (a === b ? '<text class="tf-elbl" x="' + (a + 40) + '" y="' + y + '">' + esc(m[2]) + '</text>' : text((a + b) / 2, y - 9, m[2], 'tf-elbl'));
    }).join('');
    return wrapSVG(W, H, spec.label, arrow(mk) + out);
  }
  OR.figureHTML = function (spec) { return spec.actors ? sequence(spec) : graph(spec); };

  /* ---------- Pure engines (checked by tools/test_theory.js) ---------- */
  var T = OR.theoryEngine = {};

  T.MACHINES = {
    ends01: { name: 'Ends in 01', alphabet: '01', sample: '11001', start: 'A', accept: ['C'],
      next: { A: { 0: 'B', 1: 'A' }, B: { 0: 'B', 1: 'C' }, C: { 0: 'B', 1: 'A' } },
      w: 420, h: 190, pos: { A: [80, 100], B: [210, 100], C: [340, 100] },
      edges: [['A', 'A', '1'], ['A', 'B', '0'], ['B', 'B', '0'], ['B', 'C', '1', 30], ['C', 'B', '0', 30], ['C', 'A', '1', -100]] },
    div3: { name: 'Binary number divisible by 3', alphabet: '01', sample: '1001', start: 'r0', accept: ['r0'],
      next: { r0: { 0: 'r0', 1: 'r1' }, r1: { 0: 'r2', 1: 'r0' }, r2: { 0: 'r1', 1: 'r2' } },
      w: 420, h: 170, pos: { r0: [80, 95], r1: [210, 95], r2: [340, 95] },
      edges: [['r0', 'r0', '0'], ['r0', 'r1', '1', 30], ['r1', 'r0', '1', 30], ['r1', 'r2', '0', 30], ['r2', 'r1', '0', 30], ['r2', 'r2', '1']] },
    even1: { name: 'Even number of 1s', alphabet: '01', sample: '10110', start: 'even', accept: ['even'],
      next: { even: { 0: 'even', 1: 'odd' }, odd: { 0: 'odd', 1: 'even' } },
      w: 340, h: 170, pos: { even: [100, 95], odd: [250, 95] },
      edges: [['even', 'even', '0'], ['even', 'odd', '1', 34], ['odd', 'even', '1', 34], ['odd', 'odd', '0']] }
  };
  T.runDFA = function (m, input) {
    var state = m.start, path = [state];
    for (var i = 0; i < input.length; i++) { state = m.next[state][input[i]]; if (!state) return null; path.push(state); }
    return { path: path, accepted: m.accept.indexOf(state) >= 0 };
  };

  // Rules: 'state,read' -> [write, move, nextState]. '_' is the blank. 'yes' and 'no' halt.
  T.TURING = {
    increment: { name: 'Add 1 to a binary number', sample: '1011', alphabet: '01', start: 'right', rules: {
      'right,0': ['0', 1, 'right'], 'right,1': ['1', 1, 'right'], 'right,_': ['_', -1, 'carry'],
      'carry,1': ['0', -1, 'carry'], 'carry,0': ['1', -1, 'yes'], 'carry,_': ['1', -1, 'yes'] } },
    zeros: { name: 'Accept 0^n 1^n (beyond any DFA)', sample: '000111', alphabet: '01', start: 'q0', rules: {
      'q0,0': ['X', 1, 'q1'], 'q0,Y': ['Y', 1, 'q3'], 'q0,_': ['_', 1, 'yes'],
      'q1,0': ['0', 1, 'q1'], 'q1,Y': ['Y', 1, 'q1'], 'q1,1': ['Y', -1, 'q2'],
      'q2,0': ['0', -1, 'q2'], 'q2,Y': ['Y', -1, 'q2'], 'q2,X': ['X', 1, 'q0'],
      'q3,Y': ['Y', 1, 'q3'], 'q3,_': ['_', 1, 'yes'] } }
  };
  T.runTM = function (m, input, max) {
    var tape = {}, head = 0, state = m.start, snaps = [];
    for (var i = 0; i < input.length; i++) tape[i] = input[i];
    function snap(note) { var c = {}; for (var k in tape) c[k] = tape[k]; snaps.push({ tape: c, head: head, state: state, note: note }); }
    snap('Start in state ' + state + ' on the first symbol.');
    for (var n = 0; n < (max || 400) && state !== 'yes' && state !== 'no'; n++) {
      var read = tape[head] || '_', rule = m.rules[state + ',' + read];
      if (!rule) { state = 'no'; snap('No rule for this state reading ' + read + ': halt and reject.'); break; }
      tape[head] = rule[0]; head += rule[1];
      var was = state; state = rule[2];
      snap('In ' + was + ' read ' + read + ', wrote ' + rule[0] + ', moved ' + (rule[1] > 0 ? 'right' : 'left') + ', now ' + (state === 'yes' ? 'halted (accept)' : state) + '.');
    }
    return { snaps: snaps, state: state, tape: tape };
  };

  // Boolean expressions: NOT/!/¬, AND/&/∧, XOR/^, OR/|/∨, ->, <->, parentheses. Parsed by hand, never eval'd.
  T.parseBool = function (src) {
    var re = /\s*(<->|->|\(|\)|!|¬|&&|&|∧|\^|\|\||\||∨|[A-Za-z]+|[01])/g, toks = [], m, end = 0;
    src = String(src).trim();
    while ((m = re.exec(src))) { if (m.index !== end) break; end = re.lastIndex; toks.push(m[1]); }
    if (end !== src.length || !toks.length) throw new Error('Unreadable input near “' + src.slice(end, end + 8) + '”.');
    var alias = { '!': 'NOT', '¬': 'NOT', '&&': 'AND', '&': 'AND', '∧': 'AND', '^': 'XOR', '||': 'OR', '|': 'OR', '∨': 'OR' };
    toks = toks.map(function (t) { var u = t.toUpperCase(); return alias[t] || (u === 'NOT' || u === 'AND' || u === 'OR' || u === 'XOR' ? u : t); });
    var i = 0, vars = [];
    function eat(t) { if (toks[i] === t) { i++; return true; } return false; }
    function level(next, op, fn) { return function () { var a = next(); while (eat(op)) a = (function (l, r) { return function (v) { return fn(l(v), r(v)); }; })(a, next()); return a; }; }
    function atom() {
      var t = toks[i++];
      if (t === 'NOT') { var x = atom(); return function (v) { return !x(v); }; }
      if (t === '(') { var e = iff(); if (!eat(')')) throw new Error('Missing a closing parenthesis.'); return e; }
      if (t === '0' || t === '1') return function () { return t === '1'; };
      if (!/^[A-Za-z]$/.test(t || '')) throw new Error(t ? 'Unexpected “' + t + '”. Variables are single letters.' : 'The expression ends too early.');
      if (vars.indexOf(t) < 0) vars.push(t);
      return function (v) { return v[t]; };
    }
    var and = level(atom, 'AND', function (a, b) { return a && b; });
    var xor = level(and, 'XOR', function (a, b) { return a !== b; });
    var or = level(xor, 'OR', function (a, b) { return a || b; });
    function imp() { var a = or(); if (!eat('->')) return a; var b = imp(); return function (v) { return !a(v) || b(v); }; }
    var iff = level(imp, '<->', function (a, b) { return a === b; });
    var f = iff();
    if (i !== toks.length) throw new Error('Unexpected “' + toks[i] + '”.');
    if (vars.length > 5) throw new Error('Use at most 5 variables.');
    vars.sort();
    var rows = [];
    for (var r = 0; r < (1 << vars.length); r++) {
      var v = {};
      vars.forEach(function (name, k) { v[name] = !!(r >> (vars.length - 1 - k) & 1); });
      rows.push({ v: v, out: !!f(v) });
    }
    return { vars: vars, rows: rows };
  };

  /* ---------- Simulators: mount(host) -> { destroy } ---------- */
  function shell(host, controls) {
    host.innerHTML = '<div class="tf-sim"><form class="tf-form">' + controls + '<button class="btn btn-primary" type="submit">Run</button></form><p class="tf-msg" aria-live="polite"></p><div class="tf-out"></div></div>';
    return { form: OR.$('form', host), msg: OR.$('.tf-msg', host), out: OR.$('.tf-out', host) };
  }
  function picker(set, label) {
    return '<label class="field-label">' + label + ' <select class="select" name="m">' + Object.keys(set).map(function (k) { return '<option value="' + k + '">' + esc(set[k].name) + '</option>'; }).join('') + '</select></label>';
  }
  function runner(set, label, frames) {
    return function (host) {
      var first = set[Object.keys(set)[0]], player = null;
      var el = shell(host, picker(set, label) + '<label class="field-label">Input <input class="input" name="s" maxlength="14" autocomplete="off" spellcheck="false" value="' + first.sample + '"></label>');
      function run() {
        var m = set[el.form.m.value], s = el.form.s.value.trim();
        if (player) player.destroy();
        player = null; el.out.innerHTML = '';
        if (s.split('').some(function (c) { return m.alphabet.indexOf(c) < 0; })) { el.msg.textContent = 'Use only these symbols: ' + m.alphabet.split('').join(' ') + '.'; return; }
        el.msg.textContent = '';
        player = OR.player(el.out, frames(m, s, el.msg));
      }
      el.form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
      el.form.m.addEventListener('change', function () { el.form.s.value = set[el.form.m.value].sample; run(); });
      run();
      return { destroy: function () { if (player) player.destroy(); } };
    };
  }
  OR.sims = {
    dfa: runner(T.MACHINES, 'Machine', function (m, s, msg) {
      var res = T.runDFA(m, s);
      msg.textContent = '“' + s + '” is ' + (res.accepted ? 'accepted.' : 'rejected.');
      var svg = graph({ label: 'State diagram: ' + m.name, w: m.w, h: m.h, start: m.start, edges: m.edges,
        nodes: Object.keys(m.pos).map(function (id) { return { id: id, x: m.pos[id][0], y: m.pos[id][1], accept: m.accept.indexOf(id) >= 0 }; }) });
      return { label: 'DFA runner', steps: { start: { label: 'Start' }, read: { label: 'Read a symbol', tone: 'accent' }, done: { label: 'Verdict', tone: 'ok' } },
        frames: res.path.map(function (state, i) {
          var last = i === s.length;
          return { step: last ? 'done' : i ? 'read' : 'start', state: state, at: i,
            note: (i ? 'Read ' + s[i - 1] + ', moved to ' + state + '.' : 'Begin in ' + state + '.') + (last ? (res.accepted ? ' Accepting state: accept.' : ' Not an accepting state: reject.') : '') };
        }),
        paint: function (stage, f) {
          stage.innerHTML = '<p class="tf-tape">' + s.split('').map(function (c, i) { return '<span class="tf-cell' + (i === f.at - 1 ? ' is-head' : '') + '">' + esc(c) + '</span>'; }).join('') + '</p>' + svg;
          var n = OR.$('.tf-node[data-id="' + f.state + '"]', stage); if (n) n.classList.add('is-on');
        } };
    }),
    turing: runner(T.TURING, 'Program', function (m, s, msg) {
      var res = T.runTM(m, s);
      var used = res.snaps.reduce(function (a, f) { return Object.keys(f.tape).map(Number).concat(f.head, a); }, [0]);
      var lo = Math.min.apply(null, used) - 1, hi = Math.max.apply(null, used) + 1;
      msg.textContent = res.state === 'yes' ? 'Halts and accepts “' + s + '”.' : res.state === 'no' ? 'Halts and rejects “' + s + '”.' : 'Stopped after the step limit.';
      return { label: 'Turing machine', steps: { start: { label: 'Start' }, move: { label: 'Apply a rule', tone: 'accent' }, done: { label: 'Halt', tone: 'ok' } },
        frames: res.snaps.map(function (f, i) { return { step: !i ? 'start' : f.state === 'yes' || f.state === 'no' ? 'done' : 'move', note: f.note, snap: f }; }),
        paint: function (stage, f) {
          var cells = '';
          for (var k = lo; k <= hi; k++) cells += '<span class="tf-cell' + (k === f.snap.head ? ' is-head' : '') + '">' + esc(f.snap.tape[k] || '_') + '</span>';
          stage.innerHTML = '<p class="tf-state">State <b>' + esc(f.snap.state) + '</b></p><p class="tf-tape">' + cells + '</p>';
        } };
    }),
    truth: function (host) {
      var el = shell(host, '<label class="field-label tf-grow">Expression <input class="input" name="s" maxlength="80" autocomplete="off" spellcheck="false" value="(A -> B) <-> (!A | B)"></label>');
      el.form.querySelector('button').textContent = 'Build table';
      function run() {
        var t;
        try { t = T.parseBool(el.form.s.value); } catch (e) { el.msg.textContent = e.message; el.out.innerHTML = ''; return; }
        var ones = t.rows.filter(function (r) { return r.out; }).length;
        el.msg.textContent = ones === t.rows.length ? 'Tautology: true in every row.' : !ones ? 'Contradiction: false in every row.' : 'Contingent: true in ' + ones + ' of ' + t.rows.length + ' rows.';
        el.out.innerHTML = '<div class="table-wrap"><table class="table tf-truth"><thead><tr>' + t.vars.map(function (v) { return '<th scope="col">' + v + '</th>'; }).join('') + '<th scope="col">Result</th></tr></thead><tbody>' +
          t.rows.map(function (r) { return '<tr' + (r.out ? ' class="is-true"' : '') + '>' + t.vars.map(function (v) { return '<td>' + +r.v[v] + '</td>'; }).join('') + '<td>' + +r.out + '</td></tr>'; }).join('') + '</tbody></table></div>';
      }
      el.form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
      run();
      return {};
    }
  };
})();
