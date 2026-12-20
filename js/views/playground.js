/* Code Ready: Playground (#/playground). A real-editor scratchpad for every language on My stack: Monaco (the VS Code editor) with
   syntax colors, autocomplete, snippets and bracket matching. Running: JavaScript, Python (Pyodide), SQL (SQLite) and HTML work in the
   browser; most others run through the public Wandbox service (needs internet); Kotlin is editor-only. Code autosaves per language in
   drafts.playground (assistant.js writes there too). */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc, wbList = null;
  function langs() { return OR.ideLangs; }
  function byId(id) { return langs().filter(function (l) { return l.id === id; })[0] || langs()[0]; }
  function draft() { return OR.store.get().drafts.playground || {}; }
  function saveCode(id, text) { OR.store.update(function (s) { var d = Object.assign({}, s.drafts.playground || {}); d[id] = text; d.lang = id; d.at = Date.now(); s.drafts.playground = d; }); }
  var saveSoon = OR.debounce(saveCode, 400);

  var PREFER = { 'C': /^gcc-\d.*-c$/, 'C++': /^gcc-\d[\d.]*$/, 'Java': /^openjdk/, 'C#': /^dotnetcore/, 'Rust': /^rust-/, 'Go': /^go-/, 'Ruby': /^ruby-\d/, 'PHP': /^php-/, 'Swift': /^swift-/, 'R': /^r-/, 'TypeScript': /^typescript/, 'Bash script': /^bash/ };
  function compiler(lang) {
    var p = wbList ? Promise.resolve(wbList) : fetch('https://wandbox.org/api/list.json').then(function (r) { return r.json(); }).then(function (d) { wbList = d; return d; });
    return p.then(function (d) {
      var mine = d.filter(function (x) { return x.language === lang && !/head/.test(x.name); }), re = PREFER[lang], hit = re && mine.filter(function (x) { return re.test(x.name); })[0];
      var c = hit || mine[0]; if (!c) throw new Error('No online compiler found for ' + lang + '.'); return c.name;
    });
  }
  function wandbox(l, code, stdin) {
    var lang = l.run.slice(3);
    if (lang === 'Java') code = code.replace(/\bpublic(\s+class\s+Main\b)/, '$1');   // Wandbox saves the file as prog.java, so the class cannot be public
    return compiler(lang).then(function (name) {
      function go(left) {   // the free service sometimes says "resource temporarily unavailable" when busy: try again a couple of times
        return fetch('https://wandbox.org/api/compile.json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ compiler: name, code: code, stdin: stdin || '', save: false }) })
          .then(function (r) { return r.json(); }).then(function (r) {
            if (left > 0 && /OCI runtime error|temporarily unavailable|failed to exec pid1/.test((r.compiler_error || '') + (r.program_error || ''))) return new Promise(function (ok) { setTimeout(ok, 3000); }).then(function () { return go(left - 1); });
            return { name: name, r: r };
          });
      }
      return go(4);
    });
  }
  // C and C++: a bundled Clang (WebAssembly) in a module worker, so it works offline. Rejects if the worker cannot start.
  function clang(l, code, stdin, status) {
    return new Promise(function (resolve, reject) {
      var w, started = false, timer;
      try { w = new Worker(new URL('js/cworker.js', document.baseURI), { type: 'module' }); } catch (e) { reject(e); return; }
      function end(fn, v) { clearTimeout(timer); w.terminate(); fn(v); }
      function arm(ms, msg) { clearTimeout(timer); timer = setTimeout(function () { end(resolve, '<p class="banner" data-tone="warn" role="alert">' + OR.icon('info') + '<span>' + msg + '</span></p>'); }, ms); }
      arm(120000, 'The compiler took too long to load. Try again.');
      w.onerror = function (e) { if (started) end(resolve, '<p class="banner" data-tone="warn" role="alert">' + OR.icon('info') + '<span>' + esc(e.message || 'The compiler crashed.') + '</span></p>'); else end(reject, e); };
      w.onmessage = function (e) {
        var m = e.data; started = true;
        if (m.type === 'status') { status(m.text); if (m.text === 'Running…') arm(10000, 'Stopped after 10 seconds. Look for an infinite loop.'); return; }
        var h = '';
        if (m.compile) h += '<h4 class="sub-title">Compiler</h4>' + pre(m.compile, 'warn');
        else {
          if (m.stdout) h += '<h4 class="sub-title">Output</h4>' + pre(m.stdout);
          if (m.stderr) h += '<h4 class="sub-title">Errors</h4>' + pre(m.stderr, 'warn');
          if (!h) h = '<p class="banner">' + OR.icon('check') + '<span>Ran with no output.</span></p>';
          h += '<p class="faint">Exit status ' + esc(m.status) + '</p>';
        }
        end(resolve, h);
      };
      w.postMessage({ lang: l.id, code: code, stdin: stdin });
    });
  }
  function pre(text, tone) { return '<pre class="md-code pgx-pre"' + (tone ? ' data-tone="' + tone + '"' : '') + '><code>' + esc(text) + '</code></pre>'; }

  OR.views.playground = {
    title: function () { return 'Playground'; },
    render: function (main) {
      var d = draft(), cur = byId(d.lang || 'py'), ed = null, plain = null;
      var groups = [['Runs in your browser', function (l) { return l.run === 'js' || l.run === 'py' || l.run === 'sql' || l.run === 'html' || l.run === 'clang'; }], ['Runs online (needs internet)', function (l) { return /^wb:/.test(l.run || ''); }], ['Editor only', function (l) { return !l.run; }]];
      var opts = groups.map(function (g) { return '<optgroup label="' + g[0] + '">' + langs().filter(g[1]).map(function (l) { return '<option value="' + l.id + '">' + esc(l.name) + '</option>'; }).join('') + '</optgroup>'; }).join('');
      main.innerHTML = '<div class="page"><div class="page-head"><div><h1 class="page-title display">Playground</h1><p class="page-lede">A real code editor for every language in your stack: colors, autocomplete (Ctrl Space), snippets, bracket matching and Ctrl Enter to run. Your code is saved for each language.</p></div><a class="btn" href="#/cs/sql-lab">' + OR.icon('code', 'icon-sm') + 'SQL lab</a></div>' +
        '<div class="pgx"><div class="pgx-bar"><label class="field-label">Language <select class="select" id="pgx-lang">' + opts + '</select></label>' +
        '<button class="btn btn-primary" type="button" id="pgx-run">' + OR.icon('play', 'icon-sm') + 'Run</button><button class="btn" type="button" id="pgx-reset">Reset to starter</button><a class="btn" id="pgx-learn" href="#/skills">Learn this language</a></div>' +
        '<p class="faint" id="pgx-note"></p><div class="pgx-edit" id="pgx-edit" aria-label="Code editor"><p class="faint">Loading the editor…</p></div>' +
        '<details class="tp-card" id="pgx-stdin-box"><summary>Input for your program (stdin)</summary><textarea class="textarea csf-query" id="pgx-stdin" rows="3" spellcheck="false"></textarea></details>' +
        '<div id="pgx-out" class="pgx-out" aria-live="polite"></div></div></div>';
      var sel = OR.$('#pgx-lang', main), host = OR.$('#pgx-edit', main), out = OR.$('#pgx-out', main), note = OR.$('#pgx-note', main);
      sel.value = cur.id;
      function code() { return ed ? ed.getValue() : plain.value; }
      function paintMeta() {
        note.textContent = cur.note || (/^wb:/.test(cur.run || '') ? 'Runs on the public Wandbox service, so it needs internet. Your code is sent there to run and nothing else is shared.' : '');
        OR.$('#pgx-learn', main).href = '#/skills/' + cur.skill;
        OR.$('#pgx-run', main).disabled = !cur.run; OR.$('#pgx-stdin-box', main).hidden = !/^wb:|^clang$/.test(cur.run || '');
        out.innerHTML = '';
      }
      function show(l) {
        cur = l; paintMeta(); var text = typeof draft()[l.id] === 'string' ? draft()[l.id] : l.starter;
        if (ed) ed.setModel(l.id, text); else if (plain) plain.value = text;
        saveCode(l.id, text);
      }
      OR.ide.registerLangs().then(function (monaco) {
        host.innerHTML = ''; host.style.minHeight = '380px';
        ed = OR.ide.create(host, { label: 'Code editor', onChange: function (id, v) { saveSoon(id, v); }, onRun: run });
        show(cur); ed.focus();
      }).catch(function () {
        host.innerHTML = '<textarea class="textarea csf-query pgx-plain" spellcheck="false" aria-label="Code editor"></textarea>'; plain = OR.$('textarea', host);
        plain.addEventListener('input', function () { saveSoon(cur.id, plain.value); });
        plain.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); } });
        show(cur);
      });
      function run() {
        if (!cur.run) return; var l = cur, src = code(), btn = OR.$('#pgx-run', main); btn.disabled = true; out.innerHTML = '<p class="faint">Running…' + (/^wb:/.test(l.run) ? ' Online compilers can take up to a minute, and retry if the free service is busy.' : '') + '</p>';
        function done(html) { if (l === cur) out.innerHTML = html; btn.disabled = false; }
        function fail(e) { done('<p class="banner" data-tone="warn" role="alert">' + OR.icon('info') + '<span>' + esc((e && e.message) || String(e)) + (/^wb:/.test(l.run) ? ' Check your internet connection.' : '') + '</span></p>'); }
        function wbShow(x) {
          var r = x.r, h = '';
          if (r.compiler_error) h += '<h4 class="sub-title">Compiler</h4>' + pre(r.compiler_error, 'warn');
          if (r.program_output) h += '<h4 class="sub-title">Output</h4>' + pre(r.program_output);
          if (r.program_error) h += '<h4 class="sub-title">Errors</h4>' + pre(r.program_error, 'warn');
          if (!h) h = '<p class="banner">' + OR.icon('check') + '<span>Ran with no output.</span></p>';
          done(h + '<p class="faint">Exit status ' + esc(r.status || '0') + ' · ' + esc(x.name) + '</p>');
        }
        if (l.run === 'clang') clang(l, src, OR.$('#pgx-stdin', main).value, function (m) { if (l === cur) out.innerHTML = '<p class="faint">' + esc(m) + '</p>'; }).then(done, function () {
          // the module worker can't start (e.g. opened from file://): use the online compiler instead
          wandbox({ run: 'wb:' + (l.id === 'c' ? 'C' : 'C++') }, src, OR.$('#pgx-stdin', main).value).then(wbShow, fail);
        });
        else if (l.run === 'js' || l.run === 'py') OR.runner.run({ lang: l.id, code: src, tests: null }).then(function (r) { r.lang = l.id; done(OR.resultsHTML(r, null)); }, fail);
        else if (l.run === 'sql') OR.sqlLab.engine().then(function () { return OR.sqlLab.scratch(src); }).then(function (r) { done(OR.sqlLab.resultHTML(r)); }, fail);
        else if (l.run === 'html') { done('<iframe class="pgx-frame" sandbox="allow-scripts" title="Preview"></iframe>'); OR.$('.pgx-frame', main).srcdoc = src; }
        else wandbox(l, src, OR.$('#pgx-stdin', main).value).then(wbShow, fail);
      }
      sel.addEventListener('change', function () { show(byId(sel.value)); if (ed) ed.focus(); });
      OR.$('#pgx-run', main).addEventListener('click', run);
      OR.$('#pgx-reset', main).addEventListener('click', function () { var t = cur.starter; if (ed) ed.reset(cur.id, t); else if (plain) plain.value = t; saveCode(cur.id, t); out.innerHTML = ''; });
      return function () { if (ed) ed.dispose(); };
    }
  };
})();
