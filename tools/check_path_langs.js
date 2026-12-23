// Compiles and runs the JavaScript, Java and C++ versions of the entries in data/qa/algo-path.js.
// JS is also covered by tools/check_qa.js (checkJs); Java and C++ get their tests from tools/path-lang-tests/*.js.
// Usage: node tools/check_path_langs.js [entry-id ...]
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process'), os = require('os');
const root = path.join(__dirname, '..');
const OR = { qa: [] }, ctx = { window: { OR }, OR, console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'data/qa/algo-path.js'), 'utf8'), ctx);
const T = {};
for (const f of fs.readdirSync(path.join(__dirname, 'path-lang-tests'))) Object.assign(T, require(path.join(__dirname, 'path-lang-tests', f)));
const only = process.argv.slice(2); let bad = 0, n = 0;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pathlang-'));
for (const e of OR.qa) {
  if (only.length && !only.includes(e.id)) continue;
  const t = T[e.id], c = e.code || {};
  for (const l of ['js', 'java', 'cpp']) if (!c[l]) { console.log(`  ${e.id}: no ${l} version`); bad++; }
  if (!t) { console.log(`  ${e.id}: no Java/C++ tests`); bad++; continue; }
  if (c.java) {
    n++; const d = path.join(dir, 'j-' + e.id); fs.mkdirSync(d);
    fs.writeFileSync(path.join(d, 'Main.java'), 'import java.util.*;\n' + c.java + '\npublic class Main {\n static void check(boolean c) { if (!c) throw new AssertionError(); }\n public static void main(String[] args) throws Exception {\n' + t.java + '\n System.out.println("ok");\n }\n}\n');
    let r = cp.spawnSync('javac', ['-d', d, path.join(d, 'Main.java')], { encoding: 'utf8' });
    if (r.status === 0) r = cp.spawnSync('java', ['-cp', d, 'Main'], { encoding: 'utf8', timeout: 20000 });
    if (r.status !== 0 || !/ok/.test(r.stdout)) { bad++; console.log(`  ${e.id}: java failed: ${(r.stderr || r.stdout).trim().split('\n').slice(0, 4).join(' | ')}`); }
  }
  if (c.cpp) {
    n++; const f = path.join(dir, 'c-' + e.id + '.cpp'), exe = f + '.out';
    fs.writeFileSync(f, c.cpp + '\n#include <algorithm>\n#include <cassert>\n#include <cstdlib>\n#include <iostream>\n#include <vector>\n#include <string>\n#include <map>\nint main() {\n' + t.cpp + '\n std::cout << "ok\\n";\n}\n');
    let r = cp.spawnSync('c++', ['-std=c++17', '-O0', '-Wall', '-o', exe, f], { encoding: 'utf8' });
    if (r.status === 0) r = cp.spawnSync(exe, [], { encoding: 'utf8', timeout: 20000 });
    if (r.status !== 0 || !/ok/.test(r.stdout)) { bad++; console.log(`  ${e.id}: c++ failed: ${(r.stderr || r.stdout).trim().split('\n').slice(0, 4).join(' | ')}`); }
  }
}
console.log(bad ? `${bad} problem(s) in ${n} Java/C++ programs` : `Java and C++ OK (${n} programs)`);
process.exit(bad ? 1 : 0);
