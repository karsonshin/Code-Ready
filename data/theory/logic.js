(function () {
var md = function (s) { return s.raw[0].replace(/~/g, '`'); };
OR.theory = OR.theory || [];
OR.theory.push({
  id: 'logic', order: 5, tag: 'Logic and discrete math', title: 'Boolean logic', minutes: 35,
  blurb: 'Operators and truth tables, Boolean algebra, De Morgan, normal forms, Karnaugh maps, logic gates, adders, predicates and SQL’s three values.',
  sections: [
    { id: 'operators', title: 'Operators and truth tables', body: md`Boolean logic works with two values, true (1) and false (0).

| A | B | NOT A | A AND B | A OR B | A XOR B | A → B |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 1 | 0 | 0 | 0 | 1 |
| 0 | 1 | 1 | 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 0 | 1 | 1 | 0 |
| 1 | 1 | 0 | 1 | 1 | 0 | 1 |

OR is **inclusive**: true if either or both. XOR is true when the inputs differ. The **implication** A → B is false only when A is true and B is false. "If it rains, the ground is wet" is not broken by a dry day without rain.

The **converse** is B → A and is not equivalent. The **contrapositive** is NOT B → NOT A and is equivalent. The **biconditional** A ↔ B means both directions, true when the values match.

Precedence, highest first: NOT, AND, XOR, OR, implication, biconditional. Add parentheses anyway.

A **tautology** is true in every row, a **contradiction** in none. Two expressions are equivalent when their columns match. Try the builder: use ~!~, ~&~, ~|~, ~^~, ~->~, ~<->~ or the words NOT, AND, OR, XOR, with single-letter variables.`, sim: 'truth' },
    { id: 'algebra', title: 'Laws of Boolean algebra', body: md`These identities let you simplify conditions without building a table. Here + is OR, a dot or juxtaposition is AND, and ' is NOT.

| Law | OR form | AND form |
| --- | --- | --- |
| Identity | A + 0 = A | A·1 = A |
| Domination | A + 1 = 1 | A·0 = 0 |
| Idempotent | A + A = A | A·A = A |
| Complement | A + A' = 1 | A·A' = 0 |
| Commutative | A + B = B + A | AB = BA |
| Distributive | A + BC = (A+B)(A+C) | A(B+C) = AB + AC |
| Absorption | A + AB = A | A(A+B) = A |

Double negation: (A')' = A. Note that OR distributes over AND too, which ordinary arithmetic does not do.

A worked simplification:

~~~text
AB + AB'
= A(B + B')     distributive
= A·1           complement
= A             identity
~~~

In code, this turns

~~~python
if (admin and active) or (admin and not active):
~~~

into ~if admin:~.

**Duality:** swap AND with OR and 0 with 1 in any valid law and you get another valid law, which is why the table has two columns.

**Common mistake:** simplifying expressions whose parts have side effects or can raise. ~x is not None and x.ok~ relies on short-circuit order, so reordering the operands breaks it even though the logic is commutative.` },
    { id: 'demorgan', title: 'De Morgan and negating conditions', body: md`**De Morgan's laws** say how to push NOT inward: negate each part and swap AND with OR.

~~~text
NOT (A AND B) = (NOT A) OR  (NOT B)
NOT (A OR B)  = (NOT A) AND (NOT B)
~~~

This is the most used piece of logic in daily programming: inverting a condition for an early return or a loop.

~~~python
# continue only for valid input
if not (age >= 18 and country in allowed):
    return
# same thing
if age < 18 or country not in allowed:
    return
~~~

Loops follow the same rule. To loop **until** ~found or i == n~ is to loop **while** ~not found and i != n~. Writing ~while not found or i != n~ is a classic bug that runs past the end.

Negating comparisons: ~not (x < y)~ is ~x >= y~. Be careful with floating-point NaN, where every ordered comparison is false, so this equivalence fails.

De Morgan extends to quantifiers: "not every test passed" is "some test failed", and "no user is banned" is "every user is not banned". In Python:

~~~python
not all(p(x) for x in xs) == any(not p(x) for x in xs)
~~~

Also note ~all([])~ is ~True~ and ~any([])~ is ~False~. An empty list vacuously satisfies "every".` },
    { id: 'normal-forms', title: 'Normal forms and functional completeness', body: md`Any truth table can be written in standard shapes.

**Disjunctive normal form (DNF)** is an OR of ANDs. Read the rows where the output is 1 and write one term per row. For XOR:

~~~text
A'B + AB'
~~~

**Conjunctive normal form (CNF)** is an AND of ORs. Read the rows where the output is 0 and negate them: (A + B)(A' + B').

A term that mentions every variable is a **minterm** (in DNF) or **maxterm** (in CNF).

CNF matters because **SAT solvers** take it as input. SAT asks whether some assignment makes a formula true. It is NP-complete, yet modern solvers handle very large real instances and are used for hardware verification and dependency resolution. 3-SAT (three literals per clause) is NP-complete; 2-SAT is solvable in linear time using strongly connected components.

A set of operators is **functionally complete** if it can express every Boolean function. {AND, OR, NOT} is, and so is **NAND** alone:

~~~text
NOT A    = A NAND A
A AND B  = (A NAND B) NAND (A NAND B)
A OR B   = (A NAND A) NAND (B NAND B)
~~~

NOR alone also works. This is why a chip can be built from one repeated gate type. AND and OR alone are **not** complete: they cannot express NOT.` },
    { id: 'karnaugh', title: 'Karnaugh maps', body: md`A **Karnaugh map** is a truth table arranged so that neighboring cells differ in exactly one variable. Adjacent 1s can then be merged, eliminating that variable. It works well for up to four or five variables.

For F(A, B, C) with ones at minterms 1, 3, 5, 6 and 7:

| A \ BC | 00 | 01 | 11 | 10 |
| --- | --- | --- | --- | --- |
| 0 | 0 | 1 | 1 | 0 |
| 1 | 0 | 1 | 1 | 1 |

The columns use **Gray code** order (00, 01, 11, 10), not counting order. That is what makes neighbors differ in one bit.

Rules for grouping:

1. Groups are rectangles of 1, 2, 4 or 8 ones.
2. Make each group as large as possible.
3. Use as few groups as cover every 1. Overlap is fine.
4. Edges wrap around.

Here the four ones in columns 01 and 11 form a group where only C is constant, giving **C**. The remaining 1 at row 1, column 10 pairs with column 11, where A and B are constant, giving **AB**. So F = C + AB.

**Don't-care** cells (inputs that cannot occur) may be treated as 1 or 0, whichever gives bigger groups.

For many variables, designers use algorithms such as Quine-McCluskey or heuristic tools rather than maps.` },
    { id: 'gates', title: 'Logic gates and adders', body: md`A **logic gate** is a circuit computing a Boolean function: AND, OR, NOT, NAND, NOR, XOR. **Combinational** circuits have outputs that depend only on current inputs. **Sequential** circuits also remember, using feedback: flip-flops and registers.

A **half adder** adds two bits:

~~~text
sum   = A XOR B
carry = A AND B
~~~

A **full adder** also takes a carry in:

~~~text
sum       = A XOR B XOR Cin
carry_out = (A AND B) OR (Cin AND (A XOR B))
~~~

Chaining n full adders gives a **ripple-carry adder**. It is simple but slow, because each bit waits for the carry from the one before. **Carry-lookahead** adders compute carries in parallel using more gates, a standard speed-for-area trade.

The same formulas in Python add two integers without ~+~:

~~~python
def add(a, b, mask=0xFFFFFFFF):
    while b:
        a, b = (a ^ b) & mask, ((a & b) << 1) & mask
    return a
~~~

XOR adds without carrying; AND shifted left is the carry. The result is the sum modulo 2³².

A **multiplexer** picks one of several inputs using select bits: ~out = (S' AND D0) OR (S AND D1)~. It is the hardware form of an if statement.` },
    { id: 'predicate', title: 'Predicates and quantifiers', body: md`**Propositional** logic deals with whole statements. **Predicate** logic adds variables and properties: P(x) means "x is even".

Two **quantifiers**: ∀x P(x), "for all x", and ∃x P(x), "there exists an x".

Order matters. ∀user ∃password ("each user has a password") is very different from ∃password ∀user ("one password works for everyone").

Negation flips the quantifier and negates the inside:

~~~text
NOT ∀x P(x)  =  ∃x NOT P(x)
NOT ∃x P(x)  =  ∀x NOT P(x)
~~~

So one counterexample disproves a "for all" claim, while proving it needs an argument covering every case. That is why tests can show the presence of bugs but not their absence.

This logic appears all over engineering:

- A **precondition** must hold before a call; a **postcondition** holds after it.
- A **loop invariant** holds before and after each iteration. For binary search: "if the target exists, it lies in [lo, hi]". Choosing the invariant first is the reliable way to get the boundaries right.
- SQL "students who passed **every** course" is written as "students for whom there does **not exist** a course they failed", using the negation rule above.

See [Binary search](#/topic/binary-search) for invariants at work.` },
    { id: 'code', title: 'Logic in real code and SQL', body: md`**Short-circuit evaluation:** ~a and b~ does not evaluate ~b~ if ~a~ is false; ~a or b~ skips ~b~ if ~a~ is true. Python returns one of the operands, not necessarily a bool: ~0 or "x"~ gives ~"x"~. So ~port = given or 8080~ replaces a legitimate 0.

**Bitwise versus logical:** ~&~, ~|~, ~^~ work bit by bit and do not short-circuit; ~and~, ~or~ work on truthiness. In Python ~1 and 2~ is 2, while ~1 & 2~ is 0. Bit operators also pack many flags into one integer: ~flags & WRITE~ tests one, ~flags | WRITE~ sets it, ~flags & ~~~WRITE~~~ clears it. See [Bit manipulation](#/topic/bits).

**XOR tricks:** x ^ x = 0 and x ^ 0 = x, so XOR-ing a list where every value appears twice except one leaves that one.

**SQL uses three-valued logic:** TRUE, FALSE and UNKNOWN. Any comparison with NULL is UNKNOWN, and ~WHERE~ keeps only TRUE rows.

~~~sql
SELECT * FROM t WHERE x = NULL;    -- returns nothing, ever
SELECT * FROM t WHERE x IS NULL;   -- correct
~~~

Also ~x <> 5~ does not return rows where x is NULL, and ~NOT IN (subquery)~ returns no rows at all if the subquery yields a NULL. Prefer ~NOT EXISTS~.

**Readability:** name compound conditions (~can_refund = paid and age_days <= 30~) and prefer guard clauses to deeply nested ifs.` }
  ],
  quiz: [
    { kind: 'concept', q: 'When is A → B false?', choices: ['A true and B false', 'A false and B true', 'Both false', 'Both true'], answer: 0, explain: 'Only a true premise with a false conclusion breaks an implication.' },
    { kind: 'concept', q: 'NOT (A OR B) equals:', choices: ['(NOT A) AND (NOT B)', '(NOT A) OR (NOT B)', 'A AND B', 'NOT A OR B'], answer: 0, explain: 'De Morgan.' },
    { kind: 'concept', q: 'Which is equivalent to A → B?', choices: ['NOT B → NOT A', 'B → A', 'NOT A → NOT B', 'A AND B'], answer: 0, explain: 'The contrapositive is always equivalent.' },
    { kind: 'concept', q: 'A + AB simplifies to:', choices: ['A', 'B', 'AB', '1'], answer: 0, explain: 'Absorption.' },
    { kind: 'concept', q: 'Which single gate is functionally complete?', choices: ['NAND', 'AND', 'OR', 'XOR'], answer: 0, explain: 'NAND (and NOR) can build NOT, AND and OR.' },
    { kind: 'concept', q: 'The sum bit of a half adder is:', choices: ['A XOR B', 'A AND B', 'A OR B', 'A NAND B'], answer: 0, explain: 'AND gives the carry.' },
    { kind: 'bug', q: 'Why does WHERE x = NULL return no rows?', choices: ['The comparison is UNKNOWN, not TRUE', 'NULL is zero', 'It is a syntax error', 'NULL rows are deleted'], answer: 0, explain: 'Use IS NULL.' },
    { kind: 'bug', q: 'Python: timeout = user_value or 30. What goes wrong?', choices: ['A valid 0 is replaced by 30', '30 is never used', 'It raises TypeError', 'Nothing can go wrong'], answer: 0, explain: '0 is falsy.' },
    { kind: 'pattern', q: 'The negation of "every request succeeded" is:', choices: ['At least one request did not succeed', 'No request succeeded', 'Every request failed', 'Some request succeeded'], answer: 0, explain: 'Negating ∀ gives ∃ not.' }
  ],
  cards: [
    { id: 'imp', front: 'A → B as OR', back: 'NOT A OR B' },
    { id: 'contra', front: 'Contrapositive of A → B', back: 'NOT B → NOT A (equivalent)' },
    { id: 'dm', front: 'De Morgan', back: 'Negate each part and swap AND with OR.' },
    { id: 'abs', front: 'Absorption law', back: 'A + AB = A, and A(A + B) = A' },
    { id: 'dnf', front: 'DNF vs CNF', back: 'OR of ANDs vs AND of ORs.' },
    { id: 'nand', front: 'NOT A using NAND', back: 'A NAND A' },
    { id: 'gray', front: 'Why Gray code in K-maps?', back: 'Neighbors differ in exactly one variable.' },
    { id: 'full', front: 'Full adder sum', back: 'A XOR B XOR Cin' },
    { id: 'quant', front: 'Negate ∀x P(x)', back: '∃x NOT P(x)' },
    { id: 'inv', front: 'Loop invariant', back: 'A condition true before and after every iteration.' },
    { id: 'xor', front: 'x ^ x', back: '0' },
    { id: 'null', front: 'SQL truth values', back: 'TRUE, FALSE, UNKNOWN. WHERE keeps only TRUE.' }
  ]
});
})();
