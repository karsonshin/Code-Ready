OR.mk('cs', { id: 'app-architecture', order: 121, tag: 'Software development', title: 'Application architecture patterns', minutes: 50,
  blurb: 'Layered, hexagonal and clean architecture, monolith vs microservices, event-driven design, CQRS, domain-driven design, and how to choose and evolve an architecture.',
  s: [
    ['what-arch', 'What architecture is for', `**Architecture** is the set of decisions that are expensive to change later: how the code is divided into parts, how those parts talk, and where data lives. Its goals are practical: let several people work without stepping on each other, let you change one part without breaking others, and let the system meet its **quality attributes** (speed, availability, security, cost).

Two ideas drive almost every pattern below:
- **High cohesion**: things that change together live together.
- **Low coupling**: parts depend on each other as little as possible, and only through small, stable interfaces.

Architecture is a series of **trade-offs**, never a free win. Microservices buy independent deployment and cost network complexity. A layered monolith buys simplicity and costs scaling granularity. A good answer in an interview always names what you give up.

Start from the **requirements that shape the design**: expected load, data size, team size, consistency needs, latency targets, compliance. Then pick the simplest structure that meets them. Most products should begin as a well-organised **monolith**: one deployable unit, clear internal boundaries. Splitting later along those boundaries is far cheaper than guessing boundaries up front.`],
    ['layered', 'Layered (n-tier) architecture', `The classic structure. Code is stacked in layers, and each layer only calls the one below it:

1. **Presentation** (controllers, UI, API handlers): translate requests and responses.
2. **Business / service layer**: the rules of the application.
3. **Data access layer** (repositories): talk to the database.
4. **Database.**

**Why it works:** easy to understand, easy to test each layer, familiar to every developer. Most web frameworks nudge you here (MVC is a layered variant: **Model** holds data and rules, **View** renders, **Controller** handles input).

**Where it hurts:** business rules tend to leak into controllers or SQL; the whole app depends on the database at the bottom, so tests need a database; and a change to a table ripples up through every layer ("shotgun surgery").

**Rules to keep it healthy:**
- Dependencies point **downward only**. A repository must never call a controller.
- The service layer holds the rules; controllers stay thin (parse, call, format).
- Pass **DTOs** (plain data objects) across layer boundaries rather than database entities, so an internal change does not change the API.
- Keep transactions in the service layer, not scattered in controllers.

Variants: 2-tier (client plus database), 3-tier (client, app server, database), and n-tier where services such as caches and queues get their own tier.`],
    ['hex-clean', 'Hexagonal, onion and clean architecture', `These three are close cousins with one idea: **the business logic sits in the centre and depends on nothing; everything else depends on it.** This is the **Dependency Inversion Principle** applied to a whole system.

~~~
 Web / CLI / Queue  ->  [ Application / Use cases ]  <-  Database / Email / Payment API
     (adapters)            [ Domain model ]               (adapters)
~~~

- The **domain** (entities and rules) has no imports from frameworks or databases.
- **Use cases** (application services) orchestrate: "place an order", "cancel a booking".
- The core declares **ports**: interfaces such as ~OrderRepository~ or ~PaymentGateway~.
- **Adapters** implement the ports: a Postgres repository, a Stripe gateway, an HTTP controller. The core never knows which.

**Payoff:** you can test the core with fast in-memory fakes, swap the database or a vendor by writing a new adapter, and keep framework upgrades from touching business rules.

**Cost:** more files, more interfaces, and mapping code between layers. For a small CRUD app this is overkill; for a product with rich rules and a long life it pays for itself.

Rule of thumb: ask "if I replaced the web framework tomorrow, how much code changes?" In a hexagonal design the answer is "only the adapters".`],
    ['mono-micro', 'Monolith, modular monolith and microservices', `| | Monolith | Modular monolith | Microservices |
|---|---|---|---|
| Deployable units | One | One, with strict internal modules | Many, one per service |
| Communication | Function calls | Function calls through module interfaces | Network calls (HTTP, gRPC, messages) |
| Data | One database | One database, tables owned by modules | Database per service |
| Scaling | Whole app together | Whole app together | Each service independently |
| Team fit | Small teams | Mid-size teams | Many teams, independent release cycles |
| Main risk | A big ball of mud | Boundaries erode without discipline | Distributed-system complexity |

**What microservices cost:** network latency and failure on every call, distributed transactions (no cross-service ~COMMIT~), data duplication, versioned contracts, service discovery, tracing across services, and a lot more operational tooling. They solve an **organisational** scaling problem (many teams) more than a technical one.

**When to split:** a module changes at a different rate, scales very differently, needs a different technology, or is owned by a separate team. **When not to:** a small team, an unclear domain, or "because Netflix does".

**Patterns that make microservices workable:** an **API gateway** as the single entry point (routing, auth, rate limiting); **service discovery**; **circuit breakers** and timeouts; **saga** for multi-service workflows (each step has a compensating action instead of a rollback); **strangler fig** to migrate gradually by routing slices of traffic to new services while the old system shrinks.

A **distributed monolith** (services that must be deployed together and share a database) has all the costs and none of the benefits. Avoid it.`],
    ['event-driven', 'Event-driven architecture and messaging', `Instead of calling each other directly, components publish **events** ("OrderPlaced") to a **broker** (Kafka, RabbitMQ, SQS, Pub/Sub), and interested components subscribe.

**Benefits:**
- **Decoupling:** the publisher does not know who listens. Add a new consumer (email, analytics) without touching the order service.
- **Resilience and load levelling:** the queue absorbs bursts; consumers catch up when they recover.
- **Scaling:** add consumers to share the work.

**Costs and traps:**
- **Eventual consistency:** other services see the change a moment later. The UI and the business must be fine with that.
- **At-least-once delivery** is the norm, so consumers must be **idempotent** (handling the same event twice is harmless). Store processed event IDs, or make operations naturally repeatable.
- **Ordering** is guaranteed only within a partition or queue; key messages by entity ID (for example order ID) to keep one entity's events in order.
- **Poison messages** that always fail need a **dead-letter queue** and alerts.
- Debugging flows across services needs tracing and correlation IDs.

**The outbox pattern** solves "update the database and publish an event atomically": write the event into an ~outbox~ table in the **same transaction** as the data change, and a separate relay publishes rows from the outbox. This avoids the dual-write problem where one succeeds and the other fails.

**Event sourcing** goes further: store the **sequence of events** as the source of truth and derive current state by replaying them. You get a full audit log and the ability to rebuild views, at the price of complexity.`],
    ['cqrs', 'CQRS and read models', `**CQRS** (Command Query Responsibility Segregation) separates the model that **changes** data (commands: "ship order") from the model that **reads** it (queries: "show my orders page").

Why split them? Reads and writes often have different needs. Writes need validation and consistency; reads need speed, joins pre-computed, and many shapes (a list, a dashboard, a search box).

~~~
Command -> write model (rules, transactions) -> events -> projector -> read model(s)  <- Query
~~~

- The simple form is just different classes or queries for reading and writing against the same database.
- The full form uses **separate stores**: a normalised relational write database and denormalised read stores (a cache, Elasticsearch, a materialised view) kept up to date from events.

**Trade-offs:** read models are **eventually consistent** with writes, there is more code and more moving parts, and you must handle projection lag in the UI ("your order will appear shortly"). Use it where read and write loads or shapes genuinely differ; avoid it for plain CRUD.

A relative you already know: a **materialised view**, a **read replica**, or a **cache** are all read models in disguise.

Typical combination: CQRS + event-driven messaging + outbox. The write side emits events; projectors update read stores; queries hit the fast stores.`],
    ['ddd', 'Domain-driven design essentials', `**Domain-driven design (DDD)** says: model the software around the business domain, using the language the business uses.

**Strategic ideas (the big picture):**
- **Ubiquitous language:** developers and domain experts use the same terms in conversation and in code. If the business says "policy holder", there is a ~PolicyHolder~ class, not ~User~.
- **Bounded context:** a boundary within which a term has one precise meaning. "Customer" in Billing (a payer with invoices) differs from "Customer" in Support (a person with tickets). Each context has its own model, and often its own service and database.
- **Context map:** how contexts relate (shared kernel, customer/supplier, anti-corruption layer that translates another context's model so it does not leak into yours).

**Tactical building blocks (inside a context):**
- **Entity:** has an identity that persists as it changes (an Order, #1042).
- **Value object:** defined by its values, immutable, no identity (Money, Address, DateRange).
- **Aggregate:** a cluster of entities and values treated as one unit for changes, with a single **root** (Order owns OrderLines). Outside code goes through the root, and one transaction changes one aggregate.
- **Repository:** loads and saves aggregates, hiding persistence.
- **Domain service:** logic that does not belong to a single entity.
- **Domain event:** "something happened" (OrderShipped), named in the past tense.

**When to use:** complicated business rules and a long-lived product. For a simple CRUD admin screen, DDD is ceremony. Bounded contexts are the most useful idea even in small systems: they tell you where to cut microservices.`],
    ['choosing', 'Choosing and evolving an architecture', `**A practical decision path:**
1. List the quality attributes that matter most (and rank them): availability, latency, consistency, security, cost, time to market.
2. Estimate scale: requests per second, data growth, number of engineers.
3. Pick the **simplest** structure that fits: modular monolith first.
4. Define boundaries by business capability, not by technical layer, so each module can later become a service.
5. Record the decision in an **ADR** (architecture decision record): context, options, decision, consequences. Future you will want to know why.

**Cross-cutting concerns** to design early: authentication and authorisation, logging and tracing, configuration and secrets, error handling and retries, feature flags, database migrations.

**Evolve safely:**
- Use **fitness functions** (automated checks such as "no module imports from another module's internals", or "p95 latency under 300 ms") so the architecture does not silently rot.
- Prefer **expand-and-contract** database migrations (add new column, write both, migrate, remove old) so deploys never need downtime.
- Strangle old parts gradually rather than rewriting everything.

**Anti-patterns:** big ball of mud (no structure), golden hammer (using one pattern everywhere), premature microservices, shared database between services, resume-driven design (picking tech to learn it), and distributed monolith.

**Interview structure:** clarify requirements, sketch the components and data flow, call out the trade-offs, then discuss how it would grow and fail. Naming the downside of your own design is what separates strong answers.`]
  ],
  q: [
    ['In a hexagonal (ports and adapters) design, which way do dependencies point?', ['From the domain to the database', 'From adapters toward the domain core', 'Between adapters only', 'There are no rules'], 1, 'The core defines ports; adapters depend on the core and implement them (dependency inversion).'],
    ['What problem does the outbox pattern solve?', ['Slow reads', 'Updating the database and publishing an event atomically', 'Authentication', 'Cache invalidation'], 1, 'The event is written in the same transaction as the data; a relay publishes it later, avoiding dual-write failures.'],
    ['Why must consumers in event-driven systems usually be idempotent?', ['Brokers encrypt messages', 'Delivery is typically at-least-once, so duplicates happen', 'Events are always ordered', 'To save disk space'], 1, 'Retries and redelivery mean the same event can arrive twice.'],
    ['Which is the best first architecture for a new product with a small team and unclear domain?', ['Dozens of microservices', 'A modular monolith', 'Event sourcing everywhere', 'One service per table'], 1, 'Clear internal boundaries with a single deployment is the cheapest to build and later split.'],
    ['What is a bounded context?', ['A database shard', 'A boundary inside which a domain term has one precise meaning', 'A Kubernetes namespace', 'A type of cache'], 1, 'Different contexts may use the same word differently (Customer in Billing vs Support).'],
    ['What does CQRS separate?', ['Frontend from backend', 'The model for changing data from the model for reading it', 'Tests from code', 'Public from private APIs'], 1, 'Commands and queries get their own models, sometimes separate stores.'],
    ['What is a saga?', ['A logging format', 'A sequence of local transactions with compensating actions for failure', 'A caching layer', 'A thread pool'], 1, 'There is no distributed rollback, so each step has an undo (compensation).'],
    ['Which is a sign of a distributed monolith?', ['Services deploy independently', 'Services share a database and must be released together', 'Each service owns its data', 'An API gateway exists'], 1, 'It has the cost of distribution without independence.'],
    ['In layered architecture, which dependency direction is healthy?', ['Data layer calls controllers', 'Higher layers call lower layers only', 'Layers call each other freely', 'Controllers hold the business rules'], 1, 'Dependencies flow downward; controllers stay thin.'],
    ['What is an ADR used for?', ['Automatic deployment', 'Recording an architecture decision, its context and consequences', 'Database replication', 'Load testing'], 1, 'It preserves the reasoning behind a decision for future engineers.']
  ],
  c: [
    ['arch-coh', 'Cohesion vs coupling?', 'Cohesion: related things stay together. Coupling: how much parts depend on each other. Aim for high cohesion, low coupling.'],
    ['arch-layer', 'Classic layers?', 'Presentation, business/service, data access, database. Dependencies point downward only.'],
    ['arch-mvc', 'What is MVC?', 'Model (data and rules), View (rendering), Controller (handles input and coordinates). A layered presentation pattern.'],
    ['arch-hex', 'Ports and adapters?', 'The core defines ports (interfaces). Adapters (database, web, vendors) implement them. The core depends on nothing external.'],
    ['arch-mono', 'When prefer a monolith?', 'Small team, unclear domain, early product. Keep it modular so it can be split later.'],
    ['arch-micro', 'Main cost of microservices?', 'Distributed-system complexity: network failures, no cross-service transactions, versioned contracts, heavy operations tooling.'],
    ['arch-gw', 'What does an API gateway do?', 'Single entry point: routing, authentication, rate limiting, and request aggregation for many services.'],
    ['arch-saga', 'What is a saga?', 'A multi-service workflow made of local transactions, each with a compensating action to undo it on failure.'],
    ['arch-strangler', 'Strangler fig migration?', 'Route slices of traffic to new components while the old system shrinks, instead of a risky big-bang rewrite.'],
    ['arch-outbox', 'Outbox pattern?', 'Write the event to an outbox table in the same transaction as the data; a relay publishes it. Avoids dual-write inconsistency.'],
    ['arch-dlq', 'Dead-letter queue?', 'Holds messages that keep failing so they do not block the queue and can be inspected.'],
    ['arch-cqrs', 'CQRS in one line?', 'Different models for commands (writes) and queries (reads), often with separate read stores that are eventually consistent.'],
    ['arch-es', 'Event sourcing?', 'Store the sequence of events as truth and rebuild state by replaying them: full audit trail, more complexity.'],
    ['arch-agg', 'DDD aggregate?', 'A cluster of entities and values changed as one unit through a single root; one transaction per aggregate.'],
    ['arch-vo', 'Value object vs entity?', 'Entity has identity that persists as it changes. Value object is immutable and defined by its values.'],
    ['arch-acl', 'Anti-corruption layer?', 'A translator that stops another system’s model from leaking into yours.']
  ]
});
