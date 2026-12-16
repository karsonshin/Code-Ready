/* Offer Ready: extra notes added under existing lessons. Ideas from an outside study repo, rewritten. */
(function () {
  var OR = (window.OR = window.OR || {}); var P = (OR.plus = OR.plus || {});
  function add(id, title, body) { (P[id] = P[id] || []).push({ title: title, body: body, src: 'textbook' }); }

  add('big-o', 'Timing code without fooling yourself', `Big-O predicts growth; a stopwatch measures one machine. If you time code to check a prediction, avoid these traps.

- **Do not print inside the timed loop.** Writing to a terminal usually costs far more than the work you meant to measure.
- **A result of 0.0 seconds is not "free".** The clock was too coarse or the input too small. Use \`time.perf_counter()\` or, better, [timeit](https://docs.python.org/3/library/timeit.html), which repeats the call many times.
- **Grow the input.** Time n, 2n and 4n. Linear code roughly doubles each step; quadratic code roughly quadruples.
- **Give each in-place sort a fresh copy.** Otherwise the second algorithm receives already sorted data and you benchmark its best (or worst) case.
- **Caching only pays when the work costs more than the lookup.** Memoizing \`x * x\` just adds a dictionary.

\`\`\`py
from timeit import timeit
import random

for n in (1_000, 2_000, 4_000):
    data = random.sample(range(n), n)
    print(n, timeit(lambda: sorted(data), number=200))
\`\`\`

**Interview line:** "I would expect about double the time for double the input; if I saw four times, I would look for a hidden loop such as \`in\` on a list."`);

  add('big-o', 'A routine from question to finished code', `Interviewers grade how you get there. A repeatable order stops you from coding the wrong thing quickly.

1. Write down the key facts you hear (sorted? duplicates? size limits? negative numbers?) and confirm inputs and outputs.
2. Ask what matters most: speed, memory or simplicity.
3. **Say** the brute force and its cost. You usually do not need to type it.
4. Find the bottleneck: the most expensive step, or work being repeated. Ask whether you have used every fact given. "Sorted" is rarely decoration.
5. Outline the steps in comments, then code. If a helper's details escape you, call it by a clear name and fill it in later.
6. Test with empty input, one element, duplicates, extremes and bad input. Name the tests you would add.
7. Say what you would improve.

**Common follow-up: "What if the data does not fit in memory, or arrives as a stream?"** Process it in chunks and keep only a summary (a running total, a size-k heap, a set of counts). For sorting, sort chunks, write each to disk, then do a [k-way merge](#/topic/heaps). Across machines, split by a hash of the key so that equal keys meet on one machine, then combine the results.

Take hints when offered. They are the interviewer steering you toward a solution they can give credit for.`);

  add('big-o', 'The master theorem in one table', `Divide-and-conquer code often costs **T(n) = a·T(n/b) + f(n)**: \`a\` recursive calls, each on 1/b of the input, plus f(n) work to split and combine. Compare f(n) with n^(log_b a), which is the number of leaves in the recursion tree.

| Which is bigger | Total cost | Example |
|---|---|---|
| Leaves win (f grows polynomially slower) | Θ(n^(log_b a)) | T(n)=4T(n/2)+n is Θ(n²) |
| Tie (same order) | Θ(n^(log_b a) · log n) | merge sort, 2T(n/2)+n, is Θ(n log n) |
| Root wins (f grows polynomially faster, and the work shrinks going down) | Θ(f(n)) | 2T(n/2)+n² is Θ(n²) |

Binary search is T(n)=T(n/2)+1: n^(log_2 1) is 1, a tie, so Θ(log n).

It does **not** apply to "subtract" recurrences such as T(n)=T(n−1)+n (that one is a plain sum, Θ(n²)) or to unequal splits. For those, draw the recursion tree and add the work level by level, or guess a bound and prove it by induction (the substitution method).`);

  add('two-pointers', 'Rotate an array with three reversals', `Rotating right by k moves the last k items to the front. Building a new list is O(n) extra space; shifting by one step k times is O(n·k). Three reversals do it in O(n) time and O(1) space.

Reverse everything, then reverse the first k, then reverse the rest.

\`\`\`py
def rotate(a, k):
    n = len(a)
    if n == 0:
        return
    k %= n                      # k may be larger than n

    def flip(i, j):
        while i < j:
            a[i], a[j] = a[j], a[i]
            i, j = i + 1, j - 1

    flip(0, n - 1)
    flip(0, k - 1)
    flip(k, n - 1)

x = [10, 20, 30, 40, 50]
rotate(x, 7)
assert x == [40, 50, 10, 20, 30]
\`\`\`

**Why it works:** the full reversal puts the last k items in front, but backwards, and the rest behind, also backwards. Reversing each block fixes its order.

**Traps:** forgetting \`k %= n\`, and dividing by zero on an empty list. Note that \`a[::-1]\` and slicing make copies, so they do not count as O(1) space.`);

  add('binary-search', 'Another shape: jump forward in halving steps', `Instead of keeping \`lo\` and \`hi\`, keep one position and try to jump forward. Start with a big step and halve it. Jump only if you land on a value that is still not past the target. This is the same idea as binary lifting in trees and Fenwick trees.

\`\`\`py
def last_at_most(a, target):
    """Index of the last value <= target, or -1."""
    pos = -1
    step = 1
    while step * 2 <= len(a):
        step *= 2
    while step:
        if pos + step < len(a) and a[pos + step] <= target:
            pos += step
        step //= 2
    return pos

a = [3, 8, 8, 15, 21]
assert last_at_most(a, 8) == 2
assert last_at_most(a, 2) == -1
assert last_at_most(a, 99) == 4
assert last_at_most([], 5) == -1
\`\`\`

There is no \`lo <= hi\` versus \`lo < hi\` decision and no \`mid + 1\`. Each step size is used at most once, so it is O(log n). The same loop answers "largest x for which a check still passes" on an answer range.`);

  add('linked-lists', 'Delete a node when you only hold that node', `Normally you unlink a node from its **previous** node. If you are given only the node itself (no head), you cannot reach the previous one. The trick: copy the next node's value into this node, then unlink the next node.

\`\`\`py
def delete_given_node(node):
    node.val = node.next.val
    node.next = node.next.next
\`\`\`

It is O(1), with limits you should say out loud:

- It **cannot delete the tail**, because there is no next node to copy.
- It removes a different node object than the one asked for. Anyone holding a reference to the next node now holds a detached node.
- If values are large or nodes are shared with other structures, copying may be wrong.

This is why a **doubly** linked list matters: with a \`prev\` pointer you can remove any node you hold in O(1), tail included. That is what an LRU cache relies on. Searching from both ends only halves the constant; lookup by value is still O(n).`);

  add('linked-lists', 'Edge-case checklist when you write your own list class', `Most bugs in a hand-written list are at the ends. Run each operation against this list:

- **Empty list:** does insert touch \`self.tail.next\` when \`tail\` is \`None\`?
- **One node:** after deleting it, are both \`head\` and \`tail\` \`None\`?
- **Delete the head:** move \`head\`; in a doubly linked list also set the new head's \`prev\` to \`None\`.
- **Delete the tail:** move \`tail\` back, or later appends vanish onto a detached node.
- **Value not found:** a loop such as \`while cur.next and cur.next.val != x\` must be followed by a check that \`cur.next\` exists. Never read \`cur.next.val\` without it.
- **Index past the end:** decide whether to reject or clamp, and do it before walking.
- **Length counter:** change it only when a node was really added or removed.

A **dummy head** removes most of the head special cases.

Costs to quote: append and prepend are O(1) with head and tail pointers. In a singly linked list, removing the **tail** is still O(n), since you must find the node before it.`);

  add('trees', 'Traps when coding BST insert and delete', `- **Decide what duplicates do.** A loop that handles only \`<\` and \`>\` can spin forever on an equal value. Ignore it, keep a count in the node, or always send equals to one side.
- **Delete has three cases:** no child (cut it), one child (the parent adopts that child), two children (copy the in-order successor, the smallest value on the right, then delete that node, which has at most one child).
- **Relink by identity, not by guesswork.** Check \`parent.left is node\` to know which side to update. Copy-pasted branches often attach the wrong child.
- **The root has no parent.** Return the new subtree root from a recursive delete and the special case disappears.

\`\`\`py
def delete(node, x):
    if node is None:
        return None
    if x < node.val:
        node.left = delete(node.left, x)
    elif x > node.val:
        node.right = delete(node.right, x)
    else:
        if node.left is None:
            return node.right
        if node.right is None:
            return node.left
        succ = node.right
        while succ.left:
            succ = succ.left
        node.val = succ.val
        node.right = delete(node.right, succ.val)
    return node
\`\`\``);

  add('trees', 'Four small tree tricks worth knowing', `**1. Iterative postorder by reversing.** Visit node, then right, then left (push left first onto the stack), and reverse the output. You get left, right, node without tracking visit state. It costs the output list, and nodes are not processed in true postorder as you go.

**2. Minimum depth is not "maximum depth with min".** A node with one child is not a leaf, so \`1 + min(left, right)\` wrongly returns 1 at the top of a chain. Do a BFS and stop at the first leaf.

**3. Rebalance a BST** by reading it in order into a sorted list, then rebuilding with the middle value as root. O(n) if you pass index bounds instead of slicing the list.

**4. Turn any binary tree into a BST without changing its shape:** collect the values, sort them, then walk the tree in order and write the sorted values back.

For lowest common ancestor without recursion, record each node's parent in a dictionary, walk up from the first node collecting ancestors in a set, then walk up from the second until you hit that set.`);

  add('tries', 'Array children have an alphabet contract', `A node with 26 slots indexes a child by \`ord(ch) - ord('a')\`. That is fast, but only valid for the characters you promised.

- A space, digit or accented letter gives an index outside 0 to 25. A small **negative** index does not fail in Python: it silently wraps to the end of the list and corrupts another letter's slot.
- Mapping both \`'A'\` and \`'a'\` to slot 0 makes the trie case-insensitive. That is fine if intended and a bug if not.

Ask what characters can appear. Lowercase English only: the array is fine. Anything else: use a dictionary per node, which accepts any character and allocates only the children that exist.`);

  add('sorting', 'Which input breaks your quick sort', `A quick sort that always takes the **last** (or first) item as pivot hits O(n²) on sorted and reverse-sorted input, which is common in real data. Each partition peels off one item, so n items need about n²/2 comparisons and n levels of recursion. In Python, a sorted list of a few thousand items then raises \`RecursionError\`.

Fixes:

1. **Random pivot:** swap a random item into the pivot position first.
2. **Middle or median-of-three pivot.** The middle index is \`(lo + hi) // 2\`.
3. **Three-way partition** (less, equal, greater) when many values repeat.
4. Recurse on the smaller side and loop on the larger one, which caps stack depth at O(log n).

The short list-comprehension version (build \`smaller\`, \`equal\`, \`larger\`) is easy to read and handles duplicates, but it allocates new lists, so it is **not** the in-place O(log n) space algorithm. Say which one you wrote.`);

  add('sorting', 'What the three slow sorts are still good for', `All three are O(n²) on average, but they behave differently.

| Sort | Idea | Best case | Stable? | Worth knowing because |
|---|---|---|---|---|
| Bubble | swap neighbours; the largest sinks to the end each pass | O(n) only if you stop after a pass with no swaps | yes | detects "already sorted" |
| Selection | pick the minimum of the rest, swap it into place | O(n²) always | no | at most n−1 swaps, useful when writes are expensive |
| Insertion | slide each new item left into the sorted part | O(n) | yes | fast on small or nearly sorted data |

Insertion sort's running time is proportional to n plus the number of **inversions** (pairs in the wrong order), which explains why nearly sorted input is so cheap. That is why library sorts, including Python's, use it for short runs.

**Why selection sort is not stable:** its long swap can throw an item past an equal one. Sort \`[2a, 2b, 1]\`: the first swap gives \`[1, 2b, 2a]\`.`);

  add('heaps', 'Index bugs in a hand-written heap', `Pick one numbering and stick to it. Mixing them is the classic bug.

| | Root | Parent of i | Children of i | First leaf |
|---|---|---|---|---|
| 0-based | 0 | (i−1)//2 | 2i+1, 2i+2 | n//2 |
| 1-based (slot 0 unused) | 1 | i//2 | 2i, 2i+1 | n//2 + 1 |

In sift-down, **check that each child exists** (\`child < n\` in 0-based) before comparing: the last parent may have only a left child. A "leaf test, then read both children" shortcut reads stale or missing slots.

Test a homemade heap by pushing random numbers, popping them all, and comparing with \`sorted()\`. A tree that merely prints nicely proves nothing.

\`\`\`py
import heapq, random
data = [random.randrange(100) for _ in range(500)]
h = []
for x in data:
    heapq.heappush(h, x)          # swap in your own push and pop
assert [heapq.heappop(h) for _ in data] == sorted(data)
\`\`\``);

  add('stacks', 'Three stack-shaped things in Python', `- \`list\`: \`append\`, \`pop()\` and \`[-1]\`. The default choice.
- \`collections.deque\`: the same calls, useful when you also need the other end.
- \`queue.LifoQueue\`: a thread-safe stack with \`put\` and \`get\`, for handing work between threads. \`get()\` on an empty one **blocks** rather than raising, which freezes a single-threaded solution.

Popping or peeking an empty list raises \`IndexError\`. Write \`while stack and ...\` so the emptiness test comes first.`);

  add('matrix', 'Divide a grid into four: quad trees', `A **quad tree** compresses a square grid whose size is a power of two. If a square is all one value, store one leaf. Otherwise split it into four equal quadrants and repeat. Maps, image compression and game collision checks use the idea.

\`\`\`py
def build(g, r, c, size):
    if size == 1:
        return g[r][c]
    h = size // 2
    kids = [build(g, r, c, h), build(g, r, c + h, h),
            build(g, r + h, c, h), build(g, r + h, c + h, h)]
    if all(not isinstance(k, list) and k == kids[0] for k in kids):
        return kids[0]          # four equal leaves merge into one
    return kids

assert build([[1, 1], [1, 1]], 0, 0, 2) == 1
assert build([[1, 0], [1, 1]], 0, 0, 2) == [1, 0, 1, 1]
\`\`\`

Building bottom-up like this visits each cell once: O(n²) for an n by n grid. Checking every square for uniformity before splitting rescans cells at each level, costing O(n² log n). The same "solve four smaller squares, then combine" shape appears in Strassen's matrix multiplication.`);

  add('backtracking', 'Branch and bound: prune with a best-so-far', `Plain backtracking prunes choices that are **illegal**. For optimisation problems you can also prune choices that are legal but **cannot win**. That is **branch and bound**: keep the best answer found so far, and for each partial choice compute an optimistic limit on what it could still reach. If even the limit does not beat the best, stop.

\`\`\`py
def max_value(items, cap):                 # items: (value, weight), weight > 0
    items = sorted(items, key=lambda it: it[0] / it[1], reverse=True)
    best = 0

    def bound(i, room, val):               # pretend items can be cut
        for v, w in items[i:]:
            if w > room:
                return val + v * room / w
            room, val = room - w, val + v
        return val

    def go(i, room, val):
        nonlocal best
        best = max(best, val)
        if i == len(items) or bound(i, room, val) <= best:
            return
        v, w = items[i]
        if w <= room:
            go(i + 1, room - w, val + v)
        go(i + 1, room, val)

    go(0, cap, 0)
    return best

assert max_value([(60, 10), (100, 20), (120, 30)], 50) == 220
\`\`\`

The worst case is still exponential; good bounds just cut most of the tree. It is used for knapsack with capacities too large for a DP table and for small travelling salesman instances.`);

  add('graphs', 'Greedy colouring: first free colour', `Graph colouring gives each node a colour so that neighbours differ. It models scheduling: exams are nodes, a shared student is an edge, a colour is a time slot.

A simple greedy: visit nodes one at a time and give each the smallest colour not used by its neighbours.

\`\`\`py
def colour(adj):
    result = {}
    for node in adj:
        used = {result[n] for n in adj[node] if n in result}
        c = 0
        while c in used:
            c += 1
        result[node] = c
    return result

tri = {'a': ['b', 'c'], 'b': ['a', 'c'], 'c': ['a', 'b']}
assert len(set(colour(tri).values())) == 3
\`\`\`

It never uses more than (maximum degree + 1) colours, but the count depends on the visiting order and is often **not** the minimum. Finding the minimum is NP-hard. Checking whether **two** colours suffice (bipartite) is easy with BFS. Say which of these the question asks for.`);

  add('advanced-graphs', 'Find a vertex that reaches everything', `A **mother vertex** (a "root" of a directed graph) is one with a path to every other vertex. Trying a DFS from each vertex costs O(V·(V+E)). There is an O(V+E) way:

1. Run DFS from every still-unvisited vertex, sharing one \`visited\` set. Remember the **last vertex you started from**.
2. If any mother vertex exists, that last start is one. Verify it with a fresh DFS: it must visit all V vertices; otherwise there is none.

Why: the DFS tree that first reaches a mother vertex also reaches everything still unvisited, so no new tree can start after it. Its root can reach the mother vertex, so that root is a mother vertex too.

Do not confuse this with "a vertex with no incoming edges". In a directed acyclic graph, a unique in-degree-0 vertex reaches everything, but in a graph with cycles a mother vertex may have incoming edges. It is the same idea as finding the single source component among strongly connected components.`);

  add('greedy', 'Sorting with your own "which goes first" rule', `Some greedy problems need an order that no single key expresses. Classic case: join numbers to make the largest possible result. Sorting by value fails (30 before 3 gives 303, but 3 before 30 gives 330). The right rule compares the two concatenations.

\`\`\`py
from functools import cmp_to_key

def biggest(nums):
    def order(a, b):                 # negative means a goes first
        return -1 if a + b > b + a else (1 if a + b < b + a else 0)
    parts = sorted(map(str, nums), key=cmp_to_key(order))
    return str(int("".join(parts)))  # turns "000" into "0"

assert biggest([3, 30, 34]) == "34330"
assert biggest([0, 0]) == "0"
\`\`\`

A custom rule is only safe if it is **consistent** (if a goes before b and b before c, then a goes before c). To justify the greedy, use an exchange argument: if two neighbours are in the wrong order, swapping them never makes the answer worse.`);

  add('greedy', 'When exact is too slow: approximation and randomness', `A problem in **P** can be solved in polynomial time. **NP** problems have answers that can be *checked* in polynomial time. **NP-complete** problems (such as boolean satisfiability or Hamiltonian cycle) are the hardest in NP: a fast algorithm for one would give fast algorithms for all. **NP-hard** means at least that hard, and not necessarily in NP. Recognising this saves you from hunting for a greedy that should not exist.

Your options are then exact search for tiny inputs, or an **approximation** with a guarantee. Vertex cover (pick nodes so every edge is touched) has a neat one: take any uncovered edge and add **both** ends.

\`\`\`py
def cover(edges):
    chosen = set()
    for u, v in edges:
        if u not in chosen and v not in chosen:
            chosen |= {u, v}
    return chosen

assert cover([(1, 2), (2, 3), (3, 4)]) == {1, 2, 3, 4}   # best is {2, 3}
\`\`\`

The edges you picked share no node, so any cover needs one node from each: you are at most twice optimal.

**Randomised** algorithms are another tool: a random pivot makes quick sort's bad case unlikely on every input, and the "hiring problem" shows that interviewing candidates in random order leads to only about ln n new best hires on average.`);

  add('intervals', 'Most non-overlapping intervals, per resource', `"How many requests can be served, if each resource handles one at a time?" First **group by resource**: groups do not interact, so solve each alone and add the counts.

Inside a group, either greedy works:

- Sort by **end** and take each interval that starts at or after the last taken end.
- Sort by **start**, and when two overlap, drop the one that ends later (keep the smaller end).

\`\`\`py
from collections import defaultdict

def served(requests):                    # (start, end, resource)
    groups = defaultdict(list)
    for s, e, r in requests:
        groups[r].append((e, s))
    total = 0
    for g in groups.values():
        free_at = float('-inf')
        for e, s in sorted(g):
            if s >= free_at:
                total, free_at = total + 1, e
    return total

assert served([(1, 4, 'a'), (2, 3, 'a'), (3, 5, 'a'), (1, 9, 'b')]) == 3
\`\`\`

Ask whether touching ends count as overlap. Watch time formats too: integers like 1259 and 1300 compare correctly, but subtracting them does not give minutes.`);

  add('design-ds', 'A booking calendar: only the neighbours matter', `Design a schedule that rejects a new job if it overlaps an existing one. Because accepted jobs never overlap, sorted by start they are also sorted by end. So a new job can only clash with its **predecessor** and **successor**.

\`\`\`py
from bisect import bisect_right

class Calendar:
    def __init__(self):
        self.starts, self.ends = [], []

    def book(self, start, end):              # half-open [start, end)
        i = bisect_right(self.starts, start)
        if i and self.ends[i - 1] > start:
            return False
        if i < len(self.starts) and self.starts[i] < end:
            return False
        self.starts.insert(i, start)
        self.ends.insert(i, end)
        return True

c = Calendar()
assert c.book(10, 20) and c.book(20, 30) and not c.book(15, 25)
\`\`\`

Search is O(log n), but inserting into a list shifts items: O(n). A balanced BST (Java \`TreeMap\`, C++ \`std::set\`) makes both O(log n). A plain BST also works, since both neighbours lie on the search path, but it degrades to O(n) if jobs arrive in time order. Follow-ups: persist to a file or database, and delete by start time.`);

  add('dp-1d', 'Jumping DP: choose a pass, skip the days it covers', `You travel on certain days and can buy passes covering 1, 7 or 30 days. Find the cheapest total. The state is just "the first travel day not yet covered". Each choice pays for a pass and **jumps** to the first day it does not cover.

\`\`\`py
from bisect import bisect_left

def cheapest(days, passes):              # days sorted; passes: (length, price)
    n = len(days)
    best = [0] * (n + 1)
    for i in range(n - 1, -1, -1):
        best[i] = min(price + best[bisect_left(days, days[i] + length, i)]
                      for length, price in passes)
    return best[0]

assert cheapest([1, 2, 3, 20], [(1, 3), (7, 8), (30, 20)]) == 11
assert cheapest([], [(1, 3)]) == 0
\`\`\`

With k pass types it is O(n·k·log n) time and O(n) space. The same "take it and jump to the next compatible index" shape solves weighted job scheduling.

A relative: painting a row of houses in 3 colours with no equal neighbours. Keep the best total **ending in each colour**, and extend it from the other two.`);

  add('interval-dp', 'Optimal binary search tree', `Keys are in sorted order and each has a search frequency. Build the BST with the least total comparisons. A greedy "most frequent key at the root" can fail, so use interval DP: try each key of a range as its root. Everything in the range then sits one level deeper, which adds the range's total frequency.

\`\`\`py
from functools import lru_cache
from itertools import accumulate

def obst(freq):
    pre = [0, *accumulate(freq)]

    @lru_cache(None)
    def cost(i, j):                      # keys i..j-1
        if i >= j:
            return 0
        return pre[j] - pre[i] + min(cost(i, r) + cost(r + 1, j) for r in range(i, j))

    return cost(0, len(freq))

assert obst([5]) == 5
assert obst([1, 10, 1]) == 14
\`\`\`

O(n³) time, O(n²) space. Knuth's observation that the best root never moves left as a range grows cuts it to O(n²). The split-and-add-range-sum pattern also appears in merging stones.`);

  add('math', 'Karatsuba: three multiplications instead of four', `Split two numbers around a power of ten: x = a·10^m + b and y = c·10^m + d. Plain divide and conquer computes ac, ad, bc and bd: four half-size products, T(n)=4T(n/2)+O(n) = O(n²), no gain. Karatsuba's insight is that the middle term ad+bc equals (a+b)(c+d) − ac − bd, so three products suffice: O(n^1.585).

\`\`\`py
def karatsuba(x, y):                    # non-negative integers
    if x < 10 or y < 10:
        return x * y
    m = max(len(str(x)), len(str(y))) // 2
    a, b = divmod(x, 10 ** m)
    c, d = divmod(y, 10 ** m)
    hi, lo = karatsuba(a, c), karatsuba(b, d)
    mid = karatsuba(a + b, c + d) - hi - lo
    return hi * 10 ** (2 * m) + mid * 10 ** m + lo

assert karatsuba(48213, 907) == 48213 * 907
\`\`\`

Shift by **2m and m**, where m is the length of the low half. Using the full length n breaks when n is odd. Strassen uses the same kind of trick for matrices: 7 sub-products instead of 8, about O(n^2.81). CPython's big integers already switch to Karatsuba when large.`);

  add('math', 'Two geometry classics: hull and closest pair', `**Convex hull:** the smallest convex polygon around a set of points, like a rubber band around nails. Andrew's monotone chain sorts the points, then builds the lower and upper edges with a stack, popping while the last turn is not counter-clockwise. O(n log n). The turn test is the sign of a cross product, which needs only integer arithmetic.

\`\`\`py
def hull(points):
    pts = sorted(set(points))
    if len(pts) <= 2:
        return pts

    def cross(o, a, b):
        return (a[0]-o[0]) * (b[1]-o[1]) - (a[1]-o[1]) * (b[0]-o[0])

    def half(seq):
        h = []
        for p in seq:
            while len(h) > 1 and cross(h[-2], h[-1], p) <= 0:
                h.pop()
            h.append(p)
        return h[:-1]

    return half(pts) + half(reversed(pts))

assert hull([(0,0), (4,0), (4,4), (0,4), (2,2)]) == [(0,0), (4,0), (4,4), (0,4)]
\`\`\`

**Closest pair:** checking all pairs is O(n²). Divide and conquer splits by x, solves both halves, then checks only a narrow strip around the split, where each point needs a constant number of neighbours in y order. Total O(n log n) if the y order is merged on the way up.`);

  add('hashing-internals', 'How a homemade hash function goes wrong', `A common first attempt adds each character code multiplied by its position, then takes the remainder. Position 0 multiplies by zero, so the **first letter is ignored**: "cat", "bat" and "hat" always collide, and every one-letter key lands in bucket 0.

A polynomial hash avoids it: every step multiplies the running value, so both the character and its position matter.

\`\`\`py
def bucket(key, size):
    h = 0
    for ch in key:
        h = (h * 31 + ord(ch)) % size
    return h

assert bucket("cat", 101) != bucket("bat", 101)
\`\`\`

Other details in a class you write yourself:

- On \`set\`, look for the key first and **overwrite**. Blindly appending creates duplicates, and \`get\` returns the old value.
- Return a sentinel or raise when a key is missing. A truthiness test such as \`if table.get(k)\` treats a stored \`0\`, \`False\` or \`""\` as absent.
- Grow and rehash as the load factor rises. With a fixed number of buckets, chains grow with n and lookups become O(n).
- Listing all keys costs O(n + number of buckets).`);

  add('dp-1d', 'At most two buy-sell trades: four running states', `Now you may buy and sell **twice**, never holding two shares at once. At every price you choose to act or to skip, so keep the best money you can have in each of four states: after the first buy, first sale, second buy and second sale.

\`\`\`py
def two_trades(prices):
    buy1 = buy2 = float('-inf')
    sell1 = sell2 = 0
    for p in prices:
        buy1 = max(buy1, -p)
        sell1 = max(sell1, buy1 + p)
        buy2 = max(buy2, sell1 - p)
        sell2 = max(sell2, buy2 + p)
    return sell2

assert two_trades([2, 9, 1, 8]) == 14
assert two_trades([9, 5, 2]) == 0
assert two_trades([1, 4]) == 3
\`\`\`

O(n) time, O(1) space. Updating in this order allows buying and selling on the same day, which earns zero and so never changes the answer. Allowing only one trade is possible too, because the second can be empty.

For **k** trades, keep arrays \`buy[1..k]\` and \`sell[1..k]\` with the same two lines in a loop: O(n·k). If k is at least n/2, just add every rise.`);
})();
