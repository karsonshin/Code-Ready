OR.mk('theory', { id: 'algorithm-analysis', order: 20, tag: 'Theory of computation', title: 'Analysing algorithms: recurrences, amortization and NP', minutes: 45,
  blurb: 'Asymptotic notation, solving recurrences with the master theorem, amortized analysis, lower bounds, probabilistic analysis, P vs NP, reductions and approximation.',
  s: [
    ['asymptotic', 'Asymptotic notation, precisely', `We compare algorithms by how their cost **grows** with input size n, ignoring constants and small inputs.

- **O(g(n))** (big-O): an **upper bound**. f(n) = O(g(n)) if f(n) ≤ c · g(n) for all n ≥ n₀, for some constants c, n₀.
- **Ω(g(n))** (big-omega): a **lower bound**. f(n) ≥ c · g(n) eventually.
- **Θ(g(n))** (theta): a **tight bound**: both O and Ω.
- **o(g)** and **ω(g)**: strictly smaller / strictly larger growth.

"Merge sort is Θ(n log n)" says it is both at most and at least that fast, in the stated case. People often write O when they mean Θ; in interviews, say "worst case" or "average case" explicitly.

**Growth ladder** (slowest to fastest): 1, log n, √n, n, n log n, n², n³, 2ⁿ, n!. Polynomial (nᵏ) is considered tractable; exponential is not for large n.

**Rules:** drop constants and lower-order terms (3n² + 10n + 7 is Θ(n²)); sequential steps add (take the larger); nested loops multiply; log bases differ by constants so log₂ n = Θ(log₁₀ n).

**Cases:** **worst**, **average** (needs an input distribution) and **best** case are different functions. **Space complexity** counts extra memory, including the recursion stack.

**Pitfalls:** a loop whose bound depends on a shrinking quantity (~for i in range(n): for j in range(i)~ is n(n-1)/2, still Θ(n²)); operations that are not constant (string concatenation, list slicing, ~in~ on a list); and hidden factors such as hashing a long key (O(key length), not O(1)).`],
    ['recurrences', 'Recurrences and the master theorem', `Divide-and-conquer algorithms have costs written as **recurrences**: T(n) = a · T(n/b) + f(n): solve **a** subproblems of size n/b, then spend f(n) to split and combine.

Examples: merge sort T(n) = 2T(n/2) + Θ(n); binary search T(n) = T(n/2) + Θ(1); Karatsuba T(n) = 3T(n/2) + Θ(n).

**Master theorem.** Compare f(n) with n^(log_b a) (the work at the leaves):
1. If f(n) = O(n^(log_b a − ε)): leaves dominate, **T(n) = Θ(n^(log_b a))**.
2. If f(n) = Θ(n^(log_b a)): balanced, **T(n) = Θ(n^(log_b a) · log n)**.
3. If f(n) = Ω(n^(log_b a + ε)) (and a regularity condition holds): the root dominates, **T(n) = Θ(f(n))**.

Merge sort: a = 2, b = 2, n^(log₂2) = n, f = Θ(n): case 2, so Θ(n log n). Binary search: n⁰ = 1, f = Θ(1): case 2, so Θ(log n). Karatsuba: n^(log₂3) ≈ n^1.585, f = n: case 1.

**Other methods**
- **Recursion tree:** draw levels, sum the work per level, sum over levels. Great for intuition.
- **Substitution:** guess a bound and prove it by induction.
- **Linear recurrences** such as T(n) = T(n−1) + T(n−2) (Fibonacci) grow exponentially; T(n) = T(n−1) + n gives Θ(n²).

**Why it matters:** the recurrence of the naive recursive Fibonacci is exponential because it recomputes subproblems; memoization turns it into Θ(n). Recognising overlapping subproblems is the entry to dynamic programming.`],
    ['amortized', 'Amortized analysis', `**Amortized cost** is the average cost per operation over a **worst-case sequence** of operations. It is not average-case over random inputs; it is a guarantee about any sequence.

**Dynamic array.** Appending is O(1) most of the time, but when full the array doubles in size and copies n items. Over n appends the copies sum to about 1 + 2 + 4 + … + n < 2n, so total work is O(n) and each append is **O(1) amortized**.

**Three methods**
- **Aggregate:** total cost of n operations divided by n (the doubling argument above).
- **Accounting (banker's):** charge each operation a bit more than its real cost and store the extra as **credit** to pay for expensive operations later. Each append is charged 3: one for itself, two saved to pay for copying.
- **Potential:** define a potential function Φ on the data structure state; amortized cost = actual cost + ΔΦ. Choose Φ so that expensive operations release potential.

**Classic examples:** dynamic array append; **stack with multipop** (each element is pushed once and popped once, so n operations cost O(n)); **binary counter increment** (flipping bits: each bit flips at most n/2ᵏ times, total O(n)); **union-find with path compression and union by rank** (nearly constant, inverse Ackermann); **splay trees** (O(log n) amortized); and **hash table resizing**.

**Interview use:** when someone says "list append is O(1)", the precise statement is "amortized O(1), worst case O(n) for the occasional resize". For real-time systems the worst case matters, so know the difference.`],
    ['lower-bounds', 'Lower bounds and the limits of algorithms', `A **lower bound** says no algorithm in a given model can do better. It tells you when to stop optimising.

**Comparison sorting needs Ω(n log n).** Model a comparison sort as a **decision tree**: each internal node is a comparison, each leaf an ordering. There are n! orderings, so the tree needs at least n! leaves and height at least log₂(n!) = Θ(n log n) (Stirling). So merge sort and heap sort are asymptotically optimal among comparison sorts. **Counting, radix and bucket sort** beat it by not comparing (they use extra structure such as bounded integer keys).

**Other lower bounds**
- Searching an unsorted array: Ω(n); in a sorted array by comparisons: Ω(log n).
- Finding the maximum of n items needs n − 1 comparisons.
- Element distinctness needs Ω(n log n) comparisons in the comparison model (hashing escapes it with randomisation and extra space).
- Any algorithm that must read all its input is Ω(n).

**Adversary arguments:** imagine an opponent who answers your queries so as to force you to work hardest; if the adversary can always keep two possibilities open until k queries, you need at least k.

**Reductions give lower bounds too:** if sorting reduces to problem X in O(n) time, X cannot be faster than sorting.

**Models matter:** the RAM model (constant-time memory access), the comparison model, cache-aware models and parallel models give different answers. Real hardware adds memory hierarchy effects: an O(n log n) algorithm with good locality can beat an O(n) one with random access.

**Practical advice:** know the bound you are trying to hit (for example sorting-based O(n log n)), and when a problem has a straightforward Ω(n²) lower bound for the output size, do not hunt for O(n).`],
    ['probabilistic', 'Randomised algorithms and probabilistic analysis', `**Randomised algorithms** use random choices to get good expected behaviour or simple, robust code.

**Types**
- **Las Vegas:** always correct, running time is random. Example: **randomised quicksort** (random pivot): expected O(n log n) on every input, because no adversarial input can force bad pivots every time. Worst case is still O(n²) but is exponentially unlikely.
- **Monte Carlo:** fast, but may be wrong with small probability. Example: **Miller-Rabin primality testing** (each round errs with probability at most 1/4; repeat k rounds for error at most 4⁻ᵏ).

**Expected value and linearity.** E[X + Y] = E[X] + E[Y] even if X and Y are dependent. Use **indicator variables**: to count the expected number of comparisons in quicksort, let X_ij be 1 if elements i and j are ever compared; they are compared only if one is the first pivot chosen among the elements between them, probability 2/(j − i + 1). Summing gives O(n log n).

**Useful tools**
- **Randomised hashing / universal hashing:** pick a hash function at random so no input is bad on average.
- **Reservoir sampling:** pick k items uniformly from a stream of unknown length in one pass and O(k) space.
- **Bloom filters:** a probabilistic set with no false negatives and a tunable false positive rate.
- **Skip lists, treaps and randomised BSTs:** balance by randomness.
- **Karger's min-cut:** contract random edges; repeat to find the minimum cut with high probability.
- **Probability amplification:** repeat independent runs to shrink the error exponentially.

**Birthday paradox:** with n possible values, a collision is likely after about √n samples (23 people share a birthday with probability over 50%). It explains hash collisions and why 64-bit hashes can be too small at large scale.

**Markov and Chebyshev inequalities** bound how far a random quantity strays from its mean; **Chernoff bounds** give exponentially small tail probabilities.`],
    ['p-np', 'P, NP and NP-completeness', `**Decision problems** have yes/no answers. **P** is the class solvable in polynomial time by a deterministic algorithm (sorting, shortest paths, matching). **NP** is the class where a proposed answer (a **certificate**) can be **verified** in polynomial time (is this set of cities a valid tour under length L? does this assignment satisfy the formula?). P is inside NP. The open question **P = NP?** asks whether every problem with quickly verifiable answers also has a quickly findable one. Most experts believe not.

**NP-hard:** at least as hard as every problem in NP. **NP-complete:** in NP **and** NP-hard: the hardest problems in NP. If any NP-complete problem has a polynomial algorithm, all of NP does.

**Reductions.** A ≤ₚ B means: you can convert any instance of A into an instance of B in polynomial time such that the answers match. If B is easy, A is easy; so if A is hard, B is hard. To **prove a problem NP-complete**: show it is in NP, then reduce a known NP-complete problem **to** it (direction matters).

**First and famous NP-complete problems:** **SAT** (Cook-Levin theorem, the first), **3-SAT**, **Clique**, **Vertex Cover**, **Independent Set**, **Hamiltonian Cycle**, **Travelling Salesman (decision)**, **Subset Sum / Partition**, **Knapsack (decision)**, **Graph Colouring (k ≥ 3)**, **Set Cover**.

**Careful distinctions:** shortest path is in P but **longest simple path** is NP-hard; 2-SAT is in P but 3-SAT is NP-complete; 2-colouring is in P but 3-colouring is NP-complete; Knapsack has a **pseudo-polynomial** DP in O(nW) (W is a number, not its length in bits), so it is NP-complete in the strict sense yet often practical.

**Coping with NP-hard problems:** exact algorithms with pruning (branch and bound, backtracking), **exponential but smart** (DP over subsets, O(2ⁿ · n) for TSP), **approximation algorithms** (vertex cover within factor 2; metric TSP within 1.5), **heuristics** and local search (greedy, simulated annealing, genetic algorithms), **SAT/ILP solvers**, and special cases (small input, planar graphs, bounded treewidth).

**Interview takeaway:** if a problem smells NP-hard, say so, then offer exponential DP or backtracking for small n, and an approximation or heuristic for large n.`],
    ['approx', 'Approximation, heuristics and practical limits', `When exact answers are too expensive, trade accuracy for time **with a guarantee**.

**Approximation ratio.** An algorithm is a **ρ-approximation** if its answer is within a factor ρ of optimal on every input (minimisation: cost ≤ ρ · OPT).
- **Vertex cover:** take both endpoints of a maximal matching: **2-approximation**.
- **Metric TSP:** MST doubling gives 2; **Christofides** gives 1.5.
- **Set cover:** greedy (pick the set covering the most uncovered elements) gives ln n.
- **Knapsack:** a **FPTAS** (fully polynomial-time approximation scheme) gets (1 − ε) of optimal in time polynomial in n and 1/ε.
- Some problems have **no good approximation** unless P = NP (general TSP, clique).

**Heuristics (no guarantee, often good):** greedy construction, **local search** (swap two cities, keep if shorter), **simulated annealing** (sometimes accept worse moves, less often over time, to escape local optima), **genetic algorithms**, **hill climbing with restarts**, and **beam search**.

**Online algorithms** decide without seeing the future, judged by **competitive ratio** against an optimal offline algorithm: the LRU cache is k-competitive; the ski-rental problem (rent or buy?) has a 2-competitive strategy: rent until total rental equals the purchase price, then buy.

**Parameterised complexity:** a problem may be exponential only in a small parameter k (vertex cover of size k in O(2ᵏ · n)); fine when k is small.

**Beyond worst case:** quicksort and the simplex method are exponential or quadratic in the worst case but excellent in practice; **smoothed analysis** explains why. Real performance depends on constants, caches, branch prediction and data layout, so **measure** with a profiler before and after optimising.

**Decision rule:** estimate n; pick the cheapest algorithm class that fits (n ≤ 20: exponential; ≤ 5000: n²; ≤ 10⁶: n log n); test on worst-case-shaped inputs; and document the assumption so the next person knows when it breaks.`],
    ['proof-techniques', 'Proving algorithms correct', `Fast code that is wrong is worthless; learn to **argue correctness** crisply, since interviewers listen for it.

**Loop invariants.** A statement true before the loop, preserved by each iteration, and which at termination implies the result. Three parts: **initialisation**, **maintenance**, **termination**.
Example (binary search on a sorted array): invariant: "if the target exists, it lies in a[lo..hi]". Initially lo = 0, hi = n−1 so it holds. Each step discards the half that cannot contain the target, so it is maintained. The loop ends when lo > hi, meaning the range is empty, so the target is absent. Termination also needs a **variant**: hi − lo strictly decreases and stays non-negative.

**Induction for recursion:** base case; assume the algorithm is correct for smaller inputs; show it is correct for the current one. Merge sort: assuming both halves are sorted, merging produces a sorted whole.

**Greedy proofs**
- **Exchange argument:** take any optimal solution and show you can swap in the greedy choice without making it worse. (Interval scheduling by earliest finish time.)
- **Greedy stays ahead:** show the greedy solution is never behind any other after each step.
- **Matroid and cut/cycle properties** underlie Kruskal and Prim.

**Dynamic programming proofs:** state the subproblem precisely (what does dp[i][j] mean?), prove the **recurrence** from optimal substructure (an optimal solution contains optimal solutions to subproblems), and check the order of evaluation respects dependencies.

**Contradiction and counterexamples:** to disprove a claim, find **one** input that breaks it; try empty, single element, duplicates, negatives, extremes. To justify a lower bound, assume a faster algorithm exists and derive a contradiction.

**Termination and complexity:** show progress toward a base case (a decreasing measure) and account for work per level.

**Practical habit:** before submitting code, state the invariant in a comment, run it on three small cases by hand (typical, edge, adversarial), and explain why each loop ends.`]
  ],
  q: [
    ['Which statement describes Θ(g(n))?', ['An upper bound only', 'A tight bound: both upper and lower', 'A lower bound only', 'The best case'], 1, 'Θ means the function is both O(g) and Ω(g).'],
    ['What does the master theorem give for T(n) = 2T(n/2) + n?', ['Θ(n)', 'Θ(n log n)', 'Θ(n²)', 'Θ(log n)'], 1, 'n^(log₂2) = n equals f(n), so case 2 gives Θ(n log n).'],
    ['Why is dynamic array append O(1) amortized?', ['Every append is O(1)', 'Expensive doubling copies are spread over many cheap appends', 'It never resizes', 'It uses a linked list'], 1, 'Total copying over n appends is below 2n.'],
    ['What is the information-theoretic lower bound for comparison sorting?', ['Ω(n)', 'Ω(n log n)', 'Ω(n²)', 'Ω(log n)'], 1, 'A decision tree needs n! leaves, so its height is Ω(n log n).'],
    ['Which is true of a Las Vegas algorithm?', ['It may return a wrong answer', 'It always returns a correct answer with random running time', 'It is always deterministic', 'It cannot use randomness'], 1, 'Randomised quicksort is a classic example.'],
    ['To prove problem X is NP-complete, you should…', ['Reduce X to SAT', 'Show X is in NP and reduce a known NP-complete problem to X', 'Find an exponential algorithm', 'Show X is in P'], 1, 'The reduction goes from the known hard problem to X.'],
    ['Which problem is in P?', ['3-SAT', 'Shortest path with non-negative weights', 'Hamiltonian cycle', 'Longest simple path'], 1, 'Dijkstra solves it in polynomial time.'],
    ['What is a 2-approximation for vertex cover?', ['Take both endpoints of a maximal matching', 'Pick random vertices', 'Take the largest vertex', 'Run Dijkstra'], 0, 'The matching edges are disjoint, so any cover needs one endpoint of each; taking both gives at most twice optimal.'],
    ['In a loop-invariant proof, which part shows the invariant gives the result?', ['Initialisation', 'Maintenance', 'Termination', 'Declaration'], 2, 'At termination, the invariant plus the exit condition imply correctness.'],
    ['The 0/1 knapsack DP runs in O(nW). Why is that not polynomial in input size?', ['It is polynomial', 'W is a number, so its encoding length is log W bits; the time is exponential in that length (pseudo-polynomial)', 'n is too large', 'DP is exponential'], 1, 'Pseudo-polynomial algorithms depend on the numeric value.']
  ],
  c: [
    ['aa-o', 'O, Ω, Θ?', 'Upper bound, lower bound, tight bound.'],
    ['aa-master', 'Master theorem form?', 'T(n) = aT(n/b) + f(n). Compare f(n) with n^(log_b a): leaves dominate, balanced (add log n), or root dominates.'],
    ['aa-merge', 'Merge sort recurrence?', 'T(n) = 2T(n/2) + Θ(n) = Θ(n log n).'],
    ['aa-bs', 'Binary search recurrence?', 'T(n) = T(n/2) + Θ(1) = Θ(log n).'],
    ['aa-amort', 'Amortized vs average?', 'Amortized is a worst-case guarantee over a sequence; average-case assumes random input.'],
    ['aa-pot', 'Potential method?', 'Amortized cost = actual cost + change in a potential function of the data structure state.'],
    ['aa-sortlb', 'Why Ω(n log n) for comparison sort?', 'n! orderings need a decision tree of height log₂(n!) = Θ(n log n).'],
    ['aa-lv', 'Las Vegas vs Monte Carlo?', 'Las Vegas: always correct, random time. Monte Carlo: fast, may be wrong with small probability.'],
    ['aa-lin', 'Linearity of expectation?', 'E[X+Y] = E[X] + E[Y] even when dependent; use indicator variables.'],
    ['aa-pnp', 'P vs NP?', 'P: solvable quickly. NP: verifiable quickly. Whether they are equal is open.'],
    ['aa-npc', 'NP-complete?', 'In NP and NP-hard: the hardest problems in NP. A fast algorithm for one gives one for all.'],
    ['aa-red', 'Direction of a reduction proof?', 'Reduce a known NP-hard problem to the new one.'],
    ['aa-fptas', 'What is an FPTAS?', 'An approximation scheme giving (1−ε) of optimal in time polynomial in n and 1/ε (for example knapsack).'],
    ['aa-inv', 'Loop invariant parts?', 'Initialisation, maintenance, termination.'],
    ['aa-exch', 'Exchange argument?', 'Show swapping any optimal choice for the greedy choice does not worsen the solution.'],
    ['aa-bday', 'Birthday paradox rule?', 'Collisions become likely after about √N samples from N possibilities.']
  ]
});

