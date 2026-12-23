(function () {
  var OR = (window.OR = window.OR || {}); OR.qa = OR.qa || [];
  /* Gap fill for the Algorithms learning path: classic algorithms the catalog did not have yet.
     E(fullId, title, questions, tags, answer, python, check, more, cost, see, cat?) */
  function E(id, title, q, tags, a, py, check, more, cx, see, cat) {
    var e = { id: id, title: title, q: q, tags: tags, a: a, code: { py: py }, check: check };
    if (more) e.more = more; if (cx) e.cx = cx; if (see) e.see = see; if (cat) e.cat = cat;
    OR.qa.push(e);
  }
  // L(id, js, checkJs, java, cpp): adds the JavaScript, Java and C++ versions to an entry above. Java and C++ are compiled and run by tools/check_path_langs.js.
  function L(id, js, checkJs, java, cpp) {
    var e = OR.qa.filter(function (x) { return x.id === id; })[0];
    if (!e) throw new Error('no entry ' + id);
    e.code.js = js; e.checkJs = checkJs; e.code.java = java; e.code.cpp = cpp;
  }
  var BS = ['#/topic/binary-search', '#/cheatsheets/patterns'], SO = ['#/topic/sorting', '#/cheatsheets/sorting'], LL = ['#/topic/linked-lists'], ST = ['#/topic/stacks', '#/topic/monotonic'],
    TR = ['#/topic/trees'], GR = ['#/topic/graphs', '#/cheatsheets/graphs'], DP = ['#/topic/dp-1d', '#/cheatsheets/dp-catalog'], BT = ['#/topic/backtracking'], GD = ['#/topic/greedy'];

  /* ---- searching and sorting ---- */
  E('al-jump-search', 'Jump search',
    ['what is jump search', 'jump search in python', 'implement jump search', 'jump search vs binary search', 'jump search sqrt n block', 'when to use jump search'],
    'jump search sqrt n blocks sorted array linear search step',
    'Jump search skips through a sorted array in blocks of about `sqrt(n)`, then does a linear scan inside the one block that can hold the target. It does about `2*sqrt(n)` comparisons: slower than binary search, but it only moves forward, which suits media where going backwards is costly.',
    `from math import isqrt

def jump_search(a, target):
    n = len(a)
    if n == 0:
        return -1
    step = max(1, isqrt(n))
    prev = 0
    while prev < n and a[min(prev + step, n) - 1] < target:
        prev += step                      # the whole block is below the target
    for i in range(prev, min(prev + step, n)):
        if a[i] == target:
            return i
    return -1

print(jump_search([1, 3, 5, 7, 9, 11, 13], 11))   # 5`,
    `a = list(range(0, 100, 3))
assert all(jump_search(a, x) == i for i, x in enumerate(a))
assert jump_search(a, 4) == -1 and jump_search([], 1) == -1 and jump_search([5], 5) == 0 and jump_search(a, 1000) == -1`,
    '- The array must be sorted. The block size `sqrt(n)` balances the number of jumps against the length of the final scan.\n- Binary search is faster (`O(log n)`); choose jump search only when backward jumps are expensive.\n- Common mistake: forgetting to clamp the block end to `n`.',
    'Time O(sqrt n), space O(1)', BS);

  E('al-interpolation-search', 'Interpolation search',
    ['what is interpolation search', 'interpolation search in python', 'implement interpolation search', 'interpolation search vs binary search', 'search like looking up a name in a phone book', 'interpolation search worst case'],
    'interpolation search uniform distribution probe position sorted array phone book',
    'Interpolation search guesses where the target should be from its value, like opening a phone book near the right letter: `pos = lo + (target - a[lo]) * (hi - lo) / (a[hi] - a[lo])`. On evenly spread numbers it needs about `log log n` probes, but skewed data can degrade it to `O(n)`.',
    `def interpolation_search(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi and a[lo] <= target <= a[hi]:
        if a[hi] == a[lo]:
            return lo if a[lo] == target else -1
        pos = lo + (target - a[lo]) * (hi - lo) // (a[hi] - a[lo])
        if a[pos] == target:
            return pos
        if a[pos] < target:
            lo = pos + 1
        else:
            hi = pos - 1
    return -1

print(interpolation_search([10, 20, 30, 40, 50], 40))   # 3`,
    `a = list(range(0, 200, 4))
assert all(interpolation_search(a, x) == i for i, x in enumerate(a))
assert interpolation_search(a, 3) == -1 and interpolation_search([], 1) == -1 and interpolation_search([7, 7, 7], 7) == 0
b = [1, 2, 4, 8, 16, 32, 64, 128, 1000000]
assert all(interpolation_search(b, x) == i for i, x in enumerate(b))`,
    '- It assumes values grow roughly linearly with position. Exponentially growing data (powers of two) makes it crawl.\n- The guard `a[lo] <= target <= a[hi]` prevents a division by zero and an out-of-range probe.\n- Safer general choice: binary search.',
    'Average O(log log n) on uniform data; worst case O(n)', BS);

  E('al-exponential-search', 'Exponential (galloping) search',
    ['what is exponential search', 'galloping search', 'exponential search in python', 'search a sorted array of unknown size', 'exponential search vs binary search', 'implement exponential search'],
    'exponential search galloping doubling bound unbounded sorted array binary search',
    'Exponential search doubles an index `1, 2, 4, 8, ...` until it passes the target, then binary searches the last range. It works when the array has no known length (or the target is near the front) and costs `O(log i)` where `i` is the answer position.',
    `from bisect import bisect_left

def exponential_search(a, target):
    n = len(a)
    if n == 0:
        return -1
    if a[0] == target:
        return 0
    bound = 1
    while bound < n and a[bound] < target:
        bound *= 2                         # gallop outward
    lo, hi = bound // 2, min(bound + 1, n)
    i = bisect_left(a, target, lo, hi)
    return i if i < n and a[i] == target else -1

print(exponential_search([2, 3, 5, 8, 13, 21, 34], 13))   # 4`,
    `a = list(range(1, 300, 3))
assert all(exponential_search(a, x) == i for i, x in enumerate(a))
assert exponential_search(a, 2) == -1 and exponential_search([], 3) == -1 and exponential_search([4], 4) == 0 and exponential_search(a, 10 ** 6) == -1`,
    '- Used inside systems that read from a stream or a paged file whose length is unknown.\n- The final binary search runs on `[bound/2, bound]`, so the whole thing is two `O(log i)` phases.\n- If the length is known and the target is anywhere, plain binary search is simpler.',
    'Time O(log i) where i is the answer position, space O(1)', BS);

  E('al-comb-sort', 'Comb sort',
    ['what is comb sort', 'comb sort in python', 'implement comb sort', 'comb sort vs bubble sort', 'shrink factor 1.3 gap sort', 'improve bubble sort with gaps'],
    'comb sort gap shrink factor bubble sort improvement turtles inversions',
    'Comb sort is bubble sort with a shrinking gap. It first compares elements far apart (gap about `n/1.3`) so small values near the end (“turtles”) jump forward quickly, then shrinks the gap to 1. Usually far faster than bubble sort, but still not guaranteed `O(n log n)`.',
    `def comb_sort(a):
    a = list(a)
    gap, swapped = len(a), True
    while gap > 1 or swapped:
        gap = max(1, int(gap / 1.3))
        swapped = False
        for i in range(len(a) - gap):
            if a[i] > a[i + gap]:
                a[i], a[i + gap] = a[i + gap], a[i]
                swapped = True
    return a

print(comb_sort([8, 4, 1, 56, 3, -44, 23, -6, 28, 0]))`,
    `import random
for _ in range(200):
    x = [random.randint(-50, 50) for _ in range(random.randint(0, 40))]
    assert comb_sort(x) == sorted(x)`,
    '- The shrink factor 1.3 comes from experiments; the idea is the same as Shell sort with a gap sequence.\n- Not stable and rarely the best choice, but it is a tidy lesson in why distance matters for sorting.\n- Prefer merge sort, quicksort or the built-in sort in real code.',
    'Average about O(n log n) in practice, worst case O(n^2); space O(1)', SO);

  E('al-cocktail-sort', 'Cocktail shaker sort',
    ['what is cocktail shaker sort', 'bidirectional bubble sort', 'cocktail sort in python', 'implement cocktail sort', 'cocktail shaker vs bubble sort', 'shaker sort'],
    'cocktail shaker sort bidirectional bubble sort both directions stable',
    'Cocktail shaker sort is bubble sort that alternates direction: a left-to-right pass pushes the largest value to the end, then a right-to-left pass pulls the smallest to the front. It fixes bubble sort’s slowness with small values near the end, but is still `O(n^2)`.',
    `def cocktail_sort(a):
    a = list(a)
    lo, hi, swapped = 0, len(a) - 1, True
    while swapped and lo < hi:
        swapped = False
        for i in range(lo, hi):              # forward: bubble the max up
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                swapped = True
        hi -= 1
        for i in range(hi, lo, -1):          # backward: bubble the min down
            if a[i - 1] > a[i]:
                a[i - 1], a[i] = a[i], a[i - 1]
                swapped = True
        lo += 1
    return a

print(cocktail_sort([5, 1, 4, 2, 8, 0]))   # [0, 1, 2, 4, 5, 8]`,
    `import random
for _ in range(200):
    x = [random.randint(-9, 9) for _ in range(random.randint(0, 30))]
    assert cocktail_sort(x) == sorted(x)`,
    '- It is stable (equal items never swap past each other).\n- Best case `O(n)` on sorted input thanks to the `swapped` flag.\n- For teaching: shows how one fix (two directions) removes one weakness but not the quadratic bound.',
    'Time O(n^2) worst and average, O(n) best; space O(1)', SO);

  E('al-merge-k-sorted', 'Merge k sorted lists with a heap',
    ['how to merge k sorted lists', 'merge k sorted arrays python', 'k way merge with a heap', 'merge k sorted linked lists', 'heapq.merge', 'external sort k-way merge'],
    'merge k sorted lists arrays heap k-way merge heapq priority queue external sort',
    'Put the first element of each list in a min-heap together with its list and index. Repeatedly pop the smallest, output it, and push the next element from the same list. With `N` total items and `k` lists this takes `O(N log k)` time. Python’s `heapq.merge` does exactly this lazily.',
    `import heapq

def merge_k(lists):
    heap = [(lst[0], i, 0) for i, lst in enumerate(lists) if lst]
    heapq.heapify(heap)
    out = []
    while heap:
        val, i, j = heapq.heappop(heap)
        out.append(val)
        if j + 1 < len(lists[i]):
            heapq.heappush(heap, (lists[i][j + 1], i, j + 1))
    return out

print(merge_k([[1, 4, 7], [2, 5], [3, 6, 9]]))   # [1, 2, 3, 4, 5, 6, 7, 9]`,
    `import random, heapq
for _ in range(100):
    L = [sorted(random.randint(0, 20) for _ in range(random.randint(0, 6))) for _ in range(random.randint(0, 6))]
    assert merge_k(L) == sorted(x for l in L for x in l) == list(heapq.merge(*L))
assert merge_k([]) == [] and merge_k([[], []]) == []`,
    '- The tuple `(value, list index, position)` breaks ties without comparing lists.\n- Alternative: merge lists pairwise in a tree (divide and conquer), also `O(N log k)`.\n- This is the core of external merge sort for data bigger than memory.',
    'Time O(N log k), space O(k)', ['#/topic/heaps', '#/topic/linked-lists']);

  /* ---- linked lists ---- */
  E('ds-ll-add-two-numbers', 'Add two numbers stored in linked lists',
    ['add two numbers linked list', 'add two numbers leetcode 2', 'sum of two numbers as linked lists', 'linked list addition with carry', 'digits stored in reverse order list add', 'add two numbers python'],
    'add two numbers linked list carry digits reverse order dummy head sum lists',
    'Walk both lists together, adding the two digits and the carry. Write `sum % 10` into a new node and keep `sum // 10` as the next carry. A dummy head makes appending simple, and the loop continues while either list or the carry is non-zero.',
    `class Node:
    def __init__(self, val=0, nxt=None):
        self.val, self.next = val, nxt

def from_list(xs):
    head = cur = Node()
    for x in xs:
        cur.next = Node(x)
        cur = cur.next
    return head.next

def to_list(node):
    out = []
    while node:
        out.append(node.val)
        node = node.next
    return out

def add_two(a, b):                      # digits stored least significant first
    dummy = cur = Node()
    carry = 0
    while a or b or carry:
        s = carry + (a.val if a else 0) + (b.val if b else 0)
        carry, digit = divmod(s, 10)
        cur.next = Node(digit)
        cur = cur.next
        a = a.next if a else None
        b = b.next if b else None
    return dummy.next

print(to_list(add_two(from_list([2, 4, 3]), from_list([5, 6, 4]))))   # [7, 0, 8]`,
    `def num(xs): return sum(d * 10 ** i for i, d in enumerate(xs))
import random
for _ in range(100):
    x = [random.randint(0, 9) for _ in range(random.randint(1, 8))]
    y = [random.randint(0, 9) for _ in range(random.randint(1, 8))]
    assert num(to_list(add_two(from_list(x), from_list(y)))) == num(x) + num(y)
assert to_list(add_two(from_list([9, 9]), from_list([1]))) == [0, 0, 1]`,
    '- Do not forget the final carry (999 + 1 needs a new node).\n- If digits are stored most significant first, reverse the lists first or use stacks.\n- It is the same algorithm as grade-school addition.',
    'Time O(max(m, n)), space O(max(m, n)) for the result', LL);

  E('ds-ll-swap-pairs', 'Swap nodes in pairs in a linked list',
    ['swap nodes in pairs', 'swap every two adjacent nodes linked list', 'linked list swap pairs python', 'leetcode 24 swap nodes in pairs', 'swap linked list nodes without changing values', 'pairwise swap linked list'],
    'swap nodes in pairs linked list adjacent pointers dummy head relink',
    'Keep a `prev` pointer before each pair. For the pair `a -> b`, relink so `prev -> b -> a -> next`, then move `prev` to `a`. A dummy head handles the first pair uniformly, and an odd last node is left alone.',
    `class Node:
    def __init__(self, val=0, nxt=None):
        self.val, self.next = val, nxt

def from_list(xs):
    head = cur = Node()
    for x in xs:
        cur.next = Node(x)
        cur = cur.next
    return head.next

def to_list(n):
    out = []
    while n:
        out.append(n.val)
        n = n.next
    return out

def swap_pairs(head):
    dummy = prev = Node(0, head)
    while prev.next and prev.next.next:
        a, b = prev.next, prev.next.next
        a.next, b.next, prev.next = b.next, a, b     # prev -> b -> a -> rest
        prev = a
    return dummy.next

print(to_list(swap_pairs(from_list([1, 2, 3, 4, 5]))))   # [2, 1, 4, 3, 5]`,
    `assert to_list(swap_pairs(from_list([]))) == []
assert to_list(swap_pairs(from_list([1]))) == [1]
assert to_list(swap_pairs(from_list([1, 2]))) == [2, 1]
assert to_list(swap_pairs(from_list([1, 2, 3, 4]))) == [2, 1, 4, 3]
assert to_list(swap_pairs(from_list(list(range(7))))) == [1, 0, 3, 2, 5, 4, 6]`,
    '- Swap the nodes, not the values (the values may be owned elsewhere, and interviewers ask for this).\n- The tuple assignment evaluates the right side first, so the three pointer updates are safe in one line.\n- Generalises to reversing groups of `k`.',
    'Time O(n), space O(1)', LL);

  E('ds-ll-reverse-k-group', 'Reverse nodes in k-group in a linked list',
    ['reverse nodes in k group', 'reverse linked list in groups of k', 'k group reversal python', 'leetcode 25 reverse nodes in k-group', 'reverse every k nodes linked list', 'reverse in blocks of k'],
    'reverse nodes k group linked list reverse in blocks k dummy head leftover',
    'For each block, first check that `k` nodes remain; if so, reverse exactly those `k` nodes in place and reconnect them to the node before and after. A final block shorter than `k` stays as it is. Use a dummy head and walk group by group.',
    `class Node:
    def __init__(self, val=0, nxt=None):
        self.val, self.next = val, nxt

def from_list(xs):
    head = cur = Node()
    for x in xs:
        cur.next = Node(x)
        cur = cur.next
    return head.next

def to_list(n):
    out = []
    while n:
        out.append(n.val)
        n = n.next
    return out

def reverse_k_group(head, k):
    dummy = group_prev = Node(0, head)
    while True:
        kth = group_prev
        for _ in range(k):                 # is there a full group of k left?
            kth = kth.next
            if not kth:
                return dummy.next
        group_next = kth.next
        prev, cur = group_next, group_prev.next
        while cur is not group_next:       # reverse the k nodes
            cur.next, prev, cur = prev, cur, cur.next
        first = group_prev.next            # old first becomes the group's tail
        group_prev.next = kth
        group_prev = first

print(to_list(reverse_k_group(from_list([1, 2, 3, 4, 5]), 2)))   # [2, 1, 4, 3, 5]`,
    `def ref(xs, k):
    out = []
    for i in range(0, len(xs), k):
        g = xs[i:i + k]
        out += g[::-1] if len(g) == k else g
    return out
for n in range(0, 12):
    for k in range(1, 6):
        xs = list(range(n))
        assert to_list(reverse_k_group(from_list(xs), k)) == ref(xs, k), (n, k)`,
    '- Count `k` nodes before reversing, otherwise the short last group would also be reversed.\n- Each reversed group needs three reconnections: the previous group’s tail, the group itself, the next group’s head.\n- With `k = 2` this is “swap nodes in pairs”.',
    'Time O(n), space O(1)', LL);

  E('ds-ll-rotate-list', 'Rotate a linked list to the right by k places',
    ['rotate list by k', 'rotate linked list right', 'leetcode 61 rotate list', 'rotate a linked list python', 'move last k nodes to the front', 'rotate list circular trick'],
    'rotate list linked list k places right circular tail head length mod',
    'Find the length `n` and the tail, close the list into a ring, then walk `n - k % n` steps from the head to find the new tail, and cut the ring after it. The node after the cut is the new head.',
    `class Node:
    def __init__(self, val=0, nxt=None):
        self.val, self.next = val, nxt

def from_list(xs):
    head = cur = Node()
    for x in xs:
        cur.next = Node(x)
        cur = cur.next
    return head.next

def to_list(n):
    out = []
    while n:
        out.append(n.val)
        n = n.next
    return out

def rotate_right(head, k):
    if not head or not head.next:
        return head
    n, tail = 1, head
    while tail.next:
        tail = tail.next
        n += 1
    k %= n
    if k == 0:
        return head
    tail.next = head                        # make a ring
    new_tail = head
    for _ in range(n - k - 1):
        new_tail = new_tail.next
    new_head, new_tail.next = new_tail.next, None
    return new_head

print(to_list(rotate_right(from_list([1, 2, 3, 4, 5]), 2)))   # [4, 5, 1, 2, 3]`,
    `for n in range(0, 9):
    for k in range(0, 20):
        xs = list(range(n))
        exp = xs[-(k % n):] + xs[:-(k % n)] if n and k % n else xs
        assert to_list(rotate_right(from_list(xs), k)) == exp, (n, k)`,
    '- Reduce `k` modulo the length first; rotating by `n` is a no-op.\n- The ring trick avoids a second pass of pointer surgery.\n- Check the empty and one-node cases before touching `tail.next`.',
    'Time O(n), space O(1)', LL);

  E('ds-ll-sort-list', 'Sort a linked list with merge sort',
    ['sort a linked list', 'merge sort linked list', 'sort list in o(n log n) with o(1) extra space', 'leetcode 148 sort list', 'sort linked list python', 'why merge sort for linked lists'],
    'sort linked list merge sort slow fast pointers split merge two sorted lists',
    'Merge sort suits linked lists: split at the middle with slow/fast pointers, sort each half recursively, and merge the two sorted lists by relinking nodes. No random access is needed and merging uses no extra array, giving `O(n log n)` time.',
    `class Node:
    def __init__(self, val=0, nxt=None):
        self.val, self.next = val, nxt

def from_list(xs):
    head = cur = Node()
    for x in xs:
        cur.next = Node(x)
        cur = cur.next
    return head.next

def to_list(n):
    out = []
    while n:
        out.append(n.val)
        n = n.next
    return out

def merge(a, b):
    dummy = tail = Node()
    while a and b:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next

def sort_list(head):
    if not head or not head.next:
        return head
    slow, fast = head, head.next
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    mid, slow.next = slow.next, None           # cut into two halves
    return merge(sort_list(head), sort_list(mid))

print(to_list(sort_list(from_list([4, 2, 1, 3]))))   # [1, 2, 3, 4]`,
    `import random
for _ in range(100):
    xs = [random.randint(-20, 20) for _ in range(random.randint(0, 30))]
    assert to_list(sort_list(from_list(xs))) == sorted(xs)`,
    '- Start `fast` one step ahead so even-length lists split evenly (otherwise the recursion can loop forever on two nodes).\n- Recursion depth is `O(log n)`; a bottom-up version gets true `O(1)` extra space.\n- Quicksort and heap sort are awkward on linked lists because they need indexing.',
    'Time O(n log n), space O(log n) recursion', LL);

  /* ---- stacks and queues ---- */
  E('ds-stack-largest-rectangle', 'Largest rectangle in a histogram (monotonic stack)',
    ['largest rectangle in histogram', 'histogram largest area stack', 'leetcode 84 largest rectangle', 'monotonic stack largest rectangle', 'maximal rectangle histogram python', 'largest rectangle in histogram o(n)'],
    'largest rectangle histogram monotonic stack increasing heights area width left right smaller',
    'Keep a stack of bar indices with increasing heights. When a shorter bar arrives, pop taller bars: each popped bar is the minimum of a rectangle whose width runs from the new stack top to the current index. A sentinel bar of height 0 at the end flushes the stack.',
    `def largest_rectangle(heights):
    stack, best = [], 0                      # stack of indices, heights increasing
    for i, h in enumerate(heights + [0]):    # sentinel 0 pops everything
        while stack and heights[stack[-1]] >= h:
            height = heights[stack.pop()]
            left = stack[-1] if stack else -1
            best = max(best, height * (i - left - 1))
        stack.append(i)
    return best

print(largest_rectangle([2, 1, 5, 6, 2, 3]))   # 10`,
    `import random
def brute(h):
    return max((min(h[i:j + 1]) * (j - i + 1) for i in range(len(h)) for j in range(i, len(h))), default=0)
for _ in range(200):
    h = [random.randint(0, 9) for _ in range(random.randint(0, 12))]
    assert largest_rectangle(h) == brute(h), h`,
    '- Each index is pushed and popped once, so it is linear.\n- Using `>=` when popping handles equal heights without wrong widths.\n- Applying it row by row to a binary matrix solves “maximal rectangle”.',
    'Time O(n), space O(n)', ST);

  E('ds-stack-trapping-rain-water', 'Trapping rain water (two pointers or a stack)',
    ['trapping rain water', 'rain water trapped between bars', 'leetcode 42 trapping rain water', 'trapping rain water two pointers', 'trapping rain water monotonic stack', 'how much water can be trapped'],
    'trapping rain water two pointers left max right max monotonic stack elevation map',
    'Water above bar `i` is `min(max_left, max_right) - height[i]`. With two pointers, always move the side whose running max is smaller: that side’s water level is decided by its own max, so you can add it immediately. One pass, no extra arrays.',
    `def trap(height):
    lo, hi = 0, len(height) - 1
    left_max = right_max = water = 0
    while lo < hi:
        if height[lo] < height[hi]:
            left_max = max(left_max, height[lo])
            water += left_max - height[lo]
            lo += 1
        else:
            right_max = max(right_max, height[hi])
            water += right_max - height[hi]
            hi -= 1
    return water

print(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]))   # 6`,
    `import random
def brute(h):
    return sum(max(0, min(max(h[:i + 1]), max(h[i:])) - h[i]) for i in range(len(h)))
for _ in range(300):
    h = [random.randint(0, 8) for _ in range(random.randint(0, 14))]
    assert trap(h) == brute(h), h`,
    '- The smaller side is “safe” because the other side has an even taller wall.\n- A monotonic-stack version computes water layer by layer and is also `O(n)`.\n- Prefix/suffix max arrays are the easiest first solution (`O(n)` memory).',
    'Time O(n), space O(1)', ST);

  E('ds-stack-daily-temperatures', 'Daily temperatures (monotonic stack)',
    ['daily temperatures', 'days until a warmer temperature', 'leetcode 739 daily temperatures', 'next warmer day monotonic stack', 'next greater element distance', 'daily temperatures python'],
    'daily temperatures monotonic stack next greater element days wait warmer',
    'Keep a stack of indices whose temperatures are still waiting for a warmer day (decreasing temperatures). For each new day, pop every colder index and record `i - index` as its wait. Each day is pushed and popped once.',
    `def daily_temperatures(temps):
    ans, stack = [0] * len(temps), []
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            j = stack.pop()
            ans[j] = i - j
        stack.append(i)
    return ans

print(daily_temperatures([73, 74, 75, 71, 69, 72, 76, 73]))   # [1, 1, 4, 2, 1, 1, 0, 0]`,
    `import random
def brute(t):
    out = []
    for i in range(len(t)):
        d = 0
        for j in range(i + 1, len(t)):
            if t[j] > t[i]:
                d = j - i
                break
        out.append(d)
    return out
for _ in range(200):
    t = [random.randint(30, 40) for _ in range(random.randint(0, 15))]
    assert daily_temperatures(t) == brute(t)`,
    '- Same template as “next greater element”, but storing indices so you can compute distances.\n- Days left on the stack at the end never found a warmer day, so they stay 0.\n- Strictly warmer means `<`, not `<=`, when popping.',
    'Time O(n), space O(n)', ST);

  E('ds-stack-decode-string', 'Decode string with a stack (3[a2[c]])',
    ['decode string', 'leetcode 394 decode string', 'decode 3[a]2[bc]', 'nested repeat string decode stack', 'k[encoded_string] decode python', 'expand nested brackets'],
    'decode string stack nested brackets repeat count k encoded string expand',
    'Scan the string keeping a stack of `(previous text, repeat count)`. On `[` push the text so far and the number just read, then start fresh; on `]` pop and set `text = previous + text * count`. Letters append to the current text and digits build the number.',
    `def decode_string(s):
    stack, cur, num = [], '', 0
    for ch in s:
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch == '[':
            stack.append((cur, num))
            cur, num = '', 0
        elif ch == ']':
            prev, k = stack.pop()
            cur = prev + cur * k
        else:
            cur += ch
    return cur

print(decode_string('3[a2[c]]'))   # accaccacc`,
    `assert decode_string('3[a]2[bc]') == 'aaabcbc'
assert decode_string('3[a2[c]]') == 'accaccacc'
assert decode_string('2[abc]3[cd]ef') == 'abcabccdcdcdef'
assert decode_string('abc') == 'abc'
assert decode_string('10[a]') == 'a' * 10
assert decode_string('') == ''`,
    '- Numbers can be several digits (`10[a]`), so accumulate them rather than reading one char.\n- The stack stores the text *before* the bracket, which is what lets nesting unwind correctly.\n- A recursive-descent parser does the same thing with the call stack.',
    'Time O(length of the output), space O(depth)', ST);

  E('ds-stack-basic-calculator', 'Basic calculator with a stack (+, -, parentheses)',
    ['basic calculator', 'leetcode 224 basic calculator', 'evaluate expression with parentheses', 'calculator plus minus parentheses stack', 'evaluate infix without precedence', 'expression evaluation python'],
    'basic calculator stack parentheses plus minus sign evaluate expression infix',
    'Keep a running `result` and the current `sign`. On `(` push the result and sign and restart; on `)` pop and combine as `prev_result + prev_sign * result`. Numbers are read digit by digit and added with their sign. For `*` and `/` use two stacks or the shunting-yard algorithm.',
    `def calculate(s):
    stack, result, sign, num = [], 0, 1, 0
    for ch in s + '+':
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch in '+-':
            result += sign * num
            sign, num = (1 if ch == '+' else -1), 0
        elif ch == '(':
            stack.append((result, sign))
            result, sign, num = 0, 1, 0
        elif ch == ')':
            result += sign * num
            prev, psign = stack.pop()
            result, num = prev + psign * result, 0
    return result

print(calculate('(1+(4+5+2)-3)+(6+8)'))   # 23`,
    `assert calculate('1 + 1') == 2
assert calculate(' 2-1 + 2 ') == 3
assert calculate('(1+(4+5+2)-3)+(6+8)') == 23
import random
for _ in range(100):
    parts = [str(random.randint(0, 20))]
    for _ in range(random.randint(0, 6)):
        parts.append(random.choice('+-')); parts.append(str(random.randint(0, 20)))
    e = ''.join(parts)
    assert calculate(e) == eval(e), e`,
    '- A unary minus before a parenthesis needs a leading `0` (or a sign flag) in this version.\n- Trailing sentinel `+` flushes the last number.\n- With multiplication and division, use the shunting-yard algorithm: see the Expression evaluation visualizer.',
    'Time O(n), space O(depth)', ST);

  /* ---- trees ---- */
  E('ds-tree-sorted-array-bst', 'Convert a sorted array to a balanced BST',
    ['sorted array to balanced bst', 'build a balanced binary search tree from sorted list', 'leetcode 108 convert sorted array to bst', 'height balanced bst from array', 'make bst from sorted array python', 'balanced bst construction'],
    'sorted array balanced bst middle element root recursion height balanced',
    'Pick the middle element as the root, build the left subtree from everything before it and the right subtree from everything after it. Halving each time keeps the two sides within one level of each other, so the tree is height-balanced.',
    `class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def sorted_to_bst(a, lo=0, hi=None):
    if hi is None:
        hi = len(a) - 1
    if lo > hi:
        return None
    mid = (lo + hi) // 2
    return TreeNode(a[mid], sorted_to_bst(a, lo, mid - 1), sorted_to_bst(a, mid + 1, hi))

def inorder(t):
    return inorder(t.left) + [t.val] + inorder(t.right) if t else []

def height(t):
    return 1 + max(height(t.left), height(t.right)) if t else 0

print(inorder(sorted_to_bst([-10, -3, 0, 5, 9])))   # [-10, -3, 0, 5, 9]`,
    `def balanced(t):
    if not t: return True
    return abs(height(t.left) - height(t.right)) <= 1 and balanced(t.left) and balanced(t.right)
for n in range(0, 40):
    a = list(range(n))
    t = sorted_to_bst(a)
    assert inorder(t) == a and balanced(t)`,
    '- Passing indices (not slices) keeps the work linear.\n- Choosing the left or right middle for even lengths gives different, equally valid trees.\n- Inorder traversal of a BST returns sorted order, which is why this round-trips.',
    'Time O(n), space O(log n) recursion', TR);

  E('ds-tree-bst-iterator', 'BST iterator (next and hasNext in O(h) memory)',
    ['bst iterator', 'leetcode 173 binary search tree iterator', 'iterate a bst in order lazily', 'inorder iterator with a stack', 'next smallest element bst iterator', 'controlled inorder traversal'],
    'bst iterator inorder stack lazy next hasnext left spine controlled traversal',
    'Keep a stack holding the path of left children. `next()` pops the top node, then pushes the left spine of its right child, and returns the node’s value. `hasNext()` is just “is the stack non-empty”. Memory is `O(h)` and each node is pushed once, so `next()` is `O(1)` amortised.',
    `class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

class BSTIterator:
    def __init__(self, root):
        self.stack = []
        self._push_left(root)

    def _push_left(self, node):
        while node:
            self.stack.append(node)
            node = node.left

    def next(self):
        node = self.stack.pop()
        self._push_left(node.right)
        return node.val

    def has_next(self):
        return bool(self.stack)

root = TreeNode(7, TreeNode(3), TreeNode(15, TreeNode(9), TreeNode(20)))
it = BSTIterator(root)
print([it.next() for _ in range(5)])   # [3, 7, 9, 15, 20]`,
    `it = BSTIterator(root)
out = []
while it.has_next():
    out.append(it.next())
assert out == [3, 7, 9, 15, 20]
e = BSTIterator(None)
assert not e.has_next()`,
    '- It is an inorder traversal paused after each step: the stack is the call stack you would have had.\n- Do not flatten the tree into a list first if the question asks for `O(h)` memory.\n- The same trick gives kth smallest in a BST.',
    'next() amortised O(1), memory O(h)', TR);

  E('ds-tree-vertical-order', 'Vertical order traversal of a binary tree',
    ['vertical order traversal of a binary tree', 'leetcode 314 vertical order', 'leetcode 987 vertical order traversal', 'group tree nodes by column', 'vertical traversal bfs with columns', 'top view of a binary tree'],
    'vertical order traversal binary tree column index bfs hashmap sort row top view',
    'Give the root column 0; a left child is `col - 1`, a right child `col + 1`. BFS the tree, appending each value to a list for its column, then read the columns from smallest to largest. BFS keeps nodes in the same column ordered top to bottom.',
    `from collections import deque, defaultdict

class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def vertical_order(root):
    if not root:
        return []
    cols = defaultdict(list)
    q = deque([(root, 0)])
    while q:
        node, c = q.popleft()
        cols[c].append(node.val)
        if node.left:
            q.append((node.left, c - 1))
        if node.right:
            q.append((node.right, c + 1))
    return [cols[c] for c in sorted(cols)]

t = TreeNode(3, TreeNode(9), TreeNode(20, TreeNode(15), TreeNode(7)))
print(vertical_order(t))   # [[9], [3, 15], [20], [7]]`,
    `assert vertical_order(None) == []
assert vertical_order(TreeNode(1)) == [[1]]
assert vertical_order(t) == [[9], [3, 15], [20], [7]]
t2 = TreeNode(1, TreeNode(2, TreeNode(4), TreeNode(6)), TreeNode(3, TreeNode(5), TreeNode(7)))
assert vertical_order(t2) == [[4], [2], [1, 6, 5], [3], [7]]`,
    '- BFS (not DFS) preserves top-to-bottom order inside a column; for the stricter version also sort by `(row, value)`.\n- The top view of a tree is the first value of each column.\n- Track `min` and `max` column to avoid sorting the keys.',
    'Time O(n log n) with sorting of columns, O(n) with min/max tracking; space O(n)', TR);

  E('ds-tree-count-complete', 'Count nodes in a complete binary tree in O(log² n)',
    ['count complete tree nodes', 'leetcode 222 count complete tree nodes', 'count nodes of complete binary tree faster than o(n)', 'complete binary tree node count binary search', 'perfect subtree shortcut 2^h - 1', 'size of a complete tree'],
    'count nodes complete binary tree height left right perfect subtree 2^h shortcut log squared',
    'In a complete tree, compare the depth along the leftmost path with the depth along the rightmost path. If they are equal, the subtree is perfect and has `2^h - 1` nodes. Otherwise count `1 + left + right` recursively; one side is always perfect, so the work is `O(log² n)`.',
    `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def count_nodes(root):
    if not root:
        return 0
    lh = rh = 0
    l = r = root
    while l:
        lh += 1
        l = l.left
    while r:
        rh += 1
        r = r.right
    if lh == rh:
        return (1 << lh) - 1                 # perfect tree: no need to look inside
    return 1 + count_nodes(root.left) + count_nodes(root.right)

def build(n, i=1):                           # complete tree with n nodes (heap shape)
    return TreeNode(i, build(n, 2 * i), build(n, 2 * i + 1)) if i <= n else None

print(count_nodes(build(11)))   # 11`,
    `assert count_nodes(None) == 0
for n in range(0, 80):
    assert count_nodes(build(n)) == n, n`,
    '- It only works because the tree is complete: the last level is filled left to right.\n- Plain DFS is `O(n)` and also correct; this is the “beat O(n)” follow-up.\n- Binary searching the last level with path bits is another `O(log² n)` method.',
    'Time O(log^2 n), space O(log n)', TR);

  /* ---- hashing ---- */
  E('ds-consistent-hashing', 'Consistent hashing ring',
    ['what is consistent hashing', 'consistent hashing explained', 'consistent hashing python', 'virtual nodes consistent hashing', 'how do distributed caches choose a server', 'consistent hashing vs modulo hashing'],
    'consistent hashing ring virtual nodes distributed cache sharding add remove server minimal remapping',
    'Consistent hashing puts servers and keys on the same circle of hash values. A key belongs to the first server clockwise from it. Adding or removing a server only moves the keys next to it (about `1/n` of them), instead of reshuffling almost everything like `hash(key) % n` does. Virtual nodes spread load evenly.',
    `import bisect, hashlib

class Ring:
    def __init__(self, nodes=(), vnodes=50):
        self.vnodes, self.keys, self.owner = vnodes, [], {}
        for n in nodes:
            self.add(n)

    @staticmethod
    def _h(s):
        return int(hashlib.md5(s.encode()).hexdigest(), 16)

    def add(self, node):
        for i in range(self.vnodes):
            h = self._h(f'{node}#{i}')
            bisect.insort(self.keys, h)
            self.owner[h] = node

    def remove(self, node):
        for i in range(self.vnodes):
            h = self._h(f'{node}#{i}')
            self.keys.remove(h)
            del self.owner[h]

    def get(self, key):
        i = bisect.bisect(self.keys, self._h(key)) % len(self.keys)   # next point clockwise, wrapping
        return self.owner[self.keys[i]]

r = Ring(['a', 'b', 'c'])
print(r.get('user:42'))`,
    `r = Ring(['a', 'b', 'c', 'd'])
keys = [f'key{i}' for i in range(2000)]
before = {k: r.get(k) for k in keys}
r.remove('d')
after = {k: r.get(k) for k in keys}
moved = [k for k in keys if before[k] != after[k]]
assert all(before[k] == 'd' for k in moved)          # only d's keys move
assert 0.1 < len(moved) / len(keys) < 0.45           # roughly 1/4
mod = sum(1 for k in keys if hash(k) % 4 != hash(k) % 3)
assert len(moved) < mod                              # modulo hashing remaps far more
counts = {n: sum(1 for k in keys if before[k] == n) for n in 'abcd'}
assert min(counts.values()) > 250`,
    '- Without virtual nodes a few servers can own very unequal arcs of the ring; 50 to 200 virtual nodes per server smooths this.\n- Replication: store each key on the next `r` distinct servers clockwise.\n- Used by Dynamo-style stores, CDNs and memcached clients.',
    'Lookup O(log (n * vnodes)); add or remove O(vnodes * log) here', ['#/topic/hashing-internals', '#/cs/distributed-systems']);

  /* ---- graphs ---- */
  E('gr-pacific-atlantic', 'Pacific Atlantic water flow (multi-source DFS)',
    ['pacific atlantic water flow', 'leetcode 417 pacific atlantic', 'cells that flow to both oceans', 'reverse dfs from the ocean borders', 'matrix water flow both oceans python', 'grid dfs from borders'],
    'pacific atlantic water flow grid dfs bfs reverse border multi source heights ocean',
    'Instead of testing each cell, flow backwards: start from all cells touching the Pacific, move to neighbours that are the same height or higher, and mark everything reached. Do the same from the Atlantic border. The answer is the cells marked by both.',
    `def pacific_atlantic(h):
    if not h or not h[0]:
        return []
    m, n = len(h), len(h[0])
    def reach(starts):
        seen, stack = set(starts), list(starts)
        while stack:
            r, c = stack.pop()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < m and 0 <= nc < n and (nr, nc) not in seen and h[nr][nc] >= h[r][c]:
                    seen.add((nr, nc))
                    stack.append((nr, nc))
        return seen
    pac = reach([(0, c) for c in range(n)] + [(r, 0) for r in range(m)])
    atl = reach([(m - 1, c) for c in range(n)] + [(r, n - 1) for r in range(m)])
    return sorted(pac & atl)

g = [[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5], [5, 1, 1, 2, 4]]
print(pacific_atlantic(g))`,
    `assert pacific_atlantic(g) == [(0, 4), (1, 3), (1, 4), (2, 2), (3, 0), (3, 1), (4, 0)]
assert pacific_atlantic([]) == []
assert pacific_atlantic([[1]]) == [(0, 0)]
assert pacific_atlantic([[1, 1], [1, 1]]) == [(0, 0), (0, 1), (1, 0), (1, 1)]`,
    '- Going “uphill” from the ocean is the reverse of water flowing downhill.\n- Two searches cost `O(mn)` each, far better than one search per cell (`O((mn)²)`).\n- Same multi-source idea as rotting oranges.',
    'Time O(m*n), space O(m*n)', GR, 'Graphs: search');

  E('gr-surrounded-regions', 'Surrounded regions (flood fill from the border)',
    ['surrounded regions', 'leetcode 130 surrounded regions', 'capture O regions surrounded by X', 'flip enclosed regions grid', 'dfs from border to mark safe cells', 'surrounded regions python'],
    'surrounded regions flood fill border dfs bfs grid capture o x enclosed',
    'A region of `O` survives only if it touches the border. So flood-fill from every border `O` and mark it safe, then flip every remaining `O` to `X` and restore the safe ones. One pass over the border plus one over the grid.',
    `def solve(board):
    if not board or not board[0]:
        return board
    m, n = len(board), len(board[0])
    stack = [(r, c) for r in range(m) for c in range(n)
             if (r in (0, m - 1) or c in (0, n - 1)) and board[r][c] == 'O']
    while stack:
        r, c = stack.pop()
        if 0 <= r < m and 0 <= c < n and board[r][c] == 'O':
            board[r][c] = 'S'                      # safe: connected to the border
            stack += [(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)]
    for r in range(m):
        for c in range(n):
            board[r][c] = 'O' if board[r][c] == 'S' else 'X' if board[r][c] == 'O' else board[r][c]
    return board

b = [list('XXXX'), list('XOOX'), list('XXOX'), list('XOXX')]
print([''.join(r) for r in solve(b)])   # ['XXXX', 'XXXX', 'XXXX', 'XOXX']`,
    `b = [list('XXXX'), list('XOOX'), list('XXOX'), list('XOXX')]
assert [''.join(r) for r in solve(b)] == ['XXXX', 'XXXX', 'XXXX', 'XOXX']
assert solve([]) == []
assert solve([['O']]) == [['O']]
c = [list('XXX'), list('XOX'), list('XXX')]
assert [''.join(r) for r in solve(c)] == ['XXX', 'XXX', 'XXX']`,
    '- Start from what is safe, not from what is captured: it turns a hard global question into a simple reachability one.\n- Use a temporary marker so you do not need a separate visited set.\n- Iterative stack avoids recursion limits on big grids.',
    'Time O(m*n), space O(m*n) worst case', GR, 'Graphs: search');

  E('gr-walls-and-gates', 'Walls and gates (multi-source BFS)',
    ['walls and gates', 'leetcode 286 walls and gates', 'distance to nearest gate', 'multi source bfs fill rooms', 'nearest gate grid bfs python', 'fill empty rooms with distance'],
    'walls and gates multi source bfs distance nearest gate grid rooms inf',
    'Start one BFS from all gates at once (distance 0). Each time you reach an empty room (`INF`) for the first time, its distance is the current layer, which is the shortest because BFS explores in order of distance. Walls are never entered.',
    `from collections import deque
INF = 2 ** 31 - 1

def walls_and_gates(rooms):
    m, n = len(rooms), len(rooms[0]) if rooms else 0
    q = deque((r, c) for r in range(m) for c in range(n) if rooms[r][c] == 0)
    while q:
        r, c = q.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < m and 0 <= nc < n and rooms[nr][nc] == INF:
                rooms[nr][nc] = rooms[r][c] + 1
                q.append((nr, nc))
    return rooms

g = [[INF, -1, 0, INF], [INF, INF, INF, -1], [INF, -1, INF, -1], [0, -1, INF, INF]]
print(walls_and_gates(g))`,
    `g = [[INF, -1, 0, INF], [INF, INF, INF, -1], [INF, -1, INF, -1], [0, -1, INF, INF]]
assert walls_and_gates(g) == [[3, -1, 0, 1], [2, 2, 1, -1], [1, -1, 2, -1], [0, -1, 3, 4]]
assert walls_and_gates([]) == []
assert walls_and_gates([[INF]]) == [[INF]]`,
    '- Do BFS once from all sources, not once per room; that would be `O((mn)²)`.\n- The `INF` check doubles as the visited check.\n- Unreachable rooms stay `INF`.',
    'Time O(m*n), space O(m*n)', GR, 'Graphs: search');

  E('gr-alien-dictionary', 'Alien dictionary (topological sort on letters)',
    ['alien dictionary', 'leetcode 269 alien dictionary', 'order of letters from sorted alien words', 'topological sort from word list', 'derive character order python', 'alien language letter ordering'],
    'alien dictionary topological sort kahn letters order words graph cycle prefix invalid',
    'Compare each pair of adjacent words: the first differing letters give an edge `a -> b` (a comes before b). Then topologically sort the letters with Kahn’s algorithm. If a cycle exists, or a longer word comes before its own prefix, the input is invalid.',
    `from collections import defaultdict, deque

def alien_order(words):
    adj = {c: set() for w in words for c in w}
    for a, b in zip(words, words[1:]):
        if len(a) > len(b) and a.startswith(b):
            return ''                                 # "abc" before "ab" is impossible
        for x, y in zip(a, b):
            if x != y:
                adj[x].add(y)
                break
    indeg = defaultdict(int)
    for u in adj:
        for v in adj[u]:
            indeg[v] += 1
    q = deque(c for c in adj if indeg[c] == 0)
    out = []
    while q:
        u = q.popleft()
        out.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return ''.join(out) if len(out) == len(adj) else ''

print(alien_order(['wrt', 'wrf', 'er', 'ett', 'rftt']))   # wertf`,
    `o = alien_order(['wrt', 'wrf', 'er', 'ett', 'rftt'])
assert set(o) == set('wertf') and o.index('t') < o.index('f') and o.index('w') < o.index('e') and o.index('r') < o.index('t') and o.index('e') < o.index('r')
assert alien_order(['z', 'x']) == 'zx'
assert alien_order(['z', 'x', 'z']) == ''
assert alien_order(['abc', 'ab']) == ''
assert alien_order(['a']) == 'a'`,
    '- Only the first mismatch of a word pair gives information; later letters say nothing.\n- The prefix case (`abc` before `ab`) is easy to forget.\n- Several valid orders may exist; any one is accepted.',
    'Time O(total characters), space O(alphabet + edges)', ['#/topic/topo-sort', '#/cheatsheets/graphs'], 'Graphs: spanning trees and connectivity');

  E('gr-redundant-connection', 'Redundant connection (union-find)',
    ['redundant connection', 'leetcode 684 redundant connection', 'find the edge that makes a cycle', 'extra edge in a tree union find', 'union find cycle detection edge list', 'graph valid tree extra edge'],
    'redundant connection union find disjoint set cycle extra edge tree undirected',
    'Process edges in order with union-find. The first edge whose endpoints are already in the same set closes a cycle, so it is the redundant one. With path compression and union by size each check is almost `O(1)`.',
    `def find_redundant(edges):
    parent = list(range(max((max(e) for e in edges), default=0) + 1))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]        # path halving
            x = parent[x]
        return x
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return [a, b]
        parent[ra] = rb
    return []

print(find_redundant([[1, 2], [1, 3], [2, 3]]))   # [2, 3]`,
    `assert find_redundant([[1, 2], [1, 3], [2, 3]]) == [2, 3]
assert find_redundant([[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]) == [1, 4]
assert find_redundant([[1, 2], [2, 3]]) == []`,
    '- The problem promises exactly one extra edge, so the last cycle-closing edge in input order is the answer.\n- DFS from each edge also works but is `O(n²)`.\n- The directed version (redundant connection II) also needs a check for a node with two parents.',
    'Time O(n α(n)), space O(n)', ['#/topic/union-find', '#/cheatsheets/graphs'], 'Graphs: spanning trees and connectivity');

  /* ---- dynamic programming ---- */
  E('dp-min-cost-climbing-stairs', 'Min cost climbing stairs',
    ['min cost climbing stairs', 'leetcode 746 min cost climbing stairs', 'cheapest way to climb stairs dp', 'climb stairs with costs', 'one or two steps with cost dp python', 'dp on stairs cost'],
    'min cost climbing stairs dp one or two steps cost array cheapest top',
    'Let `dp[i]` be the cheapest cost to *reach* step `i`: `dp[i] = min(dp[i-1] + cost[i-1], dp[i-2] + cost[i-2])`. You may start on step 0 or 1 for free, and the top is step `n` (one past the last cost).',
    `def min_cost_climbing(cost):
    n = len(cost)
    a, b = 0, 0                         # cost to reach step i-2 and i-1
    for i in range(2, n + 1):
        a, b = b, min(b + cost[i - 1], a + cost[i - 2])
    return b

print(min_cost_climbing([10, 15, 20]))   # 15`,
    `assert min_cost_climbing([10, 15, 20]) == 15
assert min_cost_climbing([1, 100, 1, 1, 1, 100, 1, 1, 100, 1]) == 6
assert min_cost_climbing([0, 0]) == 0
import random
from functools import lru_cache
for _ in range(100):
    c = [random.randint(0, 9) for _ in range(random.randint(2, 12))]
    @lru_cache(None)
    def f(i):
        return 0 if i <= 1 else min(f(i - 1) + c[i - 1], f(i - 2) + c[i - 2])
    assert min_cost_climbing(c) == f(len(c))`,
    '- Pay the cost of a step when you *leave* it.\n- Only the last two values matter, so two variables replace the table.\n- Same shape as climbing stairs and house robber.',
    'Time O(n), space O(1)', DP);

  E('dp-perfect-squares', 'Perfect squares (fewest squares that sum to n)',
    ['perfect squares', 'leetcode 279 perfect squares', 'fewest perfect squares summing to n', 'coin change with square numbers', 'least number of perfect squares dp', 'lagrange four square theorem'],
    'perfect squares dp coin change squares fewest sum n bfs lagrange four squares',
    '`dp[i]` is the fewest squares summing to `i`: `dp[i] = 1 + min(dp[i - s*s])` over all `s*s <= i`. It is coin change where the coins are the square numbers. By Lagrange’s theorem the answer is never more than 4.',
    `def num_squares(n):
    dp = [0] + [float('inf')] * n
    for i in range(1, n + 1):
        s = 1
        while s * s <= i:
            dp[i] = min(dp[i], dp[i - s * s] + 1)
            s += 1
    return dp[n]

print(num_squares(12), num_squares(13))   # 3 2`,
    `assert num_squares(12) == 3 and num_squares(13) == 2 and num_squares(1) == 1 and num_squares(0) == 0
assert max(num_squares(i) for i in range(200)) == 4
assert num_squares(7) == 4 and num_squares(100) == 1`,
    '- A BFS over remainders gives the same answer and stops earlier.\n- Math shortcut: 1 if `n` is a square, 4 if `n = 4^a (8b + 7)`, else 2 or 3 after checking sums of two squares.\n- Typical “unbounded coin” DP.',
    'Time O(n * sqrt n), space O(n)', DP);

  E('dp-target-sum', 'Target sum (assign + or - to reach a target)',
    ['target sum', 'leetcode 494 target sum', 'count ways to assign plus minus to hit target', 'subset sum reduction target sum', 'target sum dp python', 'add plus or minus signs to reach s'],
    'target sum plus minus signs subset sum dp count ways reduction partition',
    'If `P` is the sum of numbers given `+` and `N` those given `-`, then `P - N = target` and `P + N = total`, so `P = (total + target) / 2`. The problem becomes: count subsets with sum `P`, a 0/1 knapsack counting DP.',
    `def find_target_sum_ways(nums, target):
    total = sum(nums)
    if abs(target) > total or (total + target) % 2:
        return 0
    want = (total + target) // 2
    dp = [1] + [0] * want
    for x in nums:
        for s in range(want, x - 1, -1):    # backwards: each number used once
            dp[s] += dp[s - x]
    return dp[want]

print(find_target_sum_ways([1, 1, 1, 1, 1], 3))   # 5`,
    `from itertools import product
import random
for _ in range(200):
    nums = [random.randint(0, 6) for _ in range(random.randint(0, 8))]
    t = random.randint(-15, 15)
    brute = sum(1 for s in product((1, -1), repeat=len(nums)) if sum(a * b for a, b in zip(nums, s)) == t)
    assert find_target_sum_ways(nums, t) == brute, (nums, t)`,
    '- Zeros double the count (each zero can be + or -); the DP handles this automatically.\n- Looping the sum downwards is what stops reusing a number.\n- Memoised recursion over `(index, current sum)` is the other standard solution.',
    'Time O(n * P), space O(P)', ['#/topic/knapsack', '#/cheatsheets/dp-catalog']);

  E('dp-distinct-subsequences', 'Distinct subsequences (count ways s forms t)',
    ['distinct subsequences', 'leetcode 115 distinct subsequences', 'count how many times t appears as a subsequence of s', 'subsequence counting dp', 'distinct subsequences dp table', 'number of ways to form t from s'],
    'distinct subsequences dp count ways t in s subsequence 2d table string',
    '`dp[j]` is the number of ways to form the first `j` letters of `t` from the part of `s` seen so far. For each character of `s`, going from high `j` to low, add `dp[j-1]` when `s[i] == t[j-1]`. The empty target has exactly one way.',
    `def num_distinct(s, t):
    dp = [1] + [0] * len(t)
    for ch in s:
        for j in range(len(t), 0, -1):          # backwards so each char of s is used once
            if t[j - 1] == ch:
                dp[j] += dp[j - 1]
    return dp[len(t)]

print(num_distinct('rabbbit', 'rabbit'))   # 3`,
    `from itertools import combinations
def brute(s, t):
    return sum(1 for idx in combinations(range(len(s)), len(t)) if all(s[i] == c for i, c in zip(idx, t)))
import random
for _ in range(200):
    s = ''.join(random.choice('ab') for _ in range(random.randint(0, 9)))
    t = ''.join(random.choice('ab') for _ in range(random.randint(0, 4)))
    assert num_distinct(s, t) == brute(s, t), (s, t)
assert num_distinct('babgbag', 'bag') == 5`,
    '- The 2D version is `dp[i][j] = dp[i-1][j] + (s[i-1]==t[j-1]) * dp[i-1][j-1]`; the 1D form is that table rolled over `i`.\n- Counts get huge: Python ints are fine, other languages may need a modulus.\n- Compare with LCS and edit distance: same grid, different recurrence.',
    'Time O(|s| * |t|), space O(|t|)', ['#/topic/string-dp', '#/cheatsheets/dp-catalog']);

  E('dp-interleaving-string', 'Interleaving string',
    ['interleaving string', 'leetcode 97 interleaving string', 'is s3 an interleaving of s1 and s2', 'interleave two strings dp', 'merge two strings keeping order check', 'interleaving string dp python'],
    'interleaving string dp s1 s2 s3 merge preserving order 2d table boolean',
    '`dp[i][j]` is true when the first `i` letters of `a` and first `j` of `b` can interleave into the first `i+j` letters of `c`. It is true if the last letter of `c` matches the last letter of `a` (and `dp[i-1][j]`) or of `b` (and `dp[i][j-1]`).',
    `def is_interleave(a, b, c):
    if len(a) + len(b) != len(c):
        return False
    dp = [[False] * (len(b) + 1) for _ in range(len(a) + 1)]
    dp[0][0] = True
    for i in range(len(a) + 1):
        for j in range(len(b) + 1):
            if i and a[i - 1] == c[i + j - 1] and dp[i - 1][j]:
                dp[i][j] = True
            if j and b[j - 1] == c[i + j - 1] and dp[i][j - 1]:
                dp[i][j] = True
    return dp[len(a)][len(b)]

print(is_interleave('aabcc', 'dbbca', 'aadbbcbcac'))   # True`,
    `assert is_interleave('aabcc', 'dbbca', 'aadbbcbcac')
assert not is_interleave('aabcc', 'dbbca', 'aadbbbaccc')
assert is_interleave('', '', '') and not is_interleave('a', '', 'b')
from itertools import combinations
def brute(a, b, c):
    n = len(c)
    for idx in combinations(range(n), len(a)):
        rest = [i for i in range(n) if i not in idx]
        if ''.join(c[i] for i in idx) == a and ''.join(c[i] for i in rest) == b:
            return True
    return False
import random
for _ in range(150):
    a = ''.join(random.choice('ab') for _ in range(random.randint(0, 4)))
    b = ''.join(random.choice('ab') for _ in range(random.randint(0, 4)))
    c = ''.join(random.choice('ab') for _ in range(len(a) + len(b)))
    assert is_interleave(a, b, c) == brute(a, b, c), (a, b, c)`,
    '- Greedy fails because letters repeat: you must keep both possibilities alive.\n- Rolling the table to one row cuts memory to `O(|b|)`.\n- Check the length first; it rejects many inputs instantly.',
    'Time O(|a| * |b|), space O(|a| * |b|) (or O(|b|) rolled)', ['#/topic/string-dp', '#/cheatsheets/dp-catalog']);

  E('dp-regex-matching', 'Regular expression matching with . and *',
    ['regular expression matching', 'leetcode 10 regular expression matching', 'implement regex with dot and star', 'regex dp python', 'match pattern with . and * dynamic programming', 'wildcard vs regex matching'],
    'regular expression matching dp dot star pattern string zero or more preceding recursion memo',
    '`dp[i][j]` says whether the first `i` letters of the text match the first `j` of the pattern. A plain letter or `.` matches one character. A `x*` can match zero copies (`dp[i][j-2]`) or one more copy if the text letter fits (`dp[i-1][j]`).',
    `def is_match(s, p):
    m, n = len(s), len(p)
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = True
    for j in range(2, n + 1):
        if p[j - 1] == '*':
            dp[0][j] = dp[0][j - 2]                 # x* can vanish
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if p[j - 1] == '*':
                dp[i][j] = dp[i][j - 2] or (p[j - 2] in (s[i - 1], '.') and dp[i - 1][j])
            else:
                dp[i][j] = p[j - 1] in (s[i - 1], '.') and dp[i - 1][j - 1]
    return dp[m][n]

print(is_match('aab', 'c*a*b'))   # True`,
    `import re, random
assert is_match('aa', 'a') is False and is_match('aa', 'a*') and is_match('ab', '.*') and is_match('aab', 'c*a*b')
assert not is_match('mississippi', 'mis*is*p*.')
for _ in range(400):
    s = ''.join(random.choice('ab') for _ in range(random.randint(0, 6)))
    toks = [random.choice('ab.') + random.choice(['', '*']) for _ in range(random.randint(0, 4))]
    p = ''.join(toks)
    assert is_match(s, p) == bool(re.fullmatch(p, s)), (s, p)`,
    '- A pattern never starts with `*`, so `p[j-2]` is always valid when `p[j-1] == "*"`.\n- Python’s `re.fullmatch` is a handy oracle for tests.\n- Wildcard matching (`?` and `*`) uses a simpler recurrence.',
    'Time O(m * n), space O(m * n)', ['#/topic/string-dp', '#/cheatsheets/dp-catalog']);

  E('dp-egg-drop', 'Egg drop (minimum drops with k eggs)',
    ['egg drop problem', 'leetcode 887 super egg drop', 'minimum number of attempts to find the critical floor', 'egg drop dp', 'two eggs 100 floors', 'egg dropping puzzle dp python'],
    'egg drop super egg drop dp eggs floors worst case moves reachable floors binary search',
    'Flip the question: with `m` moves and `k` eggs, how many floors can you resolve? `f(m, k) = f(m-1, k-1) + f(m-1, k) + 1` (egg breaks, or survives). Find the smallest `m` with `f(m, k) >= n`. The answer is at most `n` and grows like `n^(1/k)`.',
    `def egg_drop(k, n):
    f = [0] * (k + 1)                     # f[j] = floors resolvable with j eggs and m moves
    m = 0
    while f[k] < n:
        m += 1
        for j in range(k, 0, -1):
            f[j] = f[j] + f[j - 1] + 1
    return m

print(egg_drop(2, 100))   # 14`,
    `assert egg_drop(1, 2) == 2 and egg_drop(2, 6) == 3 and egg_drop(3, 14) == 4 and egg_drop(2, 100) == 14
from functools import lru_cache
@lru_cache(None)
def brute(k, n):
    if n == 0: return 0
    if k == 1: return n
    return 1 + min(max(brute(k - 1, x - 1), brute(k, n - x)) for x in range(1, n + 1))
for k in range(1, 4):
    for n in range(0, 25):
        assert egg_drop(k, n) == brute(k, n), (k, n)`,
    '- The naive DP `dp[k][n] = 1 + min over x of max(dp[k-1][x-1], dp[k][n-x])` is `O(k n²)` (or `O(k n log n)` with binary search on `x`).\n- With one egg you must go floor by floor (`n` drops); with unlimited eggs it is binary search (`log2 n`).\n- Rolling the array downwards updates each egg count once per move.',
    'Time O(k * answer), space O(k)', DP);

  E('dp-longest-string-chain', 'Longest string chain',
    ['longest string chain', 'leetcode 1048 longest string chain', 'word chain adding one letter dp', 'longest word chain predecessor', 'string chain dp sort by length', 'word ladder length dp'],
    'longest string chain dp predecessor sort by length delete one letter hash map words',
    'Sort words by length. For each word, try deleting each of its letters; if the shorter word is in the table, the chain through it plus one is a candidate. `dp[word]` is the best chain ending at that word. Keep the maximum.',
    `def longest_str_chain(words):
    dp = {}
    best = 0
    for w in sorted(words, key=len):
        dp[w] = 1
        for i in range(len(w)):
            prev = w[:i] + w[i + 1:]               # predecessor: delete one letter
            if prev in dp:
                dp[w] = max(dp[w], dp[prev] + 1)
        best = max(best, dp[w])
    return best

print(longest_str_chain(['a', 'b', 'ba', 'bca', 'bda', 'bdca']))   # 4`,
    `assert longest_str_chain(['a', 'b', 'ba', 'bca', 'bda', 'bdca']) == 4
assert longest_str_chain(['xbc', 'pcxbcf', 'xb', 'cxbc', 'pcxbc']) == 5
assert longest_str_chain(['abcd', 'dbqca']) == 1
assert longest_str_chain([]) == 0`,
    '- Sorting by length guarantees every possible predecessor is processed first.\n- Checking all `L` deletions per word beats comparing all pairs of words.\n- The same pattern as LIS with a custom “can follow” relation.',
    'Time O(n * L^2), space O(n * L)', DP);

  /* ---- greedy and backtracking ---- */
  E('dp-greedy-candy', 'Candy (greedy two passes)',
    ['candy distribute leetcode', 'leetcode 135 candy', 'minimum candies with ratings greedy', 'candy problem two pass', 'higher rating gets more candy than neighbours', 'greedy left to right then right to left'],
    'candy greedy two pass ratings neighbours minimum candies left right',
    'Give everyone one candy. Pass left to right: if a child outrates the left neighbour, give one more than that neighbour. Pass right to left doing the same for the right neighbour, keeping the larger of the two values. The sum is the minimum.',
    `def candy(ratings):
    n = len(ratings)
    c = [1] * n
    for i in range(1, n):
        if ratings[i] > ratings[i - 1]:
            c[i] = c[i - 1] + 1
    for i in range(n - 2, -1, -1):
        if ratings[i] > ratings[i + 1]:
            c[i] = max(c[i], c[i + 1] + 1)
    return sum(c)

print(candy([1, 0, 2]), candy([1, 2, 2]))   # 5 4`,
    `assert candy([1, 0, 2]) == 5 and candy([1, 2, 2]) == 4 and candy([]) == 0 and candy([3]) == 1
assert candy([1, 2, 3, 4, 5]) == 15 and candy([5, 4, 3, 2, 1]) == 15
assert candy([1, 3, 2, 2, 1]) == 7`,
    '- Each pass satisfies one direction of the rule; the `max` keeps both satisfied.\n- Equal neighbours impose no constraint, so they may get fewer.\n- Greedy works because the two directions are independent constraints.',
    'Time O(n), space O(n)', GD);

  E('dp-greedy-partition-labels', 'Partition labels (greedy)',
    ['partition labels', 'leetcode 763 partition labels', 'split string so each letter appears in one part', 'greedy last occurrence partition', 'partition string into as many parts as possible', 'partition labels python'],
    'partition labels greedy last occurrence intervals extend end string parts',
    'Record the last index of each letter. Sweep the string keeping the farthest last-occurrence `end` of any letter seen in the current part. When the index reaches `end`, the part is closed: no later letter belongs to it, so cut here.',
    `def partition_labels(s):
    last = {c: i for i, c in enumerate(s)}
    sizes, start, end = [], 0, 0
    for i, c in enumerate(s):
        end = max(end, last[c])
        if i == end:
            sizes.append(end - start + 1)
            start = i + 1
    return sizes

print(partition_labels('ababcbacadefegdehijhklij'))   # [9, 7, 8]`,
    `assert partition_labels('ababcbacadefegdehijhklij') == [9, 7, 8]
assert partition_labels('eccbbbbdec') == [10]
assert partition_labels('') == [] and partition_labels('abc') == [1, 1, 1]`,
    '- This is “merge intervals” in disguise: each letter spans `[first, last]`.\n- Cutting as early as possible maximises the number of parts.\n- One pass after one preprocessing pass.',
    'Time O(n), space O(1) for a fixed alphabet', GD);

  E('dp-greedy-assign-cookies', 'Assign cookies (greedy matching)',
    ['assign cookies', 'leetcode 455 assign cookies', 'greedy match children to cookies', 'maximum content children', 'two pointers greedy sorted greed sizes', 'assign cookies python'],
    'assign cookies greedy sort two pointers children greed cookie size match',
    'Sort greed factors and cookie sizes. Give each cookie to the least greedy unfed child it can satisfy: walk the cookies in increasing size, and whenever the current cookie is at least the current child’s greed, feed that child and move on.',
    `def find_content_children(greed, sizes):
    greed, sizes = sorted(greed), sorted(sizes)
    child = 0
    for cookie in sizes:
        if child < len(greed) and cookie >= greed[child]:
            child += 1
    return child

print(find_content_children([1, 2, 3], [1, 1]))   # 1`,
    `assert find_content_children([1, 2, 3], [1, 1]) == 1 and find_content_children([1, 2], [1, 2, 3]) == 2
assert find_content_children([], [1]) == 0 and find_content_children([5], []) == 0
import random
from itertools import permutations
def brute(g, s):
    best = 0
    for perm in permutations(range(len(s)), min(len(g), len(s))):
        for sub in range(1 << len(g)):
            kids = [i for i in range(len(g)) if sub >> i & 1]
            if len(kids) > len(perm): continue
            if all(s[perm[k]] >= g[kids[k]] for k in range(len(kids))): best = max(best, len(kids))
    return best
for _ in range(60):
    g = [random.randint(1, 5) for _ in range(random.randint(0, 4))]
    s = [random.randint(1, 5) for _ in range(random.randint(0, 4))]
    assert find_content_children(g, s) == brute(g, s), (g, s)`,
    '- Using the smallest cookie that works saves bigger cookies for greedier children (exchange argument).\n- Sorting dominates the cost.\n- Same structure as many “match sorted lists” greedy problems.',
    'Time O(n log n + m log m), space O(1) extra', GD);

  E('dp-backtracking-subsets-ii', 'Subsets II (backtracking with duplicates)',
    ['subsets ii', 'leetcode 90 subsets ii', 'power set with duplicate numbers', 'unique subsets backtracking skip duplicates', 'subsets with duplicates python', 'avoid duplicate subsets sorting'],
    'subsets ii backtracking duplicates sort skip same value power set unique',
    'Sort the numbers so equal values sit together. At each depth, loop over choices from the start index, but skip a value equal to the previous one *at the same depth*: that would repeat a subset already built. Record the current path at every node.',
    `def subsets_with_dup(nums):
    nums = sorted(nums)
    out, path = [], []
    def go(start):
        out.append(path[:])
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue                         # same choice at this level already tried
            path.append(nums[i])
            go(i + 1)
            path.pop()
    go(0)
    return out

print(subsets_with_dup([1, 2, 2]))   # [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]`,
    `from itertools import combinations
def brute(nums):
    s = set()
    for r in range(len(nums) + 1):
        for c in combinations(sorted(nums), r):
            s.add(c)
    return s
import random
for _ in range(100):
    n = [random.randint(0, 3) for _ in range(random.randint(0, 7))]
    got = subsets_with_dup(n)
    assert len(got) == len(set(map(tuple, got))) and set(map(tuple, got)) == brute(n)`,
    '- The test is `i > start`, not `i > 0`: duplicates are fine at *different* depths (`[2, 2]` is allowed).\n- Without sorting, equal values are not adjacent and the skip rule breaks.\n- Same rule fixes permutations and combination sum with duplicates.',
    'Time O(n * 2^n), space O(n) recursion', BT);

  E('dp-backtracking-combination-sum-ii', 'Combination sum II (each number used once)',
    ['combination sum ii', 'leetcode 40 combination sum ii', 'unique combinations that sum to target each number once', 'backtracking target sum no reuse duplicates', 'combination sum with duplicates in input', 'combination sum 2 python'],
    'combination sum ii backtracking target sum duplicates skip sorted prune each once',
    'Sort the candidates. Backtrack with a start index and a remaining target: pick `nums[i]`, recurse from `i+1` (no reuse), and skip a value equal to the previous at the same depth to avoid duplicate combinations. Stop the loop as soon as a number exceeds the remaining target.',
    `def combination_sum2(candidates, target):
    candidates = sorted(candidates)
    out, path = [], []
    def go(start, remain):
        if remain == 0:
            out.append(path[:])
            return
        for i in range(start, len(candidates)):
            x = candidates[i]
            if x > remain:
                break                              # sorted, so everything after is too big
            if i > start and x == candidates[i - 1]:
                continue
            path.append(x)
            go(i + 1, remain - x)
            path.pop()
    go(0, target)
    return out

print(combination_sum2([10, 1, 2, 7, 6, 1, 5], 8))   # [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]`,
    `assert combination_sum2([10, 1, 2, 7, 6, 1, 5], 8) == [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]
assert combination_sum2([2, 5, 2, 1, 2], 5) == [[1, 2, 2], [5]]
assert combination_sum2([], 3) == [] and combination_sum2([1], 1) == [[1]]
from itertools import combinations
import random
for _ in range(100):
    n = [random.randint(1, 6) for _ in range(random.randint(0, 7))]
    t = random.randint(1, 12)
    exp = sorted({c for r in range(len(n) + 1) for c in combinations(sorted(n), r) if sum(c) == t and r > 0})
    assert sorted(map(tuple, combination_sum2(n, t))) == exp`,
    '- Pruning with `break` makes it much faster than exploring every branch.\n- Compare combination sum I: reuse allowed, so recurse with `i` instead of `i + 1`.\n- Duplicate skipping and no-reuse are separate ideas; do both.',
    'Time O(2^n) worst case, space O(n)', BT);

  E('dp-backtracking-restore-ip', 'Restore IP addresses (backtracking)',
    ['restore ip addresses', 'leetcode 93 restore ip addresses', 'all valid ip addresses from digits', 'split string into four numbers 0 to 255', 'backtracking ip address python', 'valid ip segments leading zeros'],
    'restore ip addresses backtracking segments 0 255 leading zeros four parts digits string',
    'Choose a segment length of 1 to 3 digits four times in a row. A segment is valid if it is between 0 and 255 with no leading zero (except “0” itself), and the digits must be used up exactly after the fourth segment. The search is tiny: at most `3^4` paths.',
    `def restore_ip(s):
    out = []
    def go(i, parts):
        if len(parts) == 4:
            if i == len(s):
                out.append('.'.join(parts))
            return
        for ln in (1, 2, 3):
            seg = s[i:i + ln]
            if len(seg) < ln or (len(seg) > 1 and seg[0] == '0') or int(seg) > 255:
                continue
            go(i + ln, parts + [seg])
    go(0, [])
    return out

print(restore_ip('25525511135'))   # ['255.255.11.135', '255.255.111.35']`,
    `assert sorted(restore_ip('25525511135')) == ['255.255.11.135', '255.255.111.35']
assert restore_ip('0000') == ['0.0.0.0']
assert sorted(restore_ip('101023')) == ['1.0.10.23', '1.0.102.3', '10.1.0.23', '10.10.2.3', '101.0.2.3']
assert restore_ip('1') == [] and restore_ip('') == []`,
    '- Strings shorter than 4 or longer than 12 digits can never work; the loop handles them naturally.\n- Check `len(seg) < ln` before `int(seg)` so an empty slice is not converted.\n- Same shape as palindrome partitioning: cut the string into valid pieces.',
    'Time O(1) bounded (at most 81 paths), space O(1)', BT);

  /* ---- math ---- */
  E('cn-happy-number', 'Happy number (cycle detection on digit squares)',
    ['happy number', 'leetcode 202 happy number', 'sum of squares of digits until 1', 'detect cycle in digit square sequence', 'floyd cycle detection happy number', 'happy number python'],
    'happy number digit squares cycle detection floyd slow fast set sequence 4 16 37',
    'Repeatedly replace `n` by the sum of the squares of its digits. If the sequence reaches 1 the number is happy; otherwise it falls into a cycle (always containing 4). Detect the loop with a set of seen values or Floyd’s tortoise and hare for `O(1)` memory.',
    `def next_n(n):
    return sum(int(d) ** 2 for d in str(n))

def is_happy(n):
    slow, fast = n, next_n(n)
    while fast != 1 and slow != fast:
        slow = next_n(slow)
        fast = next_n(next_n(fast))
    return fast == 1

print([x for x in range(1, 30) if is_happy(x)])   # [1, 7, 10, 13, 19, 23, 28]`,
    `assert [x for x in range(1, 50) if is_happy(x)] == [1, 7, 10, 13, 19, 23, 28, 31, 32, 44, 49]
def by_set(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n); n = next_n(n)
    return n == 1
assert all(is_happy(x) == by_set(x) for x in range(1, 3000))`,
    '- The values quickly shrink below 243 for 32-bit numbers, so the cycle is found fast.\n- Every unhappy number ends in the loop `4 → 16 → 37 → 58 → 89 → 145 → 42 → 20 → 4`.\n- Same technique as detecting a cycle in a linked list.',
    'Time O(log n) per step, tiny number of steps; space O(1)', ['#/topic/math', '#/topic/linked-lists'], 'Number theory');
  /* ================= JavaScript, Java and C++ versions ================= */
  L('al-jump-search',
`function jumpSearch(a, target) {
  const n = a.length;
  if (n === 0) return -1;
  const step = Math.max(1, Math.floor(Math.sqrt(n)));
  let prev = 0;
  while (prev < n && a[Math.min(prev + step, n) - 1] < target) prev += step;   // the whole block is below the target
  for (let i = prev; i < Math.min(prev + step, n); i++) if (a[i] === target) return i;
  return -1;
}

console.log(jumpSearch([1, 3, 5, 7, 9, 11, 13], 11));   // 5`,
`const a = []; for (let i = 0; i < 100; i += 3) a.push(i);
a.forEach((x, i) => assert.strictEqual(jumpSearch(a, x), i));
assert.strictEqual(jumpSearch(a, 4), -1); assert.strictEqual(jumpSearch([], 1), -1); assert.strictEqual(jumpSearch([5], 5), 0); assert.strictEqual(jumpSearch(a, 1000), -1);`,
`class Solution {
    static int jumpSearch(int[] a, int target) {
        int n = a.length;
        if (n == 0) return -1;
        int step = Math.max(1, (int) Math.sqrt(n)), prev = 0;
        while (prev < n && a[Math.min(prev + step, n) - 1] < target) prev += step;   // the whole block is below the target
        for (int i = prev; i < Math.min(prev + step, n); i++) if (a[i] == target) return i;
        return -1;
    }
}`,
`#include <algorithm>
#include <cmath>
#include <vector>

int jumpSearch(const std::vector<int>& a, int target) {
    int n = a.size();
    if (n == 0) return -1;
    int step = std::max(1, (int)std::sqrt((double)n)), prev = 0;
    while (prev < n && a[std::min(prev + step, n) - 1] < target) prev += step;   // the whole block is below the target
    for (int i = prev; i < std::min(prev + step, n); i++) if (a[i] == target) return i;
    return -1;
}`);

  L('al-interpolation-search',
`function interpolationSearch(a, target) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi && a[lo] <= target && target <= a[hi]) {
    if (a[hi] === a[lo]) return a[lo] === target ? lo : -1;
    const pos = lo + Math.floor((target - a[lo]) * (hi - lo) / (a[hi] - a[lo]));
    if (a[pos] === target) return pos;
    if (a[pos] < target) lo = pos + 1; else hi = pos - 1;
  }
  return -1;
}

console.log(interpolationSearch([10, 20, 30, 40, 50], 40));   // 3`,
`const a = []; for (let i = 0; i < 200; i += 4) a.push(i);
a.forEach((x, i) => assert.strictEqual(interpolationSearch(a, x), i));
assert.strictEqual(interpolationSearch(a, 3), -1); assert.strictEqual(interpolationSearch([], 1), -1); assert.strictEqual(interpolationSearch([7, 7, 7], 7), 0);
const b = [1, 2, 4, 8, 16, 32, 64, 128, 1000000]; b.forEach((x, i) => assert.strictEqual(interpolationSearch(b, x), i));`,
`class Solution {
    static int interpolationSearch(int[] a, int target) {
        int lo = 0, hi = a.length - 1;
        while (lo <= hi && a.length > 0 && a[lo] <= target && target <= a[hi]) {
            if (a[hi] == a[lo]) return a[lo] == target ? lo : -1;
            int pos = lo + (int) ((long) (target - a[lo]) * (hi - lo) / (a[hi] - a[lo]));
            if (a[pos] == target) return pos;
            if (a[pos] < target) lo = pos + 1; else hi = pos - 1;
        }
        return -1;
    }
}`,
`#include <vector>

int interpolationSearch(const std::vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi && a[lo] <= target && target <= a[hi]) {
        if (a[hi] == a[lo]) return a[lo] == target ? lo : -1;
        int pos = lo + (int)((long long)(target - a[lo]) * (hi - lo) / (a[hi] - a[lo]));
        if (a[pos] == target) return pos;
        if (a[pos] < target) lo = pos + 1; else hi = pos - 1;
    }
    return -1;
}`);

  L('al-exponential-search',
`function exponentialSearch(a, target) {
  const n = a.length;
  if (n === 0) return -1;
  if (a[0] === target) return 0;
  let bound = 1;
  while (bound < n && a[bound] < target) bound *= 2;       // gallop outward
  let lo = Math.floor(bound / 2), hi = Math.min(bound + 1, n);   // binary search [lo, hi)
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] < target) lo = mid + 1; else hi = mid;
  }
  return lo < n && a[lo] === target ? lo : -1;
}

console.log(exponentialSearch([2, 3, 5, 8, 13, 21, 34], 13));   // 4`,
`const a = []; for (let i = 1; i < 300; i += 3) a.push(i);
a.forEach((x, i) => assert.strictEqual(exponentialSearch(a, x), i));
assert.strictEqual(exponentialSearch(a, 2), -1); assert.strictEqual(exponentialSearch([], 3), -1); assert.strictEqual(exponentialSearch([4], 4), 0); assert.strictEqual(exponentialSearch(a, 1e6), -1);`,
`class Solution {
    static int exponentialSearch(int[] a, int target) {
        int n = a.length;
        if (n == 0) return -1;
        if (a[0] == target) return 0;
        int bound = 1;
        while (bound < n && a[bound] < target) bound *= 2;          // gallop outward
        int lo = bound / 2, hi = Math.min(bound + 1, n);            // binary search [lo, hi)
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] < target) lo = mid + 1; else hi = mid;
        }
        return lo < n && a[lo] == target ? lo : -1;
    }
}`,
`#include <algorithm>
#include <vector>

int exponentialSearch(const std::vector<int>& a, int target) {
    int n = a.size();
    if (n == 0) return -1;
    if (a[0] == target) return 0;
    int bound = 1;
    while (bound < n && a[bound] < target) bound *= 2;               // gallop outward
    int lo = bound / 2, hi = std::min(bound + 1, n);                 // binary search [lo, hi)
    int i = std::lower_bound(a.begin() + lo, a.begin() + hi, target) - a.begin();
    return i < n && a[i] == target ? i : -1;
}`);

  L('al-comb-sort',
`function combSort(input) {
  const a = [...input];
  let gap = a.length, swapped = true;
  while (gap > 1 || swapped) {
    gap = Math.max(1, Math.floor(gap / 1.3));
    swapped = false;
    for (let i = 0; i + gap < a.length; i++) {
      if (a[i] > a[i + gap]) { [a[i], a[i + gap]] = [a[i + gap], a[i]]; swapped = true; }
    }
  }
  return a;
}

console.log(combSort([8, 4, 1, 56, 3, -44, 23, -6, 28, 0]));`,
`for (let t = 0; t < 200; t++) {
  const x = Array.from({ length: Math.floor(Math.random() * 40) }, () => Math.floor(Math.random() * 101) - 50);
  assert.deepStrictEqual(combSort(x), [...x].sort((p, q) => p - q));
}`,
`import java.util.*;

class Solution {
    static int[] combSort(int[] input) {
        int[] a = input.clone();
        int gap = a.length;
        boolean swapped = true;
        while (gap > 1 || swapped) {
            gap = Math.max(1, (int) (gap / 1.3));
            swapped = false;
            for (int i = 0; i + gap < a.length; i++) {
                if (a[i] > a[i + gap]) { int t = a[i]; a[i] = a[i + gap]; a[i + gap] = t; swapped = true; }
            }
        }
        return a;
    }
}`,
`#include <algorithm>
#include <vector>

std::vector<int> combSort(std::vector<int> a) {
    int gap = a.size();
    bool swapped = true;
    while (gap > 1 || swapped) {
        gap = std::max(1, (int)(gap / 1.3));
        swapped = false;
        for (int i = 0; i + gap < (int)a.size(); i++) {
            if (a[i] > a[i + gap]) { std::swap(a[i], a[i + gap]); swapped = true; }
        }
    }
    return a;
}`);

  L('al-cocktail-sort',
`function cocktailSort(input) {
  const a = [...input];
  let lo = 0, hi = a.length - 1, swapped = true;
  while (swapped && lo < hi) {
    swapped = false;
    for (let i = lo; i < hi; i++) if (a[i] > a[i + 1]) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; swapped = true; }   // forward: bubble the max up
    hi--;
    for (let i = hi; i > lo; i--) if (a[i - 1] > a[i]) { [a[i - 1], a[i]] = [a[i], a[i - 1]]; swapped = true; }   // backward: bubble the min down
    lo++;
  }
  return a;
}

console.log(cocktailSort([5, 1, 4, 2, 8, 0]));   // [0, 1, 2, 4, 5, 8]`,
`for (let t = 0; t < 200; t++) {
  const x = Array.from({ length: Math.floor(Math.random() * 30) }, () => Math.floor(Math.random() * 19) - 9);
  assert.deepStrictEqual(cocktailSort(x), [...x].sort((p, q) => p - q));
}`,
`class Solution {
    static int[] cocktailSort(int[] input) {
        int[] a = input.clone();
        int lo = 0, hi = a.length - 1;
        boolean swapped = true;
        while (swapped && lo < hi) {
            swapped = false;
            for (int i = lo; i < hi; i++) if (a[i] > a[i + 1]) { int t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; swapped = true; }   // forward
            hi--;
            for (int i = hi; i > lo; i--) if (a[i - 1] > a[i]) { int t = a[i]; a[i] = a[i - 1]; a[i - 1] = t; swapped = true; }   // backward
            lo++;
        }
        return a;
    }
}`,
`#include <utility>
#include <vector>

std::vector<int> cocktailSort(std::vector<int> a) {
    int lo = 0, hi = (int)a.size() - 1;
    bool swapped = true;
    while (swapped && lo < hi) {
        swapped = false;
        for (int i = lo; i < hi; i++) if (a[i] > a[i + 1]) { std::swap(a[i], a[i + 1]); swapped = true; }   // forward
        hi--;
        for (int i = hi; i > lo; i--) if (a[i - 1] > a[i]) { std::swap(a[i - 1], a[i]); swapped = true; }   // backward
        lo++;
    }
    return a;
}`);

  L('al-merge-k-sorted',
`class MinHeap {
  constructor() { this.h = []; }
  get size() { return this.h.length; }
  push(x) {
    const h = this.h; h.push(x);
    for (let i = h.length - 1; i > 0;) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; }
  }
  pop() {
    const h = this.h, top = h[0], last = h.pop();
    if (h.length) {
      h[0] = last;
      for (let i = 0; ;) {
        let m = i; const l = 2 * i + 1, r = l + 1;
        if (l < h.length && h[l][0] < h[m][0]) m = l;
        if (r < h.length && h[r][0] < h[m][0]) m = r;
        if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m;
      }
    }
    return top;
  }
}

function mergeK(lists) {
  const heap = new MinHeap();
  lists.forEach((l, i) => { if (l.length) heap.push([l[0], i, 0]); });
  const out = [];
  while (heap.size) {
    const [val, i, j] = heap.pop();
    out.push(val);
    if (j + 1 < lists[i].length) heap.push([lists[i][j + 1], i, j + 1]);
  }
  return out;
}

console.log(mergeK([[1, 4, 7], [2, 5], [3, 6, 9]]));   // [1, 2, 3, 4, 5, 6, 7, 9]`,
`for (let t = 0; t < 100; t++) {
  const L = Array.from({ length: Math.floor(Math.random() * 6) }, () => Array.from({ length: Math.floor(Math.random() * 6) }, () => Math.floor(Math.random() * 20)).sort((a, b) => a - b));
  assert.deepStrictEqual(mergeK(L), L.flat().sort((a, b) => a - b));
}
assert.deepStrictEqual(mergeK([]), []); assert.deepStrictEqual(mergeK([[], []]), []);`,
`import java.util.*;

class Solution {
    static List<Integer> mergeK(List<int[]> lists) {
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));   // {value, list, index}
        for (int i = 0; i < lists.size(); i++) if (lists.get(i).length > 0) heap.add(new int[]{lists.get(i)[0], i, 0});
        List<Integer> out = new ArrayList<>();
        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            out.add(top[0]);
            int[] src = lists.get(top[1]);
            if (top[2] + 1 < src.length) heap.add(new int[]{src[top[2] + 1], top[1], top[2] + 1});
        }
        return out;
    }
}`,
`#include <functional>
#include <queue>
#include <tuple>
#include <vector>

std::vector<int> mergeK(const std::vector<std::vector<int>>& lists) {
    using T = std::tuple<int, int, int>;                       // value, list, index
    std::priority_queue<T, std::vector<T>, std::greater<T>> heap;
    for (int i = 0; i < (int)lists.size(); i++) if (!lists[i].empty()) heap.emplace(lists[i][0], i, 0);
    std::vector<int> out;
    while (!heap.empty()) {
        auto [val, i, j] = heap.top();
        heap.pop();
        out.push_back(val);
        if (j + 1 < (int)lists[i].size()) heap.emplace(lists[i][j + 1], i, j + 1);
    }
    return out;
}`);

  L('ds-ll-add-two-numbers',
`class ListNode {
  constructor(val = 0, next = null) { this.val = val; this.next = next; }
}
const fromList = (xs) => xs.reduceRight((next, v) => new ListNode(v, next), null);
const toList = (n) => { const out = []; for (; n; n = n.next) out.push(n.val); return out; };

function addTwo(a, b) {                       // digits stored least significant first
  const dummy = new ListNode();
  let cur = dummy, carry = 0;
  while (a || b || carry) {
    const s = carry + (a ? a.val : 0) + (b ? b.val : 0);
    carry = Math.floor(s / 10);
    cur.next = new ListNode(s % 10);
    cur = cur.next;
    a = a ? a.next : null;
    b = b ? b.next : null;
  }
  return dummy.next;
}

console.log(toList(addTwo(fromList([2, 4, 3]), fromList([5, 6, 4]))));   // [7, 0, 8]`,
`const num = (xs) => xs.reduce((s, d, i) => s + d * 10 ** i, 0);
for (let t = 0; t < 100; t++) {
  const x = Array.from({ length: 1 + Math.floor(Math.random() * 8) }, () => Math.floor(Math.random() * 10));
  const y = Array.from({ length: 1 + Math.floor(Math.random() * 8) }, () => Math.floor(Math.random() * 10));
  assert.strictEqual(num(toList(addTwo(fromList(x), fromList(y)))), num(x) + num(y));
}
assert.deepStrictEqual(toList(addTwo(fromList([9, 9]), fromList([1]))), [0, 0, 1]);`,
`import java.util.*;

class ListNode {
    int val;
    ListNode next;
    ListNode(int val) { this.val = val; }
}

class Solution {
    static ListNode fromList(int... xs) {
        ListNode dummy = new ListNode(0), cur = dummy;
        for (int x : xs) { cur.next = new ListNode(x); cur = cur.next; }
        return dummy.next;
    }

    static List<Integer> toList(ListNode n) {
        List<Integer> out = new ArrayList<>();
        for (; n != null; n = n.next) out.add(n.val);
        return out;
    }

    static ListNode addTwo(ListNode a, ListNode b) {       // digits stored least significant first
        ListNode dummy = new ListNode(0), cur = dummy;
        int carry = 0;
        while (a != null || b != null || carry != 0) {
            int s = carry + (a != null ? a.val : 0) + (b != null ? b.val : 0);
            carry = s / 10;
            cur.next = new ListNode(s % 10);
            cur = cur.next;
            a = a != null ? a.next : null;
            b = b != null ? b.next : null;
        }
        return dummy.next;
    }
}`,
`#include <vector>

struct Node {
    int val;
    Node* next;
    Node(int v, Node* n = nullptr) : val(v), next(n) {}
};

Node* fromList(const std::vector<int>& xs) {
    Node* head = nullptr;
    for (int i = (int)xs.size() - 1; i >= 0; i--) head = new Node(xs[i], head);
    return head;
}

std::vector<int> toList(Node* n) {
    std::vector<int> out;
    for (; n; n = n->next) out.push_back(n->val);
    return out;
}

Node* addTwo(Node* a, Node* b) {                          // digits stored least significant first
    Node dummy(0);
    Node* cur = &dummy;
    int carry = 0;
    while (a || b || carry) {
        int s = carry + (a ? a->val : 0) + (b ? b->val : 0);
        carry = s / 10;
        cur->next = new Node(s % 10);
        cur = cur->next;
        a = a ? a->next : nullptr;
        b = b ? b->next : nullptr;
    }
    return dummy.next;
}`);

  L('ds-ll-swap-pairs',
`class ListNode {
  constructor(val = 0, next = null) { this.val = val; this.next = next; }
}
const fromList = (xs) => xs.reduceRight((next, v) => new ListNode(v, next), null);
const toList = (n) => { const out = []; for (; n; n = n.next) out.push(n.val); return out; };

function swapPairs(head) {
  const dummy = new ListNode(0, head);
  let prev = dummy;
  while (prev.next && prev.next.next) {
    const a = prev.next, b = a.next;
    a.next = b.next; b.next = a; prev.next = b;     // prev -> b -> a -> rest
    prev = a;
  }
  return dummy.next;
}

console.log(toList(swapPairs(fromList([1, 2, 3, 4, 5]))));   // [2, 1, 4, 3, 5]`,
`assert.deepStrictEqual(toList(swapPairs(fromList([]))), []);
assert.deepStrictEqual(toList(swapPairs(fromList([1]))), [1]);
assert.deepStrictEqual(toList(swapPairs(fromList([1, 2]))), [2, 1]);
assert.deepStrictEqual(toList(swapPairs(fromList([1, 2, 3, 4]))), [2, 1, 4, 3]);
assert.deepStrictEqual(toList(swapPairs(fromList([0, 1, 2, 3, 4, 5, 6]))), [1, 0, 3, 2, 5, 4, 6]);`,
`import java.util.*;

class ListNode {
    int val;
    ListNode next;
    ListNode(int val) { this.val = val; }
}

class Solution {
    static ListNode fromList(int... xs) {
        ListNode dummy = new ListNode(0), cur = dummy;
        for (int x : xs) { cur.next = new ListNode(x); cur = cur.next; }
        return dummy.next;
    }

    static List<Integer> toList(ListNode n) {
        List<Integer> out = new ArrayList<>();
        for (; n != null; n = n.next) out.add(n.val);
        return out;
    }

    static ListNode swapPairs(ListNode head) {
        ListNode dummy = new ListNode(0), prev = dummy;
        dummy.next = head;
        while (prev.next != null && prev.next.next != null) {
            ListNode a = prev.next, b = a.next;
            a.next = b.next; b.next = a; prev.next = b;   // prev -> b -> a -> rest
            prev = a;
        }
        return dummy.next;
    }
}`,
`#include <vector>

struct Node {
    int val;
    Node* next;
    Node(int v, Node* n = nullptr) : val(v), next(n) {}
};

Node* fromList(const std::vector<int>& xs) {
    Node* head = nullptr;
    for (int i = (int)xs.size() - 1; i >= 0; i--) head = new Node(xs[i], head);
    return head;
}

std::vector<int> toList(Node* n) {
    std::vector<int> out;
    for (; n; n = n->next) out.push_back(n->val);
    return out;
}

Node* swapPairs(Node* head) {
    Node dummy(0, head);
    Node* prev = &dummy;
    while (prev->next && prev->next->next) {
        Node *a = prev->next, *b = a->next;
        a->next = b->next; b->next = a; prev->next = b;   // prev -> b -> a -> rest
        prev = a;
    }
    return dummy.next;
}`);

  L('ds-ll-reverse-k-group',
`class ListNode {
  constructor(val = 0, next = null) { this.val = val; this.next = next; }
}
const fromList = (xs) => xs.reduceRight((next, v) => new ListNode(v, next), null);
const toList = (n) => { const out = []; for (; n; n = n.next) out.push(n.val); return out; };

function reverseKGroup(head, k) {
  const dummy = new ListNode(0, head);
  let groupPrev = dummy;
  while (true) {
    let kth = groupPrev;
    for (let i = 0; i < k; i++) { kth = kth.next; if (!kth) return dummy.next; }   // a full group of k left?
    const groupNext = kth.next;
    let prev = groupNext, cur = groupPrev.next;
    while (cur !== groupNext) { const nxt = cur.next; cur.next = prev; prev = cur; cur = nxt; }   // reverse k nodes
    const first = groupPrev.next;       // old first is now the group's tail
    groupPrev.next = kth;
    groupPrev = first;
  }
}

console.log(toList(reverseKGroup(fromList([1, 2, 3, 4, 5]), 2)));   // [2, 1, 4, 3, 5]`,
`const ref = (xs, k) => { const out = []; for (let i = 0; i < xs.length; i += k) { const g = xs.slice(i, i + k); out.push(...(g.length === k ? g.reverse() : g)); } return out; };
for (let n = 0; n < 12; n++) for (let k = 1; k < 6; k++) {
  const xs = Array.from({ length: n }, (_, i) => i);
  assert.deepStrictEqual(toList(reverseKGroup(fromList(xs), k)), ref(xs, k));
}`,
`import java.util.*;

class ListNode {
    int val;
    ListNode next;
    ListNode(int val) { this.val = val; }
}

class Solution {
    static ListNode fromList(int... xs) {
        ListNode dummy = new ListNode(0), cur = dummy;
        for (int x : xs) { cur.next = new ListNode(x); cur = cur.next; }
        return dummy.next;
    }

    static List<Integer> toList(ListNode n) {
        List<Integer> out = new ArrayList<>();
        for (; n != null; n = n.next) out.add(n.val);
        return out;
    }

    static ListNode reverseKGroup(ListNode head, int k) {
        ListNode dummy = new ListNode(0), groupPrev = dummy;
        dummy.next = head;
        while (true) {
            ListNode kth = groupPrev;
            for (int i = 0; i < k; i++) { kth = kth.next; if (kth == null) return dummy.next; }   // a full group of k left?
            ListNode groupNext = kth.next, prev = groupNext, cur = groupPrev.next;
            while (cur != groupNext) { ListNode nxt = cur.next; cur.next = prev; prev = cur; cur = nxt; }   // reverse k nodes
            ListNode first = groupPrev.next;    // old first is now the group's tail
            groupPrev.next = kth;
            groupPrev = first;
        }
    }
}`,
`#include <vector>

struct Node {
    int val;
    Node* next;
    Node(int v, Node* n = nullptr) : val(v), next(n) {}
};

Node* fromList(const std::vector<int>& xs) {
    Node* head = nullptr;
    for (int i = (int)xs.size() - 1; i >= 0; i--) head = new Node(xs[i], head);
    return head;
}

std::vector<int> toList(Node* n) {
    std::vector<int> out;
    for (; n; n = n->next) out.push_back(n->val);
    return out;
}

Node* reverseKGroup(Node* head, int k) {
    Node dummy(0, head);
    Node* groupPrev = &dummy;
    while (true) {
        Node* kth = groupPrev;
        for (int i = 0; i < k; i++) { kth = kth->next; if (!kth) return dummy.next; }   // a full group of k left?
        Node *groupNext = kth->next, *prev = groupNext, *cur = groupPrev->next;
        while (cur != groupNext) { Node* nxt = cur->next; cur->next = prev; prev = cur; cur = nxt; }   // reverse k nodes
        Node* first = groupPrev->next;          // old first is now the group's tail
        groupPrev->next = kth;
        groupPrev = first;
    }
}`);

  L('ds-ll-rotate-list',
`class ListNode {
  constructor(val = 0, next = null) { this.val = val; this.next = next; }
}
const fromList = (xs) => xs.reduceRight((next, v) => new ListNode(v, next), null);
const toList = (n) => { const out = []; for (; n; n = n.next) out.push(n.val); return out; };

function rotateRight(head, k) {
  if (!head || !head.next) return head;
  let n = 1, tail = head;
  while (tail.next) { tail = tail.next; n++; }
  k %= n;
  if (k === 0) return head;
  tail.next = head;                       // make a ring
  let newTail = head;
  for (let i = 0; i < n - k - 1; i++) newTail = newTail.next;
  const newHead = newTail.next;
  newTail.next = null;
  return newHead;
}

console.log(toList(rotateRight(fromList([1, 2, 3, 4, 5]), 2)));   // [4, 5, 1, 2, 3]`,
`for (let n = 0; n < 9; n++) for (let k = 0; k < 20; k++) {
  const xs = Array.from({ length: n }, (_, i) => i), m = n ? k % n : 0;
  const exp = n && m ? [...xs.slice(-m), ...xs.slice(0, -m)] : xs;
  assert.deepStrictEqual(toList(rotateRight(fromList(xs), k)), exp);
}`,
`import java.util.*;

class ListNode {
    int val;
    ListNode next;
    ListNode(int val) { this.val = val; }
}

class Solution {
    static ListNode fromList(int... xs) {
        ListNode dummy = new ListNode(0), cur = dummy;
        for (int x : xs) { cur.next = new ListNode(x); cur = cur.next; }
        return dummy.next;
    }

    static List<Integer> toList(ListNode n) {
        List<Integer> out = new ArrayList<>();
        for (; n != null; n = n.next) out.add(n.val);
        return out;
    }

    static ListNode rotateRight(ListNode head, int k) {
        if (head == null || head.next == null) return head;
        int n = 1;
        ListNode tail = head;
        while (tail.next != null) { tail = tail.next; n++; }
        k %= n;
        if (k == 0) return head;
        tail.next = head;                   // make a ring
        ListNode newTail = head;
        for (int i = 0; i < n - k - 1; i++) newTail = newTail.next;
        ListNode newHead = newTail.next;
        newTail.next = null;
        return newHead;
    }
}`,
`#include <vector>

struct Node {
    int val;
    Node* next;
    Node(int v, Node* n = nullptr) : val(v), next(n) {}
};

Node* fromList(const std::vector<int>& xs) {
    Node* head = nullptr;
    for (int i = (int)xs.size() - 1; i >= 0; i--) head = new Node(xs[i], head);
    return head;
}

std::vector<int> toList(Node* n) {
    std::vector<int> out;
    for (; n; n = n->next) out.push_back(n->val);
    return out;
}

Node* rotateRight(Node* head, int k) {
    if (!head || !head->next) return head;
    int n = 1;
    Node* tail = head;
    while (tail->next) { tail = tail->next; n++; }
    k %= n;
    if (k == 0) return head;
    tail->next = head;                      // make a ring
    Node* newTail = head;
    for (int i = 0; i < n - k - 1; i++) newTail = newTail->next;
    Node* newHead = newTail->next;
    newTail->next = nullptr;
    return newHead;
}`);

  L('ds-ll-sort-list',
`class ListNode {
  constructor(val = 0, next = null) { this.val = val; this.next = next; }
}
const fromList = (xs) => xs.reduceRight((next, v) => new ListNode(v, next), null);
const toList = (n) => { const out = []; for (; n; n = n.next) out.push(n.val); return out; };

function merge(a, b) {
  const dummy = new ListNode();
  let tail = dummy;
  while (a && b) {
    if (a.val <= b.val) { tail.next = a; a = a.next; } else { tail.next = b; b = b.next; }
    tail = tail.next;
  }
  tail.next = a || b;
  return dummy.next;
}

function sortList(head) {
  if (!head || !head.next) return head;
  let slow = head, fast = head.next;
  while (fast && fast.next) { slow = slow.next; fast = fast.next.next; }
  const mid = slow.next;
  slow.next = null;                       // cut into two halves
  return merge(sortList(head), sortList(mid));
}

console.log(toList(sortList(fromList([4, 2, 1, 3]))));   // [1, 2, 3, 4]`,
`for (let t = 0; t < 100; t++) {
  const xs = Array.from({ length: Math.floor(Math.random() * 30) }, () => Math.floor(Math.random() * 41) - 20);
  assert.deepStrictEqual(toList(sortList(fromList(xs))), [...xs].sort((a, b) => a - b));
}`,
`import java.util.*;

class ListNode {
    int val;
    ListNode next;
    ListNode(int val) { this.val = val; }
}

class Solution {
    static ListNode fromList(int... xs) {
        ListNode dummy = new ListNode(0), cur = dummy;
        for (int x : xs) { cur.next = new ListNode(x); cur = cur.next; }
        return dummy.next;
    }

    static List<Integer> toList(ListNode n) {
        List<Integer> out = new ArrayList<>();
        for (; n != null; n = n.next) out.add(n.val);
        return out;
    }

    static ListNode merge(ListNode a, ListNode b) {
        ListNode dummy = new ListNode(0), tail = dummy;
        while (a != null && b != null) {
            if (a.val <= b.val) { tail.next = a; a = a.next; } else { tail.next = b; b = b.next; }
            tail = tail.next;
        }
        tail.next = a != null ? a : b;
        return dummy.next;
    }

    static ListNode sortList(ListNode head) {
        if (head == null || head.next == null) return head;
        ListNode slow = head, fast = head.next;
        while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
        ListNode mid = slow.next;
        slow.next = null;                   // cut into two halves
        return merge(sortList(head), sortList(mid));
    }
}`,
`#include <vector>

struct Node {
    int val;
    Node* next;
    Node(int v, Node* n = nullptr) : val(v), next(n) {}
};

Node* fromList(const std::vector<int>& xs) {
    Node* head = nullptr;
    for (int i = (int)xs.size() - 1; i >= 0; i--) head = new Node(xs[i], head);
    return head;
}

std::vector<int> toList(Node* n) {
    std::vector<int> out;
    for (; n; n = n->next) out.push_back(n->val);
    return out;
}

Node* mergeLists(Node* a, Node* b) {
    Node dummy(0);
    Node* tail = &dummy;
    while (a && b) {
        if (a->val <= b->val) { tail->next = a; a = a->next; } else { tail->next = b; b = b->next; }
        tail = tail->next;
    }
    tail->next = a ? a : b;
    return dummy.next;
}

Node* sortList(Node* head) {
    if (!head || !head->next) return head;
    Node *slow = head, *fast = head->next;
    while (fast && fast->next) { slow = slow->next; fast = fast->next->next; }
    Node* mid = slow->next;
    slow->next = nullptr;                   // cut into two halves
    return mergeLists(sortList(head), sortList(mid));
}`);

})();
