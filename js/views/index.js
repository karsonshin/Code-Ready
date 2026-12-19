/* Offer Ready: Concept index (#/index, #/index/:id) and Compare (#/compare, #/compare/a~b~c). Built for quick lookup:
   every term has a plain definition, an analogy and a tiny example; compare puts related terms side by side with their trade-offs.
   Data and engine: data/index/*.js and js/index.js. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc, X = OR.idx;
  function cats() { var c = {}; X.all().forEach(function (e) { c[e.cat] = (c[e.cat] || 0) + 1; }); return Object.keys(c).sort(); }
  function link(id) { var e = X.get(id); return e ? '<a class="chip" href="#/index/' + id + '">' + esc(e.term) + '</a>' : ''; }
  function cmpHref(ids) { return '#/compare/' + ids.join('~'); }

  function rowHTML(e) {
    return '<li class="ix-row" id="t-' + e.id + '"><div class="ix-row-head"><a class="ix-term" href="#/index/' + e.id + '">' + esc(e.term) + '</a><span class="ix-cat">' + esc(e.cat) + '</span>' +
      '<a class="ix-cmp" href="' + cmpHref([e.id]) + '" aria-label="Compare ' + esc(e.term) + ' with related terms">Compare</a></div>' +
      '<p class="ix-def">' + OR.inline(e.def) + '</p><p class="ix-ana"><span>Analogy:</span> ' + OR.inline(e.analogy) + '</p></li>';
  }

  function renderList(main, ctx) {
    var q = ctx.query.q || '', cat = ctx.query.cat || '', all = X.all();
    main.innerHTML = '<div class="page ix"><div class="page-head"><div><h1 class="page-title display">Concept index</h1><p class="page-lede">Look up any term: a plain definition, an analogy, a tiny example. <strong class="num">' + all.length + '</strong> terms. Use <strong>Compare</strong> to see related ideas side by side.</p></div>' +
      '<a class="btn" href="#/compare">' + OR.icon('columns', 'icon-sm') + 'Compare terms</a></div>' +
      '<div class="ix-search"><label class="sr-only" for="ix-q">Search the index</label><input class="input" id="ix-q" type="search" placeholder="Search a term, e.g. group by, mutex, lakehouse" autocomplete="off" value="' + esc(q) + '"></div>' +
      '<div class="al-cats" id="ix-cats" role="group" aria-label="Category"><button class="chip" type="button" data-cat="" aria-pressed="' + !cat + '">All</button>' + cats().map(function (c) { return '<button class="chip" type="button" data-cat="' + esc(c) + '" aria-pressed="' + (cat === c) + '">' + esc(c) + '</button>'; }).join('') + '</div>' +
      '<p class="faint" id="ix-count" aria-live="polite"></p><ul class="ix-list" id="ix-list"></ul></div>';
    var input = OR.$('#ix-q', main), listEl = OR.$('#ix-list', main), count = OR.$('#ix-count', main);
    function paint() {
      var res = X.find(input.value); if (cat) res = res.filter(function (e) { return e.cat === cat; });
      count.textContent = res.length + (res.length === 1 ? ' term' : ' terms');
      var html = '', last = '';
      res.slice(0, 400).forEach(function (e) {
        var L = input.value.trim() ? '' : e.term.charAt(0).toUpperCase();
        if (L !== last && L) { html += '<li class="ix-letter" aria-hidden="true">' + esc(L) + '</li>'; last = L; }
        html += rowHTML(e);
      });
      listEl.innerHTML = html || '<li class="empty"><p>Nothing matches “' + esc(input.value) + '”. Try a shorter word, or ask the AI tutor.</p></li>';
      OR.setQuery({ q: input.value.trim(), cat: cat });
    }
    input.addEventListener('input', paint);
    OR.$('#ix-cats', main).addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat;
      OR.$$('#ix-cats .chip', main).forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.cat === cat)); }); paint();
    });
    paint();
  }

  function renderTerm(main, e) {
    var rel = X.related(e.id), sets = X.setsWith(e.id);
    main.innerHTML = '<div class="page ix ix-one"><nav class="crumbs" aria-label="Breadcrumb"><a href="#/index">Concept index</a> <span aria-hidden="true">/</span> <span>' + esc(e.cat) + '</span></nav>' +
      '<h1 class="page-title display">' + esc(e.term) + '</h1>' + (e.aka.length ? '<p class="faint">Also called: ' + e.aka.map(esc).join(', ') + '</p>' : '') +
      '<section class="ix-card"><h2>In plain words</h2><p>' + OR.inline(e.def) + '</p></section>' +
      '<section class="ix-card ix-card-ana"><h2>Analogy</h2><p>' + OR.inline(e.analogy) + '</p></section>' +
      (e.ex ? '<section class="ix-card"><h2>Tiny example</h2><p>' + OR.inline(e.ex) + '</p></section>' : '') +
      (rel.length ? '<section class="ix-card"><h2>Compare with</h2><div class="al-cats">' + rel.map(function (id) { return '<a class="chip" href="' + cmpHref([e.id, id]) + '">' + esc(e.term) + ' vs ' + esc(X.get(id).term) + '</a>'; }).join('') + '</div>' +
        (sets.length ? '<p class="faint">Full trade-off tables: ' + sets.map(function (s) { return '<a href="' + cmpHref(s.items) + '">' + esc(s.title) + '</a>'; }).join(' · ') + '</p>' : '') + '</section>' : '') +
      (e.see ? '<p><a class="btn" href="' + esc(e.see) + '">' + OR.icon('chevron-right', 'icon-sm') + 'Learn it properly</a></p>' : '') + '</div>';
  }

  OR.views.index = {
    title: function (ctx) { var e = ctx.params.id && X.get(ctx.params.id); return e ? e.term : 'Concept index'; },
    render: function (main, ctx) {
      if (!ctx.params.id) return renderList(main, ctx);
      var e = X.get(ctx.params.id);
      if (!e) { main.innerHTML = '<div class="page empty"><h1 class="empty-title display">No term called “' + esc(ctx.params.id) + '”</h1><a class="btn btn-primary" href="#/index">Open the index</a></div>'; return; }
      renderTerm(main, e);
    }
  };

  OR.views.compare = {
    title: function () { return 'Compare'; },
    render: function (main, ctx) {
      var ids = (ctx.params.ids || '').split('~').filter(function (i) { return X.get(i); }).slice(0, 4);
      var sugg = ids.length ? ids.reduce(function (acc, id) { return acc.concat(X.related(id)); }, []).filter(function (i, k, a) { return ids.indexOf(i) < 0 && a.indexOf(i) === k; }).slice(0, 14) : [];
      var sets = X.sets();
      main.innerHTML = '<div class="page ix cmp-page"><div class="page-head"><div><h1 class="page-title display">Compare</h1><p class="page-lede">Pick two to four related terms to see what each means and when to choose which. Try GROUP BY, HAVING and WHERE, or data lake and data warehouse.</p></div><a class="btn" href="#/index">' + OR.icon('search', 'icon-sm') + 'Concept index</a></div>' +
        '<div class="cmp-pick"><div class="al-cats" id="cmp-chosen" aria-label="Chosen terms">' + (ids.length ? ids.map(function (id) { return '<span class="chip cmp-chosen">' + esc(X.get(id).term) + ' <button type="button" class="cmp-x" data-rm="' + id + '" aria-label="Remove ' + esc(X.get(id).term) + '">×</button></span>'; }).join('') : '<span class="faint">Nothing chosen yet.</span>') + '</div>' +
        (ids.length < 4 ? '<label class="sr-only" for="cmp-q">Add a term</label><input class="input" id="cmp-q" type="search" placeholder="Add a term to compare…" autocomplete="off"><ul class="cmp-hits" id="cmp-hits"></ul>' : '') +
        (sugg.length ? '<p class="faint">Related terms. Tap to add:</p><div class="al-cats">' + sugg.map(function (i) { return '<button class="chip" type="button" data-add="' + i + '">+ ' + esc(X.get(i).term) + '</button>'; }).join('') + '</div>' : '') + '</div>' +
        (ids.length >= 2 ? '<section aria-label="Comparison">' + X.compareHTML(ids) + '</section>' :
          '<h2 class="section-title">Ready-made comparisons</h2><div class="csf-grid-cards">' + sets.map(function (s) { return '<a class="csf-card" href="' + cmpHref(s.items) + '"><span class="csf-card-body"><strong class="csf-card-title">' + esc(s.title) + '</strong><span class="csf-card-meta">' + s.items.map(function (i) { return esc(X.get(i) ? X.get(i).term : i); }).join(' · ') + '</span></span></a>'; }).join('') + '</div>') + '</div>';
      function go(list) { OR.go(list.length ? cmpHref(list) : '#/compare'); }
      main.addEventListener('click', function (e) {
        var rm = e.target.closest('[data-rm]'), add = e.target.closest('[data-add]');
        if (rm) go(ids.filter(function (i) { return i !== rm.dataset.rm; }));
        else if (add) go(ids.concat([add.dataset.add]));
      });
      var q = OR.$('#cmp-q', main), hits = OR.$('#cmp-hits', main);
      if (q) q.addEventListener('input', function () {
        var r = q.value.trim() ? X.find(q.value, 8).filter(function (e) { return ids.indexOf(e.id) < 0; }) : [];
        hits.innerHTML = r.map(function (e) { return '<li><button type="button" class="btn btn-sm btn-ghost" data-add="' + e.id + '">+ ' + esc(e.term) + ' <span class="faint">' + esc(e.cat) + '</span></button></li>'; }).join('');
      });
    }
  };

  OR.addSearch(function () {
    var out = [{ group: 'Concept index', title: 'Concept index', sub: 'Look up any term', icon: 'search', href: '#/index', keywords: 'dictionary glossary definition word bank analogy' }, { group: 'Concept index', title: 'Compare terms', sub: 'Side by side, with trade-offs', icon: 'columns', href: '#/compare', keywords: 'versus vs difference' }];
    X.all().forEach(function (e) { out.push({ group: 'Concept index', title: e.term, sub: e.cat + ': ' + e.def.slice(0, 80), icon: 'search', href: '#/index/' + e.id, keywords: e.aka.join(' ') }); });
    return out;
  });
})();
