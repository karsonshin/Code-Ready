/* Code Ready: systems visualizers with option pickers: CPU scheduling, cache and page replacement, rate limiting, load balancing, network flows. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc, K = OR.vizKit;
  var F = K.facts;

  // ---- CPU scheduling ----
  var CPU = {
    fcfs: ['First come, first served', 'Simple and fair by arrival, but one long job makes everything behind it wait (the convoy effect).', 'Batch work where order matters more than speed.'],
    sjf: ['Shortest job first', 'Lowest average waiting time of the non-preemptive policies, but long jobs can starve and you must know run times ahead.', 'Known, short jobs; can be approximated by predicting bursts.'],
    srtf: ['Shortest remaining time first', 'The preemptive version of SJF: optimal average waiting time, but many switches and the same starvation risk.', 'When short jobs must never wait behind long ones.'],
    rr: ['Round robin (quantum 2)', 'Fair and responsive: everyone gets a turn every cycle. Too small a quantum wastes time switching; too large turns it into FCFS.', 'Interactive and time-sharing systems.']
  };
  function parseProcs(t) {
    var p = t.split(/[\s,]+/).filter(Boolean).slice(0, 6).map(function (x) { var m = x.split(':'); return { n: m[0], at: +m[1], bt: +m[2] }; });
    return p.length && p.every(function (x) { return x.n && isFinite(x.at) && x.bt > 0 && x.bt <= 9 && x.at >= 0 && x.at <= 20; }) ? p : null;
  }
  function cpuFrames(algo, procs) {
    var rem = {}, fin = {}, tl = [], t = 0, run = null, ql = 0, queue = [], added = {}, out = [], done = 0, n = procs.length;
    procs.forEach(function (p) { rem[p.n] = p.bt; });
    function arrive() { procs.slice().sort(function (a, b) { return a.at - b.at; }).forEach(function (p) { if (p.at <= t && !added[p.n]) { added[p.n] = 1; queue.push(p); } }); }
    function ready() { return queue.filter(function (p) { return rem[p.n] > 0 && p !== run; }).map(function (p) { return p.n; }); }
    out.push({ step: 'start', note: CPU[algo][0] + ': each box is one time unit on the CPU. Process = name:arrival:burst.', tl: [], run: null, ready: [], t: 0 });
    while (done < n && t < 200) {
      arrive();
      if (algo === 'rr') { if (!run) { while (queue.length && rem[queue[0].n] <= 0) queue.shift(); run = queue.shift() || null; ql = 2; } }
      else if (algo === 'srtf') { var c = queue.filter(function (p) { return rem[p.n] > 0; }).sort(function (a, b) { return rem[a.n] - rem[b.n] || a.at - b.at; })[0]; run = c || null; }
      else if (!run) { var cs = queue.filter(function (p) { return rem[p.n] > 0; }); cs.sort(function (a, b) { return algo === 'fcfs' ? a.at - b.at : rem[a.n] - rem[b.n] || a.at - b.at; }); run = cs[0] || null; }
      if (!run) { tl.push('-'); t++; out.push({ step: 'idle', note: 'Nothing has arrived yet: the CPU is idle.', tl: tl.slice(), run: null, ready: [], t: t }); continue; }
      rem[run.n]--; tl.push(run.n); t++; ql--; arrive();
      var fin1 = rem[run.n] === 0, who = run.n;
      if (fin1) { fin[who] = t; done++; }
      out.push({ step: fin1 ? 'finish' : 'run', note: who + ' runs for one unit' + (fin1 ? ' and finishes at time ' + t + '.' : ' (' + rem[who] + ' left).'), tl: tl.slice(), run: who, ready: ready(), t: t });
      if (fin1) run = null; else if (algo === 'rr' && ql === 0) { queue.push(run); run = null; }
    }
    var rows = procs.map(function (p) { return [p.n, p.at, p.bt, fin[p.n], fin[p.n] - p.at, fin[p.n] - p.at - p.bt]; });
    var avgW = rows.reduce(function (s, r) { return s + r[5]; }, 0) / n, avgT = rows.reduce(function (s, r) { return s + r[4]; }, 0) / n;
    out.push({ step: 'done', note: 'Average waiting time ' + avgW.toFixed(2) + ', average turnaround ' + avgT.toFixed(2) + '. Waiting = finish − arrival − burst.', tl: tl, run: null, ready: [], t: t, table: rows });
    return out;
  }
  K('cpu-sched', {
    label: 'CPU scheduling algorithms',
    inputs: [{ k: 'algo', label: 'Algorithm', type: 'select', value: 'fcfs', options: Object.keys(CPU).map(function (k) { return [k, CPU[k][0]]; }) },
      { k: 'p', label: 'Processes name:arrival:burst', type: 'text', value: 'A:0:6 B:1:2 C:2:4 D:3:1' }],
    presets: [['Convoy effect', { p: 'A:0:9 B:1:1 C:2:1 D:3:1' }], ['All at once', { p: 'A:0:3 B:0:3 C:0:3' }]],
    steps: { run: { label: 'Run', tone: 'accent' }, finish: { label: 'Finish', tone: 'ok' } },
    frames: function (v) { var p = parseProcs(v.p); return p ? cpuFrames(v.algo, p) : 'Use name:arrival:burst, for example A:0:5 B:2:3 (burst 1 to 9, up to 6 processes).'; },
    paint: function (stage, f) {
      stage.innerHTML = '<div class="mv-gantt">' + f.tl.map(function (x) { return '<span class="mv-g' + (x === '-' ? ' idle' : '') + '" data-p="' + (x.charCodeAt(0) % 6) + '">' + esc(x === '-' ? '' : x) + '</span>'; }).join('') + '</div>' +
        '<dl class="va-read"><div><dt>time</dt><dd><b class="num">' + f.t + '</b></dd></div><div><dt>running</dt><dd><b>' + esc(f.run || '—') + '</b></dd></div><div><dt>waiting</dt><dd>' + esc(f.ready.join(' ') || '—') + '</dd></div></dl>' +
        (f.table ? '<table class="mv-tbl"><thead><tr><th>Process</th><th>Arrives</th><th>Burst</th><th>Finishes</th><th>Turnaround</th><th>Waited</th></tr></thead><tbody>' + f.table.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' : '');
    },
    facts: function (v) { var s = CPU[v.algo]; return F(s[0] + ': trade-offs', [['Behaviour', s[1]], ['Pick it when', s[2]], ['Preemptive', v.algo === 'fcfs' || v.algo === 'sjf' ? 'No: a running job finishes first' : 'Yes: the OS can interrupt a running job']]); }
  });

  // ---- Cache and page replacement ----
  var EV = {
    fifo: ['FIFO', 'Evicts the oldest entry. Trivial to build, but ignores how useful an entry is, and can get worse with more memory (Belady’s anomaly).', 'Very simple hardware or queues.'],
    lru: ['LRU (least recently used)', 'Evicts the entry unused the longest. Matches how real programs reuse recent data, at the cost of tracking recency on every access.', 'The common default for caches and page tables (often approximated).'],
    lfu: ['LFU (least frequently used)', 'Evicts the entry used the fewest times. Great when popularity is stable, but old favourites can hang around and new items are evicted too soon.', 'Stable popularity: CDNs, hot-key caches.'],
    opt: ['Optimal (Belady)', 'Evicts the entry whose next use is farthest away. Impossible in practice (needs the future) but is the yardstick for every other policy.', 'Only as a benchmark to measure other policies against.']
  };
  function evFrames(algo, refs, cap) {
    var mem = [], info = {}, out = [], faults = 0, hits = 0;
    out.push({ step: 'start', note: EV[algo][0] + ' with room for ' + cap + ' items. A hit is already in memory; a fault means loading it, evicting one if full.', mem: [], ref: null, faults: 0, hits: 0, ev: null });
    refs.forEach(function (r, i) {
      var hit = mem.indexOf(r) >= 0, ev = null;
      if (hit) { hits++; info[r].last = i; info[r].n++; }
      else {
        faults++;
        if (mem.length >= cap) {
          var v = mem[0];
          if (algo === 'lru') v = mem.slice().sort(function (a, b) { return info[a].last - info[b].last; })[0];
          else if (algo === 'lfu') v = mem.slice().sort(function (a, b) { return info[a].n - info[b].n || info[a].last - info[b].last; })[0];
          else if (algo === 'opt') { var far = -1; mem.forEach(function (m) { var nx = refs.indexOf(m, i + 1); if (nx < 0) nx = 1e9; if (nx > far) { far = nx; v = m; } }); }
          mem.splice(mem.indexOf(v), 1); delete info[v]; ev = v;
        }
        mem.push(r); info[r] = { last: i, n: 1, at: i };
      }
      out.push({ step: hit ? 'hit' : 'fault', note: 'Request ' + r + ': ' + (hit ? 'already there, a hit.' : 'not there, a FAULT' + (ev !== null ? '; evict ' + ev + '.' : ', loaded into a free slot.')), mem: mem.slice(), ref: r, faults: faults, hits: hits, ev: ev });
    });
    out.push({ step: 'done', note: faults + ' faults, ' + hits + ' hits (hit rate ' + Math.round(100 * hits / refs.length) + '%).', mem: mem.slice(), ref: null, faults: faults, hits: hits, ev: null });
    return out;
  }
  K('cache-evict', {
    label: 'Cache and page replacement policies',
    inputs: [{ k: 'algo', label: 'Policy', type: 'select', value: 'lru', options: Object.keys(EV).map(function (k) { return [k, EV[k][0]]; }) },
      { k: 'cap', label: 'Slots', type: 'select', value: '3', options: [['2', '2'], ['3', '3'], ['4', '4']] },
      { k: 'refs', label: 'Requests', type: 'text', value: '7 0 1 2 0 3 0 4 2 3 0 3 2' }],
    presets: [['Classic textbook', { refs: '7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1' }], ['Loop bigger than cache', { refs: '1 2 3 4 1 2 3 4 1 2 3 4' }], ['Hot item', { refs: '1 2 1 3 1 4 1 5 1 6' }]],
    steps: { hit: { label: 'Hit', tone: 'ok' }, fault: { label: 'Fault', tone: 'hard' } },
    frames: function (v) { var r = K.nums(v.refs, 24, 0, 99); return r ? evFrames(v.algo, r, +v.cap) : 'Use whole numbers separated by spaces.'; },
    paint: function (stage, f, v) {
      var cap = +v.cap, cells = []; for (var i = 0; i < cap; i++) cells.push(f.mem[i] === undefined ? '' : f.mem[i]);
      stage.innerHTML = '<p class="faint">Request</p><div class="va-row"><span class="va-cell ' + (f.step === 'hit' ? 'ok' : f.step === 'fault' ? 'dup' : '') + '"><b>' + (f.ref === null ? '–' : f.ref) + '</b></span></div><p class="faint">Memory</p><div class="va-row">' +
        cells.map(function (c) { return '<span class="va-cell' + (c !== '' && c === f.ref ? ' cur' : '') + '"><b>' + c + '</b></span>'; }).join('') + '</div>' + (f.ev !== null && f.ev !== undefined ? '<p class="faint">Evicted: <b>' + f.ev + '</b></p>' : '') +
        '<dl class="va-read"><div><dt>hits</dt><dd><b class="num">' + f.hits + '</b></dd></div><div><dt>faults</dt><dd><b class="num">' + f.faults + '</b></dd></div></dl>';
    },
    facts: function (v) { var s = EV[v.algo]; return F(s[0] + ': trade-offs', [['Behaviour', s[1]], ['Pick it when', s[2]]]); }
  });

  // ---- Rate limiting ----
  var RL = {
    fixed: ['Fixed window counter', 'One counter per window. Cheapest, but allows up to 2× the limit in a burst straddling a window edge.', 'Simple quotas where edge bursts are fine.'],
    log: ['Sliding window log', 'Stores every request time, so it is exact. Memory grows with the limit; costly at high volume.', 'Low limits that must be exact (login attempts).'],
    token: ['Token bucket', 'Tokens refill steadily; a request spends one. Allows short bursts up to the bucket size, then the steady rate.', 'APIs that tolerate bursts (the most common choice).'],
    leaky: ['Leaky bucket', 'Requests fill a bucket that drains at a fixed rate. Smooths traffic into a steady flow; bursts beyond capacity are rejected.', 'Protecting a backend that needs an even rate.']
  };
  var LIM = 3, WIN = 4;
  function rlFrames(algo, ts) {
    var out = [], allowed = 0, log = [], count = 0, win = -1, tok = LIM, last = ts[0], lvl = 0, sent = [];
    out.push({ step: 'start', note: RL[algo][0] + ': limit ' + LIM + ' requests per ' + WIN + ' time units. Each chip is a request arriving at that time.', sent: [], state: '', t: null });
    ts.forEach(function (t) {
      var ok, st;
      if (algo === 'fixed') { var w = Math.floor(t / WIN); if (w !== win) { win = w; count = 0; } ok = count < LIM; if (ok) count++; st = 'window ' + win + ' (time ' + w * WIN + '–' + (w * WIN + WIN - 1) + '), count ' + count + '/' + LIM; }
      else if (algo === 'log') { log = log.filter(function (x) { return x > t - WIN; }); ok = log.length < LIM; if (ok) log.push(t); st = 'requests in the last ' + WIN + ': ' + log.length + '/' + LIM + ' [' + log.join(', ') + ']'; }
      else if (algo === 'token') { tok = Math.min(LIM, tok + (t - last) * LIM / WIN); last = t; ok = tok >= 1; if (ok) tok--; st = 'tokens left: ' + tok.toFixed(2) + ' (refills ' + (LIM / WIN) + ' per unit, holds ' + LIM + ')'; }
      else { lvl = Math.max(0, lvl - (t - last) * LIM / WIN); last = t; ok = lvl + 1 <= LIM; if (ok) lvl++; st = 'bucket level: ' + lvl.toFixed(2) + '/' + LIM + ' (drains ' + (LIM / WIN) + ' per unit)'; }
      if (ok) allowed++; sent.push([t, ok]);
      out.push({ step: ok ? 'allow' : 'deny', note: 'Request at time ' + t + ': ' + (ok ? 'allowed.' : 'REJECTED (429 Too Many Requests).') + ' ' + st + '.', sent: sent.slice(), state: st, t: t });
    });
    out.push({ step: 'done', note: allowed + ' allowed, ' + (ts.length - allowed) + ' rejected.', sent: sent, state: '', t: null });
    return out;
  }
  K('rate-limit', {
    label: 'Rate limiting algorithms',
    inputs: [{ k: 'algo', label: 'Algorithm', type: 'select', value: 'fixed', options: Object.keys(RL).map(function (k) { return [k, RL[k][0]]; }) },
      { k: 'ts', label: 'Request times (increasing)', type: 'text', value: '0 1 2 3 4 4 5 5 6 9 9 9' }],
    presets: [['Edge burst', { ts: '2 3 3 4 4 5 5' }], ['Steady', { ts: '0 1 2 3 4 5 6 7 8 9' }], ['Big burst then quiet', { ts: '0 0 0 0 0 0 8 8 8' }]],
    steps: { allow: { label: 'Allowed', tone: 'ok' }, deny: { label: 'Rejected', tone: 'hard' } },
    frames: function (v) { var t = K.nums(v.ts, 24, 0, 60); if (!t) return 'Use whole-number times separated by spaces.'; return rlFrames(v.algo, t.slice().sort(function (a, b) { return a - b; })); },
    paint: function (stage, f) { stage.innerHTML = '<div class="va-row mv-chips">' + f.sent.map(function (x) { return '<span class="va-cell ' + (x[1] ? 'ok' : 'dup') + '"><b>' + x[0] + '</b></span>'; }).join('') + '</div><p class="mono">' + esc(f.state) + '</p>'; },
    facts: function (v) { var s = RL[v.algo]; return F(s[0] + ': trade-offs', [['Behaviour', s[1]], ['Pick it when', s[2]]]); }
  });

  // ---- Load balancing ----
  var LB = {
    rr: ['Round robin', 'Rotate through servers. Simple and even by count, but blind to how heavy each request is.', 'Similar, short requests on identical servers.'],
    lc: ['Least connections', 'Send to the server with the fewest active requests. Adapts to uneven request lengths; needs live counts.', 'Long-lived or uneven requests (uploads, websockets).'],
    wrr: ['Weighted round robin (3:1:1)', 'Round robin that gives bigger servers more turns. Handles unequal machines but is still blind to load.', 'Mixed server sizes.'],
    hash: ['Hash of client key', 'The same client always lands on the same server (sticky), which helps caches and sessions, but skews if some keys are hot.', 'Session affinity, per-user caches.']
  };
  function lbFrames(algo, costs) {
    var S = ['A', 'B', 'C'], load = [[], [], []], out = [], served = [0, 0, 0], wseq = [0, 0, 0, 1, 2];
    out.push({ step: 'start', note: LB[algo][0] + ': three servers. Each request has a cost (time units of work); every new arrival, servers finish one unit of work.', load: [[], [], []], to: -1, served: served.slice() });
    costs.forEach(function (c, i) {
      load = load.map(function (l) { return l.map(function (x) { return x - 1; }).filter(function (x) { return x > 0; }); });
      var s = algo === 'rr' ? i % 3 : algo === 'wrr' ? wseq[i % 5] : algo === 'hash' ? (i % 4) % 3 : load.map(function (l) { return l.length; }).indexOf(Math.min.apply(null, load.map(function (l) { return l.length; })));
      load[s].push(c); served[s]++;
      out.push({ step: 'route', note: 'Request ' + (i + 1) + ' (cost ' + c + ') goes to server ' + S[s] + '. Active requests: A ' + load[0].length + ', B ' + load[1].length + ', C ' + load[2].length + '.', load: load.map(function (l) { return l.slice(); }), to: s, served: served.slice() });
    });
    var work = load.map(function (l) { return l.reduce(function (a, b) { return a + b; }, 0); });
    out.push({ step: 'done', note: 'Requests served per server: A ' + served[0] + ', B ' + served[1] + ', C ' + served[2] + '. Work still queued: A ' + work[0] + ', B ' + work[1] + ', C ' + work[2] + '.', load: load, to: -1, served: served });
    return out;
  }
  K('load-balancer', {
    label: 'Load balancing strategies',
    inputs: [{ k: 'algo', label: 'Strategy', type: 'select', value: 'rr', options: Object.keys(LB).map(function (k) { return [k, LB[k][0]]; }) },
      { k: 'c', label: 'Request costs (1 to 9)', type: 'text', value: '5 1 1 6 1 1 7 1 2 1' }],
    presets: [['Heavy requests line up', { c: '8 1 1 8 1 1 8 1 1 8' }], ['All equal', { c: '2 2 2 2 2 2 2 2' }]],
    steps: { route: { label: 'Route', tone: 'accent' } },
    frames: function (v) { var c = K.nums(v.c, 16, 1, 9); return c ? lbFrames(v.algo, c) : 'Use whole numbers from 1 to 9.'; },
    paint: function (stage, f) {
      stage.innerHTML = '<div class="mv-servers">' + ['A', 'B', 'C'].map(function (n, i) { return '<div class="mv-server' + (f.to === i ? ' hot' : '') + '"><strong>Server ' + n + '</strong><div class="mv-stack">' +
        f.load[i].map(function (x) { return '<span style="height:' + (10 + x * 8) + 'px">' + x + '</span>'; }).join('') + '</div><small>' + f.served[i] + ' served</small></div>'; }).join('') + '</div>';
    },
    facts: function (v) { var s = LB[v.algo]; return F(s[0] + ': trade-offs', [['Behaviour', s[1]], ['Pick it when', s[2]]]); }
  });

  // ---- Network flows (message sequences) ----
  var FLOWS = {
    tcp: ['TCP three-way handshake', ['Client', 'Server'], [[0, 1, 'SYN seq=x', 'The client asks to open a connection and says where its numbering starts.'], [1, 0, 'SYN-ACK seq=y, ack=x+1', 'The server agrees, and says where its own numbering starts.'], [0, 1, 'ACK ack=y+1', 'The client confirms. Both sides now know the other is reachable and in sync.'], [0, 1, 'DATA (request)', 'Data can now flow. One round trip was spent before the first byte.']], 'Costs one round trip before data; in return you get reliable ordered delivery. Reusing connections (keep-alive, HTTP/2) avoids paying it repeatedly.'],
    loss: ['TCP loss and retransmission', ['Client', 'Server'], [[0, 1, 'DATA seq=100', 'First chunk sent.'], [1, 0, 'ACK 101', 'Received, expecting byte 101 next.'], [0, 1, 'DATA seq=101 ✕ lost', 'This packet is lost in the network.', 1], [0, 1, 'timeout… DATA seq=101 again', 'No ACK arrives before the timer fires, so the sender retransmits.'], [1, 0, 'ACK 102', 'Recovered. The app never saw a gap.']], 'TCP hides loss at the cost of latency spikes (head-of-line blocking). UDP-based protocols such as QUIC retransmit per stream to reduce this.'],
    close: ['TCP connection close', ['Client', 'Server'], [[0, 1, 'FIN', 'The client has no more data to send.'], [1, 0, 'ACK', 'Server acknowledges; it may still send its own data.'], [1, 0, 'FIN', 'Server is also finished.'], [0, 1, 'ACK', 'Client acknowledges, then waits (TIME_WAIT) in case that ACK is lost.']], 'Each direction closes independently, so closing takes up to four messages. Many short connections pile up in TIME_WAIT, another reason to reuse connections.'],
    dns: ['DNS lookup (uncached)', ['Browser', 'Resolver', 'Root', 'TLD (.com)', 'Authoritative'], [[0, 1, 'example.com?', 'The browser asks its recursive resolver.'], [1, 2, 'example.com?', 'The resolver starts at a root server.'], [2, 1, 'ask the .com servers', 'The root only knows who handles .com.'], [1, 3, 'example.com?', 'Ask the .com (TLD) server.'], [3, 1, 'ask ns1.example.com', 'The TLD knows the domain’s own name servers.'], [1, 4, 'example.com?', 'Ask the authoritative server.'], [4, 1, '93.184.216.34 (TTL 300s)', 'The real answer, with how long it may be cached.'], [1, 0, '93.184.216.34', 'The resolver returns it and caches it for the TTL.']], 'Caching makes most lookups one hop. A long TTL means fewer lookups but slower changes when you move servers; a short TTL does the reverse.'],
    tls: ['TLS 1.3 handshake', ['Client', 'Server'], [[0, 1, 'ClientHello + key share', 'Supported ciphers and the client’s half of a key exchange.'], [1, 0, 'ServerHello + key share + certificate + Finished', 'The server picks a cipher, sends its half, proves its identity with a certificate. Everything after is encrypted.'], [0, 1, 'Finished', 'The client verifies the certificate and confirms the shared keys.'], [0, 1, 'Encrypted application data', 'HTTP now flows over the encrypted channel.']], 'TLS 1.3 needs one round trip (TLS 1.2 needed two). Session resumption and 0-RTT can skip it for returning clients, with replay-attack caveats.'],
    http: ['HTTP with a CDN cache', ['Browser', 'CDN', 'Origin'], [[0, 1, 'GET /logo.png', 'First visit: ask the nearby CDN.'], [1, 2, 'GET /logo.png (cache miss)', 'The CDN does not have it, so it asks the origin.'], [2, 1, '200 OK + Cache-Control: max-age=3600', 'The origin answers and says how long it may be cached.'], [1, 0, '200 OK', 'The CDN stores a copy and forwards it.'], [0, 1, 'GET /logo.png If-None-Match: "v1"', 'Later visit: ask if the cached copy is still fresh.'], [1, 0, '304 Not Modified', 'Nothing to download: a tiny response.']], 'Caching trades freshness for speed and load. Long max-age is fastest; versioned file names let you cache forever and still update.']
  };
  function flowFrames(id) { var f = FLOWS[id], out = [{ step: 'start', note: f[0] + '. Step forward to send each message.', n: 0 }]; f[2].forEach(function (m, i) { out.push({ step: m[4] ? 'lost' : 'msg', note: m[3], n: i + 1 }); }); return out; }
  K('net-flows', {
    label: 'Network protocol message flows',
    inputs: [{ k: 'f', label: 'Protocol', type: 'select', value: 'tcp', options: Object.keys(FLOWS).map(function (k) { return [k, FLOWS[k][0]]; }) }],
    steps: { msg: { label: 'Message', tone: 'accent' }, lost: { label: 'Lost', tone: 'hard' } },
    frames: function (v) { return flowFrames(v.f); },
    paint: function (stage, f, v) {
      var d = FLOWS[v.f], N = d[1].length;
      stage.innerHTML = '<div class="mv-seq" style="grid-template-columns:repeat(' + 2 * N + ',1fr)">' + d[1].map(function (a, i) { return '<div class="mv-actor" style="grid-column:' + (2 * i + 1) + '/span 2">' + esc(a) + '</div>'; }).join('') +
        d[2].slice(0, f.n).map(function (m, i) { var lo = Math.min(m[0], m[1]), hi = Math.max(m[0], m[1]);
          return '<div class="mv-msg' + (m[4] ? ' lost' : '') + (i === f.n - 1 ? ' cur' : '') + '" data-dir="' + (m[1] > m[0] ? 'r' : 'l') + '" style="grid-column:' + (2 * lo + 2) + '/' + (2 * hi + 2) + '">' + esc(m[2]) + '</div>'; }).join('') + '</div>';
    },
    facts: function (v) { return F(FLOWS[v.f][0] + ': trade-offs', [['Cost and trade-off', FLOWS[v.f][3]]]); }
  });
})();
