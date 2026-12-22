/* Code Ready: problem statements, extra set 5 (shortest paths, MST, advanced graphs, greedy, intervals, 1D DP).
   Original wording, not LeetCode's text. S(lc, question, examples, approach), all markdown. */
(function () {
  var OR = (window.OR = window.OR || {}), T = (OR.statements = OR.statements || {});
  function S(lc, q, ex, a) { T[lc] = { q: q, ex: ex, a: a }; }

  /* shortest-paths */
  S(882, 'Each edge of a graph is subdivided into `cnt` new nodes. How many nodes (original and new) are reachable from node 0 in at most `maxMoves` moves?',
    '- edges `[[0,1,10],[0,2,1],[1,2,2]]`, `maxMoves=6`, `n=3` → `13`',
    'Dijkstra for the moves needed to reach each original node. Then for each edge, count `min(cnt, left from u + left from v)` new nodes. **O(E log V) time.**');
  S(1368, 'Each grid cell has an arrow. Changing an arrow costs 1. Minimum cost to make a valid path from the top-left to the bottom-right?',
    '- sample 4×4 grid → `3`',
    '0-1 BFS: following the arrow costs 0, other directions cost 1. Use a deque. **O(mn) time.**');
  S(1976, 'Count the shortest paths from node 0 to node `n-1` in a weighted graph, mod 1e9+7.',
    '- `n=7`, roads sample → `4`',
    'Dijkstra tracking `ways[v]`: on a strictly shorter path replace, on an equal one add. **O(E log V) time.**');
  S(2045, 'Traffic lights alternate green/red every `change` minutes. Find the second smallest travel time (strictly larger than the shortest) from 1 to `n`.',
    '- `n=5`, edges sample, `time=3`, `change=5` → `13`',
    'BFS tracking the first and second distinct edge counts per node, then convert the second count to time with waiting at red lights. **O(n + E) time.**');
  S(2203, 'Find the min weight of a subgraph that lets both `src1` and `src2` reach `dest`.',
    '- sample → `9`',
    'Run Dijkstra from `src1`, `src2` and from `dest` on the reversed graph; answer is `min over x of d1[x] + d2[x] + d3[x]`. **O(E log V) time.**');
  S(2662, 'Travel in a plane with direct moves costing Manhattan distance, plus special one-way roads with set costs. Min cost from start to target?',
    '- `start=[1,1]`, `target=[4,5]`, special sample → `5`',
    'Dijkstra on nodes {start, target, special endpoints}; edges are Manhattan distances between any two plus special roads. **O(k² log k) time.**');
  S(2577, 'Each grid cell has a minimum time at which you can enter it. Move every second; min time to reach the bottom-right, or -1.',
    '- `[[0,1,3,2],[5,1,2,5],[4,3,8,6]]` → `7`',
    'Dijkstra where entering a neighbour at time `t+1` may be delayed by pacing back and forth: arrival is `max(t+1, need)` adjusted for parity. -1 if both first steps are blocked. **O(mn log mn) time.**');
  S(1928, 'Cities connected by roads with travel times and each city has a passing fee. Min total fee to go from 0 to `n-1` within `maxTime`.',
    '- `maxTime=30`, sample → `11`',
    'DP over `(time, city)` or Dijkstra on states `(city, time)`; relax by fee. **O(maxTime · E) time.**');
  S(1293, 'In a grid with obstacles, you can remove at most `k` of them. Find the shortest path from the top-left to the bottom-right.',
    '- sample, `k=1` → `6`',
    'BFS over states `(row, col, removals used)`. If `k ≥ m+n-2` the answer is `m+n-2`. **O(mn·k) time.**');
  S(2812, 'Thieves occupy some cells. The safeness of a path is its minimum distance to any thief. Maximize it from top-left to bottom-right.',
    '- `[[1,0,0],[0,0,0],[0,0,1]]` → `0`',
    'Multi-source BFS gives each cell’s distance to the nearest thief. Then a max-heap Dijkstra (or binary search + BFS) over the bottleneck value. **O(mn log mn) time.**');
  S(3341, 'Rooms have earliest-entry times; moving between adjacent rooms takes 1 second. Min time to reach the last room?',
    '- `[[0,4],[4,4]]` → `6`',
    'Dijkstra where arrival is `max(current, moveTime[next]) + 1`. **O(mn log mn) time.**');
  S(1786, 'Count restricted paths from node 1 to `n`, where the distance to `n` strictly decreases along the path.',
    '- `n=5`, edges sample → `3`',
    'Dijkstra from `n`, then DP over nodes sorted by distance: `ways[u] = Σ ways[v]` for neighbours with smaller distance. **O(E log V) time.**');
  S(3112, 'Nodes disappear at given times. Find the min time to reach each node from node 0 before it vanishes (-1 if unreachable).',
    '- `n=3`, edges sample, `disappear=[1,1,5]` → `[0,-1,4]`',
    'Dijkstra that only relaxes to a node if the new distance is below its disappear time. **O(E log V) time.**');

  /* mst */
  S(1168, 'Villages need water: build a well in a village at a cost, or lay pipes between villages. Minimize the total cost.',
    '- `n=3`, wells `[1,2,2]`, pipes `[[1,2,1],[2,3,1]]` → `3`',
    'Add a virtual node 0 connected to each village with the well cost, then run Kruskal/Prim for the MST. **O(E log E) time.**');
  S(1102, 'Find the path from top-left to bottom-right that maximizes the minimum value along the way.',
    '- `[[5,4,5],[1,2,6],[7,4,6]]` → `4`',
    'Max-heap Dijkstra (best-first) tracking the path minimum, or sort cells and union until the corners connect. **O(mn log mn) time.**');

  /* advanced-graphs */
  S(827, 'In a binary grid you may flip one 0 to 1. What is the largest island you can make?',
    '- `[[1,0],[0,1]]` → `3`',
    'Label islands with ids and sizes. For each 0, sum the sizes of distinct neighbouring islands plus 1. **O(mn) time.**');
  S(1697, 'Answer queries: is there a path between `p` and `q` where every edge is strictly less than `limit`?',
    '- `n=3`, edges sample → `[false,true]`',
    'Sort edges and queries by limit and process offline with union-find, adding edges below the limit. **O((E + Q) log) time.**');
  S(2685, 'Count the connected components that are cliques (every pair of nodes is directly connected).',
    '- `n=6`, edges sample → `3`',
    'Find components (DFS/union-find) and check that edges in a component equal `k(k-1)/2`. **O(n + E) time.**');
  S(2065, 'Walk a graph from node 0 within `maxTime`, returning to 0. A path’s quality is the sum of unique node values visited. Maximize it.',
    '- values `[0,32,10,43]`, edges sample, `maxTime=49` → `75`',
    'DFS/backtracking with a visited-count array; since each edge takes ≥ 10 time and `maxTime ≤ 100`, depth is bounded. Update the best when at node 0. **O(deg^10) worst.**');

  /* greedy */
  S(135, 'Give each child at least one candy; children with a higher rating than a neighbour get more. Minimize total candies.',
    '- `[1,0,2]` → `5`',
    'Two passes: left to right (increase if rating higher than left neighbour), right to left taking the max. **O(n) time.**');
  S(330, 'Add the fewest numbers to a sorted array so every value in `[1, n]` is a sum of some subset.',
    '- `[1,3]`, `n=6` → `1`',
    'Track `miss` (smallest unreachable sum). If `a[i] ≤ miss` extend by `a[i]`, else patch `miss` and double it. **O(n + log n) time.**');
  S(376, 'Find the longest subsequence whose consecutive differences alternate in sign.',
    '- `[1,7,4,9,2,5]` → `6`',
    'Greedy counting direction changes (or `up/down` DP). **O(n) time.**');
  S(406, 'People have `(height, number of taller-or-equal people in front)`. Reconstruct the queue.',
    '- `[[7,0],[4,4],[7,1],[5,0],[6,1],[5,2]]` → `[[5,0],[7,0],[5,2],[6,1],[4,4],[7,1]]`',
    'Sort by height descending, then by count ascending; insert each at index `count`. **O(n²) time.**');
  S(670, 'Swap two digits at most once to make the largest number.',
    '- `2736` → `7236`',
    'Record the last index of each digit; for the first digit that has a larger digit later, swap with the last occurrence of the largest such digit. **O(digits) time.**');
  S(738, 'Find the largest number ≤ `n` whose digits are monotone non-decreasing.',
    '- `332` → `299`',
    'Scan from the right; when `d[i-1] > d[i]` decrement `d[i-1]` and set all later digits to 9. **O(digits) time.**');
  S(861, 'Flip rows or columns of a binary matrix to maximize the sum of rows read as binary numbers.',
    '- `[[0,0,1,1],[1,0,1,0],[1,1,0,0]]` → `39`',
    'Flip rows so the first column is all 1s; then flip each other column if it has more 0s than 1s. **O(mn) time.**');
  S(870, 'Permute `nums1` to maximize the count of positions where `nums1[i] > nums2[i]`.',
    '- `[2,7,11,15]`, `[1,10,4,11]` → `[2,11,7,15]`',
    'Sort `nums1`; match each `nums2` (largest first) with the smallest bigger value, else sacrifice the smallest. **O(n log n) time.**');
  S(942, 'Build a permutation of `0..n` from a string of `I`/`D` marks (next is higher/lower).',
    '- `IDID` → `[0,4,1,3,2]`',
    'Keep `lo` and `hi`; on `I` take `lo++`, on `D` take `hi--`, then append the last remaining. **O(n) time.**');
  S(948, 'Spend token values for power: face-up costs power for 1 score, face-down gains power for -1 score. Maximize the score.',
    '- `[100,200,300,400]`, `power=200` → `2`',
    'Sort tokens; two pointers — buy the cheapest when possible, otherwise sell the most expensive if score > 0. **O(n log n) time.**');
  S(955, 'Delete as few columns as possible so the rows of a string array end up in lexicographic order.',
    '- `["xc","yb","za"]` → `0`',
    'Process columns left to right keeping which adjacent row pairs are already strictly ordered; delete a column if it breaks an unresolved pair. **O(n·m) time.**');
  S(969, 'Sort an array by repeatedly reversing a prefix. Return the sequence of prefix lengths.',
    '- `[3,2,4,1]` → `[4,2,4,3]`',
    'For each target value from largest down, flip it to the front and then flip it to its final position. **O(n²) time.**');
  S(984, 'Build a string with exactly `a` `a`s and `b` `b`s containing no `aaa` or `bbb`.',
    '- `a=4`, `b=1` → `aabaa`',
    'Greedy: add the more frequent letter unless the last two chars equal it, then add the other. **O(a + b) time.**');
  S(991, 'Starting at `X`, you can double or subtract 1. Minimum operations to reach `Y`?',
    '- `X=3`, `Y=10` → `3`',
    'Work backwards from `Y`: halve if even, else add 1, until `Y ≤ X`; then add `X - Y`. **O(log Y) time.**');
  S(1029, 'Send `n` people to city A and `n` to city B with given costs. Minimize the total cost.',
    '- `[[10,20],[30,200],[400,50],[30,20]]` → `110`',
    'Sort by `costA - costB`; first `n` go to A, the rest to B. **O(n log n) time.**');
  S(1053, 'Return the lexicographically largest permutation smaller than the input that can be made with one swap.',
    '- `[3,2,1]` → `[3,1,2]`',
    'From the right, find the first `i` with `a[i] > a[i+1]`; swap `a[i]` with the largest value to its right that is smaller (leftmost among equals). **O(n) time.**');
  S(1221, 'Split a string of `L` and `R` into the maximum number of balanced substrings (equal counts).',
    '- `RLRRLLRLRL` → `4`',
    'Running balance; count each time it returns to zero. **O(n) time.**');
  S(1481, 'Remove exactly `k` elements to minimize the number of distinct integers left.',
    '- `[5,5,4]`, `k=1` → `1`',
    'Count values, sort counts ascending and remove whole groups while `k` allows. **O(n log n) time.**');
  S(1520, 'Choose the maximum number of non-overlapping substrings such that each contains all occurrences of every letter in it; among those, minimal total length.',
    '- `adefaddaccc` → `["e","f","ccc"]`',
    'For each letter compute its extended interval (expanding to cover included letters), keep valid ones, sort by end, and greedily pick non-overlapping. **O(26n) time.**');
  S(1833, 'Buy the most ice cream bars with `coins`.',
    '- costs `[1,3,2,4,1]`, `coins=7` → `4`',
    'Sort and take the cheapest first. **O(n log n) time.**');
  S(1921, 'Monsters approach at given speeds; you eliminate one per minute. How many can you kill before one arrives?',
    '- dist `[1,3,4]`, speed `[1,1,1]` → `3`',
    'Compute arrival times `⌈d/s⌉`, sort, and count while `time[i] > i`. **O(n log n) time.**');

  /* intervals */
  S(228, 'Summarize a sorted unique integer array as ranges like `0->2`.',
    '- `[0,1,2,4,5,7]` → `["0->2","4->5","7"]`',
    'Scan runs of consecutive values and format each. **O(n) time.**');
  S(352, 'Design a structure that takes a stream of integers and returns the current disjoint intervals.',
    '- add 1, 3, 7, 2, 6 → `[[1,3],[6,7]]`',
    'Keep a sorted map of intervals; on insert merge with the neighbours that touch. **O(log n) per add.**');
  S(495, 'Poison lasts `duration` seconds and resets on each attack. Total time the enemy is poisoned?',
    '- `[1,4]`, `duration=2` → `4`',
    'Sum `min(duration, next - cur)` for each attack, and add `duration` for the last. **O(n) time.**');
  S(616, 'Wrap in `<b>` tags every substring that matches any word in a list, merging overlaps and adjacent ranges.',
    '- `abcxyz123`, `["abc","123"]` → `<b>abc</b>xyz<b>123</b>`',
    'Mark covered indexes for each match, then output runs of marked characters wrapped in tags. **O(n · words) time.**');
  S(715, 'Design a range module that tracks half-open intervals: `addRange`, `queryRange`, `removeRange`.',
    '- add [10,20), remove [14,16), query [10,14) → `true`',
    'Keep a sorted list of disjoint intervals and binary search/merge or split on updates. **O(n) per update worst.**');
  S(729, 'Design a calendar that adds an event `[start, end)` only if it causes no double booking.',
    '- book (10,20) → `true`; (15,25) → `false`; (20,30) → `true`',
    'Keep a sorted list; two intervals overlap iff `start < e2 && s2 < end`. **O(n) per booking, O(log n) with a tree.**');
  S(731, 'Design a calendar that allows double bookings but rejects any triple booking.',
    '- book (10,20) → `true`, (50,60), (10,40), then (5,15) → `false`',
    'Keep a list of booked intervals and a list of double-booked overlaps; reject if the new event overlaps an existing double booking. **O(n) per call.**');
  S(732, 'Design a calendar that returns the largest number of simultaneous bookings after each new booking.',
    '- book (10,20) → `1`, (50,60) → `1`, (10,40) → `2`',
    'Sorted map of +1/-1 deltas and a sweep for the max prefix sum, or a dynamic segment tree. **O(n) per call, O(log n) with a tree.**');
  S(757, 'Choose the smallest set of integers such that each interval contains at least two of them.',
    '- `[[1,3],[3,7],[5,7],[7,8]]` → `5`',
    'Sort by end ascending (start descending on ties); keep the last two chosen points and add the end points as needed. **O(n log n) time.**');
  S(759, 'Given each employee’s sorted working intervals, return the common free time across all employees.',
    '- `[[[1,2],[5,6]],[[1,3]],[[4,10]]]` → `[[3,4]]`',
    'Flatten and sort all intervals by start, merge, and report gaps between merged intervals. **O(n log n) time.**');
  S(1024, 'Use the fewest clips to cover `[0, time]`.',
    '- clips `[[0,2],[4,6],[8,10],[1,9],[1,5],[5,9]]`, `time=10` → `3`',
    'Greedy: track the current end and furthest reach; sort by start and extend with the best reach. **O(n log n) time.**');
  S(1450, 'Count students whose homework interval `[start, end]` contains a query time.',
    '- start `[1,2,3]`, end `[3,2,7]`, query `4` → `1`',
    'Count `start[i] ≤ q ≤ end[i]`. **O(n) time.**');
  S(1451, 'Rearrange the words of a sentence by length (stable), capitalizing only the first letter.',
    '- `Leetcode is cool` → `Is cool leetcode`',
    'Lowercase all, stable sort by length, then capitalize the first word. **O(n log n) time.**');
  S(1589, 'Reorder `nums` to maximize the sum of query range sums.',
    '- `[1,2,3,4,5]`, requests `[[1,3],[0,1]]` → `19`',
    'Compute how many times each index is queried with a difference array, then pair the largest counts with the largest values after sorting both. **O(n log n) time.**');
  S(2054, 'Choose at most two non-overlapping events to maximize the total value.',
    '- `[[1,3,2],[4,5,2],[2,4,3]]` → `4`',
    'Sort by start; keep a running best value of events that ended before the current start (min-heap by end) and combine. **O(n log n) time.**');
  S(2406, 'Divide intervals into the minimum number of groups so no two in a group intersect.',
    '- `[[5,10],[6,8],[1,5],[2,3],[1,10]]` → `3`',
    'Sweep with +1/-1 events (starts before ends at equal time) to find maximum overlap, or use a min-heap of end times. **O(n log n) time.**');
  S(2580, 'Count the ways to split ranges into two groups such that overlapping ranges are in the same group (mod 1e9+7).',
    '- `[[6,10],[5,15]]` → `2`',
    'Merge overlapping ranges to get `k` components; the answer is `2^k`. **O(n log n) time.**');
  S(2963, 'Count the partitions of an array into contiguous subarrays with no value appearing in two different subarrays.',
    '- `[1,2,3,4]` → `8`',
    'Find each value’s last index; merge segments that must stay together with a sweep. With `k` segments the answer is `2^(k-1)`. **O(n) time.**');
  S(3169, 'An employee works `days` days. Meetings cover given day ranges. Count the days with no meetings.',
    '- `days=10`, `[[5,7],[1,3],[9,10]]` → `2`',
    'Sort and merge meetings, sum covered days, subtract from `days`. **O(n log n) time.**');
  S(3394, 'Can an `n×n` grid be cut with two parallel horizontal or vertical cuts into three sections, each containing at least one rectangle, with no rectangle crossed?',
    '- `n=5`, rectangles sample → `true`',
    'Project rectangles on each axis, merge intervals, and check whether at least three merged groups remain. **O(r log r) time.**');

  /* dp-1d */
  S(368, 'Find the largest subset where every pair is divisible one way or the other.',
    '- `[1,2,3]` → `[1,2]`',
    'Sort; `dp[i]` is the longest chain ending at `i` where `a[i] % a[j] == 0`; rebuild with parent links. **O(n²) time.**');
  S(413, 'Count the arithmetic subarrays (length ≥ 3, constant difference).',
    '- `[1,2,3,4]` → `3`',
    'Running length of arithmetic run; add `run - 2` for each extension. **O(n) time.**');
  S(486, 'Two players pick from either end of an array, each maximizing their own total. Does player 1 win (or tie)?',
    '- `[1,5,2]` → `false`',
    'Interval DP with `dp[i][j] = max(a[i] - dp[i+1][j], a[j] - dp[i][j-1])`; player 1 wins if `dp[0][n-1] ≥ 0`. **O(n²) time.**');
  S(650, 'You start with one `A`. Each step: copy all, or paste. Minimum steps to get exactly `n` As?',
    '- `3` → `3`',
    'The answer is the sum of prime factors of `n`. Or DP `dp[i] = min(dp[j] + i/j)` over divisors. **O(√n) time.**');
  S(651, 'With four key options (A, Ctrl-A, Ctrl-C, Ctrl-V), what is the max number of As on screen after `n` presses?',
    '- `7` → `9`',
    '`dp[i] = max(dp[i-1] + 1, dp[j-2] · (i - j + 1))` over `j`. **O(n²) time.**');
  S(740, 'Taking a value deletes values ±1. Maximize the points earned (sum of values taken).',
    '- `[3,4,2]` → `6`',
    'Sum points per value and run House Robber over the value range. **O(n + max) time.**');
  S(790, 'Count the ways to tile a 2×n board with 2×1 dominoes and L-shaped trominoes, mod 1e9+7.',
    '- `3` → `5`',
    '`dp[n] = 2·dp[n-1] + dp[n-3]`. **O(n) time.**');
  S(877, 'Alice and Bob alternately take a pile from either end of a row with an even number of piles. Does Alice win?',
    '- `[5,3,4,5]` → `true`',
    'Alice always wins — she can pick all even or all odd positions, whichever sum is larger. Return `true`. (The DP in 486 also proves it.) **O(1) time.**');
  S(879, 'Choose crimes to commit with at most `n` members to earn at least `minProfit`. Count schemes (mod 1e9+7).',
    '- `n=5`, `minProfit=3`, group `[2,2]`, profit `[2,3]` → `2`',
    'Knapsack with `dp[members][profit]`, capping profit at `minProfit`. **O(k · n · minProfit) time.**');
  S(926, 'A binary string is monotone increasing if all 0s precede all 1s. Minimum flips to make it so?',
    '- `00110` → `1`',
    'Track `ones` seen and `flips`: on `0`, `flips = min(flips + 1, ones)`; on `1`, `ones++`. **O(n) time.**');
  S(931, 'Find the minimum sum of a falling path through a matrix, moving down to the same or an adjacent column.',
    '- `[[2,1,3],[6,5,4],[7,8,9]]` → `13`',
    'DP row by row: `dp[i][j] = a[i][j] + min(dp[i-1][j-1..j+1])`. **O(n²) time.**');
  S(935, 'A chess knight is on a phone keypad. Count the distinct numbers of length `n` it can dial, mod 1e9+7.',
    '- `2` → `20`',
    'DP over the 10 keys with the knight’s move table. **O(n) time.**');
  S(983, 'Train passes cost 1-day, 7-day or 30-day prices. Minimum cost to cover all travel days.',
    '- days `[1,4,6,7,8,20]`, costs `[2,7,15]` → `11`',
    '`dp[i] = min(dp[i-1] + c1, dp[i-7] + c7, dp[i-30] + c30)` over calendar days (skipping non-travel days). **O(365) time.**');
  S(1025, 'Alice and Bob alternately subtract a proper divisor from `n`. The player who cannot move loses. Does Alice win?',
    '- `2` → `true`\n- `3` → `false`',
    'Alice wins exactly when `n` is even. **O(1) time.**');
  S(1027, 'Find the length of the longest arithmetic subsequence of an array.',
    '- `[9,4,7,2,10]` → `3`',
    '`dp[i][diff]` is the length ending at `i` with difference; extend from `j<i`. **O(n²) time.**');
  S(1218, 'Find the longest subsequence that is arithmetic with a given difference.',
    '- `[1,5,7,8,5,3,4,2,1]`, `-2` → `4`',
    'Hash map `dp[x] = dp[x - diff] + 1`. **O(n) time.**');
  S(1220, 'Count strings of length `n` over `a e i o u` following vowel-succession rules, mod 1e9+7.',
    '- `2` → `10`',
    'DP with five counters updated by the allowed predecessors. **O(n) time.**');
  S(1277, 'Count the square submatrices that are all 1s.',
    '- `[[0,1,1,1],[1,1,1,1],[0,1,1,1]]` → `15`',
    '`dp[i][j] = 1 + min(up, left, diag)` when the cell is 1; sum all values. **O(mn) time.**');
  S(1312, 'Minimum insertions to turn a string into a palindrome.',
    '- `mbadm` → `2`',
    'Answer is `n - LPS(s)` (longest palindromic subsequence), or `n - LCS(s, reverse(s))`. **O(n²) time.**');
  S(1335, 'Schedule jobs over `d` days; the difficulty of a day is the max of that day’s jobs. Minimize total difficulty.',
    '- `[6,5,4,3,2,1]`, `d=2` → `7`',
    '`dp[i][j]` for the first `j` jobs in `i` days, scanning back to track the running max. **O(d · n²) time.**');
  S(1416, 'Count the ways to split a digit string into numbers in `[1, k]` without leading zeros, mod 1e9+7.',
    '- `1000`, `k=10000` → `1`',
    '`dp[i]` is the number of ways for the suffix starting at `i`; try numbers up to the digit length of `k`. **O(n · log k) time.**');
  S(1668, 'Find the maximum number of times `word` repeats consecutively as a substring of `sequence`.',
    '- `ababc`, `ab` → `2`',
    'Try `word * k` as substring in increasing `k`, or DP at each start index. **O(n · m) time.**');
  S(1736, 'Replace the `?`s in a time string `hh:mm` to produce the latest valid time.',
    '- `2?:?0` → `23:50`',
    'Decide each `?` with rules: hour tens `2` if units ≤ 3 else `1`; hour units `3` if tens is `2` else `9`; minutes `5` and `9`. **O(1) time.**');
  S(1824, 'A frog hops along three lanes with obstacles. Minimum sideways jumps to reach the end?',
    '- `[0,1,2,3,0]` → `2`',
    '`dp[lane]` per point: unreachable if blocked; otherwise relax with `min(dp[other]) + 1` for lanes not blocked. **O(n) time.**');
  S(1884, 'With two eggs and `n` floors, find the minimum worst-case drops to find the critical floor.',
    '- `2` → `2`\n- `100` → `14`',
    'Smallest `k` with `k(k+1)/2 ≥ n`. **O(√n) time.**');
})();
