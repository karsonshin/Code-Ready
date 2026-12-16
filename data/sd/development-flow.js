/* Offer Ready: choices for the interactive end-to-end application development simulator. */
(function () {
  var OR = (window.OR = window.OR || {}), SD = (OR.sd = OR.sd || {});
  SD.developmentFlow = {
    title: 'End-to-end application development flow',
    nodes: [
      { id: 'requirements', x: 40, y: 70, stage: 'PLAN', title: 'Requirements', why: 'Define users, core actions, success measures, privacy, latency, availability, and what is deliberately out of scope before choosing tools.',
        choices: [
          { id: 'product-brief', label: 'User stories + success measures', definition: 'Describe a user goal, observable acceptance criteria, and a measurable outcome such as task completion or p95 latency.', goodFor: 'Most products; makes design choices trace back to user value.', tradeoffs: ['Takes discovery time, but prevents building infrastructure for an undefined problem.'] },
          { id: 'service-level', label: 'SLO-first requirements', definition: 'Specify service-level indicators and objectives for availability, latency, durability, and recovery before implementation.', goodFor: 'Services where reliability and operational cost are central.', tradeoffs: ['Targets must be realistic and measured from the user perspective.'] }
        ] },
      { id: 'source', x: 280, y: 70, stage: 'BUILD', title: 'Source control', why: 'Version code and configuration, collaborate through review, and retain an auditable history. Never commit credentials or personal data.',
        choices: [
          { id: 'github', label: 'GitHub · Git repositories', definition: 'Hosted Git repositories, pull requests, access controls, and an ecosystem of development tools.', goodFor: 'Teams using GitHub for collaboration and code review.', tradeoffs: ['Repository permissions and automation tokens still need least privilege.'] },
          { id: 'gitlab', label: 'GitLab · Git + DevSecOps', definition: 'Git repository hosting with integrated review, automation, and security workflows.', goodFor: 'Teams that prefer an integrated platform or self-managed deployment.', tradeoffs: ['A self-managed instance adds upgrades, backups, and operations.'] },
          { id: 'local-git', label: 'Git · self-hosted remote', definition: 'Git locally with a remote forge or organization-managed service.', goodFor: 'Learning Git concepts independent of one hosted provider.', tradeoffs: ['The team owns remote hosting, access, and recovery decisions.'] }
        ] },
      { id: 'checks', x: 520, y: 70, stage: 'VERIFY', title: 'Tests + security checks', why: 'Catch regressions and unsafe changes before release. Combine fast tests with a small number of realistic integration and end-to-end checks.',
        choices: [
          { id: 'balanced-checks', label: 'Tests + dependency/secret scans', definition: 'Run formatting, unit and integration tests, targeted browser checks, and automated dependency and secret checks.', goodFor: 'A practical baseline for most software teams.', tradeoffs: ['Scanners have false positives and cannot prove that software is safe.'] },
          { id: 'compliance-gates', label: 'Signed builds + policy gates', definition: 'Add artifact provenance, reviewed security policies, and release approvals to the baseline checks.', goodFor: 'Regulated or high-impact services with formal change controls.', tradeoffs: ['More gates add maintenance and can slow emergency fixes if poorly designed.'] },
          { id: 'smoke-only', label: 'Smoke checks only', definition: 'Run a minimal build and one health check before release.', goodFor: 'A disposable prototype with no sensitive users or data.', tradeoffs: ['Weak protection against regressions; do not treat it as a production-quality gate.'] }
        ] },
      { id: 'pipeline', x: 760, y: 70, stage: 'AUTOMATE', title: 'CI/CD pipeline', why: 'Build one versioned artifact, run repeatable checks, and promote that same artifact through environments with a controlled release.',
        choices: [
          { id: 'github-actions', label: 'GitHub Actions', definition: 'Workflow automation associated with repository events, runners, and reusable actions.', goodFor: 'Projects already hosted on GitHub.', tradeoffs: ['Pin and review third-party actions; scope workflow permissions and secrets.'] },
          { id: 'gitlab-ci', label: 'GitLab CI', definition: 'Pipeline jobs described in repository configuration and executed by GitLab runners.', goodFor: 'GitLab-hosted projects or organizations using its integrated pipelines.', tradeoffs: ['Runner isolation, secrets, and capacity remain operational responsibilities.'] },
          { id: 'jenkins', label: 'Jenkins', definition: 'Extensible automation server with a broad plugin ecosystem.', goodFor: 'Teams needing self-managed workflows or integrating legacy systems.', tradeoffs: ['The team owns plugin updates, access controls, availability, and backups.'] }
        ] },
      { id: 'iac', x: 1000, y: 70, stage: 'PROVISION', title: 'Infrastructure as code', why: 'Describe infrastructure as reviewable configuration so environments can be repeated, diffed, and changed through a controlled workflow.',
        choices: [
          { id: 'terraform', label: 'Terraform / OpenTofu', definition: 'Declarative infrastructure tools that compare desired configuration with provider-managed state and propose changes.', goodFor: 'Multi-resource or multi-provider infrastructure managed as code.', tradeoffs: ['Protect state files, review plans, and understand provider-specific behavior.'] },
          { id: 'pulumi', label: 'Pulumi', definition: 'Infrastructure definitions written with general-purpose programming languages and provider libraries.', goodFor: 'Teams that want familiar language features and reusable abstractions.', tradeoffs: ['Abstractions can hide resource changes; inspect previews and state carefully.'] },
          { id: 'cloudformation', label: 'CloudFormation', definition: 'AWS-native declarative infrastructure templates and deployment stacks.', goodFor: 'AWS-focused infrastructure using provider-native integrations.', tradeoffs: ['Provider coupling is intentional; template and stack behavior need review.'] },
          { id: 'manual-iac', label: 'Manual console changes', definition: 'Create or modify resources directly through provider dashboards.', goodFor: 'A short-lived learning sandbox with no important state.', tradeoffs: ['Drift, irreproducibility, and missed review make this a poor production default.'] }
        ] },
      { id: 'release', x: 1240, y: 70, stage: 'RELEASE', title: 'Deployment strategy', why: 'Release the tested artifact gradually, observe health, and preserve a safe rollback or forward-fix path.',
        choices: [
          { id: 'rolling', label: 'Rolling release', definition: 'Replace instances in batches while old and new versions coexist temporarily.', goodFor: 'Stateless services with backward-compatible APIs and schemas.', tradeoffs: ['Mixed versions require compatible database migrations and protocols.'] },
          { id: 'blue-green', label: 'Blue/green switch', definition: 'Run old and new environments side by side, then switch traffic after checks.', goodFor: 'Fast rollback when duplicate capacity and data compatibility are affordable.', tradeoffs: ['Can temporarily require near-double capacity; state changes still need care.'] },
          { id: 'canary', label: 'Canary traffic', definition: 'Send a small share of production traffic to the new version and expand if health stays within limits.', goodFor: 'Services with meaningful telemetry and gradual traffic controls.', tradeoffs: ['Needs reliable metrics and a clear automatic or human stop condition.'] }
        ] },
      { id: 'client', x: 40, y: 255, stage: 'REQUEST', title: 'Client application', why: 'The client presents the experience and sends requests. It is not a trusted authority for permissions or sensitive business rules.',
        choices: [
          { id: 'browser-client', label: 'Browser · HTML/CSS/JS', definition: 'A browser-rendered interface using semantic documents, client-side behavior, and network APIs.', goodFor: 'Broad access without installing an application.', tradeoffs: ['Support accessibility, browser compatibility, and untrusted client input.'] },
          { id: 'mobile-client', label: 'Native mobile app', definition: 'An installed iOS or Android application communicating with backend APIs.', goodFor: 'Device capabilities, offline interaction, or app-store distribution.', tradeoffs: ['The backend must still validate requests; releases depend on app distribution.'] },
          { id: 'api-client', label: 'CLI / service client', definition: 'A command-line tool or another service invoking a documented API.', goodFor: 'Automation, internal tools, and machine-to-machine workflows.', tradeoffs: ['Identity, token scope, retries, and versioned API contracts matter.'] }
        ] },
      { id: 'edge', x: 280, y: 255, stage: 'EDGE', title: 'DNS + CDN + WAF', why: 'DNS locates a service; a CDN can serve static copies near users; a web application firewall applies managed request rules at an edge.',
        choices: [
          { id: 'cloudflare-edge', label: 'Cloudflare · DNS/CDN/WAF', definition: 'A managed edge network combining DNS, content delivery, and configurable request filtering.', goodFor: 'Globally distributed static assets and common edge protections.', tradeoffs: ['Review cache keys, origin protection, and false-positive rules.'] },
          { id: 'aws-edge', label: 'CloudFront + AWS WAF', definition: 'AWS content delivery and managed web request filtering integrated with AWS origins.', goodFor: 'AWS-hosted applications needing provider-integrated edge services.', tradeoffs: ['Configuration, origin access, and caching policy remain your responsibility.'] },
          { id: 'private-edge', label: 'Private / direct ingress', definition: 'A restricted internal service or small prototype without a public CDN layer.', goodFor: 'Private development environments and low-traffic internal tools.', tradeoffs: ['A public service still needs deliberate DNS, TLS, abuse, and availability controls.'] }
        ] },
      { id: 'gateway', x: 520, y: 255, stage: 'ROUTE', title: 'API gateway / load balancer', why: 'Accepts or routes requests to application instances, can terminate TLS, and may apply rate limits, routing, or request-size policies.',
        choices: [
          { id: 'managed-gateway', label: 'Managed API gateway', definition: 'A provider-managed entry point for API routing, authentication integration, quotas, and request policies.', goodFor: 'Public or multi-service APIs needing a managed boundary.', tradeoffs: ['Pricing, limits, and provider-specific configuration need review.'] },
          { id: 'proxy-lb', label: 'Nginx / Envoy + load balancer', definition: 'A reverse proxy routes requests to healthy application instances and can apply transport policies.', goodFor: 'Container or VM deployments with explicit routing needs.', tradeoffs: ['The team configures, patches, and monitors proxy behavior.'] },
          { id: 'direct-app', label: 'Direct app endpoint', definition: 'A simple application endpoint with no separate gateway layer.', goodFor: 'A small private app where a managed platform already handles ingress.', tradeoffs: ['Do not expose an unmanaged development server directly to the internet.'] }
        ] },
      { id: 'identity', x: 760, y: 255, stage: 'IDENTITY', title: 'Authentication + authorization', why: 'Authenticate the caller and authorize each operation against the requested resource. A logged-in user is not automatically allowed to access every record.',
        choices: [
          { id: 'managed-oidc', label: 'Managed OIDC identity', definition: 'An established identity provider handles sign-in and issues tokens or sessions using documented standards.', goodFor: 'User accounts, federated login, and teams without a dedicated identity platform.', tradeoffs: ['Configure redirect URIs, token validation, account recovery, and least privilege correctly.'] },
          { id: 'self-hosted-oidc', label: 'Self-hosted identity service', definition: 'The organization operates an OIDC-compatible identity provider and its lifecycle.', goodFor: 'Specific residency, customization, or operational requirements.', tradeoffs: ['Patching, recovery, availability, and secure configuration become your responsibility.'] },
          { id: 'service-identity', label: 'Workload identity / scoped API token', definition: 'A service authenticates to another service using a narrowly scoped, preferably short-lived credential.', goodFor: 'Service-to-service calls and automation.', tradeoffs: ['Do not put long-lived privileged tokens in browser code or source control.'] }
        ] },
      { id: 'runtime', x: 1000, y: 255, stage: 'COMPUTE', title: 'Application hosting', why: 'Runs application code. Choose the simplest compute platform that meets runtime, scaling, networking, and operational requirements.',
        choices: [
          { id: 'managed-platform', label: 'Managed app hosting · PaaS', definition: 'A platform builds or runs an application while managing much of the host and deployment machinery.', goodFor: 'Student projects, prototypes, and conventional web services.', tradeoffs: ['Less infrastructure control; inspect limits, data location, and exit path.'] },
          { id: 'managed-containers', label: 'Containers · ECS / Cloud Run', definition: 'A managed container service runs packaged application images without requiring you to manage a full Kubernetes control plane.', goodFor: 'Services needing container consistency with a smaller operations burden.', tradeoffs: ['Platform networking, scaling limits, and deployment semantics differ.'] },
          { id: 'kubernetes', label: 'Kubernetes · EKS / GKE / AKS', definition: 'A container orchestration platform schedules workloads and reconciles declared cluster state.', goodFor: 'Organizations with platform expertise and requirements for orchestration flexibility.', tradeoffs: ['Cluster upgrades, access, networking, observability, and on-call ownership add substantial work.'] },
          { id: 'serverless', label: 'Serverless functions · Lambda', definition: 'A provider runs short-lived functions in response to events and manages much of the underlying capacity.', goodFor: 'Event-driven tasks, bursty workloads, and small request handlers.', tradeoffs: ['Execution limits, cold starts, state, vendor integration, and observability shape the design.'] },
          { id: 'virtual-machines', label: 'Virtual machines', definition: 'A team manages operating-system instances and deploys processes or containers onto them.', goodFor: 'Legacy software, specialized OS control, or predictable long-running workloads.', tradeoffs: ['Patching, scaling, host hardening, and capacity planning remain explicit work.'] }
        ] },
      { id: 'cache', x: 1240, y: 255, stage: 'READ PATH', title: 'Cache', why: 'Stores a temporary copy to reduce repeated computation or source-database reads. Define freshness and invalidation behavior before relying on it.',
        choices: [
          { id: 'no-cache', label: 'No cache initially', definition: 'Read from the primary data source until measurements show a repeated-read bottleneck.', goodFor: 'Small applications and correctness-sensitive data without a proven cache need.', tradeoffs: ['The database handles the full read load; measure before scaling.'] },
          { id: 'redis', label: 'Redis / managed Redis', definition: 'An in-memory key-value service commonly used for short-lived cached values, counters, and coordination primitives.', goodFor: 'Repeated reads where bounded staleness is acceptable.', tradeoffs: ['Invalidation, memory limits, eviction, and cache-outage behavior need explicit design.'] },
          { id: 'edge-cache', label: 'CDN cache for public content', definition: 'Caches public, cacheable responses near users according to HTTP freshness rules.', goodFor: 'Static assets and public content that can be shared safely.', tradeoffs: ['Personalized responses must not leak between users through a shared cache.'] }
        ] },
      { id: 'database', x: 1000, y: 435, stage: 'SOURCE OF TRUTH', title: 'Primary database', why: 'Stores durable application state. Choose from access patterns, consistency needs, data shape, operations, and team capability—not popularity.',
        choices: [
          { id: 'postgres', label: 'PostgreSQL · relational SQL', definition: 'A relational database with transactions, constraints, joins, indexes, and a broad extension ecosystem.', goodFor: 'Most structured application data and workflows needing relational integrity.', tradeoffs: ['Design indexes and query patterns; high-scale partitioning needs planning.'] },
          { id: 'dynamodb', label: 'DynamoDB · managed key-value/document', definition: 'A managed NoSQL database optimized around declared keys and access patterns.', goodFor: 'Predictable key-based access, high scale, and managed operations.', tradeoffs: ['Model queries first; ad hoc joins and scans are not its strength.'] },
          { id: 'mongodb', label: 'MongoDB · document database', definition: 'A document-oriented database that stores related fields together in flexible records.', goodFor: 'Document-shaped data and access patterns that fit aggregate reads and writes.', tradeoffs: ['Validate schemas and carefully handle relationships and cross-document transactions.'] },
          { id: 'managed-sql', label: 'Managed SQL · RDS / Cloud SQL', definition: 'A provider-operated relational database service with managed backups and maintenance options.', goodFor: 'Teams wanting SQL behavior without operating database hosts directly.', tradeoffs: ['Availability, replicas, backups, and maintenance windows still need configuration.'] }
        ] },
      { id: 'queue', x: 760, y: 435, stage: 'ASYNC', title: 'Message queue / event log', why: 'Decouples work that can happen later. Delivery, ordering, retention, retries, and duplicate handling are part of the application contract.',
        choices: [
          { id: 'no-queue', label: 'Synchronous only', definition: 'Complete required work in the request path without a separate broker.', goodFor: 'Simple workflows where latency and dependency coupling are acceptable.', tradeoffs: ['Slow downstream work delays the user and makes dependencies part of availability.'] },
          { id: 'sqs', label: 'Amazon SQS · managed queue', definition: 'A managed work queue with visibility timeouts, retries, and delivery semantics that consumers must handle.', goodFor: 'Background jobs and decoupling within AWS.', tradeoffs: ['Messages may be delivered more than once; consumers should be idempotent.'] },
          { id: 'kafka', label: 'Kafka · durable event log', definition: 'A partitioned, retained event log supporting replay and independent consumer groups.', goodFor: 'High-throughput event streams and multiple consumers needing retained history.', tradeoffs: ['Partitioning, offsets, retention, and operations add complexity.'] },
          { id: 'rabbitmq', label: 'RabbitMQ · message broker', definition: 'A broker with queues, routing, acknowledgments, and flexible messaging patterns.', goodFor: 'Task queues and routing patterns that fit broker semantics.', tradeoffs: ['Consumers must handle acknowledgments, redelivery, and broker capacity.'] }
        ] },
      { id: 'worker', x: 520, y: 435, stage: 'BACKGROUND', title: 'Worker process', why: 'Consumes queued work outside the request path. Bound concurrency, make handlers safe to repeat, and monitor failures and queue age.',
        choices: [
          { id: 'container-worker', label: 'Container worker service', definition: 'A long-running worker process deployed with the same container platform as the API.', goodFor: 'Steady background work and shared application libraries.', tradeoffs: ['Scale worker concurrency against database and downstream capacity.'] },
          { id: 'function-worker', label: 'Event-triggered function', definition: 'A serverless handler runs when a queue or event source delivers work.', goodFor: 'Bursty tasks with bounded execution time and provider-managed scaling.', tradeoffs: ['Concurrency limits, retries, and duplicate delivery can amplify downstream load.'] },
          { id: 'k8s-worker', label: 'Kubernetes worker deployment', definition: 'A worker workload is scheduled and scaled through Kubernetes controllers.', goodFor: 'Organizations already operating Kubernetes and custom scheduling needs.', tradeoffs: ['Use only when the team can own cluster operations and workload policies.'] }
        ] },
      { id: 'object-storage', x: 280, y: 435, stage: 'FILES', title: 'Object storage', why: 'Stores large unstructured files separately from transactional database rows. The application stores metadata and controlled references.',
        choices: [
          { id: 's3-compatible', label: 'S3 / GCS / Azure Blob', definition: 'Durable object storage for uploads, exports, media, and backups, accessed through provider APIs.', goodFor: 'Large files and static assets that do not need relational queries.', tradeoffs: ['Use scoped access, lifecycle policies, encryption, and safe upload validation.'] },
          { id: 'database-files', label: 'Small files in database', definition: 'Store a small binary payload alongside a record when atomicity and size make that appropriate.', goodFor: 'Small bounded objects tightly coupled to a transaction.', tradeoffs: ['Large files can bloat backups and slow database operations; set size limits.'] }
        ] },
      { id: 'secrets', x: 40, y: 435, stage: 'SECRETS', title: 'Secrets + key management', why: 'Protect credentials and encryption keys, scope access, rotate them, and keep them out of source, browser bundles, and logs.',
        choices: [
          { id: 'cloud-secrets', label: 'Cloud secret manager + KMS', definition: 'Provider services store secrets and manage cryptographic keys with access policies and audit events.', goodFor: 'Applications already hosted in a public cloud.', tradeoffs: ['Identity policies, rotation, recovery, and per-operation costs need planning.'] },
          { id: 'vault', label: 'HashiCorp Vault', definition: 'A secret-management platform that can issue, store, and rotate credentials under configured policies.', goodFor: 'Teams needing a cross-platform secrets control plane.', tradeoffs: ['The Vault service itself needs availability, upgrades, unsealing, and backups.'] },
          { id: 'platform-secrets', label: 'Platform-injected secrets', definition: 'A hosting platform injects protected configuration into an application at runtime.', goodFor: 'Small deployments using a trusted managed host.', tradeoffs: ['Limit who can read deployment settings; never expose secrets to client-side code.'] }
        ] },
      { id: 'model-provider', x: 760, y: 615, stage: 'AI SERVICE', title: 'Model provider', why: 'An AI feature may call a hosted model API or operate a model itself. Treat prompts and outputs as data crossing a trust boundary; control access, cost, latency, and fallback behavior.',
        choices: [
          { id: 'hosted-model-api', label: 'Hosted model API', definition: 'A provider operates the model and exposes inference through an authenticated network API.', goodFor: 'Teams that want to prototype or ship AI features without operating accelerators and model-serving infrastructure.', tradeoffs: ['Review data handling, retention, regional availability, quotas, model changes, latency, and per-token cost.'] },
          { id: 'self-hosted-model', label: 'Self-hosted model service', definition: 'The team serves an open-weight or custom model on infrastructure it controls.', goodFor: 'Specific data, customization, throughput, or deployment constraints when the team can operate the full stack.', tradeoffs: ['GPU capacity, model updates, security, evaluation, monitoring, and reliability become team responsibilities.'] },
          { id: 'no-model', label: 'No AI dependency', definition: 'Use deterministic application logic or a non-AI service instead of a model call.', goodFor: 'Tasks with clear rules or where a model adds no measurable user value.', tradeoffs: ['Do not add a probabilistic component where a simpler, testable solution works better.'] }
        ] },
      { id: 'observability', x: 520, y: 615, stage: 'OPERATE', title: 'Logs + metrics + traces', why: 'Show whether users are succeeding and help locate failures across services. Instrument outcomes without collecting secrets or unnecessary personal data.',
        choices: [
          { id: 'otel-stack', label: 'OpenTelemetry + Prometheus/Grafana', definition: 'OpenTelemetry instruments and exports traces, metrics, and logs; Prometheus and Grafana are common collection and visualization tools.', goodFor: 'Portable instrumentation and teams comfortable operating monitoring components.', tradeoffs: ['Storage, alert quality, retention, and dashboard maintenance are ongoing work.'] },
          { id: 'cloud-observability', label: 'Cloud-native monitoring', definition: 'Provider monitoring integrates metrics, logs, traces, and alerting with cloud resources.', goodFor: 'A cloud-centric stack seeking less monitoring infrastructure to operate.', tradeoffs: ['Cross-provider visibility and data-retention costs need review.'] },
          { id: 'hosted-observability', label: 'Hosted observability platform', definition: 'A managed vendor ingests telemetry and provides search, dashboards, traces, and alerts.', goodFor: 'Teams preferring a managed experience and fast onboarding.', tradeoffs: ['Control sensitive data, ingest volume, retention, and recurring cost.'] }
        ] },
      { id: 'backup', x: 1240, y: 435, stage: 'RECOVER', title: 'Backups + restore drills', why: 'Protect against deletion, corruption, and some service failures. A backup is only useful when it can be restored within the required time.',
        choices: [
          { id: 'pitr', label: 'Automated snapshots + point-in-time recovery', definition: 'Provider backups plus transaction-log history allow recovery to a selected point within a retention window.', goodFor: 'Most production databases with defined recovery objectives.', tradeoffs: ['Check retention, access separation, restore duration, and regional failure coverage.'] },
          { id: 'cross-region', label: 'Independent cross-region backup', definition: 'A separate backup copy is stored in another failure domain with restricted write access.', goodFor: 'High-impact data and regional disaster-recovery requirements.', tradeoffs: ['Costs more and needs encryption-key recovery and regular restore tests.'] },
          { id: 'no-backup', label: 'No independent backup', definition: 'Rely on the primary database and its replicas without a separate recovery copy.', goodFor: 'Disposable local experiments only.', tradeoffs: ['A mistake or corruption can be permanent; unsuitable for important user data.'] }
        ] }
    ],
    edges: [
      { from: 'requirements', to: 'source', label: 'scope', type: 'delivery' },
      { from: 'source', to: 'checks', label: 'change', type: 'delivery' },
      { from: 'checks', to: 'pipeline', label: 'pass', type: 'delivery' },
      { from: 'pipeline', to: 'iac', label: 'plan', type: 'delivery' },
      { from: 'iac', to: 'release', label: 'provision', type: 'delivery' },
      { from: 'release', to: 'runtime', label: 'deploy', type: 'delivery' },
      { from: 'client', to: 'edge', label: 'request', type: 'request' },
      { from: 'client', to: 'gateway', label: 'private ingress', type: 'alternative' },
      { from: 'client', to: 'runtime', label: 'private app', type: 'alternative' },
      { from: 'edge', to: 'gateway', label: 'route', type: 'request' },
      { from: 'edge', to: 'runtime', label: 'direct ingress', type: 'alternative' },
      { from: 'gateway', to: 'identity', label: 'verify', type: 'request' },
      { from: 'identity', to: 'runtime', label: 'authorized', type: 'request' },
      { from: 'gateway', to: 'runtime', label: 'app auth', type: 'alternative' },
      { from: 'runtime', to: 'cache', label: 'read', type: 'request' },
      { from: 'cache', to: 'database', label: 'miss / write', type: 'request' },
      { from: 'runtime', to: 'database', label: 'direct read / write', type: 'alternative' },
      { from: 'runtime', to: 'queue', label: 'enqueue', type: 'async' },
      { from: 'queue', to: 'worker', label: 'deliver', type: 'async' },
      { from: 'worker', to: 'database', label: 'update', type: 'async' },
      { from: 'runtime', to: 'object-storage', label: 'file', type: 'request' },
      { from: 'runtime', to: 'model-provider', label: 'inference', type: 'request' },
      { from: 'model-provider', to: 'observability', label: 'telemetry', type: 'observe' },
      { from: 'secrets', to: 'runtime', label: 'credentials', type: 'control' },
      { from: 'database', to: 'backup', label: 'recoverable copy', type: 'control' },
      { from: 'backup', to: 'observability', label: 'restore verified', type: 'control' },
      { from: 'gateway', to: 'observability', label: 'telemetry', type: 'observe' },
      { from: 'runtime', to: 'observability', label: 'telemetry', type: 'observe' },
      { from: 'worker', to: 'observability', label: 'telemetry', type: 'observe' },
      { from: 'database', to: 'observability', label: 'telemetry', type: 'observe' },
      { from: 'observability', to: 'requirements', label: 'learn + improve', type: 'feedback' }
    ],
    profiles: [
      { id: 'web-app', label: 'Web app', description: 'A user opens a page, signs in, and reads or changes application data.' },
      { id: 'storefront', label: 'Storefront', description: 'A buyer browses products and checks out; writes need clear idempotency and payment reconciliation.' },
      { id: 'media', label: 'Media upload', description: 'A user uploads a large file; object storage and asynchronous processing keep the request path short.' },
      { id: 'ai-assistant', label: 'AI assistant', description: 'A user sends a prompt; validate identity and data access, call a model service, and handle latency, privacy, and untrusted output.' }
    ],
    scenarios: [
      { id: 'normal', label: 'Typical request', path: ['client', 'edge', 'gateway', 'identity', 'runtime', 'cache', 'database'], note: 'Follow a request from the client to the authorized application, then to the selected cache and primary data store. A cache miss or a write reaches the database; a cache hit may return earlier.' },
      { id: 'traffic-spike', label: 'Traffic spike', path: ['client', 'edge', 'gateway', 'identity', 'runtime', 'cache', 'database', 'observability'], note: 'The edge can absorb cacheable public traffic, but dynamic requests still reach the service. Check autoscaling limits, database capacity, cache stampedes, and rate limits; scale the measured bottleneck rather than adding every component.' },
      { id: 'database-outage', label: 'Database unavailable', path: ['client', 'edge', 'gateway', 'identity', 'runtime', 'cache', 'database', 'observability'], note: 'A cache may serve limited stale reads only when the product permits it. Writes must fail clearly or use a deliberately designed durable queue; do not report success when the source-of-truth update is unknown.' },
      { id: 'queue-backlog', label: 'Queue backlog', path: ['runtime', 'queue', 'worker', 'database', 'observability'], note: 'Watch queue age and consumer failures, not only queue depth. Bound worker concurrency, make handlers idempotent, apply backpressure, and decide how poison messages are reviewed or replayed.' },
      { id: 'deployment', label: 'Release a new version', path: ['source', 'checks', 'pipeline', 'iac', 'release', 'runtime', 'observability'], note: 'Build one artifact, run checks, preview infrastructure changes, release gradually, and watch health. Roll back or stop the rollout when user-facing indicators breach the agreed threshold.' },
      { id: 'restore', label: 'Recover deleted data', path: ['database', 'backup', 'observability'], note: 'Replicas may repeat the deletion, so restore from an independent recovery point. Verify the backup, recover into a safe location, validate data, and then follow the documented recovery objective.' }
    ]
  };
})();
