(function () {
var md = function (s) { return s.raw[0].replace(/~/g, '`'); };
OR.theory = OR.theory || [];
OR.theory.push({
  id: 'computation', order: 4, tag: 'Theory of computation', title: 'Automata, grammars and Turing machines', minutes: 50,
  blurb: 'DFA, NFA and finite state machines, regular expressions, pushdown automata, grammars, Turing machines, the halting problem and P vs NP.',
  sections: [
    { id: 'languages', title: 'Alphabets, strings and languages', body: md`Theory of computation asks what can be computed at all, and with how much memory and time. It frames every problem as a question about strings.

An **alphabet** is a finite set of symbols, such as {0, 1}. A **string** is a finite sequence of symbols; the empty string is written ε. A **language** is any set of strings, finite or infinite. A **decision problem** ("is this number prime?") becomes a language: the set of inputs whose answer is yes.

A machine **accepts** a string if it says yes to it. The language of a machine is everything it accepts. The question "how powerful must a machine be to recognize this language?" gives a ladder, the **Chomsky hierarchy**:

| Language class | Machine | Grammar | Example |
| --- | --- | --- | --- |
| Regular | finite automaton | regular | strings ending in 01 |
| Context-free | pushdown automaton | context-free | balanced brackets |
| Context-sensitive | linear bounded automaton | context-sensitive | aⁿbⁿcⁿ |
| Recursively enumerable | Turing machine | unrestricted | programs that halt |

Each class strictly contains the one above it.

Why care as an engineer: this ladder says which tool can possibly work. No regular expression in the theoretical sense can check arbitrarily nested brackets, so HTML needs a real parser, not a cleverer pattern.` },
    { id: 'dfa', title: 'Finite state machines (DFA)', body: md`A **finite state machine**, or **deterministic finite automaton (DFA)**, has a fixed set of states, a start state, some accepting states, and a transition function: for each state and input symbol, exactly one next state. It reads the input once, left to right. It accepts if it finishes in an accepting state.

Its only memory is which state it is in. That is the whole power and the whole limit.

Use the runner below. A double circle marks an accepting state and the short arrow marks the start.

The divisible-by-3 machine shows the trick to designing DFAs: **decide what you need to remember**. Here it is only the remainder so far. Reading bit b turns a value v into 2v + b, so the new remainder is (2r + b) mod 3. Three remainders means three states, however long the input is.

~~~python
def divisible_by_3(bits):
    r = 0
    for b in bits:
        r = (2 * r + int(b)) % 3
    return r == 0
~~~

That loop **is** the machine, with ~r~ as the state.

**Where you meet DFAs:** tokenizers, network protocols, UI flows, vending machines, game character behavior.`, sim: 'dfa' },
    { id: 'nfa', title: 'NFAs and the subset construction', body: md`A **nondeterministic finite automaton (NFA)** may have several possible next states for one symbol, or none, and may move on ε without reading anything. It accepts if **some** path leads to an accepting state. Think of it as trying all choices at once.

NFAs are often much easier to design. "The third symbol from the end is 1" takes four states as an NFA: loop on anything, guess that this 1 is third from the end, then read exactly two more symbols.

NFAs are **not** more powerful than DFAs. The **subset construction** turns any NFA into a DFA whose states are sets of NFA states: the set of places the NFA could be right now. The price is size: an NFA with n states can need up to 2ⁿ DFA states, and the third-from-end family really does grow that way.

Running an NFA directly by tracking the set avoids building the DFA:

~~~python
def run(nfa, start, accept, s):
    now = {start}
    for c in s:
        now = {t for q in now for t in nfa.get((q, c), ())}
    return bool(now & accept)
~~~

This costs about O(states × length) per match in the sparse case, with no exponential blow-up. (This version has no ε-moves; with them you also take the ε-closure after each step.)`,
      figure: { label: 'NFA: the third symbol from the end is 1', w: 500, h: 130, start: 'a', nodes: [{ id: 'a', x: 70, y: 75 }, { id: 'b', x: 200, y: 75 }, { id: 'c', x: 320, y: 75 }, { id: 'd', x: 440, y: 75, accept: true }],
        edges: [['a', 'a', '0,1'], ['a', 'b', '1'], ['b', 'c', '0,1'], ['c', 'd', '0,1']] } },
    { id: 'regex', title: 'Regular expressions and regular languages', body: md`A **regular expression** in the formal sense uses only three operations on symbols: concatenation (ab), alternation (a|b) and repetition (a*, the **Kleene star**). Everything like ~+~, ~?~ and ~[a-z]~ is shorthand for these.

**Kleene's theorem:** regular expressions, DFAs and NFAs describe exactly the same languages. Tools compile a pattern to an NFA (Thompson's construction) and either simulate it or convert to a DFA.

Real regex engines differ. Many, including Python's ~re~, use **backtracking** and add features such as backreferences (~(a+)b\1~) that go beyond regular languages. The cost: some patterns take exponential time on certain inputs.

~~~python
import re
re.match(r"(a+)+$", "a" * 30 + "!")   # extremely slow: catastrophic backtracking
~~~

Do not run that on a server. When it happens through user input it is a denial-of-service bug called **ReDoS**. Avoid nested quantifiers, limit input length, or use an engine based on automata such as RE2.

Regular languages are **closed** under union, intersection, complement, concatenation and star. So if two rules are each regular, their combination is too.

**Interview trap:** "parse HTML with a regex". Nesting of unlimited depth is not regular.` },
    { id: 'pumping', title: 'Limits of finite memory', body: md`A DFA with k states cannot count without bound. Feed it more than k symbols and, by the **pigeonhole principle**, some state repeats. The stretch of input between the two visits forms a loop that can be repeated any number of times without changing the outcome.

That is the **pumping lemma**: every long enough string in a regular language can be split as xyz, with y non-empty and |xy| ≤ p, so that xy^i z is also in the language for every i ≥ 0.

Use it to prove a language is **not** regular. Take 0ⁿ1ⁿ. Suppose it were regular with pumping length p. Choose 0ᵖ1ᵖ. The part y lies inside the first p symbols, so it is all zeros. Repeating it gives more zeros than ones, which is not in the language. Contradiction.

Note the direction: the lemma can disprove regularity, not prove it. Some non-regular languages also satisfy it.

The **Myhill-Nerode theorem** is the exact test: a language is regular precisely when its prefixes fall into finitely many classes that no continuation can tell apart. The number of classes is the number of states in the smallest DFA.

Engineering version: if a check needs to remember an unbounded amount (how deeply nested, how many so far), a fixed set of states will not do. You need a counter or a stack.` },
    { id: 'pda', title: 'Pushdown automata and grammars', body: md`A **pushdown automaton (PDA)** is a finite automaton plus a **stack**. The stack gives unbounded memory, but only the top is visible. That is exactly enough for nesting.

~~~python
def balanced(s):
    stack, match = [], {")": "(", "]": "[", "}": "{"}
    for c in s:
        if c in "([{":
            stack.append(c)
        elif c in match:
            if not stack or stack.pop() != match[c]:
                return False
    return not stack
~~~

A **context-free grammar** describes the same class of languages with rewrite rules:

~~~text
S -> ( S ) S | ε
~~~

Nondeterministic PDAs are strictly more powerful than deterministic ones, unlike finite automata, where the two are equal.

Programming language syntax is mostly described by context-free grammars. A grammar is **ambiguous** if some string has two parse trees. ~E -> E + E | E * E | num~ is ambiguous for ~1+2*3~; the fix is separate rules for each precedence level:

~~~text
Expr   -> Expr + Term   | Term
Term   -> Term * Factor | Factor
Factor -> num | ( Expr )
~~~

Some things are beyond context-free: aⁿbⁿcⁿ, or "every variable is declared before use". Compilers check the latter in a separate semantic pass. See [How code runs](#/theory/systems).` },
    { id: 'turing', title: 'Turing machines', body: md`A **Turing machine** is a finite control with an unlimited **tape** it can read and write, and a head that moves one cell left or right. Each rule says: in this state reading this symbol, write that symbol, move, and go to that state. It can halt and accept, halt and reject, or run forever.

Step through the two programs below. The second accepts 0ⁿ1ⁿ, which no finite automaton can: it crosses off one 0, finds a matching 1, crosses it off, and repeats.

The **Church-Turing thesis** says that anything computable by an effective mechanical procedure is computable by a Turing machine. It is a thesis, not a theorem, because "effective procedure" is informal, but every reasonable model proposed has turned out to be no more powerful.

Extra tapes or nondeterminism do not add computing power, only speed or convenience.

A language is **Turing complete** if it can simulate a Turing machine given unlimited memory. Python, C and SQL with recursive common table expressions are. Real computers have finite memory, so strictly they are enormous finite automata; the Turing model is the useful idealization.

A **universal Turing machine** reads a description of another machine and runs it. That is the idea of a stored program, and of an interpreter.`, sim: 'turing' },
    { id: 'halting', title: 'The halting problem and undecidability', body: md`A problem is **decidable** if some algorithm always halts with the right yes or no answer. The **halting problem** ("given a program and input, does it ever stop?") is not decidable.

The proof is a self-reference trap. Suppose ~halts(f, x)~ always answers correctly. Build:

~~~python
def paradox(f):
    if halts(f, f):     # if f would halt on itself...
        while True:     # ...loop forever
            pass
    return              # otherwise halt
~~~

Now ask about ~paradox(paradox)~. If ~halts~ says it halts, it loops. If ~halts~ says it loops, it halts. Both answers are wrong, so ~halts~ cannot exist.

The halting problem is **recognizable**: run the program, and if it stops you can say yes. You just cannot always say no. Its complement is not even recognizable.

**Rice's theorem** extends this: every non-trivial question about what a program **computes** is undecidable. "Does it ever return 0?" or "are these two programs equivalent?" cannot be answered for all programs.

This is why static analyzers and type checkers are **conservative**: they reject some correct programs, miss some bugs, or give up. Practical tools work because real code is usually far from the worst case. A time limit on a code judge is the engineering response to the same fact.` },
    { id: 'complexity', title: 'P, NP and NP-completeness', body: md`Decidable problems still differ in cost. **P** is the class of decision problems solvable in polynomial time. **NP** is the class whose yes answers can be **verified** in polynomial time given a certificate. NP does not mean "non-polynomial".

Every problem in P is in NP. Whether **P = NP** is open; most researchers believe they differ.

A problem is **NP-hard** if every NP problem reduces to it in polynomial time, and **NP-complete** if it is also in NP. Satisfiability (SAT) was the first shown NP-complete (Cook-Levin theorem). Others: subset sum, graph coloring with three colors, Hamiltonian cycle, the decision form of traveling salesman and of knapsack.

A **reduction** from A to B shows B is at least as hard as A. To prove your problem hard, reduce a known hard one **to** yours, not the other way around.

Knapsack's O(nW) dynamic program is **pseudo-polynomial**: polynomial in the value of W, exponential in the number of bits that write it down.

When you meet an NP-hard problem at work: check whether inputs are small (bitmask DP handles about 20 items), look for special structure (a tree, small weights), accept an approximation or heuristic, or use a SAT or integer programming solver. Saying this in an interview shows judgment. See [Bitmask DP](#/topic/bitmask-dp).` }
  ],
  quiz: [
    { kind: 'concept', q: 'What is the only memory a DFA has?', choices: ['Its current state', 'A stack', 'A tape', 'The whole input'], answer: 0, explain: 'A finite set of states is all it can remember.' },
    { kind: 'concept', q: 'Compared with DFAs, NFAs are:', choices: ['Equally powerful, often smaller', 'Strictly more powerful', 'Strictly less powerful', 'Able to recognize balanced brackets'], answer: 0, explain: 'Subset construction converts any NFA to a DFA.' },
    { kind: 'complexity', q: 'Worst-case number of DFA states from an n-state NFA?', choices: ['2^n', 'n', 'n^2', 'n!'], answer: 0, explain: 'One DFA state per subset of NFA states.' },
    { kind: 'pattern', q: 'Which language is not regular?', choices: ['0^n 1^n for n ≥ 0', 'Strings containing 101', 'Binary numbers divisible by 5', 'Strings of even length'], answer: 0, explain: 'It requires unbounded counting.' },
    { kind: 'pattern', q: 'What do you add to a finite automaton to recognize nested brackets?', choices: ['A stack', 'More accepting states', 'ε-transitions', 'A second start state'], answer: 0, explain: 'That makes a pushdown automaton.' },
    { kind: 'concept', q: 'A problem is in NP if:', choices: ['A yes answer can be verified in polynomial time', 'It cannot be solved in polynomial time', 'It is undecidable', 'It needs exponential memory'], answer: 0, explain: 'NP stands for nondeterministic polynomial time.' },
    { kind: 'concept', q: 'The halting problem is:', choices: ['Undecidable but recognizable', 'Decidable but slow', 'NP-complete', 'In P'], answer: 0, explain: 'You can confirm halting by running, but cannot always confirm non-halting.' },
    { kind: 'concept', q: 'To show your problem X is NP-hard, you should:', choices: ['Reduce a known NP-hard problem to X', 'Reduce X to a known NP-hard problem', 'Show a brute force for X', 'Show X is in NP'], answer: 0, explain: 'Solving X would then solve the hard problem.' },
    { kind: 'bug', q: 'The pattern (a+)+$ is dangerous on a backtracking engine because:', choices: ['Failing inputs can take exponential time', 'It matches everything', 'It is a syntax error', 'It uses too much disk'], answer: 0, explain: 'Catastrophic backtracking, also known as ReDoS.' }
  ],
  cards: [
    { id: 'alpha', front: 'Language (formal)', back: 'A set of strings over an alphabet.' },
    { id: 'chom', front: 'Chomsky hierarchy, weakest to strongest', back: 'Regular, context-free, context-sensitive, recursively enumerable.' },
    { id: 'dfa', front: 'DFA components', back: 'States, alphabet, transition function, start state, accepting states.' },
    { id: 'nfa', front: 'When does an NFA accept?', back: 'If at least one path ends in an accepting state.' },
    { id: 'kleene', front: 'Kleene’s theorem', back: 'Regex, DFA and NFA describe the same languages.' },
    { id: 'pump', front: 'What is the pumping lemma for?', back: 'Proving a language is not regular.' },
    { id: 'pda', front: 'PDA', back: 'Finite automaton plus a stack; recognizes context-free languages.' },
    { id: 'amb', front: 'Ambiguous grammar', back: 'Some string has two different parse trees.' },
    { id: 'tm', front: 'Turing machine rule', back: '(state, read) → (write, move, next state)' },
    { id: 'ct', front: 'Church-Turing thesis', back: 'Every effective procedure can be carried out by a Turing machine.' },
    { id: 'rice', front: 'Rice’s theorem', back: 'Non-trivial questions about what a program computes are undecidable.' },
    { id: 'npc', front: 'NP-complete', back: 'In NP and NP-hard.' },
    { id: 'pseudo', front: 'Pseudo-polynomial', back: 'Polynomial in a number’s value, exponential in its bit length.' }
  ]
});
})();
