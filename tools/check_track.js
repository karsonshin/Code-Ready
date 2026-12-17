// Validates a track file: CS tracks (OR.cs, data/cs), certification guides (OR.certs, data/certs),
// skill pages (OR.skills, data/skills) and the patterns playbook (OR.cs too). Structure, quiz answers, card ids, section lengths.
const fs = require('fs'), path = require('path'), vm = require('vm');
let bad = 0;
const MIN = { cs: [12, 10, 15], certs: [12, 10, 15], skills: [6, 6, 8], patterns: [12, 10, 15], gened: [10, 10, 15], theory: [8, 8, 12] }; // sections, quiz, cards
for (const f of process.argv.slice(2).map(x => path.resolve(x))) {
  const OR = { cs: [], certs: [], skills: [], patterns: [], gened: [], theory: [] }, ctx = { window: { OR }, OR, console }; vm.createContext(ctx);
  try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx); } catch (e) { console.log('  does not load: ' + e.message); bad++; continue; }
  const say = m => { bad++; console.log(`  ${path.basename(f)}: ${m}`); };
  const quizOk = (q, i, where) => { const a = [].concat(q.answer); if (!q.q || !q.explain || (q.choices || []).length < 3 || a.some(x => !(x >= 0 && x < q.choices.length))) say(`${where} ${i} is malformed`); };
  for (const ns of Object.keys(MIN)) for (const t of OR[ns]) {
    const [ms, mq, mc] = MIN[ns];
    if (!t.id || !t.title || !t.blurb) say('needs id, title, blurb');
    if ((t.sections || []).length < ms) say(`needs at least ${ms} sections (has ${(t.sections || []).length})`);
    const sid = new Set();
    (t.sections || []).forEach(s => {
      if (!s.id || sid.has(s.id)) say('bad or duplicate section id ' + s.id); sid.add(s.id);
      const w = String(s.body || '').split(/\s+/).length; if (w < 150) say(`section ${s.id} is thin (${w} words)`); if (w > 1100) say(`section ${s.id} is very long (${w} words)`);
      if ((String(s.body).match(/```/g) || []).length % 2) say(`section ${s.id} has an unclosed code fence`);
    });
    if ((t.quiz || []).length < mq) say(`needs at least ${mq} quiz questions`);
    (t.quiz || []).forEach((q, i) => quizOk(q, i, 'quiz'));
    const cid = new Set(); if ((t.cards || []).length < mc) say(`needs at least ${mc} cards`);
    (t.cards || []).forEach(c => { if (!c.id || cid.has(c.id) || !c.front || !c.back) say('bad card ' + c.id); cid.add(c.id); });
    if (ns === 'certs') {
      const x = t.exam || {};
      if (!x.code || !x.name || !x.provider || !x.officialUrl || !x.asOf) say('exam needs code, name, provider, officialUrl, asOf');
      const doms = (x.domains || []).map(d => d.id);
      if (!doms.length) say('exam.domains is empty');
      if ((t.practice || []).length < 40) say(`practice exam needs at least 40 questions (has ${(t.practice || []).length})`);
      (t.practice || []).forEach((q, i) => { quizOk(q, i, 'practice'); if (doms.indexOf(q.domain) < 0) say(`practice ${i} has unknown domain ${q.domain}`); });
      (x.domains || []).forEach(d => (d.sections || []).forEach(s => { if (!sid.has(s)) say(`domain ${d.id} points at missing section ${s}`); }));
    }
    if (ns === 'gened') { if (!t.why || !t.analogy || (t.connects || []).length < 3) say('gened track needs why, analogy and 3+ connects'); }
    if (t.connects && t.connects.some(c => !Array.isArray(c) || !/^#\//.test(c[1] || ''))) say('connects entries must be [label, #/route, note]');
    if (ns === 'skills' && !t.mine) say('skill page needs `mine` (how it shows up on the resume)');
    console.log(`  ${ns}/${t.id}: ${t.sections.length} sections, ${(t.quiz || []).length} quiz, ${(t.cards || []).length} cards` + (t.practice ? `, ${t.practice.length} practice` : '') + `, ~${t.sections.reduce((n, s) => n + String(s.body).split(/\s+/).length, 0)} words`);
  }
}
console.log(bad ? bad + ' problem(s)' : 'track OK'); process.exit(bad ? 1 : 0);
