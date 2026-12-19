/* Offer Ready: more Quick Learn bites, generated from the hand-written concept index, comparisons and CS Master (js/views/learn.js calls these).
   Every sentence shown comes from those files; the questions are built from them (a term's own definition or analogy is the right answer,
   other terms' are the wrong ones), so nothing here is invented. */
(function () {
  'use strict';
  var OR = window.OR;
  var AREA = { 'SQL': 'SQL', 'Databases': 'CS fundamentals', 'Data engineering': 'Data engineering', 'AI & ML': 'AI', 'System design': 'System design', 'Algorithms': 'Algorithms', 'Data structures': 'Algorithms', 'Security': 'CS fundamentals', 'Networking & web': 'CS fundamentals', 'Software engineering': 'CS fundamentals', 'Operating systems': 'CS fundamentals', 'Theory': 'CS fundamentals' };
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function plain(s) { return String(s || '').replace(/[*_`]/g, ''); }
  function first(s) { var m = plain(s).replace(/\s+/g, ' ').match(/^.*?[.!?](\s|$)/); return (m ? m[0] : plain(s)).trim(); }
  // Put the right answer at a stable but varied position.
  function mix(right, wrong, key) { var at = hash(key) % (wrong.length + 1), c = wrong.slice(); c.splice(at, 0, right); return { choices: c, answer: at }; }

  function fromGlossary() {
    var by = {}, out = [];
    OR.idx.all().forEach(function (e) { (by[e.cat] = by[e.cat] || []).push(e); });
    Object.keys(by).forEach(function (cat) {
      var list = by[cat];
      for (var k = 0, end; k < list.length; k = end) {
        end = list.length - (k + 5) < 3 ? list.length : k + 5;      // never leave a tail of one or two terms
        var g = list.slice(k, end);
        var cards = [];
        g.forEach(function (e, i) {
          cards.push({ t: 'learn', title: e.term, body: e.def + '\n\n**Analogy:** ' + e.analogy + (e.ex ? '\n\n**Example:** ' + e.ex : '') });
          var others = list.filter(function (x) { return x !== e; });
          if (i % 2 === 1 && others.length >= 3) {
            var wrong = [3, 7, 11].map(function (n, j) { return others[(hash(e.id) + n * (j + 1)) % others.length].analogy; }).filter(function (a, j, arr) { return a !== e.analogy && arr.indexOf(a) === j; }).slice(0, 2);
            if (wrong.length === 2) { var m = mix(e.analogy, wrong, e.id); cards.push({ t: 'check', q: 'Which analogy fits **' + e.term + '**?', choices: m.choices, answer: m.answer, explain: e.term + ': ' + first(e.def) }); }
          }
        });
        var pairs = g.filter(function (e) { return e.analogy.length < 110; }).slice(0, 4).map(function (e) { return [e.term, e.analogy]; });
        if (pairs.length >= 3) cards.push({ t: 'match', prompt: 'Match each term to its analogy', pairs: pairs });
        cards.push({ t: 'recap', points: g.map(function (e) { return e.term + ': ' + first(e.def); }) });
        out.push({ id: 'index-' + cat.toLowerCase().replace(/[^a-z]+/g, '-') + '-' + (Math.floor(k / 5) + 1), gen: 'Terms', source: 'Concept index', title: cat + ': ' + g.map(function (e) { return e.term; }).slice(0, 3).join(', ') + (g.length > 3 ? '…' : ''), minutes: end - k > 5 ? 10 : 5, area: AREA[cat] || 'CS fundamentals', level: 'beginner', hook: 'Five terms, each with a definition, an analogy and an example.', cards: cards, next: '#/index?cat=' + encodeURIComponent(cat) });
      }
    });
    return out;
  }

  function fromCompare() {
    return OR.idx.sets().map(function (s) {
      var items = s.items.map(OR.idx.get).filter(Boolean), cards = [];
      cards.push({ t: 'learn', title: 'Why compare these?', body: items.map(function (e) { return '**' + e.term + '**: ' + e.def; }).join('\n\n') });
      for (var i = 0; i < s.rows.length; i += 3) {
        var part = s.rows.slice(i, i + 3);
        cards.push({ t: 'learn', title: 'How they differ' + (i ? ' (cont.)' : ''), body: part.map(function (r) { return '**' + r[0] + '**\n' + items.map(function (e, j) { return '- ' + e.term + ': ' + r[j + 1]; }).join('\n'); }).join('\n\n') });
      }
      (s.pick || []).forEach(function (p, j) {
        if (items.length < 2) return;
        var wrong = items.filter(function (e, x) { return x !== j; }).map(function (e) { return e.term; }).slice(0, 3), m = mix(items[j].term, wrong, s.id + j);
        cards.push({ t: 'check', q: 'Which would you pick? ' + plain(p), choices: m.choices, answer: m.answer, explain: items[j].term + ': ' + plain(p) });
      });
      if (s.tip) cards.push({ t: 'learn', title: 'Rule of thumb', body: s.tip });
      cards.push({ t: 'recap', points: [s.tip || items.map(function (e) { return e.term; }).join(' vs ')] });
      return { id: 'compare-' + s.id, gen: 'Compare', source: 'Compare', title: s.title, minutes: 5, area: AREA[items[0] && items[0].cat] || 'CS fundamentals', level: 'intermediate', hook: 'When to choose which, and what each costs.', cards: cards, next: '#/compare/' + s.items.join('~') };
    });
  }

  function fromMaster() {
    var out = [];
    (OR.master || []).forEach(function (s) {
      var blocks = String(s.body).split(/\n\s*\n/), cards = [], cur = '', n = 0;
      function words(x) { return x.split(/\s+/).length; }
      function flush() { if (cur) { cards.push({ t: 'learn', title: s.title + (cards.length ? ' (cont.)' : ''), body: cur }); cur = ''; } }
      var fence = false, acc = [], merged = [];
      blocks.forEach(function (b) { acc.push(b); fence = (acc.join('\n\n').match(/```/g) || []).length % 2 === 1; if (!fence) { merged.push(acc.join('\n\n')); acc = []; } });
      if (acc.length) merged.push(acc.join('\n\n'));
      merged.forEach(function (b) { if (cur && words(cur) + words(b) > 150) flush(); cur = cur ? cur + '\n\n' + b : b; });
      flush();
      cards.push({ t: 'recap', points: [first(s.body.replace(/^\|.*$/gm, '')), 'Everything on one page: CS Master'] });
      out.push({ id: 'master-' + s.id, gen: 'Section', source: 'CS Master', title: s.title, minutes: 10, area: ['data-modeling', 'pipelines', 'math-stats'].indexOf(s.id) >= 0 ? 'Data engineering' : ['ml', 'dl-llm', 'mlops'].indexOf(s.id) >= 0 ? 'AI' : s.id === 'databases' ? 'SQL' : s.id === 'distributed' ? 'System design' : 'CS fundamentals', level: 'intermediate', hook: 'The minimum you need on ' + s.title.toLowerCase() + '.', cards: cards, next: '#/cs-master' });
    });
    return out;
  }

  OR.quickSources = (OR.quickSources || []).concat([fromGlossary, fromCompare, fromMaster]);
})();
