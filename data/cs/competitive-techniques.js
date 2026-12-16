(function () {
  var OR = (window.OR = window.OR || {}); OR.cs = OR.cs || [];
  OR.cs.push({
    id: 'competitive-techniques', order: 28, title: 'Competitive programming techniques', minutes: 150, tag: 'CS fundamentals',
    blurb: 'Counting, probability, game theory, square-root tricks, network flow and computational geometry: the contest toolbox beyond the core patterns.',
    analogy: 'The core lessons are your everyday kitchen knives; this is the drawer of special tools you rarely open but are glad to own.',
    why: `Most interviews stay inside arrays, trees, graphs and dynamic programming. A few step outside: "what is the expected number of...?", "who wins this game?", "can you match these workers to these jobs?", "is this point inside that shape?". This track covers those ideas in plain words with short Python you can run.

It also pays off outside contests: probability drives A/B tests and randomized algorithms, network flow drives scheduling and assignment, and geometry drives maps, games and graphics. Skim it for recognition first. Go deep only where a target role asks for it.`,
    connects: [
      ['Math and number theory', '#/topic/math', 'primes, gcd and modular arithmetic used here'],
      ['Advanced graphs', '#/topic/advanced-graphs', 'flow and matching build on graph search'],
      ['Segment trees', '#/topic/segment-tree', 'the logarithmic alternative to square-root blocks'],
      ['Intervals and sweeps', '#/topic/intervals', 'the same event-sorting idea drives geometry'],
      ['Competitive programming starter', '#/topic/cp-starter', 'limits, fast input and contest habits'],
      ['AI foundations', '#/cs/ai-foundations', 'where probability and matrices show up next']
    ],
    sections: [
      { id: 'counting', title: 'Counting without listing', body: `Picture choosing an outfit: 3 shirts and 4 trousers give 3 · 4 outfits, and you know that without laying all twelve on the bed. **Combinatorics** is counting that way. The picture breaks down when choices limit each other, which is where the formulas below come in.

**Why it matters:** it tells you whether brute force is possible before you write it, and "answer modulo 10⁹+7" problems are usually counting problems.

* **Ordered, no repeats:** n · (n−1) · ... . Gold, silver and bronze among 8 runners: 8 · 7 · 6 = 336.
* **Unordered (binomial coefficient, "n choose k"):** C(n, k) = n! / (k! (n−k)!). A team of 3 from 8: 56. Python: \`math.comb(8, 3)\`.
* **Pascal's rule:** C(n, k) = C(n−1, k−1) + C(n−1, k): either you take the last item or you do not. It is a two-line dynamic program.
* **Several groups (multinomial):** n! / (a! b! c!). The distinct arrangements of BANANA are 6!/(3!·2!·1!) = 60.
* **Identical balls into boxes ("stars and bars"):** write the balls as stars and the walls between boxes as bars. Sharing k identical cookies among n children is choosing where the k stars sit among k+n−1 symbols: C(k+n−1, k).
* **No two chosen neighbours:** picking k of n seats in a row with no two adjacent: C(n−k+1, k).

\`\`\`py
from math import comb, factorial

print(comb(8, 3))                                    # 56
print(factorial(6) // (factorial(3) * factorial(2))) # 60
print(comb(5 + 3 - 1, 5))                            # 21: 5 cookies, 3 children
print(comb(10 - 3 + 1, 3))                           # 56: 3 of 10 seats, none adjacent
\`\`\`

**Trap:** decide first whether order matters and whether repeats are allowed. Those two questions pick the formula. When unsure, brute force a tiny case with \`itertools\` and compare.

**Connects to:** [backtracking](#/topic/backtracking), which lists what these formulas only count.` },

      { id: 'catalan-inclusion', title: 'Catalan numbers and inclusion-exclusion', body: `Think of a stack of plates: you can only take one off after putting it on. The number of valid ways to do n puts and n takes is the **Catalan number** Cₙ: 1, 1, 2, 5, 14, 42... The same count appears whenever something splits into an "inside" part and an "after" part.

**Why it matters:** recognizing 1, 2, 5, 14 in small cases saves you from deriving anything.

It counts balanced bracket strings, binary tree shapes with n nodes, and ways to cut a polygon into triangles. Two formulas: Cₙ = C(2n, n) / (n+1), or the split recurrence Cₙ = Σ Cᵢ · Cₙ₋₁₋ᵢ (i pairs inside the first bracket, the rest after it). A warning: ordered trees in which a node may have any number of children, with n nodes, number Cₙ₋₁, not Cₙ.

**Inclusion-exclusion** counts "at least one of several properties". Counting students in the chess club or the robotics club, you add both and subtract those in both, who were counted twice. With three sets: add singles, subtract pairs, add the triple. In general, odd-sized overlaps are added and even-sized ones subtracted.

A **derangement** is a shuffle where nobody gets their own item back (a secret-santa draw). Inclusion-exclusion gives it, and so does D(n) = (n−1) · (D(n−1) + D(n−2)).

\`\`\`py
from math import comb, lcm
from itertools import combinations

print([comb(2 * n, n) // (n + 1) for n in range(6)])   # [1, 1, 2, 5, 14, 42]

def divisible_by_any(limit, divisors):
    total = 0
    for size in range(1, len(divisors) + 1):
        sign = 1 if size % 2 else -1
        for group in combinations(divisors, size):
            total += sign * (limit // lcm(*group))
    return total

print(divisible_by_any(100, [2, 3, 5]))                # 74

d = [1, 0]
for n in range(2, 6):
    d.append((n - 1) * (d[-1] + d[-2]))
print(d)                                               # [1, 0, 1, 2, 9, 44]
\`\`\`

Inclusion-exclusion costs O(2ᵏ) for k properties, so it only works when k is small.` },

      { id: 'symmetry-trees', title: 'Counting up to symmetry, and labelled trees', body: `A bracelet turned a quarter of the way round is still the same bracelet. Counting strings of beads overcounts it. **Burnside's lemma** fixes this: the number of genuinely different objects equals the **average, over all symmetries, of how many objects that symmetry leaves unchanged**.

**Why it matters:** "count distinct necklaces, colourings or boards under rotation" is impossible to do by deduplicating when the numbers are large.

For n beads in m colours under rotation, rotating by r steps leaves a string unchanged only if it repeats every gcd(r, n) positions, so it fixes m^gcd(r, n) strings. (The analogy stops here if flipping is also allowed: then add the reflections to the symmetries.)

\`\`\`py
from math import gcd

def necklaces(n, m):
    return sum(m ** gcd(r, n) for r in range(n)) // n

print(necklaces(6, 2))   # 14
\`\`\`

**Cayley's formula:** there are n^(n−2) different trees on n **labelled** nodes (n ≥ 2). The proof is a neat encoding. A **Prüfer code** repeatedly removes the smallest-numbered leaf and writes down its neighbour, until two nodes remain. Every list of n−2 labels decodes to exactly one tree, so counting lists counts trees.

\`\`\`py
import heapq

def decode(code):                          # nodes 0..n-1
    n = len(code) + 2
    degree = [1] * n
    for v in code:
        degree[v] += 1
    leaves = [i for i in range(n) if degree[i] == 1]
    heapq.heapify(leaves)
    edges = []
    for v in code:
        edges.append((heapq.heappop(leaves), v))
        degree[v] -= 1
        if degree[v] == 1:
            heapq.heappush(leaves, v)
    edges.append((heapq.heappop(leaves), heapq.heappop(leaves)))
    return edges

print(decode([3, 3, 0]))   # [(1, 3), (2, 3), (3, 0), (0, 4)]
\`\`\`

Practical use: decoding a random code gives a **uniformly random tree**, handy for stress-testing tree algorithms. A node appears in the code exactly (degree − 1) times.

**Connects to:** [trees](#/topic/trees) and [heaps](#/topic/heaps).` },

      { id: 'number-toolbox', title: 'Extended Euclid and clock equations', body: `Two gears with 12 and 18 teeth line up again only at certain moments. Questions like "when do they line up?" or "can I measure exactly 4 litres with a 15 and a 39 litre jug?" are integer equations.

**Why it matters:** this is how modular inverses are computed, and modular inverses sit inside RSA and every "divide under a modulus" problem.

**Euclid** finds gcd(a, b) by replacing (a, b) with (b, a mod b). The **extended** version also returns x and y with a·x + b·y = gcd(a, b). A **Diophantine** equation a·x + b·y = c has integer solutions exactly when gcd(a, b) divides c. Once you have one solution, all others are x + k·b/g and y − k·a/g.

The **Chinese remainder theorem** says that if the moduli share no factors, a set of remainder conditions has exactly one answer modulo their product. Think of identifying a day from its position in a 3-day cycle, a 5-day cycle and a 7-day cycle: together they repeat only every 105 days.

\`\`\`py
def ext_gcd(a, b):
    if b == 0:
        return a, 1, 0
    g, x, y = ext_gcd(b, a % b)
    return g, y, x - (a // b) * y

def crt(remainders, moduli):          # moduli pairwise coprime
    total, step = 0, 1
    for r, m in zip(remainders, moduli):
        k = (r - total) * pow(step, -1, m) % m
        total += step * k
        step *= m
    return total

print(ext_gcd(39, 15))                # (3, 2, -5): 39*2 + 15*(-5) = 3
print(crt([2, 4, 1], [3, 5, 7]))      # 29
\`\`\`

Facts worth recognizing, rarely needed: every positive integer is a sum of four squares (Lagrange); it is a sum of non-neighbouring Fibonacci numbers in exactly one way (Zeckendorf); and primitive right triangles with whole sides come from (n²−m², 2mn, n²+m²) with coprime m < n of different parity. "(n−1)! mod n = n−1 exactly when n is prime" (Wilson) is true but far too slow to use as a test.

**Connects to:** [math](#/topic/math) and [cryptography](#/cs/cryptography).` },

      { id: 'matrices', title: 'Matrix power: fast-forwarding a process', body: `If one button press moves a machine one step, then composing the press with itself gives a "two steps" button, then "four", and so on. A **matrix** is that button written as a grid of numbers, and raising it to the k-th power by repeated squaring presses it k times in about log₂ k multiplications. The limit: it only works when each step is the same **linear** rule (fixed weighted sums).

**Why it matters:** it turns "the 10¹⁸-th term" from impossible into instant.

Multiplying two s×s matrices costs O(s³), so a power costs O(s³ log k). Order matters: A·B is usually not B·A.

Three uses of one routine:

* **Linear recurrences.** Keep the last s values as the state. For Fibonacci the matrix is [[1,1],[1,0]].
* **Counting walks.** With A the adjacency matrix, entry (i, j) of Aᵏ is the number of walks of exactly k edges from i to j.
* **Cheapest path with exactly k edges.** Replace "multiply then add up" with "add then take the minimum" (the **min-plus** product).

\`\`\`py
def mul(a, b, mod=10**9 + 7):
    cols = list(zip(*b))
    return [[sum(x * y for x, y in zip(row, col)) % mod for col in cols] for row in a]

def mat_pow(m, k):
    result = [[int(i == j) for j in range(len(m))] for i in range(len(m))]
    while k:
        if k & 1:
            result = mul(result, m)
        m = mul(m, m)
        k >>= 1
    return result

print(mat_pow([[1, 1], [1, 0]], 30)[0][1])   # 832040, the 30th Fibonacci number
\`\`\`

A surprising bonus, **Kirchhoff's theorem**: write each node's degree on the diagonal and −1 for each edge, delete one row and the matching column, and the **determinant** of what remains (a single number computed from a square matrix, by elimination) is the number of spanning trees of the graph.

**Connects to:** [1-D dynamic programming](#/topic/dp-1d), which this accelerates, and the Markov chains below.` },

      { id: 'probability', title: 'Probability and expected value', body: `A weather forecast saying "30% rain" is a statement about how often, over many such days, it rains. A **probability** is a number from 0 to 1; the **expected value** is the long-run average, each outcome weighted by its probability.

**Why it matters:** it explains average-case running time, hash collisions, A/B tests and many interview puzzles.

The rules that solve most questions:

* **Complement:** P(at least one) = 1 − P(none). At least one six in four rolls: 1 − (5/6)⁴ ≈ 0.518.
* **Either:** P(A or B) = P(A) + P(B) − P(both).
* **Both:** P(A and B) = P(A) · P(B given A). If the events are **independent** (one tells you nothing about the other), that is just P(A) · P(B).
* **Linearity of expectation:** the expected value of a sum is the sum of the expected values, **even when the parts depend on each other**. This is the powerful one.

Example of linearity: shuffle n letters into n envelopes. Each letter lands correctly with chance 1/n, so the expected number of correct ones is n · 1/n = 1, for any n.

| Distribution | Question | Expected value |
|---|---|---|
| Uniform on a..b | each value equally likely | (a+b)/2 |
| Binomial (n tries, chance p) | how many successes? | n·p |
| Geometric (chance p) | tries until first success? | 1/p |

A **Markov chain** is a process where the next state depends only on the current one, like a board game piece. Track a probability for every state and push it forward one step at a time; for huge step counts, use matrix power.

\`\`\`py
prob = [1.0, 0.0, 0.0]                      # start in state 0
move = [[(1, 1.0)], [(0, 0.5), (2, 0.5)], [(1, 1.0)]]
for step in range(3):
    nxt = [0.0] * 3
    for s, p in enumerate(prob):
        for t, q in move[s]:
            nxt[t] += p * q
    prob = nxt
print(prob)                                 # [0.0, 1.0, 0.0]
\`\`\`

**Connects to:** [data science](#/cs/data-science).` },

      { id: 'randomized', title: 'Randomized algorithms', body: `To check the quality of a giant pot of soup you stir and taste one spoonful. Randomness lets an algorithm skip work while keeping a guarantee about the odds.

**Why it matters:** random pivots and random hash bases stop adversarial input from forcing the worst case.

Two families:

* **Las Vegas:** always correct, running time varies. Randomized quicksort.
* **Monte Carlo:** fixed running time, small chance of a wrong answer. Hash comparison, primality tests.

**Quickselect** finds the k-th smallest item without sorting: pick a random pivot, split into smaller, equal and larger, and continue only in the part that holds position k. Sizes shrink geometrically, so the expected time is O(n); the worst case is O(n²) but very unlikely.

**Freivalds' check** verifies a claimed matrix product A·B = C. Recomputing costs O(n³). Instead multiply both sides by a random 0/1 vector v: compare A(Bv) with Cv, which is O(n²). A wrong C slips through with probability at most 1/2 per round, so 30 rounds give about one in a billion.

**Random is good enough:** colour each graph node red or blue by coin flip. Each edge has different colours with chance 1/2, so on average half the edges are "cut". Retry until you get at least half.

\`\`\`py
import random

def kth_smallest(values, k):          # k starts at 1
    pivot = random.choice(values)
    low = [v for v in values if v < pivot]
    same = values.count(pivot)
    if k <= len(low):
        return kth_smallest(low, k)
    if k <= len(low) + same:
        return pivot
    return kth_smallest([v for v in values if v > pivot], k - len(low) - same)

def looks_equal(a, b, c, rounds=30):
    n = len(c)
    times = lambda m, v: [sum(x * y for x, y in zip(row, v)) for row in m]
    for _ in range(rounds):
        v = [random.randint(0, 1) for _ in range(n)]
        if times(a, times(b, v)) != times(c, v):
            return False
    return True

print(kth_smallest([9, 2, 7, 2, 5], 3))                      # 5
print(looks_equal([[1, 2], [3, 4]], [[1, 0], [0, 1]], [[1, 2], [3, 5]]))  # False
\`\`\`

**Connects to:** [sorting](#/topic/sorting) and [hashing internals](#/topic/hashing-internals).` },

      { id: 'games', title: 'Winning and losing positions, and Nim', body: `You and a friend take turns removing matches. Some table layouts are good to receive and some are traps. In a two-player game with no luck and nothing hidden, **every position is one or the other**.

**Why it matters:** it is memoized search, and it appears in interviews as "can the first player force a win?".

The rule, worked backwards from the end:

* A position is **winning** if at least one move reaches a losing position.
* It is **losing** if every move reaches a winning one (including having no move, when the player who cannot move loses).

Take 1, 3 or 4 matches; whoever takes the last wins:

\`\`\`py
win = [False] * 15
for n in range(1, 15):
    win[n] = any(not win[n - take] for take in (1, 3, 4) if take <= n)
print([n for n in range(15) if not win[n]])   # [0, 2, 7, 9, 14]
\`\`\`

The losing positions repeat every 7: print a table first, then spot the pattern.

**Nim:** several piles; on your turn remove any number from **one** pile; last match wins. The position is losing exactly when the **XOR** (bitwise exclusive or) of all pile sizes is 0. From zero, any move changes one pile and so makes it non-zero. From non-zero, some pile can be shrunk to \`pile ^ total\`, restoring zero.

\`\`\`py
def nim_move(piles):
    total = 0
    for p in piles:
        total ^= p
    for i, p in enumerate(piles):
        if p ^ total < p:
            return i, p - (p ^ total)     # pile index, how many to remove
    return None                           # already a losing position

print(nim_move([7, 9, 4]))                # (1, 6)
\`\`\`

**Misère** Nim (taking the last match **loses**) plays the same until your move could leave only piles of size 0 or 1; then leave an **odd** number of 1-piles instead of an even number.

**Connects to:** [bit manipulation](#/topic/bits) and [recursion](#/topic/recursion).` },

      { id: 'grundy', title: 'Grundy numbers: every fair game is secretly Nim', body: `Currency exchange lets you compare prices in different countries. The **Sprague-Grundy theorem** does that for games: every position in a suitable game is worth some Nim pile. It applies when both players have the same moves, the game always ends, the player who cannot move loses, and there is no luck or hidden information. Chess fails the first condition.

**Why it matters:** it solves "several games side by side", where searching the combined state space would explode.

The **Grundy number** of a position is the **mex** (minimum excluded value: the smallest number from 0 up that is not present) of the Grundy numbers reachable in one move. Zero means losing.

* **Independent subgames:** XOR their Grundy numbers, exactly like Nim piles.
* **A move that splits a game into parts:** that option's value is the XOR of the parts; take the mex over all options.

\`\`\`py
from functools import cache

def mex(seen):
    n = 0
    while n in seen:
        n += 1
    return n

@cache
def subtract(n):                 # remove 1, 3 or 4
    return mex({subtract(n - t) for t in (1, 3, 4) if t <= n})

@cache
def split(n):                    # cut a pile into two unequal parts
    return mex({split(a) ^ split(n - a) for a in range(1, (n + 1) // 2)})

print([subtract(n) for n in range(9)])   # [0, 1, 0, 1, 2, 3, 2, 0, 1]
print([split(n) for n in range(1, 9)])   # [0, 0, 1, 0, 2, 1, 0, 2]
print(subtract(5) ^ subtract(6) ^ subtract(4))  # 3, so the first player wins
\`\`\`

The second function is Grundy's game. Unlike real Nim, a move may **raise** a Grundy number; the opponent can always reply by bringing it back, so losing positions stay losing.

**Trap:** knowing who wins each subgame is not enough to know who wins the sum. Two winning positions together can be losing (two equal Nim piles). You need the numbers.

**Connects to:** [1-D dynamic programming](#/topic/dp-1d).` },

      { id: 'sqrt', title: 'Square-root decomposition', body: `A book with 400 pages split into 20 chapters of 20 pages: to find or total something you handle whole chapters at once and only read single pages at the two ends. Choosing blocks of size about √n balances "number of blocks" against "size of a block".

**Why it matters:** it is far easier to write than a tree structure and works on problems where no tree exists. The cost: O(√n) is slower than O(log n).

For range sum with updates: an update changes one value and one block total (O(1)); a query adds full blocks plus loose ends (O(√n)).

\`\`\`py
from math import isqrt

class Blocks:
    def __init__(self, values):
        self.a = values[:]
        self.size = isqrt(len(values)) + 1
        self.total = [sum(values[i:i + self.size])
                      for i in range(0, len(values), self.size)]

    def update(self, i, v):
        self.total[i // self.size] += v - self.a[i]
        self.a[i] = v

    def query(self, l, r):               # inclusive
        s = 0
        while l <= r:
            if l % self.size == 0 and l + self.size - 1 <= r:
                s += self.total[l // self.size]
                l += self.size
            else:
                s += self.a[l]
                l += 1
        return s

b = Blocks([4, 1, 7, 3, 9, 2, 8, 5, 6])
b.update(4, 0)
print(b.query(1, 7))                     # 26
\`\`\`

The same balancing idea in other forms:

* **Heavy and light:** treat groups with more than √n members one way and small groups another. Each method is slow only in the case the other handles.
* **Batching:** rebuild an expensive summary every √q operations, and check the few recent changes one by one in between.
* **Few distinct sizes:** positive integers adding to n can include only O(√n) different values, so loop over values, not items.

The best block size need not be exactly √n: if loose ends are costlier than blocks, make blocks smaller.

**Connects to:** [segment trees](#/topic/segment-tree) and [Fenwick trees](#/topic/fenwick).` },

      { id: 'mo', title: "Mo's algorithm: answer range queries in a clever order", body: `A courier with fifty parcels on one long street does not deliver them in the order the orders arrived. If you already know **all** the queries, you may answer them in whatever order moves your window least.

**Why it matters:** it handles questions such as "how many distinct values are in [l, r]?", where two halves cannot simply be combined, so prefix sums and simple segment trees struggle.

Keep a current window and its answer. To move to the next query, add or remove one element at a time at either end. Sort the queries by (block of l, then r), with blocks of about √n.

Why it is fast: inside one block of left ends, the right pointer only moves forward (O(n) per block, about √n blocks), and the left pointer moves at most √n per query. Total about O((n + q) · √n) single steps.

\`\`\`py
from math import isqrt
from collections import Counter

def distinct_per_query(a, queries):          # queries: (l, r) inclusive
    block = isqrt(len(a)) + 1
    order = sorted(range(len(queries)),
                   key=lambda i: (queries[i][0] // block, queries[i][1]))
    count, answer = Counter(), [0] * len(queries)
    lo, hi, kinds = 0, -1, 0

    def change(i, d):
        nonlocal kinds
        before = count[a[i]]
        count[a[i]] = before + d
        kinds += (before == 0) - (before + d == 0)

    for i in order:
        l, r = queries[i]
        while lo > l:
            lo -= 1
            change(lo, 1)
        while hi < r:
            hi += 1
            change(hi, 1)
        while lo < l:
            change(lo, -1)
            lo += 1
        while hi > r:
            change(hi, -1)
            hi -= 1
        answer[i] = kinds
    return answer

print(distinct_per_query([5, 1, 5, 2, 1, 1], [(0, 2), (1, 5), (4, 5)]))  # [2, 3, 1]
\`\`\`

Expand before shrinking, so the window never has negative size.

**Limits:** offline only (all queries known first), no updates in this basic form, and pure Python may be too slow near 10⁵.

**Connects to:** [sliding window](#/topic/sliding-window): the same add-one, remove-one bookkeeping.` },

      { id: 'max-flow', title: 'Maximum flow and minimum cut', body: `Water pipes run from a reservoir to a town, each with a capacity. How much can arrive per second? That is **maximum flow**. The cheapest set of pipes to block so that nothing arrives is the **minimum cut**, and the two numbers are always equal. (Unlike water, the flow here is whatever we choose to send; nothing has to obey physics beyond capacities and "what goes into a junction comes out".)

**Why it matters:** bandwidth, shipping, assigning people to shifts and splitting an image into foreground and background all reduce to it.

**Ford-Fulkerson:** find any path from source to sink with spare capacity, push as much as its tightest edge allows, repeat. The trick is the **reverse edge**: pushing f along u→v adds f of capacity on v→u, letting a later path undo a bad early choice.

Choosing paths by **breadth-first search** (the fewest edges) is the **Edmonds-Karp** algorithm, O(V · E²). Choosing them carelessly by depth-first search can take as many rounds as the flow value. Another fix is scaling: only accept edges with large spare capacity, halving the threshold when stuck.

\`\`\`py
from collections import deque, defaultdict

def max_flow(edges, s, t):                 # edges: (u, v, capacity)
    cap = defaultdict(lambda: defaultdict(int))
    for u, v, c in edges:
        cap[u][v] += c
        cap[v][u] += 0                     # make the reverse edge exist
    flow = 0
    while True:
        parent, q = {s: None}, deque([s])
        while q and t not in parent:
            u = q.popleft()
            for v, c in cap[u].items():
                if c > 0 and v not in parent:
                    parent[v] = u
                    q.append(v)
        if t not in parent:
            return flow, set(parent)       # reached set = source side of a min cut
        path, v = [], t
        while v != s:
            path.append((parent[v], v))
            v = parent[v]
        push = min(cap[u][v] for u, v in path)
        for u, v in path:
            cap[u][v] -= push
            cap[v][u] += push
        flow += push

pipes = [('s','a',7), ('s','b',4), ('a','b',3), ('a','t',5), ('b','t',6)]
value, side = max_flow(pipes, 's', 't')
print(value, sorted(side))                 # 11 ['s']
\`\`\`

To read off the cut: take the original edges that leave the reached set. Here they are s→a and s→b, 7 + 4 = 11.

**Connects to:** [graphs](#/topic/graphs) and [advanced graphs](#/topic/advanced-graphs).` },

      { id: 'matching', title: 'Matching, covers and disjoint paths', body: `Workers on one side, jobs on the other, a line wherever a worker can do a job. A **matching** pairs them so nobody is used twice. A graph with two sides like this is **bipartite**.

**Why it matters:** assignment problems are common, and several graph questions that look unrelated turn into matching.

Matching is max flow with capacity 1 (source → workers → jobs → sink). The short form (Kuhn's algorithm) gives each worker a turn and lets earlier choices be reshuffled:

\`\`\`py
def max_matching(can_do):                  # can_do[worker] = list of jobs
    owner = {}
    def assign(w, seen):
        for job in can_do[w]:
            if job not in seen:
                seen.add(job)
                if job not in owner or assign(owner[job], seen):
                    owner[job] = w
                    return True
        return False
    return sum(assign(w, set()) for w in can_do)

print(max_matching({'ann': ['x', 'y'], 'bob': ['x'], 'cat': ['y']}))   # 2
\`\`\`

Theorems that answer related questions:

* **Hall:** every worker can be placed exactly when every group of k workers can do at least k different jobs between them. A group that fails is your explanation of why not.
* **Kőnig** (bipartite only): the fewest nodes that touch every edge equals the maximum matching. The remaining nodes form a largest **independent set** (no two connected). In general graphs both are NP-hard.

Flow tricks:

* **Edge-disjoint paths:** give every edge capacity 1; the max flow is the number of paths.
* **Node-disjoint paths:** split each node into "in" and "out" joined by a capacity-1 edge.
* **Minimum path cover of a DAG** (directed graph with no cycles), each node on exactly one path: copy each node to a left and a right side, match left to right along edges; the answer is n − matching.
* **Paths may share nodes:** first add an edge wherever one node can reach another, then do the same. **Dilworth's theorem:** this number equals the largest set of nodes none of which can reach another.

Matching in non-bipartite graphs is also polynomial (the blossom algorithm) but much harder to code.

**Connects to:** [topological sort](#/topic/topo-sort).` },

      { id: 'geometry', title: 'Geometry basics: the cross product does the work', body: `Walking from A towards B, is the café on your left or your right? One multiplication answers that. For vectors u = (ux, uy) and v = (vx, vy), the **cross product** is ux·vy − uy·vx: positive means v turns left (counter-clockwise), negative means right, zero means they are in line.

**Why it matters:** maps, games, graphics and design tools ask these questions constantly. Integer inputs give exact answers, so avoid floats and angles where you can.

Built on it:

* **Triangle area:** |cross| / 2.
* **Distance from point P to the line AB:** |cross(B−A, P−A)| / length of AB.
* **Segments AB and CD cross:** C and D are on opposite sides of AB **and** A and B are on opposite sides of CD. Handle the zero cases (touching and overlapping) separately.
* **Polygon area (shoelace):** add cross(pᵢ, pᵢ₊₁) around the boundary, halve, take the absolute value. It works for any non-self-crossing polygon, dented ones included, where splitting into triangles by hand can go wrong.
* **Point inside a polygon:** shoot a ray to the right and count edges crossed; odd means inside.
* **Pick's theorem** (whole-number corners): area = interior grid points + boundary grid points / 2 − 1.

\`\`\`py
def cross(o, a, b):
    return (a[0]-o[0]) * (b[1]-o[1]) - (a[1]-o[1]) * (b[0]-o[0])

def area(poly):
    return abs(sum(cross((0, 0), p, q) for p, q in zip(poly, poly[1:] + poly[:1]))) / 2

def inside(pt, poly):                      # points on the border not handled
    x, y = pt
    result = False
    for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
        if (y1 > y) != (y2 > y) and x < x1 + (y - y1) * (x2 - x1) / (y2 - y1):
            result = not result
    return result

dented = [(0, 0), (6, 0), (6, 4), (3, 2), (0, 4)]
print(area(dented), inside((1, 1), dented), inside((3, 3), dented))  # 18.0 True False
\`\`\`

The half-open test \`(y1 > y) != (y2 > y)\` stops a ray through a corner being counted twice.

**Connects to:** [math](#/topic/math).` },

      { id: 'geometry-sweep', title: 'Sweeps, convex hulls and distance tricks', body: `Sweep a ruler across a drawing from left to right and only look at what it is touching. A **sweep line** turns a two-dimensional problem into a sorted list of events plus a small active set. You have already done this with meeting rooms: +1 at each arrival, −1 at each departure.

**Why it matters:** it replaces O(n²) pair checks with O(n log n).

* **Horizontal/vertical segment crossings:** sweep by x. A horizontal segment adds its y at its left end and removes it at its right end. A vertical segment asks how many active y values lie in its range (a Fenwick tree).
* **Closest pair of points:** sweep by x, keeping only points within distance d (the best so far) behind you, ordered by y. Only a constant number can be close enough to matter.
* **Convex hull** (the rubber band around the pins): sort the points, then build the lower and upper chains, popping the last point whenever the chain fails to turn left (Andrew's monotone chain). It is a [monotonic stack](#/topic/monotonic) with a geometric test.

\`\`\`py
def hull(points):
    pts = sorted(set(points))
    if len(pts) <= 2:
        return pts
    def chain(seq):
        out = []
        for p in seq:
            while len(out) >= 2:
                (ax, ay), (bx, by) = out[-2], out[-1]
                if (bx-ax) * (p[1]-ay) - (by-ay) * (p[0]-ax) > 0:
                    break
                out.pop()
            out.append(p)
        return out[:-1]
    return chain(pts) + chain(reversed(pts))

print(hull([(0, 0), (4, 0), (2, 1), (4, 4), (0, 4), (2, 0)]))
# [(0, 0), (4, 0), (4, 4), (0, 4)]
\`\`\`

**Distances:** *Euclidean* is the straight line; *Manhattan* is |dx| + |dy|, a taxi on a grid. Rotating each point to (x+y, y−x) turns Manhattan distance into max(|du|, |dv|), so the two axes separate. The farthest pair is then found in O(n):

\`\`\`py
def farthest_manhattan(points):
    u = [x + y for x, y in points]
    v = [y - x for x, y in points]
    return max(max(u) - min(u), max(v) - min(v))

print(farthest_manhattan([(1, 0), (3, 3), (0, 2)]))   # 5
\`\`\`

To compare Euclidean distances, compare **squared** distances and stay in integers.

**Connects to:** [intervals](#/topic/intervals).` }
    ],
    quiz: [
      { kind: 'concept', q: 'You hand out 6 identical stickers to 3 children, any child may get none. How many ways?', choices: ['C(8, 6) = 28', 'C(6, 3) = 20', '3^6 = 729', '6 * 3 = 18'], answer: 0, explain: 'Stars and bars: 6 stars and 2 bars give C(8, 6). 3^6 would treat the stickers as different from each other.' },
      { kind: 'concept', q: 'n people take random hats. What is the expected number who get their own?', choices: ['1', 'n / 2', '1 / n', 'It cannot be computed because the events are dependent'], answer: 0, explain: 'Linearity of expectation works even for dependent events: n people, each with chance 1/n.' },
      { kind: 'concept', q: 'Which is a Monte Carlo algorithm?', choices: ['Checking a matrix product with random vectors', 'Quicksort with a random pivot', 'Quickselect with a random pivot', 'Merge sort'], answer: 0, explain: 'It has a bounded running time but can, rarely, say yes to a wrong product. The random-pivot sorts are always correct (Las Vegas).' },
      { kind: 'concept', q: 'Nim piles are 3, 5 and 6 and it is your turn. With best play you...', choices: ['lose, because 3 XOR 5 XOR 6 is 0', 'win, because the total 14 is even', 'win by emptying the largest pile', 'win, because there are three piles'], answer: 0, explain: '3 ^ 5 = 6 and 6 ^ 6 = 0, so this is a losing position: every move leaves a non-zero XOR.' },
      { kind: 'concept', q: 'A position can move only to positions with Grundy numbers 0, 1 and 3. Its Grundy number is...', choices: ['2', '4', '3', '0'], answer: 0, explain: 'The mex is the smallest non-negative integer that is missing.' },
      { kind: 'complexity', q: 'Cost of raising a k by k matrix to the power n by repeated squaring?', choices: ['O(k^3 log n)', 'O(k^3 n)', 'O(k log n)', 'O(n^3 log k)'], answer: 0, explain: 'About log n multiplications, each O(k^3).' },
      { kind: 'complexity', q: 'Range sum with point updates using blocks of size sqrt(n): what are the costs?', choices: ['Update O(1), query O(sqrt n)', 'Update O(sqrt n), query O(1)', 'Both O(log n)', 'Update O(n), query O(1)'], answer: 0, explain: 'An update touches one value and one block total. A query adds whole blocks and loose ends.' },
      { kind: 'pattern', q: 'All queries are known up front, the array never changes, and each asks for the number of distinct values in a range. Which technique fits?', choices: ["Mo's algorithm", 'Prefix sums', 'Binary search on the answer', 'Union-find'], answer: 0, explain: 'Distinct counts cannot be subtracted like sums. Reordering offline queries and moving a window works.' },
      { kind: 'pattern', q: 'Assign as many students as possible to projects, one each, given who is willing to do what. This is...', choices: ['bipartite matching', 'a minimum spanning tree', 'a shortest path problem', 'topological sorting'], answer: 0, explain: 'Two sides, edges for allowed pairs, nobody used twice.' },
      { kind: 'concept', q: 'In max flow, why add a reverse edge for every edge?', choices: ['So a later path can cancel flow that was sent earlier', 'Because pipes always carry water both ways', 'To make the graph acyclic', 'To make BFS faster'], answer: 0, explain: 'Without it, a poor early path could block the optimum permanently.' },
      { kind: 'bug', q: 'A point-in-polygon ray test counts an edge when min(y1,y2) <= y <= max(y1,y2) and the edge is to the right. What goes wrong?', choices: ['A ray through a corner is counted twice', 'Clockwise polygons give negative counts', 'It only works for triangles', 'It runs in O(n^2)'], answer: 0, explain: 'Both edges meeting at that corner match. Use the half-open test (y1 > y) != (y2 > y).' },
      { kind: 'concept', q: 'For three points O, A, B, the cross product of (A-O) and (B-O) is negative. So going O to A then towards B you...', choices: ['turn right (clockwise)', 'turn left (counter-clockwise)', 'go straight', 'turn back exactly'], answer: 0, explain: 'Positive is left, negative is right, zero is collinear, with the usual y-up axes.' }
    ],
    cards: [
      { id: 'stars-bars', front: 'k identical items into n boxes: how many ways?', back: 'C(k+n-1, k), stars and bars.' },
      { id: 'no-adjacent', front: 'Choose k of n positions in a row, none adjacent', back: 'C(n-k+1, k).' },
      { id: 'catalan', front: 'Catalan formula and first values', back: 'C(2n, n)/(n+1): 1, 1, 2, 5, 14, 42.' },
      { id: 'incl-excl', front: 'Inclusion-exclusion sign rule', back: 'Add intersections of odd size, subtract intersections of even size.' },
      { id: 'burnside', front: "Burnside's lemma", back: 'Distinct objects = average number of objects left unchanged, over all symmetries.' },
      { id: 'cayley', front: 'Number of labelled trees on n nodes', back: 'n^(n-2); proved by Prufer codes.' },
      { id: 'ext-gcd', front: 'When does ax + by = c have integer solutions?', back: 'Exactly when gcd(a, b) divides c. Extended Euclid finds one.' },
      { id: 'matrix-walks', front: 'What is entry (i, j) of adjacency matrix to the k?', back: 'The number of walks of exactly k edges from i to j.' },
      { id: 'linearity', front: 'Linearity of expectation', back: 'E[sum] = sum of E, even for dependent variables.' },
      { id: 'geometric', front: 'Expected tries until first success with chance p', back: '1/p.' },
      { id: 'vegas-carlo', front: 'Las Vegas vs Monte Carlo', back: 'Las Vegas: always right, random time. Monte Carlo: bounded time, may rarely be wrong.' },
      { id: 'nim', front: 'When is a Nim position losing?', back: 'When the XOR of the pile sizes is 0.' },
      { id: 'grundy', front: 'Grundy number and combining subgames', back: 'mex of the reachable Grundy numbers; XOR independent subgames.' },
      { id: 'sqrt-idea', front: 'Why blocks of size sqrt(n)?', back: 'It balances the number of blocks with the size of each.' },
      { id: 'mo-order', front: "Mo's algorithm query order", back: 'By block of the left end, then by right end.' },
      { id: 'maxflow-mincut', front: 'Max-flow min-cut theorem', back: 'The maximum flow equals the total capacity of the cheapest cut separating source from sink.' },
      { id: 'edmonds-karp', front: 'What makes Edmonds-Karp?', back: 'Ford-Fulkerson choosing augmenting paths with BFS; O(V E^2).' },
      { id: 'konig', front: "Konig's theorem", back: 'Bipartite graphs: minimum vertex cover size = maximum matching size.' },
      { id: 'cross', front: 'Sign of the 2-D cross product', back: 'Positive: left turn. Negative: right turn. Zero: collinear.' },
      { id: 'shoelace', front: 'Polygon area from vertices', back: 'Half the absolute value of the sum of cross(p_i, p_i+1) around the boundary.' },
      { id: 'manhattan-rot', front: 'Trick for maximum Manhattan distance', back: 'Use x+y and y-x; the answer is the larger of the two spreads.' }
    ],
    related: { label: 'Competitive programming starter', href: '#/topic/cp-starter', note: 'Limits, fast input and contest habits.' }
  });
})();
