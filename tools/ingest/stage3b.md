# stage3b coverage ledger: Thareja, Data Structures Using C, PDF pages 293-557 (ch 9 to end)

Chapter 9 starts at PDF 293 (first chapter beginning after page 280). Exercises, figures and C listings: read, never copied.

## Ch 9 Trees (PDF 293-311)
- Terminology, height/depth, node counts, complete/extended binary trees -> plus:trees (height conventions)
- Linked and array representation of binary trees -> already covered in trees / heaps (array layout)
- General trees, forests, general-to-binary conversion -> plus:trees (left-child right-sibling)
- Traversals (pre/in/post/level) -> already covered in trees
- Rebuild from traversals -> plus:trees
- Expression trees -> plus:trees
- Tournament (winner/loser) trees -> plus:heaps
- Huffman tree, path lengths, fixed vs variable codes -> plus:greedy
- Tree applications list, exercises -> left out: generic list / exercises

## Ch 10 Efficient binary trees (PDF 312-357)
- BST search/insert/delete/height/count/min/max/mirror/destroy -> already covered in trees (mirror and counting are standard recursions there)
- Threaded trees -> cs:advanced-structures (threaded)
- AVL (balance factor, four rotations, deletion R0/R1/R-1) -> cs:advanced-structures (avl)
- Red-black properties, insert/delete cases, vs AVL -> cs:advanced-structures (red-black)
- Splay trees (zig, zig-zig, zig-zag, pros/cons) -> cs:advanced-structures (splay)

## Ch 11 Multi-way search trees (PDF 358-374)
- M-way trees, B-trees, high fan-out reasons -> cs:advanced-structures (b-tree)
- B+ trees and comparison -> cs:advanced-structures (b-plus); index use already in databases-deep
- 2-3 trees -> cs:advanced-structures (two-three)
- Trie vs BST vs hash table -> plus:tries

## Ch 12 Heaps (PDF 375-396)
- Binary heap insert/delete/array layout/priority queue -> already covered in heaps (incl. O(n) heapify)
- Binomial trees and heaps, union/insert/extract/decrease/delete -> cs:advanced-structures (binomial)
- Fibonacci heaps, mark bits, cascading cut, comparison table -> cs:advanced-structures (fibonacci)
- Heap applications (heapsort, priority queue, Prim/Dijkstra, selection) -> already covered in heaps

## Ch 13 Graphs (PDF 397-437)
- Definitions, degrees, paths, cycles, directed/strong/weak/unilateral, complete graph -> plus:graphs (connectivity); rest already covered in graphs
- Transitive closure, adjacency matrix powers, path matrix, Warshall -> plus:graphs (closure); modified Warshall = Floyd-Warshall, already in shortest-paths
- Articulation points, biconnected, bridges -> already covered in advanced-graphs
- Adjacency matrix/list -> already covered in graphs; adjacency multi-list -> cs:advanced-structures (edge-records)
- BFS, DFS, topological sort -> already covered in graphs / topo-sort
- Spanning trees, MST properties, Prim, Kruskal -> already covered in mst
- Dijkstra -> already covered in shortest-paths
- Applications, activity networks -> left out: generic list; dependency ordering covered in topo-sort

## Ch 14 Searching and sorting (PDF 438-477)
- Linear and binary search, log2 analysis -> already covered in binary-search / big-o
- Interpolation, jump, Fibonacci search -> plus:binary-search
- Multiple sort keys, stability -> already covered in sorting (keys, ties, stability)
- Bubble, insertion, selection -> plus:sorting (simple sorts)
- Merge, quick, radix, heap sort -> already covered in sorting / heaps
- Shell sort, tree sort -> plus:sorting
- External sorting -> plus:sorting

