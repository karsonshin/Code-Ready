(function () {
var md = function (s) { return s.raw[0].replace(/~/g, '`'); };
OR.theory = OR.theory || [];
OR.theory.push({
  id: 'design-principles', order: 2, tag: 'Software design', title: 'Design principles', minutes: 30,
  blurb: 'Cohesion and coupling, DRY, KISS, YAGNI, composition over inheritance, Law of Demeter, encapsulation and how they trade off.',
  related: { label: 'SOLID principles', href: '#/system-design', note: 'SOLID and design patterns live under System design.' },
  sections: [
    { id: 'change', title: 'Design is about change', body: md`Code that never changes barely needs design. The principles in this track all answer one question: **when a requirement changes, how much code must you read and edit, and how likely are you to break something else?**

Treat every principle as a heuristic with a cost, not a law. Applied without a reason, each one produces its own kind of mess: DRY produces tangled shared helpers, flexibility produces layers nobody needs, and encapsulation produces walls of getters.

Signs that a design is working against you:

- One small feature touches many unrelated files (**shotgun surgery**).
- One file changes for many unrelated reasons (**divergent change**).
- You cannot test a piece without setting up half the system.
- A fix in one place breaks a distant one.
- People copy code because reusing it is too hard.

These are observable, which makes them better guides than taste. In a code review or interview, say which symptom you are preventing: "I split the email sending out so the order tests do not need a mail server" is a far stronger argument than "it is cleaner".

The five **SOLID** principles are covered with runnable code under [System design](#/system-design). This track covers the rest and how they fit together.` },
    { id: 'cohesion', title: 'Cohesion and coupling', body: md`**Cohesion** is how strongly the things inside one module belong together. **Coupling** is how much one module depends on the details of another. Aim for high cohesion and low coupling; most other principles are ways of getting there.

A low-cohesion module is a ~utils.py~ holding date formatting, password hashing and tax rates. A high-cohesion one is ~tax.py~, where everything changes for the same reason.

Coupling comes in degrees, roughly from worst to mildest:

1. Reaching into another module's private data.
2. Sharing mutable global state.
3. Passing flags that control the other module's internal branches.
4. Depending on a concrete class.
5. Depending on a small interface or plain data.

~~~python
# tighter: knows the database, the schema and the mail library
def cancel(order_id):
    db.execute("update orders set status='x' where id=?", order_id)
    smtplib.SMTP("mail.internal").sendmail(...)

# looser: receives what it needs
def cancel(order, orders, notify):
    order.cancel()
    orders.save(order)
    notify(order.customer, "cancelled")
~~~

The second version can be tested with a list and a lambda.

**Trade-off:** you cannot remove coupling, only move it. Something still has to wire the real database and mailer together, usually one place near the program's entry point.` },
    { id: 'dry', title: 'DRY and the rule of three', body: md`**DRY** (Don't Repeat Yourself) says every piece of **knowledge** should have one authoritative place. The key word is knowledge, not text. If the tax rate is written in three files, changing it means finding all three, and missing one is a bug.

But two pieces of code can look identical and mean different things:

~~~python
def valid_username(s): return 3 <= len(s) <= 20
def valid_city(s):     return 3 <= len(s) <= 20
~~~

Merging these couples two rules that change for unrelated reasons. The day usernames allow 30 characters, the shared helper grows a flag, then another. A wrong abstraction is usually more expensive than some duplication, because callers build on it and removing it means touching all of them.

The **rule of three** is a rule of thumb: tolerate the first copy, and extract on the third occurrence, when you can see what really varies.

Knowledge also repeats across layers: a validation rule in the front end, the API and the database. Sometimes that is correct (the server must not trust the client), and the fix is to generate them from one schema rather than delete a check.

**Interview trap:** "DRY means no duplicated lines." It means no duplicated decisions.` },
    { id: 'kiss-yagni', title: 'KISS and YAGNI', body: md`**KISS** (keep it simple) asks for the least complicated solution that meets the real requirement. **YAGNI** (you aren't gonna need it) says not to build for a requirement you only imagine.

Speculative code costs more than its writing time. It must be read, tested, kept working through refactors, and it often guesses the future wrong, so you then work around it.

Climb this ladder and stop at the first rung that works:

1. Does this need to exist?
2. Is it already in the codebase?
3. Does the standard library do it?
4. Does the platform do it (a database constraint, an HTML input type)?
5. Only then write the smallest code that works.

~~~python
# speculative
class GreetingStrategyFactory: ...

# enough
def greet(name): return f"Hello, {name}"
~~~

YAGNI is not a licence to skip the things that are expensive to add later: security checks, data integrity, a way to migrate the schema, and logging around money. Those are present requirements even when nobody lists them.

**Trade-off:** simple code may need reworking when requirements grow. That rework is usually cheap when the code is small and tested, which is the bet YAGNI makes. Public APIs and stored data formats are the exceptions: they are hard to change, so think ahead there.` },
    { id: 'composition', title: 'Composition over inheritance', body: md`**Inheritance** says a child *is a* parent and receives its implementation. **Composition** says an object *has* a collaborator and delegates to it. Prefer composition when you want to reuse behavior or combine choices.

Inheritance breaks down when features combine. With ~EmailNotifier~ and ~SmsNotifier~, adding "with retry" and "with logging" by subclassing needs a class per combination. With composition each feature is one wrapper:

~~~python
def with_retry(send, times=3):
    def wrapped(msg):
        for attempt in range(times):
            try:
                return send(msg)
            except ConnectionError:
                if attempt == times - 1:
                    raise
    return wrapped

notify = with_retry(send_email)
~~~

Inheritance also leaks: a subclass depends on how the parent calls its own methods, so a harmless internal change upstream can break it. This is the **fragile base class** problem.

Inheritance is still right when there is a genuine is-a relationship, the subclass honors every promise of the parent, and a framework expects it (exceptions are a good example: ~class NotFound(Exception)~).

**Trade-off:** composition means more small pieces and explicit wiring. You can see how behavior is assembled, but you must assemble it.` },
    { id: 'encapsulation', title: 'Encapsulation and information hiding', body: md`**Encapsulation** keeps data together with the rules that protect it. **Information hiding** goes further: each module hides a decision likely to change, such as a storage format or a third-party library, behind an interface that does not mention it.

~~~python
class Account:
    def __init__(self):
        self._cents = 0

    def withdraw(self, cents):
        if cents <= 0 or cents > self._cents:
            raise ValueError("invalid amount")
        self._cents -= cents
~~~

The **invariant** (balance never negative) lives in one place. If callers could assign ~_cents~ directly, every caller would need to enforce it.

A closely related idea is **"tell, don't ask"**: instead of reading an object's data, deciding, and writing it back, tell the object what you want and let it apply its own rules.

A getter and setter for every field is not encapsulation; it exposes the same data with extra typing.

A **deep module** offers a small interface over a lot of useful work (a file's open, read, write). A **shallow** one has an interface nearly as large as its implementation, so it adds a layer without hiding anything. Prefer deep ones.

**Trade-off:** hidden internals need deliberate interfaces for legitimate needs such as testing and debugging.` },
    { id: 'demeter', title: 'Law of Demeter and least surprise', body: md`The **Law of Demeter** says a method should talk to its immediate collaborators, not to strangers reached through them. A long chain is the warning sign:

~~~python
city = order.customer.address.city.upper()
~~~

This line knows the shape of four objects. Change how addresses are stored and it breaks, along with every copy of it. Ask the nearest object instead: ~order.shipping_city()~.

The rule is about objects with behavior. Chaining on plain data, such as reading nested JSON, or a fluent builder that returns itself, is not the same problem.

The **principle of least surprise** says code should do what its name and shape suggest. A function called ~get_user~ should not create one. A method that sorts in place should not also return the list, which is why Python's ~list.sort()~ returns ~None~ and ~sorted()~ returns a new list.

Related habits:

- **Command-query separation:** a method either changes something or answers a question, not both.
- **Fail fast:** reject bad input at the boundary with a clear error, so it does not travel inward and fail somewhere confusing.
- **Make illegal states unrepresentable:** use types that cannot express the invalid case.

**Trade-off:** delegation methods can multiply. Add one when callers genuinely need the answer, not for every field of every neighbor.` },
    { id: 'refactor', title: 'Code smells and refactoring', body: md`A **code smell** is a surface sign that a design may have a problem. **Refactoring** changes structure without changing behavior, in small steps, with tests passing after each.

| Smell | Typical remedy |
| --- | --- |
| Long function | Extract functions named for intent |
| Long parameter list | Group values that travel together into a type |
| Feature envy (uses another object's data more than its own) | Move the method there |
| Repeated switch on a type | Polymorphism or a lookup table |
| Primitive obsession (money as float) | A small value type |
| Dead code | Delete it; version control remembers |

The safe order: **make the change easy, then make the easy change.** Refactor first in one commit, add behavior in the next. Reviewers can then check that the first commit changes nothing observable.

Without tests, first write **characterization tests** that record what the code does now, including the odd parts, so you notice if you alter it.

**Technical debt** is the future cost of a shortcut. Taking it on purpose can be right; taking it without writing it down is how it becomes permanent. A comment saying what the shortcut is, when it will stop working and what to do then is cheap insurance.

**Common mistake:** a large rewrite instead of refactoring. Rewrites lose years of small fixes that nobody remembers until they are needed again.` }
  ],
  quiz: [
    { kind: 'concept', q: 'What do we generally aim for?', choices: ['High cohesion, low coupling', 'Low cohesion, high coupling', 'High cohesion, high coupling', 'Low cohesion, low coupling'], answer: 0, explain: 'Related things together, few dependencies between modules.' },
    { kind: 'concept', q: 'DRY is mainly about avoiding duplicated:', choices: ['Knowledge or decisions', 'Lines of text', 'Variable names', 'Files'], answer: 0, explain: 'Identical code that encodes different rules should often stay separate.' },
    { kind: 'pattern', q: 'You add a plugin system because a second plugin might exist someday. Which principle objects?', choices: ['YAGNI', 'Liskov substitution', 'Law of Demeter', 'Encapsulation'], answer: 0, explain: 'Do not build for imagined requirements.' },
    { kind: 'bug', q: 'What is the smell in order.customer.wallet.card.number?', choices: ['It depends on the internal structure of several objects', 'It is too slow', 'It uses inheritance', 'It breaks DRY'], answer: 0, explain: 'This is the Law of Demeter problem.' },
    { kind: 'pattern', q: 'Notifiers need any mix of retry, logging and rate limiting. Best fit?', choices: ['Composition with wrappers', 'A subclass for every combination', 'One class with three boolean flags', 'A global variable'], answer: 0, explain: 'Wrappers combine freely without a class explosion.' },
    { kind: 'concept', q: 'Refactoring means:', choices: ['Changing structure without changing behavior', 'Rewriting from scratch', 'Fixing bugs', 'Adding features cleanly'], answer: 0, explain: 'Observable behavior stays the same.' },
    { kind: 'concept', q: 'Command-query separation says a method should:', choices: ['Either change state or return information, not both', 'Always return a value', 'Never have parameters', 'Be at most ten lines'], answer: 0, explain: 'Asking a question should not change the answer.' },
    { kind: 'concept', q: 'Which is a sign of low cohesion?', choices: ['One file changes for many unrelated reasons', 'A small public interface', 'Few imports', 'Tests that run fast'], answer: 0, explain: 'That is divergent change.' }
  ],
  cards: [
    { id: 'coh', front: 'Cohesion', back: 'How strongly the contents of a module belong together.' },
    { id: 'cpl', front: 'Coupling', back: 'How much a module depends on the details of another.' },
    { id: 'dry', front: 'DRY', back: 'One authoritative place for each piece of knowledge.' },
    { id: 'three', front: 'Rule of three', back: 'Extract a shared abstraction on the third occurrence (rule of thumb).' },
    { id: 'kiss', front: 'KISS', back: 'The least complicated thing that meets the real requirement.' },
    { id: 'yagni', front: 'YAGNI', back: 'Do not build what no current requirement needs.' },
    { id: 'coi', front: 'Composition over inheritance', back: 'Assemble behavior from collaborators instead of subclass trees.' },
    { id: 'demeter', front: 'Law of Demeter', back: 'Talk to your immediate collaborators, not through them.' },
    { id: 'tda', front: 'Tell, don’t ask', back: 'Ask an object to do the work rather than pulling its data out to decide.' },
    { id: 'inv', front: 'Invariant', back: 'A condition that must always hold; keep its enforcement in one place.' },
    { id: 'cqs', front: 'Command-query separation', back: 'A method changes state or answers, not both.' },
    { id: 'shotgun', front: 'Shotgun surgery', back: 'One change forces small edits in many places.' }
  ]
});
})();
