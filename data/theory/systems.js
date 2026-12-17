(function () {
var md = function (s) { return s.raw[0].replace(/~/g, '`'); };
OR.theory = OR.theory || [];
OR.theory.push({
  id: 'systems', order: 7, tag: 'Systems', title: 'How code runs: compilers, machines and data', minutes: 35,
  blurb: 'Compiler stages, interpreters and JIT, CPU and memory hierarchy, number representation, text encoding and information theory.',
  sections: [
    { id: 'pipeline', title: 'The compiler pipeline', body: md`A **compiler** translates a program from one language to another, usually to something lower level. It works in stages, each with a clear input and output, which is a textbook pipes-and-filters design.

1. **Lexing:** characters to tokens.
2. **Parsing:** tokens to a syntax tree.
3. **Semantic analysis:** names resolved, types checked.
4. **Intermediate representation (IR):** a simpler form that is easy to analyze.
5. **Optimization:** rewrites that keep behavior but run better.
6. **Code generation:** machine code or bytecode.

The first stages are the **front end** (depends on the source language) and the last are the **back end** (depends on the target). Sharing an IR means M languages and N targets need about M + N pieces instead of M × N. LLVM is built this way.

After compiling, a **linker** combines object files and libraries, resolving references between them. **Static** linking copies library code into the program; **dynamic** linking loads it at run time, so programs are smaller and libraries can be patched separately, at the risk of version conflicts.

Errors tell you the stage: a syntax error comes from the parser, a type error from semantic analysis, an "undefined reference" from the linker, and a segmentation fault from the running program.` },
    { id: 'parsing', title: 'Lexing and parsing', body: md`The **lexer** groups characters into **tokens** and usually drops whitespace and comments (Python keeps indentation as tokens). Token patterns are regular expressions, so a lexer is a finite automaton.

~~~text
total = price * 2
NAME(total)  =  NAME(price)  *  NUMBER(2)
~~~

The **parser** checks the tokens against a context-free grammar and builds an **abstract syntax tree (AST)**, which keeps structure and drops punctuation. A stack is needed here because expressions nest.

The simplest technique is **recursive descent**: one function per grammar rule. Precedence comes from which function calls which.

~~~python
def expr(t):              # handles + and -
    v = term(t)
    while t and t[0] in "+-":
        op, v2 = t.pop(0), None
        v2 = term(t)
        v = v + v2 if op == "+" else v - v2
    return v

def term(t):              # handles *
    v = int(t.pop(0))
    while t and t[0] == "*":
        t.pop(0)
        v *= int(t.pop(0))
    return v

print(expr("2 + 3 * 4".split()))   # 14
~~~

Python exposes its own parser: ~ast.parse("a + 1")~. Linters, formatters and refactoring tools all work on syntax trees rather than raw text.

Theory behind this is in [Automata and grammars](#/theory/computation).` },
    { id: 'interpreters', title: 'Interpreters, bytecode and JIT', body: md`An **interpreter** executes a program without first producing a native executable. In practice the line is blurry.

**CPython**, the standard Python, compiles source to **bytecode** and then runs that on a virtual machine. You can look:

~~~python
import dis
dis.dis(lambda a, b: a + b)
~~~

The exact instructions vary between Python versions.

A **JIT (just-in-time) compiler** watches the running program and compiles the hot parts to machine code, using what it has observed, such as that a variable is always an integer. If the assumption later fails it **deoptimizes** back. The Java Virtual Machine and JavaScript engines work this way.

| Approach | Start-up | Peak speed | Portability |
| --- | --- | --- | --- |
| Ahead-of-time compiled | fast | high | build per target |
| Interpreted | fast | lower | wherever the interpreter runs |
| JIT | slower to warm up | high | wherever the runtime runs |

"Compiled" and "interpreted" describe **implementations**, not languages.

This explains practical advice. Python loops are slow because each step goes through the interpreter; ~sum(xs)~ or NumPy is faster because the loop runs in compiled code. In benchmarks of JIT languages, run a warm-up first or you measure the compiler.` },
    { id: 'cpu', title: 'The CPU', body: md`A processor repeats **fetch, decode, execute**. It reads an instruction from memory at the address in the **program counter**, works out what it means, and performs it using **registers** (tiny, very fast storage) and the **arithmetic logic unit**.

The **instruction set architecture** (such as x86-64 or ARM64) is the contract between software and hardware. A binary built for one does not run on the other without emulation.

Modern cores speed this up:

- **Pipelining:** stages of different instructions overlap, like an assembly line.
- **Branch prediction:** the CPU guesses which way an ~if~ will go and continues. A wrong guess throws work away.
- **Out-of-order and superscalar execution:** several independent instructions run at once.
- **SIMD:** one instruction processes many values.

So two programs with the same big-O can differ greatly in speed. Predictable branches and independent operations run faster.

**Speculative execution** also created a security problem class (Spectre): work done on a wrong guess can leave traces in the cache.

The stack of function calls is real hardware behavior: each call pushes a **stack frame** with a return address and locals. Recursion too deep overflows it. Objects with flexible lifetimes live on the **heap**, managed manually or by a garbage collector. See [Operating systems](#/cs/os).` },
    { id: 'memory', title: 'The memory hierarchy', body: md`Fast memory is small and expensive, so computers use layers. Rough orders of magnitude, which vary by hardware:

| Level | Typical access time |
| --- | --- |
| Register | under 1 ns |
| L1 cache | about 1 ns |
| L2 / L3 cache | a few to tens of ns |
| Main memory | about 100 ns |
| SSD | tens to hundreds of microseconds |
| Network round trip in a data center | hundreds of microseconds or more |
| Spinning disk seek | several ms |

Caching works because programs show **locality**: **temporal** (what was just used is used again) and **spatial** (neighbors are used next). Data moves in **cache lines**, commonly 64 bytes.

That is why iterating a contiguous array beats following linked-list pointers, though both are O(n), and why traversing a matrix row by row beats column by column in row-major languages such as C:

~~~c
for (i = 0; i < n; i++)
  for (j = 0; j < n; j++)
    sum += m[i][j];      /* swapping the loops is much slower for large n */
~~~

**Virtual memory** gives each process its own address space, translated page by page, with a **TLB** caching translations. If active pages exceed physical memory the system **thrashes**, spending its time swapping.

The same hierarchy logic drives database buffer pools, CDNs and [caching in system design](#/system-design).` },
    { id: 'numbers', title: 'How numbers are stored', body: md`Binary is base 2; **hexadecimal** is base 16, with one hex digit per four bits, so a byte is two hex digits.

Signed integers use **two's complement**: the top bit has negative weight. In 8 bits the range is −128 to 127, and negating is "flip the bits and add one". Addition works the same for signed and unsigned values.

Fixed-width integers **overflow**. In Java, ~Integer.MAX_VALUE + 1~ wraps to the minimum. In C, signed overflow is undefined behavior. Python integers grow as needed. The binary search midpoint ~(lo + hi) / 2~ can overflow in fixed-width languages; ~lo + (hi - lo) / 2~ cannot.

**Floating point** (IEEE 754) stores a sign, an exponent and a fraction, like scientific notation in base 2. A double has 53 bits of precision. Most decimal fractions cannot be represented exactly:

~~~python
0.1 + 0.2 == 0.3           # False
import math
math.isclose(0.1 + 0.2, 0.3)   # True
~~~

Integers above 2⁵³ cannot all be represented in a double, which bites when a 64-bit id passes through JavaScript numbers: send it as a string. There are also infinities and **NaN**, which is not equal to anything, itself included.

For money use integers of the smallest unit or a decimal type.

**Endianness** is byte order within a multi-byte value; it matters when reading binary files or network data.` },
    { id: 'text', title: 'Text and encodings', body: md`Computers store numbers, so text needs a mapping. **ASCII** covers 128 characters. **Unicode** assigns a number, a **code point**, to characters of every writing system. An **encoding** turns code points into bytes.

**UTF-8** uses one to four bytes, is identical to ASCII for ASCII text, and is the sensible default. **UTF-16** (used inside Java and JavaScript strings) uses two or four.

~~~python
s = "héllo"
len(s)                    # 5 code points
len(s.encode("utf-8"))    # 6 bytes
~~~

"Length" has three meanings: bytes, code points, and **grapheme clusters** (what a reader sees as one character). An emoji with a skin tone is several code points and one grapheme. Reversing a string by code points can tear such a cluster apart.

The same visible letter can have different code point sequences: é as one code point, or e plus a combining accent. **Normalize** (for example to NFC) before comparing or indexing:

~~~python
import unicodedata
unicodedata.normalize("NFC", s)
~~~

Text comes with an encoding whether or not anyone wrote it down. Garbled characters ("Ã©" for é) usually mean UTF-8 bytes were read as a single-byte encoding. State the encoding when opening files: ~open(path, encoding="utf-8")~.` },
    { id: 'information', title: 'Information theory and compression', body: md`**Information** measures surprise. An event with probability p carries −log₂ p bits. A fair coin flip is 1 bit; a certain event is 0.

**Entropy** is the average over outcomes, H = −Σ p·log₂ p. It is the lower limit on the average bits per symbol needed to encode a source losslessly, assuming independent symbols with those probabilities.

**Huffman coding** builds a prefix-free code giving common symbols shorter codewords, by repeatedly merging the two least frequent. It is optimal among codes that use a whole number of bits per symbol. See [Heaps](#/topic/heaps).

**Lossless** compression (ZIP, PNG) restores the data exactly. **Lossy** compression (JPEG, MP3) discards detail people are unlikely to notice. By the pigeonhole principle, no lossless compressor shrinks every input. Encrypted or already compressed data barely compresses, so **compress before encrypting**, while noting that compression can leak information when secrets and attacker input are compressed together.

**Error detection and correction** add redundancy. A parity bit detects a single flipped bit. A **checksum** or CRC catches accidental damage. Hamming codes and Reed-Solomon can repair errors; QR codes use Reed-Solomon.

A CRC is not a security measure: anyone can recompute it. Use a cryptographic hash or a MAC against deliberate tampering. See [Cryptography](#/cs/cryptography).` }
  ],
  quiz: [
    { kind: 'concept', q: 'Which stage produces the syntax tree?', choices: ['Parser', 'Lexer', 'Linker', 'Code generator'], answer: 0, explain: 'The lexer only makes tokens.' },
    { kind: 'concept', q: 'What does CPython run?', choices: ['Bytecode on a virtual machine', 'The source text line by line with no translation', 'Only machine code built ahead of time', 'Java bytecode'], answer: 0, explain: 'Source is compiled to bytecode first.' },
    { kind: 'pattern', q: 'Why is iterating an array usually faster than a linked list?', choices: ['Better cache locality', 'Lower big-O', 'Fewer elements', 'No memory is used'], answer: 0, explain: 'Contiguous data arrives in the same cache lines.' },
    { kind: 'concept', q: 'Range of a signed 8-bit two’s complement integer?', choices: ['-128 to 127', '-127 to 128', '0 to 255', '-256 to 255'], answer: 0, explain: 'One more negative value than positive.' },
    { kind: 'bug', q: '0.1 + 0.2 == 0.3 is False because:', choices: ['Binary floats cannot represent these decimals exactly', 'Python adds wrongly', 'Strings are compared', 'Integers overflow'], answer: 0, explain: 'Compare with a tolerance.' },
    { kind: 'concept', q: 'How many bytes can one code point take in UTF-8?', choices: ['1 to 4', 'Always 1', 'Always 2', '2 or 4'], answer: 0, explain: '2 or 4 describes UTF-16.' },
    { kind: 'concept', q: 'Entropy of a fair coin flip?', choices: ['1 bit', '0 bits', '2 bits', '0.5 bits'], answer: 0, explain: 'Two equally likely outcomes.' },
    { kind: 'concept', q: '"Undefined reference" errors come from the:', choices: ['Linker', 'Lexer', 'Parser', 'Garbage collector'], answer: 0, explain: 'A symbol was used but never found in any object or library.' }
  ],
  cards: [
    { id: 'stages', front: 'Compiler stages', back: 'Lex, parse, analyze, IR, optimize, generate.' },
    { id: 'ast', front: 'AST', back: 'A tree of program structure without the punctuation.' },
    { id: 'jit', front: 'JIT', back: 'Compiles hot code at run time using observed behavior.' },
    { id: 'link', front: 'Static vs dynamic linking', back: 'Copied into the binary vs loaded at run time.' },
    { id: 'cycle', front: 'CPU cycle', back: 'Fetch, decode, execute.' },
    { id: 'branch', front: 'Branch prediction', back: 'Guessing a branch to keep the pipeline full.' },
    { id: 'local', front: 'Two kinds of locality', back: 'Temporal and spatial.' },
    { id: 'twos', front: 'Negate in two’s complement', back: 'Flip the bits, add one.' },
    { id: 'f53', front: 'Double precision', back: '53 significant bits.' },
    { id: 'utf8', front: 'UTF-8', back: '1 to 4 bytes per code point; ASCII-compatible.' },
    { id: 'entropy', front: 'Entropy', back: 'H = −Σ p log₂ p: average bits of information per symbol.' },
    { id: 'huff', front: 'Huffman coding', back: 'Prefix-free codes; common symbols get shorter codes.' }
  ]
});
})();
