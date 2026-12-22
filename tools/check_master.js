// Validates CS Master sections and extracts their Python blocks to a scratch dir for running. Run: node tools/check_master.js [outdir]
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), OR = { esc: String, cheatsheets: [] }, ctx = { window: { OR }, OR, console }; vm.createContext(ctx);
const dir = d => fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.js')).map(f => d + '/' + f);
['data/curriculum.js'].concat(dir('data/cs'), dir('data/theory'), ['data/more/helper.js'], dir('data/more').filter(f => !f.endsWith('helper.js')), dir('data/cheatsheets'), dir('data/master'), dir('data/index'), ['data/paths.js']).forEach(f => { try { vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f }); } catch (e) { if (/master/.test(f)) throw e; } });
const topics = new Set((OR.curriculum || []).map(t => t.id)), cs = new Set((OR.cs || []).map(t => t.id)), th = new Set((OR.theory || []).map(t => t.id)), sheets = new Set((OR.cheatsheets || []).map(t => t.id));
const errs = [], ids = new Set(), orders = new Set(); let words = 0, py = 0;
OR.master.forEach(s => {
  if (ids.has(s.id)) errs.push('dup ' + s.id); ids.add(s.id); if (orders.has(s.order)) errs.push('dup order ' + s.order); orders.add(s.order);
  s.roles.split(' ').forEach(r => { if (!['cs', 'swe', 'de', 'ml'].includes(r)) errs.push(s.id + ' bad role ' + r); });
  if ((s.body.match(/```/g) || []).length % 2) errs.push(s.id + ' unclosed fence'); if (/~/.test(s.body)) errs.push(s.id + ' stray tilde');
  words += s.body.split(/\s+/).length;
  (s.deeper || []).forEach(([l, h]) => {
    const m = h.match(/^#\/(topic|cs|theory|cheatsheets)\/([^/?]+)/); if (m && !({ topic: topics, cs, theory: th, cheatsheets: sheets })[m[1]].has(m[2])) errs.push(s.id + ' dead link ' + h);
  });
  if (process.argv[2]) (s.body.match(/```python\n[\s\S]*?```/g) || []).forEach((b, i) => { fs.writeFileSync(path.join(process.argv[2], `${s.id}-${i}.py`), b.replace(/```python\n|```/g, '')); py++; });
});
(OR.paths || []).forEach(p => p.steps.forEach(([k, id]) => {
  const ok = k === 'master' ? OR.master.some(m => m.id === id) : k === 'compare' ? OR.compare.some(c => c[0] === id) : k === 'track' ? cs.has(id) : k === 'theory' ? th.has(id) : k === 'link';
  if (!ok) errs.push('path ' + p.id + ': unknown ' + k + ' ' + id);
}));
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log('master OK: ' + OR.master.length + ' sections, ~' + words + ' words' + (py ? ', ' + py + ' python blocks' : ''));
