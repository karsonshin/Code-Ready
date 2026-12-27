/* Code Ready: CS Master (#/cs-master). One long page with the minimum a CS major, software engineer, data engineer or AI/ML engineer
   needs to know, by topic: definitions, analogies, tables, algorithms, trade-offs and tips. Content: data/master/*.js (OR.master).
   Each section: { id, order, title, roles: 'cs swe de ml', body: markdown, deeper: [[label, href]] }. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;
  var ROLES = [['all', 'Everything'], ['cs', 'CS major'], ['swe', 'Software engineer'], ['de', 'Data engineer'], ['ml', 'AI / ML engineer']];
  function hard(id) { return (OR.masterHard || {})[id] || []; }
  function secs() { return (OR.master || []).slice().sort(function (a, b) { return a.order - b.order; }); }

  OR.views.csMaster = {
    title: function () { return 'CS Master'; },
    render: function (main, ctx) {
      var role = ROLES.some(function (r) { return r[0] === ctx.query.role; }) ? ctx.query.role : 'all', all = secs();
      main.innerHTML = '<div class="page master"><div class="page-head"><div><p class="eyebrow">Quick Learn, all in one place</p><h1 class="page-title display">CS Master</h1>' +
        '<p class="page-lede">The least you need to know about each core idea, with definitions, analogies, tables, algorithms and trade-offs, on one page. Pick your role to hide what you do not need. Unsure of a word? Open the <a href="#/index">concept index</a>.</p></div>' +
        '<a class="btn" href="#/learn">' + OR.icon('zap', 'icon-sm') + 'Back to Quick Learn</a></div>' +
        '<div class="al-cats" id="m-roles" role="group" aria-label="Show topics for">' + ROLES.map(function (r) { return '<button class="chip" type="button" data-role="' + r[0] + '" aria-pressed="' + (r[0] === role) + '">' + esc(r[1]) + '</button>'; }).join('') + '</div>' +
        '<div class="btn-row"><button class="btn btn-sm" type="button" data-hard-all aria-pressed="false">Open every explanation</button></div>' +
        '<div class="m-layout"><nav class="m-toc" aria-label="Topics"><ol id="m-toc">' + all.map(function (s, i) { return '<li data-roles="' + s.roles + '"><button type="button" data-go="' + s.id + '"><span class="num">' + (i + 1) + '</span> ' + esc(s.title) + '</button></li>'; }).join('') + '</ol></nav>' +
        '<div class="m-body">' + all.map(function (s, i) {
          return '<section class="m-sec" id="m-' + s.id + '" data-roles="' + s.roles + '" aria-labelledby="m-h-' + s.id + '"><header class="m-sec-head"><span class="bib-tag">' + String(i + 1).padStart(2, '0') + '</span><h2 id="m-h-' + s.id + '">' + esc(s.title) + '</h2>' +
            '<span class="m-roles">' + s.roles.split(' ').map(function (r) { return '<span class="ix-cat">' + esc((ROLES.filter(function (x) { return x[0] === r; })[0] || [0, r])[1]) + '</span>'; }).join('') + '</span></header>' +
            '<div class="prose m-prose">' + OR.md(s.body) + '</div>' +
            (hard(s.id).length ? '<div class="m-hards"><h3 class="m-hards-h">The hard parts, explained</h3>' + hard(s.id).map(function (h) { return '<details class="m-hard"><summary>' + esc(h[0]) + '</summary><div class="prose m-prose">' + OR.md(h[1]) + '</div></details>'; }).join('') + '</div>' : '') +
            ((s.deeper || []).length ? '<p class="m-deeper">Go deeper: ' + s.deeper.map(function (d) { return '<a href="' + esc(d[1]) + '">' + esc(d[0]) + '</a>'; }).join(' · ') + '</p>' : '') + '</section>';
        }).join('') + '</div></div></div>';
      function apply() {
        OR.$$('[data-roles]', main).forEach(function (el) { el.hidden = role !== 'all' && el.dataset.roles.split(' ').indexOf(role) < 0; });
        OR.$$('#m-roles .chip', main).forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.role === role)); });
      }
      apply();
      if (ctx.params && ctx.params.id) setTimeout(function () { var el = document.getElementById('m-' + ctx.params.id); if (el) { el.scrollIntoView({ block: 'start' }); el.classList.add('m-flash'); } }, 400);
      main.addEventListener('click', function (e) {
        var r = e.target.closest('[data-role]'), g = e.target.closest('[data-go]'), a = e.target.closest('[data-hard-all]');
        if (a) { var on = a.getAttribute('aria-pressed') !== 'true'; a.setAttribute('aria-pressed', String(on)); a.textContent = on ? 'Close every explanation' : 'Open every explanation'; OR.$$('.m-hard', main).forEach(function (d) { d.open = on; }); return; }
        if (r) { role = r.dataset.role; apply(); OR.setQuery({ role: role === 'all' ? '' : role }); }
        else if (g) { var el = document.getElementById('m-' + g.dataset.go); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      });
    }
  };

  OR.addSearch(function () {
    var out = [{ group: 'CS Master', title: 'CS Master', sub: 'Everything a CS / SWE / DE / ML engineer needs, on one page', icon: 'cpu', href: '#/cs-master', keywords: 'cheat sheet fundamentals overview all in one' }];
    secs().forEach(function (s) { out.push({ group: 'CS Master', title: s.title, sub: 'CS Master', icon: 'cpu', href: '#/cs-master/' + s.id, keywords: s.body.slice(0, 200) + ' ' + hard(s.id).map(function (h) { return h[0]; }).join(' ') }); });
    return out;
  });
})();
