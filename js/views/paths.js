/* Code Ready: role learning paths (#/paths, #/paths/:role). An ordered checklist per role over CS Master sections, comparisons and tracks
   (data/paths.js). A step is ticked by hand, or automatically once its Quick Learn bite is done. Ticks live in drafts.paths, so they are backed up. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;
  function put(fn) { OR.store.update(function (s) { s.drafts.paths = s.drafts.paths || {}; fn(s.drafts.paths); }); }
  function ticks(role) { return (OR.store.get().drafts.paths || {})[role] || {}; }
  function ql() { return OR.store.get().drafts.ql || {}; }
  function info(st) {
    var k = st[0], id = st[1], master, set, track;
    if (k === 'master') { master = (OR.master || []).filter(function (m) { return m.id === id; })[0]; return master && { title: master.title, kind: 'CS Master', deeper: master.deeper, href: '#/cs-master/' + id, bite: 'master-' + id }; }
    if (k === 'compare') { set = OR.idx.sets().filter(function (s) { return s.id === id; })[0]; return set && { title: set.title, kind: 'Compare', href: '#/compare/' + set.items.join('~'), bite: 'compare-' + id }; }
    if (k === 'theory') { track = (OR.theory || []).filter(function (t) { return t.id === id; })[0]; return track && { title: track.title, kind: 'Theory', href: '#/theory/' + id }; }
    if (k === 'link') return { title: st[2] || id, kind: 'Open', href: id };
    track = (OR.cs || []).filter(function (t) { return t.id === id; })[0]; return track && { title: track.title, kind: 'Track', href: '#/cs/' + id };
  }
  function steps(p) { return p.steps.map(function (s) { var i = info(s); return i && { key: s[0] + ':' + s[1], i: i, note: s[0] === 'link' ? (s[3] || '') : (s[2] || '') }; }).filter(Boolean); }
  function isDone(role, s) { return !!(ticks(role)[s.key] || (s.i.bite && (ql().done || {})[s.i.bite])); }
  function pct(p) { var l = steps(p), n = l.filter(function (s) { return isDone(p.id, s); }).length; return { n: n, total: l.length, pct: l.length ? Math.round(100 * n / l.length) : 0 }; }

  OR.views.paths = {
    title: function (ctx) { var p = (OR.paths || []).filter(function (x) { return x.id === ctx.params.role; })[0]; return p ? p.title + ' path' : 'Learning paths'; },
    render: function (main, ctx) {
      var all = OR.paths || [], p = all.filter(function (x) { return x.id === ctx.params.role; })[0];
      if (!ctx.params.role) {
        main.innerHTML = '<div class="page"><div class="page-head"><div><h1 class="page-title display">Learning paths</h1><p class="page-lede">An order to learn things in, for the job you are aiming at. Each step opens a short page; tick it when you are comfortable.</p></div></div><div class="pth-grid">' +
          all.map(function (x) { var c = pct(x); return '<a class="pth-card" href="#/paths/' + x.id + '"><h2>' + esc(x.title) + '</h2><p>' + esc(x.blurb) + '</p><div class="pth-bar" role="img" aria-label="' + c.pct + ' percent done"><span style="width:' + c.pct + '%"></span></div><span class="pth-meta">' + c.n + ' of ' + c.total + ' steps</span></a>'; }).join('') + '</div></div>';
        return;
      }
      if (!p) { main.innerHTML = '<div class="page empty"><h1 class="empty-title display">No such path</h1><a class="btn btn-primary" href="#/paths">All paths</a></div>'; return; }
      var list = steps(p), c = pct(p);
      main.innerHTML = '<div class="page"><nav class="crumbs" aria-label="Breadcrumb"><a href="#/paths">Learning paths</a></nav><div class="page-head"><div><h1 class="page-title display">' + esc(p.title) + '</h1><p class="page-lede">' + esc(p.blurb) + '</p></div></div>' + (p.does ? '<div class="pth-do"><p><strong>On the job:</strong> ' + esc(p.does) + '</p><p><strong>Tools you will meet:</strong> ' + esc(p.tools || '') + '</p></div>' : '') +
        '<div class="pth-bar" role="img" aria-label="' + c.pct + ' percent done"><span style="width:' + c.pct + '%"></span></div><p class="pth-meta" id="pth-count">' + c.n + ' of ' + c.total + ' steps</p>' +
        '<ol class="pth-steps">' + list.map(function (s, i) {
          var d = isDone(p.id, s), auto = s.i.bite && (ql().done || {})[s.i.bite];
          return '<li class="pth-step" data-done="' + d + '"><input type="checkbox" id="pth-' + i + '" data-key="' + s.key + '"' + (d ? ' checked' : '') + (auto ? ' disabled' : '') + ' aria-label="Mark done: ' + esc(s.i.title) + '"><div><a href="' + esc(s.i.href) + '">' + esc(s.i.title) + '</a>' + (s.note ? '<p class="pth-note">' + esc(s.note) + '</p>' : '') + (s.i.deeper && s.i.deeper.length ? '<p class="pth-note">Also read: ' + s.i.deeper.map(function (d) { return '<a href="' + esc(d[1]) + '">' + esc(d[0]) + '</a>'; }).join(' · ') + '</p>' : '') + '</div><span class="pth-kind">' + esc(s.i.kind) + '</span></li>';
        }).join('') + '</ol></div>';
      main.addEventListener('change', function (e) {
        var b = e.target.closest('input[data-key]'); if (!b) return;
        put(function (all2) { var r = all2[p.id] = all2[p.id] || {}; if (b.checked) r[b.dataset.key] = 1; else delete r[b.dataset.key]; });
        b.closest('.pth-step').dataset.done = b.checked;
        var k = pct(p); OR.$('#pth-count', main).textContent = k.n + ' of ' + k.total + ' steps'; OR.$('.pth-bar span', main).style.width = k.pct + '%';
      });
    }
  };
  OR.addSearch(function () { return [{ group: 'Learning paths', title: 'Learning paths', sub: 'CS, software, data and AI/ML roles', icon: 'roadmap', href: '#/paths', keywords: 'roadmap curriculum role order' }].concat((OR.paths || []).map(function (p) { return { group: 'Learning paths', title: p.title + ' path', sub: p.blurb, icon: 'roadmap', href: '#/paths/' + p.id }; })); });
})();
