/* Code Ready: tiny helper for visualizers that have "pick an option" controls (algorithm, strategy, setting) and a step player.
   OR.vizKit(id, { label, inputs, frames(vals) -> frames | error string, steps, paint(stage, frame, vals), facts(vals) -> html, presets, hint }).
   inputs: { k, label, type: 'select'|'text', options: [[value, label]], value }. Changing a select re-runs; text runs on submit. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;
  OR.vizKit = function (id, d) {
    OR.vizKit.defs[id] = d;
    OR.viz[id] = {
      frames: d.frames,
      mount: function (host, ctx) {
        var player = null, mark = (ctx && ctx.mark) || function () {};
        host.innerHTML = '<form class="va-input mv-form" novalidate><div class="mv-fields">' + d.inputs.map(function (f) {
          return '<label class="field-label">' + esc(f.label) + (f.type === 'select'
            ? '<select class="select" data-k="' + f.k + '">' + f.options.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(f.value) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'
            : '<input class="input mono" data-k="' + f.k + '" spellcheck="false" autocomplete="off" value="' + esc(f.value) + '">') + '</label>';
        }).join('') + '<button class="btn" type="submit">Run it</button></div>' +
          (d.presets ? '<p class="va-presets"><span class="faint">Try</span> ' + d.presets.map(function (p, i) { return '<button class="chip" type="button" data-p="' + i + '">' + esc(p[0]) + '</button>'; }).join('') + '</p>' : '') +
          (d.hint ? '<p class="faint">' + esc(d.hint) + '</p>' : '') + '</form><div class="va-player"></div><div class="mv-facts" aria-live="polite"></div>';
        var slot = OR.$('.va-player', host), facts = OR.$('.mv-facts', host);
        function vals() { var v = {}; OR.$$('[data-k]', host).forEach(function (el) { v[el.dataset.k] = el.value.trim(); }); return v; }
        function run() {
          if (player) player.destroy(); slot.innerHTML = '';
          var v = vals(), fr = d.frames(v);
          if (typeof fr === 'string') { slot.innerHTML = '<p class="muted">' + esc(fr) + '</p>'; facts.innerHTML = ''; return; }
          facts.innerHTML = d.facts ? d.facts(v) : '';
          player = OR.player(slot, { frames: fr, steps: d.steps || {}, label: d.label, paint: function (stage, f) { d.paint(stage, f, v); } });
        }
        OR.$('form', host).addEventListener('submit', function (e) { e.preventDefault(); run(); });
        host.addEventListener('change', function (e) { if (e.target.matches('select[data-k]')) run(); });
        host.addEventListener('click', function (e) {
          var b = e.target.closest('[data-p]'); if (!b) return; var p = d.presets[+b.dataset.p][1];
          Object.keys(p).forEach(function (k) { var el = OR.$('[data-k="' + k + '"]', host); if (el) el.value = p[k]; }); run();
        });
        var q = (location.hash.split('?')[1] || '').split('&'); q.forEach(function (kv) { var p = kv.split('='), el = p[0] && OR.$('[data-k="' + p[0] + '"]', host); if (el && p[1]) el.value = decodeURIComponent(p[1]); });
        run();
        return { destroy: function () { if (player) player.destroy(); mark(null); } };
      }
    };
  };
  OR.vizKit.defs = {};
  OR.vizKit.nums = function (t, max, lo, hi) {
    var a = String(t).split(/[\s,]+/).filter(Boolean).map(Number);
    if (!a.length || a.some(function (x) { return !isFinite(x) || x !== Math.round(x); })) return null;
    return a.slice(0, max).map(function (x) { return Math.max(lo, Math.min(hi, x)); });
  };
  OR.vizKit.facts = function (title, rows) {   // rows: [[label, text]]
    return '<aside class="vsum mv-fact"><p><strong>' + esc(title) + '</strong></p><dl class="mv-dl">' + rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl></aside>';
  };
})();
