/* Code Ready: problem statements, extra set 6 (2D DP, knapsack, string DP, LIS, interval DP, bits, math, design, advanced structures).
   Original wording, not LeetCode's text. S(lc, question, examples, approach), all markdown. */
(function () {
  var OR = (window.OR = window.OR || {}), T = (OR.statements = OR.statements || {});
  function S(lc, q, ex, a) { T[lc] = { q: q, ex: ex, a: a }; }

  /* dp-2d */
  S(120, 'Find the minimum path sum from the top of a triangle to the bottom, moving to adjacent numbers on the row below.',
    '- `[[2],[3,4],[6,5,7],[4,1,8,3]]` → `11`',
    'Bottom-up: `dp[j] = tri[i][j] + min(dp[j], dp[j+1])` over a single array. **O(n²) time, O(n) space.**');
  S(174, 'A knight moves right or down through a grid of health changes. Find the minimum starting health to reach the bottom-right alive (health ≥ 1 always).',
    '- `[[-2,-3,3],[-5,-10,1],[10,30,-5]]` → `7`',
    'DP backwards from the end: `need[i][j] = max(1, min(need[i+1][j], need[i][j+1]) - cell)`. **O(mn) time.**');
  S(363, 'Find the max sum of a rectangle in a matrix that is no larger than `k`.',
    '- `[[1,0,1],[0,-2,3]]`, `k=2` → `2`',
    'Fix a pair of rows, collapse to column sums, then find the best subarray sum ≤ `k` using prefix sums and a sorted set. **O(m² n log n) time.**');
  S(403, 'A frog crosses a river with stones at given positions; each jump is `k-1`, `k` or `k+1` where `k` was the last jump. Can it reach the last stone?',
    '- `[0,1,3,5,6,8,12,17]` → `true`',
    'Map each stone to the set of jump sizes that reach it; propagate forward. **O(n²) time.**');
  S(664, 'A printer prints a run of one character per turn, overwriting what is beneath. Minimum turns to print a string?',
    '- `aaabbb` → `2`',
    'Interval DP: `dp[i][j] = dp[i+1][j] + 1`, or merge with any `k` where `s[k] == s[i]`: `dp[i+1][k-1] + dp[k][j]`. **O(n³) time.**');
  S(813, 'Split an array into at most `k` non-empty parts to maximize the sum of the parts’ averages.',
    '- `[9,1,2,3,9]`, `k=3` → `20`',
    'Prefix sums and `dp[k][i] = max over j of dp[k-1][j] + avg(j..i)`. **O(k n²) time.**');
  S(837, 'Alice draws numbers 1..`maxPts` and stops at `k` or more points. Probability her total is at most `n`?',
    '- `n=21`, `k=17`, `maxPts=10` → `0.73`',
    'DP with a sliding window sum over probabilities `dp[i] = window / maxPts`. **O(n) time.**');
  S(1269, 'A pointer moves left, right or stays; count the ways to be back at index 0 after `steps` moves in an array of length `arrLen`.',
    '- `steps=3`, `arrLen=2` → `4`',
    '`dp[step][pos]` with positions limited to `min(arrLen, steps/2 + 1)`. **O(steps · min(arrLen, steps)) time.**');
  S(1458, 'Find the maximum dot product between non-empty subsequences of equal length from two arrays.',
    '- `[2,1,-2,5]`, `[3,0,-6]` → `18`',
    '`dp[i][j] = max(a[i]·b[j] + max(0, dp[i-1][j-1]), dp[i-1][j], dp[i][j-1])`. **O(nm) time.**');
  S(1463, 'Two robots start in the top corners and move down each row, left/diag/right. Maximize the cherries they collect together.',
    '- `[[3,1,1],[2,5,1],[1,5,5],[2,1,1]]` → `24`',
    'DP row by row over `(col1, col2)` pairs with 9 transitions. **O(rows · cols² · 9) time.**');
  S(1478, 'Place `k` mailboxes among houses on a line to minimize total distance to the nearest mailbox.',
    '- `[1,4,8,10,20]`, `k=3` → `5`',
    'Sort; `cost[i][j]` is the cost of one mailbox at the median of `i..j`; DP over partitions. **O(k n²) time.**');
  S(1553, 'Each day you can eat 1 orange, or `n/2` if divisible by 2, or `2n/3` if divisible by 3. Minimum days to eat `n`?',
    '- `10` → `4`',
    'Memoized recursion `f(n) = 1 + min(n%2 + f(n/2), n%3 + f(n/3))`. **O(log² n) time.**');
  S(1639, 'Count the ways to form a target string from columns of a word list, left to right with each column used once.',
    '- `["acca","bbbb","caca"]`, `aba` → `6`',
    'Precompute letter counts per column; `dp[i][j]` is the ways for the first `i` target letters using first `j` columns. **O(m · (n + L)) time.**');
  S(1770, 'Perform `m` operations, each choosing a number from either end of `nums` and multiplying by `multipliers[i]`. Maximize the total.',
    '- `[1,2,3]`, `[3,2,1]` → `14`',
    '`dp[i][l]` where `i` operations used and `l` taken from the left; the right index follows. **O(m²) time.**');
  S(1937, 'Pick one cell per row of a grid; subtract the column distance between picks in adjacent rows. Maximize the total points.',
    '- `[[1,2,3],[1,5,1],[3,1,1]]` → `9`',
    'Row DP with left-to-right and right-to-left passes computing `best[j] = max(prev[j], best[j-1] - 1)`. **O(mn) time.**');
  S(2370, 'Find the longest ideal subsequence where adjacent letters differ in alphabet position by at most `k`.',
    '- `acfgbd`, `k=2` → `4`',
    '`dp[c]` is the best ending with letter `c`; for each char take the max over letters within `k` and add 1. **O(26n) time.**');
  S(2400, 'Count the ways to walk exactly `k` steps (±1) from `startPos` to `endPos` on a line (mod 1e9+7).',
    '- `1`, `2`, `3` → `3`',
    'Needs `(k + d)/2` right steps where `d = |end - start|`; the answer is `C(k, right)` if parity and range allow. **O(k) time.**');

  /* knapsack */
  S(638, 'Buy exactly the items needed using special bundles when they are cheaper. Minimum cost?',
    '- price `[2,5]`, specials `[[3,0,5],[1,2,10]]`, needs `[3,2]` → `14`',
    'DFS with memoization over the remaining needs vector; try each offer that fits plus the no-offer baseline. **Exponential in the number of items, small limits.**');
  S(805, 'Can an array be split into two non-empty parts with equal averages?',
    '- `[1,2,3,4,5,6,7,8]` → `true`',
    'Equal averages mean a subset of size `k` has sum `total·k/n`. Search subset sums by size (meet in the middle / DP). **O(n · sum) time.**');
  S(956, 'Build two steel supports of equal height from rods. Find the max possible height.',
    '- `[1,2,3,6]` → `6`',
    '`dp[diff] = max taller height`; for each rod add to the taller, add to the shorter, or skip. **O(n · sum) time.**');
  S(1155, 'Count the ways to roll `n` dice with `k` faces so the sum is `target` (mod 1e9+7).',
    '- `n=2`, `k=6`, `target=7` → `6`',
    '`dp[i][t] = Σ dp[i-1][t-f]` for each face; use prefix sums for speed. **O(n · target · k) time.**');
  S(1230, 'Each coin lands heads with a given probability. Find the probability of exactly `target` heads across all tosses.',
    '- `[0.4]`, `1` → `0.4`',
    '`dp[j]` over coins: `dp[j] = dp[j]·(1-p) + dp[j-1]·p`, iterating `j` backwards. **O(n · target) time.**');
  S(1449, 'Form the largest number from digits with given costs that add up to exactly `target`.',
    '- cost `[4,3,2,5,6,7,2,5,5]`, `9` → `7772`',
    'Unbounded knapsack for the max digit count at each cost; then reconstruct greedily choosing the largest digit. **O(9 · target) time.**');
  S(1774, 'Pick one base ice cream and any toppings (each up to twice) to get a total cost closest to a target.',
    '- base `[1,7]`, topping `[3,4]`, `target=10` → `10`',
    'DFS over toppings with at most 2 each (3 choices per topping) and compare every base. **O(bases · 3^m) time.**');
  S(2035, 'Split an array of 2n integers into two arrays of size n to minimize the absolute difference of sums.',
    '- `[3,9,7,3]` → `2`',
    'Meet in the middle: enumerate subset sums by size for each half, then sort and two-pointer / binary search to match sizes. **O(2^(n) · n) time.**');
  S(2218, 'Take `k` coins from the tops of stacks to maximize the total value.',
    '- `[[1,100,3],[7,8,9]]`, `k=2` → `101`',
    'Group knapsack: for each pile, choose how many to take (prefix sums). **O(k · total coins) time.**');
  S(2585, 'Answer test questions grouped by type, each with a count and points. Count the ways to earn exactly `target` points (mod 1e9+7).',
    '- `target=6`, `[[6,1],[3,2],[2,3]]` → `7`',
    'Bounded knapsack: for each type, add 0..count copies. **O(types · target · count) time.**');
  S(2787, 'Count the ways to write `n` as a sum of distinct `x`-th powers of positive integers (mod 1e9+7).',
    '- `n=10`, `x=2` → `1` (`1² + 3²`)',
    '0/1 knapsack over `i^x ≤ n`. **O(n · n^(1/x)) time.**');
  S(3180, 'Repeatedly pick an unused reward larger than your current total and add it. Maximize the final total.',
    '- `[1,1,3,3]` → `4`',
    'Sort, deduplicate and use a subset-sum bitset: `dp` bits reachable below each value. **O(n · max) or O(n · max / 64).**');

  /* string-dp */
  S(87, 'A scrambled string is formed by recursively splitting a string into two non-empty parts and optionally swapping them. Can `s2` be a scramble of `s1`?',
    '- `great`, `rgeat` → `true`',
    'Memoized recursion over `(i, j, len)`: try each split, either aligned or swapped. **O(n⁴) time.**');
  S(132, 'Minimum cuts needed to partition a string into palindromes.',
    '- `aab` → `1`',
    'Precompute `isPal[i][j]`; `cuts[i] = min(cuts[j-1] + 1)` over palindromic `s[j..i]`. **O(n²) time.**');
  S(712, 'Minimum total ASCII value of deleted characters to make two strings equal.',
    '- `sea`, `eat` → `231`',
    'LCS-style DP maximizing the ASCII sum of the common subsequence; answer is total minus twice that. **O(nm) time.**');
  S(1216, 'Can a string be made a palindrome by removing at most `k` characters?',
    '- `abcdeca`, `k=2` → `true`',
    'Compute the longest palindromic subsequence; need `n - LPS ≤ k`. **O(n²) time.**');
  S(1035, 'Draw lines between equal values of two arrays without lines crossing. Max number of lines?',
    '- `[1,4,2]`, `[1,2,4]` → `2`',
    'This is LCS. **O(nm) time.**');
  S(727, 'Find the shortest substring of `s1` in which `s2` is a subsequence.',
    '- `abcdebdde`, `bde` → `bcde`',
    'DP: `dp[i][j]` stores the start index of the best window ending at `i` matching the first `j` of `s2`. **O(nm) time.**');
  S(1062, 'Find the length of the longest substring that occurs at least twice in a string.',
    '- `abbaba` → `2`',
    'Binary search the length with a rolling hash / set of substrings, or DP on `dp[i][j]` common suffix. **O(n log n) or O(n²).**');
  S(1092, 'Return the shortest string that has both `str1` and `str2` as subsequences.',
    '- `abac`, `cab` → `cabac`',
    'Build the LCS table, then trace back emitting characters from both strings and merging at matches. **O(nm) time.**');
  S(1223, 'A die rolls `n` times, never rolling face `i` more than `rollMax[i]` times in a row. Count the sequences (mod 1e9+7).',
    '- `n=2`, `rollMax=[1,1,2,2,2,3]` → `34`',
    '`dp[roll][face][run]` with run lengths; or track totals per face and subtract the overflow. **O(n · 6 · 15) time.**');
  S(1328, 'Change exactly one character of a palindrome so the result is not a palindrome and is lexicographically smallest.',
    '- `abccba` → `aaccba`',
    'Change the first non-`a` in the first half to `a`; if none exist, change the last char to `b`. Single characters return empty. **O(n) time.**');
  S(1531, 'Delete at most `k` characters before run-length encoding a string to minimize the encoded length.',
    '- `aaabcccd`, `k=2` → `4`',
    'DP over `(index, deletions left, previous char, run length)` with memoization, or interval choice per group. **O(n²·k) time.**');
  S(1682, 'Find the longest "good" palindromic subsequence (even length, no two adjacent equal characters).',
    '- `bbabab` → `4`',
    'Memoized DP `f(i, j, prev)`: if ends match and differ from `prev`, take both and recurse; else skip either end. **O(26 n²) time.**');
  S(1771, 'Pick a non-empty subsequence from each of two words; concatenate them to make a palindrome. Maximize the length.',
    '- `cacb`, `cbba` → `5`',
    'Run LPS DP on `word1 + word2` and update the best only where `i` is in word1 and `j` in word2 (both ends used). **O((n+m)²) time.**');
  S(1960, 'Find two non-overlapping odd-length palindromic substrings maximizing the product of their lengths.',
    '- `ababbb` → `9`',
    'Manacher’s algorithm for the longest palindrome ending/starting at each index; then combine prefix and suffix bests. **O(n) time.**');
  S(2060, 'Two encoded strings (letters with digit runs standing for any letters) — can they decode to the same original string?',
    '- `internationalization`, `i18n` → `true`',
    'Memoized DP over `(i, j, diff)` where `diff` is the pending wildcard length difference, bounded by about 1000. **O(n·m·2000) time.**');
  S(3144, 'Split a string into the fewest balanced substrings (every character appears the same number of times).',
    '- `fabccddg` → `3`',
    '`dp[i] = min dp[j] + 1` over `j` where `s[j..i]` is balanced, checked with a count array while extending left. **O(n²·26) time.**');
  S(3320, 'Alice and Bob play rock-paper-scissors-like fire/water/earth rounds; Bob never repeats a move. Count Bob’s sequences in which he wins strictly.',
    '- `FFF` → `3`',
    'DP over `(round, last move, score diff)` with an offset for negative differences. **O(n² · 3) time.**');

  /* lis */
  S(334, 'Is there an increasing subsequence of length 3?',
    '- `[1,2,3,4,5]` → `true`',
    'Track the smallest and second smallest candidates `a < b`; any value larger than `b` finishes a triple. **O(n) time.**');
  S(1187, 'Replace elements of `arr1` with values from `arr2` to make it strictly increasing, using the fewest replacements.',
    '- `[1,5,3,6,7]`, `[1,3,2,4]` → `1`',
    'DP map from "last value" to min operations; for each element, keep it if bigger or replace with the smallest bigger value from the sorted `arr2`. **O(n · m log m) time.**');
  S(1626, 'Pick players (age, score) to maximize total score with no conflict where a younger player has strictly higher score than an older one.',
    '- scores `[1,3,5,10,15]`, ages `[1,2,3,4,5]` → `34`',
    'Sort by age (then score) and run a max-sum increasing-subsequence DP on scores (non-decreasing). **O(n²) time.**');
  S(1671, 'Remove the fewest elements so the array becomes a mountain (strictly up then strictly down).',
    '- `[2,1,1,5,6,2,3,1]` → `3`',
    'Compute LIS ending at each index from the left and from the right; the best mountain is `L[i] + R[i] - 1` with both > 1. **O(n log n) time.**');
  S(1964, 'For each position, find the longest obstacle course ending there (non-decreasing heights).',
    '- `[1,2,3,2]` → `[1,2,3,3]`',
    'LIS with `bisect_right` on a tails array; the position gives the length. **O(n log n) time.**');
  S(2111, 'Make an array "K-increasing" (`a[i-k] ≤ a[i]`) with the fewest changes.',
    '- `[5,4,3,2,1]`, `k=1` → `4`',
    'For each of the `k` interleaved subsequences, the cost is its length minus its longest non-decreasing subsequence. **O(n log n) time.**');
  S(2407, 'Find the longest increasing subsequence where adjacent elements differ by at most `k`.',
    '- `[4,2,1,4,3,4,5,8,15]`, `k=3` → `5`',
    'Segment tree over values: `dp[x] = 1 + max(dp[x-k..x-1])`. **O(n log max) time.**');
  S(2563, 'Count pairs `i<j` where `lower ≤ a[i] + a[j] ≤ upper`.',
    '- `[0,1,7,4,4,5]`, `3`, `6` → `6`',
    'Sort; count pairs with sum ≤ upper minus pairs with sum < lower using two pointers. **O(n log n) time.**');
  S(2826, 'Use the fewest changes so an array of 1, 2 and 3s is non-decreasing.',
    '- `[2,1,3,2,1]` → `3`',
    'Answer is `n` minus the longest non-decreasing subsequence. **O(n log n) time.**');

  /* interval-dp */
  S(546, 'Remove same-coloured contiguous boxes for `k²` points each. Maximize the score.',
    '- `[1,3,2,2,2,3,4,3,1]` → `23`',
    'Memoized `dp[l][r][k]` where `k` is the number of boxes equal to `boxes[l]` attached on the left. **O(n⁴) time.**');
  S(741, 'Walk from the top-left to bottom-right and back, picking up cherries (once). Maximize the total.',
    '- `[[0,1,-1],[1,0,-1],[1,1,1]]` → `5`',
    'Treat it as two walkers moving simultaneously: `dp[step][r1][r2]`. **O(n³) time.**');
  S(1000, 'Merge `k` consecutive piles of stones at a time at a cost of their total. Minimum cost to merge all into one pile, or -1.',
    '- `[3,2,4,1]`, `k=2` → `20`',
    'Check `(n-1) mod (k-1) == 0`; interval DP with prefix sums where `dp[i][j][m]` is the cost to form `m` piles. **O(n³ · k) time.**');
  S(1246, 'Remove palindromic subarrays one at a time. Minimum number of moves to remove everything?',
    '- `[1,3,4,1,5]` → `3`',
    'Interval DP: `dp[i][j] = min(1 + dp[i+1][j], dp[i+1][k-1] + dp[k+1][j])` where `a[i] == a[k]`. **O(n³) time.**');
  S(1900, 'In a tournament pairing, find the earliest and latest rounds in which two given players can meet.',
    '- `n=11`, `first=2`, `second=4` → `[3,4]`',
    'Memoized DP over `(players left, positions of the two)` enumerating how many survive from each region. **O(n⁴) time.**');
  S(2463, 'Robots on a line each repair factories with capacity limits. Minimize the total distance moved.',
    '- robots `[0,4,6]`, factories `[[2,2],[6,2]]` → `4`',
    'Sort both; `dp[i][j]` over robots and factories using up to `limit` robots per factory. **O(R · F · limit) time.**');
  S(3040, 'Delete two elements from the start/end each turn only if their sum equals a score. Maximize the number of operations (same score).',
    '- `[3,2,1,2,3,4]` → `3`',
    'Try the three possible first operations to fix the score; interval DP `dp[l][r]` from there. **O(n²) time.**');
  S(3098, 'The power of a subsequence is its smallest absolute difference between any two elements. Sum powers of all length-`k` subsequences (mod 1e9+7).',
    '- `[1,2,3,4]`, `k=3` → `4`',
    'Sort; DP over `(last index, count, current min difference)` using compressed difference values. **O(n³ · k) time.**');
  S(3101, 'Count subarrays in a binary array where no two adjacent elements are equal.',
    '- `[0,1,1,1]` → `5`',
    'Track the current alternating run length; add it for each element. **O(n) time.**');
  S(2478, 'Split a numeric string into `k` parts, each at least `minLength`, starting with a prime digit and ending with a non-prime digit. Count the ways (mod 1e9+7).',
    '- `23542185131`, `k=3`, `minLength=2` → `3`',
    '`dp[j][i]` with prefix sums over valid start positions; only cut at positions where the neighbours satisfy the digit rules. **O(k · n) time.**');

  /* bits */
  S(260, 'Exactly two numbers appear once and the rest appear twice. Find the two with O(1) extra space.',
    '- `[1,2,1,3,2,5]` → `[3,5]`',
    'XOR everything to get `a^b`, take a set bit, and XOR the two groups separately. **O(n) time.**');
  S(397, 'Reduce `n` to 1: halve when even; when odd, add or subtract 1. Minimum steps?',
    '- `7` → `4`',
    'Greedy on bits: for odd `n`, choose `n+1` if `n&3 == 3` (except `n == 3`), else `n-1`. **O(log n) time.**');
  S(461, 'Count the bit positions where two integers differ.',
    '- `1`, `4` → `2`',
    'Popcount of `x ^ y`. **O(1) time.**');
  S(476, 'Flip all bits of a positive integer (without leading zeros).',
    '- `5` → `2`',
    'XOR with a mask of ones of the same bit length. **O(1) time.**');
  S(477, 'Sum the Hamming distance over all pairs of numbers in an array.',
    '- `[4,14,2]` → `6`',
    'For each of 32 bit positions with `c` ones among `n` numbers add `c · (n - c)`. **O(32n) time.**');
  S(693, 'Do the bits of a positive integer alternate?',
    '- `5` → `true`\n- `7` → `false`',
    'Let `x = n ^ (n >> 1)`; `n` alternates iff `x` is all ones, i.e. `x & (x + 1) == 0`. **O(1) time.**');
  S(898, 'Count the distinct values of OR over all contiguous subarrays.',
    '- `[1,1,2]` → `3`',
    'Keep the set of OR values for subarrays ending at each index; it has at most ~32 values. Add and union into a global set. **O(32n) time.**');
  S(1318, 'Count the bit flips needed in `a` and `b` so `a | b == c`.',
    '- `a=2`, `b=6`, `c=5` → `3`',
    'Compare bit by bit: if `c` bit is 1 and both are 0 flip 1; if `c` bit is 0 flip each 1 in `a` or `b`. **O(32) time.**');
  S(1523, 'Count the odd numbers between `low` and `high` inclusive.',
    '- `3`, `7` → `3`',
    'Closed form: `⌊(high + 1) / 2⌋ - ⌊low / 2⌋`. **O(1) time.**');
  S(1707, 'For each query `(x, m)` find the max `x XOR a` over array elements with `a ≤ m`.',
    '- `[0,1,2,3,4]`, `[[3,1],[1,3],[5,6]]` → `[3,3,7]`',
    'Sort numbers and queries by `m`; insert numbers into a binary trie as `m` grows and query the best XOR. **O((n + q) · 30) time.**');
  S(2425, 'Return the XOR of `a ^ b` over all pairs `(a, b)` taken from `nums1` and `nums2`.',
    '- `[2,1,3]`, `[10,2,5,0]` → `13`',
    'Each element of `nums1` appears `len(nums2)` times; so XOR `nums1` if `len(nums2)` is odd, and XOR `nums2` if `len(nums1)` is odd. **O(n + m) time.**');
  S(2429, 'Find the integer `x` with the same set-bit count as `num2` that minimizes `x XOR num1`.',
    '- `num1=3`, `num2=5` → `3`',
    'Match `num1`’s high bits first with ones, then fill remaining ones from the lowest unset bits. **O(32) time.**');

  /* math */
  S(8, 'Implement `atoi`: parse a string to a 32-bit integer, handling whitespace, sign, digits and clamping.',
    '- `   -42` → `-42`\n- `4193 with words` → `4193`',
    'Skip spaces, read sign, accumulate digits, stop at non-digit, clamp to the 32-bit range with overflow checks. **O(n) time.**');
  S(12, 'Convert an integer in `1..3999` to a Roman numeral.',
    '- `1994` → `MCMXCIV`',
    'Greedy over the value table `1000 M, 900 CM, … , 4 IV, 1 I`. **O(1) time.**');
  S(13, 'Convert a Roman numeral to an integer.',
    '- `MCMXCIV` → `1994`',
    'Scan with a value map; subtract a symbol when a larger one follows. **O(n) time.**');
  S(29, 'Divide two integers without `*`, `/` or `%`, truncating toward zero, with 32-bit clamping.',
    '- `10`, `3` → `3`\n- `7`, `-3` → `-2`',
    'Subtract the divisor shifted left as far as possible, accumulating the quotient bits; handle sign and `INT_MIN / -1`. **O(log² n) time.**');
  S(166, 'Return `numerator / denominator` as a string, with repeating decimals in parentheses.',
    '- `1/3` → `0.(3)`\n- `4/333` → `0.(012)`',
    'Long division with a map from remainder to the position in the output; on repeat insert parentheses. **O(denominator) time.**');
  S(263, 'Is `n` an ugly number (prime factors only 2, 3, 5)?',
    '- `6` → `true`\n- `14` → `false`',
    'Divide out 2, 3, 5 and check the remainder is 1. **O(log n) time.**');
  S(372, 'Compute `a^b mod 1337` where `b` is a huge number given as a digit array.',
    '- `a=2`, `b=[1,0]` → `1024`',
    'Process digits: `result = result^10 · a^digit mod 1337`, using fast power. **O(len b · log) time.**');
  S(400, 'Find the `n`-th digit of the sequence `123456789101112…`.',
    '- `11` → `0`',
    'Skip blocks: 9 one-digit, 90 two-digit, etc.; find the number and the digit inside it. **O(log n) time.**');
  S(462, 'Make all elements equal by incrementing or decrementing one element per move. Minimum moves?',
    '- `[1,2,3]` → `2`',
    'Move everyone to the median; sum of absolute differences. **O(n log n) time.**');
  S(1185, 'Return the weekday name for a given day, month, year.',
    '- `31, 8, 2019` → `Saturday`',
    'Count days since a known reference date mod 7, or use Zeller’s congruence. **O(1) time.**');
  S(1578, 'Remove the minimum total time of balloons so no two adjacent balloons share a colour.',
    '- `abaac`, `[1,2,3,4,5]` → `3`',
    'For each run of the same colour, remove all but the most expensive: add `sum - max` of the run. **O(n) time.**');

  /* design-ds */
  S(341, 'Implement an iterator that flattens a nested list of integers.',
    '- `[[1,1],2,[1,1]]` → `1,1,2,1,1`',
    'Stack of iterators (or a pre-flattened list); `hasNext` advances until the top is an integer. **O(1) amortized.**');
  S(382, 'Return a random node’s value from a linked list of unknown length, each equally likely.',
    '- `1→2→3` → each value with probability 1/3',
    'Reservoir sampling: walk the list; replace the pick with node `i` with probability `1/i`. **O(n) per pick, O(1) space.**');
  S(398, 'Pick a random index of a target value in an array with duplicates (uniformly).',
    '- `[1,2,3,3,3]`, target `3` → `2`, `3` or `4`',
    'Reservoir sampling over matching indexes, or map each value to its list of indexes. **O(n) or O(1) per pick.**');
  S(588, 'Design an in-memory file system: `ls`, `mkdir`, `addContentToFile`, `readContentFromFile`.',
    '- mkdir `/a/b/c`, add file, `ls /a/b/c` → file name',
    'A trie of directories; each node is a dir (map of children) or a file (content string). `ls` returns sorted names. **O(path length) per call.**');
  S(707, 'Implement a linked list with `get`, `addAtHead`, `addAtTail`, `addAtIndex`, `deleteAtIndex`.',
    '- add 1, 3, addAtIndex(1, 2), get(1) → `2`',
    'Singly linked list with a dummy head and a size counter. **O(n) per index operation.**');
  S(855, 'Design an exam room where each student sits as far as possible from the closest person (lowest seat on ties); support `seat()` and `leave(p)`.',
    '- seats 10: seat → `0`, `9`, `4`, then leave(4), seat → `4`',
    'Keep a sorted list of occupied seats; compute the best gap among start, end and middle gaps each time. **O(n) per call, O(log n) with a heap.**');
  S(895, 'Design a stack where `pop` removes the most frequent element (most recent on ties).',
    '- push 5, 7, 5, 7, 4, 5 → pop `5`, `7`, `5`, `4`',
    'A map from value to its count and a map from frequency to a stack of values. Track the max frequency. **O(1) per operation.**');
  S(1166, 'Design a file system with `createPath(path, value)` (parent must exist) and `get(path)`.',
    '- create `/a` → `true`; create `/a/b` → `true`; create `/c/d` → `false`',
    'A hash map from full path to value; check the parent path exists. **O(L) per call.**');
  S(1352, 'Design a stream that returns the product of its last `k` numbers.',
    '- add 3, 0, 2, 5, 4; `getProduct(2)` → `20`; `getProduct(4)` → `0`',
    'Keep prefix products and reset on a zero; if `k` exceeds the length since the last zero, return 0. **O(1) per call.**');
  S(1622, 'Design a sequence supporting `append`, `addAll`, `multAll`, and `getIndex` (mod 1e9+7).',
    '- append 2, addAll 3, append 7, multAll 2 → `[10,14]`',
    'Maintain a global multiplier and adder, and store appended values reversed through the modular inverse. **O(log mod) per op.**');
  S(2102, 'Design a tracker for scenic locations that returns the best-ranked location `i` after the `i`-th `get`, with better score and lexicographically smaller name ranking first.',
    '- add (a,3), add (b,2), get → `a`',
    'Two heaps (a max-heap and a min-heap) kept balanced, with the `i`-th best at the boundary. **O(log n) per call.**');
  S(2276, 'Design a set of integers over ranges: `add(left, right)` and `count()` of integers in at least one interval.',
    '- add [2,3], add [7,10], count → `6`',
    'Sorted disjoint-interval structure; merge on add and maintain the total length. **O(log n) amortized.**');
  S(2349, 'Design a number container system: `change(index, number)` and `find(number)` (smallest index holding it).',
    '- change(2,10), change(1,10), find(10) → `1`',
    'Map index → number and number → sorted set (or min-heap with lazy deletion) of indexes. **O(log n) per call.**');

  /* segment-tree */
  S(1157, 'Answer queries `(l, r, threshold)`: the element appearing at least `threshold` times in the range, or -1.',
    '- `[1,1,2,2,1,1]`, `(0,5,4)` → `1`',
    'Boyer–Moore candidate segment tree plus binary search on per-value index lists to verify the count. **O(log n) per query.**');
  S(1649, 'Insert numbers one by one, paying `min(#smaller, #greater)` for each already inserted. Total cost (mod 1e9+7)?',
    '- `[1,5,6,2]` → `1`',
    'A Fenwick tree/segment tree over values to count smaller and greater inserted numbers. **O(n log n) time.**');
  S(3072, 'Distribute elements to two arrays; each goes to the array with more elements greater than it (ties by size, then first array). Return the result.',
    '- `[2,1,3,3]` → `[2,3,1,3]`',
    'Two Fenwick trees over compressed values for `greaterCount`. **O(n log n) time.**');
  S(2569, 'Process updates: flip a range of `nums1`, add `p × sum(nums1)` into `nums2`, and report `sum(nums2)` queries.',
    '- sample → `[3]`',
    'Segment tree with lazy flip counting ones in `nums1`; `sum(nums2) += p · ones`. **O(log n) per op.**');
  S(2286, 'Design a seating system: `gather(k, maxRow)` places `k` people together in a row; `scatter(k, maxRow)` places them anywhere in the first rows.',
    '- sample 2×5 hall → results per call',
    'Segment tree with row minimum, maximum remaining seats, and the sum of free seats for fast lookup and updates. **O(log n) per call.**');
  S(3165, 'After each point update of `nums[pos] = x`, find the max sum of a subsequence with no two adjacent elements; sum the answers (mod 1e9+7).',
    '- `[3,5,9]`, queries `[[1,-2],[0,-3]]` → `21`',
    'Segment tree where each node stores four DP values (first/last element taken or not) and merges them. **O(log n) per update.**');
  S(3187, 'Answer queries for the number of peaks in a subarray and point updates.',
    '- `[3,1,4,2,5]`, queries sample → `[0]`',
    'Fenwick tree over peak indicators; an update changes up to three indexes. A query counts peaks strictly inside `(l, r)`. **O(log n) per call.**');
  S(1521, 'Find the subarray with a bitwise AND closest to a target.',
    '- `[9,12,3,7,15]`, `target=5` → `2`',
    'For each end index keep the distinct AND values of subarrays ending there (at most 30); compare each to the target. **O(30n) time.**');

  /* fenwick */
  S(2426, 'Count pairs `i<j` with `a[i] - a[j] ≤ b[i] - b[j] + diff`.',
    '- `[3,2,5]`, `[2,2,1]`, `diff=1` → `3`',
    'Let `c[i] = a[i] - b[i]`; count pairs with `c[i] ≤ c[j] + diff` with a Fenwick tree over compressed values. **O(n log n) time.**');
  S(2179, 'Count triplets in two permutations that are in the same increasing order in both.',
    '- `[2,0,1,3]`, `[0,1,2,3]` → `1`',
    'Map to positions, then for each middle element count smaller positions before in both orders and larger after, using a Fenwick tree. **O(n log n) time.**');
  S(2519, 'Count indices that are "k-big": at least `k` smaller elements before and at least `k` smaller after.',
    '- `[2,3,6,5,2,3]`, `k=2` → `2`',
    'Two passes with a Fenwick tree over values counting smaller elements on each side. **O(n log n) time.**');
  S(1395, 'Count teams of three soldiers with strictly increasing or decreasing ratings in index order.',
    '- `[2,5,3,4,1]` → `3`',
    'For each middle `j`, count smaller-left × larger-right plus larger-left × smaller-right. Fenwick trees give O(n log n); brute force is O(n²). **O(n²) or O(n log n).**');
  S(1505, 'A digit string can have at most `k` adjacent swaps. Return the smallest number reachable.',
    '- `4321`, `k=4` → `1342`',
    'For each position, choose the smallest digit within reach (cost = its index minus removed digits before it), tracked with a Fenwick tree. **O(10 n log n) time.**');
  S(2659, 'Remove the first element if it is the minimum, else rotate it to the back. Count operations to empty the array.',
    '- `[3,4,-1]` → `5`',
    'Process values in sorted order of position; moving cyclically between positions counts remaining elements via a Fenwick tree. **O(n log n) time.**');
  S(1862, 'Sum `⌊a[i] / a[j]⌋` over all pairs (mod 1e9+7).',
    '- `[2,5,9]` → `10`',
    'Counts array with prefix sums: for each distinct value `v` and multiples `k·v`, add `k × (count in [kv, (k+1)v))`. **O(max log max) time.**');

  /* string-algos */
  S(686, 'How many times must `a` be repeated so that `b` is a substring of it? (-1 if never)',
    '- `abcd`, `cdabcdab` → `3`',
    'Repeat `a` until its length ≥ `|b|`, test; add one more copy and test again. **O(n·m) naive, O(n + m) with KMP.**');
  S(796, 'Can `s` become `goal` by moving some number of leading characters to the end?',
    '- `abcde`, `cdeab` → `true`',
    '`goal` is a rotation of `s` iff lengths match and `goal` is a substring of `s + s`. **O(n) time.**');
  S(1397, 'Count the strings between `s1` and `s2` (inclusive) of length `n` that do not contain `evil` as a substring (mod 1e9+7).',
    '- `n=2`, `aa`, `da`, `b` → `51`',
    'Digit DP with KMP automaton states: `(position, matched length, tightLow, tightHigh)`. **O(n · m · 26) time.**');
  S(1455, 'Return the 1-based index of the first word that starts with a given prefix, or -1.',
    '- `i love eating burger`, `burg` → `4`',
    'Split on spaces and check `startsWith`. **O(n) time.**');
  S(1763, 'Find the longest substring in which every letter appears in both upper and lower case.',
    '- `YazaAay` → `aAa`',
    'Divide and conquer: split on any character whose other case is missing; or check all substrings (n ≤ 100). **O(n²) time.**');
  S(2223, 'The score of each prefix-built string `s_i` is the length of the longest common prefix with the final string `s`. Sum all scores.',
    '- `babab` → `9`',
    'Z-algorithm: sum of all Z-values plus `n`. **O(n) time.**');
  S(2255, 'Count how many words in a list are prefixes of `s`.',
    '- `["a","b","c","ab","bc","abc"]`, `abc` → `3`',
    'Check each word with `s.startsWith(word)`. **O(total length) time.**');
  S(2327, 'On day 1 one person knows a secret; each person tells one new person each day after `delay` days and forgets after `forget` days. Count people who know after `n` days.',
    '- `n=6`, `delay=2`, `forget=4` → `5`',
    'DP over days with a sliding window of "sharers": `new[d] = Σ new[d-forget+1 … d-delay]`. **O(n) time.**');
  S(2430, 'Delete the first `i` letters when they equal the next `i`, or delete the whole string. Max operations to empty it?',
    '- `aaabaab` → `4`',
    '`dp[i] = 1 + max dp[i + k]` where `s[i..i+k)` equals `s[i+k..i+2k)`, checked using an LCP table. **O(n²) time.**');
  S(3008, 'Find indices `i` where `a` starts and some `j` with `b` starting within `k` of it. Return beautiful indices sorted.',
    '- sample → `[16,33]`',
    'Z-function / KMP to find all occurrences of `a` and `b`; check nearby `b` positions with two pointers or binary search. **O(n) time.**');
  S(3031, 'Remove the first `k` chars and append any `k` each second. Minimum seconds to return to the original word?',
    '- `abacaba`, `k=3` → `2`',
    'Find the smallest `t` where the suffix starting at `t·k` equals a prefix, using the Z-function: `z[t·k] ≥ n - t·k`. **O(n) time.**');
  S(3035, 'Swap characters between strings (any positions) any number of times to maximize the number of palindromic strings.',
    '- `["abbb","ba","aa"]` → `3`',
    'Count total character pairs available; fill the shortest words first, each needing `⌊len/2⌋` pairs. **O(n log n) time.**');
  S(3037, 'Find the first position where a pattern occurs in an infinite binary stream read via an API.',
    '- pattern `[1,0,1]`, stream sample → `index`',
    'KMP (or rolling hash) over the stream with the pattern’s failure function. **O(index + m) time.**');
  S(3044, 'In a digit grid, walk in any of 8 directions and form numbers by concatenation. Return the most frequent prime above 10.',
    '- sample → `19`',
    'From each cell and direction, build numbers incrementally, test primality, and count in a map. **O(mn · max(m,n) · 8 · √value) time.**');
  S(3045, 'Count pairs `i<j` where `words[i]` is both a prefix and a suffix of `words[j]`.',
    '- `["a","aba","ababa","aa"]` → `4`',
    'Trie over pairs `(word[k], word[n-1-k])`; count how many earlier words end at each node. **O(total length) time.**');
  S(3095, 'Find the length of the shortest non-empty subarray whose OR is at least `k` (small values).',
    '- `[1,2,3]`, `k=2` → `1`',
    'Check all subarrays (n ≤ 50) accumulating the OR. **O(n²) time.**');
  S(3097, 'Same as above with large input sizes.',
    '- `[1,2,3]`, `k=2` → `1`',
    'Sliding window with a bit-count array: add on the right, remove on the left; recompute the OR from counts. **O(32n) time.**');
  S(3163, 'Compress a string by repeating the longest run of a letter up to 9 characters, writing the count then the letter.',
    '- `aaaaaaaaaaaaaabb` → `9a5a2b`',
    'Walk runs and cap each chunk at 9. **O(n) time.**');
  S(3213, 'Build a target string by appending words at given costs. Return the minimum cost, or -1.',
    '- `abcdef`, words `["abdef","abc","d","def","ef"]`, costs `[100,1,1,10,5]` → `7`',
    '`dp[i]` is the best cost for the first `i` chars; use a trie or Aho–Corasick to find words ending at `i`. **O(n · √total) time.**');

  /* bitmask-dp */
  S(691, 'Cut letters from stickers (unlimited copies) to spell a target. Minimum stickers needed, or -1.',
    '- `["with","example","science"]`, `thehat` → `3`',
    'DP over bitmasks of satisfied target letters; each sticker moves the mask forward. **O(2^n · stickers · n) time.**');
  S(943, 'Find the shortest string that contains every word in a list as a substring.',
    '- `["alex","loves","leetcode"]` → `alexlovesleetcode`',
    'Precompute pairwise overlaps; TSP-style bitmask DP over `(mask, last)`; reconstruct the order. **O(2^n · n²) time.**');
  S(1125, 'Pick the smallest team of people covering all required skills.',
    '- `["java","nodejs","reactjs"]`, people sample → `[0,2]`',
    'DP over bitmasks of skills: `dp[mask] = smallest team set`; update with each person’s mask. **O(2^n · people) time.**');
  S(1349, 'Seat students in a classroom grid with broken seats so nobody can see a neighbour’s paper (left, right, diagonal forward). Maximize students seated.',
    '- sample grid → `4`',
    'Row-by-row bitmask DP checking compatibility with the previous row. **O(m · 4^n) time.**');
  S(1411, 'Count the ways to paint an `n×3` grid with three colours so no neighbours share a colour (mod 1e9+7).',
    '- `1` → `12`',
    'Track patterns with two colours (`aba`) and three colours (`abc`): `a₂ = 3a₁ + 2b₁`, `b₂ = 2a₁ + 2b₁`. **O(n) time.**');
  S(1434, 'Forty types of hats and up to ten people. Count ways each person wears a different hat they like (mod 1e9+7).',
    '- `[[3,4],[4,5],[5]]` → `1`',
    'DP over hats with a bitmask of people already assigned. **O(40 · 2^n · n) time.**');
  S(1494, 'Take at most `k` courses per semester, respecting prerequisites. Min semesters to finish all?',
    '- `n=4`, `[[2,1],[3,1],[1,4]]`, `k=2` → `3`',
    'Bitmask DP: from each mask of finished courses, choose subsets of up to `k` available courses. **O(3^n) time.**');
  S(1723, 'Assign jobs to `k` workers to minimize the maximum workload.',
    '- `[3,2,3]`, `k=3` → `3`',
    'Backtracking with pruning (skip workers with equal load), or bitmask DP over subset sums. **O(k · 3^n) with DP.**');
  S(1815, 'Serve groups donuts in batches of size `b`; a group is happy if its first customer gets a fresh batch. Maximize happy groups.',
    '- `batchSize=3`, `[1,2,3,4,5,6]` → `4`',
    'Reduce group sizes mod `b`; memoized DP over counts of each remainder and the current partial batch. **Exponential in b, small bound.**');
  S(1879, 'Pair elements of two arrays (permutation) to minimize the sum of XORs.',
    '- `[1,2]`, `[2,3]` → `2`',
    'Bitmask DP over which elements of `nums2` are used, with `popcount(mask)` giving the index in `nums1`. **O(2^n · n) time.**');
  S(1986, 'Complete tasks in sessions of at most `sessionTime` hours, each task finished inside one session. Minimum sessions?',
    '- `[1,2,3]`, `sessionTime=3` → `2`',
    'DP over subsets: for each mask, try each last task, tracking `(sessions, time used)` lexicographically. **O(2^n · n) time.**');
  S(2572, 'Count non-empty subsets whose product is square-free (mod 1e9+7).',
    '- `[3,4,4,5]` → `3`',
    'Square-free numbers ≤ 30 map to a mask of the 10 primes; DP over masks, with the number of 1s multiplying by 2^count. **O(30 · 2^10) time.**');
  S(2741, 'Count special permutations where each adjacent pair divides one another (mod 1e9+7).',
    '- `[2,3,6]` → `2`',
    'Bitmask DP over `(mask, last)`. **O(2^n · n²) time.**');
  S(1655, 'Distribute integers with required counts among customers; each customer needs all the same value. Is it possible?',
    '- `[1,2,3,3]`, quantity `[2]` → `true`',
    'Count value frequencies (at most 50 distinct), precompute subset demand sums, then bitmask DP assigning subsets of customers to values. **O(50 · 3^m) time.**');
  S(2172, 'Place numbers into `numSlots` slots (two per slot). Maximize the sum of bitwise ANDs of numbers with their slot numbers.',
    '- `[1,2,3,4,5,6]`, `numSlots=3` → `9`',
    'Ternary-state DP (each slot empty / one / two) over elements. **O(n · 3^slots) time.**');

  /* cp-starter */
  S(887, 'With `k` eggs and `n` floors, find the minimum number of drops needed in the worst case to find the critical floor.',
    '- `k=1`, `n=2` → `2`\n- `k=2`, `n=6` → `3`',
    '`dp[m][k]` = max floors resolved with `m` moves and `k` eggs: `dp[m][k] = dp[m-1][k-1] + dp[m-1][k] + 1`. Increase `m` until it reaches `n`. **O(k log n) time.**');
  S(892, 'Cubes of unit size are stacked on a grid. Compute the surface area of the resulting 3D shape.',
    '- `[[1,2],[3,4]]` → `34`',
    'Each non-empty cell contributes top and bottom `2`; sides contribute `max(0, h - neighbour height)` per direction. **O(mn) time.**');
})();
