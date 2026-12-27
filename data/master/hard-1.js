/* CS Master: "hard parts, explained" under each section (OR.masterHard[sectionId] = [[title, markdown]]). ~ means a backtick. Part 1: algorithms and systems. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.masterHard = OR.masterHard || {};
  var md = function (s) { return s.raw[0].replace(/~/g, '`'); };
  function H(id, title, body) { (OR.masterHard[id] = OR.masterHard[id] || []).push([title, body]); }

  H('big-o', 'O, Ω and Θ: what each one promises', md`- **O(g)** is a ceiling: the cost grows **no faster** than g.
- **Ω(g)** is a floor: it grows **at least** as fast as g.
- **Θ(g)** is both: it grows exactly like g.

These are separate from **best / average / worst case**. Case says *which input*; O, Ω, Θ say *how tightly you bound the cost on that input*. "Quicksort's worst case is Θ(n²)" and "its average case is Θ(n log n)" are both true. In interviews "O" usually means "the tight bound", so give the tightest one you can.`);
  H('big-o', 'Amortized cost: why appending is O(1)', md`A dynamic array has spare room. When it fills up, it allocates **double** the space and copies everything (O(n), expensive). But after doubling you get n cheap appends before the next copy.

Appending 8 items costs 8 writes plus copies of 1 + 2 + 4 = 7. In general copies total less than n, so n appends cost under 2n: **O(1) each on average over the sequence**. That is *amortized*. It is not the same as average case: no randomness is involved, it holds for every sequence. Growing by a fixed +10 instead of doubling would make it O(n) each.`);
  H('big-o', 'Recursion costs: trees and the master theorem', md`Draw the calls as a tree and add up the work on each level.

| Recurrence | Cost | Example |
| --- | --- | --- |
| T(n) = T(n/2) + 1 | O(log n) | binary search |
| T(n) = T(n−1) + 1 | O(n) | walking a list |
| T(n) = 2T(n/2) + 1 | O(n) | visiting every tree node |
| T(n) = 2T(n/2) + n | O(n log n) | merge sort |
| T(n) = T(n−1) + n | O(n²) | selection sort |
| T(n) = 2T(n−1) + 1 | O(2ⁿ) | all subsets |

**Master theorem** for T(n) = a·T(n/b) + f(n): compare f(n) with n^(log_b a). Whichever is bigger wins; if they are equal, multiply by log n. **Space** for recursion is the deepest chain of calls, not the number of calls: naive Fibonacci makes O(2ⁿ) calls but uses O(n) stack.`);

  H('structures', 'Inside a hash table', md`A **hash function** turns a key into a number; the number modulo the table size picks a **bucket**. Two keys can land in the same bucket (a **collision**):
- **Chaining:** each bucket holds a small list.
- **Open addressing:** try the next slot(s) until one is free; deletions leave a "tombstone" marker.

The **load factor** is items ÷ buckets. Past about 0.7 the table **resizes** and re-hashes everything (amortized O(1)). Keys must be **immutable** and *equal keys must hash equally*; that is why a Python list cannot be a key but a tuple can. A bad or attackable hash function degrades lookups to O(n).`);
  H('structures', 'Heaps: a tree stored in an array', md`A **binary heap** keeps one rule: every parent is ≤ its children (min-heap). It does **not** keep the rest sorted. For index i (from 0): parent is (i−1)//2, children are 2i+1 and 2i+2.

- **Push:** put at the end, **sift up** while smaller than the parent: O(log n).
- **Pop:** take the root, move the last item to the top, **sift down**: O(log n).
- **Heapify** an existing array: O(n), not O(n log n), because most nodes are near the bottom and barely move.

For the **k largest** of n items keep a **min**-heap of size k: the root is the weakest of your winners, so anything bigger replaces it. O(n log k).`);
  H('structures', 'Balanced trees, B-trees, Bloom filters', md`A plain binary search tree becomes a linked list if you insert sorted data (O(n)). **Self-balancing** trees fix this with *rotations*: **AVL** trees stay strictly balanced (faster reads), **red-black** trees are looser (cheaper writes; used in many standard libraries).

A **B-tree / B+ tree** puts hundreds of keys in each node so the tree is only 3 or 4 levels deep. Disks read a whole page at once, so this is why databases use it.

A **Bloom filter** is a bit array with several hash functions. It answers "**definitely not** present" or "**probably** present": false positives happen, false negatives never. Used to skip pointless disk reads.`);
  H('structures', 'Union-Find, Fenwick and segment trees', md`**Union-Find:** each item points to a parent; the root names the group. Two tricks make it almost constant time: **path compression** (point nodes straight at the root as you search) and **union by size/rank** (hang the small tree under the big one).

**Fenwick tree (BIT):** an array where slot i stores the sum of a block whose length is the lowest set bit of i (~i & -i~). Prefix sum and point update are both O(log n), in very little code.

**Segment tree:** a binary tree where each node stores an answer (sum, min, max) for a range. Query and update are O(log n); **lazy propagation** delays range updates until needed. Rule of thumb: no updates → prefix sums; point updates + sums → Fenwick; min/max or range updates → segment tree.`);

  H('algorithms', 'Binary search without off-by-one errors', md`Think of it as finding the **first position where a test becomes true**, on data that goes false…false, true…true.

~~~python
def first_true(lo, hi, ok):     # answer is in [lo, hi]; hi means "none"
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid): hi = mid    # mid could be the answer, keep it
        else: lo = mid + 1      # mid is definitely not
    return lo
~~~

The invariant: everything left of ~lo~ is false, everything from ~hi~ on is true. The range shrinks every step, so it always ends. "Binary search on the answer" uses this when *can we do it with capacity x?* is monotonic: ship packages, eat bananas, split arrays.`);
  H('algorithms', 'Why Dijkstra fails with negative edges', md`Dijkstra takes the closest unfinished node and declares its distance **final**. That is only safe if every further step can only add distance. A negative edge found later could make a finished node cheaper, and Dijkstra never looks back.

- **Bellman-Ford:** relax every edge V−1 times, O(V·E). Handles negatives; if a V-th round still improves something there is a **negative cycle** (no shortest path exists).
- **0-1 BFS:** weights only 0 or 1: use a deque, push 0-edges to the front.
- **Floyd-Warshall:** all pairs, O(V³), three nested loops; fine for V up to a few hundred.
- **A\*:** Dijkstra plus an optimistic estimate of the remaining distance.`);
  H('algorithms', 'Topological sort and minimum spanning trees', md`**Kahn's algorithm:** count incoming edges for each node; queue those with zero; pop one, output it, decrease its neighbours' counts, queue any that reach zero. If you output fewer than all nodes, **there is a cycle**.

A **minimum spanning tree** connects all nodes with the least total edge weight.
- **Kruskal:** sort edges, take each one that joins two different groups (Union-Find). O(E log E).
- **Prim:** grow one tree, always adding the cheapest edge leaving it (heap). O(E log V).

Both are greedy, justified by the **cut property**: the cheapest edge crossing any split of the nodes is safe to take. An MST is not a shortest-path tree.`);

  H('patterns', 'Why two pointers is allowed to skip pairs', md`In a sorted array looking for a target sum, start at both ends. If the sum is **too small**, the left value is too small even with the **largest** partner available, so no pair uses it: drop it. Same argument on the right. Each step eliminates one element for good, so O(n) checks all O(n²) pairs *implicitly*. If you cannot argue why a move discards only hopeless options, two pointers is the wrong tool.

**Sliding window** works when making the window bigger can only make the rule "worse" (or only "better"). With negative numbers, a sum can go up or down as you grow, so use prefix sums with a hash map instead.`);
  H('patterns', 'The monotonic stack, slowly', md`Keep a stack of items still **waiting for their answer**. For "next greater element": before pushing the current value, pop everything smaller than it; the current value is *their* answer.

~~~python
def next_greater(a):
    res, st = [-1] * len(a), []      # st holds indices, values decreasing
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:
            res[st.pop()] = x
        st.append(i)
    return res
~~~

Each index is pushed once and popped at most once, so it is O(n) despite the nested loop. The same idea solves daily temperatures, stock span, largest rectangle in a histogram and (with a deque) sliding-window maximum.`);

  H('dp-greedy', 'How to find the DP state', md`Ask: **"If I am partway through, what is the smallest description of the past that still determines the best future?"** That description is the state.

| Problem shape | Typical state |
| --- | --- |
| One sequence, take or skip | dp[i] = best using the first i items |
| Limit (weight, money) | dp[i][w] |
| Two strings | dp[i][j] over prefixes of each |
| Merge or burst a range | dp[l][r] |
| Small set of items (n ≤ 20) | dp[mask] |

**0/1 knapsack:** dp[w] = max(dp[w], dp[w−wt] + val), looping w **downwards** so each item is used once; looping upwards lets it repeat (unbounded knapsack). **Longest common subsequence:** if the last characters match, 1 + dp[i−1][j−1]; else max(dp[i−1][j], dp[i][j−1]).`);
  H('dp-greedy', 'Proving a greedy choice (exchange argument)', md`Claim: to fit the most non-overlapping meetings, always pick the one that **ends first**.

Proof idea: take any optimal schedule. Its first meeting ends no earlier than the greedy one. **Swap** it for the greedy choice: nothing else can now overlap, and the count is unchanged. So an optimal schedule exists that starts greedily; repeat for the rest.

Where greedy fails: coins {1, 3, 4} making 6. Greedy takes 4+1+1 (three coins); the best is 3+3 (two). One counterexample is enough to switch to DP.`);

  H('os', 'Virtual memory, page tables, TLB, thrashing', md`Programs use **virtual addresses**. The OS and CPU translate them, page by page (usually 4 KB), using a **page table** per process. The **TLB** is a small cache of recent translations; a miss means walking the table.

A **page fault** means the page is not in RAM: the OS fetches it from disk, evicting another (often roughly least-recently-used). If active processes need more memory than exists, the machine spends its time swapping instead of working: **thrashing**.

Benefits: isolation (one process cannot read another's memory), lazy loading, shared libraries, and **copy-on-write** after ~fork~.`);
  H('os', 'Processes vs threads vs system calls', md`Threads in one process **share** code, globals, the heap and open files; each has its **own** stack and registers. A **context switch** between processes also changes the address space (and often flushes cached translations), so it costs more than switching threads. **Coroutines** (async) switch inside one thread only when they ~await~, costing very little.

A **system call** switches from user mode to kernel mode, which is why many tiny reads are slow and **buffering** helps. Processes talk through pipes, sockets, files, message queues or shared memory.`);
  H('os', 'Garbage collection and memory leaks', md`- **Reference counting:** free an object when nothing points to it (CPython, Swift). Simple and immediate, but **cycles** need an extra collector.
- **Tracing / mark-and-sweep:** start from roots (stack, globals), mark everything reachable, free the rest (Java, Go, JavaScript). **Generational** collectors check young objects more often because most die young.

A garbage-collected program still leaks if something **keeps a reference** it no longer needs: an ever-growing cache, a forgotten event listener, a global list.`);

  H('concurrency', 'Why count += 1 breaks, and what atomics do', md`~count += 1~ is three steps: **read**, **add**, **write**. Two threads can both read 5, both write 6, and one increment is lost. A **lock** makes the three steps happen as one unit.

**Compare-and-swap (CAS)** is a hardware instruction: "set this to *new* only if it still equals *old*". Lock-free code loops until it succeeds. **Optimistic locking** in databases is the same idea with a version column.

There is also **visibility**: compilers and CPUs may reorder or cache writes, so one thread may not see another's update without a lock, atomic or ~volatile~ (Java) creating a **happens-before** relationship.`);
  H('concurrency', 'The async event loop', md`One thread runs a loop over ready tasks. A task runs until it hits ~await~, then **gives up control** while the network or disk works; the loop runs something else.

~~~python
import asyncio
async def fetch(i):
    await asyncio.sleep(1)          # stands for a network wait
    return i
async def main():
    return await asyncio.gather(*(fetch(i) for i in range(100)))   # about 1 s, not 100 s
asyncio.run(main())
~~~

One blocking or CPU-heavy call freezes **every** task. In JavaScript, promise callbacks (microtasks) run before timers (macrotasks): that is why ~Promise.then~ fires before ~setTimeout(…, 0)~.`);
  H('concurrency', 'Deadlock example and producer-consumer', md`Thread A locks account 1 then wants account 2; thread B locks 2 then wants 1. Both wait forever. **Fix:** always lock the lower account id first, so no cycle can form. Timeouts with retry also work.

**Producer-consumer:** producers add work, consumers take it, through a **bounded** queue. A full queue blocks producers (**backpressure**); an empty one blocks consumers. Built from a lock plus **condition variables**; in Python just use ~queue.Queue(maxsize=…)~. Wait on a condition inside a ~while~ loop, because a thread can wake when the condition is no longer true.`);

  H('networking', 'TCP handshake, flow and congestion control', md`**Three-way handshake:** SYN → SYN-ACK → ACK: both sides agree on starting sequence numbers. That is one round trip before any data; TLS 1.3 adds one more.

Every byte is numbered; the receiver **acknowledges** it; missing data is **resent**. **Flow control** stops the sender overwhelming the *receiver* (window size). **Congestion control** stops it overwhelming the *network*: start slow, grow quickly, back off on loss.

**Head-of-line blocking:** one lost packet stalls everything behind it on that connection.`);
  H('networking', 'HTTPS: what the TLS handshake actually does', md`1. Client says which ciphers it supports and sends a key share.
2. Server replies with its key share and a **certificate** containing its public key, signed by a **Certificate Authority**.
3. Client verifies the signature chain up to a root it already trusts, checks the domain and expiry.
4. Both derive the same **session key** (Diffie-Hellman) without ever sending it.
5. Traffic is encrypted with fast symmetric encryption.

**Forward secrecy:** because keys are temporary, stealing the server's private key later does not decrypt old traffic.`);
  H('networking', 'HTTP/1.1, /2, /3, caching, CORS, WebSockets', md`- **HTTP/1.1:** one request at a time per connection (browsers open several). **HTTP/2:** many streams over one TCP connection, header compression. **HTTP/3:** runs on **QUIC** over UDP, so one lost packet stalls only its own stream.
- **Caching:** ~Cache-Control: max-age~ says how long to reuse; ~ETag~ lets the server answer **304 Not Modified**.
- **CORS:** browsers block a page from **reading** responses from another origin (scheme + host + port) unless that server allows it with ~Access-Control-Allow-Origin~. It protects users' browsers; it is not server security.
- **Real time:** polling → long polling → **server-sent events** (server to client) → **WebSocket** (both ways).`);
  H('networking', 'DNS resolution and IP subnets', md`Lookup order: browser cache → OS cache → **recursive resolver** → root server → TLD server (.com) → the domain's **authoritative** server. Results are cached for their **TTL**, which is why changes "propagate" slowly. Records: A (IPv4), AAAA (IPv6), CNAME (alias), MX (mail), TXT (verification).

A **/24** keeps 24 bits for the network, leaving 8 for hosts: 256 addresses, 254 usable. /16 is 65,536. Private ranges: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.`);

  H('databases', 'Indexes: B-tree, composite order, when they are ignored', md`An index is a sorted copy of some columns plus pointers to rows. A composite index on **(country, city, age)** is sorted by country, then city, then age, like a phone book. It helps queries on ~country~, or ~country + city~, but **not** ~city~ alone (the **leftmost-prefix** rule). A range condition (~age > 30~) stops later columns from narrowing the search.

