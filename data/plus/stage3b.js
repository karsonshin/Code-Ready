/* Offer Ready: extra notes (stage3b). Facts from a data structures textbook, written from scratch. */
(function () {
  var OR = (window.OR = window.OR || {}); var P = (OR.plus = OR.plus || {});
  function add(id, title, body) { (P[id] = P[id] || []).push({ title: title, body: body, src: 'textbook' }); }

  add('trees', 'Height and depth: check which convention is meant', `
Two definitions are in circulation, and they differ by one.

- **Count edges:** a single node has height 0. Common in university courses and proofs.
- **Count nodes:** a single node has height 1. This is what the usual \`maxDepth\` recursion returns.

Say which one you use before quoting a formula. Counting nodes, a binary tree of height h holds between h and 2^h - 1 nodes, so n nodes need a height of at least ceil(log2(n + 1)) and at most n. For 1,000 nodes that is anywhere from 10 to 1,000: the whole difference between a fast tree and a slow one.

Three more facts that settle quick questions:

- A tree with n nodes has exactly n - 1 edges (every node but the root has one edge up).
- Level k (root = level 0) holds at most 2^k nodes.
- If every node has 0 or 2 children, leaves = internal nodes + 1. So in a knockout with 64 players there are 63 matches.
`);

  add('trees', 'Rebuilding a tree from two traversals', `
One traversal is not enough to fix a tree. **Inorder plus preorder** (or plus postorder) is, as long as the values are distinct.

The idea: preorder names the root first (postorder names it last). Find that value in the inorder list. Everything to its left is the left subtree, everything to its right is the right subtree. Repeat on each side.

\`\`\`py
def build(pre, ino):
    where = {v: i for i, v in enumerate(ino)}
    roots = iter(pre)
    def make(lo, hi):              # inorder slice [lo, hi)
        if lo >= hi:
            return None
        v = next(roots)
        mid = where[v]
        left = make(lo, mid)       # left must be built first
        return (v, left, make(mid + 1, hi))
    return make(0, len(ino))

assert build([8, 3, 1, 6, 10], [1, 3, 6, 8, 10]) == (8, (3, (1, None, None), (6, None, None)), (10, None, None))
\`\`\`

The dictionary makes this O(n); searching the list each time makes it O(n^2). From postorder, read roots from the back and build the **right** side first. Preorder plus postorder is ambiguous: a node with one child looks the same whether the child is left or right.
`);

  add('trees', 'Expression trees: one tree, three notations', `
An **expression tree** stores operands in the leaves and operators in the inner nodes. The shape records the order of operations, so no brackets or precedence rules are needed once it is built.

For \`(7 - 2) * 3\` the root is \`*\`, its left child is \`-\` (with leaves 7 and 2) and its right child is 3.

- Preorder gives **prefix** notation: \`* - 7 2 3\`
- Inorder gives **infix** (add brackets back): \`(7 - 2) * 3\`
- Postorder gives **postfix**: \`7 2 - 3 *\`, which a stack can evaluate directly

Building one from postfix is a stack exercise: push a leaf for each operand; for each operator pop the right child, then the left.

\`\`\`py
import operator
OPS = {'+': operator.add, '-': operator.sub, '*': operator.mul}

def value(node):
    if not isinstance(node, tuple):
        return node
    op, left, right = node
    return OPS[op](value(left), value(right))

stack = []
for tok in "7 2 - 3 *".split():
    if tok in OPS:
        right, left = stack.pop(), stack.pop()
        stack.append((tok, left, right))
    else:
        stack.append(int(tok))
assert value(stack[0]) == 15
\`\`\`

Compilers and query planners do the same thing with bigger trees.
`);

  add('trees', 'Any tree can be stored as a binary tree', `
A node with a varying number of children (a folder, a comment thread) normally keeps a list of children. There is also a two-pointer form called **left-child, right-sibling**:

- \`left\` points to the node's **first child**
- \`right\` points to the node's **next sibling**

So a folder with children A, B, C points left to A; A points right to B; B points right to C. Every node needs exactly two links however many children it has, and ordinary binary tree code works on it. The catch: reaching the k-th child means walking k links.

A **forest** is a set of separate trees (possibly empty). Delete a root and its subtrees become a forest; add one new root above a forest and you have one tree again. That "add a fake root" move is handy when a problem gives several roots and your code wants one.
`);

  add('tries', 'Trie, hash set or balanced tree?', `
For a key of length m and n stored keys:

| Need | Hash set | Sorted tree or sorted list | Trie |
|---|---|---|---|
| Exact lookup | O(m) to hash, expected | O(m log n) worst | O(m) worst case |
| All keys with a prefix | scan everything | range query | walk the prefix, then collect |
| Longest stored prefix of a string | try each length | awkward | one walk down |
| Keys in order | no | yes | yes, visit children in order |
| Memory | low | low | often the highest |

A trie has no hash function to choose and no collisions. It saves space only when many keys share prefixes; with a node object and a child map per character it usually costs **more** memory than a set of strings, so do not promise savings. On disk it does badly, because each step is a separate random read, which is why databases use B-trees instead.

Longest-prefix matching is what an IP router does when several routes cover one address. Also decide how keys become strings: \`1\`, \`1.0\` and \`+1\` are one number but three different trie paths, so normalize first.
`);

  add('greedy', 'Huffman coding, step by step', `
**Problem:** give each symbol a bit string so that the total encoded length is as small as possible. A fixed-width code spends the same bits on a rare symbol as on a common one.

**Prefix-free** means no code is the start of another, so the decoder never needs separators. Put symbols only at the leaves of a binary tree (left = 0, right = 1) and you get this automatically.

**Greedy rule:** repeatedly merge the two lightest nodes; the merged weight goes back into a min-heap. Rare symbols get merged early and end up deep.

\`\`\`py
import heapq

def huffman(freq):
    heap = [(w, i, {s: ''}) for i, (s, w) in enumerate(freq.items())]
    heapq.heapify(heap)
    tie = len(heap)
    while len(heap) > 1:
        w1, _, a = heapq.heappop(heap)
        w2, _, b = heapq.heappop(heap)
        codes = {s: '0' + c for s, c in a.items()}
        codes.update({s: '1' + c for s, c in b.items()})
        heapq.heappush(heap, (w1 + w2, tie, codes))
        tie += 1
    return heap[0][2]

f = {'a': 50, 'b': 20, 'c': 15, 'd': 10, 'e': 5}
codes = huffman(f)
assert sum(f[s] * len(codes[s]) for s in f) == 195   # fixed 3-bit codes need 300
\`\`\`

The total is the **weighted path length** (weight times depth, summed). The tie counter stops Python from comparing dictionaries. Edge case: with one symbol this returns an empty code, so give it \`'0'\`. O(n log n). Huffman coding is one stage inside DEFLATE (zip, gzip, PNG).
`);

  add('heaps', 'Tournament trees: a heap for k-way merging', `
Picture a knockout bracket: each leaf is a player and each inner node holds the winner of the two below. The root is the champion. This is a **tournament tree** (also called a selection tree; a **winner tree** stores winners, a **loser tree** stores the loser of each match).

Why it matters: to merge k sorted files you need "smallest of k front items" again and again. After you take the winner, only the matches on that leaf's path to the root are replayed: about log2(k) comparisons. A binary heap also works and is what you write in an interview (\`heapq.merge\` in Python). External sorting code often prefers loser trees because each level costs one comparison instead of two.

With 16 input runs, each output record costs 4 matches, against 15 comparisons if you scanned all 16 fronts.
`);
})();

