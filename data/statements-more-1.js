/* Code Ready: problem statements, extra set 1 (arrays, two pointers, sliding window, prefix sums, stacks).
   Original wording, not LeetCode's text. S(lc, question, examples, approach), all markdown. */
(function () {
  var OR = (window.OR = window.OR || {}), T = (OR.statements = OR.statements || {});
  function S(lc, q, ex, a) { T[lc] = { q: q, ex: ex, a: a }; }

  /* arrays-hashing */
  S(27, 'Remove every copy of a value from an array in place and return how many elements remain. Only the first that many slots matter.',
    '- `[3,2,2,3]`, val `3` → `2`, array starts `[2,2,…]`',
    'Keep a write index. For each element not equal to `val`, copy it to the write index and advance. **O(n) time, O(1) space.**');
  S(189, 'Rotate an array right by `k` places, in place.',
    '- `[1,2,3,4,5,6,7]`, `k=3` → `[5,6,7,1,2,3,4]`',
    'Reduce `k` mod `n`, then reverse the whole array, reverse the first `k`, reverse the rest. **O(n) time, O(1) space.**');
  S(229, 'Return every value that appears more than `⌊n/3⌋` times in an array.',
    '- `[3,2,3]` → `[3]`\n- `[1,2]` → `[1,2]`',
    'At most two values can qualify. Boyer-Moore with two candidates and two counters, then a second pass to verify the counts. **O(n) time, O(1) space.**');
  S(442, 'Every value in an array of length `n` is in `[1, n]` and appears once or twice. Return the ones that appear twice, in O(n) time with no extra space.',
    '- `[4,3,2,7,8,2,3,1]` → `[2,3]`',
    'Use the sign of `a[|x|-1]` as a seen flag. If it is already negative when you visit `x`, `x` is a duplicate. **O(n) time, O(1) extra space.**');
  S(41, 'Find the smallest positive integer missing from an unsorted array in O(n) time and O(1) extra space.',
    '- `[1,2,0]` → `3`\n- `[3,4,-1,1]` → `2`\n- `[7,8,9]` → `1`',
    'The answer is in `[1, n+1]`. Swap each value `v` in `[1,n]` into index `v-1` until it settles, then the first index where `a[i] != i+1` gives the answer. **O(n) time, O(1) space.**');
  S(118, 'Build the first `numRows` rows of Pascal’s triangle.',
    '- `5` → `[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]]`',
    'Each row starts and ends with 1; inner values are the sum of the two values above. **O(n²) time.**');
  S(119, 'Return row `rowIndex` (0-indexed) of Pascal’s triangle using only O(rowIndex) extra space.',
    '- `3` → `[1,3,3,1]`',
    'Keep one row and update it right to left, `row[j] += row[j-1]`, so earlier values are not overwritten. **O(k²) time, O(k) space.**');
  S(31, 'Rearrange a number list into the next lexicographically greater permutation, or the lowest one if none exists. Do it in place.',
    '- `[1,2,3]` → `[1,3,2]`\n- `[3,2,1]` → `[1,2,3]`',
    'Scan from the right for the first `a[i] < a[i+1]`. Swap `a[i]` with the smallest larger value to its right, then reverse the tail. **O(n) time, O(1) space.**');
  S(454, 'Given four arrays of equal length, count the tuples `(i,j,k,l)` with `A[i]+B[j]+C[k]+D[l] = 0`.',
    '- `A=[1,2]`, `B=[-2,-1]`, `C=[-1,2]`, `D=[0,2]` → `2`',
    'Store every `A+B` sum in a hash map with counts, then for each `C+D` add the count of its negation. **O(n²) time and space.**');
  S(381, 'Design a multiset with `insert`, `remove` and `getRandom` all in average O(1). Duplicates are allowed, and `getRandom` picks proportionally to count.',
    '- insert 1, insert 1, insert 2, getRandom → `1` with probability 2/3',
    'Keep a list of values plus a map from value to the set of its indexes. To remove, swap with the last list element, fix both index sets, and pop. **O(1) average per operation.**');
  S(299, 'In a number-guessing game, report how many digits are right and in the right place (bulls) and how many are right but misplaced (cows).',
    '- secret `1807`, guess `7810` → `1A3B`',
    'Count bulls in one pass. For the rest, tally leftover secret digits and match them against leftover guess digits. **O(n) time, O(1) space** (10 digits).');
  S(409, 'Given a string of letters, return the length of the longest palindrome you can build from its letters.',
    '- `abccccdd` → `7` (`dccaccd`)',
    'Count letters. Every pair contributes its full count; if any letter has an odd count, add one for the middle. **O(n) time.**');
  S(290, 'Check whether a string follows a pattern: each pattern letter maps to exactly one word and the reverse.',
    '- `abba`, `dog cat cat dog` → `true`\n- `abba`, `dog cat cat fish` → `false`',
    'Split the words and keep two maps, letter→word and word→letter. Any conflict means `false`. **O(n) time.**');
  S(791, 'Reorder the letters of `s` so they follow the letter order given in `order`. Letters not in `order` can go anywhere.',
    '- `order=cba`, `s=abcd` → `cbad`',
    'Count the letters in `s`, emit them in `order` order using the counts, then append the rest. **O(n) time.**');
  S(350, 'Return the intersection of two arrays, where each value appears as many times as it shows in both.',
    '- `[1,2,2,1]`, `[2,2]` → `[2,2]`',
    'Count one array in a hash map, then walk the other and take a value while its count is positive. Sorting plus two pointers is the low-memory alternative. **O(n + m) time.**');
  S(349, 'Return the distinct values that appear in both of two arrays.',
    '- `[1,2,2,1]`, `[2,2]` → `[2]`',
    'Put one array in a set, walk the other, and collect values found in the set (removing them to avoid repeats). **O(n + m) time.**');
  S(645, 'An array should hold `1..n` once each, but one number was duplicated and another lost. Return `[duplicate, missing]`.',
    '- `[1,2,2,4]` → `[2,3]`',
    'Mark each value by negating `a[|x|-1]`; the already-negative one is the duplicate, the index left positive is the missing value. **O(n) time, O(1) space.**');
  S(697, 'The degree of an array is the highest frequency of any value. Find the shortest subarray with the same degree.',
    '- `[1,2,2,3,1]` → `2`',
    'Record each value’s count, first index and last index. Among values with max count, the answer is the smallest `last - first + 1`. **O(n) time.**');
  S(914, 'Can a deck be split into groups of equal size at least 2, where every card in a group has the same value?',
    '- `[1,2,3,4,4,3,2,1]` → `true`',
    'Count values; the deck works if the GCD of all counts is at least 2. **O(n) time.**');
  S(1002, 'Given a list of words, return the letters that appear in every word, including repeats.',
    '- `["bella","label","roller"]` → `["e","l","l"]`',
    'Keep a 26-slot minimum count across words. Each letter appears min-count times in the answer. **O(total chars) time.**');
  S(1207, 'Do all values in an array have a distinct number of occurrences?',
    '- `[1,2,2,1,1,3]` → `true`\n- `[1,2]` → `false`',
    'Count values, then check that the counts are all different using a set. **O(n) time.**');
  S(1346, 'Is there a pair of different indices `i`, `j` where `arr[i] = 2 * arr[j]`?',
    '- `[10,2,5,3]` → `true`\n- `[3,1,7,11]` → `false`',
    'Scan with a set. For each `x`, check whether `2x` or (`x` even) `x/2` was already seen. Zero needs two copies. **O(n) time.**');
  S(1295, 'Count the numbers in an array that have an even number of digits.',
    '- `[12,345,2,6,7896]` → `2`',
    'For each number, count its digits (string length or repeated division) and tally the even ones. **O(n) time.**');
  S(1394, 'A lucky integer’s value equals its frequency. Return the largest lucky integer, or -1.',
    '- `[2,2,3,4]` → `2`\n- `[1,2,2,3,3,3]` → `3`',
    'Count frequencies and keep the maximum value whose count equals itself. **O(n) time.**');

  /* two-pointers */
  S(61, 'Rotate a linked list to the right by `k` places.',
    '- `1→2→3→4→5`, `k=2` → `4→5→1→2→3`',
    'Find the length and tail, join the tail to the head to form a ring, then cut after node `n - (k mod n)`. **O(n) time, O(1) space.**');
  S(345, 'Reverse only the vowels of a string.',
    '- `hello` → `holle`\n- `leetcode` → `leotcede`',
    'Two pointers from both ends. Move each to the next vowel, swap, and continue until they cross. **O(n) time.**');
  S(360, 'Apply `ax² + bx + c` to every value in a sorted array and return the results sorted.',
    '- `[-4,-2,2,4]`, `a=1,b=3,c=5` → `[3,9,15,33]`',
    'The parabola’s extremes are at the ends of the sorted input. With two pointers, fill the result from the back (if `a ≥ 0`) or from the front (if `a < 0`) by taking the larger or smaller end value. **O(n) time.**');
  S(392, 'Is `s` a subsequence of `t` (letters in order, gaps allowed)?',
    '- `abc`, `ahbgdc` → `true`\n- `axc`, `ahbgdc` → `false`',
    'Walk `t` with one pointer, advancing the pointer in `s` on every match. **O(|t|) time.**');
  S(457, 'Each value in a circular array says how far to jump. Is there a cycle of length above 1 that moves in one direction only?',
    '- `[2,-1,1,2,2]` → `true`',
    'Treat it as a functional graph and run slow/fast pointers from each start, aborting a path when the direction flips or it self-loops. Mark visited nodes as 0. **O(n) time, O(1) space.**');
  S(475, 'Houses and heaters sit on a line. Find the smallest radius so every house is warmed by some heater.',
    '- houses `[1,2,3]`, heaters `[2]` → `1`',
    'Sort both. For each house, the nearest heater is found with a moving pointer (or binary search); the answer is the largest of those distances. **O((n + m) log) time.**');
  S(611, 'Count the triples in an array that can be the sides of a triangle.',
    '- `[2,2,3,4]` → `3`',
    'Sort. Fix the largest side `c` at index `k`, and use two pointers `i<j<k`: if `a[i]+a[j] > a[k]` then all pairs from `i..j-1` with `j` work. **O(n²) time.**');
  S(633, 'Is a non-negative integer `c` equal to `a² + b²` for some integers `a`, `b`?',
    '- `5` → `true` (1+4)\n- `3` → `false`',
    'Two pointers `a=0`, `b=⌊√c⌋`. Compare `a²+b²` to `c` and move the pointer that brings it closer. **O(√c) time.**');
  S(826, 'Jobs have a difficulty and profit; each worker can do any job up to their ability. Maximize total profit when each worker picks one job (jobs can repeat).',
    '- difficulty `[2,4,6,8,10]`, profit `[10,20,30,40,50]`, workers `[4,5,6,7]` → `100`',
    'Sort jobs by difficulty and workers by ability. Sweep with a pointer, tracking the best profit among jobs the current worker can do. **O(n log n) time.**');
  S(908, 'Each element can change by at most `k` in either direction once. What is the smallest possible gap between max and min?',
    '- `[0,10]`, `k=2` → `6`',
    'Raise the min by `k` and lower the max by `k`. The answer is `max(0, max - min - 2k)`. **O(n) time.**');
  S(925, 'Does typing `typed` (with some letters held down too long) possibly produce the name `name`?',
    '- `alex`, `aaleex` → `true`\n- `saeed`, `ssaaedd` → `false`',
    'Two pointers. Each typed letter must match the current name letter or repeat the previous typed letter; at the end the name must be fully consumed. **O(n + m) time.**');
  S(1089, 'Duplicate every zero in an array in place, shifting the rest right and dropping what falls off the end.',
    '- `[1,0,2,3,0,4,5,0]` → `[1,0,0,2,3,0,0,4]`',
    'Count the zeros that will fit, then fill from the back with a write pointer, copying each zero twice. **O(n) time, O(1) space.**');
  S(1099, 'Find the largest sum `a[i] + a[j]` (with `i<j`) that is less than `k`, or -1.',
    '- `[34,23,1,24,75,33,54,8]`, `k=60` → `58`',
    'Sort and use two pointers: if the sum is below `k` record it and move left up, otherwise move right down. **O(n log n) time.**');
  S(1498, 'Count non-empty subsequences whose min plus max is at most `target`. Return the count mod 1e9+7.',
    '- `[3,5,6,7]`, `target=9` → `4`',
    'Sort. For each left end `i` with the largest right end `j` satisfying `a[i]+a[j] ≤ target`, add `2^(j-i)` subsets. Precompute powers of 2. **O(n log n) time.**');
  S(1574, 'Remove the shortest contiguous subarray so that what remains is non-decreasing. Return its length.',
    '- `[1,2,3,10,4,2,3,5]` → `3`',
    'Find the longest sorted prefix and suffix. Then merge with two pointers: for each prefix end `i`, find the earliest suffix start `j` with `a[j] ≥ a[i]`. Minimize `j - i - 1`. **O(n) time.**');
  S(2000, 'Reverse the part of a word from its start up to and including the first occurrence of a given letter.',
    '- `abcdefd`, `d` → `dcbaefd`',
    'Find the first index of the letter and reverse the prefix. If the letter is absent, return the word unchanged. **O(n) time.**');
  S(2105, 'Two people water plants in a row from opposite ends, each with a can of fixed capacity, refilling when they cannot water the next plant. Count refills.',
    '- plants `[2,2,3,3]`, capA `5`, capB `5` → `1`',
    'Simulate with two pointers. When they meet on the same plant, the person with more water left does it, and a refill is needed only if even that is not enough. **O(n) time.**');
  S(2108, 'Return the first string in an array that is a palindrome, or an empty string.',
    '- `["abc","car","ada","racecar","cool"]` → `ada`',
    'Check each word with two pointers moving inwards. **O(total chars) time.**');
  S(2824, 'Count the pairs `i<j` with `nums[i] + nums[j] < target`.',
    '- `[-1,1,2,3,1]`, `target=2` → `3`',
    'Sort and use two pointers. When `a[l]+a[r] < target`, all `r-l` pairs with `l` work; advance `l`, else decrement `r`. **O(n log n) time.**');
  S(259, 'Count triples `i<j<k` whose sum is less than a target.',
    '- `[-2,0,1,3]`, `target=2` → `2`',
    'Sort. Fix `i` and two pointers `l`, `r`: if the sum is small, all `r-l` choices for `r` work, so add them and move `l`. **O(n²) time.**');
  S(532, 'Count the unique pairs `(a, b)` in an array with `|a - b| = k`.',
    '- `[3,1,4,1,5]`, `k=2` → `2`',
    'Count values in a map. For `k>0`, count values `x` where `x+k` exists; for `k=0`, count values appearing at least twice. **O(n) time.**');
  S(581, 'Find the shortest subarray that, once sorted, makes the whole array sorted. Return its length.',
    '- `[2,6,4,8,10,9,15]` → `5`',
    'Scan right to left to find the leftmost point where a smaller value has been passed (against the running min), and left to right for the rightmost where a larger one has been passed (running max). **O(n) time, O(1) space.**');
  S(3194, 'Repeatedly remove the smallest and largest elements, record their average, and return the minimum average over all rounds.',
    '- `[7,8,3,4,15,13,4,1]` → `5.5`',
    'Sort and pair `a[i]` with `a[n-1-i]`, tracking the smallest average. **O(n log n) time.**');

  /* sliding-window */
  S(30, 'Given a string and a list of equal-length words, find the start indexes of substrings that are a concatenation of all words in any order.',
    '- `barfoothefoobarman`, `["foo","bar"]` → `[0,9]`',
    'For each of the `wordLen` offsets, slide a window of whole words, keeping a count map and shrinking when a word has too many copies. **O(n · wordLen) time.**');
  S(159, 'Find the longest substring containing at most two distinct characters.',
    '- `eceba` → `3`',
    'Sliding window with a count map; when more than two distinct characters appear, shrink from the left. **O(n) time.**');
  S(220, 'Is there a pair `i≠j` with `|i - j| ≤ indexDiff` and `|a[i] - a[j]| ≤ valueDiff`?',
    '- `[1,2,3,1]`, `indexDiff=3`, `valueDiff=0` → `true`',
    'Bucket values by `x / (valueDiff+1)`; a window of the last `indexDiff` values keeps at most one per bucket, and neighbouring buckets are checked for close values. **O(n) time.**');
  S(340, 'Find the longest substring with at most `k` distinct characters.',
    '- `eceba`, `k=2` → `3`',
    'Sliding window with a count map; shrink from the left while there are more than `k` distinct characters. **O(n) time.**');
  S(395, 'Find the longest substring in which every character appears at least `k` times.',
    '- `aaabb`, `k=3` → `3`\n- `ababbc`, `k=2` → `5`',
    'Divide and conquer: a character with total count below `k` can never be in the answer, so split on it and recurse. Or run a window for each target distinct-count 1..26. **O(26n) time.**');
  S(480, 'Return the median of every window of size `k` as it slides across an array.',
    '- `[1,3,-1,-3,5,3,6,7]`, `k=3` → `[1,-1,-1,3,5,6]`',
    'Keep two heaps (low max-heap, high min-heap) with lazy deletion, or an ordered multiset. Balance them after each slide. **O(n log k) time.**');
  S(487, 'In a binary array you may flip at most one 0. What is the longest run of 1s?',
    '- `[1,0,1,1,0]` → `4`',
    'Sliding window that allows at most one zero; shrink from the left when a second zero enters. **O(n) time.**');
  S(502, 'You can finish at most `k` projects. Each needs a capital and gives a profit; profits increase your capital. Maximize final capital.',
    '- `k=2`, `w=0`, profits `[1,2,3]`, capital `[0,1,1]` → `4`',
    'Sort projects by capital. Each round, push all newly affordable profits onto a max-heap and take the biggest. **O(n log n) time.**');
  S(1052, 'A shop owner is grumpy at some minutes (customers leave unhappy) but can stay calm for `minutes` consecutive minutes once. Maximize satisfied customers.',
    '- customers `[1,0,1,2,1,1,7,5]`, grumpy `[0,1,0,1,0,1,0,1]`, `minutes=3` → `16`',
    'Always count customers on calm minutes, then slide a window of length `minutes` to find the maximum extra gained from grumpy minutes. **O(n) time.**');
  S(1100, 'Count substrings of length `k` whose characters are all distinct.',
    '- `havefunonleetcode`, `k=5` → `6`',
    'Fixed window with a count map and a "duplicates" counter, or a set of the current window. **O(n) time.**');
  S(1151, 'Given a binary array, find the minimum swaps (any two positions) needed to group all 1s together.',
    '- `[1,0,1,0,1]` → `1`',
    'Let `w` be the total number of 1s. The best window of size `w` is the one with the most 1s; the answer is `w - maxOnes`. **O(n) time.**');
  S(1208, 'Change `s` into `t` letter by letter at a cost of `|s[i] - t[i]|` each. Within a budget, what is the longest substring you can convert?',
    '- `abcd`, `bcdf`, budget `3` → `3`',
    'Sliding window on the per-index cost array, shrinking while the total cost exceeds the budget. **O(n) time.**');
  S(1234, 'A string of `Q W E R` is balanced when each letter appears `n/4` times. Find the shortest substring to replace to balance it.',
    '- `QWER` → `0`\n- `QQWE` → `1`',
    'Sliding window: the letters outside the window must each be at most `n/4`. Shrink the window from the left while that holds, tracking the minimum length. **O(n) time.**');
  S(1343, 'Count subarrays of size `k` whose average is at least `threshold`.',
    '- `[2,2,2,2,5,5,5,8]`, `k=3`, `threshold=4` → `3`',
    'Keep a running window sum and compare to `k · threshold`. **O(n) time.**');
  S(1423, 'You may take `k` cards in total from either end of a row. Maximize the sum.',
    '- `[1,2,3,4,5,6,1]`, `k=3` → `12`',
    'Equivalent to leaving a contiguous middle of length `n-k` with the minimum sum. Slide that window. **O(n) time.**');
  S(1493, 'Delete exactly one element from a binary array. What is the longest run of 1s you can get?',
    '- `[1,1,0,1]` → `3`\n- `[1,1,1]` → `2`',
    'Window with at most one zero; the answer is the window length minus one (the deleted element). **O(n) time.**');
  S(1658, 'Each move removes an element from either end of an array, subtracting it from `x`. Minimum moves to reach exactly zero?',
    '- `[1,1,4,2,3]`, `x=5` → `2`',
    'Find the longest middle subarray summing to `total - x`; the answer is `n` minus its length. **O(n) time.**');
  S(1695, 'Find the largest sum of a subarray that has all distinct values.',
    '- `[4,2,4,5,6]` → `17`',
    'Sliding window with a set; on a duplicate shrink from the left, tracking the running sum. **O(n) time.**');
  S(1876, 'Count substrings of length three that have no repeated letters.',
    '- `xyzzaz` → `1`',
    'Check each window of 3 for three different characters. **O(n) time.**');
  S(2024, 'A test has T/F answers. You may change up to `k` answers to make the longest run of one value. How long can the run be?',
    '- `TTFF`, `k=2` → `4`',
    'Run the window twice, once per letter: keep the count of the other letter at most `k`, shrinking from the left otherwise. **O(n) time.**');
  S(2090, 'For each index `i`, find the average of the elements within radius `k` (or -1 if the window does not fit).',
    '- `[7,4,3,9,1,8,5,2,6]`, `k=3` → `[-1,-1,-1,5,4,4,-1,-1,-1]`',
    'Slide a window of size `2k+1` with a running sum (use 64-bit sums). **O(n) time.**');
  S(2134, 'Like grouping all 1s together, but the array is circular.',
    '- `[0,1,0,1,1,0,0]` → `1`',
    'Let `w` be the number of 1s, double the array (or use modular indexing) and slide a window of size `w`. The answer is `w - maxOnes`. **O(n) time.**');
  S(2379, 'You can recolor white blocks to black. What is the fewest recolors needed to get `k` consecutive black blocks?',
    '- `WBBWWBBWBW`, `k=7` → `3`',
    'Slide a window of size `k` and count the whites in it; the answer is the minimum. **O(n) time.**');
  S(2461, 'Find the maximum sum of any length-`k` subarray whose elements are all distinct, or 0.',
    '- `[1,5,4,2,9,9,9]`, `k=3` → `15`',
    'Fixed window with a count map and a running sum; only compare the sum when the window holds `k` distinct values. **O(n) time.**');
  S(2516, 'From a string of `a`, `b`, `c`, take characters from the left or right ends so you have at least `k` of each. Return the minimum minutes, or -1.',
    '- `aabaaaacaabc`, `k=2` → `8`',
    'Take the longest middle window you can leave, such that the characters outside still have at least `k` of each. Answer is `n` minus that window. **O(n) time.**');

  /* prefix-sums */
  S(325, 'Find the length of the longest subarray whose sum equals `k`.',
    '- `[1,-1,5,-2,3]`, `k=3` → `4`',
    'Prefix sums with a hash map from sum to its first index; for each prefix `s`, look up `s - k`. **O(n) time.**');
  S(370, 'Apply many updates of "add `v` to every index in `[l, r]`" to a zero array and return the final array.',
    '- length `5`, updates `[1,3,2]`,`[2,4,3]`,`[0,2,-2]` → `[-2,0,3,5,3]`',
    'Difference array: add `v` at `l`, subtract it at `r+1`, then take a running sum at the end. **O(n + q) time.**');
  S(437, 'Count the downward paths in a binary tree whose node values sum to `targetSum` (paths need not start at the root).',
    '- tree `[10,5,-3,3,2,null,11,3,-2,null,1]`, `target=8` → `3`',
    'DFS carrying a hash map of prefix sums seen on the current root-to-node path. For each node, add the count of `current - target`, then backtrack. **O(n) time.**');
  S(1310, 'Answer many queries for the XOR of `arr[l..r]`.',
    '- `[1,3,4,8]`, queries `[0,1],[1,2],[0,3],[3,3]` → `[2,7,14,8]`',
    'Prefix XOR array; the answer for `[l, r]` is `px[r+1] ^ px[l]`. **O(n + q) time.**');
  S(1685, 'For each element of a sorted array, return the sum of absolute differences to all other elements.',
    '- `[2,3,5]` → `[4,3,5]`',
    'With prefix sums, the left part contributes `a[i]*i - left` and the right part `right - a[i]*(n-1-i)`. **O(n) time.**');
  S(1732, 'A biker starts at altitude 0 and a gain array gives the net altitude change between points. What is the highest altitude reached?',
    '- `[-5,1,5,0,-7]` → `1`',
    'Running sum, tracking the maximum (starting from 0). **O(n) time.**');
  S(2559, 'For each query `[l, r]`, count the words in that index range that start and end with a vowel.',
    '- `["aba","bcb","ece","aa","e"]`, `[[0,2],[1,4],[1,1]]` → `[2,3,0]`',
    'Build a prefix count of qualifying words, then each query is `pre[r+1] - pre[l]`. **O(n + q) time.**');
  S(2640, 'The conversion array is `a[i] + max(a[0..i])`. The score of a prefix is the sum of its conversion array. Return the score of every prefix.',
    '- `[2,3,7,5,10]` → `[4,10,24,36,56]`',
    'Track the running max and running score together. **O(n) time.**');
  S(2848, 'Cars are parked at integer ranges `[start, end]`. How many integer points are covered by at least one car?',
    '- `[[3,6],[1,5],[4,7]]` → `7`',
    'Since coordinates are small, use a difference array over points (or sort and merge intervals), then count positive points. **O(n + range) time.**');
  S(3152, 'An array is special if every pair of adjacent elements has different parity. Answer queries asking if a subarray `[l, r]` is special.',
    '- `[3,4,1,2,6]`, query `[0,4]` → `false`',
    'Mark each bad adjacent pair, build a prefix sum of bad pairs, and a query is true when the count of bad pairs in `[l, r-1]` is zero. **O(n + q) time.**');
  S(2438, 'The "powers" array of `n` holds the smallest set of powers of two summing to `n`, sorted. Answer product queries over ranges, mod 1e9+7.',
    '- `n=15`, queries `[[0,1],[2,2],[0,3]]` → `[2,4,64]`',
    'Read set bits of `n` to get the exponents, then for each query multiply directly (at most about 30 elements) or use prefix exponent sums with fast power. **O(q · 30) time.**');
  S(1314, 'Build a matrix where each cell is the sum of all cells within `k` rows and columns of it.',
    '- `[[1,2,3],[4,5,6],[7,8,9]]`, `k=1` → `[[12,21,16],[27,45,33],[24,39,28]]`',
    '2D prefix sums; each answer is an inclusion–exclusion over a clamped rectangle. **O(m·n) time.**');
  S(848, 'Shift the first `shifts[i]+1` letters of a string forward by `shifts[i]` for each `i` (wrapping z to a). Return the result.',
    '- `abc`, `[3,5,9]` → `rpl`',
    'Letter `i` is shifted by the suffix sum of `shifts` from `i`. Compute suffix sums mod 26 from the right. **O(n) time.**');
  S(1043, 'Split an array into subarrays of length at most `k`; each subarray becomes its max value repeated. Maximize the total.',
    '- `[1,15,7,9,2,5,10]`, `k=3` → `84`',
    '`dp[i]` is the best for the first `i` elements; try each last-block length `1..k`, using the running max in the block. **O(n·k) time.**');

  /* kadane */
  S(1746, 'You must square exactly one element of an array. What is the maximum subarray sum afterwards?',
    '- `[2,-1,-4,-3]` → `17`',
    'Kadane with two states: best ending here with no square yet, and best ending here with the square already used. **O(n) time, O(1) space.**');
  S(1262, 'Find the maximum sum of elements that is divisible by three.',
    '- `[3,6,5,1,8]` → `18`',
    'Track the best sum for each remainder 0, 1, 2; update each state with each number. **O(n) time.**');
  S(265, 'Paint a row of houses, each with `k` colour costs, no two neighbours the same colour. Minimize total cost.',
    '- costs `[[1,5,3],[2,9,4]]` → `5`',
    'DP per house keeping the smallest and second-smallest previous costs, so each colour uses the best different previous colour. **O(n·k) time.**');
  S(1432, 'Replace every digit `x` in a number with `y` (twice, independently) to get a max and a min. Return `max - min`, with no leading zeros allowed.',
    '- `555` → `888`\n- `9` → `8`',
    'For the max, replace the first non-9 digit with 9. For the min, replace the first digit with 1 if it is not 1; otherwise replace the first later digit that is not 0 or 1 with 0. **O(digits) time.**');

  /* stacks */
  S(224, 'Evaluate an arithmetic string with `+`, `-`, parentheses and spaces.',
    '- `(1+(4+5+2)-3)+(6+8)` → `23`',
    'Walk the string keeping a running result and a sign. On `(` push the result and sign; on `)` pop and combine. **O(n) time.**');
  S(316, 'Remove duplicate letters so each appears once, and the result is the smallest lexicographically.',
    '- `bcabc` → `abc`\n- `cbacdcbc` → `acdb`',
    'Monotonic stack with last-occurrence indexes: pop larger letters if they appear again later, skip letters already on the stack. **O(n) time.**');
  S(331, 'Is a comma-separated preorder string with `#` for nulls a valid serialization of a binary tree?',
    '- `9,3,4,#,#,1,#,#,2,#,6,#,#` → `true`',
    'Count open slots: start at 1; each token uses one slot, and a non-null adds two. Slots must never hit zero before the end and end at zero. **O(n) time.**');
  S(385, 'Parse a string like `[123,[456,[789]]]` into a nested list structure.',
    '- `324` → integer 324\n- `[123,[456,[789]]]` → nested list',
    'Use a stack of lists. On `[` push a new list, on digits parse a number into the top list, on `]` pop and attach to the parent. **O(n) time.**');
  S(636, 'Given start/end logs of function calls on one CPU, compute each function’s exclusive time.',
    '- `["0:start:0","1:start:2","1:end:5","0:end:6"]`, `n=2` → `[3,4]`',
    'Stack of running functions. On each event add elapsed time to the top function, and charge a finished call’s duration to its parent’s pause. **O(n) time.**');
  S(856, 'Score a balanced parentheses string: `()` is 1, `AB` is `A+B`, `(A)` is `2*A`.',
    '- `(())` → `2`\n- `()()` → `2`',
    'Stack of scores. On `(` push 0; on `)` pop `v` and add `max(2v, 1)` to the new top. **O(n) time.**');
  S(880, 'A string is expanded by repeating letters and digits (digit `d` repeats the current tape `d` times). Return the `k`-th character of the final tape.',
    '- `leet2code3`, `k=10` → `o`',
    'Compute the full length, then walk backwards: reduce `k` mod the current length on digits, divide the length by the digit, and stop when `k` is 0 on a letter. **O(n) time.**');
  S(921, 'Count the minimum insertions needed to make a parentheses string valid.',
    '- `())` → `1`\n- `(((` → `3`',
    'Track the open count; an unmatched `)` adds one insertion. Answer is insertions plus leftover opens. **O(n) time.**');
  S(946, 'Given the order values are pushed and an order they are popped, could a valid stack produce the pop order?',
    '- push `[1,2,3,4,5]`, pop `[4,5,3,2,1]` → `true`',
    'Simulate: push each value, then pop while the top equals the next expected pop. At the end the stack must be empty. **O(n) time.**');
  S(1021, 'Remove the outermost parentheses of every primitive part of a valid string.',
    '- `(()())(())` → `()()()`',
    'Track depth. Emit `(` only when depth is above 0 before increment, and `)` only when depth is above 0 after decrement. **O(n) time.**');
  S(1190, 'Reverse the text inside each pair of parentheses, from the innermost out, and drop the brackets.',
    '- `(u(love)i)` → `iloveu`',
    'Stack of partial strings. On `(` push; on `)` reverse the current piece and append to the popped one. Or precompute bracket pairs and walk with direction flips. **O(n²) worst, O(n) with pairs.**');
  S(1381, 'Design a stack of max size with `push`, `pop` and `increment(k, val)` that adds `val` to the bottom `k` elements.',
    '- push 1, push 2, increment(2, 100), pop → `102`',
    'Keep a lazy `inc` array: `increment` adds to `inc[min(k, size) - 1]`; on `pop`, add `inc[top]` to the value and push it down to `inc[top-1]`. **O(1) per operation.**');
  S(1472, 'Design a browser history with `visit(url)`, `back(steps)` and `forward(steps)`.',
    '- visit a, visit b, back 1 → `a`, forward 1 → `b`',
    'An array of pages and a current index. `visit` truncates everything after the index and appends; `back` and `forward` clamp the index. **O(1) per move.**');
  S(1544, 'Remove adjacent pairs of the same letter in opposite cases (like `aA`) until none remain.',
    '- `leEeetcode` → `leetcode`',
    'Stack: if the top and current letters are the same letter in different cases (difference of 32), pop; otherwise push. **O(n) time.**');
  S(1598, 'Folder logs use `../` (up), `./` (stay) and `x/` (into a folder). How many operations to get back to the main folder?',
    '- `["d1/","d2/","../","d21/","./"]` → `2`',
    'Track the depth: `../` decreases it (not below 0), `./` does nothing, anything else increases it. **O(n) time.**');
  S(1614, 'Return the maximum nesting depth of parentheses in a valid expression string.',
    '- `(1+(2*3)+((8)/4))+1` → `3`',
    'Keep a counter, tracking its maximum. **O(n) time.**');
  S(1717, 'Removing `ab` scores `x` and removing `ba` scores `y`. Remove substrings repeatedly to maximize the score.',
    '- `cdbcbbaaabab`, `x=4`, `y=5` → `19`',
    'Greedy: remove the higher-value pair first with a stack, then the other pair from what remains. **O(n) time.**');
  S(2390, 'Each `*` removes the closest non-star letter to its left. Return the final string.',
    '- `leet**cod*e` → `lecoe`',
    'Stack: push letters, pop on `*`. **O(n) time.**');
  S(2434, 'Move letters from `s` to a stack `t` and pop from `t` to write the output. What is the lexicographically smallest output?',
    '- `bac` → `abc`',
    'Greedy with suffix minimums: pop from the stack while its top is not larger than the smallest remaining letter in `s`. **O(n) time.**');
  S(32, 'Find the length of the longest valid (well-formed) parentheses substring.',
    '- `)()())` → `4`',
    'Stack of indexes with a base `-1`. On `)` pop; if the stack is empty push the index as a new base, otherwise the length is `i - top`. **O(n) time.**');
})();
