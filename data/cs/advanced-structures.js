/* CS track: structures beyond the core curriculum. Original text; see tools/ingest/stage3b.md. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.cs = OR.cs || [];
  OR.cs.push({
    id: 'advanced-structures', order: 30,
    title: 'Advanced data structures',
    blurb: 'Self-balancing trees, B-trees, mergeable heaps, file indexes and how memory is managed.',
    minutes: 110, tag: 'CS fundamentals',
    why: 'These are the structures inside ordered maps, database indexes and language runtimes. Interviews ask why they were chosen, rarely for a full implementation.',
    analogy: 'A workshop of special tools: each one costs something extra and pays off for one kind of job.',
    connects: [['Trees', '#/topic/trees', 'the plain BST these keep balanced'], ['Heaps', '#/topic/heaps', 'the binary heap these extend'], ['Databases deep dive', '#/cs/databases-deep', 'B+ trees and LSM trees in real engines']],
    sections: [
      { id: 'choosing', title: 'When a plain tree or binary heap is not enough', body: `Think of a toolbox. Most days a hammer and a screwdriver are enough; a few jobs need a special tool, and the skill is knowing that it exists and what it costs. The analogy breaks in one place: you rarely build these structures yourself, because a library or a database already contains them. What interviews test is whether you can say **why** it chose that one.

**Why it matters:** "how does a database index work?", "what is inside \`TreeMap\`?" and "why not a Fibonacci heap?" are follow-up questions that separate a memorised answer from an understood one.

This track builds on [trees](#/topic/trees) and [heaps](#/topic/heaps). A **binary search tree** finds keys in O(height) steps, so much of what follows is a way to keep the height small, or to make each step cheaper.

| Problem | Structure |
|---|---|
| Sorted inserts turn a BST into a list | AVL or red-black tree |
| A few keys are asked for again and again | Splay tree |
| Data lives on disk, one block per read | B-tree or B+ tree |
| Two priority queues must be combined | Binomial or Fibonacci heap |
| In-order walk with no stack | Threaded tree |

**Rotation** is the one move behind most balanced trees. It lifts a child above its parent while keeping the left-to-right key order.

\`\`\`py
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def inorder(n):
    return inorder(n.left) + [n.key] + inorder(n.right) if n else []

def rotate_right(y):
    x = y.left
    y.left, x.right = x.right, y
    return x

t = Node(30, Node(20, Node(10), Node(25)), Node(40))
before = inorder(t)
t = rotate_right(t)
assert t.key == 20 and inorder(t) == before
\`\`\`

Only three links change, so a rotation is O(1). The subtree holding 25 moves from the right of 20 to the left of 30, which is still correct because 25 lies between them.

**In an interview:** state the guarantee (worst case, amortized or average), then the price (extra memory, extra code, poor cache use).

**Learn more:** [Tree rotation](https://en.wikipedia.org/wiki/Tree_rotation)` },
      { id: 'avl', title: 'AVL trees: balance checked at every node', body: `Picture a mobile hanging over a cot: each bar stays level only if neither side is much heavier. An AVL tree applies that to **height**: at every node, the left and right subtrees may differ by at most one level. The analogy breaks because an AVL tree measures height, not weight: one side can hold many more nodes and still be legal.

**Why it matters:** an ordinary BST fed sorted keys becomes a chain with O(n) search. AVL keeps the height below about 1.45 log2 n, so search, insert and delete are O(log n) in the worst case.

The **balance factor** is height(left) - height(right) and must be -1, 0 or +1. After an insert, walk back up and fix the first node that reaches +2 or -2. The path from that node toward the new key names the case:

| Case | Shape | Fix |
|---|---|---|
| LL | left child, left side | rotate right |
| RR | right child, right side | rotate left |
| LR | left child, right side | rotate child left, then node right |
| RL | right child, left side | rotate child right, then node left |

\`\`\`py
def h(n): return n[3] if n else 0

def make(key, l, r): return (key, l, r, 1 + max(h(l), h(r)))

def balance(key, l, r):
    if h(l) - h(r) > 1:
        k, a, b, _ = l
        if h(a) >= h(b):                       # LL
            return make(k, a, make(key, b, r))
        bk, b1, b2, _ = b                      # LR
        return make(bk, make(k, a, b1), make(key, b2, r))
    if h(r) - h(l) > 1:
        k, a, b, _ = r
        if h(b) >= h(a):                       # RR
            return make(k, make(key, l, a), b)
        ak, a1, a2, _ = a                      # RL
        return make(ak, make(key, l, a1), make(k, a2, b))
    return make(key, l, r)

def insert(n, x):
    if not n: return make(x, None, None)
    key, l, r, _ = n
    if x < key: return balance(key, insert(l, x), r)
    return balance(key, l, insert(r, x))

root = None
for x in range(1, 128):        # sorted input, the worst case for a plain BST
    root = insert(root, x)
assert h(root) == 7
\`\`\`

This version builds new tuples instead of moving pointers, which makes the four cases easy to read: the middle key of the three always ends up on top.

An insert needs at most **one** single or double rotation, because the fix restores the old subtree height. A **delete** can shorten a subtree, so it may need rebalancing at every level up to the root. Each node stores a height or a two-bit balance factor.

**In an interview:** AVL is more strictly balanced than red-black, so lookups are a little faster and updates do a little more work.

**Learn more:** [AVL tree](https://en.wikipedia.org/wiki/AVL_tree)` },
      { id: 'red-black', title: 'Red-black trees: balance by colouring', body: `Think of a rule for spacing service stations on a motorway: every route must pass the same number of **major** stations, and two minor ones can never be next to each other. Then no route can be more than twice as long as another. Red-black trees use colours to enforce exactly that. The analogy breaks because the colours are bookkeeping, not data: they mean nothing about the keys.

**Why it matters:** this is the usual engine behind ordered maps (Java's \`TreeMap\`, common C++ \`std::map\` implementations) and appears inside the Linux kernel. Python has no built-in ordered tree, which is why its interview solutions use \`bisect\` or \`heapq\`.

The rules:

1. Every node is red or black.
2. The root is black.
3. Empty leaves (NIL) count as black.
4. A red node has black children.
5. Every path from a node down to NIL has the same number of black nodes.

Rules 4 and 5 give height at most 2 log2(n + 1).

**Insert:** add the node as in a BST and colour it **red**, so rule 5 cannot break. Only "red parent" needs repair:

| Uncle (parent's sibling) | Repair |
|---|---|
| Red | Recolour parent and uncle black, grandparent red, then repeat at the grandparent |
| Black, node on the inner side | Rotate at the parent to make it the outer case |
| Black, node on the outer side | Rotate at the grandparent, swap colours; finished |

Finally paint the root black. An insert does at most two rotations and a delete at most three; the rest is recolouring. Delete is the harder case: removing a black node leaves one path short, and the fix borrows blackness from the sibling's side.

A checker is a good way to test understanding:

\`\`\`py
def black_height(n):
    """n = (colour, key, left, right) or None. Returns height or raises."""
    if n is None: return 1
    colour, _, left, right = n
    if colour == 'R':
        assert all(c is None or c[0] == 'B' for c in (left, right)), 'red-red'
    a, b = black_height(left), black_height(right)
    assert a == b, 'unequal black height'
    return a + (colour == 'B')

leaf = lambda c, k: (c, k, None, None)
good = ('B', 20, leaf('B', 10), ('R', 40, leaf('B', 30), leaf('B', 50)))
assert black_height(good) == 3
\`\`\`

**In an interview:** you are rarely asked to code delete. Give the rules, why they bound the height, and the trade against AVL: looser balance, cheaper updates.

**Learn more:** [Red-black tree](https://en.wikipedia.org/wiki/Red%E2%80%93black_tree)` },
      { id: 'splay', title: 'Splay trees: what you used last sits on top', body: `Think of a stack of papers on a desk: whatever you just used goes back on top, so the things you use often are always near your hand. A splay tree moves every accessed key to the root. The analogy breaks because a splay is not a simple "move to front": it reshapes the whole access path.

**Why it matters:** there is no balance information at all, yet any sequence of m operations on n keys costs O((m + n) log n). That is an **amortized** bound: one operation may take O(n), but it cannot keep happening. Real traffic is often skewed, and hot keys become very cheap. This suits caches.

Repeat these steps until node x is the root (p is its parent, g its grandparent):

| Step | When | Rotations |
|---|---|---|
| Zig | p is the root | x over p |
| Zig-zig | x and p are children on the same side | p over g first, then x over p |
| Zig-zag | x and p on opposite sides | x over p, then x over g |

The order in zig-zig matters. Rotating x up twice in a row would also bring it to the root, but leaves long chains in place and loses the amortized bound.

\`\`\`py
class N:
    def __init__(s, k, l=None, r=None): s.k, s.l, s.r = k, l, r

def right(y):
    x = y.l; y.l, x.r = x.r, y; return x

def left(x):
    y = x.r; x.r, y.l = y.l, x; return y

def splay(t, k):
    if t is None or t.k == k: return t
    if k < t.k:
        if t.l is None: return t
        if k < t.l.k:                         # zig-zig
            t.l.l = splay(t.l.l, k); t = right(t)
        elif k > t.l.k:                       # zig-zag
            t.l.r = splay(t.l.r, k)
            if t.l.r: t.l = left(t.l)
        return right(t) if t.l else t
    if t.r is None: return t
    if k > t.r.k:
        t.r.r = splay(t.r.r, k); t = left(t)
    elif k < t.r.k:
        t.r.l = splay(t.r.l, k)
        if t.r.l: t.r = right(t.r)
    return left(t) if t.r else t

root = None
for k in range(1, 8):              # build a left chain
    root = N(k, l=root)
root = splay(root, 1)
assert root.k == 1
\`\`\`

A missing key splays the last node visited. Insert splays near the key and splits there; delete splays the key, removes the root, then joins the two halves by splaying the largest key on the left.

**Watch out:** even a lookup changes the tree, so readers need a write lock in multithreaded code.

**Learn more:** [Splay tree](https://en.wikipedia.org/wiki/Splay_tree)` },
      { id: 'threaded', title: 'Threaded trees: use the empty pointers', body: `Imagine a museum where dead-end rooms have a sign saying "next exhibit this way" instead of a blank wall. You can tour everything without keeping notes on how you got there. The analogy breaks because signs must be repainted whenever rooms are added or removed.

**Why it matters:** a binary tree with n nodes has n + 1 empty child links. A **threaded tree** stores in them a shortcut to the in-order neighbour, so in-order traversal needs no recursion and no stack. That helps when memory is tight or when you need "the next key" from any node.

- **One-way (right-threaded):** an empty right link points to the in-order successor.
- **Two-way:** empty left links also point to the predecessor.

Each link needs a flag saying whether it is a real child or a thread.

\`\`\`py
class N:
    def __init__(s, key):
        s.key, s.left, s.right, s.thread = key, None, None, True

def insert(root, key):
    cur = root
    while True:
        if key < cur.key:
            if cur.left is None:
                new = N(key); new.right = cur          # parent is the successor
                cur.left = new; return
            cur = cur.left
        else:
            if cur.thread or cur.right is None:
                new = N(key); new.right = cur.right    # inherit the parent's thread
                cur.right, cur.thread = new, False; return
            cur = cur.right

def walk(root):
    cur = root
    while cur.left: cur = cur.left
    while cur:
        yield cur.key
        if cur.thread:
            cur = cur.right
        else:
            cur = cur.right
            while cur.left: cur = cur.left

root = N(50)
for k in (30, 70, 20, 40, 60):
    insert(root, k)
assert list(walk(root)) == [20, 30, 40, 50, 60, 70]
\`\`\`

The rule for moving on: follow a thread directly; after following a real right child, go as far left as possible. The whole walk is O(n) with O(1) extra space.

**Trade-off:** insert and delete must maintain the threads, so they are more fiddly.

**How it connects:** **Morris traversal** (see [trees](#/topic/trees)) creates the same threads temporarily and removes them as it goes, so it needs no flags. If an interviewer asks for O(1) space traversal of an ordinary tree, that is the answer.

**Learn more:** [Threaded binary tree](https://en.wikipedia.org/wiki/Threaded_binary_tree)` },
      { id: 'two-three', title: '2-3 trees: balance by splitting upward', body: `Picture a committee table that seats two. When a third person arrives, the table splits into two tables and one person is promoted to the committee above. A 2-3 tree grows like that. The analogy breaks because the promoted item is chosen by order: always the middle key.

**Why it matters:** it is the smallest and clearest example of a tree that stays perfectly level, and it explains both B-trees and red-black trees.

Two kinds of node:

- **2-node:** one key, two children (smaller, larger).
- **3-node:** two keys, three children (smaller, between, larger).

Every leaf is at the same depth, always. So the height is between log3 n and log2 n.

**Search** compares with one or two keys and goes down the matching gap. A key equal to one in the node is found right there.

**Insert** always goes to a leaf. If the leaf then holds three keys, split it: the left and right keys become two nodes and the middle key moves up into the parent. The parent may overflow and split in turn. If the root splits, a new root appears, and this is the **only** way the tree gets taller. It grows at the top, not at the bottom.

\`\`\`py
def split3(keys):
    """An overfull node of three keys -> (left, promoted, right)."""
    a, b, c = sorted(keys)
    return [a], b, [c]

assert split3([30, 10, 20]) == ([10], 20, [30])
\`\`\`

Trace inserting 10, 20, 30, 40, 50:

1. 10, then 20: one leaf [10, 20].
2. 30: [10, 20, 30] splits; 20 becomes the root, with leaves [10] and [30].
3. 40: joins [30] to give [30, 40].
4. 50: [30, 40, 50] splits; 40 moves up: root [20, 40] with leaves [10], [30], [50].

Notice that sorted input, which ruins a plain BST, leaves this tree level.

**Delete** reverses the ideas. Swap an internal key with its in-order successor so the removal happens at a leaf. If a node is left empty, borrow a key from a sibling through the parent; if no sibling can spare one, merge and pull a key down. Merges can cascade up, and the tree shrinks when the root empties.

**How it connects:** a B-tree is this idea with hundreds of keys per node. A red-black tree can be read as a 2-3-4 tree (the variant allowing 4-nodes), where a red node is glued to its black parent; the left-leaning red-black tree matches 2-3 trees exactly.

**Learn more:** [2-3 tree](https://en.wikipedia.org/wiki/2%E2%80%933_tree)` },
      { id: 'b-tree', title: 'B-trees: wide nodes for slow storage', body: `A library catalogue with drawers works better than a chain of single cards: open one drawer, scan many labels, and you have ruled out almost everything. A B-tree puts many keys in one node so that one disk read rules out most of the data. The analogy breaks because B-tree nodes split and merge on their own to stay balanced.

**Why it matters:** reading storage costs far more than comparing numbers already in memory, so the goal is few **node visits**, not few comparisons.

A B-tree of **order m**:

- Each node has at most m children and m - 1 sorted keys.
- Every internal node except the root has at least ceil(m / 2) children.
- All leaves are on the same level.

(Some books define a "minimum degree" instead. Check which one you are reading.)

With order 200, a node holds up to 199 keys, and three full levels hold 200^3 - 1, about 8 million keys. Even half full, a million keys fit in three levels. A search still costs about 20 comparisons in total for a million keys, the same as binary search; the saving is in disk reads.

**Insert** into a leaf; when a node overflows, split it and move the median up. **Delete** from a leaf (swap with the predecessor or successor first if the key is internal); when a node drops below the minimum, borrow from a sibling through the parent, or merge with it.

\`\`\`py
from bisect import bisect_left, insort

ORDER = 4                                   # at most 3 keys per node

def insert(node, key):
    """node = [keys, children]. Returns (median, right) if it split."""
    keys, kids = node
    if kids:
        i = bisect_left(keys, key)
        up = insert(kids[i], key)
        if up:
            keys.insert(i, up[0]); kids.insert(i + 1, up[1])
    else:
        insort(keys, key)
    if len(keys) < ORDER:
        return None
    m = len(keys) // 2
    right = [keys[m + 1:], kids[m + 1:]]
    median = keys[m]
    del keys[m:]; del kids[m + 1:]
    return median, right

root = [[], []]
for k in range(1, 21):
    up = insert(root, k)
    if up:
        root = [[up[0]], [root, up[1]]]     # the tree grows at the top

def walk(n):
    ks, ch = n
    if not ch: return ks[:]
    out = []
    for i, c in enumerate(ch):
        out += walk(c) + ks[i:i + 1]
    return out

assert walk(root) == list(range(1, 21))
\`\`\`

**In an interview:** say "high fan-out means a short tree means few page reads", then mention splits keeping all leaves level.

**Learn more:** [B-tree](https://en.wikipedia.org/wiki/B-tree)` },
      { id: 'b-plus', title: 'B+ trees: all records in linked leaves', body: `Think of a textbook: the contents pages only point the way, all the material is in the chapters, and the chapters follow each other in order. A B+ tree separates directions from data the same way. The analogy breaks because a book's contents never reorganise themselves.

**Why it matters:** this is the default index shape in many relational databases.

The differences from a B-tree:

| | B-tree | B+ tree |
|---|---|---|
| Where records are | any node | leaves only |
| Internal nodes hold | keys and records | keys as signposts |
| Leaves linked | no | yes, left to right |
| Range query | walk up and down the tree | find the first leaf, then follow links |

Because internal nodes carry no records, more keys fit in a page, so the tree is wider and shorter. The upper levels are small enough to stay cached in memory, and often a lookup costs only one or two real disk reads. Nothing requires internal nodes to be in memory, though: caching is what makes it happen.

A subtle point about splits:

- **Leaf split:** the middle key is **copied** up, because the record must stay in a leaf.
- **Internal split:** the middle key **moves** up, as in a B-tree.

The same key can therefore appear both as a signpost and in a leaf. Deleting a record does not require removing its signpost.

\`\`\`py
from bisect import bisect_left, bisect_right

leaves = [[3, 7], [12, 18], [25, 31], [40, 44]]   # linked in list order
signposts = [12, 25, 40]                          # first key of leaves 2..4

def range_query(lo, hi):
    out, i = [], bisect_right(signposts, lo)      # one descent
    while i < len(leaves):
        for k in leaves[i][bisect_left(leaves[i], lo):]:
            if k > hi: return out
            out.append(k)
        i += 1                                    # follow the leaf link
    return out

assert range_query(7, 31) == [7, 12, 18, 25, 31]
\`\`\`

The cost of a range query is O(log n + k) for k results.

**How it connects:** [databases deep dive](#/cs/databases-deep) covers composite indexes, write costs and LSM trees, the main alternative for write-heavy systems.

**Learn more:** [B+ tree](https://en.wikipedia.org/wiki/B%2B_tree)` },
      { id: 'binomial', title: 'Binomial heaps: merging like binary addition', body: `Think of coins in sizes 1, 2, 4, 8, with at most one of each. Combining two purses is carrying: two 4s become one 8. A binomial heap holds trees of those sizes and merges them the same way. The analogy breaks because joining two trees also has to respect the values: the smaller root must go on top.

**Why it matters:** a binary heap (see [heaps](#/topic/heaps)) takes O(n) to merge two heaps. A binomial heap does it in O(log n). Structures that merge quickly are called **mergeable heaps**.

A **binomial tree B_k** is built by making one B_(k-1) a child of another. So it has exactly 2^k nodes, height k, a root with k children, and C(k, d) nodes at depth d (that is where the name comes from).

A binomial heap is a list of binomial trees, each obeying the min-heap rule, with **at most one tree of each order**. The orders present are the 1 bits of n: a heap of 13 = 1101 in binary has B_3, B_2 and B_0.

| Operation | How | Cost |
|---|---|---|
| Find min | scan the roots | O(log n), O(1) if cached |
| Union | add the two binary numbers, linking equal orders | O(log n) |
| Insert | union with a single node | O(log n) worst, O(1) amortized |
| Extract min | remove that root; its children form a heap; union | O(log n) |
| Decrease key | bubble up toward the root | O(log n) |
| Delete | decrease to minus infinity, then extract | O(log n) |

\`\`\`py
def link(a, b):                       # trees are (key, children)
    if b[0] < a[0]: a, b = b, a
    return (a[0], a[1] + [b])

def add(heap, tree):                  # heap: {order: tree}
    order = len(tree[1])
    while order in heap:              # carry, as in binary addition
        tree = link(tree, heap.pop(order))
        order += 1
    heap[order] = tree

def pop_min(heap):
    order = min(heap, key=lambda o: heap[o][0])
    key, children = heap.pop(order)
    for child in children:
        add(heap, child)
    return key

h = {}
for x in [9, 4, 7, 1, 8, 2, 6]:
    add(h, (x, []))
assert sorted(h) == [0, 1, 2]         # 7 is 111 in binary
assert [pop_min(h) for _ in range(7)] == [1, 2, 4, 6, 7, 8, 9]
\`\`\`

The real structure links each node to its parent, first child and next sibling so decrease-key can walk upward.

**Learn more:** [Binomial heap](https://en.wikipedia.org/wiki/Binomial_heap)` },
      { id: 'fibonacci', title: 'Fibonacci heaps: postpone the tidying', body: `Some people throw mail in a pile and sort it only when they need to find something. A Fibonacci heap is that lazy: new items just join a list of trees, and order is restored only when the minimum is removed. The analogy breaks because it also tracks damage inside the trees, so they never get too thin.

**Why it matters:** decrease-key in O(1) amortized gives Dijkstra and Prim a bound of O(E + V log V). It is the standard theory answer to "can we do better than a binary heap?".

**Structure:** a circular list of heap-ordered trees, a pointer to the smallest root, and a **mark** bit on each node.

- **Insert / union:** splice into the root list and update the minimum. O(1).
- **Extract min:** move its children to the root list, then **consolidate**: link roots of equal degree until all degrees differ. O(log n) amortized.
- **Decrease key:** if the heap rule breaks, cut the node and make it a root.
- **Cascading cut:** a mark means "this node has already lost one child since becoming a child". Losing a second one cuts it too, and so on upward.

The cascading cut guarantees that the size of a tree grows exponentially with its root's degree (the bound involves the Fibonacci numbers), so degrees stay O(log n). That gives the name.

| Operation | Binary heap | Binomial heap | Fibonacci heap (amortized) |
|---|---|---|---|
| Find min | O(1) | O(log n) or O(1) cached | O(1) |
| Insert | O(log n) | O(log n) | O(1) |
| Extract min | O(log n) | O(log n) | O(log n) |
| Decrease key | O(log n) | O(log n) | O(1) |
| Union | O(n) | O(log n) | O(1) |

**The catch:** large constants, four pointers per node and poor cache behaviour. In practice a binary or d-ary heap, or a pairing heap, usually wins. A single extract-min can cost O(n) after many cheap inserts.

In everyday code, skip decrease-key completely: push a new entry and ignore stale ones when popped.

\`\`\`py
import heapq
best, pq = {'a': 0}, [(0, 'a')]
def relax(node, d):
    if d < best.get(node, float('inf')):
        best[node] = d
        heapq.heappush(pq, (d, node))     # old entry stays behind

relax('b', 9); relax('b', 4)
seen = []
while pq:
    d, node = heapq.heappop(pq)
    if d == best[node]:                   # skip stale
        seen.append((node, d))
assert seen == [('a', 0), ('b', 4)]
\`\`\`

**Learn more:** [Fibonacci heap](https://en.wikipedia.org/wiki/Fibonacci_heap)` },
      { id: 'edge-records', title: 'Specialised graph layouts', body: `In a phone's contacts, a friendship could be written twice (once in each person's list) or once on a shared card that both lists point to. Graph layouts make the same choice. The analogy breaks because real code usually accepts the duplication for simplicity.

**Why it matters:** the usual adjacency list and matrix (see [graphs](#/topic/graphs)) are not the only options, and the alternatives answer "what if edges carry data?" or "what if memory is tight?".

- **Adjacency multi-list:** each undirected edge is **one** record holding both endpoints and two "next" links, one for each endpoint's list. Marking or updating an edge happens once. Useful when an algorithm works edge by edge, such as walking each edge exactly once.
- **Triangular matrix:** an undirected matrix is symmetric, so store only the cells with i >= j. Cell (i, j), counting from 0, sits at i(i + 1) / 2 + j. That halves the memory and keeps O(1) lookup.
- **Edge list plus ids:** each edge has an index, and every vertex keeps a list of edge ids. This is the common modern form of the multi-list.

\`\`\`py
def cell(i, j):
    if j > i: i, j = j, i
    return i * (i + 1) // 2 + j

n = 4
store = [0] * (n * (n + 1) // 2)
store[cell(1, 3)] = 7
assert store[cell(3, 1)] == 7 and len(store) == 10

edges, adj, used = [(0, 1), (1, 2), (2, 0)], [[], [], []], [False] * 3
for e, (u, v) in enumerate(edges):
    adj[u].append(e); adj[v].append(e)

def other(e, u):
    a, b = edges[e]
    return a + b - u

used[0] = True                       # one mark, seen from both ends
assert used[adj[0][0]] and used[adj[1][0]]
assert other(0, 0) == 1
\`\`\`

The same triangular trick works for any symmetric table, such as a matrix of distances between cities.

**In an interview:** pick the adjacency list by default, and mention edge ids as soon as the problem says "use each edge once" or gives several edges between the same pair.

**Learn more:** [Adjacency list](https://en.wikipedia.org/wiki/Adjacency_list)` },
      { id: 'file-organization', title: 'How records are laid out in a file', body: `A cassette tape, a wall of numbered lockers and a shop with an aisle directory are three ways of finding things. Files use all three. The analogy breaks because storage is read in blocks, so "one item" always arrives with its neighbours.

**Why it matters:** databases are built on these layouts, and "why is this query slow?" often means "the layout does not match the access pattern".

The vocabulary: a **field** stores one fact, a **record** is a group of fields about one thing, a **file** is a collection of records, and a **key** is the field that identifies a record. A **text file** stores characters you can read; a **binary file** stores bytes in the program's own format, which is compact but needs a program that knows the layout.

| Organisation | Find a record by | Good for | Weak at |
|---|---|---|---|
| Sequential | reading from the start | full reports, logs, tape | single lookups and changes |
| Relative (direct) | record number x record size | instant access when you know the number | needs fixed-size records; gaps waste space |
| Indexed sequential | looking up the key in an index | both lookups and ordered scans | extra space; inserts need upkeep |

Relative files rest on one line of arithmetic. With records numbered from 0, record i starts at base + i x size.

\`\`\`py
import io, struct
REC = struct.Struct('<I12s')              # 4-byte id, 12-byte name: 16 bytes
f = io.BytesIO()                          # behaves like a binary file
for ident, name in [(1, b'Ada'), (2, b'Grace'), (3, b'Edsger')]:
    f.write(REC.pack(ident, name))

f.seek(2 * REC.size)                      # jump straight to record 2
ident, name = REC.unpack(f.read(REC.size))
assert ident == 3 and name.rstrip(b'\\0') == b'Edsger'
\`\`\`

Files are commonly rewritten rather than edited in the middle: you cannot insert bytes into the middle of a file without moving everything after them. Deleting is usually a "deleted" marker, cleaned up later.

**Tip:** write binary formats with an explicit byte order (the \`<\` above), or files may not read back on another machine. In C, check the result of every read, not only the end-of-file flag.

**Learn more:** [Computer file](https://en.wikipedia.org/wiki/Computer_file)` },
      { id: 'indexing', title: 'Indexes: dense, sparse, multilevel, inverted', body: `The index at the back of a book lists a word and the pages to open, so you never read the whole book to find it. A file index does the same. The analogy breaks because a database index has to be updated on every write, and a printed one never does.

**Why it matters:** an index trades extra space and slower writes for much faster reads.

- **Primary index:** its key is the order the records are stored in. **Secondary index:** any other key.
- **Dense index:** one entry per record. It can answer "does this key exist?" without touching the data.
- **Sparse index:** one entry per block. Far smaller, but only works if the data is sorted by that key.
- **Multilevel index:** an index of the index, when the index itself no longer fits in memory.

Numbers: 1,000,000 records at 100 per block is 10,000 data blocks. A sparse index needs 10,000 entries; at 500 entries per index block that is 20 blocks, plus 1 top block. A lookup reads top, one index block, one data block: **3 reads**, against up to 10,000 for a scan.

\`\`\`py
from bisect import bisect_right
blocks = [[2, 5, 9], [14, 20, 23], [31, 38, 40]]
sparse = [b[0] for b in blocks]            # first key of each block

def lookup(key):
    i = bisect_right(sparse, key) - 1      # last entry <= key
    return i >= 0 and key in blocks[i]

assert lookup(20) and not lookup(21) and not lookup(1)
\`\`\`

Other kinds:

- **Inverted index:** maps each word to the documents containing it; storing positions too allows phrase search. It is the heart of text search.
- **Hashed index:** jumps to a bucket in O(1) average, but cannot answer ranges or give sorted order.
- **B+ tree index:** ranges and order, and it stays balanced as data grows.
- **ISAM** (older): a fixed index shaped like the disk (cylinder, then surface), with overflow areas that slow it down as data changes. B-trees replaced it because they reorganise themselves.

**Selectivity** is how few rows share each value; many distinct values means high selectivity. An index on a yes/no column rarely helps, because it still leaves about half the table to read.

**In an interview:** when asked to "add an index", say which queries it speeds up and what it costs on writes.

**Learn more:** [Database index](https://en.wikipedia.org/wiki/Database_index)` },
      { id: 'allocation', title: 'Where memory comes from: stack, heap and free lists', body: `The stack is a pile of trays: last on, first off. The heap is a car park: take any free space large enough, and leave whenever you like. The analogy breaks because a memory block cannot be split across two separate gaps.

**Why it matters:** leaks, crashes and "out of memory with plenty free" all come from how the heap is managed.

| Kind | Lifetime | Example |
|---|---|---|
| Static | whole program | globals |
| Automatic (stack) | until the block or call ends | local variables |
| Dynamic (heap) | until released | objects, growing arrays |

In C you manage the heap yourself: \`malloc\` reserves bytes (contents undefined), \`calloc\` reserves and zeroes, \`realloc\` resizes (the block may **move**), and \`free\` releases. Short C note on the classic trap:

\`\`\`c
int *tmp = realloc(a, n * sizeof *a);   /* keep the old pointer */
if (tmp == NULL) { /* a is still valid: handle it */ }
else a = tmp;
\`\`\`

Writing \`a = realloc(a, ...)\` loses the only pointer to the old block if the call fails. Also free a 2-D array row by row before freeing the row-pointer array.

An allocator keeps a **free list** of gaps and must choose one:

- **First fit:** take the first gap that is large enough. Fast.
- **Best fit:** take the smallest that fits. Leaves tiny slivers.
- **Worst fit:** take the largest, hoping the remainder stays useful.

**External fragmentation** means enough free memory in total but no single gap large enough. **Internal fragmentation** is waste inside a block that was rounded up. Allocators fight the first by **coalescing** neighbouring free blocks.

\`\`\`py
def first_fit(free, size):                 # free: list of [start, length]
    for gap in free:
        if gap[1] >= size:
            start = gap[0]
            gap[0] += size; gap[1] -= size
            return start

free = [[0, 30], [50, 80], [200, 40]]
assert first_fit(free, 60) == 50
assert sum(g[1] for g in free) == 90 and first_fit(free, 40) == 200
assert first_fit(free, 45) is None         # 50 bytes free, no gap of 45
\`\`\`

**How it connects:** [operating systems](#/cs/os) covers virtual memory, the layer underneath.

**Learn more:** [Memory management](https://en.wikipedia.org/wiki/Memory_management)` },
      { id: 'garbage-collection', title: 'Garbage collection: finding what nobody can reach', body: `A library clearing its shelves could keep a counter of holds on each book, or walk the building, tag every book someone can still get to, and recycle the rest. Those are the two basic collectors. The analogy breaks because a program cannot know whether you **will** use something, only whether you still **can**.

**Why it matters:** it removes whole classes of bugs (use-after-free, double free), at the price of CPU time and pauses.

- **Reference counting:** each object counts the pointers to it and is freed at zero. Immediate and predictable, but every pointer change costs, and a **cycle** of objects keeps itself alive.
- **Mark and sweep:** start from the **roots** (globals, stack), mark everything reachable, free the rest. Handles cycles; may pause the program.
- **Copying:** keep two areas, copy the live objects into the empty one, then swap. Leaves memory compact and costs in proportion to what survives, but needs spare space.
- **Generational:** most objects die young, so collect the young area often and old objects rarely.

Marking is just a graph traversal:

\`\`\`py
heap = {'a': ['b'], 'b': [], 'c': ['d'], 'd': ['c']}   # object -> references
roots = ['a']

def reachable(heap, roots):
    seen, todo = set(), list(roots)
    while todo:
        obj = todo.pop()
        if obj not in seen:
            seen.add(obj)
            todo.extend(heap[obj])
    return seen

counts = {k: sum(k in v for v in heap.values()) for k in heap}
assert counts['c'] == 1 and counts['d'] == 1          # counting keeps the cycle
assert set(heap) - reachable(heap, roots) == {'c', 'd'}
\`\`\`

CPython uses reference counting plus a cycle collector; Java and C# use tracing collectors that are generational and can move or run concurrently.

**Leaks still happen** with garbage collection: a cache that only grows, or a listener never removed, keeps objects reachable.

**Trade-offs:** collection timing is hard to predict, which matters for games and trading systems. Incremental and concurrent collectors shorten pauses but add overhead.

**How it connects:** [programming languages](#/cs/programming-languages) compares this with ownership and manual management.

**Learn more:** [Garbage collection](https://en.wikipedia.org/wiki/Garbage_collection_(computer_science))` },
    ],
    quiz: [
      { kind: 'concept', q: 'What does a single tree rotation preserve?', choices: ['The in-order sequence of keys', 'The height of every node', 'The number of leaves', 'The colour of every node'], answer: 0, explain: 'A rotation changes which node is on top but keeps the left-to-right key order, so it stays a valid search tree.' },
      { kind: 'pattern', q: 'Sorted keys 1, 2, 3 are inserted into an empty AVL tree. What happens at the third insert?', choices: ['A left rotation makes 2 the root', 'A right rotation makes 3 the root', 'Nothing, the tree is allowed to be a chain', 'A double rotation makes 3 the root'], answer: 0, explain: 'Node 1 reaches a height difference of 2 on its right-right side (the RR case), fixed by one left rotation.' },
      { kind: 'concept', q: 'Why is a new node in a red-black tree coloured red?', choices: ['It cannot change the number of black nodes on any path', 'Red nodes never need repair', 'It keeps the root black', 'It makes deletion unnecessary'], answer: 0, explain: 'Only the no-two-reds rule can break, and that is repaired with recolouring and at most two rotations.' },
      { kind: 'complexity', q: 'What does a splay tree guarantee?', choices: ['O(log n) amortized per operation, though one operation can be O(n)', 'O(log n) worst case for every operation', 'O(1) average lookup', 'A height never above 2 log n'], answer: 0, explain: 'It keeps no balance data; the bound is over a sequence of operations.' },
      { kind: 'concept', q: 'When does a B-tree grow taller?', choices: ['When the root splits', 'When any leaf receives a key', 'When a leaf splits', 'When a key is deleted'], answer: 0, explain: 'Splits move a median upward; only a root split adds a level, which keeps all leaves equal.' },
      { kind: 'complexity', q: 'Why do databases prefer a wide B+ tree to a balanced binary tree on disk?', choices: ['Far fewer page reads per lookup', 'Far fewer key comparisons in total', 'It needs no rebalancing', 'It uses no extra space'], answer: 0, explain: 'Comparisons are similar in number; the saving is that each node visit is one page and the tree is only a few levels.' },
      { kind: 'concept', q: 'A leaf of a B+ tree splits. What happens to the middle key?', choices: ['A copy goes to the parent and the key stays in a leaf', 'It moves to the parent and leaves the leaves', 'It is deleted', 'It moves to the sibling of the parent'], answer: 0, explain: 'Records live only in leaves, so the parent gets a signpost copy. Internal splits move the key instead.' },
      { kind: 'concept', q: 'A binomial heap holds 22 items. Which tree orders does it have?', choices: ['B4, B2 and B1', 'B4 and B3', 'B22 only', 'B3, B2, B1 and B0'], answer: 0, explain: '22 = 16 + 4 + 2, or 10110 in binary.' },
      { kind: 'complexity', q: 'Which operation is O(1) amortized in a Fibonacci heap but O(log n) in a binary heap?', choices: ['Decrease key', 'Extract min', 'Building from n items', 'Listing items in order'], answer: 0, explain: 'The node is cut and dropped into the root list; tidying waits for the next extract-min.' },
      { kind: 'bug', q: 'A sparse index is built over records stored in random order, and lookups miss existing keys. Why?', choices: ['A sparse index needs the data sorted by the indexed key', 'Sparse indexes cannot be searched', 'The index must be hashed first', 'Sparse indexes only work for text'], answer: 0, explain: 'The method finds the last entry not larger than the key and scans that block, which assumes sorted data. Use a dense index otherwise.' },
      { kind: 'concept', q: 'Which index cannot serve a range query such as price between 10 and 20?', choices: ['A hashed index', 'A B+ tree index', 'A sorted dense index', 'A multilevel sparse index'], answer: 0, explain: 'Hashing scatters neighbouring keys across buckets.' },
      { kind: 'bug', q: 'What is wrong with p = realloc(p, bigger)?', choices: ['If it fails, p becomes NULL and the old block is leaked', 'realloc can never move a block', 'realloc frees the block even on success without returning it', 'Nothing, it is the recommended form'], answer: 0, explain: 'Assign to a temporary, check it, then copy it into p.' },
      { kind: 'concept', q: 'Two objects point to each other and nothing else points to them. What happens?', choices: ['Plain reference counting never frees them; a tracing collector does', 'Both collectors free them at once', 'Neither approach can free them', 'They are freed when either count is read'], answer: 0, explain: 'Each keeps the other count at 1, but neither is reachable from a root.' },
      { kind: 'pattern', q: 'In a threaded tree, what does an empty right link hold?', choices: ['A pointer to the in-order successor', 'A pointer to the parent in all cases', 'A pointer to the root', 'The height of the node'], answer: 0, explain: 'That shortcut lets in-order traversal run without a stack.' },
    ],
    cards: [
      { id: 'rotation', front: 'What does a rotation do?', back: 'Lifts a child over its parent in O(1) while keeping in-order key order.' },
      { id: 'avl-rule', front: 'AVL balance rule?', back: 'At every node the two subtree heights differ by at most 1.' },
      { id: 'avl-cases', front: 'The four AVL cases and fixes?', back: 'LL: right rotation. RR: left. LR: left on child then right. RL: right on child then left.' },
      { id: 'rb-rules', front: 'Red-black rules?', back: 'Red or black; root black; NIL black; red nodes have black children; equal black count on every path down.' },
      { id: 'rb-height', front: 'Why is a red-black tree O(log n)?', back: 'Equal black counts and no two reds in a row: height at most 2 log2(n + 1).' },
      { id: 'avl-vs-rb', front: 'AVL or red-black?', back: 'AVL is tighter (faster lookups); red-black rebalances less on updates.' },
      { id: 'splay-steps', front: 'Splay steps?', back: 'Zig (parent is root), zig-zig (same side: rotate grandparent first), zig-zag (opposite sides).' },
      { id: 'splay-bound', front: 'Splay tree cost?', back: 'O(log n) amortized; a single operation can be O(n); lookups modify the tree.' },
      { id: 'threaded', front: 'What is a threaded binary tree?', back: 'Empty child links point to in-order neighbours, so traversal needs no stack.' },
      { id: 'two-three-grow', front: 'How does a 2-3 tree grow taller?', back: 'Only when the root splits.' },
      { id: 'b-order', front: 'B-tree of order m: limits?', back: 'At most m children and m-1 keys; non-root internal nodes have at least ceil(m/2) children; leaves level.' },
      { id: 'b-fix', front: 'B-tree overflow and underflow?', back: 'Overflow: split, median moves up. Underflow: borrow from a sibling through the parent, else merge.' },
      { id: 'bplus', front: 'B+ tree vs B-tree?', back: 'Records only in linked leaves; internal keys are signposts; range scans are easy.' },
      { id: 'binomial-tree', front: 'Facts about B_k?', back: '2^k nodes, height k, root degree k, C(k, d) nodes at depth d.' },
      { id: 'binomial-union', front: 'Binomial heap union?', back: 'Like binary addition: link two trees of equal order, carry upward. O(log n).' },
      { id: 'fib-lazy', front: 'Fibonacci heap idea?', back: 'Insert and union just join lists; extract-min consolidates; marks drive cascading cuts.' },
      { id: 'fib-practice', front: 'Why are Fibonacci heaps rare in practice?', back: 'Large constants and poor locality; binary or pairing heaps usually win.' },
      { id: 'file-orgs', front: 'Three file organisations?', back: 'Sequential, relative (direct by record number), indexed sequential.' },
      { id: 'dense-sparse', front: 'Dense vs sparse index?', back: 'Dense: entry per record. Sparse: entry per block, data must be sorted.' },
      { id: 'inverted', front: 'What is an inverted index for?', back: 'Word to documents (and positions); the basis of text search.' },
      { id: 'fits', front: 'First, best and worst fit?', back: 'First large enough; smallest that fits; largest gap.' },
      { id: 'fragmentation', front: 'External vs internal fragmentation?', back: 'Gaps too small between blocks, against waste inside a rounded-up block.' },
      { id: 'gc-kinds', front: 'Basic garbage collectors?', back: 'Reference counting, mark and sweep, copying; generational builds on them.' },
    ],
    related: { label: 'Trees topic', href: '#/topic/trees', note: 'Start there if BSTs are new.' }
  });
})();
