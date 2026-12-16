/* Interactive end-to-end software delivery and application request simulator. */
(function () {
  'use strict';
  var OR = window.OR, SD = (OR.sd = OR.sd || {}), esc = OR.esc;
  var FLOW_W = 1480, FLOW_H = 760, NODE_W = 196, NODE_H = 96;

  function mount(host) {
    var F = SD.developmentFlow;
    if (!F) { host.innerHTML = '<p class="banner" data-tone="warn"><span>The development flow data is not loaded.</span></p>'; return; }
    var state = {
      choices: {}, positions: {}, selected: 'runtime', profile: 'web-app', scenario: 'normal',
      activeNodes: [], activeEdges: [], gesture: null
    };
    var byId = {};
    F.nodes.forEach(function (n) {
      byId[n.id] = n;
      state.positions[n.id] = { x: n.x, y: n.y };
      state.choices[n.id] = n.id === 'runtime' ? 'managed-containers' :
        n.id === 'database' ? 'postgres' : n.id === 'cache' ? 'no-cache' :
        n.id === 'queue' ? 'sqs' : n.id === 'edge' ? 'cloudflare-edge' :
        n.id === 'gateway' ? 'managed-gateway' : n.choices[0].id;
    });
    function option(node) {
      return node.choices.filter(function (c) { return c.id === state.choices[node.id]; })[0] || node.choices[0];
    }
    function profile() { return F.profiles.filter(function (p) { return p.id === state.profile; })[0] || F.profiles[0]; }
    function scenario() { return F.scenarios.filter(function (s) { return s.id === state.scenario; })[0] || F.scenarios[0]; }
    function trim(s, max) { s = String(s); return s.length > max ? s.slice(0, max - 1) + '…' : s; }
    function edgeKey(a, b) { return a + '>' + b; }
    function edgeExists(a, b) { return F.edges.some(function (e) { return e.from === a && e.to === b; }); }
    function requestPrefix() {
      var path = ['client'];
      if (state.choices.edge !== 'private-edge') path.push('edge');
      if (state.choices.gateway === 'direct-app') path.push('runtime');
      else {
        path.push('gateway');
        if (state.choices.identity) path.push('identity');
        path.push('runtime');
      }
      return path;
    }
    function profilePath() {
      var path = requestPrefix();
      if (state.profile === 'storefront') return path.concat(['database']);
      if (state.profile === 'media') {
        if (state.choices.queue !== 'no-queue') return path.concat(['queue', 'worker', 'database']);
        return path.concat(['object-storage']);
      }
      if (state.profile === 'ai-assistant') {
        if (state.choices['model-provider'] !== 'no-model') return path.concat(['model-provider', 'observability']);
        return path.concat(['observability']);
      }
      if (state.choices.cache !== 'no-cache') path.push('cache');
      path.push('database');
      return path;
    }
    function scenarioPath() {
      var id = state.scenario, path;
      if (id === 'normal') path = profilePath();
      else if (id === 'database-outage') path = ['client', 'edge', 'gateway', 'identity', 'runtime', 'cache', 'database', 'observability'];
      else path = scenario().path.slice();
      if (id !== 'normal' && state.choices.edge === 'private-edge') path = path.filter(function (x) { return x !== 'edge'; });
      if (id !== 'normal' && state.choices.gateway === 'direct-app') path = path.filter(function (x) { return x !== 'gateway' && x !== 'identity'; });
      if (state.choices.cache === 'no-cache') path = path.filter(function (x) { return x !== 'cache'; });
      if (state.choices.queue === 'no-queue') path = path.filter(function (x) { return x !== 'queue' && x !== 'worker'; });
      if (id !== 'normal' && state.choices['model-provider'] === 'no-model') path = path.filter(function (x) { return x !== 'model-provider'; });
      return path.filter(function (id) { return !!byId[id]; });
    }
    function pathEdges(path) {
      var found = [];
      for (var i = 0; i + 1 < path.length; i++) {
        if (edgeExists(path[i], path[i + 1])) found.push(edgeKey(path[i], path[i + 1]));
      }
      return found;
    }
    function linePath(edge) {
      var a = state.positions[edge.from], b = state.positions[edge.to];
      var ax = a.x + NODE_W / 2, ay = a.y + NODE_H / 2, bx = b.x + NODE_W / 2, by = b.y + NODE_H / 2;
      var dx = bx - ax, dy = by - ay, x1, y1, x2, y2, c1, c2;
      if (Math.abs(dx) >= Math.abs(dy)) {
        var sx = dx >= 0 ? 1 : -1;
        x1 = ax + sx * NODE_W / 2; y1 = ay; x2 = bx - sx * NODE_W / 2; y2 = by;
        var cx = Math.max(26, Math.abs(x2 - x1) * 0.42);
        c1 = [x1 + sx * cx, y1]; c2 = [x2 - sx * cx, y2];
      } else {
        var sy = dy >= 0 ? 1 : -1;
        x1 = ax; y1 = ay + sy * NODE_H / 2; x2 = bx; y2 = by - sy * NODE_H / 2;
        var cy = Math.max(22, Math.abs(y2 - y1) * 0.4);
        c1 = [x1, y1 + sy * cy]; c2 = [x2, y2 - sy * cy];
      }
      return 'M' + x1 + ' ' + y1 + ' C' + c1[0] + ' ' + c1[1] + ' ' + c2[0] + ' ' + c2[1] + ' ' + x2 + ' ' + y2;
    }
    host.innerHTML = '<section class="sd-flow" aria-labelledby="sd-flow-title"><div class="sd-flow-head"><div><p class="eyebrow">Plan · build · ship · operate</p><h2 class="sd-h" id="sd-flow-title">' + esc(F.title) + '</h2>' +
      '<p class="sd-sec-lede">Choose a sample application, compare tool options, drag stages to rearrange the map, then simulate a request or failure. This is an educational model; it does not deploy cloud resources.</p></div></div>' +
      '<div class="sd-flow-controls"><label class="field"><span class="field-label">Application</span><select class="select" data-flow-profile>' +
      F.profiles.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.label) + '</option>'; }).join('') + '</select></label>' +
      '<label class="field"><span class="field-label">Scenario</span><select class="select" data-flow-scenario>' +
      F.scenarios.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.label) + '</option>'; }).join('') + '</select></label>' +
      '<div class="sd-flow-actions"><button class="btn btn-primary" type="button" data-flow-run>Simulate flow</button><button class="btn" type="button" data-flow-reset>Reset layout</button></div></div>' +
      '<p class="sd-flow-profile" data-flow-profile-note>' + esc(profile().description) + '</p>' +
      '<div class="sd-flow-layout"><div class="sd-flow-viewport" aria-label="Scrollable application architecture map"><svg class="sd-flow-svg" data-flow-svg viewBox="0 0 ' + FLOW_W + ' ' + FLOW_H + '" role="group" aria-labelledby="sd-flow-svg-title sd-flow-svg-desc">' +
      '<title id="sd-flow-svg-title">' + esc(F.title) + '</title><desc id="sd-flow-svg-desc">A draggable diagram linking requirements, source control, tests, CI/CD, infrastructure as code, deployment, a client request path, storage, security, and observability. Select a stage to compare options.</desc>' +
      '<defs><marker id="sd-flow-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9z"/></marker></defs><g data-flow-world></g></svg></div>' +
      '<aside class="sd-flow-detail" data-flow-detail aria-live="polite"></aside></div>' +
      '<section class="sd-flow-result" data-flow-result aria-live="polite"><h3 class="sub-title">Simulation output</h3><p class="muted">Choose an application and scenario, adjust any stage, then select “Simulate flow” to trace the selected stack.</p></section>' +
      '<p class="faint sd-flow-note">Tool names are examples, not endorsements. Compare current provider documentation, pricing, security requirements, and team capability before using a service.</p></section>';

    var root = host.firstChild, svg = OR.$('[data-flow-svg]', root), world = OR.$('[data-flow-world]', root);
    function paintGraph(restoreFocus) {
      var focused = restoreFocus && document.activeElement && document.activeElement.dataset && document.activeElement.dataset.flowNode;
      var edges = F.edges.map(function (e) {
        var key = edgeKey(e.from, e.to), active = state.activeEdges.indexOf(key) >= 0;
        var cls = 'sd-flow-edge sd-flow-edge-' + e.type + (active ? ' is-active' : state.activeEdges.length ? ' is-muted' : '');
        return '<g class="' + cls + '" data-flow-edge="' + esc(key) + '"><path d="' + linePath(e) + '" marker-end="url(#sd-flow-arrow)"/>' +
          '<title>' + esc(byId[e.from].title + ' to ' + byId[e.to].title + ': ' + e.label) + '</title></g>';
      }).join('');
      var headings = '<text class="sd-flow-lane" x="30" y="46">DEVELOPMENT LIFECYCLE</text><text class="sd-flow-lane" x="30" y="230">REQUEST PATH</text>' +
        '<text class="sd-flow-lane" x="30" y="410">DATA, SECURITY + OPERATIONS</text>';
      var nodes = F.nodes.map(function (n) {
        var p = state.positions[n.id], c = option(n), active = state.activeNodes.indexOf(n.id) >= 0;
        var cls = 'sd-flow-node' + (state.selected === n.id ? ' is-selected' : '') + (active ? ' is-active' : '') +
          (state.activeNodes.length && !active ? ' is-muted' : '');
        var label = c.label.split(' · ')[0];
        return '<g class="' + cls + '" data-flow-node="' + esc(n.id) + '" transform="translate(' + p.x + ' ' + p.y + ')" role="button" tabindex="' + (state.selected === n.id ? '0' : '-1') + '" aria-pressed="' + String(state.selected === n.id) + '" aria-label="' +
          esc(n.stage + ': ' + n.title + '. Selected option: ' + c.label + '. Select for details; drag or use arrow keys to move.') + '">' +
          '<rect class="sd-flow-node-bg" width="' + NODE_W + '" height="' + NODE_H + '" rx="10"/><text class="sd-flow-stage" x="12" y="19">' + esc(n.stage) + '</text>' +
          '<text class="sd-flow-title" x="12" y="43">' + esc(trim(n.title, 24)) + '</text><text class="sd-flow-option" x="12" y="67">' + esc(trim(label, 25)) +
          '</text><text class="sd-flow-move" x="12" y="85">DRAG · ENTER FOR OPTIONS</text></g>';
      }).join('');
      world.innerHTML = '<g class="sd-flow-lanes">' + headings + '</g><g class="sd-flow-edges" aria-hidden="true">' + edges + '</g><g class="sd-flow-nodes">' + nodes + '</g>';
      if (focused) { var next = OR.$('[data-flow-node="' + focused + '"]', world); if (next) next.focus({ preventScroll: true }); }
    }
    function paintDetail() {
      var n = byId[state.selected] || byId.runtime, c = option(n);
      state.selected = n.id;
      OR.$('[data-flow-detail]', root).innerHTML = '<p class="eyebrow">' + esc(n.stage) + '</p><h3 class="sd-flow-detail-title">' + esc(n.title) + '</h3><p>' + OR.inline(n.why) + '</p>' +
        '<label class="field"><span class="field-label">Choose an option</span><select class="select" data-flow-choice="' + esc(n.id) + '">' +
        n.choices.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === c.id ? ' selected' : '') + '>' + esc(x.label) + '</option>'; }).join('') + '</select></label>' +
        '<div class="sd-flow-choice-detail"><h4>What it is</h4><p>' + OR.inline(c.definition) + '</p><h4>Good fit</h4><p>' + OR.inline(c.goodFor) + '</p><h4>Trade-offs</h4><ul>' +
        c.tradeoffs.map(function (x) { return '<li>' + OR.inline(x) + '</li>'; }).join('') + '</ul></div>';
    }
    function invalidateSimulation() {
      state.activeNodes = []; state.activeEdges = [];
      paintGraph(false);
      OR.$('[data-flow-result]', root).innerHTML = '<h3 class="sub-title">Simulation output</h3><p class="muted">Selections changed. Run the simulation again to trace the updated stack.</p>';
    }
    function simulate() {
      var path = scenarioPath(), s = scenario(), p = profile();
      state.activeNodes = path.slice();
      if (state.scenario === 'normal' && state.profile === 'media' && state.choices.queue !== 'no-queue') state.activeNodes.push('object-storage');
      state.activeNodes = state.activeNodes.filter(function (id, i, a) { return a.indexOf(id) === i; });
      state.activeEdges = pathEdges(state.activeNodes);
      if (state.scenario === 'normal' && state.profile === 'media' && state.choices.queue !== 'no-queue') {
        state.activeEdges = state.activeEdges.concat([edgeKey('runtime', 'queue'), edgeKey('queue', 'worker'), edgeKey('worker', 'database')]);
        state.activeEdges.push(edgeKey('runtime', 'object-storage'));
      }
      if (state.scenario === 'traffic-spike' || state.scenario === 'database-outage') state.activeNodes.push('observability');
      state.activeNodes = state.activeNodes.filter(function (id, i, a) { return a.indexOf(id) === i; });
      state.activeEdges = state.activeEdges.filter(function (id, i, a) { return a.indexOf(id) === i; });
      paintGraph(false);
      var notes = [s.note];
      if (state.scenario === 'normal') notes.push(p.description);
      if (state.choices.cache === 'no-cache') notes.push('No cache is selected: the primary database receives every read. That is often the simplest correct starting point; measure before adding caching.');
      if (state.choices.queue === 'no-queue' && (state.profile === 'media' || state.scenario === 'queue-backlog')) notes.push('No queue is selected: background work stays coupled to the request or needs another explicit mechanism.');
      if (state.choices.runtime === 'kubernetes') notes.push('Kubernetes is selected: include cluster ownership, upgrades, access policy, observability, and on-call capability in the design—not just the deployment YAML.');
      if (state.choices.iac === 'manual-iac') notes.push('Manual provisioning is selected: configuration drift and missing review make the environment hard to reproduce.');
      if (state.choices.checks === 'smoke-only') notes.push('Only smoke checks are selected: add focused tests and security checks before relying on this path for production.');
      if (state.choices.backup === 'no-backup' && state.scenario === 'restore') notes.push('No independent backup is selected. There is no reliable restore path for important data; choose and test one before launch.');
      if (state.profile === 'storefront') notes.push('For checkout, make write operations idempotent and reconcile payment-provider results; a timeout does not prove a charge failed.');
      if (state.profile === 'ai-assistant') notes.push('Treat model output as untrusted, enforce authorization before retrieval, and measure latency and provider failure separately.');
      var stack = F.nodes.map(function (n) { return '<li><strong>' + esc(n.title) + ':</strong> ' + esc(option(n).label) + '</li>'; }).join('');
      var steps = path.map(function (id) {
        var n = byId[id]; return n ? '<li><strong>' + esc(n.title) + '</strong><span>' + esc(option(n).label) + '</span></li>' : '';
      }).filter(Boolean).join('');
      OR.$('[data-flow-result]', root).innerHTML = '<h3 class="sub-title">' + esc(s.label) + ' · ' + esc(p.label) + '</h3><p class="muted">Conceptual trace; no infrastructure or external service was called.</p>' +
        '<h4 class="sd-mini">Highlighted flow</h4><ol class="sd-flow-steps">' + steps + '</ol><h4 class="sd-mini">What to notice</h4><ul class="sd-flow-notes">' +
        notes.map(function (x) { return '<li>' + OR.inline(x) + '</li>'; }).join('') + '</ul><details class="sd-flow-stack"><summary>Show selected stack</summary><ul>' + stack + '</ul></details>';
    }
    root.addEventListener('change', function (e) {
      if (e.target.matches('[data-flow-profile]')) {
        state.profile = e.target.value;
        OR.$('[data-flow-profile-note]', root).textContent = profile().description;
        invalidateSimulation();
        return;
      }
      if (e.target.matches('[data-flow-scenario]')) { state.scenario = e.target.value; invalidateSimulation(); return; }
      if (e.target.matches('[data-flow-choice]')) {
        state.choices[e.target.dataset.flowChoice] = e.target.value;
        paintDetail(); invalidateSimulation();
      }
    });
    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-flow-run]')) { simulate(); return; }
      if (e.target.closest('[data-flow-reset]')) {
        F.nodes.forEach(function (n) { state.positions[n.id] = { x: n.x, y: n.y }; });
        state.activeNodes = []; state.activeEdges = []; paintGraph(false); return;
      }
    });
    function movePoint(e) {
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      return pt.matrixTransform(svg.getScreenCTM().inverse());
    }
    svg.addEventListener('pointerdown', function (e) {
      var node = e.target.closest('[data-flow-node]');
      if (!node) return;
      var pt = movePoint(e), id = node.dataset.flowNode;
      state.gesture = { id: id, x: pt.x, y: pt.y, moved: false };
      svg.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    svg.addEventListener('pointermove', function (e) {
      if (!state.gesture) return;
      var pt = movePoint(e), g = state.gesture, dx = pt.x - g.x, dy = pt.y - g.y;
      if (!g.moved && Math.abs(dx) + Math.abs(dy) < 3) return;
      g.moved = true;
      var p = state.positions[g.id];
      p.x = Math.max(12, Math.min(FLOW_W - NODE_W - 12, p.x + dx));
      p.y = Math.max(42, Math.min(FLOW_H - NODE_H - 8, p.y + dy));
      g.x = pt.x; g.y = pt.y;
      paintGraph(false);
    });
    svg.addEventListener('pointerup', function () {
      if (!state.gesture) return;
      if (!state.gesture.moved) {
        state.selected = state.gesture.id;
        paintGraph(false); paintDetail();
      }
      state.gesture = null;
    });
    svg.addEventListener('pointercancel', function () { state.gesture = null; });
    svg.addEventListener('keydown', function (e) {
      var node = e.target.closest('[data-flow-node]'); if (!node) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault(); state.selected = node.dataset.flowNode; paintGraph(false); paintDetail(); return;
      }
      if (/^Arrow/.test(e.key)) {
        e.preventDefault();
        var p = state.positions[node.dataset.flowNode], step = e.shiftKey ? 30 : 12;
        if (e.key === 'ArrowLeft') p.x -= step;
        if (e.key === 'ArrowRight') p.x += step;
        if (e.key === 'ArrowUp') p.y -= step;
        if (e.key === 'ArrowDown') p.y += step;
        p.x = Math.max(12, Math.min(FLOW_W - NODE_W - 12, p.x));
        p.y = Math.max(42, Math.min(FLOW_H - NODE_H - 8, p.y));
        paintGraph(true);
      }
    });
    paintGraph(false); paintDetail();
  }
  SD.mountDevelopmentFlow = mount;
})();
