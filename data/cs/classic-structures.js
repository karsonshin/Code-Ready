/* Offer Ready: CS fundamentals, track. Memory layout and the classic structures the main lessons skip. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.cs = OR.cs || [];
  OR.cs.push({
    id: 'classic-structures',
    order: 29,
    title: 'Classic structures and memory layout',
    blurb: 'Pointers, array addressing, sparse and triangular matrices, strings and records in memory, linked list variants, shared-array stacks, expression notations and queue variants.',
    minutes: 80,
    tag: 'CS fundamentals',
    why: 'Python hides where data lives. C courses, systems interviews and performance work do not. Knowing how an array, a string or a list node actually sits in memory explains why some operations are free and others are slow, and it covers the classic questions (row-major addresses, sparse matrices, dangling pointers) that still appear in CS exams and screening rounds.',
    analogy: 'Memory is one very long street of numbered mailboxes, and every data structure is a rule for which box to open next.',
    connects: [
      ['Arrays and hashing', '#/topic/arrays-hashing', 'the two everyday structures built on this'],
      ['Linked lists', '#/topic/linked-lists', 'pointer rewiring in interview form'],
      ['Stacks', '#/topic/stacks', 'the call stack and expression parsing'],
      ['Queues', '#/topic/queues', 'ring buffers and deques'],
      ['How computers work', '#/cs/how-computers-work', 'the hardware under these layouts']
    ],
    sections: [
      { id: 'adt', title: 'What a data structure promises, and how to choose one', body: `
Think of a coffee shop line. The **rule** is "first come, first served". Whether people stand in a row or take numbered tickets is a different question. Programmers split the two the same way.

An **abstract data type** (ADT) is the rule: which operations exist and what they return. A **data structure** is one concrete way to store the data so those operations work. "Stack" is an ADT; an array with a top index and a chain of nodes are two structures that implement it.

Structures are often grouped like this:

| Group | Meaning | Examples |
|---|---|---|
| Primitive | built into the language | integer, float, boolean, character |
| Linear | items form one sequence | array, linked list, stack, queue |
| Non-linear | an item can lead to several others | tree, graph |

"Linear" describes the order of the items, not how they sit in memory: a linked list is linear but scattered.

To choose a structure, work in this order:

1. List the operations you must support (insert, delete, look up, find the smallest, iterate in order).
2. Estimate how often each runs and how big the data gets.
3. State any memory or latency limit.
4. Pick the simplest structure that meets the frequent operations.

When designing the code itself, you can work **top-down** (write the main steps first as calls to functions you fill in later) or **bottom-up** (build and test small pieces, then combine them). Real work mixes both.

Step 4 matters. If an array passes the limits, a balanced tree only adds bugs. The benefit of thinking in ADTs is that you can later swap the structure underneath without touching callers.

**Why it matters:** "which structure and why" is the core of most design and coding interviews. **Connects to:** [Big-O](#/topic/big-o).
` },
      { id: 'pointers', title: 'Addresses and pointers', body: `
A **pointer** is like a note that says "the parcel is in locker 57". The note is not the parcel. You can copy the note, change it to say 58, or throw it away, and the parcel is untouched. The analogy breaks in one place: a real locker number does not tell you what size of thing is inside, but a C pointer has a type, so the compiler knows how many bytes to read.

Every byte of memory has a number, its **address**. A pointer is a variable holding an address. In C:

| Code | Meaning |
|---|---|
| \`&x\` | the address of \`x\` |
| \`int *p = &x;\` | \`p\` holds that address |
| \`*p\` | **dereference**: read or write what \`p\` points to |
| \`p + 1\` | the next **element**, not the next byte |
| \`NULL\` | "points at nothing" |

Sizes depend on the platform. On today's common 64-bit systems an \`int\` is 4 bytes and a pointer is 8. Older textbooks use 2-byte integers, so never hard-code a size; use \`sizeof\`.

The classic failures:

- **Uninitialised pointer**: it holds a random address, so writing through it corrupts something.
- **Null dereference**: usually an immediate crash.
- **Dangling pointer**: it still holds the address of memory that was freed or went out of scope.
- **Memory leak**: the last pointer to a block is lost before the block is freed.

Python has no pointer syntax, yet every name is a reference to an object, which is why two names can share one list.

**Why it matters:** these four failures are behind many crashes and security bugs in C and C++ code. **Connects to:** [Operating systems](#/cs/os) for how addresses are mapped.
` },
      { id: 'array-address', title: 'Array addressing: why index access is O(1)', body: `
Houses on a street with equal plots: if the first starts at metre 1000 and each plot is 4 metres wide, the house with index 6 starts at 1000 + 6 × 4. You do not walk past the others.

An array is a **contiguous** block of equal-sized elements. With base address \`B\`, element size \`w\` and lower bound \`L\` (0 in most languages):

\`address(A[k]) = B + w * (k - L)\`

One multiply and one add, whatever the length. That is the whole reason indexing is O(1). The number of elements between two bounds is \`upper - lower + 1\`.

For an \`R\` × \`C\` grid with 0-based indices:

- **Row-major** (C, NumPy by default): \`B + w * (i * C + j)\`
- **Column-major** (Fortran, MATLAB): \`B + w * (j * R + i)\`

\`\`\`py
B, w, R, C = 2000, 4, 6, 7
i, j = 3, 5
print(B + w * (i * C + j))   # 2104
print(B + w * (j * R + i))   # 2132
\`\`\`

For three dimensions of sizes \`(P, R, C)\`, the row-major offset is \`(p * R + i) * C + j\`: the last index changes fastest.

A C two-dimensional array is one block. An array of row pointers (\`int **\`) is a different thing: each row can live anywhere and have its own length, and each access follows two addresses. You cannot use one where the other is expected.

Because an array hands a function only its starting address, C code must pass the length separately. Forgetting that is how reads run past the end.

**Why it matters:** the same arithmetic maps a 2D board to a 1D list and image pixels to bytes. **Connects to:** [Matrix problems](#/topic/matrix).
` },
      { id: 'special-matrices', title: 'Triangular and tridiagonal matrices', body: `
A mileage chart in a road atlas prints only one triangle: the distance from A to B equals B to A, so the other half would waste ink. When you know which cells must be zero (or repeated), you can skip storing them and compute where each kept cell lives.

- **Lower triangular**: every cell above the main diagonal (j > i) is zero.
- **Upper triangular**: every cell below it (j < i) is zero.
- **Tridiagonal**: only cells with |i − j| ≤ 1 can be non-zero.

An n × n triangle keeps n(n + 1)/2 cells. A tridiagonal matrix keeps 3n − 2.

Packing into one list, row by row, 0-based:

| Shape | Position of (i, j) |
|---|---|
| Lower triangular | \`i*(i+1)//2 + j\` |
| Upper triangular | \`i*n - i*(i-1)//2 + (j - i)\` |
| Tridiagonal | \`2*i + j\` |

The lower-triangle formula is just "rows 0 to i − 1 hold 1 + 2 + ... + i cells, then move j along".

\`\`\`py
n = 5
lower = [(i, j) for i in range(n) for j in range(i + 1)]
upper = [(i, j) for i in range(n) for j in range(i, n)]
tri = [(i, j) for i in range(n) for j in range(n) if abs(i - j) <= 1]
assert all(i*(i+1)//2 + j == k for k, (i, j) in enumerate(lower))
assert all(i*n - i*(i-1)//2 + j - i == k for k, (i, j) in enumerate(upper))
assert all(2*i + j == k for k, (i, j) in enumerate(tri))
print(len(lower), len(upper), len(tri))   # 15 15 13
\`\`\`

You could also pack column by column or diagonal by diagonal. The formula changes; the space does not.

**Why it matters:** DP tables where only \`i <= j\` is used have the same shape, and numerical libraries store banded matrices compactly. **Connects to:** [Interval DP](#/topic/interval-dp).
` },
      { id: 'sparse', title: 'Sparse matrices', body: `
A cinema with 500 seats and 6 people in it: you would write down the 6 occupied seats, not 494 empty ones. A matrix is **sparse** when almost all entries are zero (or some other default). Ratings (users × films) and web links (page × page) are typical: a dense table would not fit in memory.

Common layouts, with k non-zero values:

| Layout | Stores | Good for |
|---|---|---|
| Dictionary of keys | \`(row, col) -> value\` | building and random updates |
| Coordinate list (COO) | three arrays: row, column, value | loading data |
| Compressed sparse row (CSR) | values, column indices, and where each row starts | fast row reads and matrix × vector |
| Orthogonal linked lists | each node is on a row list and a column list | inserting and deleting while walking rows or columns |

CSR in plain Python:

\`\`\`py
dense = [[0, 0, 8, 0],
         [5, 0, 0, 0],
         [0, 0, 0, 0],
         [0, 2, 0, 9]]
vals, cols, start = [], [], [0]
for row in dense:
    for j, v in enumerate(row):
        if v:
            vals.append(v)
            cols.append(j)
    start.append(len(vals))

print(vals, cols, start)   # [8, 5, 2, 9] [2, 0, 1, 3] [0, 1, 2, 2, 4]
x = [1, 1, 1, 1]
print([sum(vals[p] * x[cols[p]] for p in range(start[i], start[i + 1]))
       for i in range(4)])   # [8, 5, 0, 11]
\`\`\`

The multiply touches k values instead of R × C. The trade-off: inserting a new non-zero into CSR shifts the arrays, O(k), so build with a dictionary or COO and convert.

In the linked version, setting a value back to zero should remove its node, or the structure slowly stops being sparse.

**Why it matters:** recommendation, search and machine learning libraries rely on these layouts. **Connects to:** [Graphs](#/topic/graphs), since an adjacency list is a sparse adjacency matrix.
` },
      { id: 'strings-memory', title: 'Strings in memory', body: `
A row of lettered tiles needs some way to say where the word ends. You can put a blank "stop" tile after the last letter, or write the tile count on the box.

- **Null-terminated** (C): a zero byte marks the end. "cat" needs 4 bytes. Finding the length means scanning, O(n), so calling \`strlen\` in a loop condition can turn a linear loop quadratic.
- **Length-prefixed** (Python, Java): the object stores its length, so \`len\` is O(1) and a zero character is just another character.

C strings are dangerous because nothing checks capacity. The old \`gets\` function had no way to limit input and was **removed** from the language standard in C11; use \`fgets\`, which takes the buffer size. Writing past the end of a buffer (**buffer overflow**) is a classic security hole. Also note that \`scanf("%s", ...)\` stops at the first space.

A character is stored as a number. In ASCII, \`A\`–\`Z\` are 65–90 and \`a\`–\`z\` are 97–122, a gap of 32 (one bit).

\`\`\`py
print(ord('A'), ord('a'), chr(ord('g') - 32))       # 65 97 G
print(len('héllo'), len('héllo'.encode('utf-8')))   # 5 6
\`\`\`

The second line is the modern catch: outside ASCII, one character can take several bytes, so byte length and character length differ. Use \`upper()\` and \`casefold()\` rather than adding 32 by hand, except in problems that promise plain ASCII.

Dictionary order compares character codes left to right, so all ASCII capitals sort before all lowercase letters, and a prefix sorts before the longer word. Never decide order by comparing lengths first.

**Why it matters:** encoding bugs and unchecked buffers cause real outages and break-ins. **Connects to:** [String algorithms](#/topic/string-algos), [Cybersecurity](#/cs/cybersecurity).
` },
      { id: 'records', title: 'Records, structs and unions', body: `
A paper form has named boxes of different kinds: name, birth date, fee paid. A **record** (C \`struct\`) is that form: fields of different types under one name, while an array holds many items of one type.

A \`struct\` can contain another struct, sit in an array, and be copied with \`=\`. C cannot compare two structs with \`==\`; compare field by field. Passing a large struct to a function copies it, so C code usually passes a pointer and reads fields with \`p->name\`. A struct that holds a pointer to its own type is the node of every list and tree.

The compiler adds **padding** so fields start at suitable addresses, which means field order affects size:

\`\`\`py
import ctypes as c

class Loose(c.Structure):
    _fields_ = [('a', c.c_char), ('b', c.c_int32), ('d', c.c_char)]

class Tight(c.Structure):
    _fields_ = [('b', c.c_int32), ('a', c.c_char), ('d', c.c_char)]

print(c.sizeof(Loose), c.sizeof(Tight))   # 12 8 on common platforms
\`\`\`

A **union** looks like a struct but all fields share the **same** bytes. Its size is at least that of its largest field, and normally only the field written last is meaningful. It is like a single box labelled "phone OR email". Since nothing records which one is inside, pair it with a tag field (a **tagged union**): a shape with \`kind\` = circle or rectangle, plus a union of the matching measurements.

In Python the everyday record is a \`dataclass\`, and a tagged union is usually several small classes, or a \`kind\` field with type hints.

**Why it matters:** file formats and network packets are read as records, and padding decides how much memory a million of them take. **Connects to:** [Programming languages](#/cs/programming-languages).
` },
      { id: 'allocation', title: 'Where list nodes come from: the free list and garbage collection', body: `
A car park attendant keeps a stack of tickets for the empty spaces. A car arrives: hand out the top one. A car leaves: put its ticket back. Memory allocators do something similar, though real ones handle many block sizes and are far more elaborate.

In C you request a block with \`malloc\` and return it with \`free\`. \`malloc\` can fail and return \`NULL\`, so check it. Textbooks call the pool of unused blocks the **free list**, "no block left" **overflow**, and "removing from an empty structure" **underflow**.

You can build a tiny free list yourself with arrays, which is also how to write a linked list in a language without pointers:

\`\`\`py
SIZE = 4
nxt = [1, 2, 3, -1]      # every slot starts on the free list
free = 0

def alloc():
    global free
    if free == -1:
        raise MemoryError('overflow')
    i, free = free, nxt[free]
    return i

def release(i):
    global free
    nxt[i], free = free, i

a, b = alloc(), alloc()
release(a)
print(a, b, alloc())     # 0 1 0
\`\`\`

Note that C's \`free\` does not erase anything or set your pointer to \`NULL\`. Using the block afterwards (**use after free**) or freeing it twice is undefined behaviour.

**Garbage collection** automates the return. The collector belongs to the language runtime, not the operating system. CPython counts references and frees an object when the count hits zero, with a second collector for reference cycles. Java's collectors trace what is still reachable.

**Why it matters:** leaks and use-after-free bugs are why many new systems projects pick memory-safe languages. **Connects to:** [Operating systems](#/cs/os).
` },
      { id: 'list-variants', title: 'Header, circular and multi-linked lists', body: `
A scavenger hunt is a linked list: each clue says where the next one is. You can change the rules of the hunt in a few useful ways.

- **Singly linked**: each node has \`next\`.
- **Circular**: the last node points back to the first. Good for things that take turns, like players or tasks in round-robin order.
- **Doubly linked**: \`next\` and \`prev\`.
- **Header (sentinel) list**: a permanent dummy node sits in front. In the grounded form the last \`next\` is null; in the circular form it points back to the header. Insert and delete then need no "is this the head?" branch.
- **Multi-linked**: each node carries several independent \`next\` pointers, so the same records can be read in several orders at once.

The multi-linked idea, one set of objects, two orderings:

\`\`\`py
class Student:
    def __init__(self, name, mark):
        self.name, self.mark = name, mark
        self.next_by_name = self.next_by_mark = None

people = [Student('Noor', 71), Student('Ben', 93), Student('Ada', 84)]

def link(order, attr):
    for a, b in zip(order, order[1:]):
        setattr(a, attr, b)
    return order[0]

by_name = link(sorted(people, key=lambda s: s.name), 'next_by_name')
by_mark = link(sorted(people, key=lambda s: -s.mark), 'next_by_mark')
print(by_name.name, by_name.next_by_name.name)   # Ada Ben
print(by_mark.name, by_mark.next_by_mark.name)   # Ben Ada
\`\`\`

A database with two indexes on one table is the same idea. The price: every insert and delete must update **all** the chains, or they disagree.

Unlike a doubly linked list, the extra pointers need not be opposites of each other.

**Why it matters:** caches, schedulers and allocators use these shapes. **Connects to:** [Linked lists](#/topic/linked-lists).
` },
      { id: 'polynomials', title: 'Application: polynomials as sorted term lists', body: `
A shopping list only names what you need; it does not list every product in the shop with "0". A **polynomial** such as 4x⁵⁰⁰ − 7x² + 9 works the same way. An array indexed by power would hold 501 slots for three terms. A list of (power, coefficient) terms, kept sorted by falling power, holds three.

Addition is then the **merge step** of merge sort: compare the leading powers, take the larger, or add the coefficients when the powers match. Drop a term whose sum is zero.

\`\`\`py
def add(p, q):                       # lists of (power, coef), powers falling
    out, i, j = [], 0, 0
    while i < len(p) and j < len(q):
        (a, x), (b, y) = p[i], q[j]
        if a > b:
            out.append((a, x)); i += 1
        elif b > a:
            out.append((b, y)); j += 1
        else:
            if x + y:
                out.append((a, x + y))
            i += 1; j += 1
    return out + p[i:] + q[j:]       # at most one of these is non-empty

p = [(500, 4), (2, -7), (0, 9)]
q = [(3, 1), (2, 7)]
print(add(p, q))   # [(500, 4), (3, 1), (0, 9)]
\`\`\`

The cost is O(m + n) for m and n terms. Subtraction negates \`q\` first. Multiplication pairs every term with every term, m × n pairs, then combines equal powers (a dictionary is the easy way).

A linked list suits this when you already hold the node where a new term goes, since splicing is O(1). A sorted Python list or a \`{power: coef}\` dictionary is normally simpler.

**Why it matters:** the same merge of sorted sparse data adds sparse vectors and intersects posting lists in search engines. **Connects to:** [Sorting](#/topic/sorting).
` },
      { id: 'shared-array', title: 'Several stacks in one array', body: `
Two people writing in one notebook, one from the front and one from the back, waste no pages: the notebook is full only when they meet.

Giving two stacks half an array each means one can overflow while the other is empty. Instead grow stack A from index 0 upward and stack B from index n − 1 downward. Overflow happens only when the two tops are adjacent.

For **k** stacks, fixed equal slices are easy but waste space. The flexible version keeps, for each slot, a "next" index. That index links a stack's items downward when the slot is used, and links free slots when it is not.

\`\`\`py
class KStacks:
    def __init__(self, k, n):
        self.data = [None] * n
        self.nxt = list(range(1, n)) + [-1]
        self.top = [-1] * k
        self.free = 0

    def push(self, s, v):
        i = self.free
        if i == -1:
            raise OverflowError('full')
        self.free = self.nxt[i]
        self.data[i], self.nxt[i], self.top[s] = v, self.top[s], i

    def pop(self, s):
        i = self.top[s]
        if i == -1:
            raise IndexError('empty')
        v = self.data[i]
        self.top[s], self.nxt[i], self.free = self.nxt[i], self.free, i
        return v

st = KStacks(3, 4)
st.push(0, 'a'); st.push(2, 'b'); st.push(0, 'c'); st.push(0, 'd')
print(st.pop(0), st.pop(2), st.pop(0))   # d b c
\`\`\`

The same free-list trick gives k queues in one array: keep a front and a rear index per queue.

Every operation is O(1), and it fails only when all n slots are used. The cost is one extra integer per slot. In Python you would just use k lists; this matters where memory is fixed, such as embedded code, and as an interview question.

**Why it matters:** it shows how a free list turns one block into many dynamic structures. **Connects to:** [Stacks](#/topic/stacks).
` },
      { id: 'notations', title: 'Infix, prefix and postfix', body: `
"Add 2 and 3" (operator first), "2 plus 3" (operator between) and "2, 3, now add" (operator last) say the same thing in three orders.

| Notation | Also called | \`(2 + 3) * 4\` |
|---|---|---|
| Infix | ordinary | \`(2 + 3) * 4\` |
| Prefix | Polish | \`* + 2 3 4\` |
| Postfix | reverse Polish | \`2 3 + 4 *\` |

The Polish logician Jan Łukasiewicz introduced the prefix form; postfix is its mirror-image cousin. Neither needs brackets or precedence, **provided each operator takes a fixed number of operands**. Operands keep their left-to-right order in all three.

To evaluate **postfix**, read left to right: push numbers; on an operator pop two, apply, push. To evaluate **prefix**, read **right to left** and do the same, except the first value popped is now the **left** operand:

\`\`\`py
def eval_prefix(tokens):
    st = []
    for t in reversed(tokens):
        if t in ('+', '-', '*'):
            a, b = st.pop(), st.pop()    # a is the LEFT operand here
            st.append(a + b if t == '+' else a - b if t == '-' else a * b)
        else:
            st.append(int(t))
    return st.pop()

print(eval_prefix('- * 6 3 4'.split()))   # 14
\`\`\`

To convert infix to prefix, you can reverse the tokens, swap the brackets, run the infix-to-postfix algorithm and reverse the result. One change is essential: for left-associative operators, pop only **strictly higher** precedence. Keeping the usual rule turns \`8 - 3 - 2\` into \`8 - (3 - 2)\`. Building an expression tree and printing it in pre-order is the safer route.

**Why it matters:** compilers and stack-based virtual machines (Java bytecode, CPython) use postfix-style instructions. **Connects to:** [Trees](#/topic/trees), [Programming languages](#/cs/programming-languages).
` },
      { id: 'queue-variants', title: 'Queue variants and priority queue layouts', body: `
A plain queue is a ticket line. A **deque** (say "deck") is a line where people may join or leave at either end. Nobody gets in or out of the middle.

| Variant | Insert at | Remove from |
|---|---|---|
| Queue | rear | front |
| Deque | both ends | both ends |
| Input-restricted deque | one end | both ends |
| Output-restricted deque | both ends | one end |

A linear array queue has a flaw: after removals, the free slots at the front are never reused, so it reports "full" while mostly empty. Shifting fixes it at O(n) per removal. A **circular** buffer fixes it at O(1) by wrapping indices with \`% size\`. Then "empty" and "full" can look the same, so keep a count or leave one slot unused.

A **priority queue** removes the most important item, not the oldest:

| Layout | Insert | Remove best |
|---|---|---|
| Unsorted list | O(1) | O(n) |
| Sorted list | O(n) | O(1) from the right end |
| One FIFO queue per level | O(1) | O(levels) |
| Binary heap | O(log n) | O(log n) |

Choose by the mix: a sorted list is fine for rare inserts, levels for a handful of fixed priorities, and a heap for the general case. State your convention, because in scheduling "priority 1" usually means "served first", and Python's \`heapq\` also pops the smallest number first.

\`\`\`py
from collections import deque
d = deque([2, 3])
d.appendleft(1); d.append(4)
print(d.popleft(), d.pop(), list(d))   # 1 4 [2, 3]
\`\`\`

**Why it matters:** print queues, request buffers and operating system schedulers are all one of these. **Connects to:** [Heaps](#/topic/heaps), [Queues](#/topic/queues).
` }
    ],
    quiz: [
      { kind: 'concept', q: 'What is the difference between an abstract data type and a data structure?', choices: ['The ADT says which operations exist; the structure is a concrete way to implement them', 'The ADT is always built from linked nodes', 'A data structure has no operations', 'They are two names for the same thing'], answer: 0, explain: 'A stack (ADT) can be implemented with an array or with a linked list (structures).' },
      { kind: 'concept', q: 'A row-major 0-based array has 8 columns, 4-byte elements and base address 100. Where is element [2][3]?', choices: ['176', '119', '204', '164'], answer: 0, explain: '100 + 4 * (2 * 8 + 3) = 176. Skip two full rows, then three elements.' },
      { kind: 'concept', q: 'How many cells must you store for a 10 by 10 lower triangular matrix?', choices: ['55', '50', '45', '100'], answer: 0, explain: 'n(n + 1)/2 = 55, counting the diagonal. 45 leaves the diagonal out.' },
      { kind: 'concept', q: 'Which layout is best for repeatedly multiplying a large, fixed sparse matrix by a vector?', choices: ['Compressed sparse row', 'A dense 2D array', 'An unsorted list of all cells including zeros', 'One stack per column'], answer: 0, explain: 'CSR reads each row of non-zeros contiguously and skips every zero.' },
      { kind: 'bug', q: 'A C loop is written `for (i = 0; i < strlen(s); i++)`. What is the performance risk on a long string?', choices: ['It can become O(n²) because strlen scans for the terminator each time', 'strlen modifies the string', 'The loop never ends', 'It reads one character too few'], answer: 0, explain: 'A null-terminated string does not store its length. Compute it once before the loop.' },
      { kind: 'concept', q: 'What is true of a C union?', choices: ['All members share the same memory, so normally only the last one written is meaningful', 'Every member gets its own space', 'It records which member is active', 'It can only hold integers'], answer: 0, explain: 'The program must track which member is valid, usually with a tag field.' },
      { kind: 'concept', q: 'What is a dangling pointer?', choices: ['A pointer to memory that has been freed or has gone out of scope', 'A pointer set to NULL', 'A block with no pointer to it', 'A pointer to a pointer'], answer: 0, explain: 'A block nothing points to is the opposite problem, a leak.' },
      { kind: 'concept', q: 'Why does a circular header list simplify insertion and deletion?', choices: ['Every real node always has a node before and after it, so there are no end cases', 'It makes searching O(1)', 'It removes the need for pointers', 'It keeps itself sorted'], answer: 0, explain: 'The dummy node stands in for "before the first" and "after the last". Search is still O(n).' },
      { kind: 'pattern', q: 'Two sparse polynomials are stored as term lists sorted by power. Which technique adds them in O(m + n)?', choices: ['The two-pointer merge', 'Binary search on the answer', 'Backtracking', 'A monotonic stack'], answer: 0, explain: 'Advance whichever list has the higher leading power, combining terms when they match.' },
      { kind: 'concept', q: 'Two stacks share one array of size n, growing from opposite ends. When is it full?', choices: ['When the two tops are next to each other', 'When either stack holds n/2 items', 'When stack A reaches the middle', 'Only after a resize'], answer: 0, explain: 'Neither side has a fixed half, so space is used until the tops meet.' },
      { kind: 'concept', q: 'What is the value of the prefix expression `+ 9 * 2 5`?', choices: ['19', '55', '25', '23'], answer: 0, explain: '`* 2 5` is 10, then `+ 9 10` is 19.' },
      { kind: 'concept', q: 'An input-restricted deque allows:', choices: ['Insertion at one end, removal from both ends', 'Insertion at both ends, removal from one end', 'Removal from the middle', 'Only LIFO use'], answer: 0, explain: 'The name says which operation is restricted: input happens at one end only.' },
      { kind: 'complexity', q: 'A priority queue is kept as an unsorted list. What are insert and remove-best?', choices: ['O(1) and O(n)', 'O(n) and O(1)', 'O(log n) and O(log n)', 'O(1) and O(1)'], answer: 0, explain: 'Appending is constant; finding the best needs a full scan.' }
    ],
    cards: [
      { id: 'adt-ds', front: 'ADT vs data structure?', back: 'ADT: the operations and their behaviour. Data structure: how the data is stored to provide them.' },
      { id: 'linear', front: 'What makes a structure linear?', back: 'The items form one sequence (array, list, stack, queue), however they sit in memory.' },
      { id: 'amp-star', front: 'In C, what do &x and *p do?', back: '&x gives the address of x; *p reads or writes what p points to.' },
      { id: 'ptr-plus', front: 'What does p + 1 mean for an int pointer?', back: 'The next int: the address advances by sizeof(int) bytes.' },
      { id: 'dangling-leak', front: 'Dangling pointer vs memory leak?', back: 'Dangling: pointer to freed memory. Leak: allocated memory nothing can reach any more.' },
      { id: 'addr-1d', front: 'Address of A[k]?', back: 'base + size * (k - lower bound). Constant time.' },
      { id: 'row-major', front: 'Row-major offset of (i, j) with C columns?', back: 'i * C + j (0-based).' },
      { id: 'col-major', front: 'Column-major offset of (i, j) with R rows?', back: 'j * R + i (0-based).' },
      { id: 'tri-count', front: 'Cells in a triangular and a tridiagonal n x n matrix?', back: 'n(n + 1)/2 and 3n - 2.' },
      { id: 'csr', front: 'What three arrays make CSR?', back: 'Non-zero values, their column indices, and the offset where each row starts.' },
      { id: 'cstr', front: 'How does a C string know where it ends?', back: 'A terminating zero byte, so length is O(n) and the buffer needs one extra slot.' },
      { id: 'ascii-gap', front: 'ASCII codes of A and a?', back: '65 and 97, a gap of 32.' },
      { id: 'padding', front: 'Why can reordering struct fields shrink it?', back: 'The compiler pads fields to aligned addresses; putting large fields first wastes less.' },
      { id: 'union', front: 'struct vs union?', back: 'Struct fields each have their own bytes; union fields share bytes.' },
      { id: 'free-list', front: 'What is a free list?', back: 'A chain of unused blocks: allocate by taking the head, free by pushing back.' },
      { id: 'gc', front: 'How does CPython reclaim memory?', back: 'Reference counting, plus a cycle collector.' },
      { id: 'multi-linked', front: 'What is a multi-linked list?', back: 'Nodes with several independent next pointers, giving several orderings of the same records.' },
      { id: 'two-stacks', front: 'Best way to fit two stacks in one array?', back: 'Grow them from opposite ends toward each other.' },
      { id: 'polish', front: 'Which way do you scan to evaluate prefix?', back: 'Right to left, with a stack; the first pop is the left operand.' },
      { id: 'deque-restrict', front: 'Input-restricted vs output-restricted deque?', back: 'Input-restricted: one insertion end. Output-restricted: one removal end.' }
    ],
    related: { label: 'Linked lists', href: '#/topic/linked-lists', note: 'Practice the pointer rewiring on real problems.' }
  });
})();
