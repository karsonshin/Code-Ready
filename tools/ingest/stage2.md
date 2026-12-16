# Coverage ledger: stage2

Source: `01. Resources/Books/competitiveCoding.pdf` (Laaksonen, Competitive Programmer's Handbook, draft July 2018), 296 pages, all read. Ideas only; all prose and code rewritten. `track` = `data/cs/competitive-techniques.js`.

- p.1-12 title, contents, preface: left out, no content.
- ch.1 p.13-16 languages, C++ template, I/O: fast I/O already in cp-starter; overflow, macro and language choice -> plus:cp-starter. C++ typedef/macro shortcuts, freopen: left out (C++ only).
- ch.1 p.16-19 modular arithmetic, floats: already in cp-starter/math; negative remainder and float compare recap -> plus:cp-starter.
- ch.1 p.20-24 sums, sets, logic, functions, logs: harmonic/geometric sums -> plus:big-o; set operations/bit form already in bits; logs, digits already in big-o. Arithmetic/square-sum formulas, logic truth tables, Binet: left out (school math, no app use).
- ch.1 p.25-26 IOI, ICPC, sites, books: already in cp-starter (strategy, resources); contest details left out (dated, not interview relevant).
- ch.2 p.27-34 complexity rules, classes, limits table, maximum subarray: already in big-o, cp-starter, kadane.
- ch.3 p.35-44 sorting, inversions, lower bound, counting sort, comparators, binary search (incl. jumping, first true, peak): already in sorting, binary-search. C++ sort/lower_bound API: left out.
- ch.4 p.45-54 containers: already in language, stacks, queues, heaps, hashing-internals; no sorted set in Python, nearest element -> plus:arrays-hashing. Policy-based indexed set: covered by the SortedList/Fenwick option in same note.
- ch.4 p.54-56 sorting vs sets timing: -> plus:arrays-hashing (softened; C++ timings not carried over).
- ch.5 p.57-61 subsets, permutations, N-queens: already in backtracking, bitmask-dp; next permutation -> plus:backtracking.
- ch.5 p.61-64 pruning the grid-path search: -> plus:backtracking.
- ch.5 p.64-65 meet in the middle: already in bitmask-dp, cp-starter, knapsack.
- ch.6 p.67-70 coin greedy, interval scheduling: already in greedy, intervals; counterexample recap -> plus:greedy.
- ch.6 p.70-72 deadlines, median/mean: -> plus:greedy.
- ch.6 p.72-74 Huffman: already in greedy.
- ch.7 p.75-86 coin DP, reconstruction, counting, LIS, grid, subset sum, edit distance, tilings: already in dp-1d, dp-2d, knapsack, lis, string-dp, bitmask-dp. Closed-form tiling formula: left out (curiosity).
- ch.8 p.87-92 amortization, two pointers, 2SUM/3SUM, nearest smaller, window minimum: already in two-pointers, sliding-window, monotonic, big-o.
- ch.9 p.93-104 prefix sums, 2D, sparse table, Fenwick, segment tree, compression, difference array: already in prefix-sums, fenwick, segment-tree, cp-starter.
- ch.10 p.105-109 bit basics, sets: already in bits.
- ch.10 p.110-111 Hamming, grid corners bit speed-up, ascending submasks -> plus:bits.
- ch.10 p.112-113 buy each product once: already in bitmask-dp (assignment-style mask DP).
- ch.10 p.113-115 elevator rides -> plus:bitmask-dp; p.115-116 sum over subsets -> plus:bitmask-dp.
- ch.11-12 p.117-132 graph terms, representations, DFS, BFS, connectivity, cycles, bipartite: already in graphs.
- ch.13 p.133-142 Bellman-Ford, Dijkstra, Floyd-Warshall: already in shortest-paths; SPFA and whole-graph negative cycle -> plus:shortest-paths.
- ch.14 p.143-150 tree traversal, subtree DP, diameter, all longest paths, traversal orders: already in trees, tree-dp (rerooting); which traversals rebuild a tree -> plus:trees.
- ch.15 p.151-158 Kruskal, union-find, Prim: already in mst, union-find; maximum spanning tree -> plus:mst.
- ch.16 p.159-166 topological sort, DAG DP, shortest-path DAG, DP as graph, Floyd cycle: already in topo-sort, shortest-paths, linked-lists; k-step jumps -> plus:linked-lists.
- ch.17 p.167-170 SCC, Kosaraju: already in advanced-graphs. p.170-172 2SAT -> plus:advanced-graphs.
- ch.18 p.173-179 ancestors, Euler tour, subtree/path queries, LCA: already in trees, cp-starter; distance formula and offline LCA -> plus:trees. p.180-181 merging data structures -> plus:tree-dp.
- ch.19 p.183-189 Euler paths, Hierholzer: already in advanced-graphs; De Bruijn, Dirac, Warnsdorff -> plus:advanced-graphs.
- ch.20 p.191-203 flow, cut, disjoint paths, matching, Hall, Konig, path covers, Dilworth -> track:max-flow, matching. Scaling algorithm mentioned in max-flow.
- ch.21 p.207-216 primes, sieve, Euclid, modpow, inverses: already in math; divisor count, totient, Euler theorem -> plus:math; extended Euclid, CRT, four squares, Zeckendorf, Pythagorean, Wilson -> track:number-toolbox. Sum/product of divisors, prime conjectures, density: left out (trivia).
- ch.22 p.217-226 binomials, stars and bars, multinomial -> track:counting; Catalan, inclusion-exclusion, derangements -> track:catalan-inclusion; Burnside, Cayley, Prufer -> track:symmetry-trees.
- ch.23 p.227-234 matrices, recurrences, path counts, min-plus, Kirchhoff -> track:matrices. Matrix add/transpose/inverse/cofactor mechanics: left out (linear algebra course material).
- ch.24 p.235-240 probability, expectation, distributions, Markov -> track:probability; p.241-243 quickselect, Freivalds, random coloring -> track:randomized.
- ch.25 p.245-251 winning states, Nim, misere -> track:games; Sprague-Grundy, subgames, Grundy's game -> track:grundy.
- ch.26 p.253-255 terms, trie: already in tries, string-algos. p.255-257 hashing and collisions -> plus:string-algos. p.257-260 Z-algorithm: already in string-algos.
- ch.27 p.261-264 blocks, heavy/light, batching -> track:sqrt; integer partitions -> track:sqrt, plus:knapsack; string construction by distinct lengths: left out (word break already in dp-1d; idea is the distinct-sizes bullet in track:sqrt). p.265-266 Mo -> track:mo.
- ch.28 p.267-274 lazy propagation: already in segment-tree; polynomial lazy, sparse, persistent, node structures, 2D -> plus:segment-tree.
- ch.29 p.275-284 cross product, segments, point in polygon, shoelace, Pick -> track:geometry; distance functions, rotation -> track:geometry-sweep. C++ complex class: left out.
- ch.30 p.285-289 sweeps, intersections, closest pair, convex hull -> track:geometry-sweep (event counting already in intervals).
- p.291-296 bibliography: left out.

## Errors found in source (not repeated)
- p.19-20: the "better" squaring macro `(a)*(a)` is still unsafe; it needs outer parentheses too.
- p.112-113: the product-buying DP code never initialises unreachable subsets (or total[0][d]) to infinity, so zero-filled globals give wrong answers.
- p.232: quickselect says "if a = k, x is the kth" where a is the count of smaller elements; with 1-based k that should be a = k-1.
- p.83: in-place subset-sum loop writes possible[x+w] past W unless the array is oversized.
- p.141: Floyd-Warshall initialisation treats weight 0 as "no edge".
- p.177: Dirac's and Ore's theorems guarantee a Hamiltonian cycle (simple graph, n >= 3); the book states only a path (true but weaker).
- Dated: random_shuffle (removed in C++17), Google Code Jam (discontinued), contest statistics from 2017, matrix multiplication exponent record.

## Not sure
- "Sorting can beat hashing" timing is C++-measured; stated as something to measure.
- The new track is not yet referenced in index.html (not mine to edit), so it will not show in the app until wired and sw.js rebuilt.
