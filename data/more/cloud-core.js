OR.mk('cs', { id: 'cloud-core', order: 125, tag: 'Cloud & IT', title: 'Cloud computing fundamentals', minutes: 50,
  blurb: 'IaaS, PaaS, SaaS, regions and availability zones, compute, storage, networking, identity, managed databases, serverless, cost management, and cloud design principles across AWS, Azure and Google Cloud.',
  s: [
    ['models', 'What the cloud is: service and deployment models', `**Cloud computing** means renting computing resources (servers, storage, databases, networking, AI services) over the internet, **on demand, paying for what you use**, instead of buying and running your own hardware.

**Key traits:** on-demand self-service, broad network access, **resource pooling** (many customers share hardware), **rapid elasticity** (scale up and down in minutes), and **measured service** (metered billing).

**Service models: how much you manage vs the provider**
| Model | You manage | Provider manages | Examples |
|---|---|---|---|
| **IaaS** (infrastructure) | OS, runtime, apps, data | Hardware, virtualisation, network | AWS EC2, Azure VMs, Google Compute Engine |
| **PaaS** (platform) | App code and data | OS, runtime, scaling | Heroku, Azure App Service, Google App Engine, Elastic Beanstalk |
| **SaaS** (software) | Your usage and data | Everything else | Gmail, Salesforce, Microsoft 365 |
| **FaaS / serverless** | Functions only | Servers entirely, scales to zero | AWS Lambda, Azure Functions, Cloud Functions |

**Deployment models:** **public** cloud (shared providers), **private** cloud (dedicated to one organisation), **hybrid** (on-premises plus cloud), **multi-cloud** (more than one provider, to avoid lock-in or use the best service).

**The shared responsibility model:** the provider secures **the cloud** (data centres, hardware, the hypervisor); **you** secure what you put **in** the cloud (identity and access, data, configuration, your code, network rules). Most cloud breaches come from customer misconfiguration (a public storage bucket, overly broad permissions), not provider failures.

**Why use it:** speed (a server in minutes), elasticity, global reach, managed services that remove operations work, and turning large up-front capital spend (**CapEx**) into pay-as-you-go **OpEx**.`],
    ['global', 'Regions, availability zones and reliability', `Providers run data centres around the world, grouped as:
- **Region:** a geographic area (for example us-east-1, West Europe). Regions are independent: separate power, networks and (mostly) failure domains.
- **Availability Zone (AZ):** one or more physically separate data centres within a region, connected by fast, low-latency links. Spreading across AZs protects you from one building failing.
- **Edge locations / CDN points of presence:** many small sites close to users that cache content.

**Choosing a region:** latency to users, **data residency and compliance** (some data must stay in a country or the EU), service availability (new services launch in some regions first), and price.

**Designing for failure.** At scale something is always failing. Principles:
- **Eliminate single points of failure:** run at least two instances across two AZs behind a **load balancer**; use multi-AZ databases with automatic failover.
- **Scale horizontally:** many small instances instead of one giant one; make them **stateless** and keep state in a database, cache or object store.
- **Health checks and auto-recovery:** the platform replaces unhealthy instances automatically.
- **Backups and disaster recovery:** define **RPO** (how much data you can lose, measured in time) and **RTO** (how long you can be down). Strategies range from backup and restore (cheap, slow) to pilot light, warm standby and active-active multi-region (costly, fast).
- **SLA vs SLO:** an SLA is the provider's contractual uptime promise (99.9% allows about 8.8 hours downtime a year; 99.99% about 53 minutes); an SLO is your internal target. Components in series multiply: two 99.9% services in a chain give about 99.8%.

**Chaos engineering** (deliberately failing parts in test, as in Netflix's Chaos Monkey) verifies that your recovery really works.`],
    ['compute', 'Compute: VMs, containers, serverless', `| Option | What it is | Best for | Trade-off |
|---|---|---|---|
| **Virtual machines** (EC2, Azure VM) | A virtual server you control fully | Lift-and-shift, custom software, full control | You patch and scale it |
| **Containers** (ECS/EKS, AKS, GKE, Cloud Run) | Packaged apps sharing the host OS kernel; run anywhere | Microservices, portable deployments | Orchestration complexity |
| **Kubernetes** | An orchestrator that schedules, scales and heals containers | Many services at scale | Steep learning curve, operational overhead |
| **Serverless functions** (Lambda, Azure Functions) | Code runs on events; billed per execution; scales to zero | Spiky or event-driven work, glue code | Cold starts, time limits, vendor coupling |
| **Managed app platforms** (App Service, App Engine, Beanstalk) | Deploy code, the platform runs it | Web apps with small teams | Less control |

**Instance purchasing:** **on-demand** (flexible, priciest), **reserved / savings plans** (commit 1 to 3 years for large discounts, good for steady load), and **spot / preemptible** (spare capacity at big discounts, can be reclaimed; good for batch and fault-tolerant jobs).

**Autoscaling** adds or removes instances based on metrics (CPU, queue length, requests). Set a minimum for availability, a maximum for cost control, and scale on the metric that actually reflects load.

**Containers in one minute:** an **image** (a layered, read-only package with your app and its dependencies) is stored in a **registry** and run as a **container**. Because the image contains everything, "works on my machine" becomes "works on every machine".

**Choosing:** start with the **highest abstraction that works** (managed platform or serverless), and drop to containers or VMs only when you need control. Operations work is a cost, not a badge.`],
    ['storage-db', 'Storage and databases in the cloud', `**Three kinds of storage**
| Type | Model | Examples | Use for |
|---|---|---|---|
| **Object** | Files (objects) with keys in buckets; HTTP access; effectively unlimited | S3, Azure Blob, Google Cloud Storage | Images, backups, logs, data lakes, static websites |
| **Block** | A raw disk attached to one VM | EBS, Azure Disk | Operating system disks, databases on VMs |
| **File** | Shared network file system | EFS, Azure Files | Shared content between servers |

**Object storage tiers:** hot (frequent access), cool/infrequent, and archive (very cheap, retrieval takes minutes to hours). **Lifecycle rules** move data between tiers automatically. Enable **versioning** and **encryption**, and block public access unless you intend it.

**Managed databases** (you do not patch servers; the provider handles backups, failover and upgrades):
- **Relational:** Amazon RDS/Aurora, Azure SQL, Cloud SQL, Cloud Spanner (globally distributed SQL).
- **NoSQL key-value / document:** DynamoDB, Cosmos DB, Firestore, MongoDB Atlas.
- **Cache:** ElastiCache/Redis, Azure Cache.
- **Analytics warehouse:** Redshift, BigQuery, Synapse, Snowflake.
- **Search:** OpenSearch/Elasticsearch. **Graph:** Neptune. **Time series:** Timestream, InfluxDB.

**Choosing:** relational for transactions and joins; key-value/document for massive scale with simple access patterns; warehouse for analytics; cache for latency.

**Data durability vs availability:** object stores typically promise 11 nines (99.999999999%) durability by replicating across devices and AZs. **Replication** (copies for availability) is not **backup** (point-in-time copies protecting against deletion and corruption): you need both. **Cross-region replication** supports disaster recovery.

**Cost trap:** **egress** (data transferred out of the cloud, or between regions) is billed; moving large data around is expensive. Keep compute near data.`],
    ['network-iam', 'Cloud networking and identity', `**Networking**
- A **VPC / virtual network** is your private, isolated network inside the cloud, divided into **subnets**. **Public subnets** have a route to the internet; **private subnets** do not (databases and internal services live here).
- **Security groups / network security groups** are stateful firewalls attached to resources: allow only the ports and sources you need (for example the web tier may accept 443 from anywhere, the database accepts 5432 only from the app tier).
- A **load balancer** distributes traffic across instances and AZs and terminates TLS. An **API gateway** adds routing, auth and throttling. A **CDN** caches content close to users.
- **DNS** (Route 53, Azure DNS, Cloud DNS) maps names to addresses and can route by health or location.
- **NAT gateways** let private resources make outbound calls; **VPNs / Direct Connect / ExpressRoute** link your office or data centre privately; **VPC peering / private endpoints** connect networks and services without crossing the public internet.

**Identity and access management (IAM)**
- **Authenticate** people and workloads; **authorise** with **policies** that say who can do what on which resource.
- **Principle of least privilege:** grant only the permissions needed, scoped to specific resources.
- Prefer **roles** (temporary credentials assumed by a service or user) over long-lived access keys. Never embed keys in code or commit them to Git.
- Turn on **MFA**, especially for the root/owner account, and do not use the root account for daily work.
- Use **groups** to manage people, **service accounts / managed identities** for applications, and **SSO** with your company identity provider.
- Keep secrets in a **secrets manager / key vault** and encrypt data **at rest** and **in transit** with managed keys (KMS).

**Audit:** turn on activity logs (CloudTrail, Azure Activity Log, Cloud Audit Logs) from day one.`],
    ['serverless-events', 'Serverless, queues and event-driven cloud design', `**Serverless** means you do not manage servers; the platform runs your code in response to events and bills by use. Common building blocks:
- **Functions** triggered by HTTP requests, file uploads, database changes, schedules or queue messages.
- **Managed queues and topics** (SQS/SNS, Service Bus, Pub/Sub) to decouple producers from consumers.
- **Workflow / orchestration** (Step Functions, Durable Functions, Workflows) to coordinate multi-step processes with retries.
- **Managed API, auth, database** services so you assemble rather than build.

**A typical pattern:** a user uploads an image to object storage, which fires an event, which triggers a function that creates a thumbnail and writes metadata to a database, then posts to a queue for further processing.

**Strengths:** no idle cost, automatic scaling, little operations work. **Pitfalls:**
- **Cold starts** add latency on first invocation after idle.
- **Time and memory limits** on a single execution.
- **Statelessness:** keep state outside the function.
- **Retries and duplicates:** events are delivered at least once, so make handlers **idempotent**.
- **Concurrency limits** and the risk of overwhelming a downstream database (use queues to smooth bursts).
- **Cost surprises** at high steady volume, when always-on containers may be cheaper.
- **Observability** across many small functions needs tracing and structured logs.

**Decoupling with queues** is the single most useful cloud pattern: it absorbs spikes, enables retries, and lets parts scale and fail independently. Add a **dead-letter queue** for messages that keep failing.

**Twelve-factor ideas** fit the cloud: configuration in environment variables, stateless processes, logs as streams to stdout, disposable processes that start fast and shut down gracefully, and dev/prod parity.`],
    ['cost-ops', 'Cost management and operating in the cloud (FinOps)', `The cloud makes spending easy, so cost is a design concern.

**Pricing basics:** you pay for compute time, storage volume, requests, and **data transfer**. Prices differ by region and purchase type.

**Reduce cost without hurting reliability:**
- **Right-size:** many instances are far larger than needed; check utilisation and downsize.
- **Turn off** development environments at night and weekends; delete unattached disks, old snapshots and idle load balancers.
- **Use the right purchase option:** savings plans or reservations for steady load, spot for tolerant batch jobs.
- **Autoscale** to demand instead of provisioning for the peak.
- **Storage tiering** and lifecycle rules; compress and delete what you do not need.
- **Cache** and use a **CDN** to reduce origin load and egress.
- **Choose managed or serverless** when it reduces total cost of ownership, including engineering time.

**Visibility:** apply **tags** (team, project, environment) to every resource, set **budgets and alerts**, review cost reports weekly, and attribute spend to owners. "Showback" (show teams their costs) and "chargeback" (bill them) create accountability.

**Operating well:** infrastructure as code (Terraform, CloudFormation, Bicep, Pulumi) so environments are reproducible and reviewable; CI/CD for deployments; monitoring and alerting (CloudWatch, Azure Monitor, Cloud Monitoring); centralised logs; and regular **game days** to practise incident response.

**The Well-Architected frameworks** (AWS, Azure, Google) share pillars: **operational excellence, security, reliability, performance efficiency, cost optimisation** (and sustainability). They are checklists for reviewing any design.

**Certifications** that map to this track: AWS Cloud Practitioner / Solutions Architect Associate, Azure Fundamentals (AZ-900) / Azure Administrator, Google Cloud Digital Leader / Associate Cloud Engineer.`],
    ['compare-providers', 'AWS, Azure and Google Cloud: translating between them', `The big three offer nearly the same building blocks under different names. Learn the concept once and map the names.

| Concept | AWS | Azure | Google Cloud |
|---|---|---|---|
| Virtual machines | EC2 | Virtual Machines | Compute Engine |
| Object storage | S3 | Blob Storage | Cloud Storage |
| Serverless functions | Lambda | Functions | Cloud Functions / Cloud Run functions |
| Containers (managed) | ECS, Fargate | Container Apps, ACI | Cloud Run |
| Kubernetes | EKS | AKS | GKE |
| Relational DB | RDS, Aurora | Azure SQL Database | Cloud SQL, AlloyDB |
| NoSQL | DynamoDB | Cosmos DB | Firestore, Bigtable |
| Data warehouse | Redshift | Synapse / Fabric | BigQuery |
| Message queue / pub-sub | SQS, SNS | Service Bus, Event Grid | Pub/Sub |
| Identity | IAM | Entra ID (Azure AD) + RBAC | Cloud IAM |
| Monitoring | CloudWatch | Azure Monitor | Cloud Monitoring |
| Infrastructure as code | CloudFormation, CDK | Bicep, ARM | Deployment Manager, Terraform |
| CDN | CloudFront | Front Door / CDN | Cloud CDN |
| Private network | VPC | Virtual Network | VPC |

**Strengths people cite:** AWS has the broadest catalogue and market share; Azure integrates tightly with Microsoft products (Active Directory, Microsoft 365, .NET) and enterprise sales; Google Cloud is strong in data analytics, Kubernetes and machine learning.

**Vendor lock-in** is real but often overstated: portability costs engineering time too. Reduce it where it is cheap (containers, standard databases like Postgres, Terraform) and accept it where the managed service saves a lot.

**Interview framing:** when asked "how would you host this on the cloud?", name the pattern first (load balancer, stateless app tier across AZs, managed database with replica, cache, object storage, CDN, queue for async work, IAM and monitoring), then name the provider services. It shows you understand the architecture, not just brand names.`]
  ],
  q: [
    ['Under the shared responsibility model, who is responsible for configuring a storage bucket’s public access?', ['The cloud provider', 'The customer', 'The ISP', 'Nobody'], 1, 'Customers secure what they put in the cloud, including access configuration.'],
    ['What is an availability zone?', ['A pricing tier', 'One or more separate data centres within a region', 'A type of VM', 'A DNS record'], 1, 'Spreading across AZs protects against a single data-centre failure.'],
    ['Which purchase option is best for fault-tolerant batch jobs that can be interrupted?', ['On-demand', 'Spot / preemptible', 'Reserved 3-year', 'Dedicated host'], 1, 'Spot capacity is cheap but can be reclaimed.'],
    ['What does RPO measure?', ['How long you can be down', 'How much data you can afford to lose, as time', 'Cost per hour', 'Number of regions'], 1, 'RPO is recovery point objective; RTO is recovery time objective.'],
    ['Which storage type is best for images, backups and data lakes?', ['Block', 'Object', 'In-memory', 'Tape only'], 1, 'Object storage scales almost without limit and is cheap.'],
    ['What is the safest way for an application on a VM to access cloud services?', ['Hard-code access keys', 'Assign it a role / managed identity with least privilege', 'Use the root account', 'Email the keys'], 1, 'Roles issue short-lived credentials and avoid stored keys.'],
    ['What is a cold start?', ['A power-off', 'Extra latency when a serverless function starts after being idle', 'A backup type', 'A cooling issue'], 1, 'The platform must create a runtime before executing the function.'],
    ['Why use a queue between components?', ['To encrypt data', 'To decouple, absorb spikes and enable retries', 'To replace the database', 'To speed up DNS'], 1, 'Queues let producers and consumers scale and fail independently.'],
    ['Which cost is easily overlooked in cloud bills?', ['CPU only', 'Data egress between regions or out to the internet', 'Free tier', 'Tags'], 1, 'Transferring data out is billed, so keep compute near data.'],
    ['Replication of a database to another zone is best described as…', ['A backup', 'Availability protection but not a substitute for backups', 'Encryption', 'Caching'], 1, 'Replication copies mistakes and deletions too; keep point-in-time backups.']
  ],
  c: [
    ['cloud-iaas', 'IaaS vs PaaS vs SaaS?', 'IaaS: you manage OS and up. PaaS: you manage code and data. SaaS: you only use the software.'],
    ['cloud-shared', 'Shared responsibility?', 'Provider secures the cloud itself; you secure your data, identities, configuration and code in it.'],
    ['cloud-region', 'Region vs AZ?', 'A region is a geographic area; an AZ is a separate data centre (or group) inside a region.'],
    ['cloud-rpo', 'RPO vs RTO?', 'RPO: maximum acceptable data loss (time). RTO: maximum acceptable downtime.'],
    ['cloud-sla', '99.9% vs 99.99% yearly downtime?', 'About 8.8 hours vs about 53 minutes.'],
    ['cloud-horiz', 'Horizontal vs vertical scaling?', 'Horizontal: more instances. Vertical: a bigger instance. Prefer horizontal with stateless apps.'],
    ['cloud-spot', 'What is spot capacity?', 'Spare compute at deep discount that can be reclaimed; good for batch and fault-tolerant jobs.'],
    ['cloud-obj', 'Object vs block vs file storage?', 'Object: keyed files over HTTP. Block: raw disk for one VM. File: shared network file system.'],
    ['cloud-vpc', 'Public vs private subnet?', 'Public has a route to the internet; private does not (for databases and internal services).'],
    ['cloud-sg', 'What is a security group?', 'A stateful virtual firewall on resources allowing specific ports and sources.'],
    ['cloud-iam', 'Principle of least privilege?', 'Grant only the permissions needed, on only the resources needed.'],
    ['cloud-role', 'Why roles over access keys?', 'Roles give temporary credentials; long-lived keys leak and are hard to rotate.'],
    ['cloud-serverless', 'Serverless trade-offs?', 'No servers or idle cost and automatic scaling, but cold starts, limits and idempotency requirements.'],
    ['cloud-iac', 'What is infrastructure as code?', 'Defining infrastructure in version-controlled files (Terraform, CloudFormation, Bicep) for repeatable environments.'],
    ['cloud-wa', 'Well-Architected pillars?', 'Operational excellence, security, reliability, performance efficiency, cost optimisation (and sustainability).'],
    ['cloud-egress', 'What is egress cost?', 'Charges for data leaving the cloud or crossing regions.']
  ]
});
