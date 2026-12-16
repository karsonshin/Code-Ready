/* Offer Ready: CS track on the Python language itself. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.cs = OR.cs || [];
  OR.cs.push({
    id: 'python-language', order: 27, title: 'The Python language', tag: 'CS fundamentals', minutes: 150,
    blurb: 'Names and objects, functions, closures, functional tools, decorators, generators, classes, files, errors, regex, unit tests and debugging.',
    why: `You solve problems **in** a language, and interviewers probe it: "What is a decorator?", "Why did that default list keep growing?", "What does \`yield\` do?" These take seconds to answer if you know the model and are very hard to bluff. The same ideas run real code: a web framework's route decorators, a log pipeline built from generators, a \`with\` block that closes a database connection, a test suite that stops a bug from coming back. This track covers the language itself. Data libraries such as pandas live in [Python for data work](#/cs/python-data), and container costs for interviews live in [Your language for DSA](#/topic/language).`,
    analogy: 'Python is a workshop of labelled objects: names are sticky labels, functions are tools you can hand around, and the standard library is the wall of tools already built.',
    connects: [
      ['Your language for DSA', '#/topic/language', 'costs of the containers you use in interviews'],
      ['Python for data work', '#/cs/python-data', 'the same language applied to files, tables and APIs'],
      ['Software engineering', '#/cs/software-engineering', 'testing, design and maintainable code'],
      ['Recursion', '#/topic/recursion', 'call stacks, caching and recursion limits'],
      ['Concurrency', '#/cs/concurrency', 'what threads and async add on top']
    ],
    sections: [
      { id: 'names-objects', title: 'Names, objects and the surprises they cause', body: `Picture a warehouse of boxes with sticky labels. In Python a **variable** is a label (a *name*), not a box. Assignment sticks the label on an object; it never copies the object. Two labels can sit on one box.

\`\`\`py
a = [1, 2]
b = a              # same list, second name
b.append(3)
assert a == [1, 2, 3]

c = a.copy()       # new outer list
assert c == a and c is not a
\`\`\`

\`==\` asks "equal value?". \`is\` asks "the very same object?". Use \`is\` for \`None\`, and \`==\` for numbers and strings. CPython reuses some small integers and strings, so \`is\` can appear to work in a test and fail with other values. That reuse is an implementation detail.

**Mutable** objects (list, dict, set) can change in place. **Immutable** ones (int, str, tuple) cannot. The famous trap is a mutable default, which is created once, when the function is defined:

\`\`\`py
def bad(x, seen=[]):
    seen.append(x)
    return seen

bad(1)
assert bad(2) == [1, 2]

def good(x, seen=None):
    seen = [] if seen is None else seen
    seen.append(x)
    return seen

assert good(1) == [1] and good(2) == [2]
\`\`\`

A shallow copy shares the inner objects; use \`copy.deepcopy\` when you need them copied too.

**Do not shadow built-ins.** Writing \`len = len(items)\` or naming a variable \`list\`, \`max\` or \`id\` hides the real function for the rest of that scope.

**Truthiness:** \`None\`, \`False\`, zero and empty containers are false. If \`0\` is a valid value, test \`x is None\`, not \`not x\`.

**Learn more:** [Python data model](https://docs.python.org/3/reference/datamodel.html)` },

      { id: 'collections', title: 'The containers and helpers you should reach for', body: `A good cook does not peel potatoes with a sword. Choosing the right container removes code and bugs.

| Need | Use |
|---|---|
| ordered, changeable sequence | \`list\` |
| fixed record, usable as a dict key | \`tuple\` |
| membership and de-duplication | \`set\` (\`frozenset\` if it must be hashable) |
| key to value; keeps insertion order | \`dict\` |
| counting | \`collections.Counter\` |
| grouping | \`collections.defaultdict(list)\` |
| queue with two fast ends | \`collections.deque\` |
| tuple with field names | \`namedtuple\`, or a dataclass |

\`\`\`py
from collections import Counter, defaultdict, namedtuple

c = Counter("banana")
assert c.most_common(1) == [("a", 3)]
assert c["z"] == 0                     # missing keys count as zero

groups = defaultdict(list)
for word in ["ox", "cat", "at"]:
    groups[len(word)].append(word)
assert groups[2] == ["ox", "at"]

Point = namedtuple("Point", "x y")
p = Point(2, 5)
assert p.x == p[0] == 2

first, *middle, last = [1, 2, 3, 4]
assert middle == [2, 3]

merged = {"a": 1} | {"a": 2, "b": 3}   # later side wins
assert merged == {"a": 2, "b": 3}
\`\`\`

Watch-outs: reading a missing key from a \`defaultdict\` **inserts** it; use \`.get\` or \`in\` if that matters. \`{}\` is an empty dict, so an empty set is \`set()\`. \`list.sort()\` sorts in place and returns \`None\`, while \`sorted()\` returns a new list. The same pattern holds for \`reverse()\` and \`reversed()\` (which gives an iterator).

Since Python 3.7, dict insertion order is guaranteed, so \`OrderedDict\` is mainly useful for \`move_to_end\` (handy for an LRU cache).

**Learn more:** [collections](https://docs.python.org/3/library/collections.html)` },

      { id: 'functions', title: 'Arguments: positional, keyword, *args and **kwargs', body: `A function signature is an order form. Some boxes are filled by position, some by name, and there may be a "anything else" line.

- \`*args\` collects extra positional arguments into a tuple.
- \`**kwargs\` collects extra keyword arguments into a dict.
- Parameters after \`*\` or \`*args\` can only be passed by name.
- Parameters before \`/\` can only be passed by position.

\`\`\`py
def order(item, /, size="m", *extras, hot=True, **notes):
    return item, size, extras, hot, notes

assert order("tea") == ("tea", "m", (), True, {})
assert order("tea", "l", "milk", hot=False, to="Sam") == (
    "tea", "l", ("milk",), False, {"to": "Sam"})
\`\`\`

The same symbols **unpack** at the call site:

\`\`\`py
def add(a, b, c):
    return a + b + c

assert add(*[1, 2], **{"c": 3}) == 6
assert [*"ab", *[1]] == ["a", "b", 1]
\`\`\`

Why it matters: wrappers and decorators use \`*args, **kwargs\` to forward a call without knowing its shape. Keyword-only flags stop unreadable calls such as \`send(msg, True, False)\`.

**Functions are objects.** You can store one in a variable or a dict, pass it to another function, and return it. A function that takes or returns a function is called a **higher-order function**.

\`\`\`py
ops = {"+": lambda a, b: a + b, "*": lambda a, b: a * b}
assert ops["*"](6, 7) == 42
\`\`\`

Note the difference between \`f\` (the function itself) and \`f()\` (call it now). Passing \`f()\` where \`f\` was wanted is a very common slip; so is printing a function that returns nothing and being puzzled by \`None\`.

**Learn more:** [More on defining functions](https://docs.python.org/3/tutorial/controlflow.html#more-on-defining-functions)` },

      { id: 'closures', title: 'Scope and closures', body: `When Python meets a name it searches four places in order, known as **LEGB**: the Local function, any Enclosing functions, the Global module, then Built-ins.

The key rule: if a function **assigns** to a name anywhere in its body, that name is local for the whole function. To rebind an outer one, declare \`nonlocal\` (enclosing function) or \`global\` (module). Changing an outer list with \`.append\` needs neither, since no name is rebound.

A **closure** is a function that remembers variables from the function that created it, like a backpack it carries after leaving home.

\`\`\`py
def make_counter():
    count = 0
    def tick():
        nonlocal count
        count += 1
        return count
    return tick

a, b = make_counter(), make_counter()
assert (a(), a(), b()) == (1, 2, 1)
\`\`\`

Each call to \`make_counter\` makes a separate \`count\`. Closures give you small stateful objects without writing a class, and they are how decorators keep hold of the wrapped function.

**The late-binding trap.** A closure looks the variable up when it **runs**, not when it was created:

\`\`\`py
late = [lambda: i for i in range(3)]
assert [f() for f in late] == [2, 2, 2]

fixed = [lambda i=i: i for i in range(3)]
assert [f() for f in fixed] == [0, 1, 2]
\`\`\`

The default value \`i=i\` is evaluated at creation time, which freezes it. You will meet this bug when creating button handlers or tasks inside a loop (JavaScript had the same one with \`var\`).

Global variables are the other hazard: any code can change them, so tests depend on order and two runs interfere. Pass values in and return results.

**Learn more:** [Scopes and namespaces](https://docs.python.org/3/tutorial/classes.html#python-scopes-and-namespaces)` },

      { id: 'functional', title: 'Functional style: pure functions, map, filter, reduce, zip', body: `A **pure function** is like a vending machine with no memory: the same input always gives the same output, and nothing else changes. It does not modify its arguments, print, write files or read globals that vary. Pure functions are easy to test, cache and run in parallel. Real programs need side effects; keep them at the edges and the logic pure.

\`\`\`py
from functools import reduce

nums = [3, 4, 5]
assert list(map(lambda x: x * 2, nums)) == [6, 8, 10]
assert list(filter(lambda x: x % 2, nums)) == [3, 5]
assert reduce(lambda acc, x: acc * x, nums, 1) == 60
assert nums == [3, 4, 5]          # nothing was changed
\`\`\`

- \`map\` and \`filter\` return **lazy iterators**. Printing one shows an object, and it can be consumed only once.
- \`reduce\` folds a sequence into one value. Without a start value it begins with the **first item** (not zero) and raises on an empty sequence. Prefer \`sum\`, \`max\`, \`"".join\` or a loop when they say it more clearly.
- \`lambda\` is a one-expression function with no name. It is handy as a sort key; anything longer deserves \`def\`.

\`\`\`py
pairs = [("b", 2), ("a", 9), ("c", 1)]
assert sorted(pairs, key=lambda p: p[1])[0] == ("c", 1)

assert list(zip([1, 2, 3], "ab")) == [(1, "a"), (2, "b")]
assert any(n > 4 for n in [3, 4, 5]) and all(n > 2 for n in [3, 4, 5])
assert all([]) and not any([])
for i, name in enumerate(["x", "y"], start=1):
    assert (i, name) in [(1, "x"), (2, "y")]
\`\`\`

\`zip\` **silently stops at the shortest input**, which can hide lost data. Pass \`strict=True\` (Python 3.10+) when lengths must match.

**Learn more:** [Functional programming HOWTO](https://docs.python.org/3/howto/functional.html)` },

      { id: 'comprehensions', title: 'Comprehensions', body: `A comprehension is a recipe written in one line: "take each item, keep the ones that pass, transform them". It builds a list, set or dict without the empty-container-then-append loop.

\`\`\`py
squares = [n * n for n in range(5)]
evens = [n for n in range(10) if n % 2 == 0]
remainders = {n % 3 for n in range(10)}
lengths = {w: len(w) for w in ["go", "rust"]}

assert squares == [0, 1, 4, 9, 16]
assert evens == [0, 2, 4, 6, 8]
assert remainders == {0, 1, 2}
assert lengths == {"go": 2, "rust": 4}
\`\`\`

The two \`if\` positions mean different things. At the **end** it filters. Before \`for\`, \`a if cond else b\` chooses a value for every item.

\`\`\`py
assert [x if x else "-" for x in [0, 7]] == ["-", 7]
\`\`\`

Nested \`for\` clauses read in the same order as nested loops:

\`\`\`py
grid = [[1, 2], [3, 4]]
assert [v for row in grid for v in row] == [1, 2, 3, 4]
assert [list(col) for col in zip(*grid)] == [[1, 3], [2, 4]]   # transpose
\`\`\`

**Grid trap.** \`[[0] * 3] * 2\` repeats **one** inner list twice. Build each row:

\`\`\`py
wrong = [[0] * 3] * 2
wrong[0][0] = 1
assert wrong[1][0] == 1

right = [[0] * 3 for _ in range(2)]
right[0][0] = 1
assert right[1][0] == 0
\`\`\`

With round brackets you get a **generator expression**, which produces values one at a time and uses almost no memory: \`sum(n * n for n in range(10**6))\`.

Readability limit: if it needs two conditions and two loops, or has side effects such as printing, write a normal loop.

**Learn more:** [List comprehensions](https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions)` },

      { id: 'decorators', title: 'Decorators', body: `A decorator is gift wrapping: the present is unchanged, but something happens around it. Technically it is a function that takes a function and returns a replacement. \`@deco\` above \`def f\` means \`f = deco(f)\`, applied once when the function is defined.

\`\`\`py
from functools import wraps
import time

def timed(fn):
    @wraps(fn)                      # keep name and docstring
    def wrapper(*args, **kwargs):   # accept any call
        start = time.perf_counter()
        try:
            return fn(*args, **kwargs)   # do not lose the result
        finally:
            print(fn.__name__, time.perf_counter() - start)
    return wrapper

@timed
def total(n):
    return sum(range(n))

assert total(5) == 10
assert total.__name__ == "total"
\`\`\`

The three classic bugs: forgetting to **return** the result (the decorated function suddenly gives \`None\`), forgetting to forward arguments, and omitting \`wraps\`.

A decorator can also refuse to call the function, which is how access checks work:

\`\`\`py
def require_admin(fn):
    def wrapper(user, *args, **kwargs):
        if not user.get("admin"):
            raise PermissionError("admins only")
        return fn(user, *args, **kwargs)
    return wrapper

@require_admin
def delete_all(user):
    return "done"

assert delete_all({"admin": True}) == "done"
\`\`\`

Raise on refusal; silently returning \`None\` hides the problem. A decorator **with arguments**, such as \`@retry(3)\`, is one more layer: a function that returns a decorator.

You already use built-in ones: \`@property\`, \`@staticmethod\`, \`@classmethod\`, \`@dataclass\` and \`@functools.lru_cache\`.

**Learn more:** [functools.wraps](https://docs.python.org/3/library/functools.html#functools.wraps)` },

      { id: 'generators', title: 'Iterators and generators', body: `A list is a printed book; a **generator** is a storyteller who says one sentence, waits, and continues when you ask. It does not need the whole story in memory.

An **iterable** can give you an **iterator** (\`iter(x)\`). An iterator gives the next value (\`next(it)\`) and raises \`StopIteration\` when done. A \`for\` loop is just this:

\`\`\`py
it = iter([1, 2])
seen = []
while True:
    try:
        seen.append(next(it))
    except StopIteration:
        break
assert seen == [1, 2]
\`\`\`

A function containing \`yield\` is a **generator function**. Calling it runs nothing; it returns a generator. Each \`next\` runs until the next \`yield\`, then pauses with all local variables intact.

\`\`\`py
def fib():
    a, b = 0, 1
    while True:                # infinite is fine
        yield a
        a, b = b, a + b

from itertools import islice
assert list(islice(fib(), 7)) == [0, 1, 1, 2, 3, 5, 8]

g = (n for n in range(3))
assert sum(g) == 3
assert sum(g) == 0             # already used up
\`\`\`

Why it matters: you can process a file far larger than memory, chain steps into a pipeline, and stop early without computing the rest.

You can write the protocol by hand with a class: \`__iter__\` returns an iterator, and \`__next__\` returns a value or raises \`StopIteration\`. Forgetting the raise gives an endless loop. A container should return a **fresh** iterator from \`__iter__\`; returning \`self\` makes two loops share one position and breaks nested iteration. Writing \`__iter__\` as a generator solves this:

\`\`\`py
class Bag:
    def __init__(self, *items):
        self.items = items
    def __iter__(self):
        yield from self.items

b = Bag(1, 2)
assert [(x, y) for x in b for y in b] == [(1, 1), (1, 2), (2, 1), (2, 2)]
\`\`\`

**Learn more:** [Generators](https://docs.python.org/3/howto/functional.html#generators)` },

      { id: 'classes', title: 'Classes, special methods and inheritance', body: `A class is a cookie cutter; each instance is a cookie with its own data. \`__init__\` sets up the new object, and \`self\` is that object.

**Special ("dunder") methods** let your object work with built-in syntax:

| Method | Enables |
|---|---|
| \`__repr__\` | the developer view, in the debugger and lists |
| \`__str__\` | the friendly view for \`print\` |
| \`__eq__\`, \`__hash__\` | \`==\`, and use in sets and dict keys |
| \`__len__\`, \`__getitem__\`, \`__iter__\` | \`len\`, \`[]\`, loops |
| \`__lt__\` | sorting and heaps |

\`\`\`py
class Course:
    school = "State"                        # shared by all instances

    def __init__(self, code, topics=None):
        self.code = code
        self.topics = list(topics or [])    # own copy

    def __eq__(self, other):
        if not isinstance(other, Course):
            return NotImplemented
        return self.code == other.code

    def __hash__(self):
        return hash(self.code)

    def __len__(self):
        return len(self.topics)

    def __repr__(self):
        return f"Course({self.code!r})"

    @classmethod
    def parse(cls, line):                   # alternative constructor
        code, rest = line.split(":")
        return cls(code, rest.split(","))

c = Course.parse("CS1:loops,lists")
assert len(c) == 2 and c == Course("CS1") and repr(c) == "Course('CS1')"
assert len({c, Course("CS1")}) == 1
\`\`\`

Defining \`__eq__\` alone removes hashing, so add \`__hash__\` over fields that never change. A \`@staticmethod\` takes neither \`self\` nor \`cls\`: a plain function filed under the class.

**Inheritance** means "is a": call \`super().__init__(...)\` so the parent sets up its part. With several parents, Python searches in the **method resolution order** (\`Cls.__mro__\`). Prefer **composition** ("has a") unless the child can stand in anywhere the parent is expected.

For plain data holders, [dataclasses](https://docs.python.org/3/library/dataclasses.html) write \`__init__\`, \`__repr__\` and \`__eq__\` for you.

**Learn more:** [Classes](https://docs.python.org/3/tutorial/classes.html)` },

      { id: 'files', title: 'Files, paths and context managers', body: `Opening a file is borrowing a library book: you must return it. A \`with\` block returns it for you, even when an error happens inside.

\`\`\`py
from pathlib import Path
import os, tempfile

path = Path(tempfile.mkdtemp()) / "notes.txt"
with open(path, "w", encoding="utf-8") as f:
    f.write("first\\n")
with open(path, "a", encoding="utf-8") as f:
    f.write("second\\n")

with open(path, encoding="utf-8") as f:
    lines = [line.rstrip("\\n") for line in f]   # one line at a time

assert lines == ["first", "second"]
assert path.exists()
\`\`\`

| Mode | Meaning |
|---|---|
| \`r\` | read (default); error if missing |
| \`w\` | write, **erases** the old content |
| \`a\` | append to the end |
| \`x\` | create, fail if it exists |
| \`r+\` / \`w+\` | read and write (keeping / erasing) |
| add \`b\` | bytes, not text |

Habits that prevent bugs:

- Always pass \`encoding="utf-8"\`. The default depends on the machine, so code can work on your laptop and fail on another.
- Loop over the file object instead of \`read()\` or \`readlines()\` for large files.
- \`write\` does not add newlines, and there is no \`append\` method on a file.
- A relative path is relative to the **current working directory**, not to your script. Build paths from \`Path(__file__).parent\` when the file ships with the code.
- After reading, the position is at the end; \`f.seek(0)\` rewinds.
- To replace a file safely, write a temporary file and then \`os.replace\` it over the original, so a crash cannot leave half a file.

Anything with \`__enter__\` and \`__exit__\` works with \`with\`: locks, database connections, temporary directories. You can write one with \`contextlib.contextmanager\`.

**Learn more:** [Reading and writing files](https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files)` },

      { id: 'serialise', title: 'JSON, CSV, pickle and dates', body: `**Serialising** means packing an object into bytes or text so it can be stored or sent, like flat-packing furniture.

\`\`\`py
import csv, io, json

record = {"name": "Ana", "scores": (9, 7), 1: None}
text = json.dumps(record)
assert json.loads(text) == {"name": "Ana", "scores": [9, 7], "1": None}

buf = io.StringIO(newline="")
csv.writer(buf).writerows([["city", "note"], ["Lima", "a, b"]])
buf.seek(0)
assert list(csv.DictReader(buf)) == [{"city": "Lima", "note": "a, b"}]
\`\`\`

- **JSON** is readable and works across languages. Tuples become lists and non-string keys become strings, as above. It has no date or set type.
- **CSV** is all strings. Use the \`csv\` module, never \`split(",")\`, because fields can contain commas. Open real files with \`newline=""\`. Consume the reader **inside** the \`with\` block: it reads lazily, so returning the reader from the function and using it later fails on a closed file.
- **pickle** saves almost any Python object, but **loading a pickle can run arbitrary code**. Never unpickle data from a user or the network.

**Dates.** A **naive** datetime has no time zone; an **aware** one does. Store and compare in UTC, and convert only for display.

\`\`\`py
from datetime import datetime, timedelta, timezone

now = datetime.now(timezone.utc)       # aware
later = now + timedelta(days=2)
assert (later - now).days == 2
assert datetime.fromisoformat(now.isoformat()) == now
\`\`\`

Avoid \`datetime.utcnow()\`: it is deprecated since Python 3.12 because it returns a naive value that looks local. For named zones use \`zoneinfo.ZoneInfo\`. For money, use \`decimal.Decimal\` or integer cents, not floats.

For simple inputs from the command line, \`sys.argv\` is a list of strings; \`argparse\` adds types, defaults and help text.

**Learn more:** [json](https://docs.python.org/3/library/json.html) · [pickle warning](https://docs.python.org/3/library/pickle.html)` },

      { id: 'exceptions', title: 'Errors and exceptions', body: `An exception is a fire alarm: normal work stops and control jumps to whoever is prepared to handle it. If nobody is, the program ends with a **traceback**. Read a traceback from the bottom: the last line says what went wrong, and the lines above show the path there.

\`\`\`py
def ratio(a, b):
    log = []
    try:
        value = a / b
    except ZeroDivisionError:
        value = None
        log.append("zero")
    except (TypeError, ValueError) as err:
        value = None
        log.append(type(err).__name__)
    else:
        log.append("ok")          # only if nothing was raised
    finally:
        log.append("done")        # always
    return value, log

assert ratio(1, 4) == (0.25, ["ok", "done"])
assert ratio(1, 0) == (None, ["zero", "done"])
assert ratio(1, "0") == (None, ["TypeError", "done"])
\`\`\`

Rules of thumb:

- Keep the \`try\` block small so you know which line you are protecting.
- Catch **specific** types. A bare \`except:\` also swallows Ctrl+C and hides real bugs.
- Handlers are checked in order; the first match wins, so put subclasses before parents. A repeated handler never runs.
- Never leave \`except: pass\`. Handle it, log it, or let it rise.
- \`raise\` inside a handler re-raises with the original traceback; \`raise NewError("...") from err\` keeps the cause.

\`\`\`py
class OutOfStock(Exception):
    pass

def buy(stock, n):
    if n > stock:
        raise OutOfStock(f"only {stock} left")
    return stock - n

assert buy(5, 2) == 3
\`\`\`

Raise errors early at the boundary where bad input arrives. Returning an error object as if it were a normal result forces every caller to remember to check it. \`assert\` is for programmer mistakes; it can be switched off with \`python -O\`, so never validate user input with it.

Common types: \`ValueError\`, \`TypeError\`, \`KeyError\`, \`IndexError\`, \`AttributeError\`, \`FileNotFoundError\`, \`RecursionError\`.

**Learn more:** [Errors and exceptions](https://docs.python.org/3/tutorial/errors.html)` },

      { id: 'regex', title: 'Regular expressions', body: `A regular expression is a stencil you slide over text: it describes a **shape**, not exact words.

| Pattern | Matches |
|---|---|
| \`\\d\`, \`\\w\`, \`\\s\` | digit, word character, whitespace (capitals negate) |
| \`.\` | any character except newline |
| \`[a-f]\`, \`[^0-9]\` | a set, a negated set |
| \`*\`, \`+\`, \`?\`, \`{2,4}\` | repetition |
| \`^\`, \`$\` | start, end |
| \`( )\`, \`(?: )\`, \`|\` | capture group, plain group, or |

Which function you call matters:

\`\`\`py
import re

s = "order 42 and order 7"
assert re.search(r"\\d+", s).group() == "42"       # first, anywhere
assert re.match(r"\\d+", s) is None                # only at the start
assert re.fullmatch(r"order \\d+", "order 42")     # the whole string
assert re.findall(r"\\d+", s) == ["42", "7"]
assert re.sub(r"\\d+", "#", s) == "order # and order #"

m = re.search(r"(?P<word>\\w+) (?P<num>\\d+)", s)
assert m["word"] == "order" and m.group(2) == "42" and m.span() == (0, 8)
\`\`\`

- \`search\` and \`match\` return \`None\` when nothing is found, so check before calling \`.group()\`.
- Write patterns as **raw strings** (\`r"..."\`) so backslashes reach the regex engine.
- For validation use \`fullmatch\`; \`search\` accepts junk around the match.
- Quantifiers are **greedy**. Add \`?\` to take as little as possible:

\`\`\`py
import re
assert re.findall(r"<.+>", "<a><b>") == ["<a><b>"]
assert re.findall(r"<.+?>", "<a><b>") == ["<a>", "<b>"]
\`\`\`

In \`str\` patterns, \`\\d\` and \`\\w\` also match non-English digits and letters; pass \`re.ASCII\` to restrict them.

Know the limits. A regex cannot reliably parse nested structures such as HTML or JSON; use a parser. Full email validation by regex is hopeless in practice: check for a basic shape, then send a confirmation message. Nested repetition such as \`(a+)+\` can take exponential time on hostile input.

**Learn more:** [Regex HOWTO](https://docs.python.org/3/howto/regex.html)` },

      { id: 'testing', title: 'Unit testing', body: `A unit test is a smoke detector for one room: it checks one small piece and shouts when it breaks. It lets you change code without fear.

A test has three parts: **arrange** the input, **act** by calling the code, **assert** the result. The standard library ships [unittest](https://docs.python.org/3/library/unittest.html); many teams use [pytest](https://docs.pytest.org/), shown in [Python for data work](#/cs/python-data).

\`\`\`py
import unittest

def grade(score):
    if not 0 <= score <= 100:
        raise ValueError("score out of range")
    return "pass" if score >= 60 else "fail"

class GradeTest(unittest.TestCase):
    def setUp(self):              # runs before EACH test
        self.limit = 60

    def test_boundary(self):
        self.assertEqual(grade(self.limit), "pass")
        self.assertEqual(grade(self.limit - 1), "fail")

    def test_bad_input(self):
        with self.assertRaises(ValueError):
            grade(101)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(GradeTest)
assert unittest.TextTestRunner().run(suite).wasSuccessful()
\`\`\`

In a project, put tests in \`test_*.py\` files and run \`python -m unittest\`. \`setUp\` and \`tearDown\` give each test a clean state; tests must not depend on order.

**What to test:** normal cases, both sides of each boundary, empty input, invalid input, and every bug you have fixed.

**Design for testing.** Code mixed with \`input()\`, \`print\`, the clock or randomness is hard to test. Move the decision into a function that takes values and returns a result, and keep the input loop separate:

\`\`\`py
def check(guess, answer):
    if not 1 <= guess <= 10:
        return "out of range"
    return "win" if guess == answer else "again"

assert check(5, 5) == "win" and check(0, 5) == "out of range"
\`\`\`

Guard script code with \`if __name__ == "__main__":\` so that importing it in a test does not start the program. For random behaviour, pass the random generator in or seed it. For network or database calls, substitute a fake with \`unittest.mock\`.

**Learn more:** [unittest](https://docs.python.org/3/library/unittest.html)` },

      { id: 'debugging', title: 'Debugging', body: `Debugging is detective work: form a theory, test it, discard it if the evidence disagrees. Changing things at random is not a method.

1. **Reproduce** the failure reliably.
2. **Read** the traceback, bottom line first.
3. **Shrink** the input to the smallest case that still fails.
4. **Observe** values where your expectation and reality split.
5. **Fix the cause**, then add a test.

Printing is fine for quick looks: \`print(f"{total=}, {items!r}")\` shows names, values and types clearly. For programs that stay running, use the [logging](https://docs.python.org/3/howto/logging.html) module, which has levels and can be switched off.

The built-in debugger lets you pause and look around. Put \`breakpoint()\` where you want to stop:

| pdb command | Does |
|---|---|
| \`l\` | list the source around you |
| \`n\` | run the next line, stepping over calls |
| \`s\` | step into the call |
| \`c\` | continue to the next breakpoint |
| \`r\` | run until the current function returns |
| \`w\` | show the call stack |
| \`u\`, \`d\` | move up or down the stack |
| \`a\` | arguments of the current function |
| \`p expr\` | print an expression |
| \`h\`, \`q\` | help, quit |

To inspect a crash after it happens, run \`python -m pdb script.py\`: it stops where the exception was raised. Editors such as VS Code give the same controls with clickable breakpoints.

Helpful habits: a **conditional breakpoint** (\`if i == 500: breakpoint()\`) saves hundreds of presses of \`c\`. **Bisect** when you do not know where the fault is: check the state halfway, then halve again, or use \`git bisect\` across commits. Explain the code aloud line by line; the wrong assumption often surfaces as you say it.

In an interview without a debugger, trace a small example by hand and write the variables in a table.

**Learn more:** [pdb](https://docs.python.org/3/library/pdb.html)` },

      { id: 'modules', title: 'Modules, imports and environments', body: `A **module** is one \`.py\` file; a **package** is a folder of them. Think of a binder of recipe cards grouped by course.

\`\`\`py
import math
from collections import deque
import itertools as it

assert math.isqrt(17) == 4
assert list(it.accumulate([1, 2, 3])) == [1, 3, 6]
\`\`\`

Prefer \`import module\` or importing a few named things. \`from x import *\` hides where names came from and can overwrite yours.

The first import **runs** the whole file top to bottom, then caches it in \`sys.modules\`. So:

- Put script behaviour under a main guard, so importing has no side effects:

\`\`\`py
def main():
    return 0

if __name__ == "__main__":
    main()
\`\`\`

- Do not name your file \`random.py\`, \`csv.py\` or \`test.py\`: it can shadow the standard library module and produce baffling errors.
- Two modules that import each other (a **circular import**) can see half-built modules. Move the shared part into a third module.
- Order imports: standard library, third party, then your own.

**Environments.** Each project should have its own **virtual environment**, so that one project's library versions cannot break another's:

\`\`\`sh
python -m venv .venv
.venv\\Scripts\\activate        # Windows; on macOS or Linux: source .venv/bin/activate
python -m pip install requests
python -m pip freeze > requirements.txt
\`\`\`

The \`requirements.txt\` (or a \`pyproject.toml\` with a lock file) lets a teammate rebuild the same setup. Never commit the \`.venv\` folder or secrets.

**Before writing your own, check the standard library:** \`itertools\`, \`functools\`, \`heapq\`, \`bisect\`, \`collections\`, \`pathlib\`, \`datetime\`, \`statistics\`. Run \`help(thing)\` or \`dir(thing)\` in the interpreter to explore.

**Learn more:** [Modules](https://docs.python.org/3/tutorial/modules.html) · [venv](https://docs.python.org/3/library/venv.html)` }
    ],
    quiz: [
      { kind: 'bug', q: 'A function is defined as def add(x, seen=[]) and appends x to seen. What do two calls add(1) then add(2) return the second time?', choices: ['[1, 2]', '[2]', '[1]', 'It raises TypeError'], answer: 0, explain: 'The default list is created once, at definition time, and shared by every call. Use None and create the list inside.' },
      { kind: 'concept', q: 'What is the difference between == and is?', choices: ['== compares values; is checks for the same object', 'They are identical for all objects', 'is compares values; == compares identity', 'is works only on numbers'], answer: 0, explain: 'is tests identity. Use it for None; small-integer reuse can make it look right by accident.' },
      { kind: 'bug', q: 'What does [f() for f in [lambda: i for i in range(3)]] give?', choices: ['[2, 2, 2]', '[0, 1, 2]', '[0, 0, 0]', 'NameError'], answer: 0, explain: 'Closures look up i when called, after the loop has finished. lambda i=i: i freezes each value.' },
      { kind: 'concept', q: 'What does the line @timed above def f do?', choices: ['Sets f = timed(f) when f is defined', 'Calls timed every time f is imported elsewhere', 'Runs f immediately and passes the result to timed', 'Marks f as a generator'], answer: 0, explain: 'A decorator receives the function and returns the object that the name will refer to.' },
      { kind: 'bug', q: 'A decorated function suddenly returns None. What is the likeliest cause?', choices: ['The wrapper calls the function but does not return its result', 'functools.wraps was used', 'The wrapper accepts *args', 'The decorator was applied at definition time'], answer: 0, explain: 'The wrapper must return fn(*args, **kwargs).' },
      { kind: 'concept', q: 'What happens when you call a function that contains yield?', choices: ['You get a generator object and the body has not run yet', 'The body runs to the first yield', 'The body runs completely and returns a list', 'It raises StopIteration'], answer: 0, explain: 'The body runs only as values are requested with next or a loop.' },
      { kind: 'bug', q: 'g = (n for n in range(3)). After sum(g), what is sum(g) again?', choices: ['0', '3', '6', 'It raises ValueError'], answer: 0, explain: 'A generator is consumed once. The second sum sees no values.' },
      { kind: 'concept', q: 'Which block of try/except runs only when no exception was raised?', choices: ['else', 'finally', 'except', 'with'], answer: 0, explain: 'else runs after a successful try; finally runs in every case.' },
      { kind: 'concept', q: 'You must check that a whole string is a five-digit code. Which call fits?', choices: ['re.fullmatch(r"\\d{5}", s)', 're.search(r"\\d{5}", s)', 're.match(r"\\d{5}", s)', 're.findall(r"\\d{5}", s)'], answer: 0, explain: 'search and match accept extra characters; fullmatch requires the entire string.' },
      { kind: 'concept', q: 'Why is loading a pickle from a stranger dangerous?', choices: ['Unpickling can execute arbitrary code', 'Pickle files are always very large', 'Pickle cannot store dictionaries', 'It changes the file encoding'], answer: 0, explain: 'The pickle format can instruct Python to call functions while loading. Use JSON for untrusted data.' },
      { kind: 'bug', q: 'grid = [[0] * 3] * 2 then grid[0][0] = 1. What is grid[1][0]?', choices: ['1', '0', 'None', 'IndexError'], answer: 0, explain: 'Both rows are the same list object. Use a comprehension to create separate rows.' },
      { kind: 'concept', q: 'What does the guard if __name__ == "__main__": achieve?', choices: ['The block runs when the file is executed, not when it is imported', 'The block runs first on every import', 'It makes the functions private', 'It speeds up imports by compiling the file'], answer: 0, explain: 'On import, __name__ is the module name, so the block is skipped. Tests can import safely.' }
    ],
    cards: [
      { id: 'name-binding', front: 'Does b = a copy a list?', back: 'No. Both names refer to one object. Use a.copy() for a shallow copy, copy.deepcopy for a deep one.' },
      { id: 'mutable-default', front: 'Why avoid def f(x, out=[])?', back: 'The list is created once at definition and shared between calls. Use out=None.' },
      { id: 'falsy', front: 'Which values are false?', back: 'None, False, zero of any numeric type, and empty containers and strings.' },
      { id: 'star-args', front: '*args and **kwargs collect what?', back: 'Extra positional arguments as a tuple; extra keyword arguments as a dict.' },
      { id: 'legb', front: 'Name lookup order?', back: 'Local, Enclosing, Global, Built-in.' },
      { id: 'closure', front: 'What is a closure?', back: 'A function that keeps access to variables of the function that created it.' },
      { id: 'late-binding', front: 'Lambdas made in a loop all see the last value. Fix?', back: 'Bind at creation: lambda i=i: i, or build them with a factory function.' },
      { id: 'pure', front: 'What makes a function pure?', back: 'Same input gives same output, with no side effects.' },
      { id: 'zip-short', front: 'What does zip do with unequal lengths?', back: 'Stops at the shortest, silently. strict=True raises instead.' },
      { id: 'decorator', front: 'What does functools.wraps preserve?', back: 'The wrapped function metadata: name, docstring and more.' },
      { id: 'iterator', front: 'Iterable versus iterator?', back: 'An iterable returns an iterator from iter(); an iterator returns values from next() and ends with StopIteration.' },
      { id: 'yield', front: 'What does yield do?', back: 'Hands out a value and pauses the function with its state until the next request.' },
      { id: 'eq-hash', front: 'What happens to hashing if you define only __eq__?', back: 'Instances become unhashable. Define __hash__ over unchanging fields.' },
      { id: 'repr-str', front: '__repr__ versus __str__?', back: 'repr is for developers; str is for users. print falls back to repr.' },
      { id: 'with', front: 'Why use with to open files?', back: 'The file is closed automatically, even if an exception is raised.' },
      { id: 'file-w', front: 'What does mode w do to an existing file?', back: 'Erases its content. Use a to append, x to refuse overwriting.' },
      { id: 'bare-except', front: 'What is wrong with a bare except?', back: 'It catches everything, including KeyboardInterrupt, and hides bugs.' },
      { id: 'match-search', front: 'match, search, fullmatch?', back: 'Start of string; anywhere; the whole string.' },
      { id: 'setup', front: 'When does setUp run in unittest?', back: 'Before every test method; tearDown runs after it.' },
      { id: 'pdb', front: 'How do you pause into the debugger?', back: 'Call breakpoint(); then n to step over, s to step in, c to continue.' }
    ]
  });
})();