Usually ignored when you wrap the column in a function (~WHERE LOWER(email) = …~), use a leading wildcard (~LIKE '%abc'~) or match most of the table anyway. A **covering index** holds every column the query needs. Read the plan with ~EXPLAIN~.

**B-tree** (read-friendly, updates in place) versus **LSM tree** (writes buffered in memory, flushed as sorted files and merged later; write-friendly).`);
  H('databases', 'Isolation levels and the bugs they allow', md`| Level | Dirty read | Non-repeatable read | Phantom |
| --- | --- | --- | --- |
| Read uncommitted | possible | possible | possible |
| Read committed | no | possible | possible |
| Repeatable read | no | no | possible |
| Serializable | no | no | no |

- **Dirty read:** you see data another transaction has not committed.
- **Non-repeatable read:** the same row gives a different value the second time.
- **Phantom:** the same query returns new rows.

Also watch for **lost update** (two read-then-write transactions) and **write skew** (two doctors each see "someone else is on call" and both sign off). **MVCC** keeps old row versions so readers do not block writers. Fix lost updates with ~UPDATE … SET n = n + 1~, ~SELECT … FOR UPDATE~ or a version check. Exact behaviour differs between databases.`);
  H('databases', 'Normal forms, with one example', md`Table: order_id, product_id, product_name, customer_id, customer_city.
