/* CS Master, part 2: operating systems, concurrency, networking, databases, distributed systems, software engineering, security. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.master = OR.master || [];
  var md = function (s) { return s.raw[0].replace(/~/g, '`'); };
  OR.master.push(
    { id: 'os', order: 6, title: 'Operating systems and memory', roles: 'cs swe', deeper: [['Operating systems track', '#/cs/os']], body: md`The **operating system (OS)** shares the hardware between programs and hides its details. The **kernel** is its privileged core; programs ask it for things through **system calls** (open a file, send data, start a process).

| Idea | In one line | Analogy |
| --- | --- | --- |
| **Process** | A running program with its own private memory | A separate apartment |
| **Thread** | A unit of execution inside a process; shares its memory, has its own stack | Roommates sharing a kitchen |
| **Scheduler** | Decides which thread runs on a core next | A receptionist ordering the waiting room |
| **Context switch** | Saving one thread's state and loading another's (costs time) | A chef pausing one recipe for another |
| **Virtual memory** | Each process sees its own large address space; the OS maps it to RAM or disk in pages | A hotel where every guest thinks they have Room 1 |
| **Page fault** | Touching a page not in RAM; the OS loads it (slow) | A page still at the printer |
| **Stack memory** | Fast, automatic, per-call storage for locals | Cafeteria tray stack |
| **Heap memory** | Flexible, long-lived storage you allocate and free (or a garbage collector frees) | A rented warehouse |

**Memory bugs:** a *leak* (memory kept after it is needed), a *stack overflow* (recursion too deep), a *dangling pointer* (use after free, in languages without GC).

**CPU scheduling:** round-robin gives each thread a time slice (fair); priority scheduling favours important work but can **starve** low-priority threads (fix: aging).

**Caching hierarchy:** registers → CPU caches → RAM → SSD → disk → network, each level bigger and slower. Programs that touch memory in order (arrays) are fast because of cache lines.

**Trade-off:** processes isolate faults but cost more to create and communicate between; threads share data cheaply but need locks.

**Tip:** when asked "what happens when you run a program?", walk through: the shell asks the kernel to create a process, the loader maps the code, memory is set up, the scheduler runs it, and system calls handle I/O.` },
    { id: 'concurrency', order: 7, title: 'Concurrency and parallelism', roles: 'cs swe de', deeper: [['Concurrency track', '#/cs/concurrency']], body: md`**Concurrency** is structuring work so several tasks make progress in overlapping time (one cook juggling dishes). **Parallelism** is doing several things at the same instant on multiple cores (several cooks). You can have either without the other.

**Pick the tool by the bottleneck**

| Workload | Meaning | Tool |
| --- | --- | --- |
| **I/O-bound** | Mostly waiting on network or disk | async/await, threads |
| **CPU-bound** | Mostly computing | processes, multiple cores, better algorithm |

**Hazards**
- **Race condition:** result depends on timing when threads touch shared data. Example: two threads do ~count += 1~ and one update is lost.
- **Deadlock:** each thread holds something the other needs, waiting forever. Needs mutual exclusion, hold-and-wait, no preemption and circular wait; break any one. Practical fix: always take locks in the same order.
- **Starvation / livelock:** a thread never gets its turn / threads keep reacting without progress.

**Tools:** a **mutex** lets one thread into a critical section; a **semaphore** lets N in; an **atomic** operation is indivisible; a **queue** passes work between threads safely.

~~~python
import threading
count, lock = 0, threading.Lock()
def work():
    global count
    for _ in range(100_000):
        with lock:                 # critical section
            count += 1
ts = [threading.Thread(target=work) for _ in range(4)]
[t.start() for t in ts]; [t.join() for t in ts]
print(count)                       # 400000
~~~

**Python note:** CPython's global interpreter lock lets one thread run Python bytecode at a time, so threads help I/O-bound work but not CPU-bound work; use processes for the latter.

**Trade-off:** more concurrency raises throughput but adds nondeterminism and bugs. Prefer message passing and immutable data over shared mutable state.

**Tip:** "make it correct, then make it concurrent". Measure first to confirm where the time goes.` },
    { id: 'networking', order: 8, title: 'Networking and the web', roles: 'cs swe de', deeper: [['Networking track', '#/cs/networking'], ['Web platform track', '#/cs/web-platform']], body: md`**What happens when you open a URL:** DNS turns the name into an IP address; a TCP connection is opened (with a TLS handshake for HTTPS); the browser sends an HTTP request; the server replies with a status code and body; the browser renders it, fetching more resources as needed.

| Layer | Examples | Job |
| --- | --- | --- |
| Application | HTTP, DNS, SMTP | What the programs say |
| Transport | **TCP**, **UDP** | Delivery between processes (ports) |
| Network | IP | Routing between machines |
| Link | Ethernet, Wi-Fi | One hop |

**TCP vs UDP:** TCP is reliable and ordered (handshake, resends, flow control); UDP is fast and unordered with no guarantees (video calls, games, DNS).

**HTTP basics**
- Methods: GET (read, safe), POST (create), PUT/PATCH (update), DELETE. *Idempotent* methods (GET, PUT, DELETE) are safe to retry.
- Status classes: 2xx success, 3xx redirect, 4xx client error (400 bad request, 401 not authenticated, 403 forbidden, 404 not found, 429 too many requests), 5xx server error.
- **HTTPS** = HTTP over TLS: encrypted, server identity verified by a certificate.

**API styles**

| Style | Fits | Trade-off |
| --- | --- | --- |
| REST | Public, cacheable resources | May over- or under-fetch |
| GraphQL | Clients needing flexible shapes | Harder to cache, query cost control |
| gRPC | Internal service-to-service | Binary, needs tooling in browsers |

**Latency vs bandwidth:** latency is the delay for one request; bandwidth is how much fits per second. Reduce latency with caches, CDNs and fewer round trips.

**Tip:** a **load balancer** spreads requests across servers; a **CDN** caches static content near users; a **reverse proxy** fronts servers for TLS, caching and routing.` },
    { id: 'databases', order: 9, title: 'Databases and SQL', roles: 'cs swe de ml', deeper: [['SQL for data interviews', '#/cs/sql-data'], ['Databases track', '#/cs/databases'], ['Concept index: SQL terms', '#/index?cat=SQL']], body: md`A **database** stores data durably and lets you query it. **Relational** databases use tables, keys and SQL; **NoSQL** covers key-value, document, wide-column and graph stores.

**SQL query order of thinking**

~~~sql
SELECT dept, COUNT(*) AS n, AVG(salary) AS avg_pay   -- 5. choose columns
FROM staff                                            -- 1. source rows
WHERE active = 1                                      -- 2. filter rows
GROUP BY dept                                         -- 3. make groups
HAVING COUNT(*) > 5                                   -- 4. filter groups
ORDER BY avg_pay DESC;                                -- 6. sort
~~~

**WHERE filters rows before grouping; HAVING filters groups after.** **Analogy:** WHERE is the bouncer at the door; HAVING is picking piles of receipts that total over a limit.

| Join | Keeps |
| --- | --- |
| INNER | rows matching on both sides |
| LEFT | all left rows, NULLs where no match |
| FULL OUTER | everything from both |
| CROSS | every pairing |

**Window functions** (~SUM(x) OVER (PARTITION BY k ORDER BY t)~) compute per-row values over a group *without collapsing rows*. ~UNION~ removes duplicates; ~UNION ALL~ keeps them and is faster. ~NULL~ means unknown: use ~IS NULL~, never ~= NULL~.

**Keys and indexes:** a **primary key** uniquely identifies a row; a **foreign key** points to another table's key. An **index** (usually a B-tree) speeds lookups on a column but slows writes and uses space. Index columns you filter, join or sort by; use EXPLAIN to check the plan.

**Transactions and ACID:** Atomicity (all or nothing), Consistency (rules hold), Isolation (concurrent work does not interfere), Durability (committed data survives crashes).

| | SQL (relational) | NoSQL |
| --- | --- | --- |
| Schema | Fixed | Flexible |
| Joins and transactions | Strong | Limited |
| Scaling | Vertical first, horizontal harder | Often built to scale out |
| Pick when | Structured data, correctness matters | One known access pattern at huge scale |

**Normalization** stores each fact once (fewer update bugs, more joins). **Denormalization** duplicates data for read speed.

**Tip:** default to a relational database; reach for NoSQL when you can name the access pattern or scale that needs it.` },
    { id: 'distributed', order: 10, title: 'Distributed systems and system design', roles: 'cs swe de ml', deeper: [['System design', '#/system-design'], ['Distributed systems track', '#/cs/distributed-systems']], body: md`A **distributed system** is many machines cooperating over a network that can be slow, lose messages and fail partially. The big ideas:

| Concept | One line | Analogy |
| --- | --- | --- |
| **Scaling** | Vertical (bigger machine) vs horizontal (more machines) | Faster cashier vs more lanes |
| **Replication** | Copies of data for availability and read capacity | Photocopies in several houses |
| **Sharding** | Split data across machines by key | Phone book split by last name |
| **Cache** | Fast copy of hot data (eviction: LRU, TTL) | Tools on your desk |
| **Queue / pub-sub** | Decouple producers and consumers; smooth bursts | Kitchen ticket rail |
| **CAP** | Under a network partition, choose consistency or availability | Two bank branches with the phone line cut |
| **Consistent hashing** | Add or remove servers while moving few keys | Seats around a round table |
| **Idempotency** | Retrying is safe | Elevator call button |

**Consistency:** *strong* means every read sees the latest write; *eventual* means replicas converge over time. Money needs strong; feeds usually tolerate eventual.

**Availability** is uptime: 99.9% allows about 8.8 hours of downtime a year; 99.99% about 53 minutes.

**Reliability patterns:** timeouts, retries with exponential backoff and jitter, **circuit breakers** (stop calling a failing service), rate limiting, **backpressure** (slow producers when consumers lag).

**A design interview recipe**
1. Clarify requirements and scale (users, reads vs writes, latency, consistency).
2. Estimate: requests per second, storage, bandwidth.
3. Sketch the core: clients → load balancer → stateless services → cache → database (plus a queue for slow work).
4. Choose data model and keys; decide on sharding and replication.
5. Find bottlenecks and single points of failure; add caching, queues, CDN.
6. Discuss trade-offs and what you would monitor.

**Monolith vs microservices:** start with a well-structured monolith; split services when teams or scaling needs demand it, because the network, data ownership and debugging all get harder.

**Tip:** name the trade-off out loud for every box you draw ("this cache makes reads fast but can serve stale data").` },
    { id: 'software', order: 11, title: 'Software engineering: design, testing, delivery', roles: 'swe cs ml', deeper: [['Software engineering track', '#/cs/software-engineering'], ['Theory & design', '#/theory'], ['Concept index: software terms', '#/index?cat=Software%20engineering']], body: md`**Design principles**
- **Abstraction** hides complexity behind a simple interface; **encapsulation** protects internal data.
- **SOLID:** single responsibility, open/closed, Liskov substitution, interface segregation, dependency inversion.
- **DRY** (one place for each piece of knowledge) and **YAGNI** (do not build it until needed) pull in opposite directions; balance them.
- **Composition over inheritance:** build from parts (has-a) rather than deep is-a hierarchies.
- **Dependency injection:** pass collaborators in so code is easy to test and change.

**Common patterns:** *Strategy* (swap an algorithm), *Observer* (notify listeners), *Factory* (create objects without hard-coding the class), *Singleton* (one instance; use sparingly).

**Testing pyramid**

| Level | Scope | Speed | How many |
| --- | --- | --- | --- |
| Unit | One function or class | ms | Most |
| Integration | Parts together (code + database) | seconds | Some |
| End-to-end | Whole system like a user | slowest | Few |

Write tests that fail for a real reason; test behaviour, not implementation details.

**Delivery:** **Git** tracks history (branch, commit, merge or rebase); **CI** builds and tests every change; **CD** releases passing changes automatically; **containers** package an app with its dependencies; **Kubernetes** runs many containers; **infrastructure as code** makes environments reproducible.

**Release safely:** feature flags, canary releases, quick rollback.

**Code quality:** small functions, clear names, review, and paying down **technical debt** before it compounds.

**Agile / Scrum:** short cycles (sprints), a prioritised backlog, frequent feedback.

**Trade-offs:** abstraction adds indirection; flexibility adds complexity. Prefer the simplest design that handles today's known requirements and is easy to change.

**Tip:** when asked about a bug or project, structure the story: context, your decision, the trade-off you weighed, the result, what you would change.` },
    { id: 'security', order: 12, title: 'Security essentials', roles: 'cs swe de ml', deeper: [['Cybersecurity track', '#/cs/cybersecurity'], ['Cryptography track', '#/cs/cryptography']], body: md`**Goals (CIA):** Confidentiality (only the right people read it), Integrity (it is not altered), Availability (it works when needed).

**Identity:** **authentication** proves who you are; **authorization** decides what you may do. A 401 means not authenticated; a 403 means authenticated but not allowed. Prefer standard flows (OAuth/OpenID Connect) and multi-factor authentication.

**Cryptography in one table**

| Tool | Reversible? | Keys | Use |
| --- | --- | --- | --- |
| **Hash** (SHA-256) | No | none | Fingerprints, integrity |
| **Password hash** (bcrypt, Argon2) | No | salt | Storing passwords: slow on purpose |
| **Symmetric encryption** (AES) | Yes | one shared secret | Bulk data |
| **Asymmetric** (RSA, elliptic curve) | Yes | public + private | Key exchange, signatures |
| **Digital signature** | verify only | private signs, public verifies | Proving origin and integrity |

**TLS** uses asymmetric cryptography to agree on a key, then symmetric encryption for speed. Never roll your own cryptography.

**Top web attacks and defences**
- **SQL injection:** input changes a query. Use parameterised queries.
- **XSS:** attacker script runs in other users' browsers. Escape output, use a Content-Security-Policy.
- **CSRF:** a forged request rides on your logged-in session. Use anti-forgery tokens and SameSite cookies.
- **Broken access control:** users reach data they should not. Check permissions on the server for every request.

~~~python
cur.execute("SELECT * FROM users WHERE email = ?", (email,))   # safe: placeholder
# never: "SELECT * FROM users WHERE email = '" + email + "'"
~~~

**Principles:** least privilege, defence in depth, secure defaults, never trust input, keep secrets out of code and logs, patch dependencies. **Zero trust** verifies every request, even inside the network.

**Trade-off:** security versus usability and cost. Choose controls by the threat you are defending against.

**Tip:** for an interview, walk threat → asset → attacker → control, and mention logging and monitoring so you can detect what you failed to prevent.` }
  );
})();