## Ch 15 Hashing and collision (PDF 478-502)
- Hash functions (division, multiplication, mid-square, folding), linear probing, chaining, load factor, deletion, rehashing -> already covered in hashing-internals (hash-function variants: left out, historical; "spread bits / prime size" covered)
- Quadratic probing, secondary clustering, double hashing -> plus:hashing-internals (probe coverage)
- Bucket hashing with overflow area -> plus:hashing-internals
- Pros/cons and applications (indexes, symbol tables, sparse arrays, file signatures, grids) -> already covered in hashing-internals / databases-deep; left out: anecdotes (CD ids, licence numbers)

## Ch 16 Files and their organization (PDF 503-518)
- Field/record/file, attributes, text vs binary, operations, sequential/relative/indexed-sequential -> cs:advanced-structures (file-organization); DOS attribute bytes left out: obsolete
- Primary/secondary, dense/sparse, cylinder-surface (ISAM), multilevel, inverted, B-tree and hashed indices -> cs:advanced-structures (indexing); inverted index and B+ tree also in databases-deep

## Appendices (PDF 519-535)
- A Memory allocation in C -> cs:advanced-structures (allocation); stack/heap basics already in os
- B Garbage collection -> cs:advanced-structures (garbage-collection); basics in programming-languages
- C Backtracking -> already covered in backtracking
- D (titled Josephus, actually Johnson's two-machine scheduling) -> plus:greedy
- E File handling in C -> left out: C stdio programs; concept in (file-organization)
- F Address calculation sort -> already covered in sorting (bucket sort)

## Appendix G and index (PDF 536-557)
- Answer keys and book index -> left out: not study material

## Errors found in source (not repeated in the app)
- p297: a million-node balanced tree given height 21; it is 20 by the book's own node-count convention.
- p302: pre-order presented as "the" depth-first traversal; all three orders are depth-first.
- p309: garbled claim about red-black trees in the kernel.
- Ch 10 C listings: AVL insert uses undeclared/undefined names; BST delete and mirror code use uninitialised or wrong assignments.
- p359-365: comparison count for an order-10 index on a million keys is far too high; "B+ internal nodes are in memory" overstated.
- p368: 2-3 search rule muddled on equality. p372: tries do not generally use less space.
- p378: build-heap given as O(n log n); bottom-up is O(n).
- p393: Fibonacci heap find-min and create given O(n) (both O(1)); delete-min bound is amortized.
- p378-379, p390-391: duplicated text.
- p410-413: BFS claimed to give shortest paths in weighted graphs; DFS claims about weighted paths and completeness on infinite graphs wrong; DFS likened to in-order.
- p419: MST listed as a shortest path algorithm. Dijkstra text omits the non-negative weight requirement.
- Warshall section: step index off by one; matrix powers count walks, not paths.
- p437: (beg+end)/2 can overflow in C. p439: linear search on sorted array described loosely.
- p442-445: interpolation search fallback and guards wrong (division by zero, out of range); jump search pseudocode/C broken.
- p454: insertion sort sample output wrong; reads a[-1] before checking the index.
- p456: unsupported percentage speed claims. p463: randomized quicksort is only expected O(n log n). p464: radix sort is not bucket sort.
- p468: heap sort called stable. p474: shell sort and bucket sort bounds in the table wrong; p477 comparison reversed.
- p490-492: double hashing with h2 = k mod m' can give step 0; table size 10 is not prime.
- p493-495: linear probing program uses index (val % 10) - 1, which can be -1, and deletes by emptying the slot.
- p496-497: chaining code off-by-one in initialisation and mixes x/val.
- p508-509: relative-file formula uses (i-1) while numbering from 0.
- App. A: scanf missing & for ROWS/COLS; realloc assigned straight back to the same pointer.
- App. D is titled Josephus Problem but describes Johnson's two-machine scheduling.
- App. E: typedef without a name. App. F: list insert dereferences ptr->next before testing it.

## Not sure
- Page numbers above are PDF page numbers from the extracted text and may be off by a page or two.
- Figures and some tables did not survive text extraction, so figure-only content could not be checked.
- cs:advanced-structures needs a script tag in index.html (and a service worker rebuild) before it shows; not done here.
