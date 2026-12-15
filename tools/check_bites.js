// Validates Quick Learn bite files (data/quick/*.js, OR.bites): card types, answers, sizes.
const fs = require('fs'), path = require('path'), vm = require('vm');
const AREAS = ['Data engineering', 'Data science', 'SQL', 'Cloud', 'System design', 'Patterns', 'Algorithms', 'CS fundamentals', 'AI', 'Tools', 'Career'];
let bad = 0; const ids = new Set();
for (const f of process.argv.slice(2).map(x => path.resolve(x))) {
  const OR = { bites: [] }, ctx = { window: { OR }, OR, console }; vm.createContext(ctx);
  try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx); } catch (e) { console.log('  does not load: ' + e.message); bad++; continue; }
  for (const b of OR.bites) {
    const say = m => { bad++; console.log(`  ${path.basename(f)} ${b.id}: ${m}`); };
    if (!b.id || ids.has(b.id)) say('missing or duplicate id'); ids.add(b.id);
    if (!b.title || !b.hook || !b.next) say('needs title, hook, next');
    if (b.minutes !== 10 && b.minutes !== 30) say('minutes must be 10 or 30');
    if (AREAS.indexOf(b.area) < 0) say('unknown area ' + b.area);
    if (['beginner', 'intermediate', 'advanced'].indexOf(b.level) < 0) say('bad level');
    const cards = b.cards || [], inter = cards.filter(c => /^(check|order|match|fill)$/.test(c.t)).length;
    const [lo, hi, mi] = b.minutes === 10 ? [9, 16, 4] : [22, 40, 9];
    if (cards.length < lo || cards.length > hi) say(`has ${cards.length} cards (want ${lo}-${hi})`);
    if (inter < mi) say(`only ${inter} interactive cards (want ${mi}+)`);
    if (!cards.length || cards[cards.length - 1].t !== 'recap') say('last card must be a recap');
    cards.forEach((c, i) => {
      const w = `card ${i} (${c.t})`;
      switch (c.t) {
        case 'learn': { const n = String(c.body || '').split(/\s+/).length; if (!c.title || n < 25) say(w + ' too thin'); if (n > 230) say(w + ` too long (${n} words)`); if ((String(c.body).match(/```/g) || []).length % 2) say(w + ' unclosed fence'); break; }
        case 'check': { const a = [].concat(c.answer); if (!c.q || !c.explain || (c.choices || []).length < 2 || a.some(x => !(x >= 0 && x < c.choices.length))) say(w + ' malformed'); break; }
        case 'order': if (!c.prompt || (c.items || []).length < 3 || new Set(c.items).size !== c.items.length) say(w + ' needs 3+ distinct items'); break;
        case 'match': if (!c.prompt || (c.pairs || []).length < 3 || (c.pairs || []).some(p => !p || p.length !== 2 || !p[0] || !p[1]) || new Set(c.pairs.map(p => p[1])).size !== c.pairs.length) say(w + ' needs 3+ pairs with distinct right sides'); break;
        case 'fill': if (!c.prompt || (c.prompt.match(/___/g) || []).length !== 1 || !c.answer) say(w + ' needs exactly one ___ and an answer'); break;
        case 'code': if (!c.code || !/^(py|sql|js|sh)$/.test(c.lang)) say(w + ' needs code and lang py|sql|js|sh'); break;
        case 'recap': if ((c.points || []).length < 2) say(w + ' needs points'); break;
        default: say(w + ' unknown type');
      }
    });
    (b.refs || []).forEach(r => { if (!Array.isArray(r) || !/^https:\/\//.test(r[1] || '')) say('bad ref ' + JSON.stringify(r)); });
  }
  console.log(`  ${path.basename(f)}: ${OR.bites.length} bites (${OR.bites.filter(b => b.minutes === 10).length} x 10 min, ${OR.bites.filter(b => b.minutes === 30).length} x 30 min)`);
}
console.log(bad ? bad + ' problem(s)' : 'bites OK'); process.exit(bad ? 1 : 0);
