/* Code Ready: the concept index and comparison engine (no DOM except compareHTML, which only builds strings).
   Data: OR.glossary = [[id, term, category, definition, analogy, example, { aka, vs, see }]]  (data/index/*.js)
         OR.compare  = [[id, title, [glossary ids], [[dimension, value per item...]], [pick-it-when per item], tip]]  (data/index/compare-*.js)
   OR.idx.find(text) -> ranked entries;  OR.idx.lookup(name) -> one entry or null;  OR.idx.parseCompare(question) -> [entries] or null;
   OR.idx.compareHTML(ids) -> the comparison as HTML. Everything shown is hand-written text; nothing is generated or guessed. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc || String, ready = false, list = [], byId = {}, names = {}, sets = [];

  function norm(s) {
    return String(s || '').toLowerCase().replace(/[`*_]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9+#./ -]/g, ' ').replace(/(^|\s)[./-]+|[./-]+(\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function build() {
    if (ready) return; ready = true;
    (OR.glossary || []).forEach(function (r) {
      var x = r[6] || {}, e = { id: r[0], term: r[1], cat: r[2], def: r[3], analogy: r[4], ex: r[5] || '', aka: x.aka ? x.aka.split(',').map(function (s) { return s.trim(); }) : [], vs: x.vs ? x.vs.split(/\s+/) : [], see: x.see || '' };
      list.push(e); byId[e.id] = e;
      [e.term].concat(e.aka).forEach(function (n) {
        var k = norm(n); if (k && !names[k]) names[k] = e;
        var p = norm(String(n).replace(/\(.*?\)/g, '')); if (p && !names[p]) names[p] = e;
        var pl = p.replace(/s$/, ''); if (pl && pl.length > 2 && !names[pl]) names[pl] = e;
      });
    });
    list.sort(function (a, b) { return a.term.toLowerCase() < b.term.toLowerCase() ? -1 : 1; });
    (OR.compare || []).forEach(function (r) { sets.push({ id: r[0], title: r[1], items: r[2], rows: r[3], pick: r[4], tip: r[5] || '' }); });
  }
  function get(id) { build(); return byId[id] || null; }
  function lookup(name) {
    build(); var k = norm(name).replace(/^(an?|the|what is|whats|define|explain)\s+/, '').replace(/^(an?|the)\s+/, '');
    return names[k] || names[k.replace(/s$/, '')] || null;
  }
  // Ranked search: exact name, name prefix, word in a name, then words in the definition.
  function find(q, max) {
    build(); var k = norm(q); if (!k) return list.slice(0, max || 1e9);
    var words = k.split(' '), out = [];
    list.forEach(function (e) {
      var nm = [e.term].concat(e.aka).map(norm), s = 0;
      if (nm.indexOf(k) >= 0) s = 100;
      else if (nm.some(function (n) { return n.indexOf(k) === 0; })) s = 70;
      else if (nm.some(function (n) { return n.indexOf(k) >= 0; })) s = 50;
      else if (words.every(function (w) { return nm.some(function (n) { return n.indexOf(w) >= 0; }); })) s = 40;
      else if (words.every(function (w) { return (norm(e.def) + ' ' + norm(e.cat)).indexOf(w) >= 0; })) s = 10;
      if (s) out.push({ e: e, s: s });
    });
    out.sort(function (a, b) { return b.s - a.s || (a.e.term.toLowerCase() < b.e.term.toLowerCase() ? -1 : 1); });
    return out.slice(0, max || 1e9).map(function (x) { return x.e; });
  }

  /* ---------- Comparisons ---------- */
  function setFor(ids) {   // the smallest authored set containing every id
    build(); var best = null;
    sets.forEach(function (s) { if (ids.every(function (i) { return s.items.indexOf(i) >= 0; }) && (!best || s.items.length < best.items.length)) best = s; });
    return best;
  }
  function related(id) {   // terms worth comparing with this one: its own vs list plus every authored set it is in
    build(); var e = byId[id], out = [];
    function add(i) { if (i !== id && byId[i] && out.indexOf(i) < 0) out.push(i); }
    if (e) e.vs.forEach(add);
    sets.forEach(function (s) { if (s.items.indexOf(id) >= 0) s.items.forEach(add); });
    return out;
  }
  function setsWith(id) { build(); return sets.filter(function (s) { return s.items.indexOf(id) >= 0; }); }

  // Pull the things being compared out of a question: "difference between A and B", "A vs B", "compare A with B", "A or B?".
  function parseCompare(q) {
    build();
    var t = String(q || '').replace(/[?!.]+$/, '').replace(/\s+/g, ' ').trim(), body = null, m;
    if ((m = t.match(/\b(?:differences?|diff|distinction|contrast)\s+(?:between|of|in)\s+(.+)$/i))) body = m[1];
    else if ((m = t.match(/^(?:please\s+)?(?:compare|contrast)\s+(.+)$/i))) body = m[1];
    else if ((m = t.match(/^(?:what(?:'s| is| are)\s+(?:the\s+)?)?(.+?)\s+(?:vs\.?|versus|v\.s\.)\s+(.+)$/i))) body = m[1] + ' vs ' + m[2];
    else if ((m = t.match(/^(?:which is better|which one|which should i use|when (?:should i|do i|to) use|should i use|is it better to use|choose between|pick between)[:,]?\s*(.+)$/i))) body = m[1];
    else if ((m = t.match(/^(.+?)\s+or\s+(.+?)(?:\s+which is better.*)?$/i)) && lookup(m[1]) && lookup(m[2])) body = m[1] + ' or ' + m[2];
    if (!body) return null;
    body = body.replace(/\s*,?\s*(?:which is better|which one is better|when to use (?:each|which)|and when to use (?:each|which)).*$/i, '').replace(/\b(?:in|for|with respect to)\s+(?:sql|python|java|general|simple terms|plain english)\b.*$/i, '').trim();
    var parts = body.split(/\s*(?:,|\bvs\.?\b|\bversus\b|\band\b|\bor\b|\bwith\b|\bto\b|\bfrom\b|\/)\s*/i).map(function (p) { return p.trim(); }).filter(Boolean);
    var found = [], miss = 0;
    // A split on "and"/"or"/"to" can cut a name in half ("ETL and ELT" is fine, "union and union all" is not): try the whole body first, then greedy joins.
    for (var i = 0; i < parts.length; i++) {
      var hit = null, take = 0;
      for (var j = parts.length; j > i; j--) {   // longest run of parts that is itself a term
        var cand = lookup(parts.slice(i, j).join(' '));
        if (cand) { hit = cand; take = j - i; break; }
      }
      if (hit) { if (found.indexOf(hit) < 0) found.push(hit); i += take - 1; } else miss++;
    }
    return found.length >= 2 && !miss ? found : null;
  }

  // "what is a mutex", "define CTE", "explain data lakes", "meaning of idempotency": only when the whole subject is a known term.
  function parseDefine(q) {
    build(); var t = String(q || '').replace(/[?!.]+$/, '').trim(), m;
    m = t.match(/^(?:what(?:'s|s| is| are| does)|whats|define|definition of|meaning of|explain|describe|tell me about|what do you mean by)\s+(?:the\s+|an?\s+)?(.+?)(?:\s+mean|\s+means)?$/i);
    return m ? lookup(m[1]) : null;
  }
  function termHTML(e) {
    var rel = related(e.id).slice(0, 6);
    return '<h3 class="cmp-h"><a href="#/index/' + e.id + '">' + esc(e.term) + '</a> <span class="ix-cat">' + esc(e.cat) + '</span></h3><p>' + cellHTML(e.def) + '</p><p><strong>Analogy.</strong> ' + cellHTML(e.analogy) + '</p>' + (e.ex ? '<p><strong>Example.</strong> ' + cellHTML(e.ex) + '</p>' : '') +
      (rel.length ? '<p class="faint">Compare with:</p><div class="ai-chips">' + rel.map(function (i) { return '<a class="chip" href="#/compare/' + e.id + '~' + i + '">' + esc(byId[i].term) + '</a>'; }).join('') + '</div>' : '') + (e.see ? '<p><a href="' + esc(e.see) + '">Learn it properly</a></p>' : '');
  }

  function masterFor(e) {
    var t = e.term.toLowerCase().replace(/\(.*?\)/g, '').trim(), sc = [];
    (OR.master || []).forEach(function (m) { var n = m.body.toLowerCase().split(t).length - 1 + (m.title.toLowerCase().indexOf(t) >= 0 ? 5 : 0); if (n >= 3) sc.push([n, m]); });
    return sc.sort(function (a, b) { return b[0] - a[0]; }).slice(0, 2).map(function (x) { return x[1]; });
  }
  // The longer read under a comparison: a decision guide, one card per term, links to the full reads, and related comparisons.
  function depthHTML(items, set) {
    var h = '';
    if (set && set.pick && set.pick.length) {
      h += '<section class="cmp-depth"><h2 class="section-title">Which one should I use?</h2><ul class="cmp-pick">' + items.map(function (e) {
        var c = set.items.indexOf(e.id); return c >= 0 && set.pick[c] ? '<li><strong>' + esc(e.term) + '</strong>: ' + cellHTML(set.pick[c]) + '</li>' : ''; }).join('') + '</ul></section>';
    }
    h += '<section class="cmp-depth"><h2 class="section-title">Each one in depth</h2><div class="cmp-cards">' + items.map(function (e) {
      var ms = masterFor(e), rel = related(e.id).filter(function (i) { return !items.some(function (x) { return x.id === i; }); }).slice(0, 4);
      return '<article class="cmp-card"><h3 class="cmp-h"><a href="#/index/' + e.id + '">' + esc(e.term) + '</a> <span class="ix-cat">' + esc(e.cat) + '</span></h3>' +
        '<p>' + cellHTML(e.def) + '</p><p><strong>Analogy.</strong> ' + cellHTML(e.analogy) + '</p>' + (e.ex ? '<p><strong>Example.</strong> ' + cellHTML(e.ex) + '</p>' : '') +
        (e.aka.length ? '<p class="faint">Also called: ' + esc(e.aka.join(', ')) + '</p>' : '') +
        '<p class="cmp-reads">' + (e.see ? '<a class="chip" href="' + esc(e.see) + '">Lesson</a>' : '') + ms.map(function (m) { return '<a class="chip" href="#/cs-master/' + m.id + '">CS Master: ' + esc(m.title) + '</a>'; }).join('') +
        rel.map(function (i) { return '<a class="chip" href="#/compare/' + e.id + '~' + i + '">vs ' + esc(byId[i].term) + '</a>'; }).join('') + '</p></article>';
    }).join('') + '</div></section>';
    var more = setsWith ? sets.filter(function (x) { return x !== set && x.items.some(function (i) { return items.some(function (e) { return e.id === i; }); }); }).slice(0, 6) : [];
    if (more.length) h += '<section class="cmp-depth"><h2 class="section-title">Related comparisons</h2><div class="ai-chips">' + more.map(function (x) { return '<a class="chip" href="#/compare/' + x.items.join('~') + '">' + esc(x.title) + '</a>'; }).join('') + '</div></section>';
    return h;
  }

  function cellHTML(s) { return OR.inline ? OR.inline(s) : esc(s); }
  // The comparison as HTML. opts.compact drops the definitions block (used inside the tutor chat).
  function compareHTML(ids, opts) {
    build(); opts = opts || {};
    var items = ids.map(get).filter(Boolean); if (items.length < 2) return '';
    var set = setFor(ids), col = items.map(function (e) { return set ? set.items.indexOf(e.id) : -1; });
    var head = '<tr><th scope="col"></th>' + items.map(function (e) { return '<th scope="col"><a href="#/index/' + e.id + '">' + esc(e.term) + '</a></th>'; }).join('') + '</tr>';
    var rows = [['Plain definition'].concat(items.map(function (e) { return e.def; })), ['Analogy'].concat(items.map(function (e) { return e.analogy; })), ['Example'].concat(items.map(function (e) { return e.ex || '–'; }))];
    var authored = '';
    if (set) {
      var tradeoff = set.rows.map(function (r) { return [r[0]].concat(col.map(function (c) { return r[c + 1]; })); });
      if (set.pick && set.pick.length) tradeoff.push(['Pick it when'].concat(col.map(function (c) { return set.pick[c]; })));
      rows = (opts.compact ? [] : rows.slice(0, 2)).concat(tradeoff);
      authored = (set.tip ? '<p class="cmp-tip"><strong>Rule of thumb.</strong> ' + cellHTML(set.tip) + '</p>' : '');
    }
    var body = rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th>' + r.slice(1).map(function (c) { return '<td>' + cellHTML(c) + '</td>'; }).join('') + '</tr>'; }).join('');
    return '<div class="cmp-wrap"><table class="cmp"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>' + authored +
      (opts.compact ? '' : depthHTML(items, set)) + (set ? '' : '<p class="cmp-note">No written trade-off table exists for exactly this group yet, so this shows each term’s own definition, analogy and example side by side.</p>');
  }

  OR.idx = { get: get, lookup: lookup, find: find, all: function () { build(); return list; }, sets: function () { build(); return sets; }, setFor: setFor, related: related, setsWith: setsWith, parseCompare: parseCompare, parseDefine: parseDefine, termHTML: termHTML, compareHTML: compareHTML, norm: norm };
})();
