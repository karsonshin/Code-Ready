/* Code Ready: problem statements, extra set 2 (monotonic, queues, binary search, linked lists, recursion, sorting, hashing).
   Original wording, not LeetCode's text. S(lc, question, examples, approach), all markdown. */
(function () {
  var OR = (window.OR = window.OR || {}), T = (OR.statements = OR.statements || {});
  function S(lc, q, ex, a) { T[lc] = { q: q, ex: ex, a: a }; }

  /* stacks / monotonic */
  S(2211, 'Cars on a line move left (`L`), right (`R`) or stay (`S`). Cars that meet collide and stop. Count the total collisions.',
    '- `RLRSLL` → `5`',
    'Cars moving left on the far left, and right on the far right, never collide. Strip those; every remaining `L` or `R` collides exactly once. **O(n) time.**');
  S(962, 'Find the widest ramp: the largest `j - i` with `i < j` and `a[i] <= a[j]`.',
    '- `[6,0,8,2,1,5]` → `4`',
    'Build a decreasing stack of candidate left indexes, then scan `j` from the right and pop while `a[stack top] <= a[j]`. **O(n) time.**');
  S(1019, 'For each node in a linked list, give the value of the next node with a strictly larger value (or 0).',
    '- `2→1→5` → `[5,5,0]`',
    'Copy values into an array and run a monotonic stack of indexes of values awaiting a greater one. **O(n) time.**');
  S(1124, 'A day is tiring if hours worked exceed 8. Find the longest interval with more tiring days than non-tiring ones.',
    '- `[9,9,6,0,6,6,9]` → `3`',
    'Map to +1 / -1, take prefix sums, and find the farthest pair with `prefix[j] > prefix[i]`. Use first-seen indexes of each sum (a prefix hit at `sum-1`). **O(n) time.**');
  S(1944, 'People in a queue face right. For each person, count the people to their right they can see (not blocked by someone taller between).',
    '- `[10,6,8,5,11,9]` → `[3,1,2,1,1,0]`',
    'Scan from the right with a decreasing stack. Each pop is a person seen; add one more if the stack is non-empty afterwards. **O(n) time.**');
  S(2289, 'Each step removes every element smaller than the one before it. How many steps until the array is non-decreasing?',
    '- `[5,3,4,4,7,3,6,11,8,5,11]` → `3`',
    'Monotonic stack of `(value, steps to die)`. For each element, steps is the max steps of the smaller elements it absorbs, plus one. **O(n) time.**');
  S(2334, 'Find a subarray of length `k` in which every element is greater than `threshold / k`, and return `k`, or -1.',
    '- `[1,3,4,3,1]`, `threshold=6` → `3`',
    'For each element as the minimum, find the span where it is the smallest using a monotonic stack; check `min > threshold / span`. **O(n) time.**');
  S(2398, 'Choose a run of consecutive robots. Cost is `max(charge) + k * sum(running)`. Longest run with cost at most `budget`?',
    '- charge `[3,6,1,3,4]`, running `[2,1,3,4,5]`, budget `25` → `3`',
    'Sliding window with a monotonic deque for the window max and a running sum; shrink while cost exceeds the budget. **O(n) time.**');
  S(2454, 'For each index, find the second greater element to its right (the second larger value after it), or -1.',
    '- `[2,4,0,9,6]` → `[9,6,6,-1,-1]`',
    'Use two stacks: the first holds elements waiting for a first greater; when popped they move to the second stack waiting for the second. **O(n) time.**');
  S(321, 'From two digit arrays, build the largest number of length `k` while keeping each array’s relative order.',
    '- `[3,4,6,5]`, `[9,1,2,5,8,3]`, `k=5` → `[9,8,6,5,3]`',
    'For each split `i + j = k`: take the best length-`i` subsequence of one array and length-`j` of the other (monotonic stack), then merge them lexicographically. Keep the max. **O(k·(m+n)) time.**');
  S(1673, 'Return the lexicographically smallest subsequence of length `k` (“most competitive”).',
    '- `[3,5,2,6]`, `k=2` → `[2,6]`',
    'Monotonic stack: pop larger tops while enough elements remain to still reach length `k`. **O(n) time.**');
  S(2865, 'Heights `maxHeights[i]` are caps; build a mountain-shaped array under the caps with the largest sum.',
    '- `[5,3,4,1,1]` → `13`',
    'For each peak `i`, extend left and right keeping heights non-increasing and capped. A monotonic stack with prefix sums gives O(n); brute force per peak is O(n²) and fine for small n. **O(n) time.**');

  /* queues */
  S(346, 'Design a moving average over the last `size` values of a stream.',
    '- size 3: add 1 → `1`, 10 → `5.5`, 3 → `4.67`, 5 → `6`',
    'Queue of the last `size` values plus a running sum; pop the oldest when over size. **O(1) per call.**');
  S(359, 'Design a logger that prints a message only if it has not printed in the last 10 seconds.',
    '- `("foo",1)` → `true`; `("foo",2)` → `false`; `("foo",11)` → `true`',
    'Map each message to its last printed time and compare. **O(1) per call.**');
  S(362, 'Design a hit counter that returns hits in the past 300 seconds.',
    '- hit 1, hit 2, hit 3, getHits(4) → `3`; getHits(301) → `2`',
    'Queue of timestamps (or 300 circular buckets); drop those older than 300 seconds. **O(1) amortized.**');
  S(2073, 'People queue to buy tickets, one ticket per second, then go to the back if they need more. How long until person `k` finishes?',
    '- `[2,3,2]`, `k=2` → `6`',
    'No simulation needed: each person contributes `min(tickets[i], tickets[k])`, except those after `k` contribute `min(tickets[i], tickets[k]-1)`. **O(n) time.**');
  S(1670, 'Design a queue with `pushFront`, `pushMiddle`, `pushBack`, `popFront`, `popMiddle`, `popBack`.',
    '- pushFront 1, pushBack 2, pushMiddle 3 → queue `[1,3,2]`',
    'Two deques (front half and back half), kept balanced so the middle sits at the boundary. **O(1) per operation.**');
  S(1823, 'Friends sit in a circle; every `k`-th is removed until one remains. Who wins?',
    '- `n=5`, `k=2` → `3`',
    'Josephus recurrence: `f(1) = 0`, `f(i) = (f(i-1) + k) mod i`; answer `f(n) + 1`. Queue simulation is O(n·k). **O(n) time.**');
  S(1696, 'Start at index 0, jump up to `k` steps right, and collect values. Maximize the score on reaching the last index.',
    '- `[1,-1,-2,4,-7,3]`, `k=2` → `7`',
    '`dp[i] = a[i] + max(dp[i-k..i-1])`, with a monotonic deque for the sliding maximum. **O(n) time.**');
  S(1425, 'Pick a non-empty subsequence where consecutive picked indexes are at most `k` apart. Maximize the sum.',
    '- `[10,2,-10,5,20]`, `k=2` → `37`',
    '`dp[i] = a[i] + max(0, max(dp[i-k..i-1]))` with a monotonic deque for the window max. **O(n) time.**');
  S(1499, 'For points sorted by x, maximize `yi + yj + |xi - xj|` over pairs with `|xi - xj| ≤ k`.',
    '- `[[1,3],[2,0],[5,10],[6,-10]]`, `k=1` → `4`',
    'For a right point `j`, maximize `yi - xi` among left points in range: deque of `(yi - xi)` kept decreasing, then answer is `yj + xj + best`. **O(n) time.**');
  S(1856, 'The min-product of a subarray is `min × sum`. Find the maximum over all subarrays (mod 1e9+7).',
    '- `[1,2,3,2]` → `14`',
    'For each element as the minimum, find its span with a monotonic stack and use prefix sums for the sum. **O(n) time.**');

  /* binary-search */
  S(222, 'Count the nodes of a complete binary tree in better than O(n).',
    '- `[1,2,3,4,5,6]` → `6`',
    'Compare left-most and right-most depths; if equal the subtree is perfect (`2^h - 1`), else recurse on both children. **O(log² n) time.**');
  S(240, 'Search a matrix whose rows and columns are each sorted ascending.',
    '- target `5` in a 5x5 sample → `true`',
    'Start at the top-right: move left if the value is larger than the target, down if smaller. **O(m + n) time.**');
  S(278, 'Versions `1..n` start bad from some point on. With `isBadVersion(v)`, find the first bad one with the fewest calls.',
    '- `n=5`, first bad is `4` → `4`',
    'Binary search for the first `true`. **O(log n) calls.**');
  S(367, 'Is a positive integer a perfect square, without using a square-root function?',
    '- `16` → `true`\n- `14` → `false`',
    'Binary search `x` in `[1, n]` for `x*x == n`. **O(log n) time.**');
  S(374, 'Guess a number in `[1, n]` using an API that says whether your guess is high, low or correct.',
    '- `n=10`, pick `6` → `6`',
    'Binary search driven by the API result. **O(log n) time.**');
  S(378, 'Find the `k`-th smallest value in an `n×n` matrix whose rows and columns are sorted.',
    '- `[[1,5,9],[10,11,13],[12,13,15]]`, `k=8` → `13`',
    'Binary search on the value; count cells ≤ mid by walking from the bottom-left. **O(n log(max - min)) time.**');
  S(441, 'Coins form a staircase where row `i` needs `i` coins. How many complete rows can `n` coins make?',
    '- `5` → `2`\n- `8` → `3`',
    'Find the largest `k` with `k(k+1)/2 ≤ n`, by binary search or the quadratic formula. **O(log n) time.**');
  S(658, 'In a sorted array, return the `k` values closest to `x`, in ascending order (ties favour the smaller value).',
    '- `[1,2,3,4,5]`, `k=4`, `x=3` → `[1,2,3,4]`',
    'Binary search the left edge `l` of the window: compare `x - a[mid]` with `a[mid+k] - x`. Return `a[l..l+k-1]`. **O(log(n-k) + k) time.**');
  S(668, 'In an `m×n` multiplication table, find the `k`-th smallest value.',
    '- `m=3`, `n=3`, `k=5` → `3`',
    'Binary search on the value; count entries ≤ v as `Σ min(⌊v/i⌋, n)` over rows. **O(m log(mn)) time.**');
  S(702, 'Search a sorted array of unknown length, where out-of-range reads return a huge sentinel.',
    '- `[-1,0,3,5,9,12]`, target `9` → index `4`',
    'Double the upper bound until `a[hi] ≥ target`, then binary search inside. **O(log n) time.**');
  S(719, 'Find the `k`-th smallest absolute difference among all pairs in an array.',
    '- `[1,3,1]`, `k=1` → `0`',
    'Sort, binary search on the difference `d`, and count pairs with difference ≤ d using two pointers. **O(n log n + n log(range)) time.**');
  S(852, 'Find the peak index of a mountain array (strictly up then strictly down).',
    '- `[0,2,1,0]` → `1`',
    'Binary search: if `a[mid] < a[mid+1]` go right, else left. **O(log n) time.**');
  S(1060, 'In a sorted array of unique integers, find the `k`-th missing number counted from the first element.',
    '- `[4,7,9,10]`, `k=1` → `5`',
    'Missing count before index `i` is `a[i] - a[0] - i`. Binary search the first index where it is ≥ `k`, then compute the answer. **O(log n) time.**');
  S(1095, 'Find the smallest index of a target in a mountain array that you can read only through `get(i)` and `length()`.',
    '- `[1,2,3,4,5,3,1]`, target `3` → `2`',
    'Binary search the peak, then search the ascending half, and if not found the descending half. **O(log n) calls.**');
  S(1150, 'Is `target` a majority element (appears more than `n/2` times) in a sorted array?',
    '- `[2,4,5,5,5,5,5,6,6]`, `5` → `true`',
    'Find the first index of `target` by binary search, then check `a[i + n/2] == target`. **O(log n) time.**');
  S(1283, 'Find the smallest divisor such that the sum of `ceil(a[i] / d)` is at most a threshold.',
    '- `[1,2,5,9]`, `threshold=6` → `5`',
    'Binary search `d` in `[1, max]`; the sum falls as `d` grows. **O(n log max) time.**');
  S(1292, 'Find the largest side of a square submatrix whose sum is at most a threshold.',
    '- 3x3 sample, `threshold=4` → `2`',
    '2D prefix sums; binary search the side length (or grow it as you scan) and check windows in O(1). **O(mn log min(m,n)) time.**');
  S(1385, 'Count elements of `arr1` that have no element of `arr2` within distance `d`.',
    '- `[4,5,8]`, `[10,9,1,8]`, `d=2` → `2`',
    'Sort `arr2`; for each `x` binary search the nearest value. **O((n + m) log m) time.**');
  S(1539, 'Find the `k`-th positive integer missing from a sorted array of positive integers.',
    '- `[2,3,4,7,11]`, `k=5` → `9`',
    'Missing before index `i` is `a[i] - (i + 1)`. Binary search the first index with at least `k` missing; the answer is `k + idx`. **O(log n) time.**');
  S(1552, 'Place `m` balls in baskets at given positions to maximize the minimum distance between any two balls.',
    '- `[1,2,3,4,7]`, `m=3` → `3`',
    'Sort, binary search the distance `d`, and greedily place balls checking feasibility. **O(n log range) time.**');
  S(1608, 'Find an `x` such that exactly `x` elements of the array are ≥ `x`, or -1.',
    '- `[3,5]` → `2`',
    'Sort descending; for `i`, if `a[i] ≥ i+1` and (`i+1 == n` or `a[i+1] < i+1`) the answer is `i+1`. **O(n log n) time.**');
  S(1760, 'Split bags of balls with at most `maxOperations` splits to minimize the largest bag.',
    '- `[9]`, `maxOperations=2` → `3`',
    'Binary search the penalty `p`; a bag of size `x` needs `⌈x/p⌉ - 1` splits. **O(n log max) time.**');
  S(1818, 'You may replace one element of `nums1` with another from `nums1` to minimize the sum of `|a[i]-b[i]|`. Return the min (mod 1e9+7).',
    '- `[1,7,5]`, `[2,3,5]` → `3`',
    'Sort a copy of `nums1`; for each `i`, binary search the closest value to `b[i]` and track the best reduction. **O(n log n) time.**');
  S(1891, 'Cut ribbons into pieces of equal integer length to get at least `k` pieces. Maximize the length.',
    '- `[9,7,5]`, `k=3` → `5`',
    'Binary search the length; count pieces as `Σ ⌊r / len⌋`. **O(n log max) time.**');
  S(1901, 'Find any peak in a matrix (strictly greater than its four neighbours) in O(m log n) or better.',
    '- `[[1,4],[3,2]]` → `[0,1]`',
    'Binary search on columns: find the max of the middle column; move toward the larger horizontal neighbour. **O(m log n) time.**');

  /* linked-lists */
  S(82, 'Delete every node that has a duplicate value from a sorted linked list, leaving only distinct values.',
    '- `1→2→3→3→4→4→5` → `1→2→5`',
    'Use a dummy head. Skip runs of equal values and link `prev.next` past the whole run. **O(n) time.**');
  S(86, 'Partition a list so nodes less than `x` come before the rest, preserving relative order.',
    '- `1→4→3→2→5→2`, `x=3` → `1→2→2→4→3→5`',
    'Build two lists (less, greater-or-equal) with dummy heads, then join them. **O(n) time, O(1) space.**');
  S(109, 'Convert a sorted linked list into a height-balanced BST.',
    '- `-10→-3→0→5→9` → tree rooted at `0`',
    'Find the middle with slow/fast pointers, make it the root, recurse on each half. Or do an in-order build while advancing the list. **O(n log n), or O(n) in-order.**');
  S(160, 'Find the node where two singly linked lists meet, or null.',
    '- A `4→1→8→4→5`, B `5→6→1→8→4→5` → node `8`',
    'Two pointers, each switching to the other list’s head at the end; they meet at the intersection after at most `a + b` steps. **O(a + b) time, O(1) space.**');
  S(237, 'Delete a node from a singly linked list when you are given only that node (not the head). It is not the tail.',
    '- `4→5→1→9`, node `5` → `4→1→9`',
    'Copy the next node’s value into this node, then skip the next node: `node.val = node.next.val; node.next = node.next.next`. **O(1) time.**');
  S(369, 'A non-negative number is stored as a linked list of digits, most significant first. Add one.',
    '- `1→2→3` → `1→2→4`',
    'Find the last node that is not 9, increment it, and set following nodes to 0 (a dummy head handles `999`). **O(n) time.**');
  S(430, 'Flatten a doubly linked list whose nodes may have child lists, inserting each child list after its parent.',
    '- `1-2-3` with child under `2` → `1-2-child…-3`',
    'Iterate; when a node has a child, splice the child list between node and next, using a stack or finding the child tail. **O(n) time.**');
  S(445, 'Add two numbers stored as linked lists with the most significant digit first.',
    '- `7→2→4→3` + `5→6→4` → `7→8→0→7`',
    'Push digits of each list on stacks (or reverse the lists), then add from the end with a carry, building the result at the head. **O(n + m) time.**');
  S(444, 'Check whether `nums` (a permutation of `1..n`) is the only shortest sequence that has every sequence in `sequences` as a subsequence.',
    '- `[1,2,3]`, `[[1,2],[1,3]]` → `false`',
    'Build a graph from adjacent pairs and run Kahn’s algorithm. The order is unique if the queue never has more than one node, and it matches `nums`. **O(V + E) time.**');
  S(708, 'Insert a value into a sorted circular linked list, given any node in the list.',
    '- `3→4→1` (circular), insert `2` → `3→4→1→2`',
    'Walk once around: insert between `a` and `b` if `a ≤ v ≤ b`, or at the wrap point if `v` is beyond max or below min. Handle all-equal and empty lists. **O(n) time.**');
  S(725, 'Split a linked list into `k` consecutive parts whose sizes differ by at most one, earlier parts bigger.',
    '- `1→2→3`, `k=5` → `[1],[2],[3],[],[]`',
    'Compute the length; each part has `n / k` nodes, plus one for the first `n mod k` parts. Cut with pointers. **O(n + k) time.**');
  S(817, 'Given a list of unique values and a subset `nums`, count the connected components of the subset (consecutive nodes in the list).',
    '- `0→1→2→3`, `[0,1,3]` → `2`',
    'Put `nums` in a set and count the run starts: a node in the set whose next is not in the set ends a component. **O(n) time.**');
  S(1290, 'Convert a linked list of binary digits (head is most significant) to its integer value.',
    '- `1→0→1` → `5`',
    'Accumulate `val = val*2 + node.val`. **O(n) time.**');
  S(1474, 'Keep `m` nodes, then delete the next `n` nodes, repeat until the end.',
    '- `1→2→…→13`, `m=2`, `n=3` → `1→2→6→7→11→12`',
    'Walk with a pointer: advance `m-1` steps, then skip `n` nodes and relink. **O(n) time.**');
  S(1721, 'Swap the values of the `k`-th node from the start and the `k`-th from the end.',
    '- `1→2→3→4→5`, `k=2` → `1→4→3→2→5`',
    'Find the `k`-th node, then use a second pointer starting from the head and moving as a lead pointer reaches the end. Swap the two values. **O(n) time.**');
  S(2095, 'Delete the middle node (index `⌊n/2⌋`) of a linked list.',
    '- `1→3→4→7→1→2→6` → `1→3→4→1→2→6`',
    'Slow/fast pointers with the slow pointer one step behind the middle; relink past it. **O(n) time.**');
  S(2130, 'In an even-length list, node `i` and `n-1-i` are twins. Find the maximum twin sum.',
    '- `5→4→2→1` → `6`',
    'Find the middle, reverse the second half, then walk both halves adding values. **O(n) time, O(1) space.**');
  S(2181, 'Zeros divide a list into segments. Replace each segment with one node holding its sum, removing the zeros.',
    '- `0→3→1→0→4→5→2→0` → `4→11`',
    'Walk, accumulating a sum; at each zero emit a node with the sum and reset. **O(n) time.**');
  S(2326, 'Fill an `m×n` matrix in spiral order with list values, using -1 for unfilled cells.',
    '- `m=3`, `n=5`, list of 7 values',
    'Walk the spiral with direction vectors and turn at borders or filled cells. **O(mn) time.**');
  S(2487, 'Remove every node that has a node with a greater value somewhere to its right.',
    '- `5→2→13→3→8` → `13→8`',
    'Reverse the list, keep nodes that are ≥ the running max, then reverse back (or use a monotonic stack). **O(n) time.**');
  S(2807, 'Insert a node containing the GCD of the two neighbours between every pair of adjacent nodes.',
    '- `18→6→10→3` → `18→6→6→2→10→1→3`',
    'Walk pairs, compute `gcd(a, b)` with Euclid, and splice in a new node. **O(n log max) time.**');
  S(1171, 'Repeatedly delete consecutive nodes that sum to zero until none remain.',
    '- `1→2→-3→3→1` → `3→1`',
    'Prefix sums with a map from sum to node. When a sum repeats, everything in between sums to zero, so link past it. Two passes. **O(n) time.**');

  /* recursion */
  S(77, 'Return all combinations of `k` numbers chosen from `1..n`.',
    '- `n=4`, `k=2` → `[[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]`',
    'Backtrack with a start index; append, recurse with `i+1`, remove. Prune when not enough numbers remain. **O(C(n,k)·k) time.**');
  S(95, 'Generate all structurally unique BSTs that store `1..n`.',
    '- `3` → five trees',
    'For each root `r` in `[lo, hi]`, build every left tree from `[lo, r-1]` and right tree from `[r+1, hi]` and combine them. **Catalan-many outputs.**');
  S(96, 'Count the structurally unique BSTs that store `1..n`.',
    '- `3` → `5`',
    'DP: `G(n) = Σ G(i-1)·G(n-i)`. This is the Catalan number. **O(n²) time.**');
  S(247, 'Return all strobogrammatic numbers of length `n` (they look the same rotated 180°).',
    '- `2` → `["11","69","88","96"]`',
    'Build from the inside out by wrapping the length `n-2` results with `11`, `69`, `88`, `96` and `00` (not at the outermost layer). **O(5^(n/2)) time.**');
  S(255, 'Is an array a valid preorder traversal of a binary search tree?',
    '- `[5,2,1,3,6]` → `true`\n- `[5,2,6,1,3]` → `false`',
    'Keep a stack and a lower bound. A value below the bound is invalid; pop smaller ancestors on the way to raise the bound. **O(n) time.**');
  S(258, 'Repeatedly add the digits of a number until one digit remains.',
    '- `38` → `2`',
    'Digital root formula: `0` for 0, else `1 + (n-1) mod 9`. **O(1) time.**');
  S(326, 'Is `n` a power of three?',
    '- `27` → `true`\n- `45` → `false`',
    'Divide by 3 while divisible, or check `1162261467 % n == 0` for 32-bit ints (largest power of 3). **O(log n) time or O(1).**');
  S(342, 'Is `n` a power of four?',
    '- `16` → `true`\n- `8` → `false`',
    'It is a power of two (`n & (n-1) == 0`) and the single bit is in an even position (`n & 0x55555555`). **O(1) time.**');
  S(2221, 'Replace an array by sums of adjacent pairs (mod 10) repeatedly until one value remains. Return it.',
    '- `[1,2,3,4,5]` → `8`',
    'Simulate in place, shrinking by one per round. A binomial-coefficient shortcut gives O(n) but needs care with modular arithmetic. **O(n²) time.**');
  S(2550, 'Monkeys on a polygon with `n` vertices each move clockwise or counter-clockwise. Count the ways at least one collision happens, mod 1e9+7.',
    '- `3` → `6`',
    'Total ways `2^n`; the non-colliding ways are all clockwise or all counter-clockwise (2). Answer `2^n - 2`. **O(log n) time.**');
  S(2305, 'Distribute cookie bags among `k` children so the largest total any child gets is minimized.',
    '- `[8,15,10,20,8]`, `k=2` → `31`',
    'Backtrack assigning each bag to a child, pruning when a child’s total reaches the best so far and skipping equal-empty children. **O(k^n) worst, much less with pruning.**');

  /* sorting */
  S(147, 'Sort a linked list using insertion sort.',
    '- `4→2→1→3` → `1→2→3→4`',
    'Detach nodes one at a time and insert each into the sorted part using a dummy head. **O(n²) time, O(1) space.**');
  S(264, 'Return the `n`-th ugly number (prime factors only 2, 3, 5).',
    '- `10` → `12`',
    'DP with three pointers `i2, i3, i5`; next = min of the three candidates, advance every pointer that matched. **O(n) time.**');
  S(324, 'Reorder an array so that `a[0] < a[1] > a[2] < a[3] ...`.',
    '- `[1,5,1,1,6,4]` → `[1,6,1,5,1,4]`',
    'Sort, split into a smaller half and a larger half, and interleave them taking both halves from the end to avoid equal neighbours. **O(n log n) time.**');
  S(506, 'Rank athletes by score; the top three get medals, others get their numeric place.',
    '- `[5,4,3,2,1]` → `["Gold Medal","Silver Medal","Bronze Medal","4","5"]`',
    'Sort indexes by score descending and assign labels. **O(n log n) time.**');
  S(539, 'Find the minimum minutes between any two times in a list of `HH:MM` strings.',
    '- `["23:59","00:00"]` → `1`',
    'Convert to minutes, sort, compare adjacent gaps and the wrap-around gap (`first + 1440 - last`). **O(n log n) time.**');
  S(792, 'Count how many words in a list are subsequences of a string `s`.',
    '- `abcde`, `["a","bb","acd","ace"]` → `3`',
    'Bucket words by their next needed letter, then scan `s` and advance matching words. **O(|s| + total word length) time.**');
  S(891, 'The width of a subsequence is `max - min`. Sum widths of all subsequences, mod 1e9+7.',
    '- `[2,1,3]` → `6`',
    'Sort; element `i` is the max in `2^i` subsequences and the min in `2^(n-1-i)`. Sum `a[i]·(2^i - 2^(n-1-i))`. **O(n log n) time.**');
  S(937, 'Reorder log lines: letter-logs before digit-logs, letter-logs sorted by content then identifier, digit-logs keep their order.',
    '- `["dig1 8 1","let1 art can","dig2 3 6","let2 own kit dig","let3 art zero"]` → `["let1 art can","let3 art zero","let2 own kit dig","dig1 8 1","dig2 3 6"]`',
    'Partition into letter and digit logs, sort letter logs by `(content, id)`, concatenate. **O(n log n · L) time.**');
  S(939, 'Find the minimum area of an axis-aligned rectangle formed by given points, or 0.',
    '- `[[1,1],[1,3],[3,1],[3,3],[2,2]]` → `4`',
    'Store points in a set. For each pair of diagonal points, check the other two corners exist and track the area. **O(n²) time.**');
  S(1030, 'List all cells of an `R×C` grid sorted by Manhattan distance from a given cell.',
    '- `R=2`, `C=3`, centre `(1,2)` → `[[1,2],[0,2],[1,1],[0,1],[1,0],[0,0]]`',
    'Generate all cells and sort by distance, or bucket by distance. **O(RC log RC) time.**');
  S(1244, 'Design a leaderboard with `addScore`, `top(K)` (sum of top K scores) and `reset`.',
    '- add (1,73), add (2,56), add (3,39), top(2) → `129`',
    'A map of player → score; `top(K)` sorts values (or uses a min-heap of size K). **O(n log K) for `top`.**');
  S(1288, 'Remove every interval covered by another one. Return the number remaining.',
    '- `[[1,4],[3,6],[2,8]]` → `2`',
    'Sort by start ascending and end descending, then count intervals whose end exceeds the running max end. **O(n log n) time.**');
  S(1356, 'Sort integers by the count of 1 bits in binary, then by value.',
    '- `[0,1,2,3,4,5,6,7,8]` → `[0,1,2,4,8,3,5,6,7]`',
    'Sort with a comparator on `(popcount, value)`. **O(n log n) time.**');
  S(1366, 'Rank teams by votes: more first-place votes wins; ties broken by second place, and so on; final tie by alphabet.',
    '- `["ABC","ACB","ABC","ACB","ACB"]` → `ACB`',
    'Count votes per team per rank position, then sort with a comparator over the count vectors. **O(n·k + k² log k) time.**');
  S(1464, 'Pick two different indices to maximize `(a[i]-1)·(a[j]-1)`.',
    '- `[3,4,5,2]` → `12`',
    'Take the two largest values. One pass with two variables. **O(n) time.**');
  S(1509, 'You may change up to three elements to any value. Minimize the largest minus the smallest.',
    '- `[5,3,2,4]` → `0`',
    'If `n ≤ 4` the answer is 0. Otherwise sort and check the four options `a[n-4+i] - a[i]` for `i=0..3`. **O(n log n) time.**');
  S(1561, 'There are `3n` piles. Each round, you take the second-largest of a chosen triple. Maximize your coins.',
    '- `[2,4,1,2,7,8]` → `9`',
    'Sort, then take every second pile from the largest, skipping the top one each time, for `n` piles. **O(n log n) time.**');
  S(1637, 'Find the widest vertical strip between points that contains no points inside it.',
    '- `[[8,7],[9,9],[7,4],[9,7]]` → `1`',
    'Sort the x-coordinates; the answer is the largest adjacent difference. **O(n log n) time.**');
  S(1710, 'Boxes of `(count, units per box)` go on a truck holding `truckSize` boxes. Maximize total units.',
    '- `[[1,3],[2,2],[3,1]]`, `4` → `8`',
    'Sort by units per box descending and take greedily. **O(n log n) time.**');
  S(1859, 'A sentence was shuffled with each word having its 1-indexed position appended. Restore it.',
    '- `is2 sentence4 This1 a3` → `This is a sentence`',
    'Place each word at index `last digit - 1` and join. **O(n) time.**');
  S(1877, 'Pair up elements of an even array to minimize the largest pair sum.',
    '- `[3,5,2,3]` → `7`',
    'Sort and pair smallest with largest. **O(n log n) time.**');
  S(1913, 'Choose four distinct indices to maximize `(a·b) - (c·d)`.',
    '- `[5,6,2,7,4]` → `34`',
    'Take the two largest as `(a, b)` and two smallest as `(c, d)`. **O(n) time.**');
  S(2144, 'Buying two candies gets a third free (one no more costly than both). Minimize the cost to get all candies.',
    '- `[6,5,7,9,2,2]` → `23`',
    'Sort descending; pay for every pair, skip every third. **O(n log n) time.**');
  S(2279, 'Bags hold rocks with a capacity; you have extra rocks to add. Maximize the count of full bags.',
    '- cap `[2,3,4,5]`, rocks `[1,2,4,4]`, extra `2` → `3`',
    'Compute remaining space per bag, sort ascending and fill greedily. **O(n log n) time.**');
  S(2285, 'Assign values `1..n` to cities to maximize the sum over roads of (value of endpoint A + value of endpoint B).',
    '- `n=5`, roads `[[0,1],[1,2],[2,3],[0,2],[1,3],[2,4]]` → `43`',
    'Count each city’s degree, sort degrees, and give the largest value to the highest degree. **O(n log n) time.**');

  /* hashing-internals */
  S(432, 'Design a structure with `inc(key)`, `dec(key)`, `getMaxKey()` and `getMinKey()` all in O(1).',
    '- inc a, inc a, inc b → max `a`, min `b`',
    'A doubly linked list of count-buckets (each holding a set of keys) plus a map from key to bucket. Max is at the tail, min at the head. **O(1) per operation.**');
  S(447, 'Count ordered triples `(i, j, k)` where the distance from `i` to `j` equals the distance from `i` to `k`.',
    '- `[[0,0],[1,0],[2,0]]` → `2`',
    'For each point `i`, count squared distances to others in a map; each distance with `c` points contributes `c·(c-1)`. **O(n²) time.**');
  S(535, 'Design `encode(longUrl)` and `decode(shortUrl)` for a URL shortener.',
    '- `https://example.com/page` → `http://tiny/Ab3` → back',
    'Map a counter (or random code) to the long URL and the reverse. Decode looks up the code. **O(1) per call.**');
  S(554, 'A brick wall has rows of bricks. Draw a vertical line crossing the fewest bricks, not along the outer edges.',
    '- `[[1,2,2,1],[3,1,2],[1,3,2],[2,4],[3,1,2],[1,3,1,1]]` → `2`',
    'Count how many rows have a brick edge at each prefix position (excluding the last). Answer `rows - max count`. **O(total bricks) time.**');
  S(599, 'Find the common strings of two lists with the smallest index sum.',
    '- `["Shogun","Tapioca Express","Burger King","KFC"]` vs `["Piatti","The Grill at Torrey Pines","Hungry Hunter Steakhouse","Shogun"]` → `["Shogun"]`',
    'Map one list to indexes, scan the other, and track the minimum sum with ties. **O(n + m) time.**');
  S(609, 'Group files by identical content from directory path strings like `root/a 1.txt(abcd) 2.txt(efgh)`.',
    '- two files with content `abcd` → one group of both paths',
    'Parse each entry, map content → list of full paths, and return groups with more than one path. **O(total chars) time.**');
  S(711, 'Count islands that are distinct up to rotation and reflection.',
    '- grid with two L-shaped islands that are rotations → `1`',
    'For each island, generate the 8 transformations, normalize each (translate to origin, sort cells), and use the smallest as a canonical key in a set. **O(cells log cells) time.**');
  S(811, 'Given domain visit counts like `9001 discuss.leetcode.com`, report the count for every domain and parent domain.',
    '- `["9001 discuss.leetcode.com"]` → `9001 discuss.leetcode.com`, `9001 leetcode.com`, `9001 com`',
    'For each entry add its count to every suffix split on dots. **O(total chars) time.**');
  S(884, 'Return words that appear exactly once across two sentences combined.',
    '- `this apple is sweet`, `this apple is sour` → `["sweet","sour"]`',
    'Count every word in both sentences and keep those with count 1. **O(n) time.**');
  S(1048, 'A word chain adds one letter at a time. Find the longest chain in a list of words.',
    '- `["a","b","ba","bca","bda","bdca"]` → `4`',
    'Sort by length; for each word, try deleting each letter and take `dp[prev] + 1` from a hash map. **O(n · L²) time.**');
  S(1396, 'Design an underground system with `checkIn`, `checkOut` and `getAverageTime(start, end)`.',
    '- check in at A at t=3, out at B at t=8 → average A→B is `5`',
    'Map customer → (station, time) for check-ins; on check-out update a map of `(start,end)` → (total, count). **O(1) per call.**');
  S(1348, 'Design a tweet-count tracker that counts tweets per minute, hour or day buckets in a time range.',
    '- record "tweet3" at 0, 60, 10; `getTweetCountsPerFrequency("minute","tweet3",0,59)` → `[2]`',
    'Store each tweet name’s timestamps in a sorted list; for a query, bucket timestamps in `[start, end]` by `(t - start) / size`. **O(n) per query.**');
  S(1657, 'Two strings are close if one can become the other by swapping any two letters and/or swapping all occurrences of two letters. Are they close?',
    '- `abc`, `bca` → `true`\n- `cabbba`, `abbccc` → `true`',
    'They must use the same set of letters and the same multiset of frequencies. Compare sorted counts. **O(n) time.**');
  S(1679, 'Count the maximum number of pairs of elements that sum to `k`, removing each element once.',
    '- `[1,2,3,4]`, `k=5` → `2`',
    'Use a count map: for each `x`, if `k-x` has a positive count, pair them. Or sort with two pointers. **O(n) time.**');
  S(1743, 'Restore an array given every adjacent pair (in any order and orientation).',
    '- `[[2,1],[3,4],[3,2]]` → `[1,2,3,4]`',
    'Build an adjacency map; start from a value with only one neighbour, then walk to the neighbour not yet used. **O(n) time.**');
  S(2007, 'A doubled array holds each value of the original plus its double, shuffled. Recover the original, or return empty.',
    '- `[1,3,4,2,6,8]` → `[1,3,4]`',
    'Sort by value (or count with a map), then for each smallest remaining `x`, take `2x`. Zero needs an even count. **O(n log n) time.**');
  S(2423, 'Remove exactly one letter so the remaining letters all have the same frequency. Is it possible?',
    '- `abcc` → `true`\n- `aazz` → `false`',
    'Try removing each distinct letter once and check whether the counts become equal. The alphabet is small, so this is cheap. **O(26 · n) time.**');
  S(3005, 'Return the total frequency of all elements that have the maximum frequency.',
    '- `[1,2,2,3,1,4]` → `4`',
    'Count, find the max count, and sum counts equal to it. **O(n) time.**');
  S(2225, 'Given match results, find players with no losses and players with exactly one loss.',
    '- `[[1,3],[2,3],[3,6],[5,6],[5,7],[4,5],[4,8],[4,9],[10,4],[10,9]]` → `[[1,2,10],[4,5,7,8]]`',
    'Count losses per player (including players with zero) and bucket into zero/one, then sort each. **O(n log n) time.**');
  S(1296, 'Can the array be divided into groups of `k` consecutive numbers?',
    '- `[1,2,3,3,4,4,5,6]`, `k=4` → `true`',
    'Count values, then walk from the smallest remaining value `x` and decrement `x..x+k-1`. **O(n log n) time.**');
  S(1941, 'Does every character in a string occur the same number of times?',
    '- `abacbc` → `true`\n- `aaabb` → `false`',
    'Count characters and check that all non-zero counts are equal. **O(n) time.**');

  /* heaps */
  S(373, 'Given two sorted arrays, find the `k` pairs `(u, v)` with the smallest sums.',
    '- `[1,7,11]`, `[2,4,6]`, `k=3` → `[[1,2],[1,4],[1,6]]`',
    'Min-heap seeded with `(a[i], b[0])` for the first `k` of `a`; pop, then push the next pair from `b`. **O(k log k) time.**');
  S(407, 'Compute how much water a 2D height map can trap.',
    '- `[[1,4,3,1,3,2],[3,2,1,3,2,4],[2,3,3,2,3,1]]` → `4`',
    'Min-heap of the boundary cells; pop the lowest, and for each neighbour add `max(0, cur - height)` and push it with height `max(cur, h)`. **O(mn log mn) time.**');
  S(630, 'Courses have a duration and a deadline. Take as many as possible, one at a time.',
    '- `[[100,200],[200,1300],[1000,1250],[2000,3200]]` → `3`',
    'Sort by deadline, add each course to a max-heap and the running time; if over the deadline, drop the longest course. **O(n log n) time.**');
  S(632, 'Find the smallest range that includes at least one number from each of `k` sorted lists.',
    '- `[[4,10,15,24,26],[0,9,12,20],[5,18,22,30]]` → `[20,24]`',
    'Min-heap holding one element per list, tracking the current max; pop the min, update the best range, and push the next element of that list. **O(N log k) time.**');
})();
