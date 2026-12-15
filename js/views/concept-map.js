/* Offer Ready: interactive map of lesson and track relationships. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;
  var CROSS = {
    'cs:os': ['topic:bits', 'topic:big-o', 'gened:hardware-electrical'],
    'cs:concurrency': ['topic:design-ds', 'topic:big-o', 'cs:os'],
    'cs:networking': ['cs:modern-infra', 'gened:hardware-electrical'],
    'cs:databases': ['topic:hashing-internals', 'gened:math-logic'],
    'cs:databases-deep': ['cs:databases', 'topic:hashing-internals'],
    'cs:data-engineering': ['cs:data-modeling', 'cs:sql-data', 'gened:stats-data'],
    'cs:data-modeling': ['cs:databases', 'cs:sql-data', 'gened:stats-data'],
    'cs:sql-data': ['cs:databases', 'gened:stats-data'],
    'cs:python-data': ['cs:data-engineering', 'cs:data-science'],
    'cs:spark': ['cs:data-engineering', 'cs:python-data', 'cs:data-science'],
    'cs:data-science': ['gened:stats-data', 'gened:math-quantitative', 'cs:python-data'],
    'cs:ai-engineering': ['cs:data-science', 'gened:stats-data'],
    'cs:modern-infra': ['cs:os', 'cs:networking', 'gened:hardware-electrical'],
    'gened:math-logic': ['cs:sql-data', 'topic:graphs'],
    'gened:math-quantitative': ['cs:data-science', 'cs:python-data'],
    'gened:stats-data': ['cs:data-science', 'cs:data-engineering'],
    'gened:hardware-electrical': ['cs:os', 'cs:modern-infra', 'topic:bits'],
    'gened:hci-psychology': ['topic:design-ds', 'cs:modern-infra'],
    'gened:physics-computing': ['cs:os', 'topic:big-o'],
    'gened:digital-media-games': ['topic:queues', 'cs:os'],
    'gened:economics-finance': ['cs:data-science', 'cs:data-engineering'],
    'cert:databricks-de-associate': ['cs:data-engineering', 'cs:spark', 'cs:databases'],
    'cert:dp-700': ['cs:data-engineering', 'cs:data-science', 'cs:spark']
  };
  function nodes() {
    var out = [];
    (OR.curriculum || []).forEach(function (x) { out.push({ key: 'topic:' + x.id, kind: 'DSA topics', title: x.title, href: '#/topic/' + x.id, blurb: x.blurb, connects: (x.prereqs || []).map(function (id) { return 'topic:' + id; }) }); });
    (OR.cs || []).forEach(function (x) { out.push({ key: 'cs:' + x.id, kind: 'CS fundamentals', title: x.title, href: '#/cs/' + x.id, blurb: x.blurb }); });
    (OR.certs || []).forEach(function (x) { out.push({ key: 'cert:' + x.id, kind: 'Certifications', title: x.title, href: '#/certs/' + x.id, blurb: x.blurb }); });
    (OR.skills || []).forEach(function (x) { out.push({ key: 'skill:' + x.id, kind: 'My stack', title: x.title, href: '#/skills/' + x.id, blurb: x.blurb }); });
    (OR.gened || []).forEach(function (x) { out.push({ key: 'gened:' + x.id, kind: 'General Education', title: x.title, href: '#/general-education/' + x.id, blurb: x.blurb, connects: (x.connects || []).slice() }); });
    out.forEach(function (x) { x.connects = (x.connects || []).concat(CROSS[x.key] || []).filter(function (key, i, a) { return key !== x.key && a.indexOf(key) === i; }); });
    return out;
  }
  function completed(node) {
    if (node.key.indexOf('topic:') === 0) return !!(OR.store.get().topics[node.key.slice(6)] || {}).done;
    return OR.learningTools.done(node.key);
  }
  function render(main) {
    var all = nodes(), state = { group: '', status: 'all', query: '' };
    var byKey = {};
    all.forEach(function (x) { byKey[x.key] = x; });
    all.forEach(function (x) {
      x.connects = x.connects.filter(function (key) { return !!byKey[key]; });
      all.forEach(function (other) { if (other.connects.indexOf(x.key) >= 0 && x.connects.indexOf(other.key) < 0) x.connects.push(other.key); });
    });
    main.innerHTML = '<div class="page concept-map"><div class="page-head"><div><p class="eyebrow">Your learning, connected</p><h1 class="page-title display">Concept map</h1>' +
      '<p class="page-lede">Follow the links between foundations, CS tracks, interview patterns, and certifications. Completed lessons light up as you go; prerequisites and related links are based on the curriculum.</p></div>' +
      '<a class="btn" href="#/general-education">' + OR.icon('library', 'icon-sm') + 'General Education</a></div>' +
      '<div class="concept-summary" data-map-summary></div><div class="learn-index-tools"><label class="al-search"><span class="sr-only">Search the concept map</span>' + OR.icon('search', 'icon-sm') + '<input class="input" type="search" data-map-query placeholder="Search any lesson or track"></label>' +
      '<label class="field-label">Area <select class="select select-sm" data-map-group><option value="">All areas</option>' + Array.from(new Set(all.map(function (x) { return x.kind; })).values()).map(function (g) { return '<option value="' + esc(g) + '">' + esc(g) + '</option>'; }).join('') + '</select></label>' +
      '<label class="field-label">Completion <select class="select select-sm" data-map-status><option value="all">All</option><option value="todo">Not completed</option><option value="done">Completed</option></select></label></div>' +
      '<div data-map-groups></div></div>';
    var root = main.firstChild;
    function paint() {
      var words = state.query.toLowerCase().split(/\s+/).filter(Boolean), doneN = all.filter(completed).length;
      var shown = all.filter(function (x) {
        return (!state.group || state.group === x.kind) &&
          (state.status === 'all' || (state.status === 'done') === completed(x)) &&
          words.every(function (w) { return (x.title + ' ' + x.blurb + ' ' + x.kind).toLowerCase().indexOf(w) >= 0; });
      });
      OR.$('[data-map-summary]', root).innerHTML = '<strong>' + doneN + ' / ' + all.length + ' lessons completed</strong><span>Every card is a lesson or guide. Select a connected concept to follow its route.</span>';
      var groups = [];
      shown.forEach(function (x) { if (groups.indexOf(x.kind) < 0) groups.push(x.kind); });
      OR.$('[data-map-groups]', root).innerHTML = shown.length ? groups.map(function (g) {
        var group = shown.filter(function (x) { return x.kind === g; });
        return '<section class="map-group"><h2 class="section-title">' + esc(g) + ' <span class="faint">' + group.length + '</span></h2><div class="map-grid">' +
          group.map(function (x) {
            var isDone = completed(x), connected = x.connects.map(function (k) {
              var n = byKey[k]; return n ? '<a class="chip" href="' + n.href + '">' + esc(n.title) + '</a>' : '';
            }).filter(Boolean);
            return '<article class="map-node' + (isDone ? ' is-done' : '') + '"><div class="map-node-head"><span class="chip">' + esc(x.kind) + '</span><span class="map-state">' +
              (isDone ? OR.icon('check', 'icon-sm') + 'Completed' : 'Not completed') + '</span></div><h3><a href="' + x.href + '">' + esc(x.title) + '</a></h3><p>' + esc(x.blurb || '') + '</p>' +
              '<div class="map-links"><span class="faint">Connects to</span>' + (connected.length ? connected.join('') : '<span class="faint">No prerequisite links are recorded for this lesson yet.</span>') + '</div></article>';
          }).join('') + '</div></section>';
      }).join('') : '<p class="muted">No concepts match those filters.</p>';
    }
    OR.$('[data-map-query]', root).addEventListener('input', OR.debounce(function (e) { state.query = e.target.value.trim(); paint(); }, 120));
    OR.$('[data-map-group]', root).addEventListener('change', function (e) { state.group = e.target.value; paint(); });
    OR.$('[data-map-status]', root).addEventListener('change', function (e) { state.status = e.target.value; paint(); });
    paint();
  }
  OR.views.conceptMap = { title: function () { return 'Concept map'; }, render: render };
  OR.addSearch(function () {
    return [{ group: 'Learn', title: 'Concept map', sub: 'How your lessons connect', icon: 'grid', href: '#/concept-map', keywords: 'map connections prerequisites progress' }];
  });
})();