- **1NF:** one value per cell, no repeating groups.
- **2NF:** every non-key column depends on the **whole** key. ~product_name~ depends only on product_id: move it to **products**.
- **3NF:** no non-key column depends on another non-key column. ~customer_city~ depends on customer_id: move it to **customers**.

Memory aid: every column depends on **the key, the whole key, and nothing but the key**.`);
  H('databases', 'Window functions, NULLs and the N+1 problem', md`~~~sql
SELECT name, dept, salary,
       RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS rnk,
       SUM(salary) OVER (PARTITION BY dept) AS dept_total
FROM staff;
~~~

~ROW_NUMBER~ gives 1,2,3,4; ~RANK~ gives 1,2,2,4; ~DENSE_RANK~ gives 1,2,2,3. ~LAG~/~LEAD~ read the previous or next row.

**NULL traps:** ~NOT IN~ with a NULL in the list returns nothing; ~COUNT(col)~ skips NULLs while ~COUNT(*)~ does not; a WHERE on the right table turns a LEFT JOIN into an INNER JOIN.

**N+1:** one query for 100 orders, then 100 more for their customers. Fix with a join or a single ~IN (…)~ batch.`);

  H('distributed', 'CAP, PACELC and quorums', md`CAP is only about what happens **during a partition**: either refuse some requests (**consistent**) or answer with possibly stale data (**available**). Partitions are not optional, so you are not "picking two". **PACELC** adds: **E**lse, in normal running, you still trade **L**atency against **C**onsistency.