/* batch 2: graphs, searching, sorting */
(function () {
  var OR = (window.OR = window.OR || {}); var P = (OR.plus = OR.plus || {});
  function add(id, title, body) { (P[id] = P[id] || []).push({ title: title, body: body, src: 'textbook' }); }

  add('graphs', 'Connected means three different things in a directed graph', `
- **Strongly connected:** every node can reach every other node by following arrows.
- **Unilaterally connected:** for every pair, at least one can reach the other.
- **Weakly connected:** connected only if you ignore arrow directions.

Think of one-way streets. A city centre where you can drive from anywhere to anywhere is strong; a chain of one-way streets \`A -> B -> C\` is unilateral (C cannot get back); \`A -> B <- C\` is only weak, because A and C cannot reach each other either way.

One BFS from one node tells you connectivity in an **undirected** graph. In a directed graph it does not: to test strong connectivity, search from any node, then search again with every edge reversed; both must reach everything.

Two edge counts for quick estimates: an undirected simple graph has at most n(n - 1) / 2 edges, and the degrees add up to 2E (every edge has two ends). With n = 1,000 the maximum is 499,500 edges.
`);

  add('graphs', 'Reachability for every pair: transitive closure', `
The **transitive closure** of a directed graph has an edge u -> v whenever v is reachable from u by any number of steps. Build it once and "can A reach B?" is one lookup. It answers questions such as "does this package depend on that one, directly or indirectly?" (SQL does the same job with a recursive query.)

**Warshall's idea:** allow intermediate nodes one at a time. After round k, a path may pass only through nodes 0..k.

\`\`\`py
def closure(n, edges):
    reach = [[False] * n for _ in range(n)]
    for u, v in edges:
        reach[u][v] = True
    for k in range(n):              # k must be the outer loop
        for i in range(n):
            for j in range(n):
                reach[i][j] = reach[i][j] or (reach[i][k] and reach[k][j])
    return reach

r = closure(4, [(0, 1), (1, 2), (3, 2)])
assert r[0][2] and not r[2][0] and not r[0][0]
\`\`\`

Cost is O(V^3) time and O(V^2) space, good for a few hundred nodes; for sparse graphs run a BFS from each node, O(V(V + E)). \`reach[i][i]\` comes out true only if i sits on a cycle.

A related fact: entry (i, j) of the adjacency matrix raised to the power k counts the **walks** of exactly k edges from i to j (walks may repeat nodes, so it does not count simple paths).
`);

  add('sorting', 'External sorting: more data than memory', `
How do you sort 12 GB with 1 GB of RAM? You cannot load it, so you sort in two phases (**external merge sort**).

1. **Make runs.** Read 1 GB, sort it in memory, write it out as a sorted file. Repeat: 12 sorted runs.
2. **K-way merge.** Open all 12 runs, keep a small input buffer for each and one output buffer. A min-heap holds the front item of every run; pop the smallest, push the next item from the same run. Refill a buffer when it empties and flush the output when it fills.

\`\`\`py
import heapq
runs = [[2, 9, 14], [1, 7, 30], [4, 5, 8]]     # stand-ins for sorted files
merged = list(heapq.merge(*(iter(r) for r in runs)))
assert merged == [1, 2, 4, 5, 7, 8, 9, 14, 30]
\`\`\`

\`heapq.merge\` is lazy, so with file iterators only one line per run is in memory.

What costs time is reading and writing the data, so count **passes**. With very many runs, buffers become tiny and disk seeks dominate, so merge in rounds (groups of runs, then the results). This is what a database does for a large \`ORDER BY\`, a sort-merge join or duplicate removal, and what the shuffle does in Spark.
`);

  add('sorting', 'The simple sorts: what each one is still good for', `
All are O(n^2) in the worst case and sort in place, but they are not interchangeable.

| Sort | Stable | Already sorted input | Worth knowing |
|---|---|---|---|
| Insertion | yes | O(n) | **Online**: can take items as they arrive. Fast on small or nearly sorted data, which is why library sorts use it for short slices |
| Bubble | yes | O(n) only with the early-exit flag | Stop when a full pass makes no swap. Mostly a teaching sort |
| Selection | no | O(n^2) still | At most n - 1 swaps: useful when moving a record is far more expensive than comparing keys |

**Shell sort** is insertion sort that first compares items a large gap apart, shrinking the gap to 1. Early passes move far-off values quickly, so the last pass has little to do. It is in place, not stable, and its speed depends on the gap sequence (halving gaps can still be O(n^2)).

\`\`\`py
def shell_sort(a):
    gap = len(a) // 2
    while gap:
        for i in range(gap, len(a)):
            x, j = a[i], i
            while j >= gap and a[j - gap] > x:
                a[j] = a[j - gap]
                j -= gap
            a[j] = x
        gap //= 2
    return a

assert shell_sort([41, 8, 27, 3, 19, 8]) == [3, 8, 8, 19, 27, 41]
\`\`\`

**Tree sort** inserts everything into a binary search tree and reads it inorder: O(n log n) with a balanced tree, O(n^2) if the input is already sorted and the tree is not.
`);

  add('binary-search', 'Relatives: interpolation, jump and exponential search', `
All three need sorted data.

**Interpolation search** guesses where the value should be instead of taking the middle, the way you open a phone book near the front for a name starting with B:

\`pos = lo + (target - a[lo]) * (hi - lo) // (a[hi] - a[lo])\`

On **evenly spread** numbers it needs about O(log log n) probes on average. On lopsided data (1, 2, 4, 8, 16, ...) it decays to O(n). Guard two things: \`a[hi] == a[lo]\` (division by zero) and a target outside \`[a[lo], a[hi]]\` (index out of range).

**Jump search** hops ahead in blocks of about sqrt(n), then scans the one block that can hold the value: O(sqrt n). For a million items that is up to about 2,000 checks, against 20 for binary search. It only pays off when going backwards is costly, as on tape or a forward-only reader.

**Exponential search** probes positions 1, 2, 4, 8, ... until it passes the target, then binary searches that last range. It works when the length is unknown and costs O(log position).

**Fibonacci search** is a curiosity: it splits at Fibonacci offsets so it needs only addition and subtraction.
`);
})();

