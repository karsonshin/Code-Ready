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
    'cs:ai-foundations': ['cs:ai-engineering', 'cs:data-science', 'gened:stats-data', 'gened:math-quantitative'],
    'cs:ai-engineering': ['cs:ai-foundations', 'cs:data-science', 'gened:stats-data'],
    'cs:software-engineering': ['cs:programming-languages', 'cs:web-platform', 'cs:cybersecurity', 'cs:distributed-systems'],
    'cs:programming-languages': ['cs:software-engineering', 'cs:os', 'cs:ai-foundations'],
    'cs:web-platform': ['cs:networking', 'cs:cybersecurity', 'cs:distributed-systems'],
    'cs:cybersecurity': ['cs:web-platform', 'cs:cryptography', 'cs:software-engineering'],
    'cs:cryptography': ['cs:cybersecurity', 'cs:blockchain', 'cs:os'],
    'cs:blockchain': ['cs:cryptography', 'cs:distributed-systems'],
    'cs:distributed-systems': ['cs:networking', 'cs:databases', 'cs:concurrency', 'cs:blockchain'],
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
    (OR.resumeStack && OR.resumeStack.projects || []).forEach(function (x) {
      out.push({
        key: 'project:' + x.id,
        kind: 'Resume projects',
        title: x.title,
        href: '#/projects/' + x.id,
        blurb: x.what,
        connects: (x.termIds || []).map(function (id) { return 'skill:' + id; }).concat(x.connects || [])
      });
    });
    (OR.skills || []).forEach(function (x) {
      (x.usedIn || []).forEach(function (id) {
        var key = 'skill:' + x.id;
        var skill = out.filter(function (n) { return n.key === key; })[0];
        if (skill) skill.connects = (skill.connects || []).concat(['project:' + id]);
      });
    });
    out.forEach(function (x) { x.connects = (x.connects || []).concat(CROSS[x.key] || []).filter(function (key, i, a) { return key !== x.key && a.indexOf(key) === i; }); });
    return out;
  }
  function completed(node) {
    if (node.key.indexOf('topic:') === 0) return !!(OR.store.get().topics[node.key.slice(6)] || {}).done;
    return OR.learningTools.done(node.key);
  }
  var NODE_W = 190, NODE_H = 58, STEP_X = 212, STEP_Y = 80, VIEW_W = 1200, VIEW_H = 560;
  function layoutGraph(all) {
    var kinds = [], grouped = {};
    all.forEach(function (node) {
      if (!grouped[node.kind]) { grouped[node.kind] = []; kinds.push(node.kind); }
      grouped[node.kind].push(node);
    });
    var cols = 3, rows = Math.ceil(kinds.length / cols), colWidths = [0, 0, 0], rowHeights = [];
    kinds.forEach(function (kind, i) {
      var count = grouped[kind].length, nodeCols = Math.min(6, Math.max(2, Math.ceil(Math.sqrt(count * 1.3))));
      var nodeRows = Math.ceil(count / nodeCols), width = nodeCols * STEP_X + 40, height = nodeRows * STEP_Y + 70;
      grouped[kind]._layout = { cols: nodeCols, rows: nodeRows, width: width, height: height };
      colWidths[i % cols] = Math.max(colWidths[i % cols], width);
      rowHeights[Math.floor(i / cols)] = Math.max(rowHeights[Math.floor(i / cols)] || 0, height);
    });
    var colX = [], rowY = [], x = 70, y = 55;
    for (var c = 0; c < cols; c++) { colX[c] = x; x += colWidths[c] + 110; }
    for (var r = 0; r < rows; r++) { rowY[r] = y; y += rowHeights[r] + 110; }
    kinds.forEach(function (kind, i) {
      var list = grouped[kind], layout = list._layout, gx = colX[i % cols], gy = rowY[Math.floor(i / cols)];
      list.forEach(function (node, j) {
        node.x = gx + 20 + (j % layout.cols) * STEP_X;
        node.y = gy + 55 + Math.floor(j / layout.cols) * STEP_Y;
      });
      grouped[kind].x = gx;
      grouped[kind].y = gy;
    });
    return {
      kinds: kinds,
      groups: grouped,
      width: Math.max(VIEW_W, x + 20),
      height: Math.max(VIEW_H, y + 20)
    };
  }
  function shortTitle(title) { return title.length > 25 ? title.slice(0, 23) + '…' : title; }
  function render(main) {
    var all = nodes(), state = { group: '', status: 'all', query: '' };
    var byKey = {};
    all.forEach(function (x) { byKey[x.key] = x; });
    all.forEach(function (x) {
      x.connects = x.connects.filter(function (key) { return !!byKey[key]; });
      all.forEach(function (other) { if (other.connects.indexOf(x.key) >= 0 && x.connects.indexOf(other.key) < 0) x.connects.push(other.key); });
    });
    var graphLayout = layoutGraph(all), selectedKey = '', firstKind = graphLayout.kinds[0], firstNodes = firstKind ? graphLayout.groups[firstKind] : [];
    var firstBounds = firstNodes.length ? firstNodes.reduce(function (b, node) {
      return { minX: Math.min(b.minX, node.x), minY: Math.min(b.minY, node.y), maxX: Math.max(b.maxX, node.x + NODE_W), maxY: Math.max(b.maxY, node.y + NODE_H) };
    }, { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }) : { minX: 0, minY: 0, maxX: VIEW_W, maxY: VIEW_H };
    var firstWidth = firstBounds.maxX - firstBounds.minX, firstHeight = firstBounds.maxY - firstBounds.minY;
    var scale = firstNodes.length ? Math.min(1, (VIEW_W - 64) / firstWidth, (VIEW_H - 64) / firstHeight) : 1;
    var tx = (VIEW_W - firstWidth * scale) / 2 - firstBounds.minX * scale;
    var ty = (VIEW_H - firstHeight * scale) / 2 - firstBounds.minY * scale;
    main.innerHTML = '<div class="page concept-map"><div class="page-head"><div><p class="eyebrow">Your learning, connected</p><h1 class="page-title display">Concept map</h1>' +
      '<p class="page-lede">Follow the links between foundations, CS tracks, interview patterns, and certifications. Completed lessons light up as you go; prerequisites and related links are based on the curriculum.</p></div>' +
      '<a class="btn" href="#/general-education">' + OR.icon('library', 'icon-sm') + 'General Education</a></div>' +
      '<section class="map-graph" aria-labelledby="map-graph-title"><div class="map-graph-head"><div><h2 class="section-title" id="map-graph-title">Explore the learning web</h2>' +
      '<p class="muted">Drag a node or the canvas to explore. Scroll to zoom; select a node to open its lesson.</p></div><div class="map-graph-controls" role="group" aria-label="Graph controls">' +
      '<button class="btn btn-sm" type="button" data-map-zoom="out" aria-label="Zoom out">−</button><button class="btn btn-sm" type="button" data-map-zoom="in" aria-label="Zoom in">+</button>' +
      '<button class="btn btn-sm" type="button" data-map-fit>Fit all</button></div></div>' +
      '<div class="map-graph-viewport"><svg data-map-svg viewBox="0 0 ' + VIEW_W + ' ' + VIEW_H + '" role="group" aria-labelledby="map-svg-title map-svg-desc">' +
      '<title id="map-svg-title">Interactive learning concept graph</title><desc id="map-svg-desc">Nodes are lessons, certifications, skills, and resume projects. Lines show prerequisites or related concepts.</desc>' +
      '<g data-map-world></g></svg></div><div class="map-graph-detail" data-map-detail aria-live="polite">Select a node to see its connections and open the lesson.</div></section>' +
      '<div class="concept-summary" data-map-summary></div><div class="learn-index-tools"><label class="al-search"><span class="sr-only">Search the concept map</span>' + OR.icon('search', 'icon-sm') + '<input class="input" type="search" data-map-query placeholder="Search any lesson or track"></label>' +
      '<label class="field-label">Area <select class="select select-sm" data-map-group><option value="">All areas</option>' + Array.from(new Set(all.map(function (x) { return x.kind; })).values()).map(function (g) { return '<option value="' + esc(g) + '">' + esc(g) + '</option>'; }).join('') + '</select></label>' +
      '<label class="field-label">Completion <select class="select select-sm" data-map-status><option value="all">All</option><option value="todo">Not completed</option><option value="done">Completed</option></select></label></div>' +
      '<div data-map-groups></div></div>';
    var root = main.firstChild;
    var svg = OR.$('[data-map-svg]', root), world = OR.$('[data-map-world]', root), detail = OR.$('[data-map-detail]', root);
    function zoomAt(next, px, py) {
      next = Math.max(0.35, Math.min(2.8, next));
      var wx = (px - tx) / scale, wy = (py - ty) / scale;
      tx = px - wx * next; ty = py - wy * next; scale = next;
    }
    function selectNode(key) {
      selectedKey = key;
      var node = byKey[key], related = node ? node.connects.map(function (k) { return byKey[k]; }).filter(Boolean) : [];
      detail.innerHTML = node ? '<span class="chip">' + esc(node.kind) + '</span><strong>' + esc(node.title) + '</strong><span>' +
        (related.length ? related.length + ' connected concepts' : 'No linked concepts recorded yet') + '</span><a class="btn btn-sm btn-primary" href="' + node.href + '">Open lesson</a>' : 'Select a node to see its connections and open the lesson.';
    }
    function paintGraph(shown) {
      var visible = {};
      shown.forEach(function (node) { visible[node.key] = true; });
      if (selectedKey && !visible[selectedKey]) { selectedKey = ''; selectNode(''); }
      var edges = [], connected = {};
      shown.forEach(function (node) {
        node.connects.forEach(function (key) {
          if (!visible[key] || node.key >= key) return;
          var other = byKey[key], selected = selectedKey && (node.key === selectedKey || key === selectedKey);
          edges.push('<path class="map-edge' + (selected ? ' is-related' : selectedKey ? ' is-muted' : '') + '" data-edge="' + esc(node.key) + '|' + esc(key) +
            '" d="M' + (node.x + NODE_W / 2) + ' ' + (node.y + NODE_H / 2) + ' Q' +
            ((node.x + other.x + NODE_W) / 2) + ' ' + ((node.y + other.y + NODE_H) / 2 - 15) + ' ' + (other.x + NODE_W / 2) + ' ' + (other.y + NODE_H / 2) + '"/>');
          connected[node.key] = (connected[node.key] || 0) + 1;
          connected[key] = (connected[key] || 0) + 1;
        });
      });
      var headings = graphLayout.kinds.map(function (kind) {
        var group = graphLayout.groups[kind];
        return '<text class="map-cluster-label" x="' + group.x + '" y="' + (group.y + 24) + '">' + esc(kind) + '</text>';
      });
      var nodesHTML = shown.map(function (node) {
        var done = completed(node), related = selectedKey && (node.key === selectedKey || byKey[selectedKey].connects.indexOf(node.key) >= 0 || node.connects.indexOf(selectedKey) >= 0);
        var cls = 'map-graph-node' + (done ? ' is-done' : '') + (node.key === selectedKey ? ' is-selected' : '') +
          (related ? ' is-related' : selectedKey ? ' is-muted' : '');
        return '<g class="' + cls + '" data-map-key="' + esc(node.key) + '" transform="translate(' + node.x + ' ' + node.y + ')" role="button" tabindex="0" aria-label="' +
          esc(node.title + ', ' + node.kind + (done ? ', completed' : ', not completed')) + '"><title>' + esc(node.title + ' · ' + (connected[node.key] || 0) + ' connections') + '</title>' +
          '<rect class="map-graph-node-bg" width="' + NODE_W + '" height="' + NODE_H + '" rx="12"/><circle class="map-graph-dot" cx="15" cy="18" r="5"/>' +
          '<text class="map-graph-title" x="28" y="23">' + esc(shortTitle(node.title)) + '</text><text class="map-graph-kind" x="14" y="44">' +
          esc(done ? 'COMPLETED · ' + node.kind : node.kind) + '</text></g>';
      }).join('');
      world.setAttribute('transform', 'translate(' + tx + ' ' + ty + ') scale(' + scale + ')');
      world.innerHTML = '<g class="map-graph-edges">' + edges.join('') + '</g><g class="map-graph-headings">' + headings.join('') + '</g><g class="map-graph-nodes">' + nodesHTML + '</g>';
    }
    function paint() {
      var words = state.query.toLowerCase().split(/\s+/).filter(Boolean), doneN = all.filter(completed).length;
      var shown = all.filter(function (x) {
        return (!state.group || state.group === x.kind) &&
          (state.status === 'all' || (state.status === 'done') === completed(x)) &&
          words.every(function (w) { return (x.title + ' ' + x.blurb + ' ' + x.kind).toLowerCase().indexOf(w) >= 0; });
      });
      OR.$('[data-map-summary]', root).innerHTML = '<strong>' + doneN + ' / ' + all.length + ' learning nodes completed</strong><span>Select a connected concept to follow its route; resume projects connect to the stack used in them.</span>';
      paintGraph(shown);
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
    root.addEventListener('click', function (e) {
      var zoom = e.target.closest('[data-map-zoom]');
      if (zoom) {
        zoomAt(scale * (zoom.dataset.mapZoom === 'in' ? 1.25 : 0.8), VIEW_W / 2, VIEW_H / 2);
        paint(); return;
      }
      if (e.target.closest('[data-map-fit]')) {
        scale = Math.min(VIEW_W / graphLayout.width, VIEW_H / graphLayout.height);
        tx = (VIEW_W - graphLayout.width * scale) / 2;
        ty = (VIEW_H - graphLayout.height * scale) / 2;
        paint(); return;
      }
      var node = e.target.closest('[data-map-key]');
      if (node) { selectNode(node.dataset.mapKey); paint(); }
    });
    root.addEventListener('keydown', function (e) {
      var node = e.target.closest('[data-map-key]');
      if (node && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectNode(node.dataset.mapKey); paint(); }
    });
    var gesture = null;
    svg.addEventListener('pointerdown', function (e) {
      var target = e.target.closest('[data-map-key]'), point = svg.createSVGPoint();
      point.x = e.clientX; point.y = e.clientY;
      point = point.matrixTransform(svg.getScreenCTM().inverse());
      gesture = { key: target && target.dataset.mapKey, x: point.x, y: point.y, tx: tx, ty: ty, moved: false };
      svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener('pointermove', function (e) {
      if (!gesture) return;
      var point = svg.createSVGPoint();
      point.x = e.clientX; point.y = e.clientY;
      point = point.matrixTransform(svg.getScreenCTM().inverse());
      var dx = point.x - gesture.x, dy = point.y - gesture.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) gesture.moved = true;
      if (!gesture.moved) return;
      if (gesture.key) {
        var node = byKey[gesture.key];
        node.x += dx / scale; node.y += dy / scale;
        gesture.x = point.x; gesture.y = point.y;
      } else {
        tx = gesture.tx + dx; ty = gesture.ty + dy;
      }
      paint();
    });
    svg.addEventListener('pointerup', function () {
      if (gesture && gesture.key && !gesture.moved) { selectNode(gesture.key); paint(); }
      gesture = null;
    });
    svg.addEventListener('pointercancel', function () { gesture = null; });
    svg.addEventListener('wheel', function (e) {
      e.preventDefault();
      var point = svg.createSVGPoint();
      point.x = e.clientX; point.y = e.clientY;
      point = point.matrixTransform(svg.getScreenCTM().inverse());
      zoomAt(scale * (e.deltaY < 0 ? 1.12 : 0.89), point.x, point.y);
      paint();
    }, { passive: false });
    paint();
  }
  OR.views.conceptMap = { title: function () { return 'Concept map'; }, render: render };
  OR.addSearch(function () {
    return [{ group: 'Learn', title: 'Concept map', sub: 'How your lessons connect', icon: 'grid', href: '#/concept-map', keywords: 'map connections prerequisites progress' }];
  });
})();
