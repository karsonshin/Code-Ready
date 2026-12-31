/* Code Ready: cloud sync through a private GitHub repository you own.
   Progress is one JSON file (offer-ready/state.json) and stored documents are another (offer-ready/docs.json), written with the
   GitHub Contents API using a fine-grained token that you paste on each device. The token lives only in that browser
   (localStorage, never in a backup). Every device that connects to the same repo sees the same history: each change is
   pushed a few seconds later, and each device pulls on open, on return to the tab, and every 15 seconds. Changes from two devices
   are merged (see merge3()) instead of one overwriting the other. */
(function () {
  'use strict';
  var OR = window.OR, KEY = 'offer-ready:sync', BASE = 'offer-ready:sync-base', API = 'https://api.github.com', STATE = 'offer-ready/state.json', DOCS = 'offer-ready/docs.json';
  var busy = false, queued = false, pushTimer = null, waitingSince = 0, applying = false, status = { text: '', error: '', at: 0 };

  /* ---------- Local settings (this browser only) ---------- */
  function cfg() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function setCfg(patch) { try { localStorage.setItem(KEY, JSON.stringify(Object.assign(cfg(), patch))); } catch (e) { /* storage blocked */ } }
  function connected() { var c = cfg(); return !!(c.repo && c.token); }

  /* ---------- Small helpers ---------- */
  function toB64(text) { var b = new TextEncoder().encode(text), bin = '', n = 0x8000; for (var i = 0; i < b.length; i += n) bin += String.fromCharCode.apply(null, b.subarray(i, i + n)); return btoa(bin); }
  function fromB64(s) { var bin = atob(s.replace(/\s/g, '')), b = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return new TextDecoder().decode(b); }
  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function device() { var c = cfg(); if (c.device) return c.device; var d = Math.random().toString(36).slice(2, 8); setCfg({ device: d }); return d; }
  function announce() { OR.emit('sync', status); }

  /* ---------- GitHub Contents API ---------- */
  async function gh(method, path, body, accept, etag) {
    var c = cfg(), headers = { Authorization: 'Bearer ' + c.token, Accept: accept || 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    if (body) headers['Content-Type'] = 'application/json';
    if (etag) headers['If-None-Match'] = etag;
    var res;
    try { res = await fetch(API + '/repos/' + c.repo + path, { method: method, headers: headers, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' }); }
    catch (e) { throw new Error('Offline, or GitHub could not be reached.'); }
    if (res.status === 401) throw new Error('GitHub rejected the token. Make a new one and reconnect.');
    if (res.status === 403 || res.status === 429) {
      var why = '';
      try { why = (await res.json()).message || ''; } catch (e) { /* no body */ }
      if (res.status === 429 || res.headers.get('x-ratelimit-remaining') === '0' || /rate limit/i.test(why)) throw new Error('GitHub rate limit reached. It will retry later.');
      if (/not accessible by/i.test(why)) throw new Error('The token cannot open files in ' + c.repo + '. On GitHub, edit the token: select that repository and set Contents to Read and write.');
      throw new Error('GitHub refused (' + res.status + '): ' + (why || 'no reason given'));
    }
    return res;
  }
  // Resolves { sha, text, etag } or null when the file does not exist yet, or { unchanged: true } on a 304.
  async function getFile(path, etag) {
    var res = await gh('GET', '/contents/' + path, null, null, etag);
    if (res.status === 304) return { unchanged: true };
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('GitHub answered ' + res.status + ' reading ' + path + '.');
    var j = await res.json(), text;
    if (j.content && j.encoding === 'base64') text = fromB64(j.content);
    else { var raw = await gh('GET', '/contents/' + path, null, 'application/vnd.github.raw+json'); if (!raw.ok) throw new Error('GitHub answered ' + raw.status + ' reading ' + path + '.'); text = await raw.text(); }
    return { sha: j.sha, text: text, etag: res.headers.get('etag') };
  }
  // Returns the new sha. Throws { conflict: true } when the file changed since `sha`.
  async function putFile(path, text, sha) {
    var res = await gh('PUT', '/contents/' + path, { message: 'sync from ' + device() + ' ' + new Date().toISOString(), content: toB64(text), sha: sha || undefined });
    if (res.status === 409 || res.status === 422) { var e = new Error('conflict'); e.conflict = true; throw e; }
    if (res.status === 404) throw new Error('The token cannot write to that repository. Give it Contents: Read and write.');
    if (!res.ok) throw new Error('GitHub answered ' + res.status + ' writing ' + path + '.');
    return (await res.json()).content.sha;
  }

  /* ---------- Three-way merge ----------
     base = what this device and the repo last agreed on, a = this device, b = the repo, pa = a changed more recently.
     Whatever only one side changed is taken from that side, deletions included. Only when both changed the same thing does a rule decide.
     With no base (first connect) nothing counts as deleted: the two are combined. */
  function eq(a, b) {
    if (a === b) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
    var ka = Object.keys(a).filter(function (k) { return a[k] !== undefined; }), kb = Object.keys(b).filter(function (k) { return b[k] !== undefined; });
    return ka.length === kb.length && ka.every(function (k) { return eq(a[k], b[k]); });
  }
  function by(field) { return function (x) { return (x && x[field]) || 0; }; }
  // Records whose fields belong together: when both sides changed one, the further-along copy is kept whole.
  var WHOLE = [
    [/^problems\.[^.]+$/, by('updated')], [/^(scroll\..+|place|brainrot\.position)$/, by('at')],
    [/^cards\.[^.]+$/, function (x) { return (x.seen || 0) + ' ' + (x.last || ''); }],
    [/^quizzes\.[^.]+$/, function (x) { return Object.keys(x.checked || {}).length; }],
    [/^detective\.cases\..+$/, by('last')], [/^detective\.byPattern\..+$/, by('total')], [/^(plan|session)$/, function () { return 0; }]
  ];
  var COUNTER = /^(activity\.[^.]+\.[^.]+|brainrot\.xp)$/;   // both devices did work: add both, do not pick one
  function idOf(it) { return it && (it.id != null ? 'id:' + it.id : it.hash ? 'hash:' + it.hash : JSON.stringify(it)); }
  function merge3(base, a, b, pa, path, synced) {
    if (eq(a, b)) return a;
    if (base !== undefined && eq(a, base)) return b;
    if (base !== undefined && eq(b, base)) return a;
    if (a === undefined || a === null) return b;
    if (b === undefined || b === null) return a;
    for (var i = 0; i < WHOLE.length; i++) if (WHOLE[i][0].test(path)) {
      var x = WHOLE[i][1](a), y = WHOLE[i][1](b);
      return x > y ? a : y > x ? b : pa ? a : b;
    }
    if (Array.isArray(a) && Array.isArray(b)) return mergeList(Array.isArray(base) ? base : [], a, b, pa, path, synced);
    if (isObj(a) && isObj(b)) return mergeKeys(isObj(base) ? base : {}, a, b, pa, path, synced);
    if (typeof a === 'number' && typeof b === 'number') {
      if (synced && COUNTER.test(path)) return Math.max(0, a + b - (base || 0));
      return /^settings\./.test(path) ? (pa ? a : b) : Math.max(a, b);
    }
    if (typeof a === 'boolean' && typeof b === 'boolean') return a || b;
    return pa ? a : b;
  }
  function mergeKeys(base, a, b, pa, path, synced) {
    var out = {};
    Object.keys(Object.assign({}, a, b)).forEach(function (k) {
      var x = a[k], y = b[k], z = base[k];
      if (z !== undefined && ((x === undefined && eq(y, z)) || (y === undefined && eq(x, z)))) return;   // deleted on one side, untouched on the other
      var v = merge3(z, x, y, pa, path ? path + '.' + k : k, synced);
      if (v !== undefined) out[k] = v;
    });
    return out;
  }
  function mergeList(base, a, b, pa, path, synced) {
    function index(list) { var m = new Map(); list.forEach(function (it) { m.set(idOf(it), it); }); return m; }
    var mz = index(base), ma = index(a), mb = index(b), out = [];
    new Set(Array.from((pa ? ma : mb).keys()).concat(Array.from((pa ? mb : ma).keys()))).forEach(function (k) {
      var x = ma.get(k), y = mb.get(k), z = mz.get(k);
      if (z !== undefined && ((x === undefined && eq(y, z)) || (y === undefined && eq(x, z)))) return;
      out.push(merge3(z, x, y, pa, path + '[]', synced));
    });
    return out;
  }
  function merge(base, a, b, pa) {
    var o = mergeKeys(base || {}, a, b, pa, '', !!base);
    o.history = (o.history || []).sort(function (x, y) { return (y.at || 0) - (x.at || 0); }).slice(0, 15);
    if (o.detective && o.detective.log) o.detective.log = o.detective.log.sort(function (x, y) { return String(x.date).localeCompare(String(y.date)); }).slice(-300);
    var chat = o.drafts && o.drafts['ai:chat'];
    if (chat) chat.sort(function (x, y) { return (x.ts || 0) - (y.ts || 0); });
    return o;
  }
  function isBlank(s) { return !s.settings.onboarded && !Object.keys(s.activity).length && !Object.keys(s.problems).length; }
  // Where you are reading is not worth an upload on its own; it travels with the next real change.
  function work(s) { var o = Object.assign({}, s); delete o.scroll; delete o.place; delete o.history; delete o.createdAt; return o; }

  function loadBase() { try { return JSON.parse(localStorage.getItem(BASE)); } catch (e) { return null; } }
  // A stale base would invent deletions, so it is removed first: if the write fails (storage full) the next merge just combines.
  function saveBase(state) { try { localStorage.removeItem(BASE); if (state) localStorage.setItem(BASE, JSON.stringify(state)); } catch (e) { /* no base */ } }
  function clean(state) { return OR.store.parseBackup(JSON.stringify({ app: 'offer-ready', data: state })).state; }

  /* ---------- Documents (IndexedDB) ---------- */
  function wrapDocs() {
    ['put', 'remove', 'clear'].forEach(function (name) {
      var orig = OR.docs[name]; if (!orig) return;
      OR.docs[name] = function () { var r = orig.apply(OR.docs, arguments); if (!applying) { setCfg({ docsDirty: true, docsRev: (cfg().docsRev || 0) + 1 }); schedule(); } return r; };
    });
  }
  async function docsToPayload() {
    var recs = await OR.docs.list(), out = [];
    for (var i = 0; i < recs.length; i++) { var r = recs[i], meta = {}; Object.keys(r).forEach(function (k) { if (k !== 'blob') meta[k] = r[k]; }); meta.data = r.blob ? await OR.dataURL.fromBlob(r.blob) : null; out.push(meta); }
    return out;
  }
  // cfg.docsIds lists the documents the repo had last time, which is how a deletion is told apart from a new file.
  // ponytail: if this device and another both edit documents between two passes, this device's copy wins; merge per document if that matters.
  async function syncDocs(c) {
    var remote = await getFile(DOCS, c.docsEtag), rev = c.docsRev || 0, base = {}, there = {}, here = {};
    var unchanged = !!(remote && remote.unchanged);
    if (unchanged && !c.docsDirty) return;
    (c.docsIds || []).forEach(function (id) { base[id] = 1; });
    var rd = remote && !unchanged ? JSON.parse(remote.text).docs || [] : [];
    (await OR.docs.list()).forEach(function (d) { here[d.id] = 1; });
    if (remote && !unchanged) {
      rd.forEach(function (d) { there[d.id] = 1; });
      applying = true;
      try {
        for (var id in here) if (base[id] && !there[id]) await OR.docs.remove(id);
        for (var i = 0; i < rd.length; i++) {
          var d = Object.assign({}, rd[i]);
          if (here[d.id] ? c.docsDirty || remote.sha === c.docsSha : base[d.id]) continue;   // ours is newer, or we deleted it
          d.blob = d.data ? OR.dataURL.toBlob(d.data) : null; delete d.data; await OR.docs.put(d);
        }
      } finally { applying = false; }
    }
    var all = await OR.docs.list(), ids = all.map(function (d) { return d.id; });
    var differs = !unchanged && (remote ? ids.length !== rd.length || ids.some(function (id) { return !there[id]; }) : ids.length > 0);
    var sha = remote && !unchanged ? remote.sha : c.docsSha, etag = remote && !unchanged ? remote.etag : c.docsEtag;
    if (c.docsDirty || differs) { sha = await putFile(DOCS, JSON.stringify({ v: 1, docs: await docsToPayload() }), sha); etag = null; }
    setCfg({ docsSha: sha, docsEtag: etag, docsIds: ids, docsDirty: (cfg().docsRev || 0) !== rev });
  }

  /* ---------- The sync pass ---------- */
  async function pass() {
    var c = cfg(), blank = isBlank(OR.store.get());   // a wiped browser takes the repo's copy, it never overwrites it
    var remote = await getFile(STATE, blank ? null : c.etag), push = false, sha = c.sha;
    if (remote && !remote.unchanged) {
      sha = remote.sha;
      if (blank || sha !== c.sha) {
        var rstate = OR.store.parseBackup(remote.text).state, rsaved = JSON.parse(remote.text).savedAt || 0, local = OR.store.get();
        var merged = blank ? rstate : clean(merge(loadBase(), local, rstate, (cfg().changedAt || 0) >= rsaved));
        var news = !eq(work(merged), work(local));
        saveBase(rstate);   // this device now includes the repo's copy, so only its own changes differ from it
        if (!eq(merged, local)) { applying = true; OR.store.replaceState(merged); applying = false; }
        if (news) OR.emit('synced');
        push = !eq(work(merged), work(rstate));
        setCfg({ dirty: push });
      } else push = !!cfg().dirty;
      setCfg({ sha: sha, etag: remote.etag });
    } else if (remote && remote.unchanged) push = !!c.dirty || !!cfg().dirty;
    else push = true; // nothing in the repo yet: this device seeds it
    if (push) {
      var rev = cfg().rev || 0, data = OR.store.get();
      var sent = JSON.stringify(data), body = JSON.stringify({ app: 'offer-ready', version: data.version, v: 1, savedAt: Date.now(), device: device(), data: data });
      sha = await putFile(STATE, body, sha);
      saveBase(JSON.parse(sent));
      setCfg({ sha: sha, etag: null, dirty: (cfg().rev || 0) !== rev });   // changes made during the upload go next time
    }
    await syncDocs(cfg());
  }

  async function sync(reason) {
    if (!connected()) return;
    if (busy) { queued = true; return; }
    busy = true; clearTimeout(pushTimer); waitingSince = 0;
    status.error = '';
    try {
      OR.store.flush();
      var run = async function () {
        for (var tries = 0; tries < 3; tries++) {
          try { await pass(); break; }
          catch (e) { applying = false; if (e.conflict && tries < 2) { setCfg({ etag: null, sha: null, docsEtag: null }); continue; } throw e; }
        }
      };
      // One tab at a time, so two tabs of this browser do not merge against each other.
      await (navigator.locks ? navigator.locks.request('or-sync', run) : run());
      status.at = Date.now(); setCfg({ lastSync: status.at });
    } catch (e) { status.error = e.message || 'Sync failed.'; }
    busy = false; announce();
    if (queued || (!status.error && (cfg().dirty || cfg().docsDirty))) { queued = false; schedule(); }
  }
  // Upload 4 seconds after you stop, and at least every 20 while you keep going.
  function schedule() {
    clearTimeout(pushTimer); waitingSince = waitingSince || Date.now();
    pushTimer = setTimeout(function () { sync('change'); }, Math.max(0, Math.min(4000, waitingSince + 20000 - Date.now())));
  }

  OR.sync = {
    connected: connected,
    status: function () { var c = cfg(); return { connected: connected(), repo: c.repo || '', at: status.at || c.lastSync || 0, error: status.error, busy: busy }; },
    connect: async function (repo, token) {
      repo = String(repo || '').trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '').replace(/\/$/, '');
      if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error('Write the repository as owner/name, for example karsonshin/offer-ready-data.');
      if (!token) throw new Error('Paste the token.');
      var prev = cfg(); if (prev.repo !== repo) { saveBase(null); setCfg({ docsIds: null }); }
      setCfg({ repo: repo, token: token.trim(), sha: null, etag: null, docsSha: null, docsEtag: null, dirty: true });
      var res = await gh('GET', '', null);
      if (res.status === 404) { setCfg({ repo: prev.repo || '', token: prev.token || '' }); throw new Error('That repository was not found, or the token cannot see it. Check the name and that the token is limited to it.'); }
      if (!res.ok) { setCfg({ repo: prev.repo || '', token: prev.token || '' }); throw new Error('GitHub answered ' + res.status + '.'); }
      var info = await res.json();
      if (info.permissions && info.permissions.push === false) { setCfg({ repo: prev.repo || '', token: prev.token || '' }); throw new Error('The token can read but not write. Give it Contents: Read and write.'); }
      await sync('connect'); announce();
      if (status.error) throw new Error(status.error);
    },
    disconnect: function () { try { localStorage.removeItem(KEY); localStorage.removeItem(BASE); } catch (e) { /* ignore */ } status = { text: '', error: '', at: 0 }; announce(); },
    now: function () { return sync('manual'); },
    merge: merge   // for tools/check_sync.js
  };

  wrapDocs();
  OR.on('state', function () { if (applying || !connected()) return; setCfg({ dirty: true, changedAt: Date.now(), rev: (cfg().rev || 0) + 1 }); schedule(); });
  // An imported backup must not read as "everything missing from it was deleted".
  OR.on('restored', function () { saveBase(null); setCfg({ docsIds: null }); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (cfg().dirty || cfg().docsDirty) sync('hide'); } else sync('show'); });
  addEventListener('online', function () { sync('online'); });
  addEventListener('focus', function () { sync('focus'); });
  // An unchanged repo answers 304, which does not count against GitHub's rate limit, so checking often is cheap.
  setInterval(function () { if (!document.hidden) sync('poll'); }, 15000);
  setTimeout(function () { sync('open'); }, 1500);
})();
