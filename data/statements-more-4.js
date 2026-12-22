/* Code Ready: problem statements, extra set 4 (backtracking, graphs, topological sort, union-find).
   Original wording, not LeetCode's text. S(lc, question, examples, approach), all markdown. */
(function () {
  var OR = (window.OR = window.OR || {}), T = (OR.statements = OR.statements || {});
  function S(lc, q, ex, a) { T[lc] = { q: q, ex: ex, a: a }; }

  /* backtracking */
  S(47, 'Return all distinct permutations of an array that may contain duplicates.',
    '- `[1,1,2]` → `[[1,1,2],[1,2,1],[2,1,1]]`',
    'Sort, then backtrack with a used[] array; skip a value equal to its predecessor unless the predecessor is already used in this path. **O(n · n!) time.**');
  S(52, 'Count the ways to place `n` queens on an `n×n` board so none attack each other.',
    '- `4` → `2`',
    'Backtrack row by row with sets (or bitmasks) for used columns and both diagonals. **O(n!) worst time.**');
  S(89, 'Return a Gray code sequence for `n` bits: `2^n` numbers where adjacent values differ by one bit.',
    '- `2` → `[0,1,3,2]`',
    'Use `i ^ (i >> 1)` for `i` in `0..2^n-1`. **O(2^n) time.**');
  S(93, 'Return all valid IP addresses that can be made by inserting dots into a digit string.',
    '- `25525511135` → `["255.255.11.135","255.255111.35"]`',
    'Backtrack choosing 1–3 digits per segment (0–255, no leading zeros) with exactly four segments. **O(1) effectively, at most 3⁴ branches.**');
  S(140, 'Break a string into a sentence using words from a dictionary. Return all possible sentences.',
    '- `catsanddog`, `["cat","cats","and","sand","dog"]` → `["cats and dog","cat sand dog"]`',
    'DFS with memoization from each start index returning all sentences for the suffix. **Output-size time.**');
  S(216, 'Find all combinations of `k` distinct digits `1..9` that sum to `n`.',
    '- `k=3`, `n=7` → `[[1,2,4]]`',
    'Backtrack with an increasing start digit, pruning when the sum exceeds `n`. **O(C(9,k)) time.**');
  S(254, 'Return all ways to write `n` as a product of factors greater than 1 (excluding `n` itself alone).',
    '- `12` → `[[2,6],[2,2,3],[3,4]]`',
    'Backtrack: for each `i` from the last factor up to `√n`, if `i` divides `n`, record `[…, i, n/i]` and recurse on `n/i`. **O(#results · log n).**');
  S(282, 'Insert `+`, `-` or `*` between digits of a string so the expression equals a target. Return all such expressions.',
    '- `123`, `6` → `["1+2+3","1*2*3"]`',
    'DFS tracking the current value and the last operand (to undo multiplication precedence). Skip numbers with leading zeros. **O(4^n) time.**');
  S(291, 'Does a string match a pattern where each pattern letter maps to a non-empty substring, one-to-one?',
    '- `abab`, `redblueredblue` → `true`',
    'Backtrack: for each pattern letter either reuse its mapped string or try every possible substring not already used by another letter. **Exponential time.**');
  S(301, 'Remove the minimum number of parentheses to make a string valid. Return all unique results.',
    '- `()())()` → `["(())()","()()()"]`',
    'Compute the number of extra `(` and `)`, then DFS removing exactly that many, skipping duplicate choices and invalid prefixes. **Exponential worst.**');
  S(306, 'Is a digit string an additive sequence (each number is the sum of the two before, at least three numbers, no leading zeros)?',
    '- `112358` → `true`\n- `199100199` → `true`',
    'Try every choice for the first two numbers and verify the rest by big-number addition. **O(n³) time.**');
  S(320, 'List every way to abbreviate a word by replacing any number of non-adjacent substrings with their lengths.',
    '- `word` → `["4","3d","2r1","2rd","w3",…]`',
    'Backtrack: at each position either keep the letter or extend a running skip count. **O(2^n) time.**');
  S(357, 'Count numbers with unique digits in `[0, 10^n)`.',
    '- `2` → `91`',
    'Combinatorics: `f(k) = 9 × 9 × 8 × …`; the answer is the sum from 0 to n digits (or backtrack). **O(n) time.**');
  S(401, 'A binary watch has 4 hour LEDs and 6 minute LEDs. List all times with exactly `n` LEDs on.',
    '- `1` → `["0:01","0:02","0:04","0:08","0:16","0:32","1:00","2:00","4:00","8:00"]`',
    'Loop all hours 0–11 and minutes 0–59 and check `popcount(h) + popcount(m) == n`. **O(720) time.**');
  S(411, 'Find the shortest abbreviation of a target word that is not a valid abbreviation of any word in a dictionary.',
    '- `apple`, `["blade"]` → `"a4"`',
    'Generate abbreviations by length, check against dictionary words of the same length using bitmasks of positions. **Exponential, bounded by word length.**');
  S(422, 'Does a list of words form a valid word square (row `k` equals column `k`)?',
    '- `["abcd","bnrt","crmy","dtye"]` → `true`',
    'Compare `words[i][j]` with `words[j][i]` and check bounds. **O(total chars) time.**');
  S(473, 'Can all matchsticks be used to form one square, using each exactly once?',
    '- `[1,1,2,2,2]` → `true`',
    'The sum must be divisible by 4. Sort descending and backtrack assigning each stick to a side, pruning on overflow and equal-side states. **O(4^n) worst time.**');
  S(491, 'Return all distinct non-decreasing subsequences of length at least 2.',
    '- `[4,6,7,7]` → `[[4,6],[4,6,7],[4,6,7,7],[4,7],[4,7,7],[6,7],[6,7,7],[7,7]]`',
    'Backtrack with a start index; use a per-level set to avoid choosing the same value twice at one depth. **O(2^n) time.**');
  S(679, 'Given four cards, can you use `+ - * /` and parentheses to make 24?',
    '- `[4,1,8,7]` → `true`',
    'Recursively pick any two numbers, combine with each operator (both orders), and recurse on the shorter list; compare with 24 within a tolerance. **O(1), tiny search space.**');
  S(797, 'List all paths from node 0 to node `n-1` in a DAG.',
    '- `[[1,2],[3],[3],[]]` → `[[0,1,3],[0,2,3]]`',
    'DFS with path backtracking. **O(2^n · n) worst time.**');
  S(842, 'Split a digit string into a Fibonacci-like sequence with values within 32-bit range, or return empty.',
    '- `1101111` → `[11,0,11,11]`',
    'Backtrack choosing each next number; require it equals the sum of the last two once there are two; reject leading zeros and overflow. **O(n²) time.**');
  S(967, 'Return all `n`-digit numbers where every adjacent pair of digits differs by exactly `k`.',
    '- `n=3`, `k=7` → `[181,292,707,818,929]`',
    'Start from digits 1–9 and extend with `d ± k` (once if `k=0`). **O(2^n) time.**');
  S(980, 'Count the paths from the start to the end square that visit every non-obstacle square exactly once.',
    '- `[[1,0,0,0],[0,0,0,0],[0,0,2,-1]]` → `2`',
    'DFS with a visited marker and a counter of remaining empty cells. **O(3^(mn)) worst time.**');
  S(1079, 'Count the distinct non-empty sequences you can make from a set of letter tiles.',
    '- `AAB` → `8`',
    'Backtrack with letter counts: for each letter with count > 0, use one and recurse, counting each state. **O(n!) worst time.**');
  S(1219, 'Find the maximum gold collectable by walking in a grid, taking each cell’s gold once and never entering a 0 cell.',
    '- `[[0,6,0],[5,8,7],[0,9,0]]` → `24`',
    'DFS from every non-zero cell, zeroing the cell while exploring and restoring on return. **O(mn · 3^k) worst time.**');

  /* graphs */
  S(399, 'Given equations like `a / b = 2.0`, answer queries `x / y` or -1 if undefined.',
    '- `a/b=2`, `b/c=3`, query `a/c` → `6`',
    'Build a weighted graph with edges `a→b` (2) and `b→a` (1/2); each query is a DFS/BFS multiplying weights, or union-find with weights. **O(V + E) per query.**');
  S(433, 'Find the minimum mutations from a start gene to an end gene using only genes in a bank, one character per step.',
    '- start `AACCGGTT`, end `AACCGGTA`, bank `["AACCGGTA"]` → `1`',
    'BFS over the bank, with neighbours that differ by one character. **O(n · L) time.**');
  S(490, 'A ball rolls in a maze until it hits a wall. Can it stop at the destination?',
    '- start `[0,4]`, destination `[4,4]` → `true`',
    'BFS/DFS where each move rolls the full distance in one direction until blocked; nodes are stop positions. **O(mn) time.**');
  S(505, 'Same maze, but return the shortest distance (cells rolled) from start to destination, or -1.',
    '- start `[0,4]`, destination `[4,4]` → `12`',
    'Dijkstra over stop positions with edge weight equal to the roll length. **O(mn log mn) time.**');
  S(529, 'Simulate a Minesweeper click on a board with unrevealed mines `M`, empties `E`, blanks `B` and numbers.',
    '- click an `E` with no adjacent mines → reveals a region of `B`s and numbers',
    'If a mine is clicked, mark `X`. Otherwise count adjacent mines: if zero mark `B` and DFS into neighbours, else write the digit. **O(mn) time.**');
  S(752, 'A 4-digit lock starts at 0000. Each turn rotates one wheel. Avoid deadends. Fewest turns to a target?',
    '- deadends `["0201","0101","0102","1212","2002"]`, target `0202` → `6`',
    'BFS over 4-digit strings, skipping deadends, with 8 neighbours each. **O(10^4 · 8) time.**');
  S(841, 'Rooms contain keys to other rooms. Starting in room 0, can you visit them all?',
    '- `[[1],[2],[3],[]]` → `true`',
    'DFS/BFS from room 0, collecting keys; check all visited. **O(n + keys) time.**');
  S(863, 'Return all nodes at distance `k` from a target node in a binary tree.',
    '- `[3,5,1,6,2,0,8,null,null,7,4]`, target `5`, `k=2` → `[7,4,1]`',
    'Record each node’s parent so the tree becomes an undirected graph, then BFS `k` levels from the target. **O(n) time.**');
  S(886, 'Can people be split into two groups so that no pair who dislike each other is in the same group?',
    '- `n=4`, `[[1,2],[1,3],[2,4]]` → `true`',
    'Bipartite check with BFS/DFS two-colouring. **O(n + E) time.**');
  S(909, 'On a snakes-and-ladders board numbered in boustrophedon order, find the minimum dice rolls to reach the last square.',
    '- sample 6×6 board → `4`',
    'BFS over square numbers 1..n²; map a number to its row/column, apply snakes/ladders once per move. **O(n²) time.**');
  S(934, 'A grid has two islands. Flip the fewest 0s to 1s to connect them.',
    '- `[[0,1],[1,0]]` → `1`',
    'DFS to mark the first island and push its cells into a queue; BFS outward layer by layer until reaching the other island. **O(mn) time.**');
  S(947, 'Stones sit on a grid; a stone can be removed if another stone shares its row or column. Max stones removable?',
    '- `[[0,0],[0,1],[1,0],[1,2],[2,1],[2,2]]` → `5`',
    'Union rows and columns; answer is `stones - components`. **O(n α(n)) time.**');
  S(1020, 'Count land cells that cannot walk off the grid boundary.',
    '- `[[0,0,0,0],[1,0,1,0],[0,1,1,0],[0,0,0,0]]` → `3`',
    'Flood fill from all boundary land cells to mark them, then count the remaining land. **O(mn) time.**');
  S(1042, 'Plant one of four flower types in each garden so connected gardens differ. Return an assignment.',
    '- `n=3`, `[[1,2],[2,3],[3,1]]` → `[1,2,3]`',
    'Greedy: for each garden pick the lowest type not used by its already coloured neighbours (degree ≤ 3 means one always exists). **O(n + E) time.**');
  S(1129, 'A graph has red and blue edges. Find shortest paths from node 0 to each node using alternating colours.',
    '- `n=3`, red `[[0,1],[1,2]]`, blue `[]` → `[0,1,-1]`',
    'BFS over states `(node, last colour)`. **O(n + E) time.**');
  S(1254, 'Count islands of 0s completely surrounded by 1s.',
    '- 5×8 sample → `2`',
    'Flood fill from the border to remove touching 0-regions, then count the remaining 0-components. **O(mn) time.**');
  S(1306, 'Start at `start` and jump `±arr[i]`. Can you reach an index holding 0?',
    '- `[4,2,3,0,3,1,2]`, `start=5` → `true`',
    'BFS/DFS with a visited set. **O(n) time.**');
  S(1376, 'In a company tree each manager needs `informTime` to inform direct reports. How long to inform everyone starting from the head?',
    '- `n=6`, `headID=2`, manager `[2,2,-1,2,2,2]`, informTime `[0,0,1,0,0,0]` → `1`',
    'Build children lists and DFS, accumulating `informTime` along root-to-leaf paths; the maximum is the answer. **O(n) time.**');
  S(1466, 'A tree of one-way roads must all lead to city 0. Count the roads that must be reversed.',
    '- `n=6`, `[[0,1],[1,3],[2,3],[4,0],[4,5]]` → `3`',
    'Treat the graph as undirected from 0; during BFS/DFS count edges originally directed away from 0. **O(n) time.**');
  S(1557, 'In a DAG, find the smallest set of vertices from which all nodes are reachable.',
    '- `n=6`, `[[0,1],[0,2],[2,5],[3,4],[4,2]]` → `[0,3]`',
    'The answer is every node with in-degree 0. **O(n + E) time.**');
  S(1615, 'The network rank of two cities is the number of roads touching either (a shared road counts once). Find the maximum over all pairs.',
    '- `n=4`, `[[0,1],[0,3],[1,2],[1,3]]` → `4`',
    'Compute degrees; for each pair `degree[i] + degree[j] - (connected ? 1 : 0)`. **O(n² + E) time.**');
  S(1654, 'A bug jumps forward `a` or backward `b` (no two backs in a row, never to a forbidden spot or below 0). Min jumps to reach home `x`?',
    '- forbidden `[14,4,18,1,15]`, `a=3`, `b=15`, `x=9` → `3`',
    'BFS over `(position, lastWasBack)` with an upper bound like `max(x, max(forbidden)) + a + b`. **O(bound) time.**');
  S(1730, 'Find the shortest path from your start `*` to any food `#` in a grid with walls `X`.',
    '- sample grid → `3`',
    'BFS from the start until the first food cell. **O(mn) time.**');
  S(1765, 'Assign heights so water cells are 0, adjacent cells differ by at most 1, and the maximum height is as large as possible.',
    '- `[[0,1],[0,0]]` → `[[1,0],[2,1]]`',
    'Multi-source BFS from all water cells; each cell’s height is its BFS distance. **O(mn) time.**');
  S(1926, 'Find the shortest path from the entrance to the nearest exit (a border cell that is not the entrance) in a maze.',
    '- sample maze, entrance `[1,2]` → `1`',
    'BFS from the entrance; return the distance at the first boundary empty cell found. **O(mn) time.**');

  /* topo-sort */
  S(851, 'People have wealth relations (`a` richer than `b`) and quietness levels. For each person, find the quietest person who is at least as rich.',
    '- richer `[[1,0],[2,1],[3,1],[3,7],[4,3],[5,3],[6,3]]`, quiet `[3,2,5,4,6,1,7,0]` → `[5,5,2,5,4,5,6,7]`',
    'Build the richer-than graph and DFS with memoization (or topological order), keeping the quietest person reachable. **O(n + E) time.**');
  S(1203, 'Sort items so that group members are contiguous and all `beforeItems` dependencies are satisfied. Return one order or empty.',
    '- `n=8`, `m=2`, sample dependencies → valid order',
    'Do two topological sorts: one across groups and one across items within each group; then concatenate. Give ungrouped items unique groups. **O(n + E) time.**');
  S(1462, 'Answer queries asking whether course `u` is a (transitive) prerequisite of course `v`.',
    '- `n=3`, `[[1,2],[1,0],[2,0]]`, queries `[[1,0],[1,2]]` → `[true,true]`',
    'Floyd–Warshall transitive closure, or a topological order with bitsets/sets of ancestors per node. **O(n³) or O(n·E).**');
  S(1857, 'Each node has a colour. Find the largest count of one colour along any path in a directed graph, or -1 if the graph has a cycle.',
    '- `abaca`, edges `[[0,1],[0,2],[2,3],[3,4]]` → `3`',
    'Kahn’s topological order with `dp[node][26]` counts, propagating the max to successors. If not all nodes are processed, there is a cycle. **O((n + E)·26) time.**');
  S(2050, 'Courses have prerequisites and durations; any number can run at once. Minimum months to finish all?',
    '- `n=3`, `[[1,3],[2,3]]`, time `[3,2,5]` → `8`',
    'Topological order; `finish[v] = time[v] + max(finish of prerequisites)`. Answer is the max finish. **O(n + E) time.**');
  S(2127, 'Employees sit at a circular table; each wants to sit next to a favourite. Find the maximum number invited.',
    '- `[2,2,1,2]` → `3`',
    'In the functional graph, the answer is the max of the longest cycle, or the sum over all 2-cycles of `2 + longest chains` hanging off each. **O(n) time.**');
  S(2603, 'Collect coins in a tree: you can collect coins within distance 2 of your position and must return to the start. Min edges traversed?',
    '- `coins=[1,0,0,0,0,1]`, path graph → `2`',
    'Strip leaves with no coins repeatedly, then strip two more layers of leaves. Answer is `2 × (remaining edges)`. **O(n) time.**');
  S(2408, 'Design an SQL-like engine supporting `insertRow`, `deleteRow`, `selectCell` on tables with auto-incrementing row ids.',
    '- create table with 2 columns; insert row; selectCell → value',
    'A map of table name → (next id, map of row id → list of cells). Each operation is a direct lookup. **O(1) per call.**');

  /* union-find */
  S(305, 'Add land cells one at a time to an empty grid and, after each, report the number of islands.',
    '- `m=3`, `n=3`, `[[0,0],[0,1],[1,2],[2,1]]` → `[1,1,2,3]`',
    'Union-find: each new land cell increases the count; union it with each adjacent land and decrement per successful merge. **O(k α) time.**');
  S(685, 'A directed tree with one extra edge became a graph. Find the edge to remove so it is a rooted tree again.',
    '- `[[1,2],[1,3],[2,3]]` → `[2,3]`',
    'Detect a node with two parents (two candidate edges) and/or a cycle with union-find; choose between candidates based on whether the cycle remains. **O(n α) time.**');
  S(737, 'Given word-pair similarities (transitive), are two sentences similar word for word?',
    '- `["great","acting","skills"]` vs `["fine","drama","talent"]`, pairs `[[great,good],[fine,good],[drama,acting],[skills,talent]]` → `true`',
    'Union-find over words; compare each aligned pair for the same set. **O((n + P) α) time.**');
  S(765, 'Couples sit in a row. Min swaps so each couple sits side by side?',
    '- `[0,2,1,3]` → `1`',
    'Union couples’ seat pairs; answer is `couples - components`. Or greedy swap the partner into place. **O(n α) time.**');
  S(952, 'Connect numbers that share a common factor greater than 1. Find the largest component size.',
    '- `[4,6,15,35]` → `4`',
    'Factorize each number (trial division up to √n) and union the number with each prime factor; count component sizes. **O(n √max) time.**');
  S(1101, 'Friendships form over time (`[time, x, y]`). When is everyone first connected?',
    '- logs sample, `n=6` → `20190301`',
    'Sort logs by time and union; return the time when the component count reaches 1, else -1. **O(m log m) time.**');
  S(1722, 'Allowed swaps connect positions. Minimize the Hamming distance between the source and target arrays.',
    '- `source=[1,2,3,4]`, `target=[2,1,4,5]`, swaps `[[0,1],[2,3]]` → `1`',
    'Union positions; within each component, count source values and match them to target values; unmatched count adds to distance. **O(n α) time.**');
  S(2092, 'People share a secret in meetings at specific times. Who knows it at the end?',
    '- `n=6`, meetings `[[1,2,5],[2,3,8],[1,5,10]]`, `firstPerson=1` → `[0,1,2,3,5]`',
    'Sort meetings by time; per time-group union participants, then reset those who are not connected to a secret holder. **O(m log m) time.**');
  S(2421, 'Count the "good paths": starting and ending at nodes with the same value, with every node on the path having value ≤ that.',
    '- `vals=[1,3,2,1,3]`, edges as tree → `6`',
    'Process nodes by increasing value, union with already processed neighbours, and count pairs of same-valued nodes in each component. **O(n log n) time.**');
  S(2493, 'Divide the nodes of a graph into the maximum number of groups so each edge joins nodes in adjacent groups, or return -1.',
    '- `n=6`, edges sample → `4`',
    'Per component: check bipartite; BFS from every node to find the max BFS depth; sum the best depth per component (using union-find or DFS for components). **O(n·(n + E)) time.**');
  S(839, 'Strings are similar if they are equal or differ by one swap. Count the groups of similar strings (transitively).',
    '- `["tars","rats","arts","star"]` → `2`',
    'Union-find over pairs that are similar (≤ 2 differing positions that are a swap). **O(n² · L) time.**');
  S(1061, 'Given letter equivalences, return the lexicographically smallest equivalent of a base string.',
    '- `parker`/`morris`, base `parser` → `makkek`',
    'Union-find where each root is the smallest letter in its set; map each base character to its root. **O((n + E) α) time.**');
  S(3108, 'In a weighted graph, the cost of a walk is the AND of its edge weights. Answer queries for the minimum cost walk between two nodes.',
    '- sample → per query min cost or -1',
    'Union-find components; the min cost in a component is the AND of all edge weights in it. A query is that value if both nodes share a component. **O((n + E + q) α) time.**');
})();
