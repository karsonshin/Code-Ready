/* Code Ready: split view (desktop and tablet, 900px and wider). Two pages side by side, like two windows.
   Open the second window by: dragging an item from the sidebar onto the page (right half = open beside, left half = open there and move
   the current page to the right); Alt/Option-clicking any in-app link; the Split button in the top bar; or Ctrl/Cmd + \.
   The second window has its own header: a page picker, Swap, Open in main, Full screen and Close. Drag the divider to resize.
   Links inside the second window stay inside it. The layout is remembered on this device (localStorage, not part of backups).
   The second window renders the same views the main one does (OR.views[...].render) into its own container. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc, KEY = 'code-ready:split', MIN_W = 900;
  var pane = null, body = null, gap = null, titleEl = null, pick = null, overlay = null, hash = '', ratio = 0.5, cleanup = null, native = false;
  var PAGES = [['#/index', 'Concept index'], ['#/compare', 'Compare terms'], ['#/cs-master', 'CS Master'], ['#/paths', 'Learning paths'], ['#/cheatsheets', 'Cheat sheets'], ['#/flashcards', 'Flashcards'], ['#/problems', 'Problems'], ['#/playground', 'Playground'], ['#/learn', 'Quick Learn'], ['#/topics', 'Topics']];

  function wide() { return innerWidth >= MIN_W; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(pane ? { hash: hash, r: ratio } : null)); } catch (e) { /* storage blocked */ } }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function setRatio(r) { ratio = Math.max(0.25, Math.min(0.75, r)); var app = OR.$('.app'); app.style.setProperty('--split-a', (1 - ratio).toFixed(3) + 'fr'); app.style.setProperty('--split-b', ratio.toFixed(3) + 'fr'); }

  function build() {
    if (pane) return;
    var app = OR.$('.app'), main = OR.$('#main');
    gap = document.createElement('div'); gap.className = 'split-gap'; gap.id = 'split-gap'; gap.tabIndex = 0; gap.setAttribute('role', 'separator'); gap.setAttribute('aria-orientation', 'vertical'); gap.setAttribute('aria-label', 'Resize the two windows');
    pane = document.createElement('section'); pane.className = 'pane'; pane.id = 'pane2'; pane.setAttribute('aria-label', 'Second window');
    pane.innerHTML = '<header class="pane-head"><strong class="pane-title" id="pane-title"></strong>' +
      '<label class="sr-only" for="pane-pick">Open a page in this window</label><select class="select pane-pick" id="pane-pick"><option value="">Open…</option>' + PAGES.map(function (p) { return '<option value="' + p[0] + '">' + esc(p[1]) + '</option>'; }).join('') + '</select>' +
      '<span class="pane-tools"><button type="button" class="icon-btn" data-pane="swap" title="Swap the two windows" aria-label="Swap the two windows">' + OR.icon('swap', 'icon-sm') + '</button>' +
      '<button type="button" class="icon-btn" data-pane="main" title="To main: open this page in the main window and close this one" aria-label="To main window">' + OR.icon('to-main', 'icon-sm') + '</button>' +
      '<button type="button" class="icon-btn" data-pane="full" aria-pressed="false" title="Full screen (Esc to leave)" aria-label="Full screen">' + OR.icon('expand', 'icon-sm') + '</button>' +
      '<button type="button" class="icon-btn" data-pane="close" title="Close this window" aria-label="Close this window">' + OR.icon('x', 'icon-sm') + '</button></span></header><div class="pane-body" id="pane-body" tabindex="-1"></div>';
    main.insertAdjacentElement('afterend', gap); gap.insertAdjacentElement('afterend', pane);
    body = OR.$('#pane-body', pane); titleEl = OR.$('#pane-title', pane); pick = OR.$('#pane-pick', pane);
    pick.addEventListener('change', function () { if (pick.value) show(pick.value); pick.value = ''; });
    pane.addEventListener('click', onPaneClick);
    gap.addEventListener('pointerdown', function (e) {
      e.preventDefault(); gap.setPointerCapture(e.pointerId); document.body.classList.add('is-resizing');
      var move = function (ev) { var r = OR.$('#main').getBoundingClientRect(), right = innerWidth; setRatio(1 - (ev.clientX - r.left) / (right - r.left)); };
      var up = function (ev) { gap.releasePointerCapture(ev.pointerId); gap.removeEventListener('pointermove', move); gap.removeEventListener('pointerup', up); document.body.classList.remove('is-resizing'); save(); };
      gap.addEventListener('pointermove', move); gap.addEventListener('pointerup', up);
    });
    gap.addEventListener('keydown', function (e) { var d = e.key === 'ArrowLeft' ? 0.04 : e.key === 'ArrowRight' ? -0.04 : 0; if (d) { e.preventDefault(); setRatio(ratio + d); save(); } if (e.key === 'Home') { setRatio(0.5); save(); } });
    gap.addEventListener('dblclick', function () { setRatio(0.5); save(); });
  }

  function show(h) {
    var ctx = OR.parseHash(h), view = OR.views[ctx.view];
    if (!view || view.bare || ctx.view === 'notFound') { OR.toast('That page cannot open in a second window.'); return false; }
    build(); if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { console.error(e); } } cleanup = null;
    hash = ctx.hash; document.body.classList.add('is-split'); setRatio(ratio);
    try { cleanup = view.render(body, ctx) || null; }
    catch (err) { console.error(err); body.innerHTML = '<div class="page empty"><h1 class="empty-title display">This page hit an error</h1><p>' + esc(err && err.message) + '</p></div>'; }
    var t = view.title ? view.title(ctx) : ''; titleEl.textContent = t || 'Second window';
    body.scrollTop = 0; save(); syncBtn(); return true;
  }
  function open(h) { if (!wide()) { OR.toast('Split view needs a wider window (900 pixels or more).'); return; } show(h); }
  function close() {
    if (document.fullscreenElement) { try { document.exitFullscreen(); } catch (e) { /* ignore */ } }
    if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { console.error(e); } } cleanup = null;
    if (pane) { pane.remove(); gap.remove(); } pane = gap = body = null; hash = '';
    document.body.classList.remove('is-split', 'is-pane-max'); var app = OR.$('.app'); app.style.removeProperty('--split-a'); app.style.removeProperty('--split-b');
    save(); syncBtn();
  }
  function full() {
    var on = !document.body.classList.contains('is-pane-max');
    document.body.classList.toggle('is-pane-max', on); OR.$('[data-pane="full"]', pane).setAttribute('aria-pressed', String(on)); var fb = OR.$('[data-pane="full"]', pane); fb.innerHTML = OR.icon(on ? 'shrink' : 'expand', 'icon-sm'); fb.title = fb.ariaLabel = on ? 'Exit full screen' : 'Full screen (Esc to leave)';
    if (on && pane.requestFullscreen) { native = true; pane.requestFullscreen().catch(function () { native = false; }); }     // the CSS class is the fallback (iOS Safari has no element fullscreen)
    else if (!on && document.fullscreenElement) { document.exitFullscreen().catch(function () { /* ignore */ }); }
    if (on) body.focus({ preventScroll: true });
  }
  function onPaneClick(e) {
    var b = e.target.closest('[data-pane]');
    if (b) {
      var a = b.dataset.pane;
      if (a === 'close') close();
      else if (a === 'full') full();
      else if (a === 'main') { var h = hash; close(); OR.go(h); }
      else if (a === 'swap') { var cur = OR.current() && OR.current().hash, mine = hash; if (cur && mine) { show(cur); OR.go(mine); } }
      return;
    }
    var l = e.target.closest('a[href^="#/"]');
    if (l && !e.ctrlKey && !e.metaKey && !e.shiftKey && !l.target) { e.preventDefault(); e.stopPropagation(); show(l.getAttribute('href')); }
  }
  function syncBtn() { var b = OR.$('#split-btn'); if (b) { b.setAttribute('aria-pressed', String(!!pane)); b.title = pane ? 'Close the second window (Ctrl \\)' : 'Open a second window (Ctrl \\)'; } }

  /* ---------- Drag a sidebar item onto the page ---------- */
  var TYPE = 'text/x-code-ready-hash';
  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement('div'); overlay.className = 'drop-overlay'; overlay.hidden = true; overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = '<div class="drop-zone" data-side="left"><span></span></div><div class="drop-zone" data-side="right"><span></span></div>';
    document.body.appendChild(overlay);
    ['dragenter', 'dragover'].forEach(function (t) { overlay.addEventListener(t, function (e) { var z = e.target.closest('.drop-zone'); if (!z) return; e.preventDefault(); e.dataTransfer.dropEffect = 'link'; OR.$$('.drop-zone', overlay).forEach(function (x) { x.classList.toggle('is-over', x === z); }); }); });
    overlay.addEventListener('dragleave', function (e) { var z = e.target.closest('.drop-zone'); if (z && !z.contains(e.relatedTarget)) z.classList.remove('is-over'); });
    overlay.addEventListener('drop', function (e) {
      var z = e.target.closest('.drop-zone'); e.preventDefault(); var h = e.dataTransfer.getData(TYPE); endDrag();
      if (!z || !h) return;
      if (z.dataset.side === 'right') open(h);
      else { var cur = OR.current() && OR.current().hash; if (!pane && cur && cur !== h) { if (show(cur)) OR.go(h); } else OR.go(h); }
    });
    return overlay;
  }
  function endDrag() { if (overlay) { overlay.hidden = true; OR.$$('.drop-zone', overlay).forEach(function (x) { x.classList.remove('is-over'); }); } document.body.classList.remove('is-dragging-nav'); }
  document.addEventListener('dragstart', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || !wide() || !a.closest('.rail, .rail-fold')) return;
    e.dataTransfer.setData(TYPE, a.getAttribute('href')); e.dataTransfer.effectAllowed = 'link';
    var o = ensureOverlay(), r = OR.$('#main').getBoundingClientRect(), top = OR.$('.topbar').getBoundingClientRect().bottom;
    o.style.left = r.left + 'px'; o.style.top = top + 'px';
    var one = pane ? 'Replace the second window' : 'Open beside', two = pane ? 'Open in the main window' : 'Open here, move the current page right';
    OR.$$('.drop-zone span', o)[0].textContent = two; OR.$$('.drop-zone span', o)[1].textContent = one;
    o.hidden = false; document.body.classList.add('is-dragging-nav');
  });
  document.addEventListener('dragend', endDrag);

  /* ---------- Other ways in ---------- */
  document.addEventListener('click', function (e) {   // Alt/Option + click any in-app link: open it beside
    if (!e.altKey) return; var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a) return;
    e.preventDefault(); e.stopImmediatePropagation(); open(a.getAttribute('href'));
  }, true);
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key === '\\') { e.preventDefault(); toggle(); }
    else if (e.key === 'Escape' && document.body.classList.contains('is-pane-max') && !document.fullscreenElement && !OR.$('dialog[open]')) full();
  });
  document.addEventListener('fullscreenchange', function () { if (native && !document.fullscreenElement && document.body.classList.contains('is-pane-max')) { native = false; full(); } });
  function toggle() { if (pane) close(); else open(load() && load().hash || '#/index'); }
  OR.actions = OR.actions || {}; OR.actions.split = toggle;
  addEventListener('resize', OR.debounce(function () { if (pane && !wide()) { close(); } }, 200));
  OR.split = { open: open, close: close, toggle: toggle, isOpen: function () { return !!pane; } };

  document.addEventListener('DOMContentLoaded', function () {
    var b = OR.$('#split-btn'); if (b) b.innerHTML = OR.icon('columns'); syncBtn();
    setTimeout(function () { var s = load(); if (s && s.hash && wide()) { ratio = s.r || 0.5; show(s.hash); } }, 400);
  });
})();
