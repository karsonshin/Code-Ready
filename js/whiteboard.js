/* Code Ready: notepad + whiteboard (OR.whiteboard). A notepad tab (text, autosaved) and a drawing board with pen, highlighter, line, arrow,
   rectangle, ellipse, text, eraser (removes whole strokes), colors, sizes, undo, redo and clear. Strokes are kept as vectors in
   drafts[key], so they survive a reload and stay sharp at any size. */
(function () {
  'use strict';
  var OR = window.OR;
  var TOOLS = [['pen', 'Pen', 'edit'], ['hl', 'Highlighter', 'bulb'], ['line', 'Line', 'step-fwd'], ['arrow', 'Arrow', 'arrow-right'], ['rect', 'Rectangle', 'grid'], ['ellipse', 'Ellipse', 'target'], ['text', 'Text', 'file'], ['erase', 'Eraser', 'trash']];
  var COLORS = ['#1a1a1a', '#e5484d', '#2f6fed', '#2e9d5b', '#d98b00', '#8e4ec6'];

  OR.whiteboard = function (host, o) {
    var key = o.key, saved = OR.store.get().drafts[key] || {}, strokes = saved.strokes || [], redo = [], tool = 'pen', color = COLORS[0], size = 3, cur = null, tab = saved.tab || 'board';
    host.innerHTML = '<div class="wb"><div class="wb-tabs seg" role="group" aria-label="Notepad or board"><button type="button" data-tab="board">Whiteboard</button><button type="button" data-tab="notes">Notepad</button></div>' +
      '<div class="wb-pane" data-pane="board"><div class="wb-bar" role="toolbar" aria-label="Drawing tools">' +
      TOOLS.map(function (t) { return '<button type="button" class="icon-btn wb-tool" data-tool="' + t[0] + '" title="' + t[1] + '" aria-label="' + t[1] + '" aria-pressed="false">' + (t[0] === 'text' ? '<b class="wb-T">T</b>' : t[0] === 'rect' ? '<span class="wb-sh wb-rect"></span>' : t[0] === 'ellipse' ? '<span class="wb-sh wb-ell"></span>' : t[0] === 'line' ? '<span class="wb-sh wb-ln"></span>' : t[0] === 'hl' ? '<span class="wb-sh wb-hl"></span>' : OR.icon(t[2], 'icon-sm')) + '</button>'; }).join('') +
      '<span class="wb-sep"></span>' + COLORS.map(function (c) { return '<button type="button" class="wb-color" data-color="' + c + '" style="background:' + c + '" aria-label="Color ' + c + '" aria-pressed="false"></button>'; }).join('') +
      '<label class="wb-size"><span class="sr-only">Stroke size</span><input type="range" min="1" max="12" value="3" data-size></label><span class="wb-sep"></span>' +
      '<button type="button" class="icon-btn" data-undo title="Undo (Ctrl Z)" aria-label="Undo">' + OR.icon('reset', 'icon-sm') + '</button>' +
      '<button type="button" class="icon-btn wb-redo" data-redo title="Redo (Ctrl Shift Z)" aria-label="Redo">' + OR.icon('reset', 'icon-sm') + '</button>' +
      '<button type="button" class="btn btn-sm btn-ghost" data-clear>Clear</button></div><canvas class="wb-canvas" height="320" aria-label="Whiteboard: draw with a mouse, finger or pen"></canvas></div>' +
      '<div class="wb-pane" data-pane="notes" hidden><textarea class="textarea wb-notes" rows="12" placeholder="Examples, constraints, edge cases, the approach in your own words…" aria-label="Notepad"></textarea></div></div>';
    var cv = OR.$('.wb-canvas', host), ctx = cv.getContext('2d'), notes = OR.$('.wb-notes', host), dpr = Math.max(1, window.devicePixelRatio || 1);
    notes.value = saved.notes || '';
    var persist = OR.debounce(function () { OR.store.update(function (s) { s.drafts[key] = { strokes: strokes.slice(-400), notes: notes.value, tab: tab, at: Date.now() }; }); }, 500);
    function dark() { var t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
    function ink(c) { return c === '#1a1a1a' && dark() ? '#f2f2f2' : c; }
    function fit() { var w = cv.clientWidth || 600; cv.width = Math.round(w * dpr); cv.height = Math.round(320 * dpr); draw(); }
    function pt(e) { var r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 10) / 10, Math.round((e.clientY - r.top) * 10) / 10]; }
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      strokes.concat(cur ? [cur] : []).forEach(function (s) {
        ctx.save(); ctx.strokeStyle = s.k === 'hl' ? s.c : ink(s.c); ctx.fillStyle = ink(s.c); ctx.lineWidth = s.k === 'hl' ? s.w * 4 : s.w; ctx.globalAlpha = s.k === 'hl' ? 0.3 : 1;
        var p = s.p, a = p[0], b = p[p.length - 1];
        if (s.k === 'pen' || s.k === 'hl') { ctx.beginPath(); ctx.moveTo(a[0], a[1]); for (var i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); if (p.length === 1) ctx.lineTo(a[0] + .1, a[1]); ctx.stroke(); }
        else if (s.k === 'line' || s.k === 'arrow') {
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          if (s.k === 'arrow') { var ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = 10 + s.w * 2; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] - L * Math.cos(ang - .4), b[1] - L * Math.sin(ang - .4)); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] - L * Math.cos(ang + .4), b[1] - L * Math.sin(ang + .4)); ctx.stroke(); }
        }
        else if (s.k === 'rect') ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
        else if (s.k === 'ellipse') { ctx.beginPath(); ctx.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2 || 1, Math.abs(b[1] - a[1]) / 2 || 1, 0, 0, 7); ctx.stroke(); }
        else if (s.k === 'text') { ctx.font = '600 ' + (12 + s.w * 2) + 'px ui-sans-serif, system-ui, sans-serif'; ctx.fillText(s.t, a[0], a[1]); }
        ctx.restore();
      });
    }
    function near(s, x, y, r) {
      var p = s.p, k;
      if (s.k === 'text') return Math.abs(p[0][0] - x) < s.t.length * 7 && Math.abs(p[0][1] - y) < 16;
      if (s.k === 'rect' || s.k === 'ellipse') { var x0 = Math.min(p[0][0], p[1][0]) - r, x1 = Math.max(p[0][0], p[1][0]) + r, y0 = Math.min(p[0][1], p[1][1]) - r, y1 = Math.max(p[0][1], p[1][1]) + r; return x >= x0 && x <= x1 && y >= y0 && y <= y1; }
      var q = p.length === 2 || s.k === 'line' || s.k === 'arrow' ? [p[0], p[p.length - 1]] : p;
      for (k = 0; k < q.length; k++) { if (Math.hypot(q[k][0] - x, q[k][1] - y) < r) return true; if (k && (s.k === 'line' || s.k === 'arrow' || q.length > 1)) { var m = [(q[k][0] + q[k - 1][0]) / 2, (q[k][1] + q[k - 1][1]) / 2]; if (Math.hypot(m[0] - x, m[1] - y) < r) return true; } }
      return false;
    }
    function erase(x, y) { var n = strokes.length; strokes = strokes.filter(function (s) { return !near(s, x, y, 10); }); if (strokes.length !== n) { redo = []; draw(); persist(); } }
    cv.addEventListener('pointerdown', function (e) {
      e.preventDefault(); cv.setPointerCapture(e.pointerId); var p = pt(e);
      if (tool === 'erase') { cur = { erase: 1 }; erase(p[0], p[1]); return; }
      if (tool === 'text') { var t = window.prompt('Text to place'); if (t) { strokes.push({ k: 'text', c: color, w: size, p: [p], t: t.slice(0, 80) }); redo = []; draw(); persist(); } return; }
      cur = { k: tool, c: color, w: size, p: [p] }; if (tool !== 'pen' && tool !== 'hl') cur.p.push(p);
    });
    cv.addEventListener('pointermove', function (e) {
      if (!cur) return; var p = pt(e);
      if (cur.erase) { erase(p[0], p[1]); return; }
      if (cur.k === 'pen' || cur.k === 'hl') cur.p.push(p); else cur.p[1] = p; draw();
    });
    function up() { if (!cur) return; if (!cur.erase) { strokes.push(cur); redo = []; } cur = null; draw(); persist(); sync(); }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    function sync() {
      OR.$$('[data-tool]', host).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.tool === tool)); });
      OR.$$('[data-color]', host).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.color === color)); });
      OR.$('[data-undo]', host).disabled = !strokes.length; OR.$('[data-redo]', host).disabled = !redo.length;
      OR.$$('[data-tab]', host).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.tab === tab)); });
      OR.$$('.wb-pane', host).forEach(function (p) { p.hidden = p.dataset.pane !== tab; });
    }
    function undo() { if (strokes.length) { redo.push(strokes.pop()); draw(); persist(); sync(); } }
    function redoIt() { if (redo.length) { strokes.push(redo.pop()); draw(); persist(); sync(); } }
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tool],[data-color],[data-undo],[data-redo],[data-clear],[data-tab]'); if (!b) return;
      if (b.dataset.tool) tool = b.dataset.tool; else if (b.dataset.color) { color = b.dataset.color; if (tool === 'erase') tool = 'pen'; }
      else if (b.hasAttribute('data-undo')) undo(); else if (b.hasAttribute('data-redo')) redoIt();
      else if (b.hasAttribute('data-clear')) { if (strokes.length) { OR.confirm({ title: 'Clear the whiteboard?', body: 'Everything drawn is removed. You can undo it once.', ok: 'Clear', danger: true }).then(function (y) { if (y) { redo = strokes.slice().reverse(); strokes = []; draw(); persist(); sync(); } }); } }
      else if (b.dataset.tab) { tab = b.dataset.tab; persist(); if (tab === 'board') fit(); }
      sync();
    });
    OR.$('[data-size]', host).addEventListener('input', function (e) { size = +e.target.value; });
    notes.addEventListener('input', persist);
    host.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && e.target !== notes) { e.preventDefault(); e.shiftKey ? redoIt() : undo(); }
    });
    var ro = window.ResizeObserver ? new ResizeObserver(function () { if (tab === 'board') fit(); }) : null; if (ro) ro.observe(cv); fit(); sync();
    return { destroy: function () { if (ro) ro.disconnect(); }, undo: undo, redo: redoIt };
  };
})();
