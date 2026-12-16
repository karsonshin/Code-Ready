/* Offer Ready: extra notes from a textbook pass (chapters on C, algorithms, arrays, strings, records, lists, stacks, queues). */
(function () {
  var OR = (window.OR = window.OR || {}); var P = (OR.plus = OR.plus || {});
  function add(id, title, body) { (P[id] = P[id] || []).push({ title: title, body: body, src: 'textbook' }); }

  add('big-o', 'Count loops whose bounds depend on each other', `
Two loop shapes fool people who only count the nesting depth.

**The inner bound follows the outer index.** \`for i in range(n): for j in range(i + 1):\` does 1 + 2 + ... + n = n(n + 1)/2 steps. That is about half of n², and halving is a constant factor, so it is still O(n²).

**The inner loop doubles or halves.** \`while j < n: j *= 2\` runs about log₂ n times, so wrapping it in a loop over n items gives O(n log n).

But a doubling **outer** loop with a linear inner loop is not n log n:

\`\`\`py
def work(n):
    steps, size = 0, 1
    while size <= n:
        for _ in range(size):
            steps += 1
        size *= 2
    return steps

print(work(1024))   # 2047, which is less than 2n: O(n)
\`\`\`

The rounds cost 1, 2, 4, ..., n. A sum that doubles is dominated by its last term.

**What Big-O leaves out.** It hides constants and says nothing about small inputs. An algorithm doing 100,000 · n steps is O(n), yet it loses to one doing n² steps until n passes 100,000. In an interview, state the Big-O first, then mention constants or memory access patterns if two options tie.
`);

  add('big-o', 'O, Omega, Theta and little-o, with a proof you can write', `
| Notation | Read it as | Rough analogy |
|---|---|---|
| f = O(g) | f grows no faster than g | ≤ |
| f = Ω(g) | f grows at least as fast as g | ≥ |
| f = Θ(g) | both: same growth rate | = |
| f = o(g) | strictly slower: f/g goes to 0 | < |
| f = ω(g) | strictly faster: f/g goes to infinity | > |

The formal version of O: there are constants c > 0 and n₀ such that f(n) ≤ c · g(n) for every n ≥ n₀. To prove a bound you just name the two constants.

**Show 3n² + 8n is O(n²).** For n ≥ 1, 8n ≤ 8n², so 3n² + 8n ≤ 11n². Take c = 11, n₀ = 1.

**Show n³ is not O(n²).** It would need n³ ≤ c · n², meaning n ≤ c for all large n. No constant does that.

The difference between O and little-o is the quantifier: O needs **one** c that works, little-o needs **every** c > 0 to work eventually. So 5n² is O(n²) but not o(n²), while 5n² is o(n³).

Do not confuse the notation with the case. Best, worst and average pick **which inputs** you measure; O, Ω and Θ describe **how that function grows**. "The worst case of insertion sort is Θ(n²)" and "the best case is Θ(n)" are both ordinary sentences.
`);

  add('language', 'Can a function change the caller’s variable?', `
Interviewers often ask whether your language passes "by value or by reference". The C picture makes it clear.

- C always passes a **copy**. Changing the parameter changes nothing outside.
- To let a function change the caller's variable, C code passes its **address** (a pointer). The pointer is itself a copy, but it points at the original.
- Python passes a copy of the **reference** to the object. Mutating the object is visible to the caller. Rebinding the parameter name is not.

\`\`\`py
def rebind(items):
    items = items + [99]     # new list, local name only

def mutate(items):
    items.append(99)         # same list the caller holds

a = [1]
rebind(a)
print(a)   # [1]
mutate(a)
print(a)   # [1, 99]

def swapped(x, y):
    return y, x              # Python returns new values instead of writing through pointers

p, q = swapped(2, 7)
print(p, q)   # 7 2
\`\`\`

Java behaves like Python here: primitives are copied, and object references are copied. In C++ you choose: \`f(T x)\` copies, \`f(T& x)\` aliases the caller's object, \`f(const T& x)\` avoids the copy and forbids changes.

The practical interview habit: say whether your function **modifies its input**. Sorting the caller's array in place to save memory is a side effect you should ask about.
`);

  add('arrays-hashing', 'What insert and delete really cost, and the write pointer', `
An array keeps its items side by side, so there are no gaps. Inserting at index \`p\` shifts every later item one step right; deleting shifts them one step left. That is n − p moves: O(1) at the end, O(n) at the front, about n/2 on average. Shift **from the back** when inserting, or you overwrite values you still need.

A common bug: "delete every copy of v" by shifting the tail each time it is found. It costs O(n²), and if the loop index still advances after a shift it skips a neighbouring duplicate. Keep a **write pointer** instead: one pass, each kept item moves once.

\`\`\`py
def remove_all(a, v):
    w = 0
    for x in a:              # read every item
        if x != v:
            a[w] = x         # write only the keepers
            w += 1
    del a[w:]                # drop the leftover tail
    return a

print(remove_all([4, 9, 9, 2, 9], 9))   # [4, 2]
\`\`\`

A second classic trap is the **second largest distinct value**. Do not seed it with the first or second element: if that element happens to be the maximum, nothing can ever replace it. Start both at "nothing yet".

\`\`\`py
def second_largest(a):
    best = second = float('-inf')
    for x in a:
        if x > best:
            best, second = x, best
        elif best > x > second:
            second = x
    return None if second == float('-inf') else second

print(second_largest([3, 8, 5]), second_largest([7, 7]))   # 5 None
\`\`\`
`);

  add('matrix', 'A grid is really one long row: addresses and cache', `
Memory is a single line of numbered bytes. A rectangular C array of \`R\` rows and \`C\` columns is stored **row-major**: all of row 0, then all of row 1. With 0-based indices, cell (r, c) sits at position \`r * C + c\`, and going back is \`divmod(pos, C)\`.

\`\`\`py
R, C = 3, 4
pos = 2 * C + 1
print(pos, divmod(pos, C))   # 9 (2, 1)
\`\`\`

Fortran, MATLAB and Julia use **column-major** order: position \`c * R + r\`. NumPy defaults to row-major but can do either.

Two uses:

1. **Treat a grid as a 1D array**: binary search a fully sorted matrix, or number cells for union-find with \`r * C + c\`.
2. **Loop order matters.** Walking a row-major array row by row reads neighbouring memory, which the CPU cache loves. Walking it column by column jumps \`C\` items each step and can be several times slower on large arrays in C, C++ or NumPy-style storage, at the same O(R · C).

A Python list of lists is not one block: it is a list of references to separate row lists. That is why \`[[0] * C] * R\` gives R names for one row.

**Matrix multiplication**: an (m × n) by (n × p) product has shape m × p and costs O(m · n · p). The innermost loop runs over the shared size \`n\`, not over \`p\`. Square test matrices hide that bug, so test with a non-square pair.
`);

  add('linked-lists', 'Doubly and circular lists: what they buy and what they cost', `
| Variant | Extra link | Gain | Cost |
|---|---|---|---|
| Doubly linked | \`prev\` | delete a node you hold in O(1); walk backwards | one more pointer per node, twice the rewiring |
| Circular | tail points to head | start anywhere, rotate forever | the loop needs a different stop test |
| Circular doubly with a sentinel | both | no empty, head or tail special cases | one dummy node |

In a singly linked list, deleting a node needs the **previous** node, which costs a walk. A second link does **not** make searching faster: it is still O(n).

In a circular list no \`next\` is \`None\`, so \`while node:\` never ends. Stop when you come back to where you began, and handle the empty list first.

A circular doubly linked list with a **sentinel** (a dummy node that is both before the first and after the last) makes insert and remove four lines each. It is the core of an LRU cache.

\`\`\`py
class Node:
    def __init__(self, val=None):
        self.val = val
        self.prev = self.next = self

def insert_before(pos, node):
    node.prev, node.next = pos.prev, pos
    pos.prev.next = node
    pos.prev = node

def unlink(node):
    node.prev.next, node.next.prev = node.next, node.prev

head = Node()                      # sentinel; empty list points at itself
nodes = [Node(v) for v in "abc"]
for n in nodes:
    insert_before(head, n)         # before the sentinel = append
unlink(nodes[1])
cur, out = head.next, []
while cur is not head:
    out.append(cur.val)
    cur = cur.next
print(out)   # ['a', 'c']
\`\`\`

More variants (header nodes, multi-linked lists) are in [Classic structures](#/cs/classic-structures).
`);

  add('stacks', 'Infix to postfix: the shunting-yard algorithm', `
**Infix** puts the operator between operands (\`2 + 3 * 4\`); **postfix** puts it after (\`2 3 4 * +\`), so no brackets or precedence rules are needed to evaluate it. The converter keeps a stack of operators that are still waiting for their right-hand side.

- Number: send it straight to the output.
- \`(\`: push it. \`)\`: pop to the output until the matching \`(\`, then discard both.
- Operator: first pop every waiting operator that must run before it, meaning higher precedence, or equal precedence when the new operator is left-associative. Then push.
- End of input: pop the rest.

\`\`\`py
PREC = {'+': 1, '-': 1, '*': 2, '/': 2, '^': 3}

def to_postfix(tokens):
    out, ops = [], []
    for t in tokens:
        if t == '(':
            ops.append(t)
        elif t == ')':
            while ops[-1] != '(':
                out.append(ops.pop())
            ops.pop()
        elif t in PREC:
            while ops and ops[-1] != '(' and (
                    PREC[ops[-1]] > PREC[t] or (PREC[ops[-1]] == PREC[t] and t != '^')):
                out.append(ops.pop())
            ops.append(t)
        else:
            out.append(t)
    return out + ops[::-1]

print(' '.join(to_postfix('8 - 3 - 2'.split())))          # 8 3 - 2 -
print(' '.join(to_postfix('( 1 + 5 ) * 2 ^ 3 ^ 2'.split())))  # 1 5 + 2 3 2 ^ ^ *
\`\`\`

This version assumes balanced, space-separated input. Each token is pushed and popped at most once: O(n) time and space. The equal-precedence rule is the usual bug: get it wrong and \`8 - 3 - 2\` becomes \`8 - (3 - 2)\`.
`);

  add('queues', 'Priority with few levels, and restricted deques', `
**When priorities are a small fixed set** (say 0, 1, 2), you do not need a heap. Keep one FIFO queue per level and serve the first non-empty one. Push is O(1), pop is O(number of levels), and items of equal priority leave in arrival order for free. A plain binary heap does not promise that order unless you add a counter to each entry.

\`\`\`py
from collections import deque

class LevelQueue:
    def __init__(self, levels):
        self.q = [deque() for _ in range(levels)]
    def push(self, item, level):        # 0 is most urgent
        self.q[level].append(item)
    def pop(self):
        for line in self.q:
            if line:
                return line.popleft()
        raise IndexError('empty')

s = LevelQueue(3)
for name, lvl in [('report', 2), ('order', 0), ('email', 2), ('refund', 0)]:
    s.push(name, lvl)
print([s.pop() for _ in range(4)])   # ['order', 'refund', 'report', 'email']
\`\`\`

The trap with strict levels is **starvation**: low-priority work may wait forever if urgent work keeps arriving. Schedulers counter this by raising the priority of items that have waited long (aging).

**Restricted deques** are vocabulary you may be asked about. An **input-restricted** deque inserts at one end and removes from both. An **output-restricted** deque removes from one end and inserts at both. Each still includes an ordinary queue, and using one end for both allowed operations gives a stack.
`);

  add('recursion', 'Kinds of recursion, and why tail calls do not save you in Python', `
- **Direct**: a function calls itself. **Indirect (mutual)**: \`a\` calls \`b\`, which calls \`a\`. The second kind still needs a base case on the cycle.
- **Linear**: at most one further call per invocation (factorial, list walk). Depth n, about n calls.
- **Tree**: two or more calls per invocation (naive Fibonacci). Calls can grow exponentially even though the depth stays small.
- **Tail**: the recursive call is the very last thing done, with nothing left to compute afterwards.

\`n * fact(n - 1)\` is **not** tail recursive, because the multiplication is still pending. Carry the partial answer in a parameter and it is:

\`\`\`py
def fact_tail(n, acc=1):
    if n <= 1:
        return acc
    return fact_tail(n - 1, acc * n)   # nothing left to do after the call

def fact_loop(n):
    acc = 1
    while n > 1:                       # the same thing, as a loop
        acc, n = acc * n, n - 1
    return acc

print(fact_tail(6), fact_loop(6))   # 720 720
\`\`\`

A compiler that optimises tail calls reuses the stack frame, so depth stops mattering. **CPython does not**, so \`fact_tail(10**5)\` still raises \`RecursionError\`. Some languages (Scheme, for example) guarantee it; C and C++ compilers often do it but do not promise. In Python, the value of spotting tail recursion is that it converts mechanically into a loop.
`);
})();
