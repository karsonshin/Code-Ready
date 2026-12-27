/* Code Ready: Surprise me (problem picker), skill map and year in review. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;
  function solved(st, lc) { return OR.isSolved((st.problems[lc] || {}).status); }

  /* ---------- Surprise me ---------- */
  var MINUTES = { '15': ['Easy'], '30': ['Easy', 'Medium'], '45': ['Medium'], '60': ['Medium', 'Hard'] };
  OR.surpriseMe = function () {
    var topics = OR.curriculum.filter(function (t) { return OR.problems.some(function (p) { return p.topic === t.id; }); });
    var picked = { topic: '', diff: '', min: '' };
    var sel = function (id, label, opts) { return '<div class="field"><label class="field-label" for="sm-' + id + '">' + label + '</label><select class="select" id="sm-' + id + '" data-sm="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '">' + esc(o[1]) + '</option>'; }).join('') + '</select></div>'; };
    var html = '<div class="stack-4" style="margin-top:12px">' + sel('topic', 'Topic', [['', 'Any topic']].concat(topics.map(function (t) { return [t.id, t.title]; }))) +
      sel('diff', 'Difficulty', [['', 'Any'], ['Easy', 'Easy'], ['Medium', 'Medium'], ['Hard', 'Hard']]) +
      sel('min', 'Time you have', [['', 'No limit'], ['15', '15 minutes'], ['30', '30 minutes'], ['45', '45 minutes'], ['60', 'An hour']]) + '</div>';
    var watch = function (e) { var s = e.target.closest('[data-sm]'); if (s) picked[s.dataset.sm] = s.value; };
    document.addEventListener('change', watch);
    OR.dialog({ title: 'Surprise me', html: html, buttons: [{ label: 'Cancel', value: 'cancel' }, { label: 'Pick one', value: 'ok', primary: true }] }).then(function (v) {
      document.removeEventListener('change', watch);
      if (v !== 'ok') return;
      var st = OR.store.get(), pool = OR.problems.filter(function (p) {
        return !p.premium && !solved(st, p.lc) && (!picked.topic || p.topic === picked.topic) && (!picked.diff || p.difficulty === picked.diff) && (!picked.min || MINUTES[picked.min].indexOf(p.difficulty) >= 0);
      });
      if (!pool.length) return OR.toast('No unsolved problem matches that. Loosen a filter.', { tone: 'info' });
      OR.go('#/problem/' + pool[Math.floor(Math.random() * pool.length)].lc);
    });
  };

  /* ---------- Skill map: topics in rows by how many prerequisites sit above them ---------- */
  OR.skillMapHTML = function () {
    var st = OR.store.get(), by = {}, depth = {}, count = {};
    OR.curriculum.forEach(function (t) { by[t.id] = t; });
    function d(id) { if (depth[id] == null) { depth[id] = 0; depth[id] = Math.max.apply(null, [0].concat((by[id].prereqs || []).filter(function (p) { return by[p]; }).map(function (p) { return d(p) + 1; }))); } return depth[id]; }
    OR.problems.forEach(function (p) { var c = count[p.topic] = count[p.topic] || [0, 0]; c[1]++; if (solved(st, p.lc)) c[0]++; });
    var rows = [];
    OR.curriculum.forEach(function (t) { (rows[d(t.id)] = rows[d(t.id)] || []).push(t); });
    return '<p class="muted section-note">Each topic lights up as you solve its problems. Lines run from a topic to what it unlocks.</p><div class="sm" id="skill-map"><svg aria-hidden="true"></svg>' +
      rows.map(function (row) {
        return '<div class="sm-row">' + row.map(function (t) {
          var c = count[t.id] || [0, 0], f = c[1] ? c[0] / c[1] : 0, level = !c[0] ? 0 : f < 0.25 ? 1 : f < 0.6 ? 2 : 3;
          return '<a class="sm-node" data-l="' + level + '" data-id="' + t.id + '" data-pre="' + (t.prereqs || []).join(' ') + '" href="#/topic/' + t.id + '"><span>' + esc(t.title) + '</span><small class="num">' + c[0] + '/' + c[1] + '</small></a>';
        }).join('') + '</div>';
      }).join('') + '</div>';
  };
  OR.skillMapDraw = function () {
    var map = document.getElementById('skill-map'); if (!map) return function () {};
    function draw() {
      var base = map.getBoundingClientRect(), svg = map.querySelector('svg'), lines = '';
      OR.$$('.sm-node', map).forEach(function (n) {
        var b = n.getBoundingClientRect();
        (n.dataset.pre || '').split(' ').forEach(function (p) {
          var from = p && map.querySelector('[data-id="' + p + '"]'); if (!from) return;
          var a = from.getBoundingClientRect(), x1 = a.left + a.width / 2 - base.left, y1 = a.bottom - base.top, x2 = b.left + b.width / 2 - base.left, y2 = b.top - base.top;
          lines += '<path class="' + (from.dataset.l > 0 ? 'is-lit' : '') + '" d="M' + x1 + ' ' + y1 + 'C' + x1 + ' ' + (y1 + 20) + ' ' + x2 + ' ' + (y2 - 20) + ' ' + x2 + ' ' + y2 + '"/>';
        });
      });
      svg.setAttribute('viewBox', '0 0 ' + base.width + ' ' + base.height); svg.innerHTML = lines;
    }
    requestAnimationFrame(draw); window.addEventListener('resize', draw);
    return function () { window.removeEventListener('resize', draw); };
  };

  /* ---------- Year in review: a card drawn on a canvas, shared or downloaded ---------- */
  function stats(year) {
    var st = OR.store.get(), y = String(year), topics = {}, n = 0, min = 0, days = 0;
    OR.problems.forEach(function (p) { var r = st.problems[p.lc] || {}; if (solved(st, p.lc) && String(r.solvedAt || '').indexOf(y) === 0) { n++; topics[p.topic] = (topics[p.topic] || 0) + 1; } });
    Object.keys(st.activity).forEach(function (d) { var a = st.activity[d]; if (d.indexOf(y) === 0 && (a.min || a.solved || a.cards || a.quiz)) { days++; min += a.min || 0; } });
    var top = Object.keys(topics).sort(function (a, b) { return topics[b] - topics[a]; }).slice(0, 3).map(function (id) { return (OR.topicMeta(id) || {}).title + ' (' + topics[id] + ')'; });
    return { solved: n, hours: Math.round(min / 60), days: days, streak: OR.dailyCodingStats ? OR.dailyCodingStats().best : 0, top: top };
  }
  OR.yearInReview = function () {
    var year = +OR.today().slice(0, 4), s = stats(year), c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
    var g = c.getContext('2d');
    g.fillStyle = '#14161c'; g.fillRect(0, 0, 1080, 1350); g.fillStyle = '#5b6cff'; g.fillRect(0, 0, 1080, 16);
    function text(t, x, y, size, color, weight) { g.fillStyle = color || '#fff'; g.font = (weight || 700) + ' ' + size + 'px system-ui, sans-serif'; g.fillText(t, x, y, 1080 - x - 60); }
    text('Code Ready', 80, 130, 40, '#9aa3b5', 600); text(year + ' in review', 80, 230, 88);
    [[s.solved, 'problems solved'], [s.days, 'days studied'], [s.hours, 'hours logged'], [s.streak, 'best daily streak']].forEach(function (r, i) {
      var x = 80 + (i % 2) * 480, y = 450 + Math.floor(i / 2) * 260; text(String(r[0]), x, y, 140, '#8b97ff'); text(r[1], x, y + 60, 36, '#9aa3b5', 500);
    });
    text('Strongest topics', 80, 1010, 44);
    (s.top.length ? s.top : ['Solve a problem to fill this in']).forEach(function (t, i) { text(t, 80, 1090 + i * 70, 40, '#d6daf0', 500); });
    var url = c.toDataURL('image/png');
    OR.dialog({ title: year + ' in review', html: '<img class="yr-img" src="' + url + '" alt="' + esc(s.solved + ' problems solved, ' + s.days + ' days studied, ' + s.hours + ' hours, best streak ' + s.streak) + '">', buttons: [{ label: 'Close', value: 'cancel' }, { label: navigator.share ? 'Share' : 'Download', value: 'ok', primary: true }] }).then(function (v) {
      if (v !== 'ok') return;
      function download() { var a = document.createElement('a'); a.href = url; a.download = 'code-ready-' + year + '.png'; document.body.appendChild(a); a.click(); a.remove(); }
      c.toBlob(function (blob) {
        var file = new File([blob], 'code-ready-' + year + '.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: year + ' in review' }).catch(function () { /* cancelled */ });
        else download();
      });
    });
  };
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('[data-surprise]')) OR.surpriseMe();
    else if (e.target.closest('[data-year]')) OR.yearInReview();
  });
})();