OR.mk('theory', { id: 'data-representation', order: 21, tag: 'Systems', title: 'Data representation: bits, numbers, text and compression', minutes: 45,
  blurb: 'Binary and hexadecimal, two’s complement, floating point, endianness, character encodings, Unicode and UTF-8, bit tricks, checksums, compression and information theory.',
  s: [
    ['bases', 'Bits, bytes and number bases', `A **bit** holds 0 or 1. A **byte** is 8 bits (values 0 to 255). Everything in a computer, numbers, text, images, programs, is patterns of bits; **meaning comes from how software interprets them**.

**Positional systems.** In base b, each digit's weight is a power of b. Binary 1011 = 1·8 + 0·4 + 1·2 + 1·1 = 11. **Hexadecimal** (base 16, digits 0 to 9 and A to F) is a compact way to write bits: one hex digit = 4 bits, so a byte is two hex digits (0xFF = 255). **Octal** (base 8) is 3 bits per digit (Unix permissions).

**Convert decimal to binary:** repeatedly divide by 2 and read the remainders bottom to top (13 → 1101). Binary to hex: group bits in fours from the right (1010 1111 = 0xAF).

**Useful sizes:** 2¹⁰ = 1,024; 2¹⁶ = 65,536; 2³² ≈ 4.29 billion; 2⁶⁴ ≈ 1.8 × 10¹⁹. **KB/MB/GB** (decimal, powers of 1000) vs **KiB/MiB/GiB** (binary, powers of 1024).

**Unsigned integers:** n bits represent 0 to 2ⁿ − 1. Adding past the top **overflows** and wraps around (255 + 1 = 0 in 8 bits).

**Bitwise operators:** AND ~&~, OR ~|~, XOR ~^~, NOT ~{~}~, shifts ~<<~ and ~>>~.
- Shift left by k multiplies by 2ᵏ; shift right divides (floor) by 2ᵏ.
- **Test bit i:** ~(x >> i) & 1~. **Set:** ~x | (1 << i)~. **Clear:** ~x & {~}(1 << i)~. **Toggle:** ~x ^ (1 << i)~.
- ~x & (x − 1)~ clears the lowest set bit (counts set bits in a loop; tests power of two when result is 0).
- ~x & -x~ isolates the lowest set bit.
- XOR of a value with itself is 0: the "single number" trick.

**Why programmers care:** flags and permissions as bitmasks, bitsets, hashing, networking (subnet masks), compression, cryptography, and performance.`],
    ['signed', 'Signed integers and two’s complement', `Computers need negative numbers. The standard scheme is **two's complement**.

In n bits, the **most significant bit** has weight −2ⁿ⁻¹ instead of +2ⁿ⁻¹. Range: −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1 (8 bits: −128 to 127; 32 bits: about ±2.1 billion).

**To negate:** invert all bits and add 1. For 8 bits: 5 = 00000101 → invert 11111010 → add 1 → 11111011 = −5.

**Why it won:** addition and subtraction use the **same circuit** as unsigned numbers; there is exactly **one zero**; and the sign is just the top bit. Compare with sign-magnitude (two zeros) and ones' complement (two zeros, end-around carry).

**Overflow:** the result of an operation does not fit. In two's complement, adding two positives and getting a negative (or two negatives giving a positive) signals overflow. In C and C++, **signed overflow is undefined behaviour**; in Java and C# it wraps; in Python integers are **arbitrary precision** and never overflow. A famous bug: ~(lo + hi) / 2~ overflows for large indices; use ~lo + (hi − lo) / 2~.

**Sign extension:** widening a signed value copies the sign bit into the new high bits (8-bit 1111 1011 becomes 16-bit 1111 1111 1111 1011), preserving the value. **Zero extension** is for unsigned.

**Arithmetic vs logical right shift:** arithmetic shift copies the sign bit (keeps negatives negative); logical shift fills with zeros. Java has both (~>>~ and ~>>>~).

**Casting traps:** converting between signed and unsigned reinterprets the same bits; ~-1~ as a 32-bit unsigned is 4,294,967,295; comparing signed with unsigned in C can give surprising results.

**Other representations:** **BCD** (binary-coded decimal, used in finance and displays), **fixed-point** (integer scaled by a constant, e.g. cents stored as integers to avoid rounding errors in money).`],
    ['float', 'Floating-point numbers', `Real numbers are stored in **IEEE 754** format as three fields: **sign**, **exponent** and **mantissa** (significand): value = (−1)^s × 1.mantissa × 2^(exponent − bias).

| Format | Bits | Sign / exponent / mantissa | Decimal digits |
|---|---|---|---|
| float32 (single) | 32 | 1 / 8 / 23 | about 7 |
| float64 (double) | 64 | 1 / 11 / 52 | about 15 to 16 |

**Consequences everyone must know**
- Many decimal fractions cannot be stored exactly in binary: **0.1 + 0.2 ≠ 0.3** (it gives 0.30000000000000004). Never compare floats with ~==~; use a tolerance (~abs(a − b) < 1e-9~) or ~math.isclose~.
- **Precision is relative:** a double has about 16 significant digits, so large values lose small details (2⁵³ + 1 cannot be represented; integers above about 9 × 10¹⁵ are not exact).
- **Rounding error accumulates;** order of addition matters (add small numbers first, or use **Kahan summation**).
- **Catastrophic cancellation:** subtracting nearly equal numbers wipes out significant digits.
- **Special values:** ±∞ (overflow, 1/0.0), **NaN** (0/0, √−1), signed zero. **NaN ≠ NaN**, so test with ~isnan~.
- **Overflow and underflow:** beyond about 1.8 × 10³⁰⁸ gives infinity; tiny values become subnormal then zero.

**Money:** never use binary floats. Use integers in the smallest unit (cents), or a **decimal** type (~Decimal~ in Python, ~BigDecimal~ in Java).

**Where it bites:** equality checks, loops with float counters, summing long lists, geometry (use epsilon and robust predicates), and ML (float16/bfloat16 trade precision for speed and memory).

**Quick estimates:** float32 resolution near 1.0 is about 1.2 × 10⁻⁷; float64 about 2.2 × 10⁻¹⁶ (**machine epsilon**).`],
    ['memory', 'Memory layout, endianness and alignment', `Memory is a long array of bytes, each with an **address**. Multi-byte values occupy consecutive bytes.

**Endianness** is the byte order: **little-endian** stores the least significant byte first (x86, ARM in typical mode); **big-endian** stores the most significant byte first (many network protocols: "network byte order"). The 32-bit value 0x12345678 at address A is stored as 78 56 34 12 (little) or 12 34 56 78 (big). It matters when reading binary files, sending data over a network, and in low-level code; text protocols avoid it.

**Alignment and padding:** CPUs prefer values at addresses that are multiples of their size (a 4-byte int at an address divisible by 4). Compilers insert **padding** in structs, so ~struct { char a; int b; char c; }~ is typically 12 bytes, not 6; ordering fields from largest to smallest can shrink it.

**Arrays** store elements contiguously: element i is at base + i × size. That is why indexing is O(1) and iteration is **cache-friendly**. A 2D array in C/NumPy is stored **row-major** (rows contiguous); Fortran and MATLAB use column-major. Iterate in storage order for speed.

**Pointers and references:** a pointer is an address stored in memory (8 bytes on a 64-bit machine). Linked structures scatter nodes across memory, hurting locality, which is one reason arrays often beat linked lists in practice even when Big-O says otherwise.

**The memory hierarchy:** registers, L1/L2/L3 caches (1 to 40 ns), RAM (about 100 ns), SSD (about 100 µs), network (ms). Data moves in **cache lines** (typically 64 bytes), so touching nearby data is far cheaper than jumping around.

**Stack vs heap:** the stack holds function frames (fast, automatic, limited size; deep recursion overflows it); the heap holds dynamically allocated objects (flexible, manually or garbage collected; fragmentation and leaks are risks).

**Virtual memory:** each process sees its own address space, mapped to physical RAM by page tables in **pages** (commonly 4 KB), with the OS paging data to disk when RAM is short.

**Object sizes:** an empty Python object or a Java object carries header overhead (about 16 bytes or more), so millions of tiny objects cost far more memory than a compact array.`],
    ['text', 'Text: ASCII, Unicode and UTF-8', `Text is stored as numbers via an **encoding**.

**ASCII** (1963) maps 128 characters to 7 bits: digits 48 to 57, uppercase A to Z 65 to 90, lowercase 97 to 122 (lowercase = uppercase + 32, which is one bit: 0x20). Control codes: newline (10, LF), carriage return (13, CR), tab (9), null (0).

ASCII cannot write most of the world's languages, so older systems used incompatible "code pages" (Latin-1, Windows-1252, Shift-JIS), which produced mojibake (garbled text) when mixed up.

**Unicode** assigns every character a unique **code point** (written U+0041 for "A", U+1F600 for 😀), over 150,000 of them, in ranges called planes. It is a **character set**, not a byte format.

**Encodings turn code points into bytes**
- **UTF-8:** variable length, 1 to 4 bytes. ASCII characters stay one byte (so ASCII text is valid UTF-8); common European letters take 2 bytes; most Asian scripts 3; emoji 4. The first bits of each byte say how many bytes the character has. **Self-synchronising** (you can find character boundaries from any position) and the web default (well over 95% of pages).
- **UTF-16:** 2 or 4 bytes (surrogate pairs for characters beyond U+FFFF). Used internally by Java, JavaScript, Windows and .NET.
- **UTF-32:** always 4 bytes; simple indexing, wasteful.
- Byte order mark (BOM) signals endianness in UTF-16 (and optionally UTF-8; avoid it).

**Pitfalls**
- **Length is ambiguous:** bytes, code units, code points and **grapheme clusters** (what a user sees as one character) differ. "é" can be one code point or "e" plus a combining accent; "👨‍👩‍👧" is several code points joined. JavaScript's ~"😀".length~ is 2 (UTF-16 code units).
- **Normalisation** (NFC/NFD) makes visually identical strings compare equal; do it before comparing or hashing user text.
- **Case conversion and sorting** are locale-dependent (Turkish dotless i; German ß).
- Always **declare and use UTF-8** for files, databases (utf8mb4 in MySQL), HTTP headers and HTML (~<meta charset="utf-8">~).
- Never slice a UTF-8 byte string in the middle of a character.

**Security:** homograph attacks (Cyrillic "а" looks like Latin "a") and invisible characters can spoof names and URLs.`],
    ['media', 'Images, audio and other data as bits', `**Images**
- A **raster image** is a grid of **pixels**; each pixel stores colour, commonly **RGB** with 8 bits per channel (24 bits, about 16.7 million colours), plus optional **alpha** for transparency. A 1920 × 1080 image uncompressed is about 6.2 MB (1920 × 1080 × 3 bytes).
- Colour as hex: ~#2F6FED~ = red 0x2F, green 0x6F, blue 0xED. Other models: **HSL/HSV** (hue, saturation, lightness) and **CMYK** (print).
- **Vector** images (SVG) store shapes and paths, so they scale without blur and are small for simple graphics.
- **Formats:** **PNG** (lossless, transparency, good for graphics), **JPEG** (lossy, photos), **WebP/AVIF** (modern, smaller), **GIF** (256 colours, animation).

**Audio:** a continuous wave is **sampled** at a rate (CD audio: 44,100 samples per second, 16 bits each; the **Nyquist theorem** says you need at least twice the highest frequency you want to capture). Uncompressed stereo CD audio is about 1.4 Mbit/s (10 MB per minute). **MP3, AAC, Opus** compress using hearing models (lossy); **FLAC** is lossless.

**Video** is a sequence of images; at 30 frames per second, raw 1080p would be about 1.5 Gbit/s, so **codecs** (H.264, H.265, AV1, VP9) exploit similarity between frames (**inter-frame compression**).

**Structured data**
- **CSV/TSV:** simple text tables. **JSON:** nested text (objects, arrays, strings, numbers, booleans, null), human-readable, verbose. **XML**, **YAML** for configuration. **Protocol Buffers, Avro, MessagePack:** compact **binary** formats with schemas, faster and smaller than JSON. **Parquet/ORC:** **columnar** formats for analytics (read only needed columns, compress well).
- **Base64** turns binary into 64 safe text characters (33% bigger) for embedding in JSON or email; it is encoding, **not encryption**.

**Time:** stored as a number of seconds since the **Unix epoch** (1970-01-01 UTC). Use UTC internally, convert to local time only for display, and beware leap seconds, daylight-saving changes and 32-bit overflow in 2038.

**Rule:** before processing data, ask "what encoding, what unit, what byte order, what time zone?"`],
    ['integrity', 'Error detection, checksums and hashing', `Bits get corrupted in storage and transmission, so we add **redundancy** to detect (and sometimes fix) errors.

**Parity bit:** one extra bit makes the count of 1s even (or odd). Detects any single-bit error, but not two.

**Checksums:** sum the bytes (or use Fletcher/Adler) and compare. Simple, weak against some patterns.

**CRC (cyclic redundancy check):** treat the data as a polynomial and divide by a fixed generator; the remainder is appended. Excellent at catching burst errors and cheap in hardware. Used in Ethernet, ZIP, PNG, storage. **Not secure**: easy to forge.

**Error-correcting codes:** **Hamming codes** add several parity bits at power-of-two positions so the pattern of failures points to the flipped bit: correct one error, detect two (ECC memory uses this idea). **Reed-Solomon** codes correct burst errors (CDs, QR codes, RAID 6, satellite links). **Hamming distance** (number of differing bits) between valid codewords decides how many errors can be detected (d − 1) and corrected (⌊(d − 1)/2⌋).

**Cryptographic hash functions** (SHA-256, SHA-3, BLAKE3) map any input to a fixed-size digest with these properties: **deterministic**, **fast**, **pre-image resistant** (cannot reverse), **second pre-image resistant**, and **collision resistant**; a one-bit change flips about half the output bits (**avalanche effect**). Used for file integrity, digital signatures, Git commits, blockchains and password hashing (with slow, salted variants). **MD5 and SHA-1 are broken** for security.

**Hash vs checksum vs encryption:** checksums and CRCs catch accidents; cryptographic hashes resist deliberate tampering; encryption is reversible with a key. **HMAC** combines a hash with a secret key to prove a message is authentic.

**Content addressing:** Git and many storage systems name data by its hash, making deduplication and verification automatic.

**Hash tables** use a different, non-cryptographic hash for speed; the goal is even spread, not security.`],
    ['compress', 'Compression and information theory', `**Compression** removes redundancy to store or send fewer bits.

**Lossless** (exact reconstruction): ZIP/gzip (DEFLATE), PNG, FLAC, Zstandard, Brotli. **Lossy** (discards information people will not miss): JPEG, MP3, H.264.

**Information theory (Shannon).** The **entropy** of a source, H = −Σ pᵢ log₂ pᵢ bits per symbol, is the **minimum average** bits needed to encode it without loss. A fair coin has H = 1 bit; a coin that lands heads 99% of the time has H ≈ 0.08 bits. Likely events carry little information; surprising ones carry a lot. Nothing can compress all inputs: by the **pigeonhole principle**, any scheme that shrinks some files must enlarge others, and truly random data is incompressible.

**Core techniques**
- **Run-length encoding (RLE):** "AAAABBB" → "4A3B". Great for long runs (fax, simple graphics).
- **Huffman coding:** give **shorter codes to frequent symbols** using a prefix-free binary tree built with a min-heap (repeatedly merge the two least frequent nodes). Optimal among symbol-by-symbol prefix codes. Example: frequencies a:45 b:13 c:12 d:16 e:9 f:5 produce a 1-bit code for a and 4-bit codes for the rarest.
- **LZ77/LZ78 (dictionary methods):** replace repeated substrings with a pointer back to an earlier copy (distance, length). DEFLATE = LZ77 + Huffman. The foundation of gzip, PNG, ZIP.
- **Arithmetic coding / ANS:** encode a whole message as a fraction in an interval; approaches entropy more closely (used in Zstandard, modern video).
- **Delta encoding:** store differences between neighbours (timestamps, sorted IDs, video frames), often followed by another compressor.
- **Transform coding:** JPEG converts 8 × 8 blocks with the **discrete cosine transform**, quantises away high-frequency detail, then Huffman codes the result.

**Trade-offs:** compression ratio vs speed vs memory. gzip is the common baseline; Zstandard gives better ratios at high speed; Brotli suits static web assets. Compress before encrypting (ciphertext does not compress). Already-compressed data (JPEG, MP4, ZIP) rarely shrinks further.

**In systems:** HTTP ~Content-Encoding: gzip~, columnar storage with dictionary encoding, database page compression, and log shipping all use these ideas. Typical text compresses 3 to 5 times; JSON often more.

**Exercise:** build a Huffman tree for "abracadabra" and count the bits compared with 8 bits per character.`]
  ],
  q: [
    ['What is 0xFF in decimal?', ['15', '127', '255', '256'], 2, 'FF = 15 × 16 + 15 = 255.'],
    ['Which expression clears the lowest set bit of x?', ['x | (x - 1)', 'x & (x - 1)', 'x ^ (x - 1)', 'x & -x'], 1, 'x & (x − 1) removes the lowest 1 bit.'],
    ['How is -5 written in 8-bit two’s complement?', ['10000101', '11111011', '11111010', '00000101'], 1, 'Invert 00000101 to 11111010 and add 1: 11111011.'],
    ['Why does 0.1 + 0.2 != 0.3 in most languages?', ['A bug in the language', 'Binary floating point cannot represent 0.1 and 0.2 exactly', 'Integer overflow', 'Rounding in printing only'], 1, 'Use a tolerance or decimal types.'],
    ['Which is best for storing money amounts?', ['float32', 'float64', 'Integer cents or a decimal type', 'Strings'], 2, 'Binary floats cannot represent most decimal fractions exactly.'],
    ['What is little-endian?', ['Least significant byte stored first', 'Most significant byte stored first', 'Only for small values', 'A compression method'], 0, 'x86 and most ARM systems are little-endian.'],
    ['Which is true of UTF-8?', ['Every character uses 4 bytes', 'ASCII characters use one byte and it is variable length', 'It is only for Chinese', 'It needs a BOM'], 1, 'UTF-8 is backward compatible with ASCII and uses 1 to 4 bytes.'],
    ['What does Huffman coding do?', ['Encrypts data', 'Assigns shorter codes to more frequent symbols', 'Sorts data', 'Detects errors'], 1, 'It builds an optimal prefix-free code from symbol frequencies.'],
    ['What can a Hamming code do with minimum distance 3?', ['Detect nothing', 'Correct one bit error', 'Correct all errors', 'Encrypt data'], 1, 'Distance d corrects floor((d−1)/2) errors: one for d = 3.'],
    ['Why can random data not be compressed on average?', ['Compressors are slow', 'It has maximal entropy; there is no redundancy to remove (pigeonhole)', 'It is always encrypted', 'The CPU forbids it'], 1, 'Entropy sets the minimum average size.']
  ],
  c: [
    ['dr-hex', 'Hex digit = how many bits?', '4 bits. A byte is two hex digits.'],
    ['dr-bit', 'Clear/set/toggle bit i?', 'Clear: x & {~}(1<<i). Set: x | (1<<i). Toggle: x ^ (1<<i).'],
    ['dr-pow2', 'Power-of-two test?', 'x > 0 and (x & (x−1)) == 0.'],
    ['dr-2c', 'Two’s complement negate?', 'Invert all bits and add 1.'],
    ['dr-range', 'Range of n-bit signed ints?', '−2^(n−1) to 2^(n−1) − 1.'],
    ['dr-ovf', 'Signed overflow in C?', 'Undefined behaviour. Java wraps; Python never overflows.'],
    ['dr-mid', 'Safe midpoint?', 'lo + (hi − lo) / 2 avoids overflow of lo + hi.'],
    ['dr-ieee', 'IEEE 754 double fields?', '1 sign bit, 11 exponent bits, 52 mantissa bits; about 15 to 16 digits.'],
    ['dr-eps', 'Compare floats how?', 'With a tolerance (abs diff < epsilon) or isclose; never ==.'],
    ['dr-nan', 'NaN property?', 'NaN is not equal to itself; use isnan.'],
    ['dr-end', 'Endianness?', 'Byte order of multi-byte values; network order is big-endian, x86 is little-endian.'],
    ['dr-utf8', 'UTF-8 bytes per char?', '1 for ASCII, 2 for most European, 3 for most Asian, 4 for emoji.'],
    ['dr-len', 'Why is string length ambiguous?', 'Bytes, code units, code points and grapheme clusters can all differ.'],
    ['dr-crc', 'CRC vs cryptographic hash?', 'CRC catches accidental errors cheaply; cryptographic hashes resist deliberate tampering.'],
    ['dr-entropy', 'What is entropy?', 'The minimum average bits per symbol needed for lossless encoding: −Σ p log₂ p.'],
    ['dr-base64', 'Is Base64 encryption?', 'No. It is a reversible text encoding that grows data by about 33%.']
  ]
});
