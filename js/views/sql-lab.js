/* Code Ready: SQL lab (#/cs/sql-lab). A real SQLite (sql.js, vendor/sqljs, loaded on first use) running in the browser.
   Free-play editor over example tables + graded practice questions (data/cs/sql-lab-data.js). A question is checked by
   running the learner's SQL and the reference solution on identical fresh databases and comparing the results. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc, D = function () { return OR.sqlLab; }, SQLP = null, LAB = 'sql-lab:free', PERSIST = 'code-ready:sqllab';

  function engine() {
    if (SQLP) return SQLP;
    SQLP = new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = new URL('vendor/sqljs/sql-asm.js', document.baseURI).href;
      s.onload = function () { window.initSqlJs().then(res, rej); }; s.onerror = function () { SQLP = null; rej(new Error('Could not load the SQL engine.')); };
      document.head.appendChild(s);
    });
    return SQLP;
  }
  function lit(v) { return v === null || v === undefined ? 'NULL' : /^-?\d+(\.\d+)?$/.test(v) ? v : "'" + String(v).replace(/'/g, "''") + "'"; }
  function seedSql() {   // the four older practice tables (OR.csSql) plus the lab's own
    var out = [D().seed], t = (OR.csSql || {}).tables || {};
    Object.keys(t).forEach(function (n) { out.push(t[n].ddl + ';'); t[n].rows.forEach(function (r) { out.push('INSERT INTO ' + n + ' VALUES (' + r.map(lit).join(',') + ');'); }); });
    return out.join('\n');
  }
  function newDb(SQL, extra) { var db = new SQL.Database(); db.run('PRAGMA foreign_keys = ON;'); db.run(seedSql()); if (extra) db.run(extra); return db; }
  function run(db, sql) {
    try { var sets = db.exec(sql); return { sets: sets.map(function (s) { return { cols: s.columns, rows: s.values }; }), changes: db.getRowsModified() }; }
    catch (e) { return { error: e.message || String(e) }; }
  }
  function cell(v) { return v === null ? '<td class="csf-null">NULL</td>' : '<td>' + esc(String(v)) + '</td>'; }
  function grid(s) {
    return '<div class="table-wrap"><table class="table csf-grid"><thead><tr>' + s.cols.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (s.rows.length ? s.rows.map(function (r) { return '<tr>' + r.map(cell).join('') + '</tr>'; }).join('') : '<tr><td colspan="' + s.cols.length + '" class="csf-null">No rows</td></tr>') + '</tbody></table></div>';
  }
  function resultHTML(r) {
    if (r.error) return '<p class="banner" data-tone="warn" role="alert">' + OR.icon('info') + '<span>' + esc(r.error) + '</span></p>';
    var h = r.sets.map(function (s) { return grid(s) + '<p class="faint">' + OR.plural(s.rows.length, 'row', 'rows') + '</p>'; }).join('');
    return h || '<p class="banner">' + OR.icon('check') + '<span>Ran without errors' + (r.changes ? ' (' + OR.plural(r.changes, 'row', 'rows') + ' changed by the last statement)' : '') + '. Select from the table to see what it holds.</span></p>';
  }
  function norm(s, ordered) {
    var rows = s.rows.map(function (r) { return JSON.stringify(r.map(function (v) { return typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v; })); });
    return { n: s.cols.length, rows: ordered ? rows : rows.sort() };
  }
  function lastSet(r) { return r.sets && r.sets.length ? r.sets[r.sets.length - 1] : null; }
  function grade(SQL, e, userSql) {
    var a = newDb(SQL), b = newDb(SQL);
    try {
      var ua = run(a, userSql), wa = run(b, e.solution);
      if (ua.error) return { ok: false, msg: ua.error, user: ua };
      var got = e.verify ? run(a, e.verify) : ua, want = e.verify ? run(b, e.verify) : wa, g = lastSet(got), w = lastSet(want);
      if (!g) return { ok: false, msg: 'Your SQL ran but produced no result to check. ' + (e.verify ? '' : 'End with a SELECT.'), user: ua };
      var x = norm(g, e.ordered), y = norm(w, e.ordered), ok = x.n === y.n && x.rows.join('|') === y.rows.join('|');
      return { ok: ok, user: e.verify ? { sets: [g] } : ua, want: w, msg: ok ? '' : 'The result is different from the expected one.' };
    } finally { a.close(); b.close(); }   // sql.js databases live in a fixed heap: always close them
  }

  function schemaHTML(db) {
    var t = db.exec("SELECT name FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY name");
    return (t.length ? t[0].values : []).map(function (r) {
      var n = r[0], cols = db.exec('PRAGMA table_info(' + n + ')')[0], cnt = db.exec('SELECT COUNT(*) FROM "' + n + '"')[0].values[0][0];
      return '<details class="csf-table"><summary><code>' + esc(n) + '</code><span class="faint">' + cnt + ' rows</span></summary><p class="sqlab-cols">' +
        cols.values.map(function (c) { return '<code>' + esc(c[1]) + '</code> <span class="faint">' + esc(c[2] || 'any') + (c[5] ? ' PK' : '') + (c[3] ? ' NOT NULL' : '') + '</span>'; }).join('<br>') +
        '</p><button class="btn btn-sm" type="button" data-sl="peek" data-t="' + esc(n) + '">SELECT * FROM ' + esc(n) + '</button></details>';
    }).join('');
  }
  function save(db) {
    try { var u = db.export(), s = ''; for (var i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); localStorage.setItem(PERSIST, btoa(s)); } catch (e) { /* too big or blocked: the lab still works */ }
  }
  function restore(SQL) {
    try { var s = localStorage.getItem(PERSIST); if (!s) return null; var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); var db = new SQL.Database(u); db.run('PRAGMA foreign_keys = ON;'); return db; } catch (e) { return null; }
  }
  function draft(id) { return OR.store.get().drafts['sql-lab:' + id] || {}; }
  function saveDraft(id, patch) { OR.store.update(function (s) { s.drafts['sql-lab:' + id] = Object.assign({}, s.drafts['sql-lab:' + id] || {}, patch); }); }

  function exHTML(e, i) {
    var d = draft(e.id);
    return '<article class="csf-ex" data-id="' + esc(e.id) + '"' + (d.mark ? ' data-mark="' + d.mark + '"' : '') + '>' +
      '<header class="csf-ex-head"><span class="bib-tag">' + String(i + 1).padStart(2, '0') + '</span><h3 class="csf-ex-title">' + esc(e.title) + '</h3><span class="chip">' + esc(e.level) + '</span>' +
      '<span class="csf-ex-state" data-state>' + (d.mark === 'right' ? OR.icon('check', 'icon-sm') + 'Solved' : '') + '</span></header>' +
      '<div class="prose"><p>' + OR.inline(e.q) + '</p></div>' +
      '<textarea class="textarea csf-query" rows="5" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Your SQL for ' + esc(e.title) + '" placeholder="Write SQL here">' + esc(d.text || '') + '</textarea>' +
      '<div class="btn-row"><button class="btn btn-primary" type="button" data-sl="check">' + OR.icon('check', 'icon-sm') + 'Check</button><button class="btn" type="button" data-sl="try">Run only</button><button class="btn" type="button" data-sl="sol" aria-expanded="false">' + OR.icon('eye', 'icon-sm') + 'Show solution</button></div>' +
      '<div class="sqlab-out" aria-live="polite"></div>' +
      '<div class="csf-solution" hidden><pre class="md-code"><code>' + esc(e.solution) + '</code></pre><div class="prose"><p>' + OR.inline(e.note) + '</p></div></div></article>';
  }

  function render(main) {
    var d = D(), done = d.exercises.filter(function (e) { return draft(e.id).mark === 'right'; }).length;
    var body = d.groups.map(function (g, gi) {
      var items = d.exercises.map(function (e, i) { return [e, i]; }).filter(function (p) { return p[0].g === gi; });
      return '<h2 class="section-title">' + esc(g) + '</h2><div class="csf-exs">' + items.map(function (p) { return exHTML(p[0], p[1]); }).join('') + '</div>';
    }).join('');
    main.innerHTML = '<div class="page csf"><div class="page-head"><div><h1 class="page-title display">SQL lab</h1><p class="page-lede">A real SQL database that runs in your browser, with example tables to explore. Type SQL, press Run, and see the result. Everything here is private and works offline; the table changes you make are kept on this device until you reset.</p></div>' +
      '<p class="csf-tally num" id="sl-tally" aria-live="polite">' + done + ' of ' + d.exercises.length + ' solved</p></div>' +
      '<p class="banner">' + OR.icon('info') + '<span>New to SQL? Read the <a href="#/cs/sql-basics">SQL from zero</a> lesson first, then come back. The engine is SQLite; the basics are the same in MySQL and PostgreSQL, and the notes say where they differ.</span></p>' +
      '<section class="csf-ex" aria-labelledby="sl-free"><h2 class="csf-ex-title" id="sl-free">Free play</h2><div class="sqlab"><div class="sqlab-schema"><h3 class="sub-title">Tables</h3><div id="sl-schema" class="csf-tables"><p class="faint">Loading the SQL engine…</p></div></div>' +
      '<div class="sqlab-main"><label class="field-label" for="sl-ed">Your SQL (Ctrl or Cmd + Enter to run)</label><textarea class="textarea csf-query" id="sl-ed" rows="8" spellcheck="false" autocomplete="off" autocapitalize="off">' + esc(draft('free').text || 'SELECT * FROM products;') + '</textarea>' +
      '<div class="btn-row"><button class="btn btn-primary" type="button" data-sl="run" disabled>' + OR.icon('bolt', 'icon-sm') + 'Run</button><button class="btn" type="button" data-sl="reset">Reset all tables</button></div>' +
      '<div class="sqlab-out" id="sl-out" aria-live="polite"></div>' +
      '<details class="tp-card"><summary>SQL cheat sheet</summary><div class="prose">' + d.cheat.map(function (c) { return '<p><strong>' + esc(c[0]) + '</strong></p><pre class="md-code"><code>' + esc(c[1]) + '</code></pre>'; }).join('') + '</div></details></div></div></section>' +
      '<h2 class="section-title">Practice questions</h2><p class="muted">Each question starts from the same fresh tables. Write SQL, press Check, and it compares your result with the reference answer. Create, update and delete questions are checked by looking at the tables afterwards.</p>' + body +
      '<h2 class="section-title">Learn SQL elsewhere</h2><div class="csf-grid-cards">' + d.links.map(function (l) { return '<a class="csf-card" href="' + esc(l[1]) + '" target="_blank" rel="noopener"><span class="csf-card-body"><strong class="csf-card-title">' + esc(l[0]) + '</strong><span class="csf-card-blurb">' + esc(l[2]) + '</span></span></a>'; }).join('') + '</div></div>';
    var root = main.firstChild, SQL = null, db = null, out = OR.$('#sl-out', root), ed = OR.$('#sl-ed', root);
    function paintSchema() { OR.$('#sl-schema', root).innerHTML = schemaHTML(db); }
    function runFree() {
      if (!db) return; var r = run(db, ed.value); out.innerHTML = resultHTML(r); if (!r.error) { paintSchema(); save(db); }
    }
    engine().then(function (S) { SQL = S; db = restore(S) || newDb(S); paintSchema(); OR.$('[data-sl="run"]', root).disabled = false; })
      .catch(function (e) { OR.$('#sl-schema', root).innerHTML = '<p class="banner" data-tone="warn">' + esc(e.message) + '</p>'; });
    var saveFree = OR.debounce(function (t) { saveDraft('free', { text: t }); }, 500);
    root.addEventListener('input', function (e) {
      if (e.target === ed) saveFree(ed.value); else if (e.target.classList.contains('csf-query')) saveDraft(e.target.closest('.csf-ex').dataset.id, { text: e.target.value });
    });
    root.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && e.target === ed) { e.preventDefault(); runFree(); } });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sl]'); if (!b) return; var k = b.dataset.sl;
      if (k === 'run') return runFree();
      if (k === 'peek') { ed.value = 'SELECT * FROM ' + b.dataset.t + ';'; saveDraft('free', { text: ed.value }); return runFree(); }
      if (k === 'reset') { if (!SQL) return; db.close(); db = newDb(SQL); try { localStorage.removeItem(PERSIST); } catch (x) { /* ignore */ } paintSchema(); out.innerHTML = '<p class="banner">' + OR.icon('check') + '<span>All tables are back to the starting examples.</span></p>'; return; }
      var art = b.closest('.csf-ex'), id = art.dataset.id, ex = d.exercises.filter(function (x) { return x.id === id; })[0], o = OR.$('.sqlab-out', art), ta = OR.$('textarea', art);
      if (k === 'sol') { var s = OR.$('.csf-solution', art), open = s.hidden; s.hidden = !open; b.setAttribute('aria-expanded', open); b.lastChild.textContent = open ? 'Hide solution' : 'Show solution'; return; }
      if (!SQL) { o.innerHTML = '<p class="faint">The SQL engine is still loading.</p>'; return; }
      if (k === 'try') { var t = newDb(SQL); o.innerHTML = resultHTML(run(t, ta.value)); t.close(); return; }
      if (k === 'check') {
        var g = grade(SQL, ex, ta.value), h;
        if (g.ok) {
          h = '<p class="banner" data-tone="ok">' + OR.icon('check') + '<span>Correct. Your result matches the reference answer.</span></p>' + (g.user && g.user.sets ? resultHTML(g.user) : '');
          saveDraft(id, { mark: 'right' }); art.dataset.mark = 'right'; OR.$('[data-state]', art).innerHTML = OR.icon('check', 'icon-sm') + 'Solved';
          OR.$('#sl-tally', root).textContent = d.exercises.filter(function (x) { return draft(x.id).mark === 'right'; }).length + ' of ' + d.exercises.length + ' solved';
        } else {
          h = '<p class="banner" data-tone="warn" role="alert">' + OR.icon('info') + '<span>' + esc(g.msg) + '</span></p>' + (g.user && g.user.sets ? '<h4 class="sub-title">Yours</h4>' + resultHTML(g.user) : '') + (g.want ? '<h4 class="sub-title">Expected</h4>' + grid(g.want) : '');
        }
        o.innerHTML = h;
      }
    });
  }
  OR.sqlLab.render = render;
  OR.sqlLab.grade = function (SQL, e, sql) { return grade(SQL, e, sql); };
  OR.sqlLab.engine = engine;
  OR.sqlLab.resultHTML = resultHTML;
  OR.sqlLab.scratch = function (sql) { return engine().then(function (SQL) { var db = newDb(SQL), r = run(db, sql); db.close(); return r; }); };   // Playground: example tables, fresh each run
})();
