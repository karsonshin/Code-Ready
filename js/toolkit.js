/* Small interface helpers: focus mode, reading progress, page notes, recents, keyboard shortcuts. */
(function () {
  'use strict';
  var OR = window.OR, B = document.body, esc = OR.esc || function (s) { return String(s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var route = function () { return (location.hash.replace(/^#/, '').split('?')[0]) || '/'; };
  var typing = function (e) { return /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable || (e.target.closest && e.target.closest('.monaco-editor')); };
  function drafts() { return OR.store.get().drafts; }

  /* Focus mode: hide the chrome, keep the page. */
  function focus(on) {
    B.classList.toggle('is-focus', on == null ? !B.classList.contains('is-focus') : on);
    if (B.classList.contains('is-focus')) OR.toast('Focus mode on. Press F or Esc to leave.');
  }

  /* Reading progress: a thin bar under the top edge. */
  var bar = document.createElement('div'); bar.className = 'read-bar'; bar.setAttribute('aria-hidden', 'true'); B.appendChild(bar);
  var pending = 0;
  addEventListener('scroll', function () {
    if (pending) return; pending = requestAnimationFrame(function () {
      pending = 0; var m = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (m > 0 ? Math.min(1, scrollY / m) : 0) + ')';
    });
  }, { passive: true });

  /* Page notes: one scratch note per page, saved with your progress. */
  var pad = document.createElement('aside'); pad.className = 'note-pad'; pad.hidden = true;
  pad.setAttribute('aria-label', 'Notes for this page');
  pad.innerHTML = '<div class="note-head"><strong>Notes for this page</strong><button class="icon-btn" type="button" aria-label="Close notes">&times;</button></div><textarea spellcheck="true" placeholder="Anything worth remembering here. Saved automatically."></textarea>';
  B.appendChild(pad);
  var ta = pad.querySelector('textarea'), key = '';
  function notes(on) {
    pad.hidden = on == null ? !pad.hidden : !on;
    if (pad.hidden) return;
    key = 'note:' + route(); ta.value = drafts()[key] || ''; ta.focus();
  }
  ta.addEventListener('input', OR.debounce(function () {
    OR.store.update(function (s) { if (ta.value.trim()) s.drafts[key] = ta.value; else delete s.drafts[key]; });
  }, 400));
  pad.querySelector('button').onclick = function () { notes(false); };
  addEventListener('hashchange', function () { if (!pad.hidden) { key = 'note:' + route(); ta.value = drafts()[key] || ''; } });

  /* Recently visited pages feed the palette's empty state. */
  addEventListener('hashchange', function () {
    setTimeout(function () {
      var h = location.hash || '#/', t = document.title.replace(/ · Code Ready$/, '');
      if (h === '#/' || !t) return;
      OR.store.update(function (s) {
        var r = (s.drafts.recent || []).filter(function (x) { return x.h !== h; });
        r.unshift({ h: h, t: t }); s.drafts.recent = r.slice(0, 6);
      });
      OR.invalidateSearch();
    }, 400);
  });
  OR.addSearch(function () {
    var out = (drafts().recent || []).map(function (r, i) { return { group: 'Recent', title: r.t, icon: 'history', href: r.h, pinned: true, boost: 20 - i }; });
    out.push({ group: 'Actions', title: 'Focus mode', sub: 'Hide the sidebar and top bar (F)', icon: 'today', run: function () { focus(); }, pinned: true, keywords: 'distraction reading zen' });
    out.push({ group: 'Actions', title: 'Notes for this page', sub: 'A scratch note saved with your progress (N)', icon: 'edit', run: function () { notes(true); }, pinned: true, keywords: 'note scratch write' });
    out.push({ group: 'Actions', title: 'Keyboard shortcuts', sub: 'Press ?', icon: 'info', run: help, keywords: 'keys help' });
    return out;
  });

  /* Shortcuts: ? for the list, g then a letter to jump. */
  var GO = { t: ['#/', 'Today'], p: ['#/plan', 'Plan'], l: ['#/learn', 'Quick Learn'], i: ['#/index', 'Concept index'], c: ['#/compare', 'Compare'], m: ['#/cs-master', 'CS Master'], r: ['#/paths', 'Learning paths'], a: ['#/assistant', 'Tutor'], q: ['#/problems', 'Problems'], f: ['#/flashcards', 'Flashcards'] };
  function help() {
    var rows = [['/ or Ctrl K', 'Search and jump'], ['?', 'This list'], ['F', 'Focus mode'], ['N', 'Notes for this page'], ['Ctrl \\', 'Split view'], ['Alt-click a link', 'Open it beside']]
      .concat(Object.keys(GO).map(function (k) { return ['g ' + k, 'Go to ' + GO[k][1]]; }));
    OR.dialog({ title: 'Keyboard shortcuts', html: '<dl class="kb-list">' + rows.map(function (r) { return '<div><dt><kbd>' + esc(r[0]) + '</kbd></dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>', buttons: [{ label: 'Close', value: 'ok', primary: true }] });
  }
  var chord = 0;
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape' && B.classList.contains('is-focus') && !document.querySelector('dialog[open]')) { focus(false); return; }
    if (typing(e) || document.querySelector('dialog[open]')) return;
    var k = e.key.toLowerCase();
    if (chord && GO[k]) { e.preventDefault(); chord = 0; OR.go(GO[k][0]); return; }
    chord = 0;
    if (e.key === '?') { e.preventDefault(); help(); }
    else if (k === 'g') { chord = 1; setTimeout(function () { chord = 0; }, 1200); }
    else if (k === 'f') { e.preventDefault(); focus(); }
    else if (k === 'n') { e.preventDefault(); notes(true); }
  });
  OR.actions = OR.actions || {}; OR.actions.focus = function () { focus(); };
})();
