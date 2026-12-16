# Coverage ledger: stage1

Outputs: `data/plus/stage1.js` (28 notes) and `data/cs/python-language.js` (16 sections).
"covered" means the idea was already in the app lesson or extras before this pass.

## readme.md
- readme.md -> left out: repository index and badges.

## 02. Big-O
- O(1).py, O(m + n).py, O(m x n).py, O(n^2).py, O(n).py -> counting, constants, dropping terms, two input variables: covered in big-o. Stopwatch timing -> plus:big-o (timing).

## 03. Arrays
- Contains_Duplicate.py -> covered in arrays-hashing (brute, sort, set).
- Implementation.py -> insert/delete shifting covered in big-o and arrays-hashing; `__str__` and dunders -> python-language#classes.
- Introduction.py -> operation costs and doubling covered in big-o; `is` on small ints and shadowing `len` -> python-language#names-objects.
- Longest_Word.py -> one-pass scan covered in lessons; regex version -> python-language#regex.
- Maximum_SubArray.py -> covered in kadane.
- Merging_sorted_arrays.py -> covered in sorting and two-pointers.
- Move_Zeroes.py -> write pointer covered in two-pointers; boolean-key sort trick left out: O(n log n) and slower than the write pointer.
- Reversing_String.py -> covered in two-pointers; `reversed` vs `reverse` -> python-language#collections.
- Rotate_Array.py -> plus:two-pointers (three reversals).

## 03. Graphs, hash tables
- Undirected_Graph_Implementation.py -> representations covered in graphs.
- First_Recurring_Character.py -> covered in arrays-hashing.
- Hash Tables/Implementation.py -> chaining covered in hashing-internals; weak hash and class details -> plus:hashing-internals.
- Introduction.py -> covered in hashing-internals.
- Legacy/hash_algo.py -> overwrite on set -> plus:hashing-internals.
- Pattern_Matching.py -> naive and Rabin-Karp covered in string-algos.

## 03. Linked lists, queues, stacks
- Doubly_Linked_Lists.py, Implementation.py -> plus:linked-lists (edge-case checklist, delete given node).
- Legacy/linked_list_template.py -> same checklist; recursive reverse covered in linked-lists/recursion.
- Reverse.py -> covered in linked-lists; main guard -> python-language#modules.
- Queues/Legacy/queue_demo.py, Linked_List_Implementation.py -> covered in queues.
- Queue_Using_Stacks.py -> amortised two-stack version covered in queues.
- Stacks/Array_Implementation.py -> deque and LifoQueue -> plus:stacks.
- Stacks/Legacy/stack_demo.py, Linked_List_Implementation.py -> covered in stacks.

## 03. Trees
- Binary_Search_Tree.py -> plus:trees (insert/delete traps).
- Heap.py -> plus:heaps (index bugs).
- Legacy/bst_demo.py -> recursive delete -> plus:trees.
- Priority_Queues_Using_Heap.py -> heapq operations covered in heaps.
- Trie.py -> covered in tries; alphabet pitfalls -> plus:tries.

## 04. Algorithms
- karatsuba_multiplication.py -> plus:math (Karatsuba).
- DP/Fibonacci.py, Memoization.py -> memoization and lru_cache covered in recursion/dp-1d; "cache only costly work", printing in timers -> plus:big-o.
- Recursion/Factorial.py, Fibonacci.py, Reverse_String.py -> covered in recursion.
- Searching/Alt_Binary_Search.py -> plus:binary-search (halving jumps).
- Sorting: Bubble, Insertion, Selection (and legacy) -> plus:sorting (three slow sorts).
- Sorting: Heap_Sort, Merge_Sort (and legacy) -> covered in sorting and heaps.
- Sorting: Quick_Sort (and legacy) -> plus:sorting (pivot choice).
- Traversals: BFS.py, DFS.py -> covered in trees/graphs; recursive BFS left out: no practical value.
- bisection_iter.py, bisection_recur.py -> covered in binary-search.

