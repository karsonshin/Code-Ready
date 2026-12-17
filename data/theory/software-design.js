(function () {
var md = function (s) { return s.raw[0].replace(/~/g, '`'); };
OR.theory = OR.theory || [];
OR.theory.push({
  id: 'software-design', order: 3, tag: 'Software design', title: 'Software design in practice', minutes: 30,
  blurb: 'Requirements, architecture styles, API and data modeling, errors, testability and writing a design doc.',
  sections: [
    { id: 'requirements', title: 'Start from requirements', body: md`Design begins before any diagram. **Functional requirements** say what the system does ("a user can upload a photo"). **Non-functional requirements** say how well: latency, availability, security, cost, how much data.

Ask for numbers. "Fast" is not testable; "95% of searches answer within 300 ms at 200 requests per second" is. Numbers also stop over-building: a tool used by twelve people in one office does not need the design of a public service.

Write down what is **out of scope**. It is the cheapest way to prevent a week of work nobody wanted.

A simple order for any design task:

1. Who uses it and for what (actors and goals).
2. The data: what must be stored and what rules it obeys.
3. The operations: the API or functions.
4. The structure: modules or services.
5. What can fail, and what happens then.

Data comes early because it outlives code. You can rewrite a function in an afternoon; migrating a badly shaped table with live data can take months.

**Interview trap:** designing before clarifying. Spending the first few minutes on scope and scale is expected, and it changes which answer is correct.` },
    { id: 'styles', title: 'Architecture styles', body: md`| Style | Shape | Fits when | Cost |
| --- | --- | --- | --- |
| Layered | UI, business logic, data access | most applications | changes can cross every layer |
| Modular monolith | one deployable, strict internal modules | a small or medium team | needs discipline to keep boundaries |
| Microservices | separately deployed services | many teams needing independent releases | network failures, operations, data consistency |
| Event-driven | components react to published events | fan-out, slow background work | harder to trace, duplicates to handle |
| Pipes and filters | stages transforming a stream | data processing, compilers | awkward for interactive requests |
| Hexagonal (ports and adapters) | core logic with interfaces at the edges | logic worth testing without infrastructure | extra indirection |

A sensible default is a **monolith with clear modules**. It gives transactions, simple deployment and easy debugging. Split a service out when something concrete forces it: a team that must release independently, a part with very different scaling needs, or a failure that must be isolated.

A **distributed monolith** is the worst case: services that must be deployed together and call each other in chains. You pay every cost of distribution and get none of the independence.

**Common mistake:** choosing microservices to show sophistication. Say what problem the split solves, or do not split.` },
    { id: 'api', title: 'API design', body: md`An API is a promise that other code builds on, so it is much harder to change than what sits behind it.

For HTTP APIs, name **resources** with nouns and use methods for actions: ~GET /orders/17~, ~POST /orders~. Use status codes honestly: 400 for a bad request, 401 for missing or invalid credentials, 403 for not allowed, 404 for not found, 409 for a conflict, 5xx for your own failures.

**Idempotency** means doing an operation twice has the same effect as once. ~GET~, ~PUT~ and ~DELETE~ are defined to be idempotent; ~POST~ is not. Networks time out and clients retry, so give payment-like operations an **idempotency key**:

~~~text
POST /payments
Idempotency-Key: 7f3c...
~~~

The server stores the key with the result and returns the same result on a repeat.

Other essentials:

- **Paginate** every list. A cursor ("after this id") stays correct while rows are inserted; a page number can skip or repeat items.
- **Version** or evolve compatibly: adding an optional field is safe, removing or renaming one is not.
- **Validate at the boundary** and return errors that say what to fix, without leaking internals.

**Interview trap:** forgetting retries. Ask "what happens if the client sends this twice?"` },
    { id: 'data', title: 'Data modeling', body: md`Model the **entities** (things with identity), their **attributes** and the **relationships** between them: one-to-one, one-to-many, many-to-many. A many-to-many relationship needs a joining table, which often turns out to be a real thing with its own data (an enrolment with a grade).

**Normalization** stores each fact once, so updates cannot disagree. **Denormalization** copies data to make reads cheaper, and then you own keeping the copies in step. Start normalized and denormalize a measured hot path.

Let the database enforce what it can:

~~~sql
CREATE TABLE enrolment (
  student_id INTEGER NOT NULL REFERENCES student(id),
  course_id  INTEGER NOT NULL REFERENCES course(id),
  grade      INTEGER CHECK (grade BETWEEN 0 AND 100),
  PRIMARY KEY (student_id, course_id)
);
~~~

A constraint holds for every writer, including scripts and the service someone adds next year. A check written only in application code holds for that code. Note that SQLite enforces foreign keys only when ~PRAGMA foreign_keys = ON~.

Some choices are hard to undo: store money as an integer number of the smallest unit or a decimal type, never a binary float; store timestamps in UTC; keep a stable surrogate id rather than using an email address as the key.

See [Databases](#/cs/databases) for indexes and transactions.` },
    { id: 'errors', title: 'Errors and failure', body: md`Good designs say what happens when things go wrong. Separate two kinds of error:

- **Expected** conditions (invalid input, not found, insufficient funds): part of the contract, handled and reported clearly.
- **Bugs and infrastructure failures** (broken invariant, database down): do not pretend to recover; log with context and fail.

Catch exceptions where you can do something about them. An empty ~except~ turns a loud bug into silent data loss.

~~~python
try:
    charge(order)
except PaymentDeclined as e:
    return show(e.reason)        # expected: tell the user
# anything else propagates to one top-level handler that logs it
~~~

For calls across a network:

- Always set a **timeout**. Without one, one slow dependency can tie up every worker.
- **Retry** only idempotent operations, with exponential backoff and random jitter so clients do not retry in step.
- A **circuit breaker** stops calling a failing dependency for a while.
- **Degrade gracefully:** if recommendations are down, show the page without them.

Keep multi-step changes atomic with a transaction. When the steps span systems, plan how to undo or finish a half-done operation.

**Common mistake:** retrying at every layer. Three layers with three attempts each can turn one request into twenty-seven.` },
    { id: 'testability', title: 'Designing for testability', body: md`Code that is hard to test is usually hard to change for the same reason: hidden dependencies. Make inputs explicit.

~~~python
# hard: depends on the real clock
def is_expired(token):
    return token.expires < datetime.now(timezone.utc)

# easy: the clock is an input
def is_expired(token, now):
    return token.expires < now
~~~

A useful shape is **functional core, imperative shell**: pure functions make the decisions, and a thin outer layer does the reading and writing. The core needs no mocks at all.

The **test pyramid** is a rule of thumb: many fast unit tests, fewer integration tests against real components, and a handful of end-to-end tests. Many mocks that verify which methods were called tie tests to implementation, so refactoring breaks them even though behavior is unchanged. Prefer asserting on results, and use fakes (an in-memory repository) over mocks where possible.

Test the edges: empty, one, many, maximum, duplicate, unicode, and the failure paths you described. When you fix a bug, first write the test that shows it.

**Trade-off:** injecting everything makes signatures noisy. Inject what actually varies in tests (time, randomness, network, storage) and leave the rest alone.` },
    { id: 'design-doc', title: 'Writing a design doc', body: md`A short design document lets people disagree with your plan before it costs anything. It is for changes that are risky, hard to reverse or shared by several people. A bug fix does not need one.

A layout that works:

1. **Context and problem.** What is wrong today, with evidence.
2. **Goals and non-goals.**
3. **Proposal.** Data, interfaces and one diagram of the main flow.
4. **Alternatives considered**, including doing nothing, and why each lost.
5. **Risks and failure modes.**
6. **Rollout and rollback.** How you turn it on, watch it and turn it off.
7. **Open questions.**

The alternatives section is where reviewers judge the thinking. If there was only one option, there was probably no design decision to record.

An **ADR** (architecture decision record) is the smaller form: a page stating the context, the decision and its consequences, kept in the repository. Months later it answers "why on earth did we do this?"

**Rollback** deserves real attention. A schema change that deletes a column cannot be undone by redeploying old code. The usual pattern is **expand and contract**: add the new shape, write to both, move readers, and only later remove the old one.

**Common mistake:** documenting how the code works instead of why it is shaped that way. The code already says how.` },
    { id: 'patterns', title: 'Where design patterns fit', body: md`A **design pattern** is a named, reusable shape for a recurring problem. Its main value is vocabulary: saying "use a strategy here" replaces a paragraph.

| Problem | Pattern | Python shortcut |
| --- | --- | --- |
| Swap an algorithm | Strategy | pass a function |
| React to changes | Observer | a list of callbacks |
| Wrap extra behavior | Decorator | ~@decorator~ |
| Make an incompatible interface fit | Adapter | a small wrapper class |
| Choose which object to build | Factory | a dict of constructors |
| One shared instance | Singleton | a module-level object |

Many classic patterns were described for languages without first-class functions, so in Python several shrink to a few lines. Using the full class structure anyway adds code without adding flexibility.

Reach for a pattern when you can name the problem it solves **in this code now**. Introducing one "in case" is the speculative design that YAGNI warns about.

**Singleton** deserves care: it is global state with a respectable name, and it makes tests depend on each other. Creating one instance at start-up and passing it in gives the same effect without the hidden coupling.

The full walkthroughs, with code in four languages, are under [System design](#/system-design).` }
  ],
  quiz: [
    { kind: 'concept', q: 'Which is a non-functional requirement?', choices: ['95% of requests finish within 300 ms', 'Users can reset a password', 'Admins can delete a post', 'The system exports CSV'], answer: 0, explain: 'It describes how well, not what.' },
    { kind: 'pattern', q: 'Five developers are starting a new product. A sensible default architecture?', choices: ['A monolith with clear modules', 'Twenty microservices', 'One file', 'A blockchain'], answer: 0, explain: 'Split later, when something concrete forces it.' },
    { kind: 'concept', q: 'Which HTTP method is not idempotent by definition?', choices: ['POST', 'GET', 'PUT', 'DELETE'], answer: 0, explain: 'Repeating a POST may create a second resource.' },
    { kind: 'bug', q: 'A client times out and retries a payment, charging twice. Best fix?', choices: ['An idempotency key', 'A longer timeout', 'Switching to GET', 'More retries'], answer: 0, explain: 'The server recognizes the repeat and returns the original result.' },
    { kind: 'bug', q: 'Storing prices as floating-point numbers risks:', choices: ['Rounding errors', 'SQL injection', 'Deadlocks', 'Slow indexes'], answer: 0, explain: 'Binary floats cannot represent most decimal fractions exactly.' },
    { kind: 'concept', q: 'Why does cursor pagination beat page numbers on a changing list?', choices: ['It does not skip or repeat items when rows are inserted', 'It needs no sorting', 'It returns the total count', 'It works without an index'], answer: 0, explain: 'The position is tied to a row, not to a count.' },
    { kind: 'concept', q: 'Expand and contract is used to:', choices: ['Change a schema without breaking running code', 'Shrink images', 'Compress logs', 'Autoscale servers'], answer: 0, explain: 'Old and new shapes coexist during the move.' },
    { kind: 'pattern', q: 'How do you make a time-dependent function easy to test?', choices: ['Pass the current time in', 'Sleep inside the test', 'Change the system clock', 'Skip the test'], answer: 0, explain: 'Explicit inputs make results deterministic.' }
  ],
  cards: [
    { id: 'fr', front: 'Functional vs non-functional', back: 'What the system does, versus how well it does it.' },
    { id: 'mono', front: 'Distributed monolith', back: 'Services that must deploy together: all the cost, none of the independence.' },
    { id: 'idem', front: 'Idempotent', back: 'Doing it twice has the same effect as once.' },
    { id: 'key', front: 'Idempotency key', back: 'A client-chosen id that lets the server detect a retried request.' },
    { id: 'norm', front: 'Normalization', back: 'Each fact stored once so copies cannot disagree.' },
    { id: 'timeout', front: 'First rule of network calls', back: 'Always set a timeout.' },
    { id: 'backoff', front: 'Safe retrying', back: 'Only idempotent operations, exponential backoff, jitter.' },
    { id: 'breaker', front: 'Circuit breaker', back: 'Stops calling a failing dependency for a while.' },
    { id: 'core', front: 'Functional core, imperative shell', back: 'Pure logic inside, a thin I/O layer outside.' },
    { id: 'adr', front: 'ADR', back: 'A short record of a decision, its context and consequences.' },
    { id: 'expand', front: 'Expand and contract', back: 'Add the new shape, migrate, then remove the old.' },
    { id: 'hex', front: 'Ports and adapters', back: 'Core logic depends on interfaces; infrastructure plugs in at the edges.' }
  ]
});
})();
