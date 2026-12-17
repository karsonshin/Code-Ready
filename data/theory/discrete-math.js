(function () {
var md = function (s) { return s.raw[0].replace(/~/g, '`'); };
OR.theory = OR.theory || [];
OR.theory.push({
  id: 'discrete-math', order: 6, tag: 'Logic and discrete math', title: 'Discrete math', minutes: 35,
  blurb: 'Sets, relations and functions, proof techniques, induction, recurrences, counting, probability, graphs and modular arithmetic.',
  sections: [
    { id: 'sets', title: 'Sets', body: md`A **set** is an unordered collection with no duplicates. Core operations:

| Operation | Symbol | Python |
| --- | --- | --- |
| Union | A ∪ B | ~a | b~ |
| Intersection | A ∩ B | ~a & b~ |
| Difference | A − B | ~a - b~ |
| Symmetric difference | A △ B | ~a ^ b~ |
| Subset | A ⊆ B | ~a <= b~ |

The **cardinality** |A| is the number of elements. The **power set** of A, all its subsets, has 2^|A| members, which is why brute force over subsets stops being practical somewhere around 20 to 25 items. The **Cartesian product** A × B is all ordered pairs, with |A|·|B| elements.

**Inclusion-exclusion** counts a union without double counting: |A ∪ B| = |A| + |B| − |A ∩ B|.

Set laws mirror Boolean algebra: union behaves like OR, intersection like AND, complement like NOT, and De Morgan holds.

Infinite sets come in sizes. The integers and rationals are **countable**: they can be listed. The real numbers, and the set of all languages over an alphabet, are not (Cantor's diagonal argument). Programs are finite strings, so there are only countably many. Therefore **most languages have no program that recognizes them**.` },
    { id: 'relations', title: 'Relations and functions', body: md`A **relation** between A and B is a set of pairs. On a single set, the properties that matter are:

- **Reflexive:** every x relates to itself.
- **Symmetric:** x to y implies y to x.
- **Antisymmetric:** x to y and y to x implies x = y.
- **Transitive:** x to y and y to z implies x to z.

An **equivalence relation** is reflexive, symmetric and transitive. It splits the set into disjoint classes. "Connected to" in an undirected graph is one, and [Union-Find](#/topic/union-find) maintains its classes.

A **partial order** is reflexive, antisymmetric and transitive: some pairs may be incomparable, like task prerequisites. A [topological sort](#/topic/topo-sort) lays a partial order out as a line.

A **function** assigns exactly one output to each input. It is **injective** (one-to-one) if different inputs give different outputs, **surjective** (onto) if every output is reached, and **bijective** if both, in which case it has an inverse.

A hash function maps a huge input space to a small one, so it cannot be injective: **collisions are unavoidable**. That is the pigeonhole principle.

Sorting needs a consistent ordering. A comparator that is not transitive (rock-paper-scissors) gives results that depend on the input order.` },
    { id: 'proofs', title: 'Proof techniques', body: md`A **proof** is an argument that a claim holds in every case. The main tools:

- **Direct:** assume the premise and derive the conclusion.
- **Contrapositive:** prove NOT B → NOT A instead of A → B.
- **Contradiction:** assume the claim is false and reach an impossibility.
- **Counterexample:** one case disproves a universal claim.
- **Cases:** split into exhaustive possibilities.
- **Exchange argument:** show any optimal solution can be changed step by step into yours without getting worse. This is how greedy algorithms are justified.

Classic contradiction, √2 is irrational: suppose √2 = p/q in lowest terms. Then p² = 2q², so p is even, say p = 2k. Then 4k² = 2q², so q² = 2k² and q is even. Both even contradicts "lowest terms".

Another: there are infinitely many primes. Given any finite list, multiply them and add 1. The result has a prime factor, and it cannot be on the list, since dividing by any listed prime leaves remainder 1.

In interviews a full proof is rarely needed, but a sentence of justification is: "Sorting by end time is safe because swapping in the earliest-ending interval never leaves less room for the rest." That is an exchange argument in one line. See [Greedy](#/topic/greedy).` },
    { id: 'induction', title: 'Induction and recursion', body: md`**Induction** proves a statement for all n ≥ n₀ in two steps: the **base case** (it holds at n₀) and the **inductive step** (if it holds for k, it holds for k + 1). **Strong induction** assumes it holds for every value up to k.

Claim: 1 + 2 + ... + n = n(n+1)/2. Base: n = 1 gives 1. Step: assume it for k, then add k + 1:

~~~text
k(k+1)/2 + (k+1) = (k+1)(k+2)/2
~~~

which is the formula at k + 1.

Recursion is induction run as code. To trust a recursive function, check the base case, assume the recursive call works on a smaller input, and verify that you combine correctly. Do not trace every frame.

~~~python
def height(node):
    if node is None:
        return 0
    return 1 + max(height(node.left), height(node.right))
~~~

**Structural induction** applies the same idea to trees and lists: prove it for the empty structure and for a structure built from smaller ones.

**Loop invariants** are induction over iterations: true at the start, preserved by each pass, and useful at the end.

**Common mistake:** a step that fails for small k. The famous "all horses are the same color" proof breaks exactly at k = 1 to 2, where the two groups do not overlap.` },
    { id: 'recurrences', title: 'Growth, sums and recurrences', body: md`Sums worth knowing:

| Sum | Value |
| --- | --- |
| 1 + 2 + ... + n | n(n+1)/2, so Θ(n²) |
| 1 + 2 + 4 + ... + 2^k | 2^(k+1) − 1 |
| n + n/2 + n/4 + ... | under 2n |
| 1 + 1/2 + 1/3 + ... + 1/n | about ln n |

A **recurrence** defines a cost in terms of smaller inputs.

| Recurrence | Result | Example |
| --- | --- | --- |
| T(n) = T(n/2) + O(1) | O(log n) | binary search |
| T(n) = 2T(n/2) + O(n) | O(n log n) | merge sort |
| T(n) = 2T(n/2) + O(1) | O(n) | tree traversal |
| T(n) = T(n−1) + O(n) | O(n²) | selection sort |
| T(n) = 2T(n−1) + O(1) | O(2ⁿ) | towers of Hanoi |

The **master theorem** solves T(n) = aT(n/b) + f(n) by comparing f(n) with n^(log_b a): whichever is larger dominates, and if they match you pick up a log factor. The formal version needs a polynomial gap between them (plus a regularity condition when f wins).

A **recursion tree** is the intuitive method: draw the calls, sum the work per level, then add the levels.

**Logarithms** appear whenever a problem halves. log₂ of a million is about 20, of a billion about 30. Change of base only alters a constant factor, so big-O ignores the base. See [Big-O](#/topic/big-o).` },
    { id: 'counting', title: 'Counting', body: md`Two basic rules: **product** (independent choices multiply) and **sum** (disjoint alternatives add).

| Situation | Count |
| --- | --- |
| Sequences of length k from n items, repeats allowed | n^k |
| Orderings of n distinct items | n! |
| Ordered selections of k | n!/(n−k)! |
| Unordered selections of k | C(n,k) = n!/(k!(n−k)!) |
| Subsets of n items | 2^n |

The question to ask is: **does order matter, and can items repeat?**

Pascal's rule, C(n,k) = C(n−1,k−1) + C(n−1,k), says either the last item is chosen or it is not. That "take it or leave it" split is the root of most subset recursions and knapsack DP.

**Stars and bars:** the number of ways to put n identical items into k boxes is C(n+k−1, k−1).

The **pigeonhole principle:** put n+1 items into n boxes and some box holds two. It proves that among 367 people two share a birthday, and that any lossless compressor must make some inputs longer.

The **Catalan numbers** 1, 1, 2, 5, 14, 42 count balanced bracket strings, binary tree shapes and similar nested structures.

These counts tell you whether brute force fits: 10! is about 3.6 million, fine; 15! is over a trillion, not fine. See [Backtracking](#/topic/backtracking).` },
    { id: 'probability', title: 'Probability', body: md`For equally likely outcomes, P(event) = favorable / total.

- **Complement:** P(not A) = 1 − P(A). "At least one" is usually easiest this way.
- **Independent events:** P(A and B) = P(A)·P(B).
- **Conditional:** P(A | B) = P(A and B) / P(B).
- **Bayes:** P(A | B) = P(B | A)·P(A) / P(B).

**Expected value** is the probability-weighted average. **Linearity of expectation**, E[X + Y] = E[X] + E[Y], holds even when X and Y are dependent, which makes many averages easy.

The **birthday paradox**: with 23 people the chance that two share a birthday is just over half. In general, collisions become likely around the square root of the number of possible values. That is why a 32-bit random id starts colliding after tens of thousands of items.

Bayes matters for alerts and tests. Suppose 1 in 1000 requests is malicious, a detector catches 99% of them and wrongly flags 1% of good ones. Out of 100,000 requests, about 99 of 100 bad ones are flagged, and about 999 good ones. So a flagged request is malicious only about 9% of the time. Ignoring the **base rate** is the classic error.

Randomness in algorithms (random quicksort pivots) makes bad cases depend on luck rather than on the input.` },
    { id: 'graphs', title: 'Graph theory basics', body: md`A **graph** is a set of vertices and edges. Edges may be **directed** or undirected, and **weighted** or not. The **degree** of a vertex is the number of edges at it; in an undirected graph the degrees sum to twice the edge count.

| Term | Meaning |
| --- | --- |
| Path | a walk with no repeated vertex |
| Cycle | a path that returns to its start |
| Connected | every pair has a path |
| Tree | connected with no cycle; n vertices, n−1 edges |
| DAG | directed, no cycle |
| Bipartite | vertices split into two sides with edges only across |
| Complete | every pair joined; n(n−1)/2 edges |

A graph is bipartite exactly when it has no odd-length cycle. An **Euler path** uses every edge once and exists in a connected graph with zero or two odd-degree vertices; this began with the Königsberg bridges. A **Hamiltonian path** visits every vertex once, and finding one is NP-complete, a striking contrast.

A **planar** graph can be drawn without crossings; for connected planar graphs V − E + F = 2.

Two storage choices: an **adjacency list** uses O(V + E) space and suits sparse graphs; a **matrix** uses O(V²) and answers "is there an edge?" instantly.

Algorithms live in [Graphs](#/topic/graphs), [Shortest paths](#/topic/shortest-paths) and [MST](#/topic/mst).` },
    { id: 'modular', title: 'Modular arithmetic and number theory', body: md`**a mod m** is the remainder after division by m. Two numbers are **congruent** mod m if they leave the same remainder.

Addition, subtraction and multiplication respect congruence, so you may reduce at every step and keep numbers small. **Division does not**: you need a **modular inverse**, which exists only when a and m share no factor.

Languages differ on negatives: in Python ~-7 % 3~ is 2, while in C, Java and JavaScript it is -1. Writing ~((a % m) + m) % m~ is portable.

**Euclid's algorithm** finds the greatest common divisor:

~~~python
def gcd(a, b):
    while b:
        a, b = b, a % b
    return a
~~~

It takes O(log min(a, b)) steps. The least common multiple is ~a * b // gcd(a, b)~.

**Fast exponentiation** computes a^n mod m in O(log n) multiplications by squaring; Python has it built in as ~pow(a, n, m)~. When m is prime and a is not a multiple of it, **Fermat's little theorem** gives the inverse as ~pow(a, m - 2, m)~.

These are the basis of hashing and public-key cryptography: RSA relies on multiplication being easy and factoring large numbers being believed hard. See [Cryptography](#/cs/cryptography) and [Math](#/topic/math).` }
  ],
  quiz: [
    { kind: 'complexity', q: 'How many subsets does a set of n elements have?', choices: ['2^n', 'n^2', 'n!', '2n'], answer: 0, explain: 'Each element is in or out.' },
    { kind: 'concept', q: 'An equivalence relation is:', choices: ['Reflexive, symmetric, transitive', 'Reflexive, antisymmetric, transitive', 'Symmetric only', 'Irreflexive and transitive'], answer: 0, explain: 'The antisymmetric version is a partial order.' },
    { kind: 'complexity', q: 'T(n) = 2T(n/2) + O(n) solves to:', choices: ['O(n log n)', 'O(n)', 'O(n^2)', 'O(log n)'], answer: 0, explain: 'n work per level over log n levels.' },
    { kind: 'concept', q: 'How many ways to choose 2 of 5 items, order ignored?', choices: ['10', '20', '25', '7'], answer: 0, explain: 'C(5,2) = 10.' },
    { kind: 'concept', q: 'A tree with 12 vertices has how many edges?', choices: ['11', '12', '66', '13'], answer: 0, explain: 'n − 1.' },
    { kind: 'bug', q: 'In Java, what is -7 % 3?', choices: ['-1', '2', '1', '-2'], answer: 0, explain: 'The remainder takes the sign of the dividend; Python gives 2.' },
    { kind: 'concept', q: 'Why must a hash function into a smaller range have collisions?', choices: ['Pigeonhole principle', 'Bayes’ theorem', 'Induction', 'De Morgan'], answer: 0, explain: 'More inputs than outputs.' },
    { kind: 'concept', q: 'What are the two parts of an induction proof?', choices: ['Base case and inductive step', 'Premise and counterexample', 'Converse and inverse', 'Union and intersection'], answer: 0, explain: 'Start it, then show it carries forward.' }
  ],
  cards: [
    { id: 'ie', front: '|A ∪ B|', back: '|A| + |B| − |A ∩ B|' },
    { id: 'po', front: 'Partial order', back: 'Reflexive, antisymmetric, transitive.' },
    { id: 'bij', front: 'Bijective', back: 'One-to-one and onto; has an inverse.' },
    { id: 'gauss', front: '1 + 2 + ... + n', back: 'n(n+1)/2' },
    { id: 'halving', front: 'T(n) = T(n/2) + O(1)', back: 'O(log n)' },
    { id: 'comb', front: 'C(n, k)', back: 'n! / (k!(n−k)!)' },
    { id: 'pigeon', front: 'Pigeonhole principle', back: 'n+1 items in n boxes forces a shared box.' },
    { id: 'bayes', front: 'Bayes’ theorem', back: 'P(A|B) = P(B|A) P(A) / P(B)' },
    { id: 'linex', front: 'Linearity of expectation', back: 'E[X+Y] = E[X] + E[Y], even if dependent.' },
    { id: 'bip', front: 'Bipartite test', back: 'No odd-length cycle.' },
    { id: 'euler', front: 'Euler path condition (connected graph)', back: 'Zero or two vertices of odd degree.' },
    { id: 'gcd', front: 'Euclid step', back: 'gcd(a, b) = gcd(b, a mod b)' }
  ]
});
})();
