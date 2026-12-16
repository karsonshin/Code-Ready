/* Offer Ready: programming-language, compiler, runtime, and execution foundations. */
OR.cs = OR.cs || [];
OR.cs.push({
  id: "programming-languages",
  order: 9,
  tag: "CS fundamentals",
  title: "Programming languages, compilers and runtimes",
  blurb: "Follow code from source text to running behavior: tokenization, parsing, types, interpreters, compilation, memory, functions, closures, runtime errors, optimization, and choosing a language for its trade-offs.",
  minutes: 85,
  sections: [
    {
      id: "source-to-execution",
      title: "From source code to execution",
      caption: "A common conceptual pipeline. Language implementations may combine, reorder, or omit stages.",
      diagram: {
        title: "From source text to program behavior",
        nodes: [
          { id: "source", label: "Source text", kind: "client", detail: { why: "People write code as text according to a language's syntax." } },
          { id: "tokens", label: "Tokens", kind: "service", detail: { why: "Lexing groups characters into identifiers, keywords, literals, and operators." } },
          { id: "ast", label: "Syntax tree", kind: "service", detail: { why: "Parsing organizes tokens into a tree that represents the program's structure." } },
          { id: "checks", label: "Semantic checks", kind: "service", detail: { why: "The implementation checks meaning-related rules such as names and types where applicable." } },
          { id: "code", label: "Lower or compile", kind: "service", detail: { why: "The program may be transformed into bytecode, intermediate code, or machine code." } },
          { id: "runtime", label: "Runtime behavior", kind: "external", detail: { why: "A runtime or processor executes the resulting representation; runtime failures can still occur." } }
        ],
        edges: [
          { from: "source", to: "tokens" },
          { from: "tokens", to: "ast" },
          { from: "ast", to: "checks" },
          { from: "checks", to: "code" },
          { from: "code", to: "runtime" }
        ]
      },
      body: `
Source code is text for people and tools; a processor executes machine instructions. A **language implementation** bridges the two. A simplified pipeline is: source text → tokens → syntax tree → semantic checks → intermediate or machine code → runtime execution. Real languages vary: some compile ahead of time, some interpret bytecode, and many combine approaches.

Think of translating a recipe: first identify words and punctuation, then determine which phrases describe steps, check that ingredients and actions make sense, and finally carry out the instructions. A syntax error is like a malformed sentence; a type error is closer to an instruction using the wrong kind of ingredient; a runtime error happens while the program is actually executing.

The terms compiler and interpreter describe common implementation strategies, not perfect opposites. A compiler translates a program to another representation before execution. An interpreter executes instructions from a representation directly. JavaScript engines, Python implementations, and Java runtimes can use several stages and just-in-time compilation.

Why it matters: performance, startup time, portability, error messages, debugging, and deployment depend partly on this pipeline. It also explains why code that looks similar can behave differently across languages: syntax, types, evaluation order, memory rules, and runtime libraries are part of the language contract.
`
    },
    {
      id: "lexing",
      title: "Lexing: turning characters into tokens",
      body: `
A **lexer** (or tokenizer in compiler terminology) scans source characters and groups them into tokens such as identifiers, numbers, keywords, operators, and punctuation. For example, the text \`total = price + 2\` contains names, an assignment operator, an addition operator, and a number. The lexer usually discards or records whitespace and comments according to the language's rules.

Tokenization is not the same as understanding program structure. The lexer can recognize \`if\` as a keyword and \`total\` as an identifier, but it does not yet know which block the condition controls. That belongs to parsing. This separation makes compiler stages easier to reason about and gives useful diagnostics: an invalid character can be reported before the parser tries to understand the rest.

Lexers often use finite-state machines or regular-expression-like rules. Strings require special handling for escapes and delimiters; indentation-sensitive languages also treat line layout as meaningful structure. A token may carry a source location so later errors can point back to the exact line and column.

Understanding lexing helps when reading syntax errors, building a small language, highlighting code in an editor, or parsing a configuration format. It also connects to security: different components must agree on how text is tokenized and decoded, or validation can inspect a different representation from the one the program later executes.
`
    },
    {
      id: "parsing",
      title: "Parsing and abstract syntax trees",
      body: `
A **parser** takes tokens and checks whether they follow the language grammar. It builds a tree that represents the program's structure. In \`a + b * c\`, the tree groups multiplication beneath addition because of precedence; without structure, the source is just a sequence of symbols.

An **abstract syntax tree (AST)** keeps the meaningful structure while dropping details such as most punctuation. A function node may contain a name, parameters, and a body; a call node may contain a callee and arguments. Compilers, formatters, linters, refactoring tools, and code analyzers use ASTs to understand code without guessing from raw text.

Grammars define legal forms. Recursive-descent parsers mirror grammar rules with functions; parser generators can create parsers from a formal grammar. Ambiguity must be resolved through precedence, associativity, or grammar design. Error recovery matters in editors because one typo should not prevent all later diagnostics.

The connection to CS is structural recursion: visitors walk a tree and apply a task to each kind of node. A formatter might print nodes with consistent indentation; a type checker might infer the type of each expression; a compiler might lower high-level nodes into simpler instructions. Parsing turns syntax into data that other program analyses can inspect reliably.
`
    },
    {
      id: "semantics",
      title: "Semantics: what a program means",
      body: `
Syntax says which programs are shaped correctly; **semantics** describes what those programs do. Two expressions can be syntactically valid but produce different results because of evaluation order, mutation, integer division, exceptions, or language-specific rules. A language specification defines these behaviors so programmers and implementations have a shared contract.

An expression such as \`x + y\` may call overloaded behavior, perform numeric addition, concatenate strings, or fail on incompatible values. The meaning depends on the types and runtime rules. **Operational semantics** describes execution as a sequence of state changes; denotational approaches describe a mathematical meaning for expressions. You do not need formal notation to benefit from the key idea: be precise about observable behavior.

Side effects change the outside world: writing a file, changing shared state, or sending a network request. Pure functions return results without changing observable state, which makes them easier to test and combine. Most practical systems mix pure calculations with controlled effects at boundaries.

When a bug appears, ask whether the source is syntactically invalid, semantically unintended, or valid but running into an environmental failure. This vocabulary narrows debugging. It also supports compatibility work: changing a function's observable behavior may break callers even when the new implementation is cleaner.
`
    },
    {
      id: "types",
      title: "Types: making value expectations explicit",
      body: `
A **type** describes a set of values and the operations valid for them. An integer, string, file handle, and network response have different behaviors. A type checker can catch some mismatches before execution, such as passing a string where a function requires a number. Types can also document an interface and help an editor offer useful completions.

In a **static** type system, many type checks happen before the program runs. In a **dynamic** type system, values carry runtime type information and some errors appear during execution. Neither category guarantees correctness: a statically typed program can implement the wrong rule, and a dynamically typed program can be thoroughly tested. Gradual typing combines static annotations with dynamic behavior in different ways.

Types can be simple or expressive. Product types group fields; sum types represent one of several alternatives; generics parameterize reusable structures; algebraic data types make states explicit. An \`Option\` or \`Result\` type can make "might be missing" or "might fail" visible to callers instead of hiding it in a special value.

Good types help prevent invalid states, but overly complex types can obscure intent. Choose a level of precision that clarifies the contract. Type systems connect programming languages to logic: a type can be viewed as a proposition about values, and a value inhabiting that type is evidence that the proposition holds, though practical languages make compromises.
`
    },
    {
      id: "type-checking",
      title: "Type inference and interfaces",
      body: `
Programmers do not always need to write every type explicitly. **Type inference** derives types from expressions and context. If a function returns the result of adding two integers, an implementation may infer an integer return type. Inference reduces repetition, while annotations can communicate important boundaries and catch mistakes earlier.

A function signature is a contract: it describes accepted inputs and the output or failure modes. If a function takes a user identifier and returns either a user or "not found," that result should be represented clearly. Hiding failure in a null value or an unrelated exception forces every caller to rediscover the contract.

Interfaces and traits describe capabilities without requiring callers to know a concrete implementation. Code can depend on a \`Storage\` interface and receive a local test implementation, an SQL-backed implementation, or an object-store adapter. This is useful substitution, not abstraction for abstraction's sake.

Type inference has limits. Highly generic expressions can produce confusing error messages, and type annotations can drift from runtime data received from JSON, databases, or external services. Validate untrusted data at system boundaries, then use typed representations inside. This distinction is especially important in web applications and distributed systems, where network payloads are not made trustworthy by a compile-time type.
`
    },
    {
      id: "memory",
      title: "Memory, stack, heap and garbage collection",
      body: `
Programs store values in memory while running. The **call stack** usually tracks active function calls and local execution state; the **heap** holds dynamically allocated objects whose lifetimes can outlast one call. These are useful mental models, not identical layouts across every language or runtime. Stack overflows can occur with deep recursion; heap pressure can create slowdowns or allocation failures.

In manual-memory languages, the programmer or ownership system controls when memory is released. In garbage-collected languages, the runtime identifies objects no longer reachable from program roots and reclaims them. Garbage collection reduces some memory errors but does not prevent leaks: an object accidentally kept reachable can remain in memory indefinitely.

Some languages use ownership and borrowing rules to make lifetimes explicit and prevent certain classes of invalid access. Reference counting tracks the number of owners but may need cycle handling. Each strategy has trade-offs in predictability, ergonomics, performance, and implementation complexity.

Memory behavior matters for large datasets, mobile devices, servers, and latency-sensitive systems. A program can be computationally efficient yet allocate so much that garbage collection or memory bandwidth becomes the bottleneck. Use profiling to find real pressure before optimizing. Understanding references, values, object lifetimes, and copying also makes APIs and concurrency behavior easier to reason about.
`
    },
    {
      id: "functions-closures",
      title: "Functions, scope, closures and lambdas",
      body: `
A function packages behavior behind inputs and a result. **Scope** determines where a name can be used; **lifetime** determines how long its value exists. Lexical scope resolves names based on where code is written. A **closure** is a function together with references to variables from its surrounding scope, allowing behavior to carry the context it needs.

For example, a function that creates a counter can return an inner function that remembers the count between calls. This is useful for callbacks, event handlers, and encapsulating small pieces of state. It can also retain objects longer than expected, so closures that capture large values may affect memory use.

An anonymous function expression is often called a lambda. In Python, \`lambda x: x * 2\` is a compact function expression restricted to one expression; it is not a special AI feature. Lambda calculus is a mathematical model of computation, and cloud services named Lambda are a separate product category. Similar names do not make those concepts interchangeable.

Functions as values support composition and higher-order operations such as mapping or sorting by a key. This connects to functional programming. Named functions remain clearer for multi-step logic, reused behavior, or code that needs a descriptive stack trace. Choose concise syntax only when it improves readability for the next person who will maintain the code.
`
    },
    {
      id: "evaluation-strategies",
      title: "Evaluation strategies and programming paradigms",
      body: `
An **evaluation strategy** says when expressions are calculated. Eager evaluation computes an argument before calling a function; lazy evaluation delays work until its value is needed. Laziness can avoid unnecessary computation and represent some infinite sequences, but it can make memory and execution timing less obvious. Most languages use a primary strategy with specific exceptions.

Programming paradigms are ways to organize computation. **Imperative** code describes steps and state changes. **Object-oriented** code groups state and behavior behind objects. **Functional** code emphasizes functions, immutability, and composition. **Declarative** code describes a desired result, such as a SQL query, and leaves execution details to an engine.

These are not mutually exclusive religions. A web service may use objects for domain boundaries, pure functions for calculations, imperative code for network calls, and declarative SQL for storage. The useful question is which style makes the invariants and data flow easiest to understand.

Immutability can reduce accidental shared-state changes; mutation can be efficient and natural when its ownership is clear. Declarative descriptions allow an optimizer to choose execution plans, while imperative loops give direct control. Knowing several paradigms helps you read code across ecosystems and select the simplest approach for a specific problem.
`
    },
    {
      id: "runtime-errors",
      title: "Exceptions, errors and runtime behavior",
      body: `
A program can fail while it runs because input is invalid, a resource is missing, a network request times out, or an assumption no longer holds. Languages represent failures differently: exceptions unwind a call stack; result values make success and failure explicit; error codes or sentinel values are also used. The right choice depends on language conventions and whether the caller can reasonably recover.

Catch an error at a boundary where you can add context, retry safely, translate it to a user-facing response, or clean up resources. Catching too broadly and silently returning an empty result turns failure into incorrect success. Preserve the original cause in logs without leaking secrets or personal data.

Resource-management constructs such as \`try/finally\`, \`defer\`, RAII, or context managers ensure files, locks, and connections are released. These mechanisms matter when an error interrupts the normal path. A resource leak can appear long after the line that created the resource.

Concurrency changes runtime behavior further: two operations may interleave, race on shared state, or deadlock. A language runtime may use threads, an event loop, green threads, or a combination. Understand the concurrency model before assuming that asynchronous syntax means parallel execution. This connects programming-language rules to the concurrency and operating-system lessons.
`
    },
    {
      id: "optimization",
      title: "Intermediate representations and optimization",
      body: `
Compilers often transform a program through one or more **intermediate representations (IRs)**. An IR is simpler or more regular than the source language while preserving its meaning. This lets a compiler share optimization and code-generation work across multiple source languages or hardware targets.

Optimizations include constant folding, removing unreachable code, simplifying repeated calculations, and inlining small functions. A just-in-time compiler can use observed runtime behavior to optimize frequently executed paths, then deoptimize if its assumptions change. These are implementation details that should preserve the language's specified behavior.

Optimization can make debugging harder because source lines and machine instructions no longer correspond one to one. Debug information maps generated code back to source. Undefined behavior in some languages gives implementations extra freedom, but it also means a programmer cannot rely on behavior the language does not promise.

Measure before optimizing. Profile representative workloads, identify the dominant cost, and make one change at a time. A faster microbenchmark may worsen real application latency by increasing memory use or startup time. Understanding IR and optimization helps explain why the same source can run differently across runtimes and why compiler diagnostics sometimes mention transformations or constraints.
`
    },
    {
      id: "language-choice",
      title: "Choosing a language and runtime",
      body: `
No language is best for every task. Compare ecosystem maturity, deployment target, safety guarantees, performance needs, team familiarity, hiring, interoperability, and long-term maintenance. A scripting language may enable fast iteration; a systems language may offer tighter control over memory and latency; a managed runtime may reduce operational burden.

Benchmarks need context. A language's runtime, libraries, compiler flags, data structures, and workload can dominate a synthetic comparison. Measure the actual operation and include startup, memory, network, and developer time when they matter. The fastest implementation is not automatically the best if the team cannot safely maintain it.

Portability also has layers: source compatibility, runtime availability, binary compatibility, and operating-system behavior. A project may compile on one platform but fail at runtime because it assumes a file path, locale, system library, or timing behavior. Automated tests across supported environments reveal these assumptions.

The strongest learning path is to understand concepts that transfer—types, scope, memory, evaluation, errors, concurrency—then learn the conventions of a chosen language. When reading unfamiliar code, identify its entry point, module boundaries, type model, error strategy, and runtime first. That small map makes a new ecosystem much easier to explore.
`
    }
  ],
  quiz: [
    { q: "What does a lexer primarily produce?", choices: ["Tokens such as identifiers, keywords, and operators.", "A deployment image.", "A database index.", "A complete proof of program correctness."], answer: 0, explain: "Lexing groups source characters into tokens; parsing then constructs program structure." },
    { q: "What is an AST?", choices: ["A tree representing the meaningful structure of source code.", "A list of installed packages.", "A CPU register.", "A network protocol."], answer: 0, explain: "An abstract syntax tree captures syntax structure for compilers, editors, and analysis tools." },
    { q: "Which statement about a compiler and interpreter is most accurate?", choices: ["They are strategies that implementations may combine in multiple stages.", "Every language uses exactly one and never the other.", "An interpreter always runs faster.", "A compiler only checks spelling."], answer: 0, explain: "Modern runtimes often parse, compile to intermediate forms, interpret, and JIT-compile." },
    { q: "What does a type describe?", choices: ["A set of values and operations that are valid for them.", "The exact behavior of every program.", "A deployment environment.", "A commit history."], answer: 0, explain: "Types express value expectations but do not guarantee that the program implements the intended business rule." },
    { q: "What is a closure?", choices: ["A function together with access to variables from its surrounding scope.", "A database transaction.", "A compiler error message.", "A memory leak by definition."], answer: 0, explain: "Closures retain their lexical context and are common in callbacks and function composition." },
    { q: "Which memory statement is generally correct?", choices: ["Garbage collection reclaims unreachable objects but cannot reclaim objects still accidentally reachable.", "Garbage collection prevents every memory issue.", "All languages use the same stack and heap layout.", "The call stack stores every file permanently."], answer: 0, explain: "A logical leak can persist when references keep an unused object reachable." },
    { q: "What is a useful reason to use an explicit Result or Option type?", choices: ["It makes possible failure or absence visible in the function contract.", "It guarantees the network is available.", "It removes the need to validate external data.", "It speeds every program up."], answer: 0, explain: "Explicit result types help callers handle expected failure or missing values." },
    { q: "What does an intermediate representation help a compiler do?", choices: ["Transform code in a common form before optimization or code generation.", "Store user passwords.", "Guarantee the source has no bugs.", "Replace the language specification."], answer: 0, explain: "IRs separate source-language parsing from optimization and target-specific code generation." },
    { q: "What is a good rule for performance optimization?", choices: ["Profile representative work, then optimize the measured bottleneck.", "Rewrite in a new language before measuring.", "Assume fewer lines run faster.", "Ignore memory and startup time."], answer: 0, explain: "Measurement prevents optimizing a non-bottleneck or harming another important metric." },
    { q: "What does lexical scope determine?", choices: ["How names resolve based on where code is written.", "How quickly a network packet arrives.", "Which Git branch is current.", "How a database is sharded."], answer: 0, explain: "Lexical scope follows the structure of the source program and enclosing declarations." },
    { q: "Which approach is appropriate when receiving JSON from a network?", choices: ["Validate it at the boundary before treating it as a trusted typed value.", "Assume a static type annotation validates remote data automatically.", "Skip schema checks if the payload looks familiar.", "Execute arbitrary fields as source code."], answer: 0, explain: "Compile-time types do not prove that untrusted network input has the expected shape." },
    { q: "Why might a language implementation use a JIT compiler?", choices: ["To optimize frequently executed code using runtime observations.", "To make every program portable without a runtime.", "To remove all runtime errors.", "To turn comments into machine instructions."], answer: 0, explain: "Just-in-time compilation can use runtime behavior to optimize hot paths while preserving language semantics." }
  ],
  cards: [
    { id: "pipeline", front: "What is a simplified source-to-execution pipeline?", back: "Source text → tokens → syntax tree → semantic checks → intermediate or machine code → runtime." },
    { id: "lexer", front: "What does a lexer do?", back: "Groups source characters into tokens such as names, keywords, operators, and punctuation." },
    { id: "ast", front: "What does an AST represent?", back: "The meaningful hierarchical structure of a program, without most surface punctuation." },
    { id: "semantics", front: "Syntax vs. semantics?", back: "Syntax is whether code is structurally valid; semantics is what valid code means and does." },
    { id: "static-dynamic", front: "Static vs. dynamic typing?", back: "Static systems check many types before execution; dynamic systems check values at runtime. Neither alone proves correctness." },
    { id: "result-type", front: "Why use a Result type?", back: "It makes success and expected failure explicit in a function's interface." },
    { id: "closure", front: "What is a closure?", back: "A function paired with access to variables captured from its surrounding lexical scope." },
    { id: "stack-heap", front: "Stack vs. heap as a mental model?", back: "The call stack tracks active calls and local execution state; the heap stores dynamically allocated objects with broader lifetimes." },
    { id: "gc", front: "What does garbage collection reclaim?", back: "Objects no longer reachable from program roots; accidentally retained reachable objects can still leak memory." },
    { id: "paradigm", front: "Name four programming paradigms.", back: "Imperative, object-oriented, functional, and declarative; practical systems often combine them." },
    { id: "jit", front: "What is just-in-time compilation?", back: "Compiling selected code during execution, often using runtime observations to optimize hot paths." },
    { id: "ir", front: "Why do compilers use an IR?", back: "A common intermediate form allows analyses, optimizations, and target code generation to be separated." },
    { id: "runtime-error", front: "Why avoid silently catching every exception?", back: "It can hide a real failure as a success-shaped result and remove evidence needed to diagnose it." },
    { id: "type-boundary", front: "Do static types validate incoming JSON?", back: "Not automatically. Validate untrusted external data at the boundary before using typed internal values." },
    { id: "measure", front: "How should you approach optimization?", back: "Profile representative workloads, identify the real bottleneck, make one change, and measure again." }
  ]
});
