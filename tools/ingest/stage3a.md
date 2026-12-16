# stage3a ledger: Thareja, Data Structures Using C, PDF pages 1-292

Range: pages 1-280 plus the rest of chapter 8, which straddles page 280. Chapter 9 starts at PDF page 293 (stage3b).
Output: data/plus/stage3a.js (plus:*), data/cs/classic-structures.js (cs:<section>).

## Coverage
- p1-14 front matter, prefaces, contents: left out, no study content.
- Ch1 p15-23 (program structure, identifiers, types, variables, I/O, format specifiers): left out, C syntax basics. String input pitfalls -> cs:strings-memory.
- Ch1 p23-30 (operators, precedence, increment, bitwise, conversion): integer division / % sign already covered in language and math; shifts and bit operators already covered in bits; C precedence chart left out (C syntax).
- Ch1 p31-44 (control flow, loops, functions, declarations): left out, language syntax.
- Ch1 p45-48 (call by value / reference) -> plus:language.
- Ch1 p48-52 (pointers, pointer arithmetic, null, void, pointer-to-pointer, pointer errors) -> cs:pointers. void* casting left out: C-only.
- Ch1 p52-56 summaries and exercises: left out (exercises).
- Ch2 p57-64 (classification, records/keys, choosing a structure, operations, ADT) -> cs:adt. Primary keys already covered in databases.
- Ch2 p65-67 (top-down / bottom-up, control structures, pseudocode) -> cs:adt one paragraph; control structures left out (basic).
- Ch2 p68-70 (cases, amortized, time-space trade-off) already covered in big-o. Loop analysis -> plus:big-o.
- Ch2 p71-77 (Big-O, limits, Omega, Theta, little-o/omega, proofs) -> plus:big-o (two notes).
- Ch3 p80-86 (declaration, address formula, length) -> cs:array-address.
- Ch3 p86-99 (traverse, insert, delete, merge; min, second largest, duplicates) -> plus:arrays-hashing; merge of sorted arrays already covered in two-pointers/sorting.
- Ch3 p100-106 (arrays as function arguments, pointers and arrays) -> cs:array-address (length must be passed), cs:pointers.
- Ch3 p107-124 (2D/3D arrays, row/column major, matrix operations, pointer-to-row vs int**) -> cs:array-address, plus:matrix. Transpose/Pascal already covered in matrix and DP lessons.
- Ch3 p124-128 (sparse, triangular, tridiagonal; applications) -> cs:special-matrices, cs:sparse.
- Ch4 p129-151 (strings, I/O, length, case, compare, reverse, substring, insert, delete, replace, arrays of strings) -> cs:strings-memory; reverse/palindrome already covered in two-pointers; building strings in language; naive pattern matching in string-algos.
- Ch5 p152-175 (structures, nested, arrays of, passing, self-referential, unions) -> cs:records.
- Ch6 p176-180 (representation, arrays vs lists, free pool, garbage collection) -> cs:allocation; arrays vs lists already covered in linked-lists.
- Ch6 p181-193 (singly: traverse, search, insert, delete) already covered in linked-lists.
- Ch6 p194-220 (circular, doubly, circular doubly) -> plus:linked-lists.
- Ch6 p221-225 (header lists, multi-linked, sparse via lists) -> cs:list-variants, cs:sparse.
- Ch6 p225-232 (polynomials; exercises) -> cs:polynomials; exercises left out.
- Ch7 p233-240 (stack basics, array and linked stacks) already covered in stacks.
- Ch7 p241-244 (multiple stacks) -> cs:shared-array.
- Ch7 p245-246 (reversal, parentheses checker) already covered in stacks.
- Ch7 p246-257 (infix/prefix/postfix, conversion, evaluation) -> plus:stacks, cs:notations; postfix evaluation already covered in stacks.
- Ch7 p257-265 (recursion, GCD, power, Fibonacci, kinds, Hanoi, recursion vs iteration) -> plus:recursion; factorial, Fibonacci, Hanoi already covered in recursion; GCD and fast power in math.
- Ch8 p267-277 (array, linked and circular queues) already covered in queues; linear-queue flaw -> cs:queue-variants.
- Ch8 p278-285 (deques, restricted deques, priority queue layouts) -> plus:queues, cs:queue-variants.
- Ch8 p286-288 (multiple queues) -> cs:shared-array (one sentence).
- Ch8 p289-292 (applications, Josephus, exercises) already covered in queues (Josephus in its extras); exercises left out.

## Errors found in source (fixed or not repeated)
- p16: two successive underscores are legal in C identifiers (though reserved in places); 31-character limit is dated.
- p17/p28/p48: 2-byte int assumed.
- p23: -9/4 = -3 is wrong in C99 and later (it is -2).
- p24: integer division by zero is undefined behaviour in C, not an exception.
- p28: no "\=" operator.
- p38-40: average example output is wrong; prime test loop (i < num/2) calls 4 prime.
- p45-46: C has no call by reference; it passes pointers by value.
- p71-73: n^2 and 540n+10 listed as not O(n^3); best/worst case wording for O and Omega is confused; little-o definition garbled.
- p88: second-largest fails when arr[1] is the maximum.
- p95-96: delete-by-value shrinks n even when absent and misses adjacent duplicates.
- p117: matrix multiply inner loop uses the result's column count instead of the shared dimension.
- p120: a 2D array's name does not have type int**.
- p130: A-Z is 65-90 and a-z is 97-122, not 65-91 / 97-123.
- p131: gets() is unsafe and was removed in C11.
- p135-136: gating the comparison on equal lengths works for equality only, not for dictionary order.
- p154: local structs are not zeroed automatically.
- p180-181: freed C nodes are not collected by the operating system; free() hands them back to the runtime allocator.
- p176: list insert/delete is O(1) only once the position is already in hand; finding it is O(n).
- p202, p213: doubly linked lists do not make search twice as fast.
- p253-255: prefix conversion by reversal needs strict-precedence popping (sample output order is wrong for same-precedence chains).
- p261-262: tail calls are not guaranteed to run in constant stack in C.

## Not sure
- The reversal-based prefix issue was judged from the described algorithm; the printed code was partly garbled in extraction.