## 05-12. Python language
- file+classes.py -> python-language#classes, #files.
- error_handling.py, error_handling2.py, raise_error.py, raise_error2.py -> python-language#exceptions.
- dict_comprehension.py, list_set_comprehension.py -> #comprehensions.
- enumerate.py, filter().py, lambda_expressions.py, lambda_expressions2.py, map().py, pure_functions.py, reduce().py, zip().py -> #functional.
- HOC.py, decorators1.py, decorators2.py -> #functions.
- authentication.py, decorators.py, decorators0.py, performance_decorator.py -> #decorators.
- dubugging_pdb.py -> #debugging.
- fibonacci_list.py, fibonacci_range.py, generator.py, our_own_forloop.py, our_own_range.py -> #generators.
- email_password_regex.py, regular_exp.py -> #regex.
- guess_game.py, script.py, test.py, test2.py, test_guess_game.py -> #testing.

## 13. Mini-projects
- Job Scheduler/bst_demo.py, job_scheduler.py -> plus:design-ds (booking calendar); input validation and file handling -> python-language#exceptions, #files.
- email_project/demo.py, run.py -> binary search covered; test-data seeding -> python-language#testing (seeded randomness).
- hash_project/hash_algo.py, project_script.py -> plus:hashing-internals, python-language#files.
- hash_project/tempCodeRunnerFile.py, recursion_miniprojects/tempCodeRunnerFile.py -> left out: editor scraps.
- planeSimulator.py -> left out: iOS-only animation of airline boarding orders; no interview technique.
- recursion_miniprojects (countdown_timer, factorial, fibonacci, multi_tasker) -> covered in recursion.
- runtime_analyser/analyser.py, sorts.py -> plus:big-o (fresh copy per sort).

## 14. Questions (each file; the problem number is the file name)
- barclays online assessment -> plus:intervals (group by resource).
- 01, 217, 350, 49, 128, 36, 347, 290: covered in arrays-hashing and related lessons.
- 15, 167, 26, 27, 88, 9, 13, 14, 443, 944, 1147, 58: covered in two-pointers, math, or plain array scanning; left out as separate notes.
- 03, 424, 438: covered in sliding-window.
- 02, 21, 83, 234: covered in linked-lists.
- 20: covered in stacks.
- 1991, 724, 238: covered in prefix-sums / arrays-hashing.
- 35, 69, 162, 540, 1011: covered in binary-search.
- 28 (both files): covered in string-algos.
- 66, 67, 989: digit-carry covered in math.
- 53, 121: covered in kadane / greedy. 70, 96: covered in dp-1d and Catalan material. 494: covered in knapsack.
- 100, 101, 102, 103, 104, 108, 110, 112, 114, 226, 235, 257, 530, 559, 590, 598 (file "preorder"), 617, 637, 653, 783, 872, 897, 94, 98, 1022, 1302, 1305, 1379, 1382, 2265, 2331: tree DFS/BFS patterns covered in trees/tree-dp; rebalance and related tricks -> plus:trees.
- 133, 797, 997, 1971: covered in graphs.
- 207: covered in topo-sort.
- 435: covered in intervals/greedy; -> plus:intervals.
- 48 (both), 427: transpose/layers covered in matrix; quad tree -> plus:matrix.
- 502: two-heaps covered in heaps/greedy.
- 705: covered in design-ds; falsy-value pitfall -> plus:hashing-internals.
- 2306: covered in arrays-hashing (bucket by first letter, set intersection); left out as separate note.