**Quorum:** with N replicas, write to W and read from R. If **R + W > N** every read set overlaps the latest write set. N=3, W=2, R=2 tolerates one node down.

Weaker but useful guarantees: **read-your-writes** and **monotonic reads**.`);
  H('distributed', 'Consensus (Raft) in plain words', md`Several machines must agree on one ordered log even when some crash.
- They **elect a leader** for a numbered *term*; if the leader goes quiet, followers time out (randomly, to avoid ties) and start an election.
- Clients write to the leader, which **replicates** the entry; once a **majority** has it, it is **committed**.
- A majority is required so two halves can never both proceed (**split brain**). So 3 nodes survive 1 failure, 5 survive 2.

Used by etcd and others for configuration, locks and leader election. **Lamport / vector clocks** order events without trusting wall clocks.`);
  H('distributed', 'Consistent hashing, sharding keys and hot spots', md`~hash(key) % N~ moves almost every key when N changes. **Consistent hashing** places servers and keys on a ring; a key belongs to the next server clockwise, so adding a server moves only about 1/N of keys. **Virtual nodes** (many points per server) even out the load.

A good shard key has many distinct values, spreads traffic evenly and matches your main query. Sharding by date sends all of today's writes to one shard (**hot spot**); a celebrity user does the same (**hot key**: cache it or split it).`);
  H('distributed', 'Exactly-once, outbox, sagas and two-phase commit', md`Over an unreliable network you cannot know whether a timed-out request happened. So: **deliver at least once, make processing idempotent** (store a request id; ignore repeats).

**Outbox:** write the business row *and* the event to send in **one** database transaction; a relay publishes the event afterwards, so they cannot disagree.

**Two-phase commit:** a coordinator asks all to prepare, then commit. Atomic, but blocks if the coordinator dies. **Saga:** a chain of local transactions, each with a **compensating action** (refund, release) if a later step fails.`);
  H('distributed', 'Load balancers, caching strategies and rate limits', md`**Balancing:** round-robin, least connections, hash (sticky). **L4** routes by IP/port; **L7** reads HTTP and can route by path.

| Cache pattern | How | Risk |
| --- | --- | --- |
| Cache-aside | App reads cache; on miss reads DB and fills | Stale until expiry or invalidation |
| Write-through | Write cache and DB together | Slower writes |
| Write-back | Write cache, flush later | Data loss if cache dies |

**Cache stampede:** a popular key expires and everyone hits the DB; use a lock or staggered expiry. **Rate limiting:** *token bucket* refills tokens at a steady rate and allows bursts up to the bucket size.`);
})();
