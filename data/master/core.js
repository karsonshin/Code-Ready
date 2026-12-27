/* CS Master, part 1: complexity, data structures, algorithms, patterns. Section: { id, order, title, roles, body, deeper }. In bodies ~ means a backtick. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.master = OR.master || [];
  var md = function (s) { return s.raw[0].replace(/~/g, '`'); };
  OR.master.push(
    { id: 'big-o', order: 1, title: 'Complexity and Big-O', roles: 'cs swe de ml', deeper: [['Big-O lesson', '#/topic/big-o'], ['Big-O cheat sheet', '#/cheatsheets/big-o']], body: md`**Big-O** describes how the cost (time or memory) of an algorithm *grows* with the input size n, ignoring constants. **Analogy:** how a road trip's time scales with distance, not whether you stopped for coffee.

| Class | Name | n = 1,000 is roughly | Typical example |
| --- | --- | --- | --- |
| O(1) | constant | 1 | hash lookup, array index |
| O(log n) | logarithmic | 10 | binary search, balanced tree |
| O(n) | linear | 1,000 | one scan of a list |
| O(n log n) | linearithmic | 10,000 | good sorting |
| O(n²) | quadratic | 1,000,000 | compare every pair |
| O(2ⁿ) | exponential | astronomically large | all subsets |

**How to compute it:** count the innermost statement. One loop is O(n); nested loops multiply; sequential steps add (keep the biggest); halving each step is O(log n); drop constants and lower terms.

**Space** counts extra memory, including the recursion stack. **Amortized** cost averages over many operations (appending to a dynamic array is O(1) amortized).

**Rule of thumb:** a computer does roughly 10⁸ simple operations per second, so n up to about 10⁵ allows O(n log n), up to about 10³ allows O(n²), and up to about 20 allows O(2ⁿ).

**Trade-off:** time versus space. A hash set spends O(n) memory to turn an O(n) search into O(1).

**Tip:** state the input size you are measuring ("n is the number of nodes") and mention best versus worst case when they differ.` },
    { id: 'structures', order: 2, title: 'Data structures at a glance', roles: 'cs swe de ml', deeper: [['Topics', '#/topics'], ['Data structure cheat sheet', '#/cheatsheets/data-structures']], body: md`A **data structure** organises data so certain operations are fast. Choose by the operations you do most.

| Structure | Access | Search | Insert / delete | Use when | Analogy |
| --- | --- | --- | --- | --- | --- |
| Array / list | O(1) by index | O(n) | O(n) middle, O(1) amortized end | Ordered items read by position | Numbered lockers |
| Linked list | O(n) | O(n) | O(1) at a known node | Frequent splicing | Scavenger hunt clues |
| Hash map / set | O(1) avg by key | O(1) avg | O(1) avg | Lookup, counting, duplicates | Coat-check ticket |
| Stack (LIFO) | top only | – | O(1) | Undo, DFS, matching brackets | Stack of plates |
| Queue (FIFO) | front only | – | O(1) | BFS, scheduling | Café line |
| Heap | min or max O(1) | O(n) | O(log n) | Top-k, priority scheduling | Emergency room |
| Balanced BST | O(log n) | O(log n) | O(log n) | Sorted order, range queries | Guess-the-number game |
| Trie | O(L) | O(L) for a word of length L | O(L) | Prefix search, autocomplete | Autocomplete branches |
| Graph | – | BFS/DFS | depends | Networks, dependencies | Map of roads |
| Union-Find | – | near O(1) | near O(1) | Connected components | Merging friend circles |

**Hash collisions** (two keys, one slot) are handled by chaining or probing. Worst case degrades to O(n), which is why good hash functions and resizing matter.

~~~python
from collections import Counter, deque, defaultdict
import heapq
Counter("banana")                 # Counter({'a': 3, 'n': 2, 'b': 1})
q = deque([1, 2]); q.append(3); q.popleft()      # queue
h = [5, 1, 3]; heapq.heapify(h); heapq.heappop(h)  # 1: min-heap
~~~

**Trade-offs:** arrays are cache-friendly and win in practice; linked lists trade that for cheap splices. Hash maps give speed but no order; trees give order at O(log n).

**Tip:** if you need "have I seen this?", reach for a set; "count by key", a dict; "smallest or largest repeatedly", a heap; "next in line", a queue.` },
    { id: 'algorithms', order: 3, title: 'Core algorithms: search, sort, traverse', roles: 'cs swe', deeper: [['Algorithms', '#/algorithms'], ['Sorting cheat sheet', '#/cheatsheets/sorting'], ['Graph cheat sheet', '#/cheatsheets/graph-chooser']], body: md`**Binary search** finds a target in sorted data (or the flip point of a yes/no test) by halving the range: O(log n).

~~~python
def search(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x: return mid
        if a[mid] < x: lo = mid + 1
        else: hi = mid - 1
    return -1
~~~

**Sorting**

| Algorithm | Best / average / worst | Extra space | Stable | Note |
| --- | --- | --- | --- | --- |
| Merge sort | n log n always | O(n) | Yes | Predictable; good for linked lists |
| Quicksort | n log n avg, n² worst | O(log n) | No | Fast in memory; pick pivots well |
| Heap sort | n log n always | O(1) | No | In place, rarely fastest |
| Insertion sort | n best (sorted), n² worst | O(1) | Yes | Great for tiny or nearly sorted data |
| Counting / radix | n + k | O(k) | Yes | Small integer ranges |

**Stable** means equal items keep their original order. Python's ~sorted~ is a stable merge-based hybrid (Timsort); use it.

**Graph traversal**
- **BFS** (queue): level by level; shortest path by edge count in unweighted graphs.
- **DFS** (stack/recursion): go deep then backtrack; cycles, components, topological sort.
- **Dijkstra** (heap): cheapest path with non-negative weights, O((V + E) log V).
- **Topological sort:** order tasks so dependencies come first; impossible with a cycle.

~~~python
from collections import deque
def bfs(graph, start):
    seen, q = {start}, deque([start])
    while q:
        node = q.popleft()
        for nxt in graph[node]:
            if nxt not in seen:
                seen.add(nxt); q.append(nxt)
    return seen
~~~

**Trade-off:** BFS can hold a whole level in memory; DFS holds one path but may overflow the stack on deep graphs.

**Tip:** shortest path by steps is BFS; with weights it is Dijkstra; with negative weights, Bellman-Ford.` },
    { id: 'patterns', order: 4, title: 'Problem-solving patterns', roles: 'cs swe', deeper: [['Patterns playbook', '#/patterns'], ['Pattern Detective', '#/detective']], body: md`Most interview and everyday problems are one of a handful of patterns. Learn the **cue**, then the template.

| If you see… | Think | Cost |
| --- | --- | --- |
| Sorted array, pair or triple | **Two pointers** | O(n) |
| Longest or shortest contiguous segment under a rule | **Sliding window** | O(n) |
| Many range sums | **Prefix sums** | O(n) build, O(1) query |
| "Have I seen this?", counts, grouping | **Hash map or set** | O(n) |
| Sorted data, or a yes/no answer that flips once | **Binary search** | O(log n) |
| Next greater or smaller element | **Monotonic stack** | O(n) |
| Top k, running median, merge k lists | **Heap** | O(n log k) |
| Fewest steps, nearest | **BFS** | O(V + E) |
| All combinations, permutations, subsets | **Backtracking** | exponential, pruned |
| Optimal value with overlapping subproblems | **Dynamic programming** | states × transitions |
| Order with dependencies | **Topological sort** | O(V + E) |
| Connected groups, merging sets | **Union-Find** | near O(1) each |

**Sliding window template**

~~~python
def longest_unique(s):
    seen, left, best = {}, 0, 0
    for right, ch in enumerate(s):
        if ch in seen and seen[ch] >= left:
            left = seen[ch] + 1          # shrink past the repeat
        seen[ch] = right
        best = max(best, right - left + 1)
    return best
~~~

**Method that works:** restate the problem, try a tiny example by hand, state brute force and its cost, spot the repeated work or the structure, pick the pattern, code it, test the edge cases (empty, one item, duplicates, negatives).

**Tip:** the constraints hint at the answer: n ≤ 20 suggests exponential, n ≤ 10⁵ needs O(n log n) or better, and "sorted" or "subarray" in the prompt is a strong cue.` },
    { id: 'dp-greedy', order: 5, title: 'Dynamic programming, greedy and backtracking', roles: 'cs swe', deeper: [['DP lessons', '#/topic/dp-1d'], ['DP cheat sheet', '#/cheatsheets/dp-catalog']], body: md`Three strategies for "find the best" or "count all" problems.

**Dynamic programming (DP):** break into *overlapping* subproblems and store each answer once. Needs (1) optimal substructure (a best answer is built from best sub-answers) and (2) repeated subproblems. **Analogy:** a cheat sheet of answers you have already worked out.

Steps: define the **state** ("dp[i] means..."), the **transition** (how dp[i] comes from smaller states), the **base case**, and the **order** to fill.

~~~python
from functools import cache
@cache
def climb(n):                      # ways to climb n stairs taking 1 or 2 steps
    return 1 if n <= 1 else climb(n - 1) + climb(n - 2)
# bottom-up, O(1) space
def climb2(n):
    a, b = 1, 1
    for _ in range(n - 1): a, b = b, a + b
    return b
~~~

**Memoization** (top-down cache) is easiest to write; **tabulation** (bottom-up table) controls memory and avoids deep recursion.

**Greedy:** always take the best-looking choice now. Valid only when a proof (an *exchange argument*) shows local best leads to global best. Example: interval scheduling by earliest end time. **Check:** if a tiny counterexample breaks it, use DP.

**Backtracking:** build a solution step by step, undo a choice when it cannot work, try the next. It is depth-first search over choices with pruning (permutations, N-Queens, Sudoku). **Analogy:** a maze where you retrace to the last fork.

| | DP | Greedy | Backtracking |
| --- | --- | --- | --- |
| Explores | each state once | one path | many paths, pruned |
| Cost | polynomial in states | usually O(n log n) | exponential |
| Guarantee | optimal if recurrence right | only with a proof | finds all solutions |

**Tip:** if backtracking revisits the same state, add memoization and it becomes DP.` }
  );
})();
