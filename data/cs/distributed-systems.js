/* Offer Ready: distributed-systems foundations that connect databases, networks, queues, and operations. */
OR.cs = OR.cs || [];
OR.cs.push({
  id: "distributed-systems",
  order: 15,
  tag: "CS fundamentals",
  title: "Distributed systems and reliability",
  blurb: "Reason about programs spread across machines: partial failure, latency, retries, replication, consistency, consensus, clocks, partitioning, queues, transactions, caching, observability, and failure testing.",
  minutes: 100,
  sections: [
    {
      id: "distributed-basics",
      title: "What changes when work crosses a network",
      body: `
A **distributed system** consists of independent computers that communicate to provide a service. Unlike a function call inside one process, a network request can be delayed, lost, duplicated, reordered, or answered after the caller has timed out. Machines can fail independently, and no component has a perfect view of the whole system.

An analogy is coordinating a group project by messages: you may not know whether a teammate saw your note, completed the task, or is temporarily offline. Sending the note again may duplicate the work. This uncertainty is fundamental, not a rare corner case.

Distributed systems are useful for scale, geographic reach, fault isolation, and independent ownership. They also add network boundaries, deployment complexity, data consistency questions, and operational work. A system with several services is not automatically more scalable or reliable than a well-designed monolith.

Start with the user-facing operation and identify which components it depends on. Ask what can fail, what the caller knows after a timeout, which data must be current, and how recovery works. This mental model ties together databases, networking, queues, cloud infrastructure, and system design interviews.
`
    },
    {
      id: "partial-failure",
      title: "Partial failure: the defining challenge",
      caption: "One possible failure: a write commits, but its response is lost. A timeout alone cannot tell the caller whether the operation happened.",
      diagram: {
        title: "A committed write with an uncertain response",
        nodes: [
          { id: "client", label: "Client request", kind: "client", detail: { why: "The caller sends an operation and waits for a response within its deadline." } },
          { id: "service", label: "Application service", kind: "service", detail: { why: "The service may continue working even if the caller stops waiting." } },
          { id: "database", label: "Database commits", kind: "db", detail: { why: "The write may already be durable before a connection or response fails." } },
          { id: "timeout", label: "Response lost / timeout", kind: "external", detail: { why: "The caller knows it did not receive a timely response, not whether the remote operation failed or committed." } }
        ],
        edges: [
          { from: "client", to: "service", label: "request" },
          { from: "service", to: "database", label: "write" },
          { from: "database", to: "timeout", label: "reply may be lost" }
        ]
      },
      body: `
In a single process, a crash may stop all work at once. In a distributed system, one service can fail while others continue. A request may reach a server whose response never returns; a database may commit a write just as the client connection drops; a network partition may separate two healthy groups of machines.

A timeout tells the caller that it did not receive a response within the deadline. It does not prove that the remote operation failed. The server may still be working or may have already committed the change. This uncertainty is why clients need operation identifiers, idempotency, and status checks for important actions.

Failure detectors are imperfect: a slow machine can look dead, and a recovered machine can reappear with old state. Systems use leases, heartbeats, quorum rules, fencing tokens, and epochs to manage authority, each with assumptions and trade-offs.

Design explicit behavior for dependency failure. A service may return a bounded error, serve a stale cache, queue work, or degrade an optional feature. It should not pretend that a critical write succeeded when it cannot know. Making partial failure visible is the first step to resilient design.
`
    },
    {
      id: "timeouts-retries",
      title: "Timeouts, retries, backoff and idempotency",
      body: `
Every network call should have a deadline appropriate to the user operation. Without a timeout, a caller can wait indefinitely and consume resources. But a timeout is not cancellation in every system; the remote service may continue processing after the client stops waiting.

Retries can recover from temporary failures, but they can also multiply traffic during an outage. Use bounded attempts, exponential backoff, jitter to spread retries, and a retry budget. Retry only errors likely to be transient and only when repeating the operation is safe. Coordinate retry policies across layers to avoid each layer independently multiplying work.

An operation is **idempotent** if repeating it has the same intended effect as performing it once. HTTP GET is expected to be safe and idempotent by convention; a payment-like command needs explicit protection such as an idempotency key and stored outcome. The key must be scoped and retained long enough to cover plausible retries.

Timeouts, retries, and idempotency work together. A client can retry after an uncertain timeout if the server deduplicates requests. For actions that cannot safely be repeated, provide a status query or reconciliation workflow. Clear semantics prevent duplicate orders and confusing user experiences.
`
    },
    {
      id: "consistency-cap",
      title: "Consistency, availability and network partitions",
      body: `
**Consistency** can mean several things. In a database, strong consistency may mean a completed write is visible to later reads under defined conditions. Eventual consistency means replicas may temporarily disagree but converge if updates stop and communication recovers. Applications need to state which operations require which guarantee.

The CAP result is often oversimplified as "pick any two." More precisely, during a network partition, a distributed data system must trade off strong consistency against availability for affected operations under the formal model. When the network is healthy, a system can provide both consistency and availability. Real systems also have latency, failure-detection, and recovery trade-offs.

Availability is not a binary property: a system may answer reads but reject writes, serve stale data, or degrade optional functions. A product decision determines which behavior is acceptable. A social feed may tolerate delayed updates; a bank balance or seat reservation may require coordination to prevent conflicting outcomes.

Choose consistency per operation, not by labeling an entire database "CP" or "AP" without context. Document read-after-write expectations, conflict resolution, and behavior during partitions. These definitions connect system design diagrams to what a user actually observes.
`
    },
    {
      id: "replication",
      title: "Replication, leaders and failover",
      body: `
**Replication** keeps copies of data or services on multiple machines. It can improve read capacity, availability, and geographic latency, but introduces synchronization and conflict questions. A primary-replica database sends updates from a leader to replicas; reads from a lagging replica may return stale values.

Synchronous replication waits for selected replicas before acknowledging a write, improving durability or consistency under some failures but adding latency and reducing availability if replicas cannot respond. Asynchronous replication acknowledges sooner but may lose recent writes during a primary failure. The exact guarantees depend on quorum, failure, and storage settings.

Failover promotes another replica when a leader is unavailable. The system needs a reliable authority decision so two leaders do not both accept conflicting writes. Fencing tokens or epochs can prevent an old leader from continuing after a new one is chosen.

Replication is not a backup. A deletion or corruption may replicate immediately to every copy. Backups preserve recoverable historical state and must be tested separately. Distinguish copies for uptime from backups for recovery, and state what durability promise the application makes.
`
    },
    {
      id: "consensus",
      title: "Consensus and leader election",
      body: `
Consensus protocols help a group of machines agree on a value or ordered log despite certain failures and network delays. They often use a **quorum**—a subset large enough to intersect with other valid quorums—so conflicting decisions cannot both be committed under the protocol assumptions.

Leader-based protocols elect one coordinator for a period. In Raft, a leader accepts log entries and replicates them to a majority before entries are considered committed, subject to the protocol's rules. Followers can elect a new leader after a timeout. The protocol is designed to keep a single ordered history while tolerating a bounded number of crash failures, not arbitrary malicious behavior.

Consensus is useful for metadata, configuration, coordination, and strongly consistent replicated state. It adds network round trips and may stop making progress when a quorum is unavailable. It is not necessary for every database write or every cache update.

The important interview answer is not just "use Raft." State what must agree, how many failures are tolerated, what counts as committed, how a new leader is fenced, and which operations block during a partition. Use mature implementations rather than inventing a consensus algorithm.
`
    },
    {
      id: "clocks-ordering",
      title: "Clocks, ordering and causality",
      body: `
Physical clocks on different machines are not perfectly synchronized. They drift, jump after time corrections, and may have different precision. A timestamp is useful metadata, but timestamps alone cannot reliably establish the exact order of events across machines.

**Causality** captures whether one event could have influenced another. If a service receives a message and then writes a record, the receive happened before the write in the causal order. Independent events may be concurrent: neither caused the other. Lamport clocks provide a logical ordering consistent with causality, while vector clocks can represent more concurrency information at additional cost.

Use monotonic clocks for measuring elapsed time on one machine; wall-clock time is for calendar timestamps. Store time zones explicitly for human dates. For distributed leases and expiration, account for clock uncertainty and use protocol-specific safety margins.

Event ordering matters in logs, payments, chat, and replicated databases. Partitioning or retries can reorder messages. If a business rule needs order, define the scope: per user, per account, per partition, or globally. Global ordering is expensive and often unnecessary. This connects time concepts to event-driven architecture and stream processing.
`
    },
    {
      id: "partitioning",
      title: "Partitioning, sharding and hot keys",
      body: `
**Partitioning** divides data or work among machines. A partition key decides where each record lives. Hash partitioning spreads evenly when keys are well distributed; range partitioning supports ordered scans but can concentrate writes in the newest range. The key should match common access patterns and growth expectations.

A **hot key** receives disproportionate traffic and overloads one partition even when the average load looks manageable. A celebrity account, popular product, or current timestamp can create skew. Techniques include salting or splitting hot records, caching reads, or choosing a different distribution, but each changes query and aggregation complexity.

Resharding moves data and traffic as the system grows. Plan how routing metadata changes, how reads behave during migration, and how to verify that no records are lost or duplicated. Consistent hashing can reduce movement when membership changes, but it does not eliminate hotspots or provide free cross-partition queries.

Sharding is an operational commitment, not just a schema option. Before adding it, measure whether a single database can meet the workload with indexes, replicas, and query improvements. Scale the simplest layer that is actually the bottleneck.
`
    },
    {
      id: "queues",
      title: "Queues, delivery semantics and backpressure",
      body: `
A **message queue** lets producers hand work to consumers asynchronously. This can smooth bursts, separate service availability, and support retries. The queue becomes another system with retention, ordering, visibility, and capacity rules. A queued task is not automatically completed; consumers need acknowledgments and failure handling.

At-most-once delivery may lose work but avoids duplicates; at-least-once delivery retries until acknowledged and can duplicate work; exactly-once claims are scoped to a system's transaction boundaries and do not automatically make external side effects exactly once. Make consumers idempotent and record progress where needed.

**Backpressure** prevents producers from overwhelming downstream consumers. Bound queues, control concurrency, reject or defer excess work, and monitor queue age as well as depth. A small queue with old messages may be more concerning than a large queue draining quickly.

Dead-letter queues can isolate repeatedly failing messages, but someone must inspect and replay them safely. Preserve enough context to diagnose the failure without storing unnecessary sensitive payloads. Queue design connects to event streaming in Kafka and to request flows in system design.
`
    },
    {
      id: "transactions-saga",
      title: "Transactions across services: outbox and saga",
      body: `
A database transaction can make several changes atomic within one database. When an application must update a database and publish a message, doing those as two unrelated actions creates a failure gap: the write may commit while the message is lost, or the message may publish before the write fails.

The **transactional outbox** stores the business change and an event record in the same local transaction. A separate publisher delivers the event, usually at least once; consumers deduplicate or handle repeats. This avoids pretending that a database and broker share one atomic transaction.

A **saga** coordinates a long-running business process across services through steps and compensating actions. If a later step fails, the system may cancel or reverse earlier effects where possible. Compensation is not always a perfect undo: a shipped package cannot be unshipped in the same sense as a database row update.

Use a saga when a workflow crosses independent transactional boundaries and eventual completion is acceptable. Define timeouts, retries, compensation, and human escalation. This is more complex than a single transaction, so prefer a simpler design when the domain can keep the operation within one service or database.
`
    },
    {
      id: "distributed-cache",
      title: "Distributed caching and invalidation",
      body: `
A distributed cache stores data outside the application process so multiple instances can reuse it. Redis and Memcached are common examples, but an application can also use a CDN, database buffer cache, or local in-process cache. Each option has different latency, persistence, consistency, and operational characteristics.

A cache-aside pattern checks the cache, loads from the source on a miss, then stores the result for a period. Writes may invalidate or update cached values. **Invalidation** is difficult because many copies and dependent views may exist. TTLs bound staleness but do not guarantee freshness; cache keys must include the dimensions that change a result.

A cache can amplify failure: if it goes down, a database may receive a sudden flood of requests. Use request coalescing, rate limits, circuit breakers, and capacity planning where appropriate. Avoid a stampede when many keys expire together by adding jitter or refreshing proactively.

State which reads can be stale and for how long. A shopping catalog may tolerate brief staleness; access permissions may not. Caching is an optimization with a consistency contract, not a free replacement for designing the source of truth.
`
    },
    {
      id: "observability",
      title: "Observability and graceful degradation",
      body: `
Observability helps infer system behavior from outputs. **Logs** record discrete events, **metrics** summarize values over time, and **traces** connect a request across components. Use shared correlation identifiers and useful dimensions, but avoid high-cardinality metrics and sensitive data in logs.

Set service-level indicators that reflect user outcomes, such as successful request rate, latency percentiles, and queue age. An alert should identify a condition that needs action, not merely a normal fluctuation. Runbooks should explain safe diagnosis and recovery steps.

Graceful degradation means preserving useful functionality when a dependency fails. A feed may serve cached content while search is down; a payment service should not silently mark an unconfirmed charge successful. Define which features are critical and which can be delayed or disabled.

Reliability requires capacity and failure budgets. Retries can help one request and harm the system as a whole; circuit breakers can stop repeated calls to a failing dependency while it recovers. Monitor recovery as well as failure, and design dashboards around questions operators need to answer during an incident.
`
    },
    {
      id: "failure-testing",
      title: "Test distributed behavior safely",
      body: `
Distributed behavior should be tested at multiple levels. Unit tests verify local logic; integration tests exercise real boundaries such as a database or broker; end-to-end tests confirm critical workflows. Simulators and fault-injection tools can test delays, dropped connections, process restarts, and partitions in an isolated environment.

Chaos engineering is a controlled practice: define a hypothesis, limit the blast radius, notify owners, observe system behavior, and stop if safety conditions are breached. It is not randomly breaking production for entertainment. Start in local, staging, or a narrowly scoped production environment with explicit approval and recovery controls.

Test duplicate delivery, out-of-order messages, timeout after commit, replica lag, and dependency unavailability. Verify user-visible behavior and data invariants, not only that a process stayed alive. Test restoration from backups and failover procedures before an incident forces the first attempt.

A useful failure test has a clear expected result: for example, a write either becomes visible once or reports an uncertain state that can be reconciled. Record what you learned, adjust monitoring and runbooks, and repeat after architecture changes. These practices turn abstract distributed-systems theory into operational confidence.
`
    }
  ],
  quiz: [
    { q: "What does a network timeout prove?", choices: ["Only that the caller did not receive a response before its deadline.", "That the remote operation definitely did not happen.", "That the server is permanently down.", "That the database rolled back."], answer: 0, explain: "The remote service may still be processing or may already have committed the operation." },
    { q: "Why make an operation idempotent?", choices: ["So repeating it has the same intended effect and can be retried safely.", "So it never needs authentication.", "So it executes on one machine only.", "So it cannot fail."], answer: 0, explain: "Idempotency helps handle retries after uncertain outcomes without duplicating side effects." },
    { q: "What is the CAP trade-off about?", choices: ["During a network partition, strong consistency and availability cannot both be guaranteed for all operations under the model.", "Every system must permanently choose exactly two of three features.", "A healthy network cannot support both consistency and availability.", "It compares CPU, RAM, and disk."], answer: 0, explain: "CAP is specifically about behavior during partitions; real systems also make latency and recovery trade-offs." },
    { q: "What is a key difference between replication and backup?", choices: ["Replication supports copies for availability; a backup preserves recoverable historical state.", "They are exact synonyms.", "Backups always update synchronously.", "Replication prevents accidental deletion."], answer: 0, explain: "Deletion or corruption can replicate; backups need independent retention and tested restore." },
    { q: "What is a quorum used for?", choices: ["A sufficiently large group of replicas whose overlap helps prevent conflicting decisions.", "A cache expiry time.", "An HTTP status code.", "A password hashing cost."], answer: 0, explain: "Quorum intersection is part of many protocols for consistent decisions." },
    { q: "Why are wall clocks insufficient for ordering all distributed events?", choices: ["Clocks drift and events may be concurrent; timestamps do not prove causality.", "Wall clocks never display dates.", "Every machine uses the same clock.", "Timestamps encrypt messages."], answer: 0, explain: "Logical clocks and explicit ordering rules are needed for causal or protocol ordering." },
    { q: "What is a hot key?", choices: ["A partition key receiving disproportionate traffic and becoming a bottleneck.", "A key encrypted with TLS.", "A stale backup.", "A database schema migration."], answer: 0, explain: "Skew can overload one partition even when average cluster utilization looks low." },
    { q: "What is at-least-once delivery likely to require from consumers?", choices: ["Idempotency or deduplication because messages can be processed more than once.", "No acknowledgments.", "A global lock.", "Every message to be secret."], answer: 0, explain: "Retries improve delivery likelihood but can produce duplicates." },
    { q: "What problem does the transactional outbox address?", choices: ["A database update and event publish failing independently.", "A slow CSS rendering issue.", "A missing password salt.", "A conflict in Git."], answer: 0, explain: "Storing the business change and outbox record in one local transaction closes the dual-write gap." },
    { q: "What is a saga?", choices: ["A long-running workflow across services using steps and compensating actions.", "A single in-memory function call.", "A type of cache key.", "A certificate authority."], answer: 0, explain: "Sagas coordinate progress across transactional boundaries; compensation may not be a perfect undo." },
    { q: "What can happen when a distributed cache fails?", choices: ["The source database can receive a sudden surge of traffic.", "The application becomes strongly consistent automatically.", "Every cached value is deleted from backups.", "The network stops partitioning."], answer: 0, explain: "Fallback traffic can overwhelm a source store; use capacity controls and graceful failure." },
    { q: "What makes chaos testing responsible?", choices: ["A defined hypothesis, controlled blast radius, safety checks, and recovery plan.", "Randomly disrupting production with no notice.", "Removing monitoring to avoid noise.", "Testing only during an outage."], answer: 0, explain: "Controlled experiments should be authorized, observable, and stoppable." }
  ],
  cards: [
    { id: "distributed", front: "What changes when a function call crosses a network?", back: "It can be delayed, lost, duplicated, reordered, or answered after a timeout; components fail independently." },
    { id: "timeout", front: "What does a timeout tell the caller?", back: "The caller did not receive a response before its deadline; it does not prove the remote operation failed." },
    { id: "retry", front: "What makes retries safer?", back: "Bounded attempts, backoff with jitter, retry budgets, and idempotent operations or deduplication." },
    { id: "cap", front: "What does CAP say during a partition?", back: "A system must trade strong consistency against availability for affected operations under the formal model." },
    { id: "replica", front: "What is replica lag?", back: "The delay before an update on a primary becomes visible on a replica, allowing stale reads." },
    { id: "backup", front: "Why is replication not a backup?", back: "Accidental deletion or corruption can replicate; backups preserve separately recoverable history." },
    { id: "quorum", front: "What is a quorum?", back: "A group threshold whose overlap with other valid quorums helps prevent conflicting committed decisions." },
    { id: "lamport", front: "Why use logical clocks?", back: "To represent ordering consistent with causality when unsynchronized wall clocks cannot establish event order." },
    { id: "hot-key", front: "What causes a hot partition?", back: "A skewed key distribution sends a disproportionate share of work to one partition." },
    { id: "delivery", front: "At-least-once delivery implies what?", back: "Messages may be duplicated, so consumers should be idempotent or deduplicate." },
    { id: "outbox", front: "What does the transactional outbox solve?", back: "It records a business update and event in one local transaction, then publishes the event separately." },
    { id: "saga", front: "What is a saga?", back: "A multi-step workflow across services with retries and compensating actions for failures." },
    { id: "backpressure", front: "What does backpressure do?", back: "Limits incoming work so producers do not overwhelm downstream consumers or queues." },
    { id: "cache-staleness", front: "What must a cache design state?", back: "Which values may be stale, for how long, and how invalidation or refresh works." },
    { id: "chaos", front: "What is safe chaos testing?", back: "An authorized, controlled failure experiment with a hypothesis, blast-radius limit, monitoring, and stop/recovery plan." }
  ]
});
