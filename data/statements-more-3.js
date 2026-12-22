/* Code Ready: problem statements, extra set 3 (heaps, trees, tree DP, tries, matrix).
   Original wording, not LeetCode's text. S(lc, question, examples, approach), all markdown. */
(function () {
  var OR = (window.OR = window.OR || {}), T = (OR.statements = OR.statements || {});
  function S(lc, q, ex, a) { T[lc] = { q: q, ex: ex, a: a }; }

  /* heaps */
  S(659, 'Can a sorted array be split into subsequences that are each at least 3 long and made of consecutive integers?',
    '- `[1,2,3,3,4,5]` → `true`\n- `[1,2,3,4,4,5]` → `false`',
    'Greedy with two maps: counts left, and chains ending at `x-1`. Extend a chain if one exists, else start a new chain of three; otherwise fail. **O(n) time.**');
  S(767, 'Rearrange a string so no two adjacent characters are equal, or return an empty string.',
    '- `aab` → `aba`\n- `aaab` → `""`',
    'Max-heap by count: repeatedly place the most frequent letter different from the last placed. If any letter exceeds `⌈n/2⌉`, it is impossible. **O(n log 26) time.**');
  S(857, 'Hire `k` workers, each with a quality and a minimum wage ratio; all are paid in proportion to quality at the highest ratio in the group. Minimize total pay.',
    '- quality `[10,20,5]`, wage `[70,50,30]`, `k=2` → `105`',
    'Sort by wage/quality ratio. Sweep, keeping a max-heap of the `k` smallest qualities; cost is `ratio × sumQuality`. **O(n log n) time.**');
  S(871, 'A car with fuel stops at stations along the way to a target. Find the minimum refuelling stops, or -1.',
    '- target `100`, start fuel `10`, stations `[[10,60],[20,30],[30,30],[60,40]]` → `2`',
    'Drive as far as possible, pushing fuel amounts of stations passed into a max-heap; when stuck, refuel with the largest. **O(n log n) time.**');
  S(1167, 'Join sticks into one, paying the sum of the two lengths each time. Minimize total cost.',
    '- `[2,4,3]` → `14`',
    'Min-heap: always merge the two smallest sticks and push the sum. **O(n log n) time.**');
  S(1337, 'Rows of a binary matrix have soldiers (1s) on the left. Return the indexes of the `k` weakest rows.',
    '- `[[1,1,0,0,0],[1,1,1,1,0],[1,0,0,0,0],[1,1,0,0,0],[1,1,1,1,1]]`, `k=3` → `[2,0,3]`',
    'Count soldiers per row (binary search), then sort by `(count, index)` and take `k`. **O(m log n + m log m) time.**');
  S(1353, 'Events have start and end days; you can attend one event per day. Maximize events attended.',
    '- `[[1,2],[2,3],[3,4]]` → `3`',
    'Sort by start. For each day, push end dates of events starting today into a min-heap, drop expired ones, and attend the one ending soonest. **O(n log n) time.**');
  S(1642, 'Move across buildings; climbing costs bricks equal to the height gain, or one ladder. Furthest reachable building?',
    '- `[4,2,7,6,9,14,12]`, bricks `5`, ladders `1` → `4`',
    'Use ladders on the largest climbs seen so far (min-heap of climbs). When the heap exceeds the ladder count, pay bricks for the smallest. Stop when bricks run out. **O(n log L) time.**');
  S(1675, 'Odd numbers can double; even numbers can halve. Minimize the difference between the max and min of the array.',
    '- `[1,2,3,4]` → `1`',
    'Double all odds first so only halving remains. Max-heap: repeatedly halve the max while it is even, tracking the min and best range. **O(n log n · log max) time.**');
  S(1792, 'Classes have `(pass, total)`. Assign `k` extra students who will pass. Maximize the average pass ratio.',
    '- `[[1,2],[3,5],[2,2]]`, `k=2` → `0.78`',
    'Max-heap by marginal gain `(p+1)/(t+1) - p/t`; give each student to the class with the biggest gain. **O((n + k) log n) time.**');
  S(1834, 'Tasks have enqueue time and duration. A single CPU takes the shortest available task (ties by index). Return the order.',
    '- `[[1,2],[2,4],[3,2],[4,1]]` → `[0,2,3,1]`',
    'Sort by enqueue time; a min-heap by `(duration, index)` holds available tasks. Jump time forward when idle. **O(n log n) time.**');
  S(1845, 'Design a seat manager with `reserve()` (smallest free seat) and `unreserve(seat)`.',
    '- reserve → `1`, reserve → `2`, unreserve 2, reserve → `2`',
    'A min-heap of freed seats and a counter for the next never-used seat. **O(log n) per call.**');
  S(1882, 'Tasks arrive in order; each goes to the free server with the smallest weight (then index). Return the server for each task.',
    '- servers `[3,3,2]`, tasks `[1,2,3,2,1,2]` → `[2,2,0,2,1,2]`',
    'Two heaps: free servers by `(weight, index)` and busy servers by finish time. Release finished servers before each assignment, or jump time if none are free. **O((n + m) log n) time.**');
  S(1962, 'Pick a pile and remove `⌊pile/2⌋` stones, `k` times. Minimize the total remaining.',
    '- `[5,4,9]`, `k=2` → `12`',
    'Max-heap: halve the biggest pile each time (`p - ⌊p/2⌋`). **O((n + k) log n) time.**');
  S(2208, 'Each operation halves some number in the array. Minimum operations to reduce the sum by at least half?',
    '- `[5,19,8,1]` → `3`',
    'Max-heap of values; halve the biggest, tracking the reduction until it reaches half the initial sum. **O(n log n) time.**');
  S(2233, 'Add 1 to some element `k` times to maximize the product (mod 1e9+7).',
    '- `[0,4]`, `k=5` → `20`',
    'Min-heap: increment the smallest element each time. Multiply at the end. **O((n + k) log n) time.**');
  S(2402, 'Meetings are assigned to rooms in order of start time; delayed when none free. Which room hosts the most meetings?',
    '- `n=2`, `[[0,10],[1,5],[2,7],[3,4]]` → `0`',
    'Two heaps: free room ids and busy rooms by `(end time, id)`. When none are free, take the earliest-finishing room and push the meeting’s end time back by its length. **O(m log m) time.**');
  S(2462, 'Hire `k` workers in `k` sessions, each time the cheapest among the first `c` or last `c` candidates (ties by index). Total cost?',
    '- `[17,12,10,2,7,2,11,20,8]`, `k=3`, `c=4` → `11`',
    'Two min-heaps for the left and right candidate windows, refilling from the ends after each hire. **O((k + c) log c) time.**');
  S(2542, 'Choose `k` indices to maximize `sum(nums1) × min(nums2)` over them.',
    '- `[1,3,3,2]`, `[2,1,3,4]`, `k=3` → `12`',
    'Sort by `nums2` descending. Sweep with a min-heap of the `k` largest `nums1` values; score is `sum × current nums2`. **O(n log n) time.**');
  S(2558, 'Each second pick the pile with the most gifts, leave `⌊√pile⌋` and take the rest. After `k` seconds, how many gifts remain?',
    '- `[25,64,9,4,100]`, `k=4` → `29`',
    'Max-heap; pop, push the square root floor. Sum the heap at the end. **O((n + k) log n) time.**');
  S(2931, 'Shops hold items with increasing prices. Each day buy one item from the end of any shop; price is `value × day`. Maximize total spending.',
    '- `[[8,5,2],[6,4,1],[9,7,3]]` → `285`',
    'Every item gets bought, so sort all values ascending and assign day multipliers `1, 2, 3, …` in that order. **O(nm log nm) time.**');

  /* trees */
  S(94, 'Return the inorder traversal of a binary tree.',
    '- `[1,null,2,3]` → `[1,3,2]`',
    'Recursion (left, node, right), or an iterative stack walking left, popping, then going right. **O(n) time.**');
  S(101, 'Is a binary tree a mirror of itself?',
    '- `[1,2,2,3,4,4,3]` → `true`',
    'Compare `left` and `right` recursively as mirrored: values equal, `a.left` vs `b.right`, `a.right` vs `b.left`. **O(n) time.**');
  S(103, 'Level-order traversal that alternates direction each level.',
    '- `[3,9,20,null,null,15,7]` → `[[3],[20,9],[15,7]]`',
    'BFS by level and reverse every other level (or insert at the front). **O(n) time.**');
  S(107, 'Level-order traversal from the bottom level up.',
    '- `[3,9,20,null,null,15,7]` → `[[15,7],[9,20],[3]]`',
    'BFS by level, then reverse the list of levels. **O(n) time.**');
  S(108, 'Build a height-balanced BST from a sorted array.',
    '- `[-10,-3,0,5,9]` → root `0`',
    'Pick the middle as root and recurse on each half. **O(n) time.**');
  S(111, 'Find the minimum depth of a binary tree: the shortest path from root to a leaf.',
    '- `[3,9,20,null,null,15,7]` → `2`',
    'BFS and return at the first leaf. A recursive version must not count a missing child as depth 0. **O(n) time.**');
  S(113, 'Return every root-to-leaf path whose values sum to a target.',
    '- tree `[5,4,8,11,null,13,4,7,2,null,null,5,1]`, `22` → `[[5,4,11,2],[5,8,4,5]]`',
    'DFS carrying the path and remaining sum; record at leaves with remaining 0; pop on return. **O(n²) worst time.**');
  S(114, 'Flatten a binary tree into a right-leaning linked list in preorder, in place.',
    '- `[1,2,5,3,4,null,6]` → `1→2→3→4→5→6` via right pointers',
    'For each node with a left child, attach the right subtree to the rightmost node of the left subtree, move left to right, and continue. **O(n) time, O(1) space.**');
  S(116, 'In a perfect binary tree, set every node’s `next` to the node to its right on the same level.',
    '- `[1,2,3,4,5,6,7]` → each level linked left to right',
    'Walk level by level using already-set `next` pointers: `node.left.next = node.right`, `node.right.next = node.next.left`. **O(n) time, O(1) space.**');
  S(117, 'Same as the previous problem, but the tree is any binary tree.',
    '- `[1,2,3,4,5,null,7]` → level links skip missing children',
    'Use a dummy head for each next level and a tail pointer that appends every child while traversing the current level through `next`. **O(n) time, O(1) space.**');
  S(129, 'Each root-to-leaf path of digits forms a number. Sum all those numbers.',
    '- `[4,9,0,5,1]` → `1026`',
    'DFS passing `cur*10 + val`; add at leaves. **O(n) time.**');
  S(144, 'Return the preorder traversal of a binary tree.',
    '- `[1,null,2,3]` → `[1,2,3]`',
    'Recursion (node, left, right), or an iterative stack pushing right then left. **O(n) time.**');
  S(145, 'Return the postorder traversal of a binary tree.',
    '- `[1,null,2,3]` → `[3,2,1]`',
    'Recursion (left, right, node), or an iterative version doing a reversed (node, right, left) preorder then reversing. **O(n) time.**');
  S(173, 'Implement an iterator over a BST with `next()` (smallest next value) and `hasNext()`, using O(h) memory.',
    '- `[7,3,15,null,null,9,20]`: next → `3`, `7`, `9`, …',
    'Controlled inorder: a stack holding the left spine; on `next`, pop and push the left spine of the right child. **O(1) amortized per call.**');
  S(250, 'Count the subtrees in which every node has the same value.',
    '- `[5,1,5,5,5,null,5]` → `4`',
    'Post-order DFS returning whether the subtree is univalue; a node counts if both children are univalue and match its value. **O(n) time.**');
  S(257, 'List all root-to-leaf paths as strings like `1->2->5`.',
    '- `[1,2,3,null,5]` → `["1->2->5","1->3"]`',
    'DFS building the path; emit at leaves. **O(n) time.**');
  S(404, 'Sum all the left leaves in a binary tree.',
    '- `[3,9,20,null,null,15,7]` → `24`',
    'DFS with a flag for "is a left child"; add values of leaves reached as a left child. **O(n) time.**');
  S(429, 'Level-order traversal of an N-ary tree.',
    '- `[1,null,3,2,4,null,5,6]` → `[[1],[3,2,4],[5,6]]`',
    'BFS by level over all children. **O(n) time.**');
  S(508, 'A subtree’s sum is the total of all its node values. Return the most frequent subtree sums.',
    '- `[5,2,-3]` → `[2,-3,4]`',
    'Post-order DFS computing sums into a count map, then collect those with the max count. **O(n) time.**');
  S(513, 'Find the value of the leftmost node on the bottom row of a binary tree.',
    '- `[1,2,3,4,null,5,6,null,null,7]` → `7`',
    'BFS that enqueues right child before left; the last node dequeued is the answer. **O(n) time.**');
  S(515, 'Find the largest value in each row of a binary tree.',
    '- `[1,3,2,5,3,null,9]` → `[1,3,9]`',
    'BFS by level taking the max of each level. **O(n) time.**');
  S(530, 'Find the minimum absolute difference between any two node values in a BST.',
    '- `[4,2,6,1,3]` → `1`',
    'Inorder traversal gives sorted order; track the previous value and the minimum gap. **O(n) time.**');
  S(538, 'Replace each BST node value with the sum of itself and all greater values.',
    '- `[4,1,6,0,2,5,7,null,null,null,3,null,null,null,8]` → `[30,36,21,36,35,26,15,…]`',
    'Reverse inorder (right, node, left) with a running sum. **O(n) time.**');
  S(563, 'A node’s tilt is `|sum(left) - sum(right)|`. Return the sum of tilts over the whole tree.',
    '- `[1,2,3]` → `1`',
    'Post-order DFS returning subtree sums and adding the tilt at each node. **O(n) time.**');
  S(589, 'Return the preorder traversal of an N-ary tree.',
    '- `[1,null,3,2,4,null,5,6]` → `[1,3,5,6,2,4]`',
    'Recursive DFS; or a stack pushing children in reverse order. **O(n) time.**');

  /* tree-dp */
  S(979, 'Each node holds some coins (total equals the number of nodes). In one move a coin goes to an adjacent node. Minimum moves to give every node exactly one coin?',
    '- `[3,0,0]` → `2`',
    'Post-order DFS returning each subtree’s excess `coins - nodes`; the answer sums `|excess|` of every node’s children. **O(n) time.**');
  S(1120, 'Find the maximum average value of any subtree.',
    '- `[5,6,1]` → `6.0`',
    'Post-order DFS returning `(sum, count)` and tracking the best average. **O(n) time.**');
  S(1245, 'Find the diameter of an undirected tree given its edges.',
    '- `[[0,1],[0,2]]` → `2`',
    'DFS/BFS from any node to the farthest node, then again from there; the second distance is the diameter. **O(n) time.**');
  S(1339, 'Split a binary tree by removing one edge into two subtrees to maximize the product of their sums (mod 1e9+7).',
    '- `[1,2,3,4,5,6]` → `110`',
    'Compute the total, then for every subtree sum `s` consider `s × (total - s)`. **O(n) time.**');
  S(1373, 'Find the maximum sum of any subtree that is also a valid BST.',
    '- `[1,4,3,2,4,2,5,null,null,null,null,null,null,4,6]` → `20`',
    'Post-order returning `(isBST, min, max, sum)`; combine children and update the best when valid. **O(n) time.**');
  S(2049, 'A node’s score is the product of the sizes of the components left after removing it. Count the nodes with the highest score.',
    '- parents `[-1,2,0,2,0]` → `3`',
    'Compute subtree sizes; for each node the components are each child’s size and `n - size`. Multiply (use 64-bit) and count ties. **O(n) time.**');
  S(2246, 'In a tree with a letter on each node, find the longest path where no two adjacent nodes share a letter.',
    '- parent `[-1,0,0,1,1,2]`, `abacbe` → `3`',
    'DFS keeping the two longest valid child chains; the path through a node is `1 + best1 + best2`. **O(n) time.**');
  S(2368, 'Count the nodes reachable from node 0 without touching a restricted node.',
    '- `n=7`, edges, restricted `[4,5]` → `4`',
    'Put restricted nodes in a set and run BFS/DFS from 0, skipping them. **O(n) time.**');
  S(834, 'For each node in a tree, return the sum of distances to all other nodes.',
    '- `n=6`, edges `[[0,1],[0,2],[2,3],[2,4],[2,5]]` → `[8,12,6,10,10,10]`',
    'Rerooting: compute subtree sizes and the root’s answer, then `ans[child] = ans[parent] - size[child] + (n - size[child])`. **O(n) time.**');
  S(1519, 'Each tree node has a label. For each node count the nodes in its subtree with the same label.',
    '- `n=7`, `abaedcd` → `[2,1,1,1,1,1,1]`',
    'DFS returning a 26-slot letter count per subtree; the answer at a node is its own label’s count. **O(26n) time.**');
  S(333, 'Find the size of the largest subtree that is a valid BST.',
    '- `[10,5,15,1,8,null,7]` → `3`',
    'Post-order returning `(isBST, size, min, max)`; combine from children when valid. **O(n) time.**');
  S(549, 'Find the longest path of consecutive values (increasing or decreasing) in a binary tree. The path may bend at a node.',
    '- `[1,2,3]` → `2`',
    'Post-order returning the longest increasing and decreasing chain down from each node; the path through a node is `inc + dec - 1`. **O(n) time.**');
  S(2477, 'Cities form a tree rooted at the capital 0; each has a representative travelling in cars with `seats` seats. Minimize total fuel.',
    '- `[[0,1],[0,2],[0,3]]`, `seats=5` → `3`',
    'DFS returning subtree sizes; each edge’s trips are `⌈size/seats⌉`. Sum over all non-root nodes. **O(n) time.**');

  /* tries */
  S(421, 'Find the maximum XOR of any two numbers in an array.',
    '- `[3,10,5,25,2,8]` → `28`',
    'Binary trie over the bits from high to low: for each number, walk preferring the opposite bit. **O(32n) time.**');
  S(425, 'Return all word squares (a grid whose `k`-th row equals its `k`-th column) built from a list of words.',
    '- `["area","lead","wall","lady","ball"]` → `[["ball","area","lead","lady"],["wall","area","lead","lady"]]`',
    'Backtrack, using a prefix-to-words index (or a trie) to fetch the words that match the required prefix for the next row. **Exponential worst, pruned heavily.**');
  S(642, 'Design autocomplete: after each typed character, return the top 3 historical sentences with that prefix (by frequency, then alphabetically). `#` ends and saves the sentence.',
    '- type `i` → `["i love you","island","i love leetcode"]`',
    'Trie nodes with a map of sentences → counts, and a pointer for the current typed prefix. Sort candidates on each query. **O(prefix + matches log matches) per call.**');
  S(676, 'Design a dictionary that says whether changing exactly one letter of a word gives a word in the dictionary.',
    '- dict `["hello","leetcode"]`; `hhllo` → `true`; `hello` → `false`',
    'Group words by length; for a query, try each position and compare with the same-length words differing by exactly one letter. Or use wildcard keys like `h*llo`. **O(L) per query with wildcard map.**');
  S(677, 'Design a map that sums the values of all keys sharing a prefix.',
    '- insert (apple,3); sum(ap) → `3`; insert (app,2); sum(ap) → `5`',
    'Trie where each node stores the sum; on insert, add the delta (new - old) along the path. **O(L) per call.**');
  S(745, 'Design a dictionary that finds the largest index of a word having a given prefix and suffix.',
    '- `["apple"]`; `f("a","e")` → `0`',
    'Insert every `suffix#word` combination into a trie storing the word index (later index overwrites), then query `suffix#prefix`. **O(L²) per insert, O(L) per query.**');
  S(1032, 'Process a stream of letters; after each, say if some suffix of the stream equals a word in a list.',
    '- words `["cd","f","kl"]`; query `a b c d` → `false, false, false, true`',
    'Insert the reversed words into a trie and walk it from the newest letter backwards over the recent stream. **O(max word length) per query.**');
  S(1065, 'Return all `[i, j]` index pairs where `text[i..j]` is a word from a list.',
    '- `thestoryofleetcodeandme`, `["story","fleet","leetcode"]` → `[[3,7],[9,13],[10,17]]`',
    'Build a trie of words; from each start index walk the trie and record every end where a word finishes. **O(n · L) time.**');
  S(1804, 'Implement a trie that supports `insert`, `countWordsEqualTo`, `countWordsStartingWith` and `erase`.',
    '- insert apple ×2 → equal(apple) `2`, starts(app) `2`',
    'Each trie node stores `pass` and `end` counts; erase decrements along the path. **O(L) per call.**');
  S(2416, 'The score of a word is the sum over its prefixes of how many words start with that prefix. Return every word’s score.',
    '- `["abc","ab","bc","b"]` → `[5,4,3,2]`',
    'Insert all words into a trie incrementing a count per node; each word’s score is the sum of counts along its path. **O(total length) time.**');
  S(336, 'Find all pairs `(i, j)` of distinct words where `words[i] + words[j]` is a palindrome.',
    '- `["abcd","dcba","lls","s","sssll"]` → `[[0,1],[1,0],[3,2],[2,4]]`',
    'Map each word to its index. For each word, split at every position; if one side is a palindrome and the reverse of the other side exists as a word, record the pair. **O(n · L²) time.**');
  S(472, 'Return all words in a list that are concatenations of at least two shorter words from the same list.',
    '- `["cat","cats","catsdogcats","dog","dogcatsdog","hippopotamuses","rat","ratcatdogcat"]` → `["catsdogcats","dogcatsdog","ratcatdogcat"]`',
    'Put words in a set; for each, do Word Break DP using only other words (skip the full word). Process by length. **O(n · L²) time.**');
  S(527, 'Abbreviate each word so every word is uniquely abbreviated with the shortest prefix possible (form `prefix + count + last letter`).',
    '- `["like","god","internal","me","internet","interval","intension","face","intrusion"]` → `["l2e","god","internal","me","i6t","interval","inte4n","f2e","intr4n"]`',
    'Group words by (length, last letter), then within each group use a trie (or sorted common-prefix lengths) to find the minimum prefix that is unique. If the abbreviation is not shorter, keep the word. **O(total length) time.**');
  S(1233, 'Remove every folder that is a sub-folder of another in a list of paths.',
    '- `["/a","/a/b","/c/d","/c/d/e","/c/f"]` → `["/a","/c/d","/c/f"]`',
    'Sort the paths; keep a path only if it does not start with the last kept path plus `/`. **O(n log n · L) time.**');

  /* matrix */
  S(542, 'For each cell, find the distance to the nearest 0 in a binary matrix.',
    '- `[[0,0,0],[0,1,0],[1,1,1]]` → `[[0,0,0],[0,1,0],[1,2,1]]`',
    'Multi-source BFS starting from every 0. **O(mn) time.**');
  S(661, 'Replace each cell by the floor of the average of itself and its up-to-8 neighbours.',
    '- `[[1,1,1],[1,0,1],[1,1,1]]` → `[[0,0,0],[0,0,0],[0,0,0]]`',
    'For each cell, sum the valid 3×3 neighbourhood and divide by the count. Write into a new matrix. **O(mn) time.**');
  S(733, 'Flood-fill a region of equal colour starting at `(sr, sc)` with a new colour.',
    '- `[[1,1,1],[1,1,0],[1,0,1]]`, `(1,1)`, `2` → `[[2,2,2],[2,2,0],[2,0,1]]`',
    'DFS/BFS over 4-neighbours with the original colour; skip if the new colour equals the old. **O(mn) time.**');
  S(885, 'Walk in a clockwise spiral from a start cell over a grid, outputting the coordinates visited that are inside the grid.',
    '- `1×4`, start `(0,0)` → `[[0,0],[0,1],[0,2],[0,3]]`',
    'Simulate with step lengths 1,1,2,2,3,3,…; only record cells in bounds, until all cells are seen. **O(max(m,n)²) time.**');
  S(1034, 'Colour the border of a connected component containing `(r, c)` with a new colour.',
    '- `[[1,1],[1,2]]`, `(0,0)`, `3` → `[[3,3],[3,2]]`',
    'DFS to find the component; a cell is on the border if it is on the grid edge or has a neighbour outside the component. Colour after the traversal. **O(mn) time.**');
  S(1252, 'Apply row/column increments to a zero matrix and count the cells with odd values.',
    '- `m=2`, `n=3`, `[[0,1],[1,1]]` → `6`',
    'Track parity of increments per row and per column; a cell is odd if row parity differs from column parity. **O(m·n + k).**');
  S(1260, 'Shift a grid `k` times: each element moves right by one, wrapping to the next row.',
    '- `[[1,2,3],[4,5,6],[7,8,9]]`, `k=1` → `[[9,1,2],[3,4,5],[6,7,8]]`',
    'Flatten indexes: element at flat index `i` goes to `(i + k) mod (mn)`. **O(mn) time.**');
  S(1329, 'Sort every diagonal of a matrix (top-left to bottom-right) in ascending order.',
    '- `[[3,3,1,1],[2,2,1,2],[1,1,1,2]]` → `[[1,1,1,1],[1,2,2,2],[1,2,3,3]]`',
    'Group cells by `i - j` in lists, sort each, and write back in order. **O(mn log(min(m,n))) time.**');
  S(1572, 'Sum the primary and secondary diagonals of a square matrix, counting the centre once.',
    '- `[[1,2,3],[4,5,6],[7,8,9]]` → `25`',
    'Add `a[i][i] + a[i][n-1-i]` and subtract the centre if `n` is odd. **O(n) time.**');
  S(1582, 'Count cells equal to 1 where every other cell in its row and column is 0.',
    '- `[[1,0,0],[0,0,1],[1,0,0]]` → `1`',
    'Count 1s per row and per column; a cell is special if both counts are 1. **O(mn) time.**');
  S(1706, 'A ball is dropped in each column of a grid whose cells have diagonal boards (`1` leans right, `-1` leans left). Report the column where each ball exits, or -1.',
    '- `[[1,1,1,-1,-1],[1,1,1,-1,-1],[-1,-1,-1,1,1],[1,1,1,1,-1],[-1,-1,-1,-1,-1]]` → `[1,-1,-1,-1,-1]`',
    'Simulate each ball down the rows: it gets stuck on a wall or a "V" shape (neighbour board direction differs). **O(mn) time.**');
  S(2661, 'Cells of a matrix are painted in an order given by array `arr`. Which index completes the first full row or column?',
    '- `arr=[1,3,4,2]`, `mat=[[1,4],[2,3]]` → `2`',
    'Map each value to its cell, keep per-row and per-column paint counts, and return when one equals the dimension. **O(mn) time.**');
  S(2392, 'Build a `k×k` matrix of `1..k` where given pairs say one number must be in a higher row (or a left column) than another.',
    '- `k=3`, rows `[[1,2],[3,2]]`, cols `[[2,1],[3,2]]` → `[[3,0,0],[0,0,1],[0,2,0]]`',
    'Topologically sort the numbers independently for rows and for columns (empty if a cycle), then place each number at its row and column positions. **O(k + conditions) time.**');
  S(2946, 'Shift even rows left and odd rows right by `k` cyclically. Is the matrix the same afterwards?',
    '- `[[1,2,1,2],[5,5,5,5],[6,3,6,3]]`, `k=2` → `true`',
    'Row shifts by `k` mod `n` yield the same row only if `a[j] == a[(j+k) mod n]` for every `j`. **O(mn) time.**');
  S(2022, 'Reshape a 1D array into an `m×n` matrix, or return empty if the sizes do not match.',
    '- `[1,2,3,4]`, `2`, `2` → `[[1,2],[3,4]]`',
    'Check `m*n == length` and slice rows. **O(mn) time.**');
  S(1861, 'Rotate a box of characters 90° clockwise, letting stones (`#`) fall to the right until they hit an obstacle (`*`) or another stone.',
    '- `[["#",".","#"]]` → column `[[.],[#],[#]]`',
    'For each row, simulate gravity to the right with a write pointer reset at obstacles, then rotate. **O(mn) time.**');
  S(2373, 'For each `3×3` window of an `n×n` grid, take its max. Return the `(n-2)×(n-2)` result.',
    '- `[[9,9,8,1],[5,6,2,6],[8,2,6,4],[6,2,2,2]]` → `[[9,9],[8,6]]`',
    'Double loop over windows computing the max. **O(n²) time.**');
})();
