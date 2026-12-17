(function () {
var md = function (s) { return s.raw[0].replace(/~/g, '`'); };
OR.theory = OR.theory || [];
OR.theory.push({
  id: 'uml', order: 1, tag: 'Software design', title: 'UML diagrams', minutes: 40,
  blurb: 'Class, object, sequence, activity, state, use case, component and deployment diagrams: what each one answers and how to draw it.',
  sections: [
    { id: 'why', title: 'What UML is for', body: md`**UML** (Unified Modeling Language) is a standard set of diagram notations for describing software. A diagram is a tool for one question, not a complete picture of a system. Picking the diagram starts with picking the question.

UML splits into two families. **Structure diagrams** show what exists: class, object, component, deployment and package diagrams. **Behavior diagrams** show what happens: use case, activity, state machine and sequence diagrams. Sequence diagrams belong to a sub-group called interaction diagrams.

| Question | Diagram |
| --- | --- |
| What types exist and how are they related? | Class |
| Who calls whom, in what order? | Sequence |
| What are the steps and branches of a process? | Activity |
| What can this one object be, and what changes it? | State machine |
| Who uses the system, and for what? | Use case |
| What runs on which machine? | Deployment |

In interviews and design reviews, nobody grades exact notation. They care that boxes and arrows mean something consistent and that you can explain them. A rough class or sequence diagram drawn in two minutes is usually worth more than a polished one drawn in twenty.

The common mistake is drawing everything. A class diagram with sixty classes answers no question. Draw the five that matter for the decision at hand and leave the rest out.` },
    { id: 'class', title: 'Class diagrams', body: md`A **class diagram** shows types and their relationships. Each box has up to three parts: name, attributes and operations. Visibility markers sit before each member: ~+~ public, ~-~ private, ~#~ protected, ~~~package~~~. Types follow a colon, as in ~total(): Money~.

Italic names or the label ~«abstract»~ mark abstract classes, and ~«interface»~ marks interfaces. Underlined members are static.

The diagram below models a small order system. An ~Order~ owns its ~OrderLine~ items: delete the order and the lines go with it. Each line refers to a ~Product~, which lives on independently. Payment is an interface with two implementations, so the order code does not care which one it uses. Select a box to read why it is there.

In Python the same structure is small:

~~~python
class PaymentMethod(Protocol):
    def charge(self, cents: int) -> bool: ...

@dataclass
class Order:
    lines: list[OrderLine]
    def total(self) -> int:
        return sum(l.qty * l.product.price for l in self.lines)
~~~

**Trade-off:** more detail makes the diagram precise and also makes it go stale faster. For design discussion, show only the members that explain a relationship or a responsibility.`,
      classes: { title: 'Order system', classes: [
        { id: 'o', name: 'Order', fields: ['- id: str', '- status: Status'], methods: ['+ total(): int', '+ pay(m): bool'], detail: { why: 'The thing a customer places. It owns its lines and decides when it can be paid.' } },
        { id: 'l', name: 'OrderLine', fields: ['- qty: int'], methods: ['+ subtotal(): int'], detail: { why: 'Quantity belongs to the pairing of an order and a product, not to either one.' } },
        { id: 'p', name: 'Product', fields: ['- name: str', '- price: int'], methods: [], detail: { why: 'Exists whether or not anyone orders it.' } },
        { id: 'm', name: 'PaymentMethod', kind: 'interface', fields: [], methods: ['+ charge(c): bool'], detail: { why: 'Lets a new payment type be added without editing Order.' } },
        { id: 'c', name: 'Card', fields: [], methods: ['+ charge(c): bool'], detail: { why: 'One concrete way to pay.' } },
        { id: 'w', name: 'Wallet', fields: [], methods: ['+ charge(c): bool'], detail: { why: 'Another, interchangeable with Card.' } }
      ], relations: [
        { from: 'o', to: 'l', type: 'composes', fromMult: '1', toMult: '1..*' },
        { from: 'l', to: 'p', type: 'associates', toMult: '1' },
        { from: 'o', to: 'm', type: 'depends' },
        { from: 'c', to: 'm', type: 'implements' },
        { from: 'w', to: 'm', type: 'implements' }
      ] } },
    { id: 'relationships', title: 'Relationships and multiplicity', body: md`The lines carry most of the meaning, so learn them well.

| Relationship | Drawn as | Means |
| --- | --- | --- |
| Association | solid line | one object holds a reference to another |
| Aggregation | hollow diamond at the whole | a loose whole-part link; parts can outlive the whole |
| Composition | filled diamond at the whole | the part belongs to one whole and dies with it |
| Inheritance | solid line, hollow triangle at the parent | is-a, with shared implementation |
| Realization | dashed line, hollow triangle at the interface | promises the interface |
| Dependency | dashed line, open arrow | uses it briefly, such as a parameter |

**Multiplicity** says how many objects take part: ~1~, ~0..1~, ~*~ (zero or more), ~1..*~ (at least one). Read it from the far end: in "Order 1 to 1..* OrderLine", one order has at least one line, and each line has exactly one order.

A **team and its players** is aggregation: disband the team and the players still exist. A **house and its rooms** is composition. Aggregation has famously vague semantics, and many teams just use association instead. Composition is worth drawing because it says who is responsible for creating and destroying the part.

**Interview trap:** arrow direction. The inheritance triangle always points at the parent, never at the child. The child knows about the parent; the parent knows nothing about the child.` },
    { id: 'object', title: 'Object diagrams', body: md`An **object diagram** is a snapshot of actual instances at one moment, where a class diagram shows what is possible in general. Each box is titled ~name : Class~, underlined, and lists current values instead of types.

~~~text
order17 : Order          line1 : OrderLine        p9 : Product
status = "PAID"   ----   qty = 2           ----   name = "Keyboard"
                                                  price = 4000
~~~

Object diagrams help in three situations. First, when a class diagram is ambiguous: a self-association such as ~Employee manages Employee~ becomes obvious once you draw one manager and two reports. Second, when debugging: sketching which objects point to which often exposes a shared reference you assumed was a copy. Third, when testing: the snapshot is essentially the fixture you need to build.

The Python bug this catches best:

~~~python
grid = [[0] * 3] * 2     # two references to ONE row
grid[0][0] = 1
print(grid)              # [[1, 0, 0], [1, 0, 0]]
~~~

An object diagram of ~grid~ shows one list pointing twice at the same inner list, which is the whole bug.

**Trade-off:** a snapshot says nothing about rules. It shows that this order has two lines, not whether zero lines is legal. Use the class diagram for rules and the object diagram for examples.` },
    { id: 'sequence', title: 'Sequence diagrams', body: md`A **sequence diagram** shows messages between participants in time order. Participants sit across the top, each with a dashed **lifeline** running down. Time flows downward. A solid arrow is a call; a dashed arrow back is the reply. Asynchronous messages use an open arrowhead.

The example shows a login. Read it top to bottom: the browser sends credentials, the API asks the database for the user, checks the password hash, and returns a session token.

**Combined fragments** are labelled frames around part of the diagram: ~alt~ for if/else, ~opt~ for a lone if, ~loop~ for repetition and ~par~ for parallel work.

Sequence diagrams are the most useful UML diagram for debugging distributed systems and for explaining an API flow. They make hidden costs visible: a loop containing a database call is an **N+1 query** problem you can see at a glance.

**Common mistake:** packing every branch and error case into one diagram. Draw the success path, then draw each important failure (timeout, bad password, duplicate request) as its own small diagram.`,
      figure: { label: 'Login sequence', actors: ['Browser', 'API', 'Database'], msgs: [[0, 1, 'POST /login'], [1, 2, 'find user by email'], [2, 1, 'user row', true], [1, 1, 'verify password hash'], [1, 2, 'insert session'], [2, 1, 'ok', true], [1, 0, '200 + session cookie', true]] } },
    { id: 'activity', title: 'Activity diagrams', body: md`An **activity diagram** is a flowchart with concurrency. A filled circle starts it, a ringed circle ends it, rounded boxes are actions and diamonds are decisions. Each outgoing edge of a decision carries a **guard** in square brackets. A thick bar **forks** flow into parallel paths, and another bar **joins** them, waiting for all of them.

The example is a pull request: tests run, and the outcome decides whether the change merges or goes back to the author.

**Swimlanes** split the diagram into columns, one per actor, so handoffs become visible. Handoffs are where business processes usually go wrong: something waits because nobody knows it is now their turn.

Use an activity diagram for a process with branches: checkout, onboarding, a deployment pipeline. If there are no branches, a numbered list is clearer. If the interesting part is which object sends which message, use a sequence diagram.

**Difference from a state machine:** activity diagrams move on when an action **finishes**. State machines move when an **event arrives**. "Run tests, then merge" is an activity. "An order stays pending until payment is received" is a state.`,
      figure: { label: 'Pull request activity', w: 560, h: 190, nodes: [
        { id: 's', kind: 'dot', x: 20, y: 70 }, { id: 'open', kind: 'round', label: 'Open pull request', x: 112, y: 70 }, { id: 'test', kind: 'round', label: 'Run tests', x: 252, y: 70 },
        { id: 'd', kind: 'diamond', x: 358, y: 70 }, { id: 'merge', kind: 'round', label: 'Merge', x: 468, y: 70, w: 80 }, { id: 'e', kind: 'end', x: 540, y: 70 }, { id: 'fix', kind: 'round', label: 'Fix the code', x: 358, y: 160 }],
        edges: [['s', 'open'], ['open', 'test'], ['test', 'd'], ['d', 'merge', '[pass]'], ['merge', 'e'], ['d', 'fix', '[fail]'], ['fix', 'test', 'push again', -20]] } },
    { id: 'state', title: 'State machine diagrams', body: md`A **state machine diagram** follows one object through the states it can be in. An arrow is labelled ~event [guard] / action~: when the event happens and the guard is true, run the action and move.

The example is an order. Notice what is **not** drawn: there is no arrow from Shipped to Cancelled. That absence is a rule, and writing it down stops a whole family of bugs.

The alternative to an explicit state machine is a pile of booleans (~is_paid~, ~is_shipped~, ~is_cancelled~). Three booleans allow eight combinations, most of them nonsense. One enum plus a transition table allows only what you listed:

~~~python
ALLOWED = {
    ("pending", "pay"): "paid",
    ("pending", "cancel"): "cancelled",
    ("paid", "ship"): "shipped",
    ("paid", "cancel"): "cancelled",
}

def step(state, event):
    if (state, event) not in ALLOWED:
        raise ValueError(f"cannot {event} while {state}")
    return ALLOWED[(state, event)]
~~~

The same idea in formal language theory is the finite automaton, covered in [Theory of computation](#/theory/computation).`,
      figure: { label: 'Order states', w: 560, h: 210, nodes: [
        { id: 's', kind: 'dot', x: 20, y: 60 }, { id: 'p', kind: 'round', label: 'Pending', x: 120, y: 60 }, { id: 'd', kind: 'round', label: 'Paid', x: 300, y: 60 },
        { id: 'h', kind: 'round', label: 'Shipped', x: 480, y: 60 }, { id: 'c', kind: 'round', label: 'Cancelled', x: 210, y: 170 }],
        edges: [['s', 'p'], ['p', 'd', 'pay'], ['d', 'h', 'ship'], ['p', 'c', 'cancel'], ['d', 'c', 'cancel / refund']] } },
    { id: 'usecase', title: 'Use case diagrams', body: md`A **use case diagram** shows who wants what from the system. Stick figures are **actors** (a role, not a named person, and it can be another system). Ovals are **use cases**, each a goal such as "Borrow a book". A box marks the system boundary.

Two relationships appear often. ~«include»~ means one use case always contains another: borrowing includes checking the account. ~«extend»~ means optional extra behavior under a condition: paying a fine extends returning a book. The arrow directions differ: include points at the included case, extend points at the case being extended.

The diagram is a map of scope. The real content is the written description of each use case: preconditions, the main success path, and the alternative and failure paths.

In agile teams the same job is usually done by **user stories** ("As a member, I want to renew a loan so that I avoid a fine"). Use cases are more thorough about failure paths.

**Common mistake:** turning use cases into screens or functions. "Click the submit button" is not a goal; "Submit an application" is. In a system design interview, listing actors and their goals is a fast way to agree on scope before designing anything.`,
      figure: { label: 'Library use cases', plain: true, w: 560, h: 210, nodes: [
        { id: 'm', kind: 'actor', label: 'Member', x: 50, y: 90 }, { id: 'l', kind: 'actor', label: 'Librarian', x: 510, y: 90 },
        { id: 'b', kind: 'oval', label: 'Borrow a book', x: 210, y: 40, w: 150 }, { id: 'r', kind: 'oval', label: 'Return a book', x: 210, y: 105, w: 150 },
        { id: 'f', kind: 'oval', label: 'Pay a fine', x: 210, y: 180, w: 150 }, { id: 'a', kind: 'oval', label: 'Check account', x: 400, y: 40, w: 130 }],
        edges: [['m', 'b'], ['m', 'r'], ['l', 'r'], ['b', 'a', '«include»', 0, true], ['f', 'r', '«extend»', 0, true]] } },
    { id: 'component', title: 'Component, deployment and package diagrams', body: md`These zoom out from classes.

A **component diagram** shows replaceable building blocks and the interfaces they offer and require: an auth module, a billing service, a search index. An offered interface is often drawn as a "lollipop" (a small circle) and a required one as a socket.

A **deployment diagram** maps software onto hardware or runtime environments. **Nodes** are machines, containers or managed services; **artifacts** (a built image, a binary) run on them; lines between nodes are labelled with protocols.

~~~text
[Phone] --HTTPS--> [Load balancer] --HTTP--> [App container x3] --TCP--> [PostgreSQL]
~~~

A **package diagram** groups code into packages and shows dependencies between them. Its main use is spotting cycles: if ~billing~ imports ~users~ and ~users~ imports ~billing~, neither can be tested or released alone.

Many teams use the **C4 model** instead for architecture: four zoom levels called Context, Container, Component and Code. It is not part of UML, but it answers the same need with less notation.

**Trade-off:** architecture diagrams drawn by hand drift from reality. Keep them coarse enough that they stay true, or generate them from configuration where you can. See [System design](#/system-design) for how these boxes are chosen.` },
    { id: 'as-code', title: 'Diagrams as code', body: md`Drawing tools produce pictures that are hard to review and easy to abandon. **Diagrams as code** tools turn text into pictures, so a diagram lives next to the source, shows up in diffs and is updated in the same pull request as the change.

**Mermaid** and **PlantUML** are two widely used ones, and GitHub renders Mermaid blocks inside Markdown.

~~~text
sequenceDiagram
    Browser->>API: POST /login
    API->>Database: find user
    Database-->>API: user row
    API-->>Browser: 200 + cookie
~~~

~~~text
classDiagram
    Order "1" *-- "1..*" OrderLine
    PaymentMethod <|.. Card
~~~

~~~text
stateDiagram-v2
    [*] --> Pending
    Pending --> Paid: pay
    Paid --> Shipped: ship
~~~

**Trade-off:** you give up exact control of layout in exchange for something that stays current. Large graphs can be laid out badly, which is usually a hint that the diagram is trying to show too much. Split it by question.

A practical habit: put one short sequence or state diagram in the README for the single most confusing flow in the project. That is the one future readers will thank you for.` }
  ],
  quiz: [
    { kind: 'concept', q: 'Which relationship means the part cannot exist without its whole?', choices: ['Composition', 'Aggregation', 'Association', 'Dependency'], answer: 0, explain: 'Composition (filled diamond) ties the lifetime of the part to the whole.' },
    { kind: 'concept', q: 'Where does the hollow triangle of an inheritance arrow point?', choices: ['At the parent class', 'At the child class', 'At whichever class is larger', 'At the class that was written first'], answer: 0, explain: 'The child points at the parent it inherits from.' },
    { kind: 'pattern', q: 'You want to show the order of calls between a browser, an API and a cache. Which diagram?', choices: ['Sequence', 'Class', 'Use case', 'Package'], answer: 0, explain: 'Sequence diagrams show messages over time between participants.' },
    { kind: 'pattern', q: 'A ticket can be open, assigned, resolved or closed, and only some moves are legal. Which diagram?', choices: ['State machine', 'Object', 'Component', 'Deployment'], answer: 0, explain: 'One object, its states, and the events that move it: a state machine.' },
    { kind: 'concept', q: 'What does multiplicity 0..1 mean?', choices: ['Optional: none or one', 'Exactly one', 'Zero or more', 'At least one'], answer: 0, explain: '0..1 is an optional single object.' },
    { kind: 'concept', q: 'How does a realization (implements an interface) differ visually from inheritance?', choices: ['The line is dashed', 'The arrowhead is filled', 'It has a diamond', 'It has no arrowhead'], answer: 0, explain: 'Both use a hollow triangle; realization uses a dashed line.' },
    { kind: 'concept', q: 'In a use case diagram, «include» means:', choices: ['The base case always performs the included case', 'The behavior is optional', 'One actor inherits another', 'Two cases run in parallel'], answer: 0, explain: 'Include is mandatory reuse; extend is conditional extra behavior.' },
    { kind: 'bug', q: 'A model uses is_paid, is_shipped and is_cancelled booleans. What is the main risk?', choices: ['Impossible combinations can be represented', 'Booleans use too much memory', 'UML forbids boolean attributes', 'The class cannot be serialized'], answer: 0, explain: 'Three booleans give eight combinations; a single state with a transition table allows only valid ones.' },
    { kind: 'concept', q: 'What does a fork bar in an activity diagram do?', choices: ['Starts parallel paths', 'Chooses one branch', 'Ends the activity', 'Creates a new object'], answer: 0, explain: 'A fork splits into concurrent flows; a diamond chooses one.' }
  ],
  cards: [
    { id: 'families', front: 'Two families of UML diagrams', back: 'Structure (class, object, component, deployment, package) and behavior (use case, activity, state machine, sequence).' },
    { id: 'vis', front: 'UML visibility markers', back: '+ public, - private, # protected, ~ package.' },
    { id: 'comp', front: 'Composition notation and meaning', back: 'Filled diamond at the whole. The part dies with the whole.' },
    { id: 'agg', front: 'Aggregation notation and meaning', back: 'Hollow diamond at the whole. Parts can outlive it.' },
    { id: 'inh', front: 'Inheritance notation', back: 'Solid line, hollow triangle at the parent.' },
    { id: 'real', front: 'Realization notation', back: 'Dashed line, hollow triangle at the interface.' },
    { id: 'dep', front: 'Dependency', back: 'Dashed line, open arrow: a short-lived use such as a parameter.' },
    { id: 'seq', front: 'Sequence diagram: what runs downward?', back: 'Time. Lifelines are the dashed vertical lines.' },
    { id: 'frag', front: 'alt, opt, loop, par', back: 'if/else, lone if, repetition, parallel: combined fragments in a sequence diagram.' },
    { id: 'trans', front: 'State transition label format', back: 'event [guard] / action' },
    { id: 'actor', front: 'What is an actor?', back: 'A role outside the system, human or software, with goals.' },
    { id: 'c4', front: 'C4 model levels', back: 'Context, Container, Component, Code. Not part of UML.' }
  ]
});
})();
