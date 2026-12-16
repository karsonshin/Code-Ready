// Validates data/plus/*.js (OR.plus: extra notes added under existing lessons and tracks). Usage: node tools/check_plus.js [files]
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const OR = { topics: [], cs: [], certs: [], skills: [], patterns: [], gened: [], extras: {} }, ctx = { window: { OR }, OR, console }; vm.createContext(ctx);
for (const m of html.matchAll(/src="(data\/(topics|cs|certs|gened)\/[^"]+)"/g)) vm.runInContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), ctx);
const ids = new Set([].concat(OR.topics, OR.cs, OR.certs).map(t => t.id));
for (const f of fs.readdirSync(path.join(root, 'data/cs'))) { const c = { window: { OR: { cs: [] } } }; c.OR = c.window.OR; vm.createContext(c); try { vm.runInContext(fs.readFileSync(path.join(root, 'data/cs', f), 'utf8'), c); c.OR.cs.forEach(t => ids.add(t.id)); } catch (e) { /* sql add-ons need their base file */ } }
let bad = 0, n = 0;
const files = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(path.join(root, 'data/plus')).map(f => path.join('data/plus', f));
for (const f of files) {
  const c = { window: {} }; vm.createContext(c);
  try { vm.runInContext(fs.readFileSync(path.resolve(f), 'utf8'), c); } catch (e) { console.log('  ' + f + ' does not load: ' + e.message); bad++; continue; }
  for (const [id, notes] of Object.entries((c.window.OR || {}).plus || {})) {
    if (!ids.has(id)) { console.log(`  ${f}: unknown lesson id ${id}`); bad++; }
    notes.forEach((x, i) => {
      n++;
      if (!x.title || !x.body) { console.log(`  ${f}: ${id}[${i}] needs title and body`); bad++; }
      if ((String(x.body).match(/```/g) || []).length % 2) { console.log(`  ${f}: ${id}[${i}] unclosed code fence`); bad++; }
    });
  }
}
console.log(bad ? bad + ' problem(s)' : `plus OK: ${n} notes in ${files.length} file(s)`); process.exit(bad ? 1 : 0);
