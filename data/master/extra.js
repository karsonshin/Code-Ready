/* CS Master: topics the first pass left out. Same shape as the other parts; order values slot them beside related sections. ~ means a backtick. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.master = OR.master || [];
  var md = function (s) { return s.raw[0].replace(/~/g, '`'); };
  OR.master.push(
    { id: 'languages', order: 1.5, title: 'Programming language fundamentals', roles: 'cs swe de ml', deeper: [['Language lesson', '#/topic/language'], ['Theory & design', '#/theory']], body: md`**Typing** has two axes. *Static* checks types before running (Java, Go, TypeScript); *dynamic* checks while running (Python, JavaScript). *Strong* refuses silent conversions (Python: ~"1" + 1~ is an error); *weak* converts (JavaScript gives ~"11"~).

**Values and references.** A variable holds a value or points to an object. In Python, Java and JavaScript, passing an object to a function passes **the reference by value**: mutating the object is visible to the caller; reassigning the parameter is not. A **shallow copy** shares nested objects; a **deep copy** does not.

**Mutability:** numbers, strings and tuples are immutable in Python; lists, dicts and sets are mutable. The classic bug:

~~~python
def add(x, bag=[]):      # one list shared by every call
    bag.append(x); return bag
def add_ok(x, bag=None):
    bag = [] if bag is None else bag
    bag.append(x); return bag
~~~

**Object-oriented programming**

| Pillar | Meaning |
| --- | --- |
| Encapsulation | Keep state behind methods |
| Abstraction | Expose what, hide how |
| Inheritance | Reuse and specialise a parent (is-a) |
| Polymorphism | One call, behaviour depends on the object |

**Functional style:** pure functions (same input, same output, no side effects), immutability, ~map~/~filter~/~reduce~. A **closure** is a function that remembers variables from where it was created. A **generator** produces values lazily, one at a time, saving memory.

**Errors:** raise exceptions for the unexpected, catch only what you can handle, release resources with ~with~ or ~finally~. **Generics** let one typed container hold any type safely.` },
    { id: 'architecture', order: 5.5, title: 'Computer architecture', roles: 'cs swe ml', deeper: [['Data representation', '#/theory/data-representation']], body: md`A **CPU** repeats **fetch, decode, execute**. **Registers** are its tiny fastest storage; the **ALU** does arithmetic. A **pipeline** overlaps the stages like an assembly line; a **branch** may force it to guess (**branch prediction**), and a wrong guess wastes work.

| Level | Typical access time |
| --- | --- |
| Register | under 1 ns |
| L1 cache | about 1 ns |
| L2 / L3 cache | about 5 to 40 ns |
| RAM | about 100 ns |
| SSD random read | about 100 µs |
| Disk seek | about 10 ms |

**Locality** makes caches work: recently used data (*temporal*) and neighbouring data (*spatial*) are likely next. That is why looping a 2-D array row by row beats column by column, and arrays often beat linked lists.

**Multicore:** more cores, not much faster clocks. **Amdahl's law:** if 10% of a job must be serial, no number of cores makes it more than 10× faster. **False sharing:** two cores writing different variables on the same cache line slow each other down.

**GPUs** have thousands of simple cores running the same operation on lots of data (**SIMD/SIMT**): ideal for matrix maths, so for ML. Moving data between CPU and GPU is often the bottleneck.

**Compile stack:** source → assembly → machine code for an **instruction set** (x86-64, ARM).` },
    { id: 'git', order: 11.5, title: 'Git, properly', roles: 'cs swe de ml', deeper: [['Git, CI/CD', '#/cs/sdlc-git-cicd']], body: md`Git stores **snapshots**. A **commit** has a snapshot, message, author and parent(s). A **branch** is just a movable name pointing at a commit; **HEAD** is where you are.

**Three places:** working folder → ~git add~ → staging area → ~git commit~ → repository → ~git push~ → remote.

| Want | Command |
| --- | --- |
| New branch | ~git switch -c name~ |
| See changes | ~git status~, ~git diff~, ~git log --oneline --graph~ |
| Get others' work | ~git fetch~, then merge or rebase (~git pull~ does both) |
| Undo an unstaged edit | ~git restore file~ (the edit is lost) |
| Unstage | ~git restore --staged file~ |
| Undo a pushed commit safely | ~git revert <sha>~ |
| Move the branch back | ~git reset --soft~ (keep changes) or ~--hard~ (**discard** them) |
| Park work | ~git stash~ |
| Find "lost" commits | ~git reflog~ |

**Merge** keeps both histories and adds a merge commit. **Rebase** replays your commits on top of another branch for a straight line; it **rewrites** them, so do not rebase commits others already have. A **conflict** means both sides changed the same lines: edit the file, ~add~ it, continue.

**Habits:** small commits with a message saying *why*; never commit secrets (if you do, **rotate** them: deleting the file leaves it in history); use pull requests for review.` },
    { id: 'more-algorithms', order: 5.2, title: 'Graphs, strings, maths and bits', roles: 'cs swe', deeper: [['Graph lesson', '#/topic/graphs'], ['String algorithms', '#/topic/string-algos'], ['Bit manipulation', '#/topic/bits']], body: md`**Graph storage:** an *adjacency list* (O(V + E) space) for sparse graphs; a *matrix* (O(V²)) for dense ones or instant edge checks. A grid is a graph: cells are nodes, neighbours are edges.

**Cycle detection:** undirected: DFS reaching a visited non-parent, or Union-Find. Directed: DFS with three colours (unvisited, in progress, done); an edge to *in progress* is a cycle.

**Strings**
- **KMP:** remember the longest prefix that is also a suffix, so the text pointer never goes back: O(n + m).
- **Rabin-Karp:** compare rolling hashes of windows, verify on a match.
- **Trie:** shared prefixes for many words.

**Number theory**
- **GCD** (Euclid): ~gcd(a, b) = gcd(b, a % b)~.
- **Sieve of Eratosthenes:** all primes up to n in about O(n log log n).
- **Fast power:** square and halve the exponent: O(log n).
- **Modular arithmetic:** take the remainder after each add or multiply; division needs a modular inverse.

**Bit moves:** ~x & -x~ isolates the lowest set bit; ~x & (x-1)~ removes it; XOR of a list where all but one appear twice leaves the odd one; a mask of n bits represents any subset of n items.

**Random:** *Fisher-Yates* shuffles uniformly in O(n); **reservoir sampling** picks k items from a stream of unknown length.` },
    { id: 'numbers', order: 10.5, title: 'Numbers to know and back-of-envelope estimates', roles: 'swe de ml cs', deeper: [['Estimation calculator', '#/system-design'], ['System design', '#/system-design']], body: md`| Power | About | Name |
| --- | --- | --- |
| 2¹⁰ | 1 thousand | KB |
| 2²⁰ | 1 million | MB |
| 2³⁰ | 1 billion | GB |
| 2⁴⁰ | 1 trillion | TB |

- A day is about **100,000 seconds** (86,400), so 1 million requests a day is about **12 per second**; plan for a peak several times higher.
- A character is 1 byte (ASCII) to 4 bytes (UTF-8); an integer 4 or 8; a UUID 16 bytes (36 as text).
- **Network:** same data centre round trip about 0.5 ms; across an ocean about 100 to 150 ms. Light itself sets that floor.
- **Memory vs SSD vs disk:** random reads are roughly 100 ns, 100 µs, 10 ms: each step is far slower.

**Worked estimate.** A photo app: 10 million daily users upload 0.1 photos each = 1 million photos a day, about 12 uploads per second. At 2 MB each that is **2 TB a day**, about 730 TB a year, times 3 copies is about 2 PB. Conclusion: object storage plus a CDN, not a database.

These are rough planning figures that vary with hardware; say your assumptions out loud.` }
  );
})();
