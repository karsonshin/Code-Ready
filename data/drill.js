/* Code Ready: the Daily Signal unlimited-practice bank (js/views/daily-endless.js).
   Authored here: syntax (pick the valid or correct form), output (what does this print), fill (type the missing piece of code or SQL),
   typed (a short answer). The unlimited mode also draws multiple-choice questions from every lesson quiz and typed answers from the
   concept index and flashcards, so this file only holds what those cannot supply.
   S(lang, question, choices, answerIndex, explain)   O(lang, code, choices, answerIndex, explain)
   F(lang, codeWithBlank, [accepted answers], explain)   T(question, [accepted answers], explain) */
(function () {
  'use strict';
  var OR = window.OR; OR.drill = OR.drill || [];
  var n = 0;
  function add(o) { o.id = 'dr' + (++n); OR.drill.push(o); }
  function S(lang, q, choices, answer, explain) { add({ t: 'syntax', lang: lang, q: q, choices: choices, answer: answer, explain: explain || '' }); }
  function O(lang, code, choices, answer, explain) { add({ t: 'output', lang: lang, q: 'What does this print?', code: code, choices: choices, answer: answer, explain: explain || '' }); }
  function F(lang, code, accept, explain) { add({ t: 'fill', lang: lang, q: 'Type what goes in the blank (___).', code: code, accept: accept, explain: explain || '' }); }
  function T(q, accept, explain) { add({ t: 'typed', q: q, accept: accept, explain: explain || '' }); }

  /* ---------- Syntax ---------- */
  S('py', 'Which line defines a function in Python?', ['function add(a, b):', 'def add(a, b):', 'fn add(a, b) {', 'def add(a, b) {'], 1, '`def name(params):` with a colon and an indented body.');
  S('py', 'Which is a valid list comprehension for the squares of 0 to 4?', ['[x ** 2 for x in range(5)]', '[for x in range(5): x ** 2]', '(x ** 2 in range(5))', '[x ** 2 | x <- range(5)]'], 0, 'Expression, then `for`, then the iterable.');
  S('py', 'Which creates an empty set?', ['{}', 'set()', '[]', 'set{}'], 1, '`{}` is an empty dict. An empty set must be `set()`.');
  S('py', 'Which opens a file safely and closes it for you?', ['with open("a.txt") as f:', 'using open("a.txt") as f:', 'open("a.txt") with f:', 'try open("a.txt") as f:'], 0, 'The `with` statement calls the context manager’s exit.');
  S('py', 'Which is the Python way to swap a and b?', ['a, b = b, a', 'swap(a, b)', 'a <-> b', 'a = b; b = a'], 0, 'Tuple unpacking evaluates the right side first.');
  S('py', 'Which checks that two names refer to the same object?', ['a is b', 'a == b', 'a === b', 'a same b'], 0, '`is` compares identity; `==` compares value.');
  S('py', 'Which is the correct way to catch a ZeroDivisionError?', ['try:\n    x = 1/0\nexcept ZeroDivisionError:\n    pass', 'try { x = 1/0 } catch (ZeroDivisionError) { }', 'try:\n    x = 1/0\ncatch ZeroDivisionError:\n    pass', 'on error ZeroDivisionError: pass'], 0, 'Python uses `try` / `except`.');
  S('py', 'Which defines a dictionary with one key?', ['{"a": 1}', '{"a", 1}', '["a": 1]', '("a": 1)'], 0, 'Key, colon, value inside braces.');
  S('py', 'Which is a lambda that doubles its argument?', ['lambda x: x * 2', 'lambda (x) => x * 2', 'x -> x * 2', 'def lambda x: x * 2'], 0, '`lambda params: expression`.');
  S('py', 'Which slice returns the last three items of a list `a`?', ['a[-3:]', 'a[:-3]', 'a[3:]', 'a[-3]'], 0, 'A negative start counts from the end; an empty stop runs to the end.');
  S('js', 'Which declares a constant in modern JavaScript?', ['const x = 1;', 'constant x = 1;', 'final x = 1;', 'let const x = 1;'], 0, '`const` cannot be reassigned (the object it holds can still change).');
  S('js', 'Which is an arrow function that adds two numbers?', ['(a, b) => a + b', '(a, b) -> a + b', 'function => (a, b) a + b', 'lambda a, b: a + b'], 0, 'Parameters, `=>`, then the body.');
  S('js', 'Which compares value AND type?', ['a === b', 'a == b', 'a = b', 'a equals b'], 0, '`===` never converts types; `==` does.');
  S('js', 'Which turns a JSON string into an object?', ['JSON.parse(s)', 'JSON.stringify(s)', 'JSON.decode(s)', 'Object.from(s)'], 0, '`parse` reads text; `stringify` writes it.');
  S('js', 'Which adds an item to the end of an array?', ['arr.push(x)', 'arr.add(x)', 'arr.append(x)', 'arr.insert(x)'], 0, '`push` appends. Python calls it `append`.');
  S('js', 'Which is template-literal syntax?', ['`Hello ${name}`', '"Hello ${name}"', '\'Hello {name}\'', 'f"Hello {name}"'], 0, 'Backticks allow `${expression}`.');
  S('js', 'Which waits for a promise inside an async function?', ['const r = await fetch(url);', 'const r = wait fetch(url);', 'const r = fetch(url).sync();', 'const r = async fetch(url);'], 0, '`await` pauses the async function until the promise settles.');
  S('java', 'Which declares an integer array of size 5?', ['int[] a = new int[5];', 'int a[5] = new int;', 'array<int> a = new array(5);', 'int a = int[5];'], 0, 'Java arrays are objects created with `new`.');
  S('java', 'Which is the entry point of a Java program?', ['public static void main(String[] args)', 'public void main()', 'static int main(String args)', 'void start(String[] args)'], 0, 'The JVM looks for exactly this signature.');
  S('java', 'Which compares the contents of two Strings?', ['a.equals(b)', 'a == b', 'a.same(b)', 'a === b'], 0, '`==` compares references for objects; use `equals`.');
  S('java', 'Which creates a list of strings?', ['List<String> xs = new ArrayList<>();', 'List xs = [];', 'ArrayList<String> xs = {};', 'String[] xs = new List();'], 0, 'Generics go in angle brackets; `<>` infers the right side.');
  S('cpp', 'Which declares a vector of ints with the values 1, 2, 3?', ['std::vector<int> v = {1, 2, 3};', 'vector v = [1, 2, 3];', 'int v[] = vector(1, 2, 3);', 'std::vector v(int) = {1, 2, 3};'], 0, 'A braced initializer list.');
  S('cpp', 'Which passes `x` by reference?', ['void f(int& x)', 'void f(int x)', 'void f(int *&&x)', 'void f(ref int x)'], 0, '`&` after the type makes a reference.');
  S('cpp', 'Which prints a line to standard output?', ['std::cout << "hi" << std::endl;', 'print("hi");', 'System.out.println("hi");', 'cout.print("hi");'], 0, '`<<` streams values to `std::cout`.');
  S('c', 'Which allocates memory for 10 ints on the heap in C?', ['int *p = malloc(10 * sizeof(int));', 'int p[] = new int[10];', 'int *p = alloc(10);', 'int *p = new int(10);'], 0, '`malloc` takes a size in bytes; remember to `free` it.');
  S('sql', 'Which clause filters rows AFTER grouping?', ['HAVING', 'WHERE', 'FILTER BY', 'GROUP WHERE'], 0, '`WHERE` filters rows before grouping; `HAVING` filters groups.');
  S('sql', 'Which checks for NULL correctly?', ['WHERE x IS NULL', 'WHERE x = NULL', 'WHERE x == NULL', 'WHERE NULL(x)'], 0, 'Nothing equals NULL, not even NULL. Use `IS NULL`.');
  S('sql', 'Which returns all customers and their orders, keeping customers with no orders?', ['FROM customers c LEFT JOIN orders o ON o.customer_id = c.id', 'FROM customers c INNER JOIN orders o ON o.customer_id = c.id', 'FROM customers c, orders o', 'FROM customers c JOIN LEFT orders o'], 0, 'LEFT JOIN keeps every row from the left table.');
  S('sql', 'Which counts the distinct cities in `users`?', ['SELECT COUNT(DISTINCT city) FROM users;', 'SELECT DISTINCT COUNT(city) FROM users;', 'SELECT COUNT(city DISTINCT) FROM users;', 'SELECT UNIQUE(city) FROM users;'], 0, '`DISTINCT` goes inside the aggregate.');
  S('sql', 'Which adds a row?', ['INSERT INTO t (a, b) VALUES (1, 2);', 'ADD INTO t (a, b) VALUES (1, 2);', 'INSERT t SET a = 1, b = 2 INTO;', 'APPEND t (a, b) (1, 2);'], 0, '`INSERT INTO table (columns) VALUES (...)`.');
  S('sql', 'Which ranks rows within each department by salary, highest first?', ['RANK() OVER (PARTITION BY dept ORDER BY salary DESC)', 'RANK(dept, salary DESC)', 'GROUP BY dept RANK salary', 'ORDER BY dept RANK(salary)'], 0, 'A window function: `PARTITION BY` splits, `ORDER BY` ranks.');
  S('git', 'Which creates and switches to a new branch?', ['git switch -c feature', 'git branch -d feature', 'git checkout feature --new-only', 'git new feature'], 0, '`git checkout -b feature` works too.');
  S('git', 'Which undoes the last commit but keeps the changes staged?', ['git reset --soft HEAD~1', 'git reset --hard HEAD~1', 'git revert --hard', 'git undo'], 0, '`--soft` moves the branch only; `--hard` also discards the work.');
  S('sh', 'Which shows the last 20 lines of a file?', ['tail -n 20 file', 'head -n 20 file', 'last 20 file', 'cat -20 file'], 0, '`tail` shows the end, `head` the start.');
  S('sh', 'Which finds lines containing "error" in a file?', ['grep error file', 'find error file', 'search error file', 'cat file | error'], 0, '`grep pattern file`.');
  S('html', 'Which is the correct way to link to another page?', ['<a href="/about">About</a>', '<link src="/about">About</link>', '<a url="/about">About</a>', '<href="/about">About</href>'], 0, 'An anchor with an `href` attribute.');
  S('css', 'Which centres a flex container’s children on the main axis?', ['justify-content: center;', 'align-text: center;', 'flex-center: true;', 'text-align: flex-center;'], 0, '`justify-content` is the main axis, `align-items` the cross axis.');
  S('regex', 'Which regex matches one or more digits?', ['\\d+', '\\d*', '[digit]+', '\\D+'], 0, '`\\d` is a digit; `+` means one or more.');
  S('json', 'Which is valid JSON?', ['{"a": [1, 2], "b": null}', "{'a': [1, 2]}", '{a: [1, 2]}', '{"a": [1, 2,],}'], 0, 'Double-quoted keys, no trailing commas, no single quotes.');
  S('go', 'Which declares and assigns a variable inside a Go function?', ['x := 5', 'var x = 5;', 'let x = 5', 'x = int 5'], 0, '`:=` is short declaration, only inside functions.');
  S('rust', 'Which declares a mutable variable in Rust?', ['let mut x = 5;', 'let x = mut 5;', 'var x = 5;', 'mutable x = 5;'], 0, 'Variables are immutable unless marked `mut`.');
  S('ts', 'Which types a function parameter as a number?', ['function f(x: number) {}', 'function f(number x) {}', 'function f(x as number) {}', 'function f(x -> number) {}'], 0, 'TypeScript puts the type after a colon.');

  /* ---------- Output ---------- */
  O('py', 'print(len("hello"), "hello"[1], "hello"[-1])', ['5 e o', '5 h o', '4 e o', '5 e l'], 0, 'Length 5; index 1 is "e"; index -1 is the last character.');
  O('py', 'a = [1, 2, 3]\nb = a\nb.append(4)\nprint(a)', ['[1, 2, 3, 4]', '[1, 2, 3]', '[4]', 'Error'], 0, '`b = a` copies the reference, not the list.');
  O('py', 'print(7 // 2, 7 % 2, -7 // 2)', ['3 1 -4', '3 1 -3', '3.5 1 -3.5', '4 1 -4'], 0, 'Floor division rounds toward negative infinity.');
  O('py', 'd = {"a": 1}\nprint(d.get("b", 0))', ['0', 'None', 'KeyError', '1'], 0, '`get` returns the default when the key is missing.');
  O('py', 'print(sorted("banana"))', ["['a', 'a', 'a', 'b', 'n', 'n']", "['a', 'b', 'n']", "'aaabnn'", "['b', 'a', 'n', 'a', 'n', 'a']"], 0, '`sorted` returns a list of the characters.');
  O('py', 'print([i * i for i in range(4) if i % 2 == 0])', ['[0, 4]', '[0, 1, 4, 9]', '[0, 2]', '[4]'], 0, 'Only 0 and 2 pass the filter.');
  O('py', 'def f(x, acc=[]):\n    acc.append(x)\n    return acc\nf(1)\nprint(f(2))', ['[1, 2]', '[2]', '[1]', 'Error'], 0, 'A mutable default argument is created once and shared.');
  O('py', 'print(bool([]), bool([0]), bool(""))', ['False True False', 'False False False', 'True True True', 'False True True'], 0, 'Empty containers are falsy; a list holding 0 is not empty.');
  O('py', 's = "abc"\nprint(s[::-1])', ['cba', 'abc', 'bca', 'Error'], 0, 'A step of -1 walks backwards.');
  O('py', 'print(0.1 + 0.2 == 0.3)', ['False', 'True', 'Error', '0.3'], 0, 'Binary floating point cannot store 0.1 or 0.2 exactly.');
  O('py', 'x = [3, 1, 2]\ny = x.sort()\nprint(y)', ['None', '[1, 2, 3]', '[3, 1, 2]', 'Error'], 0, '`list.sort()` sorts in place and returns None.');
  O('py', 'from collections import Counter\nprint(Counter("aab").most_common(1))', ["[('a', 2)]", "[('b', 1)]", "{'a': 2}", "('a', 2)"], 0, 'A list of (item, count) pairs.');
  O('js', 'console.log(typeof null, typeof undefined, typeof [])', ['object undefined object', 'null undefined array', 'object object object', 'null undefined object'], 0, '`typeof null` is a famous historical quirk.');
  O('js', 'console.log([1, 2, 3].map(x => x * 2).join("-"))', ['2-4-6', '1-2-3', '[2,4,6]', '6'], 0, 'map doubles each, join glues with "-".');
  O('js', 'console.log(0.1 + 0.2 === 0.3, "5" - 2, "5" + 2)', ['false 3 52', 'true 3 7', 'false 3 7', 'true 7 52'], 0, '`-` converts to number; `+` with a string concatenates.');
  O('js', 'let a = [1, 2];\nlet b = [...a, 3];\nb.push(4);\nconsole.log(a.length, b.length)', ['2 4', '4 4', '2 3', '3 4'], 0, 'The spread made a new array.');
  O('js', 'console.log([10, 9, 1].sort())', ['[1, 10, 9]', '[1, 9, 10]', '[10, 9, 1]', '[9, 10, 1]'], 0, 'Default sort compares as strings.');
  O('js', 'for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);', ['3 3 3', '0 1 2', '2 2 2', '0 0 0'], 0, '`var` is function-scoped, so every callback sees the final i.');
  O('sql', 'SELECT COUNT(*), COUNT(x) FROM t;\n-- t.x holds 1, NULL, 3', ['3, 2', '3, 3', '2, 2', '2, 3'], 0, '`COUNT(*)` counts rows; `COUNT(x)` skips NULLs.');
  O('sql', 'SELECT 1 + NULL;', ['NULL', '1', '0', 'Error'], 0, 'Any arithmetic with NULL is NULL.');
  O('sql', 'SELECT name FROM t ORDER BY score DESC LIMIT 1;\n-- t: (ann, 5), (bo, 9), (cy, 7)', ['bo', 'ann', 'cy', 'all three'], 0, 'Highest score first, keep one row.');
  O('java', 'String a = "hi"; String b = new String("hi");\nSystem.out.println((a == b) + " " + a.equals(b));', ['false true', 'true true', 'true false', 'false false'], 0, '`new String` makes a separate object.');
  O('java', 'System.out.println(7 / 2 + " " + 7 / 2.0);', ['3 3.5', '3.5 3.5', '3 3', '4 3.5'], 0, 'Integer division truncates; one double makes it floating point.');
  O('cpp', 'int x = 5; int* p = &x; *p = 9; std::cout << x;', ['9', '5', 'an address', 'Error'], 0, 'Writing through the pointer changes x.');
  O('c', 'printf("%d", sizeof(char));', ['1', '2', '4', '8'], 0, '`sizeof(char)` is 1 by definition.');
  O('sh', 'echo $((3 + 4 * 2))', ['11', '14', '24', '3 + 4 * 2'], 0, 'Arithmetic expansion obeys precedence.');
  O('regex', '"a1b22c333".match(/\\d+/g).length   // JavaScript', ['3', '6', '1', '2'], 0, 'Three runs of digits: 1, 22, 333.');

  /* ---------- Fill in the missing code ---------- */
  F('py', 'nums = [3, 1, 2]\nnums.___()   # sort in place', ['sort'], '`list.sort()` sorts in place.');
  F('py', 'for i, ch in ___("abc"):\n    print(i, ch)', ['enumerate'], '`enumerate` yields (index, item).');
  F('py', 'squares = {x: x * x for x in range(4)}\nprint(squares[___])   # prints 9', ['3'], 'Key 3 maps to 9.');
  F('py', 'from collections import ___\nq = ___([1, 2])\nq.appendleft(0)', ['deque'], 'A double-ended queue with O(1) at both ends.');
  F('py', 'def f(*___):\n    return sum(args)', ['args'], '`*args` collects extra positional arguments.');
  F('py', 'import heapq\nh = []\nheapq.___(h, 5)', ['heappush'], '`heappush(heap, item)`.');
  F('py', 'text = "a,b,c"\nparts = text.___(",")', ['split'], '`str.split(sep)`.');
  F('py', 'try:\n    int("x")\n___ ValueError:\n    print("bad")', ['except'], '`try` / `except`.');
  F('py', 'class A:\n    def ___(self, x):   # the constructor\n        self.x = x', ['__init__'], '`__init__` runs when an object is created.');
  F('py', 'total = ___(x for x in [1, 2, 3])', ['sum'], '`sum` accepts any iterable.');
  F('py', 'with ___("a.txt") as f:\n    data = f.read()', ['open'], '`open` returns a file object.');
  F('js', 'const doubled = [1, 2, 3].___(x => x * 2);', ['map'], '`map` transforms each item.');
  F('js', 'const big = [1, 5, 9].___(x => x > 4);   // keeps 5 and 9', ['filter'], '`filter` keeps items where the callback is true.');
  F('js', 'const total = [1, 2, 3].___((a, b) => a + b, 0);', ['reduce'], '`reduce` folds into one value.');
  F('js', 'const { name, age } = ___;   // destructure the object user', ['user'], 'Destructuring reads properties off an object.');
  F('js', 'const m = new ___();   // a key-value collection with any key type\nm.set("a", 1);', ['Map', 'map'], '`Map` accepts any key type and keeps insertion order.');
  F('js', 'async function load() {\n  const r = ___ fetch("/api");\n}', ['await'], '`await` waits for the promise.');
  F('java', 'for (String s : names) {\n  System.out.___(s);\n}', ['println'], '`System.out.println` prints a line.');
  F('java', 'Map<String, Integer> m = new ___<>();', ['HashMap'], '`HashMap` is the standard hash map.');
  F('java', 'public ___ Dog extends Animal { }', ['class'], 'A class declaration.');
  F('cpp', 'std::vector<int> v;\nv.___(4);   // add at the end', ['push_back'], '`push_back` appends.');
  F('cpp', 'std::sort(v.begin(), v.___());', ['end'], 'Sort takes a begin and end iterator.');
  F('c', '#include <___.h>\nint main() { printf("hi"); }', ['stdio'], '`printf` lives in `stdio.h`.');
  F('sql', 'SELECT ___(*) FROM orders;   -- how many rows', ['COUNT', 'count'], '`COUNT(*)` counts rows.');
  F('sql', 'SELECT dept, AVG(salary)\nFROM emp\n___ BY dept;', ['GROUP'], '`GROUP BY` makes one row per group.');
  F('sql', 'SELECT * FROM emp\nORDER BY salary ___;   -- highest first', ['DESC', 'desc'], '`DESC` is descending.');
  F('sql', 'SELECT dept, COUNT(*)\nFROM emp\nGROUP BY dept\n___ COUNT(*) > 5;', ['HAVING', 'having'], 'Filter groups with `HAVING`.');
  F('sql', 'UPDATE emp SET salary = salary * 1.1 ___ dept = \'eng\';', ['WHERE', 'where'], 'Without `WHERE` every row changes.');
  F('sql', 'SELECT c.name, o.id\nFROM customers c\n___ JOIN orders o ON o.customer_id = c.id;   -- only matching rows', ['INNER', 'inner'], '`INNER JOIN` keeps only rows that match on both sides.');
  F('sql', 'SELECT name FROM emp WHERE manager_id IS ___;', ['NULL', 'null'], 'Use `IS NULL`, never `= NULL`.');
  F('sql', 'SELECT COALESCE(nickname, ___) FROM users;   -- fall back to the name column', ['name'], '`COALESCE` returns the first non-NULL argument.');
  F('sql', 'SELECT name, ROW_NUMBER() ___ (ORDER BY score DESC) FROM t;', ['OVER', 'over'], 'Window functions use `OVER`.');
  F('sql', 'CREATE TABLE t (\n  id INTEGER ___ KEY,\n  name TEXT NOT NULL\n);', ['PRIMARY', 'primary'], '`PRIMARY KEY` identifies each row.');
  F('sql', 'DELETE ___ users WHERE id = 7;', ['FROM', 'from'], '`DELETE FROM table WHERE ...`.');
  F('git', 'git ___ -m "message"   # record staged changes', ['commit'], '`git commit`.');
  F('git', 'git ___ origin main   # download and merge', ['pull'], '`git pull`.');
  F('sh', 'ls | ___ -l   # count lines', ['wc'], '`wc -l` counts lines.');
  F('html', '<img src="a.png" ___="A cat">   <!-- text for screen readers -->', ['alt'], 'The `alt` attribute describes the image.');
  F('css', '.card { display: ___; grid-template-columns: 1fr 1fr; }', ['grid'], '`display: grid` turns on grid layout.');
  F('regex', '^[a-z]+___   /* one or more letters, then end of line */', ['$'], '`$` anchors to the end.');
  F('go', 'func main() {\n\tfmt.___("hi")\n}', ['Println'], '`fmt.Println` prints a line.');
  F('rust', 'let v: Vec<i32> = ___![1, 2, 3];', ['vec'], '`vec!` builds a vector.');

  /* ---------- Typed short answers ---------- */
  T('What is the time complexity of binary search?', ['O(log n)', 'log n', 'logarithmic'], 'Each step halves the range.');
  T('What is the average time complexity of looking up a key in a hash table?', ['O(1)', 'constant', '1'], 'With a good hash and load factor.');
  T('What is the worst-case time of quicksort? (Big-O)', ['O(n^2)', 'O(n²)', 'n^2', 'n squared', 'quadratic'], 'Bad pivots on every step, such as sorted input with a first-element pivot.');
  T('Which data structure is first in, first out?', ['queue', 'a queue'], 'A queue; a stack is last in, first out.');
  T('Which data structure is last in, first out?', ['stack', 'a stack'], 'A stack.');
  T('Which traversal uses a queue to visit a graph level by level?', ['bfs', 'breadth first search', 'breadth-first search', 'breadth first'], 'BFS.');
  T('What algorithm finds shortest paths from one source with non-negative edge weights?', ['dijkstra', "dijkstra's", 'dijkstras', "dijkstra's algorithm"], 'Dijkstra, with a priority queue.');
  T('What does ACID’s “I” stand for?', ['isolation'], 'Atomicity, Consistency, Isolation, Durability.');
  T('What does ACID’s “A” stand for?', ['atomicity'], 'All of a transaction happens or none of it.');
  T('Which HTTP status code means “Not Found”?', ['404'], '404.');
  T('Which HTTP status code means “Created”?', ['201'], '201, usually returned after a successful POST.');
  T('Which HTTP method is idempotent and replaces a resource entirely?', ['put'], 'PUT.');
  T('What does DNS translate names into?', ['ip addresses', 'ip address', 'ips', 'ip'], 'DNS maps domain names to IP addresses.');
  T('What port does HTTPS use by default?', ['443'], '443 (HTTP is 80).');
  T('What does SQL’s PRIMARY KEY guarantee? (two words)', ['unique and not null', 'unique not null', 'unique, not null', 'unique non-null', 'unique non null'], 'Each value is unique and never NULL.');
  T('What does CAP’s “P” stand for?', ['partition tolerance', 'partition'], 'The system keeps working when the network splits.');
  T('What do you call a function that calls itself?', ['recursive', 'recursion', 'a recursive function'], 'Recursion needs a base case.');
  T('In Git, which command copies a remote repository to your machine?', ['git clone', 'clone'], '`git clone <url>`.');
  T('What is the name of the principle: a class should have only one reason to change?', ['single responsibility', 'single responsibility principle', 'srp'], 'The S in SOLID.');
  T('What does the “O” in SOLID stand for?', ['open closed', 'open/closed', 'open-closed', 'open closed principle', 'open/closed principle'], 'Open for extension, closed for modification.');
  T('What is it called when a type system checks types at compile time?', ['static typing', 'static', 'static type checking'], 'Static typing; Python and JavaScript check at run time.');
  T('What is the Big-O of reading an array element by index?', ['O(1)', 'constant', '1'], 'Address arithmetic: base + index × size.');
  T('What cache eviction policy removes the item unused for the longest time?', ['lru', 'least recently used'], 'LRU.');
  T('What does CDN stand for?', ['content delivery network', 'content distribution network'], 'Servers close to users that cache content.');
  T('What do you call running the same code many times with different inputs to check it still works after a change?', ['regression testing', 'regression test', 'regression tests', 'regression'], 'Regression tests catch old bugs coming back.');
  T('What attack inserts malicious SQL through user input?', ['sql injection', 'injection'], 'Prevent it with parameterized queries.');
  T('What does XSS stand for?', ['cross site scripting', 'cross-site scripting'], 'Injecting script into pages other users view.');
  T('What type of key is used to verify a digital signature?', ['public', 'public key', 'the public key'], 'Sign with the private key; verify with the public key.');
  T('In machine learning, what is it called when a model memorizes training data and does badly on new data?', ['overfitting', 'overfit'], 'Overfitting.');
  T('What does the “D” in DRY stand for?', ['dont', "don't", 'do not'], 'Don’t Repeat Yourself.');
  T('What is the name of the layer 4 protocol that guarantees ordered delivery?', ['tcp'], 'TCP; UDP does not guarantee delivery or order.');
  T('What Linux command lists files in a directory?', ['ls'], '`ls`.');
  T('In relational databases, what do you call a column that references another table’s primary key?', ['foreign key', 'a foreign key'], 'A foreign key.');
  T('What is Big-O of merge sort?', ['O(n log n)', 'n log n', 'nlogn'], 'Log n levels of splitting, n work per level.');
  T('What pattern provides exactly one instance of a class?', ['singleton', 'the singleton pattern'], 'Singleton.');
  T('Which UML diagram shows messages between objects over time?', ['sequence', 'sequence diagram'], 'A sequence diagram.');
  T('What is the process of turning source code into machine code before running called?', ['compilation', 'compiling', 'compile'], 'A compiler; an interpreter runs code directly.');
  T('What is a deadlock? (name the four-letter condition: mutual ___)', ['exclusion'], 'Mutual exclusion, hold and wait, no preemption, circular wait.');
  T('What kind of database stores data as nodes and edges?', ['graph', 'graph database'], 'A graph database such as Neo4j.');
  T('What does ETL stand for? (three words, in order)', ['extract transform load', 'extract, transform, load'], 'Extract, Transform, Load.');
  T('What does REST use to identify a resource?', ['url', 'uri', 'a url', 'a uri'], 'A URL (URI).');
  T('What is the name of the technique that stores results of subproblems to avoid recomputing them?', ['memoization', 'memoisation', 'dynamic programming', 'caching', 'memo'], 'Memoization (top-down DP).');
})();
