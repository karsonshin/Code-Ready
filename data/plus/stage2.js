(function () {
  var OR = (window.OR = window.OR || {}); var P = (OR.plus = OR.plus || {});
  function add(id, title, body) { (P[id] = P[id] || []).push({ title: title, body: body, src: 'textbook' }); }

  add('big-o', 'Two sums that unlock most loop analysis', `A **geometric** sum grows by a fixed factor: 1 + 2 + 4 + ... + n is less than 2n, so work that halves or doubles each round is **O(n) in total**, dominated by the biggest round.

A **harmonic** sum is n/1 + n/2 + n/3 + ... + n/n. It comes out to about **n ln n**. You meet it whenever an outer loop picks a step size and the inner loop jumps by that step:

\`\`\`py
def work(n):
    steps = 0
    for d in range(1, n + 1):
        for m in range(d, n + 1, d):   # multiples of d
            steps += 1
    return steps

print(work(1000))   # 7069, nowhere near 1000 * 1000
\`\`\`

It looks like two nested loops, so the reflex answer is O(n²). The right answer is O(n log n). Why: group the terms 1/1, then 1/2 + 1/3, then 1/4 to 1/7, and so on. Each group adds at most 1, and there are about log₂ n groups.

If the outer loop only uses **primes** (the Sieve of Eratosthenes), the total drops further to O(n log log n).`);

  add('arrays-hashing', 'Python has no sorted set: what to use instead', `C++ and Java ship a balanced-tree set that stays in order (\`std::set\`, \`TreeSet\`). Python's \`set\` and \`dict\` are hash tables, so they cannot answer "what is the closest value to x?". Your options:

* **All data known up front:** sort once, then use \`bisect\`.
* **Data arrives over time:** \`bisect.insort\` keeps a list sorted. Finding the spot is O(log n) but shifting elements is O(n), which is still quick in practice for around 10⁵ items.
* **You only need the min or max:** \`heapq\`.
* **You need everything in O(log n):** the third-party \`sortedcontainers.SortedList\` (check the judge has it), or a Fenwick tree over compressed values.

\`\`\`py
from bisect import bisect_left

def nearest(sorted_vals, x):
    i = bisect_left(sorted_vals, x)
    around = sorted_vals[max(i - 1, 0):i + 1]   # neighbour below and above
    return min(around, key=lambda v: abs(v - x))

print(nearest([4, 11, 19, 30], 17))   # 19
\`\`\`

**Constant factors:** for a one-off job such as "which values are in both lists?", sorting both and walking them can compete with or beat hashing on huge inputs, despite the worse O(n log n), because it reads memory in order. Treat that as something to measure, not a rule.`);

  add('backtracking', 'Prune harder: symmetry, forced failure, early exit', `Picture searching a maze: you do not walk to the end of a corridor once you can see it is bricked up. Pruning is noticing that as early as possible, and cuts near the **root** of the search tree save the most, because each one removes a whole subtree.

Three kinds to look for, shown on "count the paths that visit every grid cell exactly once, corner to corner":

1. **Symmetry.** Going right first and going down first are mirror images. Search one and double the count.
2. **Goal reached too early.** Arriving at the finish while cells are unvisited can never be fixed. Stop.
3. **The remainder is split.** If your move cuts the unvisited cells into two separate regions, you can only ever fill one of them. Stop.

The third is the powerful one: it can shrink a search by orders of magnitude. The general question to ask in an interview is "**what must still be true** for this partial answer to be completable?" Enough total left to reach the target? Enough items left to fill the slots? Every remaining cell still reachable?

Trade-off: a check runs at every node, so an expensive one (a full flood fill) has to cut enough branches to pay for itself. Measure both ways.`);

  add('backtracking', 'Next permutation: walk all orderings without recursion', `Think of a car's odometer, but where each digit must be used exactly once: to get the next reading you change as short a tail as possible.

1. From the right, find the first index \`i\` with \`a[i] < a[i+1]\`. Everything after it is descending, so that tail cannot get any bigger.
2. From the right, find the first value larger than \`a[i]\` and swap the two.
3. Reverse the tail so it is as small as possible.

\`\`\`py
def next_permutation(a):
    i = len(a) - 2
    while i >= 0 and a[i] >= a[i + 1]:
        i -= 1
    if i < 0:
        return False              # already the last ordering
    j = len(a) - 1
    while a[j] <= a[i]:
        j -= 1
    a[i], a[j] = a[j], a[i]
    a[i + 1:] = reversed(a[i + 1:])
    return True

a = [1, 1, 2]
while True:
    print(a)                      # [1,1,2] [1,2,1] [2,1,1]
    if not next_permutation(a):
        break
\`\`\`

It uses O(1) extra space, starts from the sorted list, and skips duplicates for free. This is a well-known interview problem (LeetCode 31). In everyday Python, \`itertools.permutations\` generates them for you, but it treats equal values as different items.`);

  add('greedy', 'The exchange argument on two classic sums', `To prove a greedy order, take any other order, find two **neighbours** that break your rule, swap them, and show the result is no worse.

**Jobs one at a time, score = deadline minus finish time, added over all jobs.** The deadlines add up to the same constant in every order, so only the finish times matter. Say a 7-minute job runs just before a 2-minute job. Swapping them makes the short one finish 7 minutes earlier and the long one 2 minutes later: a net gain of 5. So run **shortest first**, and ignore the deadlines.

**Where should the meeting point go on a line?**

* To minimize the **total distance** (sum of |a − x|), pick the **median**. Step x away from the median and more people get farther than get closer.
* To minimize the **sum of squared distances**, pick the **mean**.

\`\`\`py
vals = [2, 3, 4, 10, 31]
dist = lambda x: sum(abs(v - x) for v in vals)
sq = lambda x: sum((v - x) ** 2 for v in vals)
print(dist(4), dist(10))   # 36 42  (median 4 wins)
print(sq(10), sq(4))       # 590 770  (mean 10 wins)
\`\`\`

**Why it matters:** this is why the median resists outliers and the mean does not.

**Warning:** greedy coin change is correct for some coin sets (the US and euro ones) and wrong for others: with coins 1, 5, 7 and target 10, greedy gives 7+1+1+1 but 5+5 is best. One counterexample is enough to reject a greedy.`);

  add('knapsack', 'Many copies of one item: binary splitting', `You have 13 identical boxes of weight 3. Treating them as 13 separate 0/1 items works but wastes time. Instead make **bundles** of 1, 2, 4 and then the remainder 6. Every count from 0 to 13 can be formed by picking some bundles, so 4 items do the work of 13.

\`\`\`py
def bundles(count):
    k = 1
    while count > 0:
        take = min(k, count)
        yield take
        count -= take
        k *= 2

def reachable_sums(items):            # items: (weight, count)
    bits = 1                          # bit s set = sum s is possible
    for weight, count in items:
        for b in bundles(count):
            bits |= bits << (weight * b)
    return [s for s in range(bits.bit_length()) if bits >> s & 1]

print(list(bundles(13)))              # [1, 2, 4, 6]
print(reachable_sums([(3, 2), (5, 1)]))  # [0, 3, 5, 6, 8, 11]
\`\`\`

One Python integer serves as the whole boolean table, and each shift handles many sums at once inside C.

**Useful fact:** if the weights add up to W, there are only about √(2W) *different* weight values, since 1 + 2 + ... + k already exceeds W beyond that. Grouping equal weights and then splitting keeps the number of items small.`);

  add('bits', 'Bit sets as a speed-up: compare many positions at once', `Imagine two class rosters as rows of checkboxes. Instead of comparing box by box, lay one sheet on the other and count the holes that line up. An integer lets the CPU do that for dozens of positions in one operation, and Python integers can be any length.

* **Differences between two equal-length bit strings** (Hamming distance): \`(a ^ b).bit_count()\` (Python 3.10+).
* **Common members of two sets:** \`(a & b).bit_count()\`.

Example: count rectangles in a 0/1 grid whose four corners are all 1. Pick two rows, AND them, and if c columns survive there are c(c−1)/2 rectangles.

\`\`\`py
from itertools import combinations

def corner_rectangles(grid):
    rows = [int(''.join(map(str, r)), 2) for r in grid]
    total = 0
    for a, b in combinations(rows, 2):
        c = (a & b).bit_count()
        total += c * (c - 1) // 2
    return total

print(corner_rectangles([[1, 1, 1], [1, 0, 1], [1, 1, 1]]))   # 5
\`\`\`

The Big-O does not really change (it is divided by the word size), but the real running time can drop by more than ten times. To walk the submasks of \`x\` in **increasing** order, start at \`s = 0\` and repeat \`s = (s - x) & x\` until it returns to 0.`);

  add('bitmask-dp', 'Two numbers per mask: fewest trips', `People of different weights must ride a lift with a weight limit. What is the fewest rides? Trying every boarding order is n!. But all you need to remember about a group already moved is **which people** (a mask), plus the best way they were packed: fewest rides, and among those, the **lightest last ride**, since a light last ride leaves the most room.

Python tuples compare left to right, so \`(rides, last_load)\` with \`min\` does exactly that:

\`\`\`py
def min_rides(weights, limit):
    n = len(weights)
    best = [(n + 1, 0)] * (1 << n)
    best[0] = (1, 0)
    for mask in range(1, 1 << n):
        for i in range(n):
            if mask >> i & 1:
                rides, load = best[mask ^ (1 << i)]
                if load + weights[i] <= limit:
                    option = (rides, load + weights[i])
                else:
                    option = (rides + 1, weights[i])
                best[mask] = min(best[mask], option)
    return best[-1][0]

print(min_rides([4, 8, 6, 2, 5], 13))   # 2
\`\`\`

Time O(2ⁿ · n). Assumes every single weight fits. **Pattern to remember:** "minimize the count, break ties by leftover space" turns an order problem into a subset problem.`);

  add('bitmask-dp', 'Sum over subsets (SOS DP)', `You have a number for every mask and want, for every mask, the total over **all of its submasks**. Looping over submasks costs O(3ⁿ). You can do O(n · 2ⁿ) by handling one bit at a time, exactly like taking prefix sums along one dimension after another in a grid with n dimensions of size 2.

\`\`\`py
def sum_over_subsets(value, n):
    total = value[:]
    for bit in range(n):
        for mask in range(1 << n):
            if mask >> bit & 1:
                total[mask] += total[mask ^ (1 << bit)]
    return total

print(sum_over_subsets([1, 2, 3, 4, 5, 6, 7, 8], 3))
# [1, 3, 4, 10, 6, 14, 16, 36]
\`\`\`

After processing bits 0..k, \`total[mask]\` counts the submasks that differ from \`mask\` only in those bits. The bit loop **must be outside**, or the same submask gets counted twice.

Use it when a question says "for each set of features, how many records use only those features?" Replace \`+\` with \`max\` to get the best value among subsets. This is a contest topic; you are unlikely to need it in an entry-level interview.`);

  add('segment-tree', 'Harder variants, in one map', `A segment tree is a tournament bracket: every node summarizes the players under it. You can change **what a node stores** or **when nodes exist**.

* **Search by walking down.** In a max tree, "first position with value ≥ x" needs no binary search on top: go left if the left child's max is ≥ x, else right. O(log n).
* **Lazy add of a ramp.** To add 1, 2, 3, ... across a range, the pending tag stores a start value and a step. Two tags combine by adding both parts, and a child's start is shifted by its offset. Any fixed-degree polynomial works the same way.
* **Sparse (dynamic) tree.** Indices up to 10⁹ but few updates? Create a child only when first touched: O(q log N) memory. If all indices are known in advance, coordinate compression is simpler.
* **Persistent tree.** An update copies only the O(log n) nodes on its path and shares the rest, so every old version stays queryable.
* **Node holds a collection** (sorted list, Counter). Answers "how many values in [l, r] are below x?" with O(n log n) memory.
* **2D tree.** A tree of trees, O(log² n) per operation.

For the narrower question "how often does x occur in [l, r]?" on unchanging data, skip the tree:

\`\`\`py
from bisect import bisect_left, bisect_right
from collections import defaultdict

where = defaultdict(list)
for i, v in enumerate([3, 1, 2, 3, 1, 1]):
    where[v].append(i)

def count(x, l, r):
    p = where.get(x, [])
    return bisect_right(p, r) - bisect_left(p, l)

print(count(1, 1, 4))   # 2
\`\`\``);

  add('shortest-paths', 'SPFA: Bellman-Ford that only revisits what changed', `Bellman-Ford rechecks every edge on every round, like phoning your whole contact list each time one person's news changes. **SPFA** (Shortest Path Faster Algorithm) keeps a queue of just the nodes whose distance improved, and relaxes their outgoing edges.

\`\`\`py
from collections import deque

def spfa(n, adj, src):               # adj[u] = [(v, weight), ...]
    dist = [float('inf')] * n
    used = [0] * n                   # edges on the current best path
    queued = [False] * n
    dist[src] = 0
    q = deque([src])
    while q:
        u = q.popleft()
        queued[u] = False
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                used[v] = used[u] + 1
                if used[v] >= n:
                    return None      # negative cycle
                if not queued[v]:
                    queued[v] = True
                    q.append(v)
    return dist

print(spfa(3, [[(1, 4), (2, 5)], [], [(1, -3)]], 0))   # [0, 2, 5]
\`\`\`

It is often much faster than plain Bellman-Ford on random graphs, but the worst case is still **O(V · E)**, and contest inputs can be built to trigger it. With no negative weights, use Dijkstra.

A related check for plain Bellman-Ford: to find a negative cycle **anywhere** (not only reachable from one source), start every distance at 0.`);

  add('tree-dp', 'Small-to-large merging', `Every node needs a summary of its whole subtree, for example "which colours appear here, and how often". Building each from scratch is O(n²). Instead, reuse the child's collection, and always pour the **smaller** one into the bigger one, like moving house by carrying the small box into the room with the big one.

\`\`\`py
from collections import Counter

def colour_counts(children, colour, root=0):
    answer = [0] * len(colour)          # distinct colours per subtree
    def dfs(u):
        bag = Counter([colour[u]])
        for v in children[u]:
            other = dfs(v)
            if len(other) > len(bag):
                bag, other = other, bag  # swap references, O(1)
            bag.update(other)
        answer[u] = len(bag)
        return bag
    dfs(root)
    return answer

print(colour_counts([[1, 2], [3], [], []], ['r', 'g', 'r', 'b']))   # [3, 2, 1, 1]
\`\`\`

**Why it is fast:** an element only moves when its bag is the smaller one, so the bag it lands in is at least twice as large. That can happen at most log n times per element: O(n log n) moves in total.

Read any answer you need **before** the bag is merged into the parent, because the merge changes it. For deep trees, convert the recursion to an explicit stack.`);

  add('trees', 'Distances through the LCA, and what traversals determine', `Think of a family tree: to get from you to a cousin you climb to your shared grandparent, then descend. That meeting node is the **lowest common ancestor** (LCA), and it gives the path length between any two nodes:

\`dist(a, b) = depth[a] + depth[b] - 2 * depth[lca(a, b)]\`

So on an unchanging tree, one DFS for depths plus any LCA method answers every distance query.

**Many LCA questions known in advance?** Answer them during a single DFS with union-find (Tarjan's offline method). After a child's subtree finishes, union it into its parent and label the group with the parent. When you are at node u and the other node of a query is already visited, the label on its group is their LCA.

**Which pairs of traversals rebuild a binary tree** (values distinct)?

* preorder + inorder: yes
* postorder + inorder: yes
* preorder + postorder: **no**. A root with only a left child and a root with only a right child give preorder [1, 2] and postorder [2, 1] both times.

The reason: inorder is what tells left from right. Interviewers like this follow-up after "construct the tree from preorder and inorder".`);

  add('linked-lists', 'Jumping k steps when every node has one next', `A graph where each node has exactly **one** outgoing edge (a linked list, a "next state" function, a permutation) is called a successor or functional graph. Every walk ends up going round a cycle, which is why Floyd's two pointers work.

If you must answer many "where am I after k steps from x?" questions, precompute jumps of length 1, 2, 4, 8, ... and combine them using the binary digits of k. It is like paying an amount with coins that double in value.

\`\`\`py
def build(succ, levels=31):          # enough for k < 2**31
    table = [succ]
    for _ in range(levels - 1):
        prev = table[-1]
        table.append([prev[prev[x]] for x in range(len(succ))])
    return table

def jump(table, x, k):
    for bit, row in enumerate(table):
        if k >> bit & 1:
            x = row[x]
    return x

t = build([1, 2, 3, 4, 2])           # 0 -> 1 -> 2 -> 3 -> 4 -> back to 2
print(jump(t, 0, 2), jump(t, 0, 1000000000))   # 2 4
\`\`\`

Setup O(n log k), each question O(log k). The same table on a tree's parent array gives the k-th ancestor.`);

  add('advanced-graphs', '2-SAT: yes/no choices with "at least one of these two" rules', `You are picking toppings, and every rule names two choices, at least one of which must hold: "cheese or no olives". Each rule **(a or b)** means two implications: *if not a then b*, and *if not b then a*.

Build a graph with two nodes per variable (x and not-x) and add those edges. Then find the strongly connected components (SCCs: groups where everyone can reach everyone).

* If any x and not-x land in the **same** SCC, x would force its own opposite both ways: **no solution**.
* Otherwise a solution exists. For each variable, choose the literal whose SCC comes **later** in topological order, since nothing it implies can loop back and contradict it. Tarjan's algorithm numbers SCCs in reverse topological order, so pick the literal with the **smaller** Tarjan number.

It runs in O(variables + rules).

The limit is sharp: with **three** choices per rule (3-SAT) the problem is NP-complete, meaning no efficient algorithm is known.

Where it shows up: scheduling where each task has two possible slots, or configuration checks such as "feature A requires B or C is off".`);

  add('advanced-graphs', 'Euler and Hamilton: two classic extensions', `An **Eulerian** path uses every edge once (a snow plough clearing every street). A **Hamiltonian** path visits every node once (a courier visiting every house). The first is easy, the second is NP-hard.

**De Bruijn sequence:** the shortest string containing every length-n code over an alphabet of k symbols. Trying all 3-digit PINs one after another costs 3000 keystrokes; overlapping them needs only 1002, because the length is kⁿ + n − 1. Make each node an (n−1)-symbol string and each edge one more symbol, then take an Euler circuit.

\`\`\`py
def de_bruijn(symbols, n):
    start = symbols[0] * (n - 1)
    used, out = {}, []
    stack = [(start, '')]
    while stack:
        node, _ = stack[-1]
        i = used.get(node, 0)
        if i < len(symbols):
            used[node] = i + 1
            nxt = (node + symbols[i])[1:]
            stack.append((nxt, symbols[i]))
        else:
            out.append(stack.pop()[1])
    return start + ''.join(reversed(out))

s = de_bruijn('01', 3)
print(s, len({s[i:i+3] for i in range(len(s) - 2)}))   # 10 characters, 8 codes
\`\`\`

**Heuristics for Hamiltonian search:** for a knight visiting every square, Warnsdorff's rule (move to the square with the fewest onward moves) usually finds a tour with little or no backtracking. It is a good example of ordering choices to make backtracking fast. **Guarantee worth knowing:** in a simple graph with n ≥ 3 where every node has degree at least n/2, a Hamiltonian cycle must exist (Dirac's theorem).`);

  add('string-algos', 'How likely is a hash collision, really?', `Comparing strings by their hash is like comparing people by birthday: fine for one pair, risky for a crowd. With a random-looking hash into M values:

| What you do | Chance of a false match |
|---|---|
| Compare 1 pair | about 1/M |
| Compare 1 string with n others | about n/M |
| Look for any equal pair among n | about n²/(2M) |

With M ≈ 10⁹ and n = 10⁵ substrings, the last row gives 10¹⁰ / 2·10⁹ = 5: a collision is almost certain. This is the **birthday paradox**. Use M near 10¹⁸ (Python handles the big products; 2⁶¹ − 1 is a common prime choice), or two different mods, and pick the base **at random** so nobody can prepare bad input.

Do not use a power of two as the modulus (the "free overflow" trick from C++ and Java): there are strings built from a simple repeating-complement pattern that collide for **every** base.

**Bonus use:** to decide which of two substrings is alphabetically smaller, binary search the length of their common prefix using hashes, then compare the next character. O(log n) per comparison.`);

  add('math', 'Counting divisors, and Euler\'s totient', `Factorize n = p₁^a₁ · p₂^a₂ · ... and you can read off a lot.

**Number of divisors:** (a₁+1)(a₂+1)... A divisor picks, for each prime, an exponent from 0 to aᵢ. For 360 = 2³·3²·5: 4 · 3 · 2 = 24 divisors. An odd count means n is a perfect square (the "which light bulbs stay on" puzzle).

**Euler's totient φ(n):** how many of 1..n share no factor with n. Start at n and multiply by (1 − 1/p) for each distinct prime p.

\`\`\`py
def divisors_and_phi(n):
    count, phi, p = 1, n, 2
    while p * p <= n:
        if n % p == 0:
            a = 0
            while n % p == 0:
                n //= p
                a += 1
            count *= a + 1
            phi -= phi // p
        p += 1
    if n > 1:                      # one large prime left over
        count *= 2
        phi -= phi // n
    return count, phi

print(divisors_and_phi(360))       # (24, 96)
\`\`\`

**Euler's theorem:** if a and m share no factor, a^φ(m) ≡ 1 (mod m). For a prime m this is Fermat's little theorem. That is why \`a^(m−2)\` is an inverse **only when m is prime**; in Python \`pow(a, -1, m)\` works for any coprime pair. RSA encryption is built on this idea.`);

  add('cp-starter', 'Why one language choice matters in contests', `C++ dominates contests because it is fast and its standard library is large, but Python has one real edge: integers never overflow, so problems with huge numbers are easier.

Two C++ traps worth knowing even as a Python user, since interviewers may ask about them:

* **Overflow before widening.** In \`long long b = a * a;\` with \`int a\`, the multiplication happens in 32 bits and is already wrong before it is stored. Cast one side first.
* **Text macros.** \`#define SQ(a) a*a\` turns \`SQ(3+3)\` into \`3+3*3+3\`, which is 15. Macros paste text, they do not evaluate arguments.

Two habits that carry to every language:

* A negative remainder: \`-7 % 5\` is **3** in Python but **-2** in C++, Java and JavaScript. Write \`((x % m) + m) % m\` there.
* Floats: \`0.3 * 3 + 0.1\` is not exactly 1. Compare with \`math.isclose\`, or keep the maths in integers.

\`\`\`py
import math
x = 0.3 * 3 + 0.1
print(x == 1, math.isclose(x, 1), -7 % 5)   # False True 3
\`\`\``);
  add('mst', 'Maximum spanning tree: same algorithms, flipped', `Sometimes you want to keep the **strongest** links rather than the cheapest: the tree whose edge weights add up to the most. Nothing new is needed. Run Kruskal with edges sorted from heaviest to lightest, or negate every weight and run your usual minimum spanning tree code. Negative weights are fine here, because spanning tree algorithms only compare edges with one another.

A useful consequence: in a maximum spanning tree, the path between two nodes has the largest possible **bottleneck** (its weakest edge is as strong as any route allows). That answers "what is the heaviest load a truck can take from A to B?", where each road has its own weight limit.

The opposite holds for a minimum spanning tree: its paths make the largest single step as small as possible, which fits "find the route whose worst climb is smallest".

This is **not** true of shortest paths, which care about the total rather than the worst edge. Interviewers like to check that you can tell those two goals apart.`);
})();
