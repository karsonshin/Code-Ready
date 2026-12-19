/* Code Ready: hover definitions. Inside lesson text, the first mention of any Concept index term gets a dotted underline;
   hover, focus or tap shows its definition and analogy with a link to the index and to a comparison. Pure DOM, no lookbehind
   (older iOS Safari), and nothing is added to code, links, headings or the index pages themselves. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc, X = OR.idx;
  var SKIP = 'a, code, pre, h1, h2, h3, h4, button, input, textarea, select, svg, script, style, .gl, .md-code, .ai-chips, .ai-menu, .gl-pop';
  var OUT = '.ix, .cmp-page, .ai, .ai-drawer, .gl-pop';
  // Everyday words that are also terms: too noisy to mark inside ordinary prose.
  var STOP = { where: 1, select: 1, view: 1, drop: 1, delete: 1, process: 1, interface: 1, agent: 1, batch: 1, union: 1, distinct: 1, having: 1, null: 1, api: 1, token: 1, cache: 1, parameter: 1, consistency: 1, scheduler: 1, atomic: 1, base: 1, composition: 1, inheritance: 1, abstraction: 1, availability: 1, transaction: 1, interrupt: 1, kernel: 1, graph: 1, array: 1, stack: 1, queue: 1, heap: 1, recursion: 1, regression: 1, accuracy: 1, precision: 1, recall: 1, embedding: 1, attention: 1, transformer: 1, agile: 1, container: 1, compiler: 1, interpreter: 1, hashing: 1, encryption: 1 };
  var re = null, byName = null, pop = null, anchor = null, MAX = 20;

  function build() {
    if (re) return; byName = {};
    X.all().forEach(function (e) {
      [e.term].concat(e.aka).forEach(function (n) {
        n = String(n).replace(/\s*\(.*?\)\s*/g, ' ').trim();
        var acr = /^[A-Z][A-Z0-9/+-]{1,6}$/.test(n), k = n.toLowerCase();
        if (n.length < 3 || (STOP[k] && !acr) || (!acr && n.indexOf(' ') < 0 && n.length < 6)) return;
        if (!byName[k]) byName[k] = { e: e, acr: acr, name: n };
      });
    });
    var names = Object.keys(byName).sort(function (a, b) { return b.length - a.length; }).map(function (k) { return byName[k].name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
    re = names.length ? new RegExp('(^|[^A-Za-z0-9_])(' + names.join('|') + ')(?![A-Za-z0-9_])', 'gi') : false;
  }

  function wrap(node, seen, left) {
    var text = node.nodeValue, frag = null, last = 0, m, n = 0;
    re.lastIndex = 0;
    while ((m = re.exec(text)) && left.n > 0) {
      var hit = byName[m[2].toLowerCase()];
      if (!hit || seen[hit.e.id] || (hit.acr && m[2] !== hit.name)) { re.lastIndex = m.index + m[1].length + m[2].length; continue; }
      seen[hit.e.id] = 1; left.n--; n++;
      frag = frag || document.createDocumentFragment();
      var start = m.index + m[1].length;
      frag.appendChild(document.createTextNode(text.slice(last, start)));
      var s = document.createElement('span'); s.className = 'gl'; s.tabIndex = 0; s.setAttribute('role', 'button'); s.setAttribute('aria-expanded', 'false'); s.dataset.gl = hit.e.id; s.textContent = m[2];
      frag.appendChild(s); last = start + m[2].length;
    }
    if (frag) { frag.appendChild(document.createTextNode(text.slice(last))); node.parentNode.replaceChild(frag, node); }
  }

  function scan(root) {
    build(); if (!re) return;
    OR.$$('.prose:not([data-gl])', root || document).forEach(function (p) {
      p.setAttribute('data-gl', '1'); if (p.closest(OUT)) return;
      var w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, { acceptNode: function (t) { return t.nodeValue.length > 2 && !t.parentNode.closest(SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } }), nodes = [], seen = {}, left = { n: MAX };
      while (w.nextNode()) nodes.push(w.currentNode);
      nodes.forEach(function (t) { if (left.n > 0) wrap(t, seen, left); });
    });
  }

  function show(el) {
    var e = X.get(el.dataset.gl); if (!e) return;
    if (!pop) {
      pop = document.createElement('div'); pop.className = 'gl-pop'; pop.setAttribute('role', 'tooltip'); pop.hidden = true; pop.id = 'gl-pop'; document.body.appendChild(pop);
      pop.addEventListener('mouseleave', function (ev) { if (!anchor || ev.relatedTarget !== anchor) hide(); });
    }
    if (anchor) anchor.setAttribute('aria-expanded', 'false');
    anchor = el; el.setAttribute('aria-expanded', 'true'); el.setAttribute('aria-describedby', 'gl-pop');
    var rel = X.related(e.id)[0];
    pop.innerHTML = '<strong class="gl-t">' + esc(e.term) + '</strong><p>' + OR.inline(e.def) + '</p><p class="gl-ana">' + OR.inline(e.analogy) + '</p><p class="gl-links"><a href="#/index/' + e.id + '">Open in index</a>' + (rel ? '<a href="#/compare/' + e.id + '~' + rel + '">Compare</a>' : '') + '</p>';
    pop.hidden = false;
    var r = el.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, below = r.bottom + 8 + h < innerHeight - 8;
    pop.style.left = Math.max(12, Math.min(r.left, innerWidth - w - 12)) + 'px'; pop.style.top = Math.max(8, below ? r.bottom + 8 : r.top - h - 8) + 'px';
  }
  function hide() { if (pop) pop.hidden = true; if (anchor) { anchor.setAttribute('aria-expanded', 'false'); anchor.removeAttribute('aria-describedby'); } anchor = null; }

  document.addEventListener('mouseover', function (ev) { var g = ev.target.closest && ev.target.closest('.gl'); if (g && matchMedia('(hover: hover)').matches) show(g); });
  document.addEventListener('mouseout', function (ev) { var g = ev.target.closest && ev.target.closest('.gl'); if (g && !(ev.relatedTarget && ev.relatedTarget.closest && ev.relatedTarget.closest('.gl-pop'))) hide(); });
  document.addEventListener('focusin', function (ev) { var g = ev.target.closest && ev.target.closest('.gl'); if (g) show(g); });
  document.addEventListener('focusout', function (ev) { if (ev.target.closest && ev.target.closest('.gl') && !(ev.relatedTarget && ev.relatedTarget.closest && ev.relatedTarget.closest('.gl-pop'))) hide(); });
  document.addEventListener('click', function (ev) {
    var g = ev.target.closest && ev.target.closest('.gl');
    if (g) { if (anchor === g && !pop.hidden) hide(); else show(g); return; }
    if (!(ev.target.closest && ev.target.closest('.gl-pop'))) hide();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') hide(); if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList && ev.target.classList.contains('gl')) { ev.preventDefault(); show(ev.target); } });
  addEventListener('scroll', hide, { passive: true }); addEventListener('hashchange', hide);

  var timer = null;
  function later() { clearTimeout(timer); timer = setTimeout(function () { try { scan(document.querySelector('main') || document.body); } catch (e) { console.error('glossary hover', e); } }, 150); }
  function start() { var m = document.querySelector('main') || document.body; new MutationObserver(later).observe(m, { childList: true, subtree: true }); later(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  OR.glossaryHover = { scan: scan };
})();
