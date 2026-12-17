// Checks the theory simulators against brute force. Run: node tools/test_theory.js
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const OR = { esc: String }, ctx = { window: { OR } }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'theory.js'), 'utf8'), ctx);
const T = OR.theoryEngine, strings = [''];
for (let n = 1; n <= 8; n++) for (let i = 0; i < 1 << n; i++) strings.push(i.toString(2).padStart(n, '0'));
for (const s of strings) {
  assert.strictEqual(T.runDFA(T.MACHINES.ends01, s).accepted, s.endsWith('01'), s);
  assert.strictEqual(T.runDFA(T.MACHINES.div3, s).accepted, parseInt(s || '0', 2) % 3 === 0, s);
  assert.strictEqual(T.runDFA(T.MACHINES.even1, s).accepted, (s.split('1').length - 1) % 2 === 0, s);
  const h = s.length / 2;
  assert.strictEqual(T.runTM(T.TURING.zeros, s).state === 'yes', s === '0'.repeat(h) + '1'.repeat(h), s);
  if (s) {
    const r = T.runTM(T.TURING.increment, s), out = Object.keys(r.tape).map(Number).sort((a, b) => a - b).map(k => r.tape[k]).join('').replace(/_/g, '');
    assert.strictEqual(parseInt(out, 2), parseInt(s, 2) + 1, s);
  }
}
const col = e => T.parseBool(e).rows.map(r => +r.out).join('');
assert.strictEqual(col('A & B | C'), '01010111');      // AND binds tighter than OR
assert.strictEqual(col('not A xor B'), '1001');
assert.strictEqual(col('A -> B -> A'), '1111');        // right associative
assert.strictEqual(col('(A -> B) <-> (!A | B)'), '1111');
for (const bad of ['', 'A &', '(A', 'A B', 'AB', 'A $ B', 'A|B|C|D|E|F']) assert.throws(() => T.parseBool(bad), undefined, bad);
console.log('theory OK');
