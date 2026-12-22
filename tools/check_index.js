// Validates the concept index and comparisons, and tests the comparison-question parser. Run: node tools/check_index.js
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), OR = { esc: String, inline: String }, ctx = { window: { OR }, OR, console }; vm.createContext(ctx);
const load = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
const dir = d => fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.js')).map(f => d + '/' + f);
['data/curriculum.js'].concat(dir('data/cs'), dir('data/theory'), ['data/more/helper.js'], dir('data/more').filter(f => !f.endsWith('helper.js')), dir('data/index')).forEach(f => { try { load(f); } catch (e) { if (f.startsWith('data/index')) throw e; } });
load('js/index.js');
const X = OR.idx, G = OR.glossary, ids = new Set(), errs = [];
const topics = new Set((OR.curriculum || []).map(t => t.id)), cs = new Set((OR.cs || []).map(t => t.id)), th = new Set((OR.theory || []).map(t => t.id));
G.forEach(r => {
  const [id, term, cat, def, ana, ex, x = {}] = r;
  if (ids.has(id)) errs.push('duplicate id ' + id); ids.add(id);
  if (!term || !cat || !def || !ana) errs.push('missing field in ' + id);
  if (def.length < 30 || ana.length < 15) errs.push('too short: ' + id);
  if (def.length > 420) errs.push('def too long: ' + id);
  if (!/^[a-z0-9-]+$/.test(id)) errs.push('bad id ' + id);
});
G.forEach(r => {
  const x = r[6] || {};
  (x.vs ? x.vs.split(/\s+/) : []).forEach(v => { if (!ids.has(v)) errs.push(r[0] + ': vs unknown ' + v); });
  const m = (x.see || '').match(/^#\/(topic|cs|theory)\/([^/]+)/);
  if (x.see && !/^#\/(system-design|cs|topic|theory)/.test(x.see)) errs.push(r[0] + ': odd see ' + x.see);
  if (m && !({ topic: topics, cs, theory: th })[m[1]].has(m[2])) errs.push(r[0] + ': see target missing ' + x.see);
});
const sids = new Set();
OR.compare.forEach(r => {
  const [id, title, items, rows, pick] = r;
  if (sids.has(id)) errs.push('dup set ' + id); sids.add(id);
  items.forEach(i => { if (!ids.has(i)) errs.push(id + ': unknown item ' + i); });
  rows.forEach(row => { if (row.length !== items.length + 1) errs.push(id + ': row "' + row[0] + '" has ' + (row.length - 1) + ' cells for ' + items.length + ' items'); });
  if (!pick || pick.length !== items.length) errs.push(id + ': pick length');
});
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
const names = q => { const r = X.parseCompare(q); return r && r.map(e => e.id).join(','); };
const cases = [
  ['difference between group by and having', 'group-by,having'],
  ['What is the difference between a data lake and a data warehouse?', 'data-lake,data-warehouse'],
  ['lakes vs warehouses', 'data-lake,data-warehouse'],
  ['compare group by, having and where', 'group-by,having,where'],
  ['union vs union all', 'union,union-all'],
  ['TCP or UDP?', 'tcp,udp'],
  ['when should I use a stack or a queue', 'stack,queue'],
  ['etl vs elt', 'etl,elt'],
  ['precision vs recall', 'precision,recall'],
  ['difference between process and thread', 'process,thread'],
  ['what is a mutex', null], ['group by', null], ['bubble sort vs banana', null]
];
cases.forEach(([q, want]) => assert.strictEqual(names(q) || null, want, q + ' => ' + names(q)));
const def = q => { const r = X.parseDefine(q); return r && r.id; };
[['what is a mutex', 'mutex'], ['Define CTE', 'cte'], ['explain data lakes', 'data-lake'], ['what does idempotency mean', 'idempotency'], ['what is the best sorting algorithm', null], ['what is', null]].forEach(([q, w]) => assert.strictEqual(def(q) || null, w, q + ' => ' + def(q)));
assert.ok(X.compareHTML(['group-by', 'having', 'where']).includes('Pick it when'));
assert.ok(X.compareHTML(['group-by', 'having']).includes('<th scope="col">'));
assert.ok(X.compareHTML(['dfs', 'trie']).includes('No written trade-off table'));
console.log('index OK: ' + G.length + ' terms, ' + OR.compare.length + ' comparisons, ' + new Set(G.map(r => r[2])).size + ' categories');
