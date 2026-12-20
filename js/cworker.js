/* Code Ready: C/C++ compiler worker. Compiles with a bundled Clang (WebAssembly, vendor/clang) and runs the result with a small WASI shim,
   all in the browser with no internet. Module worker: message in {lang, code, stdin}, messages out {type:'status'|'done', ...}. */
import { WASI, File, OpenFile, ConsoleStdout, PreopenDirectory } from '../vendor/wasi-shim/index.js';

const dec = new TextDecoder(), enc = new TextEncoder();
let clang = null;

self.onmessage = async (e) => {
  const { lang, code, stdin } = e.data, cpp = lang === 'cpp', src = cpp ? 'main.cpp' : 'main.c';
  const res = { type: 'done', compile: '', stdout: '', stderr: '', status: 0 };
  try {
    if (!clang) { self.postMessage({ type: 'status', text: 'Loading the compiler (first run takes a few seconds)…' }); clang = await import('../vendor/clang/bundle.js'); }
    self.postMessage({ type: 'status', text: 'Compiling…' });
    let diag = '', files;
    try {
      // -fno-exceptions: the bundled C++ library has no exception runtime. ponytail: programs that use throw/try won't compile.
      files = await clang.runClang([cpp ? 'clang++' : 'clang', '-O1', '-w'].concat(cpp ? ['-fno-exceptions', '-std=c++20'] : ['-std=c17'], [src, '-o', 'a.out']), { [src]: code },
        { stderr: (b) => { if (b) diag += dec.decode(b); }, stdout: (b) => { if (b) diag += dec.decode(b); } });
    } catch (err) { res.compile = diag || String(err.message || err); self.postMessage(res); return; }
    self.postMessage({ type: 'status', text: 'Running…' });
    const out = [], errs = [];
    const wasi = new WASI(['main'], [], [
      new OpenFile(new File(enc.encode(stdin || ''))),
      new ConsoleStdout((b) => out.push(b.slice())),
      new ConsoleStdout((b) => errs.push(b.slice())),
      new PreopenDirectory('/', new Map())
    ]);
    const inst = await WebAssembly.instantiate(await WebAssembly.compile(files['a.out']), { wasi_snapshot_preview1: wasi.wasiImport });
    try { res.status = wasi.start(inst); } catch (err) { res.status = 1; errs.push(enc.encode(String(err.message || err))); }
    const join = (a) => { const d = new TextDecoder(); return a.map((x) => d.decode(x, { stream: true })).join('') + d.decode(); };
    res.stdout = join(out); res.stderr = join(errs);
  } catch (err) { res.stderr = String(err.message || err); res.status = 1; }
  self.postMessage(res);
};