## PDF text
- BigO-cheat-sheet.txt p1 -> covered in big-o.
- Flowchart page (in DSA/BigO text) -> structure and algorithm choice covered across lessons.
- Master_Plan.txt, Master_the_Interview.txt -> left out: headings only (job-search topics the app's career pages handle).
- Interview_cheatsheet.txt p1-3 -> plus:big-o (routine and streaming follow-up).
- DAA_Syllabus.txt -> master theorem: plus:big-o; Strassen: plus:math, plus:matrix; closest pair, convex hull: plus:math; branch and bound: plus:backtracking; optimal BST: plus:interval-dp; approximation, randomised, P/NP: plus:greedy; Huffman, matrix chain, LCS, Floyd-Warshall, MST, N-queens, subset sum, Rabin-Karp: covered. Course administration tables left out.
- DSA_Cheatsheet p1-12 (arrays, two pointers, linked lists) -> covered; delete-given-node -> plus:linked-lists.
- p13-24 (sliding window, binary search) -> covered.
- p25-39 (recursion, backtracking, memoization) -> covered in recursion, backtracking, dp-1d.
- p40-51 (BFS/DFS, islands, rotting oranges) -> covered in graphs.
- p52-62 (DP) -> knapsack, grid, edit distance covered; travel passes and house painting: plus:dp-1d; two trades: plus:dp-1d.
- p63-69 (trees) -> covered; min depth, iterative postorder, parent map, BST conversion: plus:trees.
- p70-80 (graphs) -> mother vertex: plus:advanced-graphs; colouring: plus:graphs; cycle detection, components: covered.
- p81-84 (topological sort) -> covered in topo-sort.
- p85-92 (greedy, heaps) -> largest number: plus:greedy; meeting rooms, top-k, coin counterexample: covered.
- p93-100 (tries, Kadane, Dijkstra, AVL, sorting, links) -> covered; link lists and "150-200 questions" study schedule left out (app has its own plan).
- Python_Cheatsheet.txt p1-38 -> python-language (all sections); p32-37 csv/json/pickle/datetime: #serialise; useful math/statistics imports: covered by stdlib list in #modules.
- Python_Cheatsheet_2.txt -> types and operators: covered in language and python-language; requests: covered in python-data; BeautifulSoup scraping left out: library-specific, not a lesson topic.

## Errors found in source
- Heap.py: 1-based array but child indexes 2i+1 and 2i+2; leaf test is wrong.
- karatsuba file does four recursive products (not Karatsuba) and shifts wrongly for odd lengths.
- BST insert loops forever on duplicates; in remove, one right-child branch attaches the left child.
- Hash table `_hash` ignores the first character; `keys`/`values` cost stated loosely.
- Merge sort takes the right item on ties (unstable); legacy merge_sort calls an undefined function.
- Quick sort "middle pivot" formula `(right-left)//2` is not the middle.
- Brute-force max subarray starts at 0: wrong for all-negative input. Cheat sheet's "return the min" for all-negative Kadane is also wrong (return the largest element).
- Longest_Word.py complexity claim (O(mn) due to join) is wrong; total is linear.
- DLL "O(n/2) search" claimed but not implemented; `insert` on an empty singly list crashes.
- Trie maps upper and lower case together and mis-indexes non-letters.
- Leetcode files: 27 solves problem 26 instead; 66 returns a map object; 705 `contains` is false for stored falsy values and `add` inflates size on repeats; 797 records paths with a duplicated source and no destination; `is not 0` comparisons; 114 is misnamed "inorder".
- email_project reseeds inside the generator, so every name is identical.
- Authentication decorator silently returns None when refused.
- DSA cheat sheet: Java/pseudocode slips (undefined variables in ticket and edit-distance code, rotated-search branches that can both run, "return tail+1", `end = mid` without progress in font-size search); topological DFS has no cycle check.
- Python cheat sheet: CSV reader returned from inside `with` is closed before use; `'bye bye'.index(e)` missing quotes; palindrome trick is convoluted; `\d` is not only `[0-9]` for str patterns.
- Python_Cheatsheet_2: files have no `append` method.

## Not sure
- python-language track is not yet listed in index.html (and sw.js needs rebuilding); left to the caller.
- check_plus loads index.html's scripts plus data/cs, so it accepted the new notes; app support for `OR.plus` and `src: 'textbook'` was not inspected.