/* batch 3: hashing, two-machine scheduling */
(function () {
  var OR = (window.OR = window.OR || {}); var P = (OR.plus = OR.plus || {});
  function add(id, title, body) { (P[id] = P[id] || []).push({ title: title, body: body, src: 'textbook' }); }

  add('hashing-internals', 'Quadratic probing and double hashing: can the probe miss free slots?', `
Linear probing forms long runs (**primary clustering**). Two other probe rules break them up, but each can fail to visit every slot.

- **Quadratic probing** tries \`h + i*i\`, so jumps grow. Keys with the same home slot still follow the same path (**secondary clustering**). Worse, the path may visit only part of the table: with 10 slots, \`i*i % 10\` only ever gives 0, 1, 4, 9, 6, 5.
- **Double hashing** takes its step size from a second hash of the key, so two keys that collide usually part ways. The step must never be 0 and should share no factor with the table size.

\`\`\`py
def reached(m, step):
    return {step(i) % m for i in range(m)}

assert len(reached(10, lambda i: i * i)) == 6            # 4 slots never tried
assert len(reached(16, lambda i: i * (i + 1) // 2)) == 16 # triangular steps, power-of-2 size
assert len(reached(11, lambda i: i * 4)) == 11           # double hashing, prime size
assert len(reached(10, lambda i: i * 4)) == 5            # shares factor 2
\`\`\`

Safe recipes: a **prime** size with step \`1 + key % (m - 1)\`, or a **power-of-2** size with an odd step or triangular jumps. With quadratic probing and a prime size, keeping the table under half full guarantees an insert finds a slot.

In an interview: "the insert loops forever although the table is not full" points to the probe sequence, not to the hash function.
`);

  add('hashing-internals', 'Bucketed tables and overflow areas', `
On disk, one read brings a whole block, so a table slot is often a **bucket** that holds several records. Hash to a bucket, then scan inside it. If the bucket is full, the record goes to an **overflow area** shared by everyone (or chained from that bucket).

Lookup rule without deletions: if the home bucket still has a free place and the key is not there, it does not exist, so there is no need to search the overflow.

The warning sign is a large overflow area: every miss on a full bucket pays for a long scan. Fix it with more buckets or a better hash function. Databases go further with **extendible** or **linear hashing**, which split one bucket at a time instead of rehashing everything at once.
`);

  add('greedy', 'Two machines in a row: Johnson\'s rule', `
Each job must run on machine 1 and then machine 2 (wash, then dry). In which order should the jobs go so that everything finishes soonest?

- Jobs that are **quicker on machine 1** (a <= b) go first, in increasing order of a.
- The others go last, in **decreasing** order of b.

Why it feels right: start machine 2 as early as possible, and finish with jobs that leave little work behind on it. An exchange argument (swapping two neighbours never helps) proves it. Cost is one sort, O(n log n).

\`\`\`py
from itertools import permutations

def makespan(jobs):
    t1 = t2 = 0
    for a, b in jobs:
        t1 += a
        t2 = max(t2, t1) + b      # wait for machine 1 if needed
    return t2

def johnson_order(jobs):
    front = sorted((j for j in jobs if j[0] <= j[1]), key=lambda j: j[0])
    back = sorted((j for j in jobs if j[0] > j[1]), key=lambda j: -j[1])
    return front + back

jobs = [(7, 3), (2, 6), (9, 8), (4, 4), (5, 1)]
assert makespan(johnson_order(jobs)) == min(map(makespan, permutations(jobs)))
\`\`\`

The rule is for exactly two machines in the same order; with three or more the general problem is NP-hard. It is unrelated to Johnson's all-pairs shortest path algorithm.
`);
})();
