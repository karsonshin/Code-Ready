/* Offer Ready: practical software engineering from problem framing through release and maintenance. */
OR.cs = OR.cs || [];
OR.cs.push({
  id: "software-engineering",
  order: 8,
  tag: "CS fundamentals",
  title: "Software engineering and testing",
  blurb: "Go beyond writing code: clarify requirements, shape maintainable modules, use Git in a team, test behavior, debug failures, review changes, automate releases, and keep software reliable over time.",
  minutes: 90,
  sections: [
    {
      id: "engineering-lifecycle",
      title: "Software engineering is a lifecycle",
      caption: "A practical lifecycle from problem framing through maintenance; teams revisit earlier decisions as they learn.",
      diagram: {
        title: "Software engineering lifecycle",
        nodes: [
          { id: "needs", label: "Understand needs", kind: "client", detail: { why: "Clarify the user, desired outcome, constraints, and how success will be recognized." } },
          { id: "design", label: "Design a change", kind: "service", detail: { why: "Choose boundaries and a small approach that fits requirements, risk, and existing architecture." } },
          { id: "build", label: "Implement", kind: "service", detail: { why: "Turn the design into code while keeping the change understandable and reviewable." } },
          { id: "verify", label: "Test and review", kind: "service", detail: { why: "Check expected behavior and catch regressions before release." } },
          { id: "release", label: "Release", kind: "service", detail: { why: "Deliver the change using a process that supports safe rollout and recovery." } },
          { id: "maintain", label: "Observe and maintain", kind: "external", detail: { why: "Use feedback and operational signals to fix issues and guide the next iteration." } }
        ],
        edges: [
          { from: "needs", to: "design" },
          { from: "design", to: "build" },
          { from: "build", to: "verify" },
          { from: "verify", to: "release" },
          { from: "release", to: "maintain" }
        ]
      },
      body: `
Programming is writing instructions; **software engineering** is the broader practice of building and maintaining a useful system under real constraints. The work includes understanding a problem, deciding what to build, designing interfaces, implementing behavior, testing it, shipping it, observing it, and changing it safely later. A program that works once on a developer's laptop is not necessarily a dependable product.

Think of a house: coding is like placing bricks, while engineering also includes understanding who will live there, checking the plans, choosing materials, inspecting the structure, and planning repairs. The analogy is imperfect—software changes more easily—but it reminds us that a feature has users, dependencies, failure modes, and a future.

Teams use different processes. Agile methods favor short feedback loops and changing priorities; they do not mean "no plan" or "no documentation." Waterfall-style sequencing can fit stable, regulated projects, but late feedback is risky when requirements are uncertain. The right process helps the team learn and control risk rather than obeying a ritual.

Why this matters in CS: algorithms and data structures help solve a local problem, but engineering determines whether that solution can be understood, tested, secured, deployed, and evolved. A good engineer can explain both what the code does and why this design is a reasonable fit for the people and constraints.
`
    },
    {
      id: "requirements",
      title: "Turn a request into clear requirements",
      body: `
A stakeholder may say "make search faster" or "add a dashboard." Those sentences describe a desired outcome, not a complete specification. Ask who needs the change, what they are trying to do, what happens today, and how success will be measured. Separate **functional requirements** (what the system does) from **non-functional requirements** (latency, accessibility, privacy, reliability, cost, or scale).

Write a small example of the expected behavior, including a normal case, an edge case, and an error case. "A user can reset a password" is clearer when you specify whether the link expires, what happens after repeated requests, and how the UI confirms completion without revealing whether an email address is registered. Examples expose assumptions before they become code.

Scope is a design tool. Record what is in scope, what is explicitly out of scope, and which assumption would change your implementation. Avoid trying to predict every future feature; instead, preserve a straightforward extension point when a likely change justifies it.

Acceptance criteria should be observable: a tester should be able to decide whether they pass without guessing what "good" means. Connect the requirement to a test, metric, or user action. This gives design, implementation, and review a shared target, and it helps distinguish a genuine requirement from a familiar technology looking for a problem.
`
    },
    {
      id: "git",
      title: "Git: safe collaboration and useful history",
      body: `
**Git** is a distributed version-control system. A repository stores snapshots of tracked files and the history connecting them. A commit is a named snapshot plus metadata; a branch is a movable reference to a line of commits. These are not copies of the entire project each time: Git efficiently reuses stored content.

A practical loop is: inspect the working tree, make a small coherent change, run relevant tests, review the diff, commit with a message describing intent, then share the branch for review. Small commits are easier to understand and revert. A good commit is not merely "one file"; it is one logical change whose intermediate state still makes sense.

Merging combines histories. Rebasing replays commits onto a new base and changes their identities, so avoid rewriting shared history without coordination. Resolve conflicts by understanding both intended changes, not by mechanically choosing one side. A pull request adds discussion and automated checks around a proposed merge; it is not a substitute for testing locally.

Never put credentials, private keys, or personal data in Git: deleting a line later does not remove it from history. Use secret managers or environment-specific secret storage and rotate exposed credentials. Learn to read \`git status\`, compare a diff, and restore only the file or hunk you intended. Git is a safety net when used deliberately, not a reason to commit blindly.
`
    },
    {
      id: "modular-design",
      title: "Modules, cohesion and coupling",
      body: `
A **module** groups code behind an interface. A well-shaped module has high **cohesion**: its responsibilities belong together. It has manageable **coupling**: callers rely on a small, stable contract instead of reaching into internal details. For example, an email-sending module should expose "send this message" rather than forcing every caller to know SMTP connection settings.

Imagine a set of labeled drawers in a workshop. If every tool is in one drawer, the drawer is hard to navigate; if one task requires opening every drawer, the pieces are too entangled. Good boundaries make related work easy to find and unrelated changes less likely to collide.

Abstraction should hide volatile implementation details while preserving important behavior. Avoid both extremes: a giant function that mixes UI, database, and business rules, and dozens of tiny wrappers that add names but no useful boundary. A seam is valuable when it supports independent testing, reuse, or a likely variation.

Dependencies should point toward stable concepts. Business rules should not need to know about a particular web framework if the rule can be expressed independently. In practice, dependency injection, interfaces, and functional parameters can make substitution explicit. Design is not about maximizing layers; it is about making the change you expect easier without making today's code harder to follow.
`
    },
    {
      id: "tests-pyramid",
      title: "Testing levels and the test pyramid",
      body: `
Tests are executable checks of expected behavior. **Unit tests** exercise a small piece in isolation and are usually fast. **Integration tests** check that components work together—for example, application code with a real database. **End-to-end tests** drive a system through an actual user workflow and provide confidence in wiring, but they are slower and can fail for more environmental reasons.

The test pyramid is a useful shape, not a rigid law: many focused unit tests, a smaller set of integration tests, and a few high-value end-to-end flows. A system with no integration tests may miss database and configuration failures; a system with only end-to-end tests can be slow and hard to diagnose. Choose the narrowest test that gives confidence in the behavior at risk.

Test behavior and public contracts, not private implementation details. If a harmless refactor breaks many tests, the suite may be over-coupled to internal structure. Keep tests deterministic: control clocks, random seeds, network access, and shared state where needed. A flaky test trains a team to ignore red builds, so investigate and fix the source rather than rerunning until it passes.

Tests do not prove the absence of bugs. They sample cases. Combine them with code review, static analysis, production observability, and a clear rollback plan. The aim is rapid, trustworthy feedback: a developer should learn what broke and where without spending an hour reconstructing the failure.
`
    },
    {
      id: "test-design",
      title: "Design useful test cases",
      body: `
Start from the behavior contract, then select cases that could distinguish a correct implementation from a faulty one. **Equivalence partitioning** groups inputs expected to behave similarly; test a representative from each group. **Boundary-value analysis** checks edges, because off-by-one errors and empty values often live there. For a page size from 1 to 100, test 1, 100, and values just outside the permitted range.

Include normal, boundary, invalid, and failure cases. Test empty collections, duplicate items, missing permissions, expired credentials, timeouts, retries, and concurrent updates when those conditions matter. Use the simplest example that reveals the behavior; a small test is easier to understand when it fails.

**Property-based testing** generates many inputs and checks a general property, such as "sorting preserves the multiset of items" or "encoding then decoding returns the original value." **Metamorphic testing** checks how outputs should relate when inputs change, useful when there is no simple oracle for an AI, scientific, or optimization task. These techniques complement hand-picked examples.

Avoid testing a mock's own behavior instead of the real boundary. Mock external services when isolation is important, but keep contract or integration tests that verify the actual adapter. For flaky time-based behavior, inject a clock rather than waiting in real time. Every test should communicate intent through its name and assertions, so a future maintainer can tell which guarantee it protects.
`
    },
    {
      id: "debugging",
      title: "Debugging: reproduce, isolate, verify",
      body: `
Debugging is a reasoning process, not random edits. First reproduce the problem and record the smallest steps, input, environment, and observed result. Compare that with the expected result. If it is intermittent, collect timing, version, and frequency information rather than pretending it is deterministic.

Reduce the failure: remove unrelated inputs, dependencies, or recent changes until the smallest case still fails. Form a hypothesis, make one controlled change, and check whether the evidence supports it. A debugger can inspect execution step by step; logs reveal behavior over time; metrics show how often and where a failure occurs. Each tool answers a different question.

Read stack traces from the point of failure outward, and distinguish the location of a symptom from the cause. An error in a database query may originate in malformed data created several services earlier. Search recent changes, check configuration and dependency versions, and verify assumptions at boundaries. Avoid swallowing exceptions or adding a broad catch that returns a success-shaped empty result; that hides the evidence users and operators need.

After a fix, add a regression test that fails on the old behavior and passes on the corrected behavior. Then remove temporary debug code, explain the root cause, and check neighboring cases. This converts one debugging session into durable knowledge and keeps the same class of defect from returning quietly.
`
    },
    {
      id: "code-review",
      title: "Readable code and constructive review",
      body: `
Code is read more often than it is written. Prefer clear names, small cohesive functions, explicit error handling, and formatting consistent with the project. Comments should explain a non-obvious reason or invariant, not repeat the next line. A short function is not automatically clear, and clever compression can make maintenance expensive.

A review checks whether a change meets its intent, handles important edge cases, fits existing boundaries, and has adequate tests. Review the diff, not just the final files: the diff tells the story of what changed. Look for security and privacy implications, migration compatibility, performance on realistic data, and whether a failure can be diagnosed.

Give feedback about the code and its effects, not the author's character. Ask a question when a design choice is unclear; distinguish a blocking correctness issue from a preference. The author should be able to explain why an alternative is worth its added complexity. Reviewers also learn by reading solutions outside their own area.

Do not treat approval as a guarantee. Review quality depends on context and attention, and automated linters cannot judge every design decision. Small changes and clear descriptions make review more reliable. A useful pull request states the user problem, the chosen approach, notable trade-offs, and how it was verified.
`
    },
    {
      id: "dependencies",
      title: "Dependencies, builds and reproducibility",
      body: `
Most applications use external packages. A **dependency** saves implementation effort but adds code, updates, licenses, and possible security or compatibility risk. Add a package because it solves a real need, not because it is fashionable. Prefer well-maintained libraries with a clear purpose and a small dependency footprint when alternatives are otherwise comparable.

A package manifest records direct dependencies; a **lockfile** pins the resolved dependency graph so installs are reproducible. Commit the lockfile when the ecosystem expects it. Use isolated environments to avoid a machine-global package accidentally hiding a missing dependency. Separate build-time tools from runtime packages where the language supports it.

Builds should be repeatable from a clean checkout. The documented setup should say which runtime version, commands, and environment values are required. A developer should not need an undocumented file from one laptop. Pinning every version forever can block important security fixes, so combine reproducibility with a deliberate update process.

Dependency review includes licenses, maintainership, release history, and transitive packages. Automated scanners help identify known issues but do not prove a package is safe. Verify package names and sources, use trusted registries, and treat updates as code changes that deserve tests. These practices connect everyday development to the software supply-chain security covered in the cybersecurity course.
`
    },
    {
      id: "ci-cd-release",
      title: "CI/CD, deployment and rollback",
      body: `
**Continuous integration (CI)** builds and tests changes frequently, often on every pull request. **Continuous delivery** keeps the main branch ready to release; **continuous deployment** automatically releases changes that pass its controls. The terms describe a spectrum, not a requirement that every project auto-deploy to production.

A pipeline commonly checks formatting, types, unit and integration tests, builds an artifact, scans dependencies, and publishes a versioned package or image. Deployment should promote the same artifact through environments rather than rebuilding subtly different code for each one. Configuration and secrets belong outside the artifact.

Safe rollout strategies limit the blast radius. A **rolling deployment** replaces instances gradually; **blue-green** keeps old and new environments available for a switch; a **canary** exposes a small fraction of traffic first. Feature flags can separate deployment from user-visible release, but stale flags create complexity and must be removed.

A rollback should be practical before a release is needed. Database changes need compatible sequencing because application code and schema may be at different versions during rollout. Monitor health signals and define who can stop a rollout. The goal is not zero risk; it is fast detection and a reversible change with a clear owner.
`
    },
    {
      id: "reliability",
      title: "Operational reliability and learning from incidents",
      body: `
Software continues to exist after deployment. **Reliability** means users can depend on the service for its intended job; it is not the same as never having an incident. A service-level indicator (SLI) is a measured behavior such as successful request rate or latency. A service-level objective (SLO) states a target for that indicator over a period. These measurements help teams make explicit reliability trade-offs.

Plan how a feature behaves when a dependency is slow or unavailable. Use bounded timeouts, retries only when safe, backoff to avoid synchronized retry storms, and idempotency for operations that may be repeated. A graceful failure may return a useful error, show cached data with its age, or queue work for later; the right choice depends on the promise made to users.

Logs explain individual events, metrics show trends and rates, and traces connect work across service boundaries. Avoid logging passwords, tokens, or sensitive payloads. Add correlation identifiers so operators can follow one request without collecting unnecessary personal information.

After an incident, restore service first, then investigate contributing conditions without scapegoating. A blameless review asks what signals were missing, what assumptions failed, and which follow-up actions have owners and dates. Reliability improves through repeated learning, not through a single checklist or a claim that the system is "highly available."
`
    },
    {
      id: "tech-debt",
      title: "Technical debt and sustainable maintenance",
      body: `
**Technical debt** is a metaphor for a deliberate or accidental shortcut that creates future costs. Some debt is rational: a prototype may test a product idea before investing in a polished architecture. The important part is knowing what was deferred, why, and what condition will trigger repayment. Untracked debt often appears later as slow changes, brittle tests, and repeated incidents.

Maintenance includes fixing defects, updating dependencies, adapting to new requirements, improving performance, and removing obsolete code. Removing code is often a positive engineering outcome when it reduces behavior the team must understand. Keep an eye on ownership: code no one knows how to change is a risk even if it currently passes tests.

Use small refactors to improve structure while preserving behavior, supported by tests. Separate a refactor from a feature when practical, so review can distinguish "what changed for the user" from "how the internals were reorganized." Avoid rewriting a working system simply because a newer framework looks cleaner; compare the migration cost and expected benefit.

Document decisions that are hard to infer from code, such as why a database consistency choice was made or which failure mode a retry policy handles. Revisit those decisions when assumptions change. Sustainable engineering balances today's delivery with future change rather than optimizing either one in isolation.
`
    }
  ],
  quiz: [
    { q: "Which best distinguishes software engineering from programming?", choices: ["Engineering includes the lifecycle, quality, deployment, and maintenance around code.", "Engineering means writing more lines of code.", "Programming never involves design.", "They are unrelated fields."], answer: 0, explain: "Programming is part of software engineering, which also includes framing, testing, releasing, and maintaining a system." },
    { q: "Why write acceptance criteria?", choices: ["So people can check whether a requirement is actually met.", "So every feature uses the same database.", "So users cannot change requirements.", "So tests are no longer needed."], answer: 0, explain: "Observable criteria create a shared, testable definition of done." },
    { q: "What is a useful purpose of a Git commit?", choices: ["A coherent, reviewable snapshot of an intentional change.", "A backup of every file on the computer.", "A way to store production credentials.", "A guarantee that code has no bugs."], answer: 0, explain: "Commits preserve project history; their scope and message should make changes understandable." },
    { q: "A module with high cohesion generally has:", choices: ["Responsibilities that belong together.", "Many unrelated jobs.", "No interface.", "Every dependency hard-coded."], answer: 0, explain: "Cohesion describes how closely related a module's responsibilities are." },
    { q: "Which test most directly checks integration with a real database adapter?", choices: ["An integration test.", "A formatting check.", "A unit test with every database call mocked.", "A screenshot comparison only."], answer: 0, explain: "Integration tests exercise a boundary between components, such as application code and a database." },
    { q: "What should a regression test do?", choices: ["Fail on the old faulty behavior and pass after the fix.", "Always pass regardless of input.", "Test only the name of a private helper.", "Replace all code review."], answer: 0, explain: "A regression test preserves the corrected behavior so the same defect is less likely to return." },
    { q: "What is a disciplined first step in debugging?", choices: ["Reproduce the issue and capture its smallest reliable case.", "Change several unrelated lines.", "Suppress the error message.", "Assume the database is always at fault."], answer: 0, explain: "A reproducible minimal case turns debugging into testable hypotheses." },
    { q: "What is usually valuable in a code review?", choices: ["Checking intent, edge cases, boundaries, and tests in the diff.", "Judging the author instead of the change.", "Requiring every reviewer preference.", "Assuming approval proves correctness."], answer: 0, explain: "Review improves correctness and shared understanding but is not a proof of defect-free code." },
    { q: "Why use a dependency lockfile?", choices: ["To make resolved package versions reproducible across installs.", "To prevent all security updates.", "To hide packages from the build.", "To replace a package manifest."], answer: 0, explain: "A lockfile records the resolved dependency graph; updates still need a deliberate review process." },
    { q: "What is the key idea of a canary release?", choices: ["Expose a small portion of traffic to a new version before broad rollout.", "Delete the old version before testing.", "Skip monitoring during deployment.", "Ship a different artifact to every server."], answer: 0, explain: "A canary limits exposure while operators check whether the new version behaves well." },
    { q: "When is retrying a request potentially dangerous?", choices: ["When the operation is not idempotent and may have already succeeded.", "When the server returned a safe retry hint.", "When a request is read-only.", "When the client has a timeout."], answer: 0, explain: "A retry can duplicate a side effect unless the operation is idempotent or protected by an idempotency key." },
    { q: "Which is a healthy way to handle technical debt?", choices: ["Record the shortcut, its reason, and when it should be revisited.", "Pretend it has no future cost.", "Rewrite the whole system at every release.", "Stop writing tests."], answer: 0, explain: "Debt can be rational, but it should be visible and tied to a future decision." }
  ],
  cards: [
    { id: "engineering", front: "What does software engineering include beyond coding?", back: "Problem framing, design, tests, release, observability, security, and ongoing maintenance." },
    { id: "requirements", front: "Functional vs. non-functional requirement?", back: "Functional says what the system does; non-functional sets qualities or constraints such as latency, privacy, accessibility, reliability, or cost." },
    { id: "acceptance", front: "What makes acceptance criteria useful?", back: "They describe observable behavior that lets a tester decide whether the requirement is met." },
    { id: "commit", front: "What is a good Git commit?", back: "A coherent, reviewable snapshot with a message explaining the intent of the change." },
    { id: "cohesion", front: "Cohesion vs. coupling?", back: "Cohesion is how related a module's responsibilities are; coupling is how strongly it depends on other modules." },
    { id: "unit-integration-e2e", front: "Unit, integration, and end-to-end tests?", back: "Unit checks a small piece; integration checks component boundaries; end-to-end checks a user workflow through the system." },
    { id: "regression", front: "What is a regression test?", back: "A test that protects behavior corrected after a bug, failing on the old behavior and passing on the fix." },
    { id: "property-test", front: "What does property-based testing check?", back: "A general rule over many generated inputs, such as sorting preserving all input items." },
    { id: "debug", front: "A useful debugging loop?", back: "Reproduce, minimize, form a hypothesis, change one thing, verify, then add a regression test." },
    { id: "review", front: "What should a code review focus on?", back: "Intent, behavior, edge cases, boundaries, security, maintainability, and adequate tests—not author personality." },
    { id: "lockfile", front: "Why keep a package lockfile?", back: "It records resolved versions so clean installs are reproducible; updates still need review and testing." },
    { id: "ci", front: "What is continuous integration?", back: "Frequently integrating changes and automatically running checks, usually on pull requests or commits." },
    { id: "canary", front: "What is a canary deployment?", back: "A small initial rollout that limits exposure while the team monitors health before expanding." },
    { id: "idempotency", front: "Why make retryable operations idempotent?", back: "Repeating the same request then has the same intended effect, avoiding duplicate side effects after uncertain failures." },
    { id: "debt", front: "What is technical debt?", back: "A shortcut or constraint that makes future changes costlier; make it visible and record why it was accepted." }
  ]
});
