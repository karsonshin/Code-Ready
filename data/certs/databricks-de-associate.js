/* Offer Ready: certification guide. Databricks Certified Data Engineer Associate (exam version published May 4, 2026; guide updated Aug 6, 2026). */
(function () {
  var OR = (window.OR = window.OR || {}); OR.certs = OR.certs || [];
  OR.certs.push({
    id: 'databricks-de-associate',
    order: 4,
    title: 'Databricks Certified Data Engineer Associate',
    blurb: 'Guide to the current (May 2026) Databricks Data Engineer Associate exam: the platform and compute, ingestion with COPY INTO, Auto Loader and Lakeflow Connect, PySpark/SQL cleaning, joins and aggregates, Spark tuning, gold-layer objects and data quality, Lakeflow Jobs, Git folders and bundles, Spark UI troubleshooting, liquid clustering, and Unity Catalog governance. 55 original practice questions.',
    minutes: 600,
    tag: 'Data engineering',
    sections: [
      {
        id: 'exam-overview',
        title: 'The exam at a glance (and what changed in 2026)',
        body: `
> **Read this first: the outline changed.** Databricks published a **new version of this exam on May 4, 2026** (exam guide updated August 6, 2026). The 2025 version had five sections (Platform; Development and Ingestion; Data Processing & Transformations; Productionizing Data Pipelines; Data Governance & Quality). The current version has **seven**, adds CI/CD and troubleshooting as their own sections, and leans hard on Lakeflow Jobs, Spark tuning and Unity Catalog security. Many older courses, dumps and blog posts teach the old outline. Databricks itself says to re-check the exam guide two weeks before your exam date.

The [Databricks Certified Data Engineer Associate](https://www.databricks.com/learn/certification/data-engineer-associate) tests whether you can do *foundational* data engineering on the Databricks platform: get data in, clean and model it, schedule it, ship it through CI/CD, fix it when it is slow or broken, and lock it down.

**Format, from the official exam guide (as of late 2026):**

| Item | Value |
|---|---|
| Scored questions | 45 multiple choice |
| Unscored questions | up to 10 more, not marked; extra time is already included |
| Time | 90 minutes |
| Fee | USD 200 plus local taxes |
| Delivery | online proctored or test center |
| Languages | English, Japanese, Brazilian Portuguese, Korean |
| Aids | none |
| Prerequisites | none; training and about six months of hands-on use recommended |
| Validity | 2 years |
| Passing score | not published on the official page |

**Recertification:** every two years, either by passing the current full exam or the shorter **renewal exam** (25 scored questions, 60 minutes, online only, open to holders whose credential has expired or is within two months of expiring, per its own guide). Retakes: the official FAQ says you wait 14 days and pay the full fee again.

**The seven sections and weights:**

| # | Section | Weight | About how many of 45 |
|---|---|---|---|
| 1 | Databricks Intelligence Platform | 6% | 3 |
| 2 | Data Ingestion and Loading | 21% | 9-10 |
| 3 | Data Transformation and Modeling | 22% | 10 |
| 4 | Working with Lakeflow Jobs | 16% | 7 |
| 5 | Implementing CI/CD | 10% | 4-5 |
| 6 | Troubleshooting, Monitoring, and Optimization | 10% | 4-5 |
| 7 | Governance and Security | 15% | 7 |

(The question counts are simple arithmetic from the weights, not official numbers.)

**Names you must know, because they changed recently.** Databricks renames products often, and the exam uses the new names:

- **Lakeflow Jobs** = formerly *Databricks Workflows* / *Jobs*.
- **Lakeflow Spark Declarative Pipelines** (the exam guide says *Lakeflow Declarative Pipelines*; the newest docs simply say *Lakeflow pipelines*) = formerly **Delta Live Tables (DLT)**.
- **Declarative Automation Bundles** = formerly **Databricks Asset Bundles (DABs)**, renamed March 2026. Still abbreviated DABs, still \`databricks bundle ...\` on the command line.
- **Git folders** = formerly **Repos**.
- **Standard** and **dedicated** compute access modes = formerly *shared* and *single user*.

**How to use this guide.** Sections follow the official outline in order. Each one teaches the idea, shows Databricks code (Spark SQL and PySpark that only run on Databricks or Spark, not in plain Python), and ends with the trap the exam likes to set. Then do the 55 practice questions; every explanation says why each wrong option is wrong. For the wider Spark story see [Apache Spark](#/cs/spark); for pipeline design see [Data engineering](#/cs/data-engineering).

**Learn more:** [Official exam page](https://www.databricks.com/learn/certification/data-engineer-associate) · [Current exam guide (PDF)](https://www.databricks.com/sites/default/files/2026-10/Databricks-Certified-Data-Engineer-Associate-Exam-Guide-August-2026.pdf)
`
      },
      {
        id: 'platform-architecture',
        title: 'Platform architecture: workspace, lakehouse, Delta Lake, Unity Catalog',
        caption: 'The control plane manages work and metadata; compute runs the code and accesses governed data in cloud storage.',
        diagram: {
          title: 'Databricks control plane, compute, governance, and storage',
          nodes: [
            { id: 'user', label: 'User / workspace', kind: 'client', detail: { why: 'People author notebooks, configure jobs, and submit work through the workspace.' } },
            { id: 'control', label: 'Control plane', kind: 'service', detail: { why: 'The control plane hosts workspace services and coordinates jobs; it is distinct from the compute that runs customer workloads.' } },
            { id: 'compute', label: 'Compute plane', kind: 'service', detail: { why: 'Clusters or serverless compute execute tasks; exact placement depends on the cloud and deployment mode.' } },
            { id: 'catalog', label: 'Unity Catalog', kind: 'db', detail: { why: 'Governance metadata and policies control discovery and access; Unity Catalog is not the storage location for table data.' } },
            { id: 'storage', label: 'Cloud object storage', kind: 'storage', detail: { why: 'Lakehouse data lives in cloud storage, commonly as Parquet files with Delta transaction logs.' } }
          ],
          edges: [
            { from: 'user', to: 'control', label: 'author / submit' },
            { from: 'control', to: 'compute', label: 'schedule work' },
            { from: 'catalog', to: 'compute', label: 'govern access' },
            { from: 'compute', to: 'storage', label: 'read / write data' }
          ]
        },
        body: `
Databricks calls itself the **Data Intelligence Platform**. Under the marketing, it is a **lakehouse**: your data sits as open files (mostly Parquet) in cheap cloud object storage (Amazon S3, Azure Data Lake Storage, Google Cloud Storage), and a table layer on top adds what a warehouse gives you: transactions, schemas, permissions and fast SQL. One copy of the data serves ETL, BI dashboards and machine learning.

**Two planes.** The **control plane** is run by Databricks: the web UI, notebooks' source, job scheduler, Unity Catalog metadata. The **compute plane** is where clusters actually process data: either *serverless* (machines in Databricks' account) or *classic* (machines in your cloud account). Your table data lives in cloud storage, not in the control plane.

**The workspace** is the web environment a team works in: folders of **notebooks** (cells of Python, SQL, Scala or R that run on attached compute; switch language per cell with \`%sql\` or \`%python\`), files, Git folders, jobs, pipelines, dashboards and SQL queries. One Databricks *account* can have many workspaces (for example dev, test and prod).

**The three core components the exam names:**

1. **[Delta Lake](https://docs.delta.io/latest/index.html)** is the open table format: Parquet data files plus a **transaction log** (\`_delta_log/\`) that records every change as an ordered list of commits. The log is what gives [ACID](https://en.wikipedia.org/wiki/ACID) transactions (all-or-nothing writes, readers never see half a write), time travel and schema enforcement. It is the default table format on Databricks. (Next section goes deep.)
2. **[Unity Catalog](https://docs.databricks.com/aws/en/data-governance/unity-catalog/)** (UC) is the governance layer: one place that names every data asset, controls who can use it, and records audit logs and lineage. Objects are addressed with a **three-level namespace**: \`catalog.schema.table\`. A **metastore** is the top container, one per cloud region, shared by the workspaces attached to it.
3. **Compute**: the clusters and SQL warehouses that run your code (section after next).

**Where files live: DBFS vs volumes.** The old **DBFS** (Databricks File System, paths like \`dbfs:/FileStore/...\`) and its *mounts* are legacy: they are not governed by Unity Catalog. Today you put non-table files (CSV drops, images, wheels) in a **[volume](https://docs.databricks.com/aws/en/volumes/)**, a UC object with a path like \`/Volumes/catalog/schema/volume/file.csv\`. Volumes get UC permissions like tables do (\`READ VOLUME\`, \`WRITE VOLUME\`).

\`\`\`sql
-- Databricks SQL only
CREATE CATALOG IF NOT EXISTS dev;
CREATE SCHEMA IF NOT EXISTS dev.sales;
CREATE VOLUME IF NOT EXISTS dev.sales.landing;      -- files go to /Volumes/dev/sales/landing/
SELECT * FROM dev.sales.orders VERSION AS OF 3;      -- Delta time travel
\`\`\`

**The medallion architecture** is the layering pattern used throughout the exam: **bronze** = raw data as ingested, **silver** = cleaned, typed, deduplicated, **gold** = business-level aggregates and models for BI and ML. It is a convention, not a product feature. See [medallion architecture](https://docs.databricks.com/aws/en/lakehouse/medallion).

**Why this design (the exam's sample-question logic).** When a question asks how to get reliable rollback after a bad load, an audit trail, and one source of truth for AI and BI, the answer is Delta Lake (ACID + time travel + history) governed by Unity Catalog (permissions + lineage). Answers built on CSV copies, raw buckets with ad hoc SQL, or in-memory DataFrames are distractors.

**Trap:** "Unity Catalog stores the data." It stores *metadata* and policies; data stays in cloud storage (in a managed location for managed tables, or your own path for external ones).

**Learn more:** [Databricks introduction](https://docs.databricks.com/aws/en/introduction/) · [Unity Catalog](https://docs.databricks.com/aws/en/data-governance/unity-catalog/) · [Volumes](https://docs.databricks.com/aws/en/volumes/)
`
      },
      {
        id: 'delta-lake',
        title: 'Delta Lake essentials: transaction log, time travel, MERGE, OPTIMIZE, VACUUM',
        body: `
Delta Lake is "Parquet files plus a log". Every write (insert, update, delete, merge, schema change) adds a numbered JSON commit file to \`_delta_log/\` (\`00000.json\`, \`00001.json\`, ...), listing which data files were added and which were removed. Every few commits, a Parquet **checkpoint** summarises the log so readers do not replay thousands of files.

**Why this gives ACID.** Data files are immutable. An UPDATE writes *new* files with the changed rows and a commit that says "remove old file A, add new file B". A reader that started before the commit still sees version N; after the commit it sees N+1. Writers use **optimistic concurrency**: each writer assumes no conflict, and if two try to commit the same version, one retries or fails. No reader ever sees half a write.

**Time travel** reads an older version, because old files are still there until cleaned up:

\`\`\`sql
-- Databricks / Delta SQL only
DESCRIBE HISTORY main.sales.orders;                       -- versions, operation, user, time
SELECT * FROM main.sales.orders VERSION AS OF 12;
SELECT * FROM main.sales.orders TIMESTAMP AS OF '2026-12-01';
RESTORE TABLE main.sales.orders TO VERSION AS OF 12;      -- roll back a bad load
\`\`\`

**MERGE (upsert)** applies a batch of changes in one atomic commit:

\`\`\`sql
MERGE INTO main.silver.customers AS t
USING updates AS s
ON t.customer_id = s.customer_id
WHEN MATCHED AND s.is_deleted THEN DELETE
WHEN MATCHED THEN UPDATE SET *
WHEN NOT MATCHED THEN INSERT *;
\`\`\`

Trap: if two source rows match one target row, MERGE fails ("multiple source rows matched"). Deduplicate the source first.

**CTAS** (\`CREATE TABLE ... AS SELECT\`) creates and fills a table in one step; the schema comes from the query. \`CREATE OR REPLACE TABLE\` keeps the table's history (you can time travel back past the replace), unlike DROP + CREATE.

**Small files and layout.**

- **OPTIMIZE** compacts many small files into fewer large ones (streaming and frequent appends create small files; each file costs a request to open).
- **Z-ORDER BY (col)** was the old way to co-locate related values inside files so queries can skip files. **[Liquid clustering](https://docs.databricks.com/aws/en/delta/clustering)** (\`CLUSTER BY\`) replaces both Z-ordering and Hive-style partitioning for new tables; it is covered in the troubleshooting part.
- **Data skipping**: Delta stores min/max statistics per file, so a filter like \`WHERE order_date = '2026-12-01'\` reads only files whose range includes that date.

**VACUUM** deletes data files that are no longer referenced by the current version *and* are older than the retention threshold (default 7 days). After VACUUM you cannot time travel to versions that needed those files.

\`\`\`sql
OPTIMIZE main.sales.orders;
VACUUM main.sales.orders;                     -- default 7-day retention
VACUUM main.sales.orders RETAIN 240 HOURS;    -- keep 10 days
\`\`\`

**Schema enforcement vs evolution.** By default a write with an unexpected column or wrong type is rejected (enforcement). You opt into evolution with \`mergeSchema\` (DataFrame option) or schema-evolution settings on MERGE.

On Unity Catalog **managed** tables, **predictive optimization** (on by default) runs OPTIMIZE, VACUUM and ANALYZE for you, so in modern setups you rarely schedule them by hand.

**Traps:**
- VACUUM does not delete *log* history; \`DESCRIBE HISTORY\` still lists old versions, but reading them fails once files are gone.
- Time travel is not a backup: VACUUM and log retention limit how far back you can go.
- Delta is open source; "only Databricks can read Delta" is false.

**Learn more:** [Delta Lake on Databricks](https://docs.databricks.com/aws/en/delta/) · [Table history and time travel](https://docs.databricks.com/aws/en/delta/history) · [MERGE INTO](https://docs.databricks.com/aws/en/sql/language-manual/delta-merge-into)
`
      },
      {
        id: 'compute',
        title: 'Compute: serverless, classic, jobs compute, SQL warehouses and cost',
        body: `
**Compute** means the machines that run your code. On Databricks a classic **cluster** is one **driver** node (plans the work, holds your notebook state) plus zero or more **worker** nodes (run the tasks). Picking the right kind of compute for a workload is an explicit exam bullet: know the characteristics, limits and cost model of each.

| Compute | What it is | Best for | Cost model and limits |
|---|---|---|---|
| **Serverless compute for notebooks** | Databricks-managed, starts in seconds, autoscales | interactive Python/SQL work | pay per use while running; you cannot pick instance types; most Spark configs cannot be set |
| **Serverless compute for jobs** | same, for Lakeflow Jobs tasks | scheduled ETL without cluster tuning | pay per use; no idle cost; limited Spark config control |
| **Serverless pipelines** | managed compute for Lakeflow pipelines | declarative pipelines | pay per use |
| **Classic all-purpose compute** | a cluster you create and share for development | interactive work needing custom libraries, init scripts, GPU, specific runtime | billed while running, including idle time until **auto-termination**; higher rate than jobs compute |
| **Classic jobs compute** | a cluster created for one job run and terminated after | scheduled production jobs on classic | cheaper rate than all-purpose; startup takes minutes |
| **SQL warehouses** (serverless, pro, classic) | compute tuned for SQL and BI (Photon engine) | dashboards, ad hoc analyst SQL, many concurrent users | serverless starts fast and scales by adding clusters for concurrency |
| **Instance pools** | idle pre-started VMs that clusters grab | cutting classic startup time | you pay cloud cost for idle pool VMs |

(Rule of thumb, as of late 2026: Databricks recommends serverless wherever it is available, and classic when you need control serverless does not give you.)

**Access modes** (classic clusters) decide who can share a cluster and how Unity Catalog security is enforced:

- **Standard** (formerly *shared*): many users, isolated from each other (Databricks calls the isolation Lakeguard). Some low-level APIs are restricted.
- **Dedicated** (formerly *single user*): assigned to one user or one group; full language and API support.

**Autoscaling** adds and removes workers between a min and max. **Auto-termination** shuts an idle all-purpose cluster down after N minutes: the single most common cost fix. A **single-node** cluster (driver only) is fine for small development work but cannot spread a big job.

**Databricks Runtime (DBR)** is the versioned software image (Spark + Delta + libraries). **LTS** (long-term support) versions are the safe choice for production. **Photon** is Databricks' vectorized C++ query engine that speeds up SQL and DataFrame work.

\`\`\`text
Workload -> pick
Analysts running ad hoc SQL all day, many at once      -> serverless SQL warehouse (autoscaling)
Nightly ETL notebook, no special libraries             -> serverless compute for jobs
Nightly ETL needing a custom JAR and init script       -> classic jobs compute
Two engineers exploring data in notebooks              -> serverless notebook compute (or a small all-purpose cluster with auto-termination)
\`\`\`

**Traps:**
- Running scheduled production jobs on an all-purpose cluster works but costs more and couples jobs to someone's dev cluster. Use jobs compute or serverless.
- A job cluster cannot be shared across separate jobs; it lives and dies with the run (tasks *within* one job can share one job cluster).
- A bigger cluster does not fix a skewed task (one giant partition still runs on one core). See the Spark UI section.
- SQL warehouses run SQL only; a PySpark notebook cannot attach to one.

**Learn more:** [Compute overview](https://docs.databricks.com/aws/en/compute/) · [Serverless compute](https://docs.databricks.com/aws/en/compute/serverless/) · [SQL warehouses](https://docs.databricks.com/aws/en/compute/sql-warehouse/)
`
      },
      {
        id: 'ingestion-patterns',
        title: 'Ingestion patterns and choosing a method',
        body: `
**Ingestion** is getting data from where it is born (files, SaaS apps, databases, message queues) into tables you control. The exam wants you to name the pattern and then pick the tool.

**Three patterns:**

- **Batch**: load a whole set at once on a schedule ("last night's export"). Simple; latency equals the schedule.
- **Streaming**: process records continuously as they arrive, with seconds of latency, using [Structured Streaming](https://spark.apache.org/docs/latest/streaming/index.html). On Databricks a stream remembers how far it got in a **checkpoint** location, so a restart resumes without loss or duplicates.
- **Incremental**: each run processes only *new* data since the last run. This is the key idea. Incremental can run as a batch (a job every hour that picks up new files) or as a stream. Auto Loader with \`trigger(availableNow=True)\` is incremental batch: it processes everything new, then stops.

**Idempotent** means re-running a load does not create duplicates. COPY INTO and Auto Loader both track which files were already loaded, so they are idempotent for file ingestion; a plain \`spark.read...write.mode("append")\` is not.

**The tools:**

| Source | Tool | Notes |
|---|---|---|
| A few local files (CSV, JSON, Parquet) | **Upload files** UI (create/modify table, or upload to a volume) | one-off or small reference data |
| Files landing in cloud storage or a volume, SQL user, thousands of files | **COPY INTO** | SQL command, retriable, skips loaded files |
| Files landing continuously, millions of files, schema drift | **Auto Loader** (\`cloudFiles\`) | streaming source, schema inference and evolution |
| SaaS apps (Salesforce, Workday, ServiceNow...), databases (SQL Server, MySQL, PostgreSQL), SharePoint | **Lakeflow Connect managed connectors** | point-and-click, fully managed incremental pipelines |
| Kafka, Kinesis, Event Hubs, cloud files when you want code control | **Lakeflow Connect standard connectors** (Auto Loader, Kafka source...) used from Structured Streaming or Lakeflow pipelines | more control, you own the code |
| Tools Databricks has no connector for | **Partner Connect / partner tools** (Fivetran and similar) | third-party ingestion |
| An internal REST API or a database without a managed connector | **notebook code using JDBC/ODBC or a REST client**, scheduled by Lakeflow Jobs | most flexible, most code to maintain |

**[Lakeflow Connect](https://docs.databricks.com/aws/en/ingestion/)** is the umbrella name for Databricks' ingestion features. Its docs split them into **managed connectors** (Databricks runs the whole pipeline; you choose objects, destination, schedule, permissions, but cannot customise the ingestion logic) and **standard connectors** (such as Auto Loader and the Kafka source) that you use from your own Structured Streaming or pipeline code.

**How to prioritise (the exam's "choose a method" bullet):**

1. Is there a **managed connector** for the source? Prefer it: least code, incremental, lands in UC-governed tables.
2. Are the data **files in cloud storage**? Auto Loader for continuous or high file counts or evolving schemas; COPY INTO for simple SQL-driven scheduled loads.
3. Is it a **message bus**? Kafka source (standard) or the managed Kafka connector if available to you.
4. Nothing fits? JDBC/REST code in a notebook, orchestrated by a job, writing to UC tables, with secrets in a secret scope.

Every path should end in a **Unity Catalog-governed table** so permissions, lineage and auditing apply.

**Traps:**
- "Streaming means always-on and expensive." Not with \`availableNow\`: you get streaming's bookkeeping with batch's cost.
- Picking custom JDBC code when a managed connector exists is usually the wrong answer.
- A file upload is not a pipeline; it does not keep loading new files.

**Learn more:** [Ingestion overview](https://docs.databricks.com/aws/en/ingestion/) · [Upload files](https://docs.databricks.com/aws/en/ingestion/file-upload/)
`
      },
      {
        id: 'copy-into-auto-loader',
        title: 'COPY INTO and Auto Loader',
        body: `
Both load files from cloud object storage (S3, ADLS, GCS) or a UC volume into Delta tables, and both remember which files they already loaded. They differ in scale, interface and schema handling.

### COPY INTO

**[COPY INTO](https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/copy-into/)** is a SQL command. Each run lists the source path, loads files it has not loaded before, and records them in the table's metadata, so re-running is safe (idempotent).

\`\`\`sql
-- Databricks SQL only
CREATE TABLE IF NOT EXISTS main.bronze.orders;        -- schemaless placeholder is allowed
COPY INTO main.bronze.orders
FROM '/Volumes/main/landing/raw/orders/'
FILEFORMAT = JSON
FORMAT_OPTIONS ('inferSchema' = 'true')
COPY_OPTIONS ('mergeSchema' = 'true');               -- allow new columns
\`\`\`

Good for: thousands of files, scheduled SQL jobs, analysts who live in SQL. \`COPY_OPTIONS ('force' = 'true')\` reloads files even if already loaded (breaks idempotency on purpose).

### Auto Loader

**[Auto Loader](https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/auto-loader/)** is a Structured Streaming source called \`cloudFiles\`. It scales to millions of files and keeps file state in the checkpoint.

\`\`\`python
# Databricks only (spark is predefined in notebooks)
(spark.readStream.format("cloudFiles")
   .option("cloudFiles.format", "json")
   .option("cloudFiles.schemaLocation", "/Volumes/main/landing/chk/orders_schema")
   .option("cloudFiles.inferColumnTypes", "true")
   .option("cloudFiles.schemaHints", "amount DECIMAL(10,2)")
   .load("/Volumes/main/landing/raw/orders/")
 .writeStream
   .option("checkpointLocation", "/Volumes/main/landing/chk/orders")
   .trigger(availableNow=True)          # process all new files, then stop
   .toTable("main.bronze.orders"))
\`\`\`

**Schema inference.** Auto Loader samples files and stores the inferred schema under \`schemaLocation\` (a \`_schemas\` folder). For JSON and CSV it infers **every column as string** unless you set \`cloudFiles.inferColumnTypes = true\`. **Schema hints** pin types you know.

**Schema evolution** (\`cloudFiles.schemaEvolutionMode\`):

| Mode | On a new column |
|---|---|
| \`addNewColumns\` (default when you give no schema) | stream **fails** once, records the new column; restart and it continues with the wider schema |
| \`rescue\` | schema never changes; unexpected data goes into the \`_rescued_data\` column; stream keeps running |
| \`failOnNewColumns\` | stream fails and stays failed until you fix the schema |
| \`none\` (default when you provide a schema) | new columns ignored |

The **rescued data column** (\`_rescued_data\`) also catches values that do not match the type (for example \`"abc"\` in an int column), so bad data is kept, not silently dropped. That is **schema enforcement** with a safety net.

**File detection modes:**

- **Directory listing** (default): Auto Loader lists the folder to find new files. Needs only read access. Fine for moderate volumes.
- **File notification**: uses cloud notification and queue services (or Unity Catalog *file events* on the external location) so Auto Loader is told about new files instead of listing. Recommended by Databricks for large or fast-growing directories.

You can switch modes between restarts without reprocessing files. "Batch modes" in the exam outline usually means running Auto Loader with \`availableNow\` (or a scheduled trigger) so it behaves like an incremental batch.

### Which one?

| Need | Pick |
|---|---|
| Millions of files, continuous arrival | Auto Loader |
| Schema drifts often | Auto Loader (evolution modes, rescue column) |
| SQL-only team, modest volume | COPY INTO |
| Inside a Lakeflow pipeline | Auto Loader (\`read_files\` / \`cloudFiles\` as a streaming source) |

**Traps:**
- Two Auto Loader streams cannot share one checkpoint.
- Deleting the checkpoint makes Auto Loader reload everything.
- \`addNewColumns\` failing on a new column is *expected behaviour*; the fix is to restart (jobs with retries do this automatically).

**Learn more:** [Auto Loader schema evolution](https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/auto-loader/schema) · [File detection modes](https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/auto-loader/file-detection-modes) · [COPY INTO](https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/copy-into/)
`
      },
      {
        id: 'connect-jdbc-semistructured',
        title: 'Lakeflow Connect, JDBC/REST from notebooks, and semi-structured data',
        body: `
### Configuring a Lakeflow Connect managed connector

A **[managed connector](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/)** builds and runs an incremental ingestion pipeline for you. Typical setup in the UI:

1. Create a **connection** in Unity Catalog that stores the source's host and credentials (OAuth for SaaS apps, user/password for databases). A connection is a UC securable, so access to it is governed.
2. Pick the source objects (Salesforce objects, SQL Server tables, SharePoint folders).
3. Pick the destination **catalog and schema**; the connector creates **streaming tables** there.
4. Set a schedule (it becomes a Lakeflow Job) and notifications.

Kinds of managed connectors in the docs: **SaaS** (Salesforce, Workday, HubSpot, Jira...), **database CDC** (SQL Server, MySQL, PostgreSQL) which use an **ingestion gateway** plus staging storage to capture changes, **query-based** database connectors (no gateway), **file sources** (SharePoint, Google Drive) and **streaming** sources (such as Kafka). **[Change data capture](https://en.wikipedia.org/wiki/Change_data_capture)** (CDC) means reading the source's change log (inserts, updates, deletes) instead of re-copying full tables.

"Reliably" in the outline means: incremental (only changes move), restartable from its own state, schema changes surfaced, and history tracking options (SCD type 1 overwrite vs type 2 keep history) on supported connectors.

### JDBC, ODBC and REST from a notebook

When no connector exists, write code. **[JDBC](https://en.wikipedia.org/wiki/Java_Database_Connectivity)** (Java Database Connectivity) and ODBC are standard driver APIs for talking to databases. Spark has a built-in JDBC reader:

\`\`\`python
# Databricks only. Never hard-code passwords: use a secret scope.
pw = dbutils.secrets.get(scope="erp", key="db_password")
df = (spark.read.format("jdbc")
      .option("url", "jdbc:postgresql://erp-db:5432/erp")
      .option("dbtable", "public.invoices")
      .option("user", "reader").option("password", pw)
      .option("partitionColumn", "invoice_id").option("lowerBound", 1)
      .option("upperBound", 5_000_000).option("numPartitions", 8)   # parallel reads
      .load())
df.write.mode("append").saveAsTable("main.bronze.invoices")
\`\`\`

For a REST API, call it with \`requests\` on the driver, then turn the JSON into a DataFrame (fine for small/medium payloads; the driver is one machine) or land the raw JSON files in a **volume** and let Auto Loader pick them up (better for large or many responses). Schedule either with a Lakeflow Job. Credentials go in **secrets** (\`dbutils.secrets\`), which are redacted in notebook output.

### Semi-structured and nested data

**Semi-structured** data (JSON, XML) has structure but no fixed table schema; fields can be nested and optional. **Unstructured** data (PDFs, images) has no field structure; you usually land it as files in a volume and store metadata or extracted text in tables.

\`\`\`sql
-- Databricks SQL only
SELECT
  raw:customer.id::BIGINT          AS customer_id,   -- colon path syntax on a STRING or VARIANT column
  raw:items[0].sku::STRING         AS first_sku
FROM main.bronze.events_json;

SELECT order_id, item.sku, item.qty
FROM main.bronze.orders
LATERAL VIEW explode(items) t AS item;               -- one row per array element

SELECT from_json(payload, 'id BIGINT, tags ARRAY<STRING>') AS parsed FROM main.bronze.raw;
SELECT parse_json(payload) AS v FROM main.bronze.raw;  -- VARIANT type: flexible, efficient semi-structured storage
\`\`\`

Struct fields are reached with dots (\`address.city\`); arrays are flattened with \`explode\`; JSON strings become structs with \`from_json\` and a schema; \`schema_of_json\` infers one from a sample. **VARIANT** is a newer Databricks/Spark type that stores semi-structured values without a fixed schema but much faster to query than raw strings.

**Traps:**
- \`spark.read.format("jdbc")\` without partitioning options reads through **one** connection: one task, slow.
- Putting a password in notebook source or a job parameter is the wrong answer; use secrets.
- Exploding an array that is empty or null drops the row; use \`explode_outer\` to keep it.

**Learn more:** [Lakeflow Connect](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/) · [JDBC on Databricks](https://docs.databricks.com/aws/en/connect/external-systems/jdbc) · [explode](https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.functions.explode.html)
`
      },
      {
        id: 'bronze-to-silver',
        title: 'Cleaning bronze into silver with PySpark and SQL',
        body: `
The exam bullet is specific: read **bronze** tables, clean nulls, standardise data types, write **silver** tables. A **DataFrame** is Spark's distributed table: named, typed columns split into **partitions** that are processed in parallel. Spark is **lazy**: a transformation such as \`filter\` only records a step; nothing runs until an **action** (\`count()\`, \`show()\`, a write) asks for results.

\`\`\`python
# Databricks only
from pyspark.sql import functions as F

bronze = spark.table("main.bronze.orders")

silver = (bronze
  .withColumn("order_ts", F.to_timestamp("order_ts", "yyyy-MM-dd HH:mm:ss"))  # string -> timestamp
  .withColumn("amount", F.col("amount").cast("decimal(10,2)"))                # standardise type
  .withColumn("country", F.upper(F.trim("country")))                         # standardise values
  .dropna(subset=["order_id", "customer_id"])            # rows missing keys are useless
  .fillna({"channel": "unknown", "discount": 0})          # sensible defaults
  .filter(F.col("amount") >= 0)                           # business rule
  .dropDuplicates(["order_id"]))                          # one row per key

silver.write.mode("overwrite").saveAsTable("main.silver.orders")
\`\`\`

The same in SQL:

\`\`\`sql
-- Databricks SQL only
CREATE OR REPLACE TABLE main.silver.orders AS
SELECT DISTINCT
  order_id,
  customer_id,
  to_timestamp(order_ts, 'yyyy-MM-dd HH:mm:ss')  AS order_ts,
  CAST(amount AS DECIMAL(10,2))                  AS amount,
  upper(trim(country))                           AS country,
  coalesce(channel, 'unknown')                   AS channel
FROM main.bronze.orders
WHERE order_id IS NOT NULL AND customer_id IS NOT NULL
  AND amount >= 0;
\`\`\`

**Null handling toolbox:**

| Goal | PySpark | SQL |
|---|---|---|
| drop rows with nulls in key columns | \`dropna(subset=[...])\` | \`WHERE col IS NOT NULL\` |
| replace nulls | \`fillna({...})\` / \`F.coalesce(a, b)\` | \`coalesce(a, b)\`, \`nvl\` |
| count nulls per column | \`F.sum(F.col(c).isNull().cast("int"))\` | \`count_if(col IS NULL)\` |
| null-safe equality | \`a.eqNullSafe(b)\` | \`a <=> b\` |

**Type standardisation:** use \`cast\`, \`to_date\`, \`to_timestamp\` with an explicit format. With **ANSI mode** on (the default in Apache Spark 4.0, Databricks Runtime 17.0+, serverless and SQL warehouses), a bad cast such as \`CAST('abc' AS INT)\` raises an error instead of returning null; \`try_cast\` returns null instead. Know which you want.

**Incremental silver.** Rewriting all of silver every run gets expensive. Common patterns: read bronze as a stream (\`spark.readStream.table(...)\`) and write with a checkpoint; or MERGE only new keys; or let a Lakeflow pipeline (streaming table) handle it.

**Write modes:** \`append\` adds rows, \`overwrite\` replaces the table contents (keeps history in Delta), \`saveAsTable\` creates a UC table if missing. \`replaceWhere\` overwrites only rows matching a predicate.

**Traps:**
- \`dropna()\` with no arguments drops a row if *any* column is null, often wiping out most data.
- \`fillna\` only fills columns whose type matches the value (a number will not fill a string column).
- \`NULL = NULL\` is not true in SQL; it is NULL. Use \`IS NULL\` or \`<=>\`.
- Parsing timestamps without a format depends on defaults and time zone settings; be explicit.

**Learn more:** [Medallion architecture](https://docs.databricks.com/aws/en/lakehouse/medallion) · [dropDuplicates](https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.dropDuplicates.html)
`
      },
      {
        id: 'joins-unions',
        title: 'Combining DataFrames: joins, broadcast, cross join, union',
        body: `
A **join** combines rows from two tables where a condition matches. The outline names inner, left, broadcast, multi-key and cross joins, plus union and union all.

\`\`\`python
# Databricks / PySpark only
from pyspark.sql import functions as F
orders = spark.table("main.silver.orders")
customers = spark.table("main.silver.customers")

inner = orders.join(customers, on="customer_id", how="inner")    # only matching rows
left  = orders.join(customers, on="customer_id", how="left")     # every order; customer cols null if no match
multi = orders.join(prices, on=["sku", "region"], how="inner")   # multiple keys: list of names
expr  = orders.join(customers,
                    (orders.customer_id == customers.id) & (orders.region == customers.region),
                    "left")                                       # explicit condition
small = orders.join(F.broadcast(countries), "country_code")     # broadcast hint
grid  = dates.crossJoin(stores)                                  # every date x every store
\`\`\`

**Join types:**

| Type | Keeps |
|---|---|
| inner | rows with a match on both sides |
| left (left outer) | all left rows; nulls for unmatched right columns |
| right, full outer | the mirror, or everything from both |
| left semi | left rows that *have* a match, left columns only (like \`WHERE EXISTS\`) |
| left anti | left rows with *no* match (like \`NOT EXISTS\`): great for "new records" checks |
| cross | the [Cartesian product](https://en.wikipedia.org/wiki/Cartesian_product): every row with every row (m x n rows) |

**How Spark executes a join.** Normally both sides are **shuffled**: rows are redistributed across the network so equal keys land in the same partition, then matched (sort-merge join). Shuffles are the expensive part of Spark. A **[broadcast join](https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.functions.broadcast.html)** instead copies the *small* table to every executor, so the big table never moves. Spark does this automatically when it estimates a side is under \`spark.sql.autoBroadcastJoinThreshold\` (10 MB by default in open-source Spark); \`F.broadcast()\` forces it. Broadcasting a big table can run executors out of memory.

**Joining on a list vs an expression:** \`on="customer_id"\` keeps one \`customer_id\` column. An expression like \`orders.customer_id == customers.id\` keeps both columns, and if both sides have a column with the same name you get an ambiguous-column error later. Rename or select first.

**Union:**

\`\`\`python
all_orders = orders_2025.union(orders_2026)              # by POSITION, keeps duplicates
all_orders = orders_2025.unionByName(orders_2026, allowMissingColumns=True)  # by NAME
\`\`\`

\`\`\`sql
SELECT id FROM a UNION ALL SELECT id FROM b;   -- keeps duplicates (fast, no shuffle for dedup)
SELECT id FROM a UNION     SELECT id FROM b;   -- removes duplicates (like UNION DISTINCT)
\`\`\`

Note the naming mismatch: in **PySpark**, \`DataFrame.union()\` behaves like SQL **UNION ALL** (no dedup); \`unionAll()\` is an older alias of the same thing. Add \`.distinct()\` for SQL \`UNION\` behaviour. The SQL parts of this section run in SQLite too:

\`\`\`sql
-- runs in SQLite (checked): returns 1,2,2,3 then 1,2,3
WITH a(id) AS (VALUES (1),(2)), b(id) AS (VALUES (2),(3))
SELECT id FROM a UNION ALL SELECT id FROM b;
\`\`\`

**Traps:**
- \`union\` matches columns by **position**: if the two DataFrames list columns in different orders, values land in the wrong columns silently. Use \`unionByName\`.
- A left join followed by a \`WHERE right_col = ...\` filter turns it back into an inner join (nulls fail the filter).
- Duplicate keys on the right side multiply rows ("join explosion"). Deduplicate dimension tables first.
- A cross join of 1M x 1M rows is 10^12 rows. Only cross join small tables on purpose.

**Learn more:** [Spark SQL performance tuning (join hints)](https://spark.apache.org/docs/latest/sql-performance-tuning.html) · [unionByName](https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.unionByName.html)
`
      },
      {
        id: 'reshape-dedup-aggregate',
        title: 'Columns, rows, arrays, deduplication and aggregates',
        body: `
### Manipulating columns and rows

\`\`\`python
# Databricks / PySpark only
from pyspark.sql import functions as F
df = (spark.table("main.silver.customers")
  .withColumn("full_name", F.concat_ws(" ", "first", "last"))     # add
  .withColumnRenamed("cust_id", "customer_id")                    # rename one
  .drop("legacy_flag", "tmp_col")                                 # drop
  .withColumn("email_domain", F.split("email", "@").getItem(1))   # split a string
  .filter((F.col("country") == "US") & F.col("active"))           # filter rows (where() is an alias)
  .select("customer_id", "full_name", "email_domain", "tags"))
\`\`\`

- \`withColumn\` adds or replaces one column. For many new columns, one \`select\` (or \`withColumns({...})\`) is cleaner and cheaper to plan than a long chain.
- \`split\` returns an **array**; pick elements with \`getItem(i)\` or \`[i]\`.
- \`explode(array)\` produces **one row per element**; \`explode_outer\` keeps rows whose array is null or empty; \`posexplode\` also gives the index.

\`\`\`python
tags = df.select("customer_id", F.explode("tags").alias("tag"))   # [a,b] -> two rows
\`\`\`

**Higher-order functions** work on arrays without exploding: \`transform(arr, x -> x * 2)\`, \`filter(arr, x -> x > 0)\`, \`exists(arr, x -> x = 'vip')\`, \`aggregate(arr, 0, (acc, x) -> acc + x)\`. They keep one row per record, which avoids an explode-then-regroup shuffle.

\`\`\`sql
-- Databricks SQL only
SELECT customer_id, filter(tags, t -> t LIKE 'promo%') AS promo_tags FROM main.silver.customers;
\`\`\`

### Deduplication

- \`distinct()\`: drop rows identical in **every** column.
- \`dropDuplicates(["order_id"])\`: keep one row per key, but *which* one is not guaranteed.
- To keep the **latest** row per key, rank with a window function:

\`\`\`sql
-- runs in SQLite and Spark SQL: keep the newest row per order_id
SELECT order_id, status, updated_at FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC) AS rn
  FROM orders
) WHERE rn = 1;
\`\`\`

In a stream, \`dropDuplicates\` must keep state forever unless you add a **watermark** (a bound on how late data can arrive), e.g. \`withWatermark("event_ts", "1 hour").dropDuplicatesWithinWatermark(["event_id"])\`.

### Aggregations

\`\`\`python
summary = (orders.groupBy("country")
  .agg(F.count("*").alias("orders"),
       F.countDistinct("customer_id").alias("customers"),             # exact, expensive
       F.approx_count_distinct("customer_id", 0.02).alias("approx"),  # HyperLogLog++, ~2% error
       F.mean("amount").alias("avg_amount"),                          # avg() is the same
       F.sum("amount").alias("revenue")))

orders.select("amount").summary().show()   # count, mean, stddev, min, 25%, 50%, 75%, max
orders.describe("amount").show()           # count, mean, stddev, min, max
\`\`\`

**[approx_count_distinct](https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.functions.approx_count_distinct.html)** uses the [HyperLogLog](https://en.wikipedia.org/wiki/HyperLogLog) sketch: small memory, bounded error (the second argument is the maximum relative standard deviation, default 0.05). Use it on huge tables where "about 4.2 million users" is good enough. **[summary()](https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.summary.html)** gives quick column statistics including percentiles; \`describe()\` gives fewer.

**Traps:**
- \`count("col")\` skips nulls; \`count("*")\` counts every row.
- \`mean\` ignores nulls (it is not "sum / all rows").
- \`groupBy\` is a **wide transformation**: it shuffles. Filter and select columns *before* aggregating.
- \`explode\` on two array columns in one select is not allowed; explode one, or use \`arrays_zip\` first.

**Learn more:** [summary](https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.summary.html) · [approx_count_distinct](https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.functions.approx_count_distinct.html)
`
      },
      {
        id: 'spark-tuning',
        title: 'Basic Spark tuning parameters (and re-measuring)',
        body: `
The outline lists five settings and the habit of **re-measuring** after changing one. First the vocabulary. A Spark **job** is split into **stages** at every **shuffle** (a network redistribution of rows by key, needed for joins, groupBy, distinct). Each stage runs one **task** per partition. **Executors** are the worker processes that run tasks; the **driver** plans the work and collects results.

| Setting | What it controls | Default (open-source Spark) | Turn it when |
|---|---|---|---|
| \`spark.sql.shuffle.partitions\` | number of partitions after a shuffle in DataFrame/SQL work | 200 | too many tiny tasks on small data: lower; huge partitions that spill to disk: raise |
| \`spark.default.parallelism\` | default partitions for **RDD** operations (\`parallelize\`, RDD joins) | total cores in the cluster | rarely matters for DataFrame code; the exam wants you to know it is the RDD-side setting |
| \`spark.executor.memory\` | heap memory per executor | 1g in open source (Databricks sets it from the node type) | executors OOM or spill heavily |
| \`spark.driver.memory\` | heap memory of the driver | 1g in open source | \`collect()\`/\`toPandas()\` of large results, big broadcasts |
| \`spark.sql.autoBroadcastJoinThreshold\` | max estimated table size Spark will auto-broadcast in a join | 10 MB | raise a little if a small dimension table is just above it; \`-1\` disables auto-broadcast |

\`\`\`python
# Databricks / Spark only
spark.conf.set("spark.sql.shuffle.partitions", "64")                 # session-level SQL conf: OK at runtime
spark.conf.set("spark.sql.autoBroadcastJoinThreshold", 50 * 1024 * 1024)
print(spark.conf.get("spark.sql.shuffle.partitions"))
# spark.executor.memory / spark.driver.memory are fixed when the JVMs start:
# set them in the cluster's Spark config (classic compute), not with spark.conf.set in a notebook.
\`\`\`

**Adaptive Query Execution (AQE)**, on by default in modern Spark and Databricks, re-plans a query *at runtime* using real statistics: it coalesces many small shuffle partitions into fewer, can switch a sort-merge join to a broadcast join when one side turns out small, and splits skewed partitions **in joins**. On Databricks, \`spark.sql.shuffle.partitions\` can also be set to \`auto\`. So the default 200 is rarely a disaster today, but the exam still expects you to know what the knob does.

**Serverless note (as of late 2026):** on serverless compute most Spark configs are managed for you and cannot be set; only a short allowlist (which includes \`spark.sql.shuffle.partitions\`) is accepted. Executor and driver memory are a classic-compute concern.

**Re-measure, one change at a time.** The method the exam rewards:

1. Record a baseline: total run time (job run history) and the slow stage in the Spark UI (duration, shuffle read/write, spill).
2. Change one setting.
3. Re-run on the same data and compare the same metrics.
4. Keep it only if it helps; otherwise revert.

Changing three settings at once tells you nothing about which one helped.

**Rule-of-thumb sizing (label: rule of thumb):** aim for shuffle partitions of roughly 100-200 MB each, and at least as many partitions as cores so every core has work.

**Traps:**
- Raising executor memory does not fix **skew**: one oversized partition is still one task.
- Lowering shuffle partitions makes each partition **bigger**, which can create spill and worsen skew.
- \`spark.default.parallelism\` does not change DataFrame shuffle partitions; \`spark.sql.shuffle.partitions\` does.
- Setting executor memory with \`spark.conf.set\` in a running notebook has no effect.

**Learn more:** [Spark SQL performance tuning](https://spark.apache.org/docs/latest/sql-performance-tuning.html) · [Spark configuration](https://spark.apache.org/docs/latest/configuration.html) · [AQE on Databricks](https://docs.databricks.com/aws/en/optimizations/aqe)
`
      },
      {
        id: 'gold-objects',
        title: 'Gold-layer objects: tables, views, materialized views, streaming tables',
        body: `
The **gold** layer serves BI and analytics teams: aggregates, star-schema facts and dimensions, KPI tables. The exam asks you to tell four Unity Catalog objects apart and build each.

| Object | Stores data? | Freshness | Best for |
|---|---|---|---|
| **Table** (managed Delta) | yes | whatever your job last wrote | full control: you write it with MERGE/INSERT/overwrite in a job |
| **View** | no, just a saved query | always current (computed at query time) | light logic, renaming, security filtering; slow if the query is heavy |
| **[Materialized view](https://docs.databricks.com/aws/en/views/materialized)** (MV) | yes, precomputed results | as of last refresh; refreshes **incrementally** when possible | expensive aggregates/joins that dashboards read often |
| **[Streaming table](https://docs.databricks.com/aws/en/tables/streaming)** (ST) | yes | each refresh processes only **new** rows of an append-only source | incremental ingestion and append-style transforms (bronze/silver) |

**Rule of thumb:** streaming tables for "new rows keep arriving, process each once"; materialized views for "the answer to this query, kept up to date, including when old rows change"; views for cheap logic or security; plain tables when you need hand-written MERGE logic.

\`\`\`sql
-- Databricks SQL only (MVs and STs need a Unity Catalog-enabled SQL warehouse or a pipeline)
CREATE OR REPLACE VIEW main.gold.active_customers AS
SELECT * FROM main.silver.customers WHERE active;

CREATE OR REPLACE MATERIALIZED VIEW main.gold.daily_revenue
SCHEDULE EVERY 1 HOUR
AS SELECT order_date, country, sum(amount) AS revenue, count(*) AS orders
   FROM main.silver.orders GROUP BY order_date, country;

CREATE OR REFRESH STREAMING TABLE main.bronze.clicks
AS SELECT * FROM STREAM read_files('/Volumes/main/landing/raw/clicks/', format => 'json');

REFRESH MATERIALIZED VIEW main.gold.daily_revenue;   -- manual refresh
\`\`\`

### Lakeflow Spark Declarative Pipelines

MVs and STs are the building blocks of **[Lakeflow Spark Declarative Pipelines](https://docs.databricks.com/aws/en/ldp/)** (formerly **Delta Live Tables / DLT**; the exam guide says *Lakeflow Declarative Pipelines*). *Declarative* means you define **what** each table should contain; the pipeline works out the dependency graph, the order, incremental processing, retries and checkpoints.

\`\`\`python
# Databricks pipeline source file only (not a normal notebook run)
from pyspark import pipelines as dp          # older code: import dlt  (still works)
from pyspark.sql import functions as F

@dp.table(comment="raw orders, incremental")             # streaming table
def bronze_orders():
    return (spark.readStream.format("cloudFiles")
            .option("cloudFiles.format", "json")
            .load("/Volumes/main/landing/raw/orders/"))

@dp.materialized_view(comment="revenue per day")
def gold_daily_revenue():
    return (spark.read.table("silver_orders")
            .groupBy("order_date").agg(F.sum("amount").alias("revenue")))
\`\`\`

In the newer Python API, \`@dp.table\` defines a streaming table when the function returns a streaming DataFrame, \`@dp.materialized_view\` defines an MV, and \`@dp.temporary_view\` (formerly \`@dlt.view\`) defines a view that exists only inside the pipeline. Pipelines also offer **AUTO CDC** (formerly \`APPLY CHANGES INTO\`) to apply CDC feeds as SCD type 1 or 2.

**Pipeline modes:** *triggered* (run once over available data, then stop) vs *continuous* (keep running for low latency). *Development* mode keeps compute up for fast iteration and does not retry; *production* mode retries and restarts.

**Traps:**
- A streaming table assumes an **append-only** source. If upstream rows are updated or deleted, a plain stream fails; an MV (or CDC handling) is the right tool.
- A view stores nothing: if the underlying query is slow, every dashboard refresh is slow.
- MVs are not "always live": they are as fresh as their last refresh.

**Learn more:** [Lakeflow pipelines](https://docs.databricks.com/aws/en/ldp/) · [What happened to DLT?](https://docs.databricks.com/aws/en/ldp/where-is-dlt) · [Materialized views](https://docs.databricks.com/aws/en/views/materialized)
`
      },
      {
        id: 'data-quality',
        title: 'Data quality checks for silver and gold',
        body: `
**Data quality** checks are rules that data must satisfy (not null, in range, unique, valid reference) and an action when it fails: keep and log, drop the row, quarantine, or stop the pipeline. The exam wants you to apply them to make silver and gold reliable.

### 1. Pipeline expectations

In Lakeflow pipelines, an **[expectation](https://docs.databricks.com/aws/en/ldp/expectations)** is a named rule attached to a dataset, with one of three actions:

| Action | SQL | Python | Effect |
|---|---|---|---|
| warn (default) | \`EXPECT (cond)\` | \`@dp.expect\` | bad rows **kept**; violations counted in metrics |
| drop | \`... ON VIOLATION DROP ROW\` | \`@dp.expect_or_drop\` | bad rows **removed** |
| fail | \`... ON VIOLATION FAIL UPDATE\` | \`@dp.expect_or_fail\` | the update **stops**; nothing is committed for that flow |

\`\`\`sql
-- Lakeflow pipeline SQL only
CREATE OR REFRESH STREAMING TABLE silver_orders (
  CONSTRAINT valid_id     EXPECT (order_id IS NOT NULL)  ON VIOLATION DROP ROW,
  CONSTRAINT valid_amount EXPECT (amount >= 0)           ON VIOLATION FAIL UPDATE,
  CONSTRAINT has_country  EXPECT (country IS NOT NULL)
) AS SELECT * FROM STREAM(bronze_orders);
\`\`\`

\`\`\`python
@dp.table
@dp.expect_all_or_drop({"valid_id": "order_id IS NOT NULL", "valid_amount": "amount >= 0"})
def silver_orders():
    return spark.readStream.table("bronze_orders")
\`\`\`

Pass/fail counts per expectation land in the **pipeline event log** and show in the pipeline UI, so you can monitor quality over time.

**Quarantine pattern:** instead of dropping bad rows silently, write them to a separate table (filter with the inverted rule) so someone can fix and replay them.

### 2. Delta table constraints (outside pipelines)

\`\`\`sql
-- Databricks SQL only
ALTER TABLE main.silver.orders ALTER COLUMN order_id SET NOT NULL;
ALTER TABLE main.silver.orders ADD CONSTRAINT positive_amount CHECK (amount >= 0);
\`\`\`

A **CHECK constraint** or **NOT NULL** makes the whole write **fail** if any row violates it: strict, all-or-nothing. Primary and foreign key constraints exist in Unity Catalog but are **informational** (not enforced); they document relationships for tools.

### 3. Validation in code

In a job you can assert on counts and rules and fail the task so downstream tasks do not run:

\`\`\`python
# Databricks only
bad = spark.table("main.silver.orders").filter("order_id IS NULL OR amount < 0").count()
if bad > 0:
    raise ValueError(f"{bad} invalid rows in silver.orders")   # task fails -> dependants skip
\`\`\`

Other checks worth knowing: row counts versus the previous run, freshness (max timestamp is recent), uniqueness of keys (\`count(*) = count(DISTINCT key)\`), referential checks (left anti join to the dimension). Databricks also offers **data quality monitoring** (formerly Lakehouse Monitoring) for profiling and drift on UC tables.

**Choosing an action:** fail when bad data would corrupt money or downstream logic; drop when bad rows are useless noise; warn when you need visibility before deciding. Gold tables usually get stricter rules than silver.

**Traps:**
- The default expectation action is **warn** (keep the row), not drop.
- \`FAIL UPDATE\` stops the update; it does not quarantine anything.
- Informational primary keys do not stop duplicates.

**Learn more:** [Pipeline expectations](https://docs.databricks.com/aws/en/ldp/expectations) · [Medallion architecture](https://docs.databricks.com/aws/en/lakehouse/medallion)
`
      },
      {
        id: 'jobs-tasks-flow',
        title: 'Lakeflow Jobs: tasks, the DAG, dependencies and control flow',
        body: `
**[Lakeflow Jobs](https://docs.databricks.com/aws/en/jobs/)** (formerly *Databricks Workflows*) is Databricks' built-in orchestrator. A **job** is a set of **tasks** plus triggers, compute, parameters and notifications. Tasks and their dependencies form a **[DAG](https://en.wikipedia.org/wiki/Directed_acyclic_graph)** (directed acyclic graph): arrows say "B runs after A", and there are no cycles.

**Common task types (the outline names the first four):**

| Task | Runs |
|---|---|
| **Notebook** | a notebook from the workspace or a Git folder, with parameters |
| **SQL** | a saved SQL query, a SQL file, an alert, or refreshes a **dashboard**, on a SQL warehouse |
| **Dashboard** | refreshes an AI/BI dashboard and can send snapshots to subscribers |
| **Pipeline** | an update of a Lakeflow pipeline |
| Python script, Python wheel, JAR, dbt, **Run Job** (call another job) | other code and orchestration |
| **If/else condition**, **For each** | control flow (below) |

Each task picks its compute: serverless, a **job cluster** shared by several tasks of the same job, or (not recommended for production) an existing all-purpose cluster.

\`\`\`text
ingest_orders (notebook) ──┐
                           ├──> build_silver (pipeline) ──> refresh_gold (SQL) ──> refresh_dashboard (dashboard)
ingest_customers (notebook)┘
\`\`\`

Tasks with no dependency between them run **in parallel**; \`build_silver\` waits for both ingests.

### Control flow

**Retries.** Per task: maximum retries and a minimum interval between attempts (and optionally retry on timeout). Retries fix *transient* failures: a network blip, a spot instance loss, Auto Loader stopping once to evolve its schema. They do not fix bad code.

**Run if (dependency conditions).** By default a task runs only if **all** upstream tasks succeeded. You can change that per task: *All succeeded*, *At least one succeeded*, *None failed*, *All done*, *At least one failed*, *All failed*. Example: a \`notify_on_failure\` task with *At least one failed*, or a \`cleanup\` task with *All done* (runs whatever happened).

**If/else condition task** (branching). Compares two values with \`==, !=, >, >=, <, <=\`; the values can be job parameters, **task values** or dynamic values like the run date. Downstream tasks hang off the *true* or *false* branch.

\`\`\`python
# Databricks only: in task "validate", publish a value for later tasks
bad_rows = spark.table("main.silver.orders").filter("amount < 0").count()
dbutils.jobs.taskValues.set(key="bad_rows", value=bad_rows)
# If/else task condition (configured in the UI or YAML):  {{tasks.validate.values.bad_rows}} == 0
\`\`\`

**For each task** (looping). Runs one nested task once per item of a list (a JSON array, often from a parameter or a task value), with a configurable concurrency. Example: ingest the same way for \`["us", "eu", "apac"]\`.

**Timeouts and duration thresholds.** A task (or job) can have a **timeout**: when exceeded, the run is stopped with status **Timed Out**. Separately you can set an **expected duration** that only raises a **warning** and notification. If a task now legitimately takes 60 minutes but has a 45-minute timeout, raise the timeout (with headroom); changing auto-termination or dependencies will not help.

**Repair run.** After a failure, **Repair run** re-runs only the failed and skipped tasks (and their dependants), reusing successful tasks' results. Much cheaper than re-running the whole job. You can change parameters for the repair.

**Parameters.** **Job parameters** apply to every task and can be overridden per run; inside a notebook read them with \`dbutils.widgets.get("name")\`. Dynamic values such as \`{{job.start_time.iso_date}}\` inject run context.

**Concurrency.** "Maximum concurrent runs" (default 1) limits how many runs of the same job overlap; extra runs queue or are skipped.

**Traps:**
- Retrying a task whose code has a bug just fails N times more slowly.
- "Run if: All done" means it runs after success **or** failure; it is the right choice for cleanup.
- Repair run is not the same as "Run now": Run now starts every task again.
- A job's overall status is driven by its leaf tasks; a failed task followed by a successful "on failure" handler can still mark the run as failed or "succeeded with failures".

**Learn more:** [Lakeflow Jobs](https://docs.databricks.com/aws/en/jobs/) · [Control flow](https://docs.databricks.com/aws/en/jobs/control-flow) · [Repair failed runs](https://docs.databricks.com/aws/en/jobs/repair-job-failures)
`
      },
      {
        id: 'jobs-triggers',
        title: 'Job triggers: time-based vs data-driven',
        body: `
A **trigger** decides when a job starts. The outline names three (scheduled, file arrival, table update) and asks you to choose between **time-based** and **data-driven** triggers.

| Trigger | Starts a run when | Use it when |
|---|---|---|
| **Scheduled** | the clock says so (simple interval or a [cron](https://en.wikipedia.org/wiki/Cron) expression with a time zone) | data arrives on a known timetable, or the business needs a report at 06:00 regardless |
| **File arrival** | new files appear in a monitored Unity Catalog **external location** or **volume** | files land at unpredictable times; you want to react soon after and pay nothing while idle |
| **Table update** | one or more Unity Catalog tables you list are updated | the job depends on another team's or pipeline's tables, not on a clock |
| **Continuous** | the previous run ends (a new run starts immediately; it cannot be combined with other triggers) | near-real-time processing with an always-on cost |
| **None (manual)** | someone clicks Run now, or an external tool calls the API | ad hoc or externally orchestrated |

(The docs also list Beta triggers such as *job completion* and *model update*, as of late 2026.)

**Data-driven vs time-based, with the classic exam scenario.** A vendor drops compressed JSON files into cloud storage at random times: several in an hour, then nothing for most of a day. The team wants each drop processed soon after it lands, no operator watching, no compute during idle hours, and no runs that find nothing.

- *Scheduled every 5 minutes*: processes soon, but launches hundreds of runs that find nothing. Wrong.
- *Continuous*: always running, always billing. Wrong.
- *Manual*: needs an operator. Wrong.
- **File arrival trigger** on that location: runs only when new files appear. Right. The job's notebook then uses Auto Loader (with \`availableNow\`) to process exactly the new files.

Choose **time-based** when consumers expect data at fixed times, when sources deliver on a timetable, or to batch many small arrivals into one cheaper run. Choose **data-driven** when arrivals are irregular or when your job should run right after upstream data changes (table update triggers replace fragile "run at 02:30 and hope the upstream job finished" chains).

**Settings worth knowing.** File arrival and table update triggers have advanced options such as a minimum time between triggered runs and waiting for updates to settle, which stop a burst of files or commits from starting many runs. Pausing a trigger keeps the job but stops automatic runs.

\`\`\`yaml
# Job definition fragment as it might appear in a bundle (YAML)
trigger:
  pause_status: UNPAUSED
  file_arrival:
    url: /Volumes/main/landing/vendor_drop/
# or, time-based:
schedule:
  quartz_cron_expression: "0 0 6 * * ?"     # 06:00 every day (Quartz cron has a seconds field)
  timezone_id: "America/Phoenix"
\`\`\`

**Trigger vs dependency.** Inside one job, use task dependencies. Across jobs owned by different teams, use a table update trigger (react to the data) or a Run Job task (when one job should explicitly call another).

**Traps:**
- Databricks scheduled jobs use **Quartz** cron syntax, which has a seconds field; a five-field Unix cron string is not valid as-is.
- A file arrival trigger starts the job; it does not by itself tell your code which files are new. Auto Loader or COPY INTO still does the bookkeeping.
- A continuous trigger is not "streaming for free": you pay for compute the whole time.

**Learn more:** [Job triggers](https://docs.databricks.com/aws/en/jobs/triggers) · [File arrival triggers](https://docs.databricks.com/aws/en/jobs/file-arrival-triggers)
`
      },
      {
        id: 'git-folders-and-bundles',
        title: 'CI/CD: Git folders and Declarative Automation Bundles',
        body: `
**[CI/CD](https://en.wikipedia.org/wiki/CI/CD)** (continuous integration / continuous delivery) means code changes go through version control, automated checks and a repeatable deployment, instead of someone editing production by hand.

### Git folders (formerly Repos)

A **[Git folder](https://docs.databricks.com/aws/en/repos/)** is a workspace folder linked to a remote Git repository (GitHub, GitLab, Azure DevOps, Bitbucket). From the UI's Git dialog you can:

- **clone** a repo, **create a branch** and **switch branches**;
- see changed files, then **Commit & Push**;
- **Pull** others' changes; **merge** and **rebase**, resolving conflicts in the UI.

**Pull requests** are opened in your Git provider (the docs point you to the provider's interface); the Git dialog helps you get there, but the review and merge happen on GitHub/GitLab/etc. Typical flow: create a feature branch in the Git folder, edit notebooks, commit and push, open a PR in the provider, review, merge to \`main\`, and let CI deploy.

Each user should work in **their own** Git folder clone; a production Git folder is updated by automation, not edited by hand.

### Declarative Automation Bundles (formerly Databricks Asset Bundles, DABs)

A **[bundle](https://docs.databricks.com/aws/en/dev-tools/bundles/)** describes a project as code: source files plus YAML that defines jobs, pipelines and other workspace resources, and **targets** (dev, test, prod). It was renamed from *Databricks Asset Bundles* to *Declarative Automation Bundles* in March 2026; the CLI commands did not change. This is infrastructure as code, similar in spirit to Terraform but focused on Databricks projects.

\`\`\`yaml
# databricks.yml
bundle:
  name: orders_etl
variables:
  catalog:
    description: target catalog
    default: dev
  db_password:
    description: set from the BUNDLE_VAR_db_password environment variable in CI
resources:
  jobs:
    nightly_orders:
      name: nightly-orders
      tasks:
        - task_key: ingest
          notebook_task:
            notebook_path: ./src/ingest.ipynb
            base_parameters:
              catalog: \${var.catalog}
targets:
  dev:
    mode: development
    default: true
    workspace:
      host: https://dev-workspace.cloud.databricks.com
  prod:
    mode: production
    workspace:
      host: https://prod-workspace.cloud.databricks.com
    variables:
      catalog: prod
\`\`\`

**Variables and overrides.** Declare under \`variables\`, reference as \`\${var.name}\`. A value can come from (highest priority first) the \`--var\` CLI flag, a **\`BUNDLE_VAR_<name>\` environment variable**, a \`variable-overrides.json\` file, the target's \`variables\` block, or the \`default\`. Targets can also override resource settings (cluster size, schedule) for that environment. So the **same codebase** is promoted dev -> test -> prod with only configuration changing. Secrets come in through environment variables set from your CI secret store, or better, live in Databricks secret scopes; never in \`databricks.yml\`.

**Deployment modes.** \`mode: development\` prefixes resource names with \`[dev your_name]\`, **pauses schedules and triggers**, and allows concurrent runs, so developers do not collide or fire production schedules. \`mode: production\` validates stricter settings (for example, a service principal via \`run_as\`, no per-user paths, no cluster overrides).

### The Databricks CLI in CI/CD

\`\`\`sh
databricks bundle init                 # start from a template
databricks bundle validate -t dev      # check config and variable resolution
databricks bundle deploy -t dev        # upload files and create/update resources
databricks bundle run -t dev nightly_orders   # run a job or pipeline by resource key
databricks bundle deploy -t prod       # same code, prod target
databricks bundle destroy -t dev       # remove what the bundle deployed
\`\`\`

In CI (for example GitHub Actions), install the CLI, authenticate as a **service principal** (a non-human identity) using environment variables such as \`DATABRICKS_HOST\`, \`DATABRICKS_CLIENT_ID\` and \`DATABRICKS_CLIENT_SECRET\` from the CI secret store, then run \`validate\` on pull requests and \`deploy -t prod\` on merge to main.

**Traps:**
- Notebook revision history is not version control for deployment.
- "Encrypt the password into databricks.yml" is not a feature; use \`BUNDLE_VAR_\` from a CI secret, or a secret scope.
- Bundle variables are **deployment-time**; values that change per run are **job parameters**.

**Learn more:** [Declarative Automation Bundles](https://docs.databricks.com/aws/en/dev-tools/bundles/) · [Bundle variables](https://docs.databricks.com/aws/en/dev-tools/bundles/variables) · [Git folders](https://docs.databricks.com/aws/en/repos/)
`
      },
      {
        id: 'monitoring-troubleshooting',
        title: 'Monitoring jobs and diagnosing cluster, library and memory failures',
        body: `
### Watching job health in the Lakeflow Jobs UI

- **Jobs & Pipelines list**: each job with its trigger and the result of the last runs at a glance.
- **Runs tab**: recent runs across jobs, a finished-runs graph and top error types.
- **Matrix view** (a single job's run history): one column per run, a bar for **total run duration** and one row per **task**, colour-coded by status. This is where you **compare today's duration against the historical baseline**: a run twice as long as the previous twenty stands out immediately, and you can see *which task* grew.
- **Run details**: a **Graph** view of the DAG (spot the upstream task that failed and blocked everything after it), a **Timeline** view (long tasks and overlap), and a **List** view.
- **Statuses** you must read correctly: *Queued, Pending, Running, Succeeded, Succeeded with failures, Failed, Timed Out, Skipped, Canceled*. Tasks downstream of a failure show as not run (upstream failed / skipped) rather than failed themselves.
- **Notifications** (email, Slack, webhooks) on start, success, failure, and duration warning.

Run history is kept for 60 days in the UI; for longer trend analysis, query the **system tables** for jobs (as of late 2026, under \`system.lakeflow\`).

**Reading health:** a rising failure rate on one task (often the same error type), run durations creeping up as data grows, and tasks stuck *Pending* waiting for compute are the three patterns to look for. Fix the earliest failing task in the graph first; everything after it is a symptom.

### Cluster startup failures

A classic cluster that will not start usually fails for one of these, visible in the cluster's **event log**:

- **Cloud capacity or quota**: the instance type is not available in the zone, or the account hit its vCPU quota. Try another instance type/zone, or use serverless or pools.
- **Permissions/networking**: the cloud role or network settings do not allow launching instances.
- **Init script failure**: a script that runs on each node at startup exited with an error; check the init script logs.
- **Invalid configuration**: a bad Spark config or a cluster policy violation.

### Library conflicts

A **library** is a package installed on compute (PyPI, Maven, wheel files in a volume). Conflicts happen when your version clashes with one already in the Databricks Runtime or with another library. Symptoms: \`ImportError\`, \`ModuleNotFoundError\`, \`NoSuchMethodError\` (JVM), or a library stuck in *Failed* status on the cluster's Libraries tab.

\`\`\`python
# Databricks notebook only: notebook-scoped install, pinned, then restart Python
%pip install requests==2.32.3
dbutils.library.restartPython()
\`\`\`

Fixes: pin versions, prefer notebook-scoped \`%pip\` (affects only that notebook) over cluster-wide installs, check which version the runtime already ships, and on serverless use the notebook's **environment** settings.

### Out-of-memory (OOM)

- **Driver OOM**: \`collect()\` or \`toPandas()\` on a big DataFrame, a huge broadcast, or many notebooks sharing one driver. A typical message is that the Spark driver stopped unexpectedly and is restarting. Fix: keep results distributed (write to a table, \`limit\`, aggregate first), or use a larger driver.
- **Executor OOM**: one giant partition (skew), too few shuffle partitions, exploding arrays. Look for tasks that die with memory errors and for spill in the Spark UI. Fix the data distribution first; adding memory is the last resort.

**Learn more:** [Monitor jobs](https://docs.databricks.com/aws/en/jobs/monitor) · [Compute troubleshooting](https://docs.databricks.com/aws/en/compute/troubleshooting/) · [Libraries](https://docs.databricks.com/aws/en/libraries/)
`
      },
      {
        id: 'spark-ui-bottlenecks',
        title: 'Spark UI: finding skew, shuffle and spill',
        body: `
The **[Spark UI](https://spark.apache.org/docs/latest/web-ui.html)** shows what your query actually did. On Databricks, open it from the cluster or from a job run (serverless shows a query profile instead, with similar ideas). Tabs: **Jobs**, **Stages**, **SQL / DataFrame** (the physical plan with row counts), **Executors**, **Storage**, **Environment**.

The outline asks you to read **stage-level metrics**. Open the slowest stage and look at the **Summary Metrics** table: Min, 25th percentile, Median, 75th percentile and Max for task **Duration**, **Shuffle Read Size**, **Shuffle Write Size**, **Spill (Memory)** and **Spill (Disk)**.

### Data skew

**Skew** means a few keys hold most of the rows, so one partition (one task) is far bigger than the others.

**Symptom:** Max is many times the Median. Example: median task 30 s, max 10 min; median shuffle read 400 MB, max 5 GB. The stage waits for that one straggler; adding nodes does not help because one task runs on one core.

**Fixes:**
- **AQE skew join handling** splits oversized partitions **in sort-merge and shuffle-hash joins** automatically. It does **not** fix skew in a \`groupBy\` aggregation.
- **Broadcast** the small side of the join so the big side never shuffles.
- **Salting**: add a random number to the hot key so its rows spread over N partitions, aggregate, then aggregate again without the salt.

\`\`\`python
# Databricks / PySpark only: two-stage aggregation with a salt
from pyspark.sql import functions as F
N = 16
partial = (orders.withColumn("salt", (F.rand() * N).cast("int"))
           .groupBy("customer_id", "salt").agg(F.sum("amount").alias("part_sum")))
total = partial.groupBy("customer_id").agg(F.sum("part_sum").alias("amount"))
\`\`\`

Sums and counts can be combined this way; an exact distinct count cannot be summed across salts.

### Shuffle

A **shuffle** moves rows across the network so equal keys meet (joins, groupBy, distinct, repartition). It shows as **Shuffle Write** in one stage and **Shuffle Read** in the next. Big shuffle numbers mean network and disk cost.

**Fixes:** filter rows and select only needed columns *before* the join or aggregation; broadcast small tables; avoid unnecessary \`repartition\`; pre-aggregate.

### Spill

**Spill** happens when a task's data does not fit in execution memory, so Spark writes it to disk and reads it back. **Spill (Disk)** above zero in many tasks means slow stages.

**Fixes:** more and smaller partitions (raise \`spark.sql.shuffle.partitions\` or let AQE handle it), fix skew (spill often appears only in the skewed task), memory-optimised instance types, or reduce data earlier.

### Quick diagnosis table

| You see | Likely cause | First fix |
|---|---|---|
| One task much slower, max >> median | skew | salt (aggregations) / AQE skew join or broadcast (joins) |
| Huge shuffle read/write on a join | big-big join or a missed broadcast | filter early, broadcast the small side |
| Spill (Disk) in most tasks | partitions too large | more shuffle partitions |
| Thousands of tasks of a few KB | too many partitions / small files | fewer partitions, OPTIMIZE / liquid clustering |
| Executors idle, one task running | skew or a single-partition read (JDBC without partitioning) | spread the work |

**Traps:**
- Lowering \`spark.sql.shuffle.partitions\` makes partitions *bigger*: worse for skew and spill.
- "Just add workers" is the distractor for skew questions.
- AQE being enabled does not mean skew is handled for aggregations.

**Learn more:** [Spark web UI](https://spark.apache.org/docs/latest/web-ui.html) · [Databricks Spark UI guide](https://docs.databricks.com/aws/en/optimizations/spark-ui-guide/) · [Adaptive query execution](https://docs.databricks.com/aws/en/optimizations/aqe)
`
      },
      {
        id: 'clustering-predictive-optimization',
        title: 'Liquid clustering and predictive optimization',
        body: `
### The problem: data layout

Queries are fast when they can **skip** files. Delta keeps min/max statistics per file; if rows for the same customer or date are spread across every file, no file can be skipped. Two older answers:

- **Hive-style partitioning** (\`PARTITIONED BY (country)\`): one folder per value. Great for low-cardinality columns queried by that column; terrible for high-cardinality ones (millions of tiny folders and files), and the choice is fixed: changing it means rewriting the table.
- **Z-ordering** (\`OPTIMIZE t ZORDER BY (col)\`): co-locates similar values within files. Not incremental: each run rewrites lots of data, and you must remember to run it.

### Liquid clustering

**[Liquid clustering](https://docs.databricks.com/aws/en/delta/clustering)** replaces both for new tables (Databricks recommends it for all new tables). You declare **clustering keys**; Databricks organises data by those keys **incrementally**, rewriting only what needs it.

\`\`\`sql
-- Databricks SQL only
CREATE TABLE main.silver.events (event_id BIGINT, customer_id BIGINT, event_ts TIMESTAMP, kind STRING)
CLUSTER BY (customer_id, event_ts);

ALTER TABLE main.silver.events CLUSTER BY (kind, event_ts);   -- change keys: no full rewrite needed
ALTER TABLE main.silver.events CLUSTER BY NONE;               -- remove clustering
OPTIMIZE main.silver.events;                                  -- cluster new data incrementally
OPTIMIZE main.silver.events FULL;                             -- recluster everything (e.g. after changing keys)
CREATE TABLE main.silver.clicks CLUSTER BY AUTO AS SELECT * FROM main.bronze.clicks;  -- let Databricks pick keys
\`\`\`

Key facts (as of late 2026):

- Up to **four** clustering keys; choose columns used in filters, high cardinality is fine.
- **Not compatible** with partitioning or Z-ORDER on the same table.
- Keys can be **changed** later without rewriting existing data immediately.
- **Automatic liquid clustering** (\`CLUSTER BY AUTO\`) lets Databricks choose and evolve keys based on the query workload; it requires predictive optimization.
- Helps especially with high-cardinality filters, skewed data, fast-growing tables, concurrent writers, and access patterns that change.

### Predictive optimization

**[Predictive optimization](https://docs.databricks.com/aws/en/optimizations/predictive-optimization)** runs maintenance for you on **Unity Catalog managed tables**: **OPTIMIZE** (compaction and incremental clustering), **VACUUM** (removing unreferenced old files) and **ANALYZE** (refreshing statistics for the query optimizer). Databricks decides when it is worth running based on how the table is used.

- Enabled **by default** (as of late 2026); catalogs and schemas inherit the account setting and can override it.
- Runs on **serverless compute for jobs** and is billed under a serverless jobs SKU.
- Does **not** run on **external** tables: a concrete reason to prefer managed tables.

\`\`\`sql
ALTER CATALOG main ENABLE PREDICTIVE OPTIMIZATION;
ALTER SCHEMA main.staging DISABLE PREDICTIVE OPTIMIZATION;
ALTER SCHEMA main.silver INHERIT PREDICTIVE OPTIMIZATION;
\`\`\`

**Putting it together:** a managed table with \`CLUSTER BY AUTO\` and predictive optimization on is the low-maintenance default: no partition design, no OPTIMIZE/VACUUM schedule, keys that follow the workload.

**Traps:**
- Liquid clustering is not "partitioning with a new name"; it does not create folders per value.
- Predictive optimization does nothing for external tables.
- Z-ORDER and CLUSTER BY cannot be combined.
- Partitioning a table by a high-cardinality column like \`customer_id\` is a classic wrong answer.

**Learn more:** [Liquid clustering](https://docs.databricks.com/aws/en/delta/clustering) · [Predictive optimization](https://docs.databricks.com/aws/en/optimizations/predictive-optimization)
`
      },
      {
        id: 'managed-external',
        title: 'Managed vs external tables in Unity Catalog',
        body: `
Every Unity Catalog table is either **managed** or **external**. The difference is **who owns the files**.

| | Managed table | External table |
|---|---|---|
| Where data lives | UC-managed storage for the schema/catalog/metastore; you do not choose the path | a path **you** give with \`LOCATION\`, inside a registered **external location** |
| Formats | Delta (or managed Iceberg) | Delta, CSV, JSON, Avro, Parquet, ORC, text |
| \`DROP TABLE\` | metadata removed; data files purged after the recovery window (\`UNDROP\` works for **7 days** by default) | only metadata removed; **files stay** in your storage |
| Automatic maintenance | predictive optimization, automatic liquid clustering | no |
| Access from outside Databricks | through UC (APIs, open catalog interfaces) | other tools can read files directly, but UC permissions are not enforced on direct file access |
| Recommended | yes, the default | when data must stay at a specific path or be read directly by other systems |

An **external location** pairs a cloud path with a **storage credential** (a cloud identity such as an IAM role or managed identity) so UC can reach that storage. Creating an external table needs \`CREATE EXTERNAL TABLE\` on the external location plus \`USE CATALOG\`, \`USE SCHEMA\` and \`CREATE TABLE\` on the parents.

\`\`\`sql
-- Databricks SQL only
-- managed
CREATE TABLE main.sales.orders (order_id BIGINT, amount DECIMAL(10,2));

-- external
CREATE TABLE main.sales.orders_ext (order_id BIGINT, amount DECIMAL(10,2))
LOCATION 's3://acme-data/sales/orders_ext';

-- modify
ALTER TABLE main.sales.orders ADD COLUMN channel STRING;
ALTER TABLE main.sales.orders RENAME TO main.sales.orders_v2;
COMMENT ON TABLE main.sales.orders_v2 IS 'Silver orders, one row per order';

-- which kind is it?
DESCRIBE TABLE EXTENDED main.sales.orders_ext;   -- Type: EXTERNAL, Location: s3://...

-- delete
DROP TABLE main.sales.orders_v2;     -- managed: recoverable with UNDROP within the window
UNDROP TABLE main.sales.orders_v2;
DROP TABLE main.sales.orders_ext;    -- external: files remain in S3
\`\`\`

### Converting between them

**External to managed** (Databricks Runtime 17.3 LTS+ or serverless, as of late 2026):

\`\`\`sql
ALTER TABLE main.sales.orders_ext SET MANAGED;    -- moves data into managed storage, keeps history and name
\`\`\`

Readers and writers keep using the table name. Restart streaming jobs afterwards, and stop OPTIMIZE jobs on the table during the conversion.

**Roll back** within **14 days**:

\`\`\`sql
ALTER TABLE main.sales.orders_ext UNSET MANAGED;  -- points the table back to its original external location
\`\`\`

Databricks keeps the original external data for 14 days to make rollback possible. Writes made after the conversion are preserved by the rollback.

**Managed to external** in general (outside that rollback): there is no one-line command; you create a new external table from the data (for example \`CREATE TABLE ... LOCATION ... AS SELECT * FROM managed_table\`, or a \`DEEP CLONE\` to a location), switch consumers, then drop the old one.

**Traps:**
- "Dropping an external table deletes the data" is false.
- "Managed tables cannot be recovered after DROP" is false within the UNDROP window.
- \`RESTORE TABLE ... VERSION AS OF\` (time travel) does not undo a managed conversion; \`UNSET MANAGED\` does.
- Pointing two external tables at the same path is a recipe for corruption; UC blocks overlapping paths.

**Learn more:** [Managed tables](https://docs.databricks.com/aws/en/tables/managed) · [External tables](https://docs.databricks.com/aws/en/tables/external) · [Convert external to managed](https://docs.databricks.com/aws/en/tables/convert-external-managed)
`
      },
      {
        id: 'privileges',
        title: 'Access control: securables, principals, GRANT, REVOKE and DENY',
        body: `
Unity Catalog permissions answer "**who** can do **what** on **which object**".

- **Principals** (who): **users**, **groups** (always grant to groups, not individuals; groups are defined at the account level), and **service principals** (non-human identities for jobs and CI/CD).
- **Securables** (which object), in a hierarchy: **metastore** > **catalog** > **schema** > table / view / materialized view / volume / function / model. Also connections, external locations and storage credentials.
- **Privileges** (what): \`USE CATALOG\`, \`USE SCHEMA\` (needed to reach anything inside), \`SELECT\` (read), \`MODIFY\` (insert/update/delete), \`CREATE SCHEMA\`, \`CREATE TABLE\`, \`CREATE VOLUME\`, \`READ VOLUME\`, \`WRITE VOLUME\`, \`EXECUTE\` (functions), \`BROWSE\` (see metadata only), \`MANAGE\` (manage grants and drop, without owning), \`ALL PRIVILEGES\`.

**Inheritance:** a privilege granted on a catalog or schema applies to everything inside it, including objects created later. So \`GRANT SELECT ON SCHEMA main.gold TO analysts\` covers every current and future table in \`main.gold\`.

**To read one table a user needs three things:** \`USE CATALOG\` on the catalog, \`USE SCHEMA\` on the schema, \`SELECT\` on the table (or on a parent). Missing \`USE\` privileges is the most common "I was granted SELECT but still get permission denied" cause.

\`\`\`sql
-- Databricks SQL only. Principal names go in backticks.
GRANT USE CATALOG ON CATALOG main TO \`analysts\`;
GRANT USE SCHEMA, SELECT ON SCHEMA main.gold TO \`analysts\`;
GRANT MODIFY ON TABLE main.silver.orders TO \`etl-service-principal\`;
GRANT READ VOLUME ON VOLUME main.landing.raw TO \`data-engineers\`;
REVOKE MODIFY ON TABLE main.silver.orders FROM \`etl-service-principal\`;
SHOW GRANTS ON TABLE main.silver.orders;
ALTER TABLE main.gold.daily_revenue OWNER TO \`data-platform-admins\`;
\`\`\`

The same can be done in **Catalog Explorer** (the UI): open the object, *Permissions* tab, *Grant*.

**Owners** have full control of an object and can grant on it. Prefer a **group** as owner so ownership does not leave with a person. Workspace and metastore admins have broad rights.

### What about DENY?

The outline mentions GRANT, REVOKE **and DENY**. Know the nuance (as of late 2026):

- The classic SQL \`DENY\` statement works **only on the legacy \`hive_metastore\`** catalog. It is **not supported by Unity Catalog**.
- In Unity Catalog, the default is **deny by default**: no grant means no access. You restrict by not granting, or by **REVOKE**.
- For explicit denials, Unity Catalog has **ABAC DENY policies** (Beta), created with \`CREATE POLICY ... DENY ...\`. A DENY policy overrides any grant of the same privilege, including grants via groups, inheritance or ownership. In the current Beta it can deny only the \`MANAGE ACCESS CONTROL\` privilege (stopping someone from granting, revoking or changing ownership), not \`SELECT\`. Row and column restrictions use filters and masks (next section).

### Around the edges (Unity Catalog features you should recognise)

- **[Lineage](https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-lineage)**: UC records table- and column-level lineage automatically for queries it governs, viewable in Catalog Explorer: which job built this table, which dashboards read it.
- **Audit logs** and **system tables** record who accessed what.
- **[OpenSharing](https://docs.databricks.com/aws/en/delta-sharing/)** (the docs' current name; formerly **Delta Sharing**): an open protocol to share tables and other assets with other organisations, Databricks-to-Databricks or to any platform.
- **[Lakehouse Federation](https://docs.databricks.com/aws/en/query-federation/)**: query external databases (PostgreSQL, Snowflake and others) through a UC **connection** and **foreign catalog**, read-only, governed by UC, without copying data.

**Traps:**
- Granting \`SELECT\` on a table without \`USE CATALOG\`/\`USE SCHEMA\` does not let anyone read it.
- \`ALL PRIVILEGES\` does not transfer ownership.
- Granting to individual users instead of groups does not scale and is a wrong "best practice" answer.

**Learn more:** [Manage privileges](https://docs.databricks.com/aws/en/data-governance/unity-catalog/manage-privileges/) · [Privilege reference](https://docs.databricks.com/aws/en/data-governance/unity-catalog/manage-privileges/privileges) · [DENY (legacy)](https://docs.databricks.com/aws/en/sql/language-manual/security-deny)
`
      },
      {
        id: 'row-column-abac',
        title: 'Row filters, column masks and ABAC policies',
        body: `
Table-level grants are all-or-nothing. **Fine-grained access control** shows different users different **rows** or different **values** of the same table.

- A **row filter** is a SQL function returning a boolean, attached to a table: a row is visible only when the function returns true for the current user.
- A **column mask** is a SQL function attached to a column: it returns the real value or a masked one, depending on who asks.

Both usually call **\`is_account_group_member('group')\`**, which is true when the querying user is in that account-level group.

\`\`\`sql
-- Databricks SQL only (Unity Catalog, DBR 12.2 LTS+ or serverless / SQL warehouse)

-- Column mask: only finance sees full card numbers
CREATE OR REPLACE FUNCTION main.security.mask_card(card STRING)
RETURNS STRING
RETURN CASE WHEN is_account_group_member('finance_team') THEN card
            ELSE concat('****-****-****-', right(card, 4)) END;

ALTER TABLE main.sales.payments
  ALTER COLUMN credit_card_number SET MASK main.security.mask_card;

-- Row filter: admins see everything, everyone else sees only US rows
CREATE OR REPLACE FUNCTION main.security.us_only(region STRING)
RETURNS BOOLEAN
RETURN is_account_group_member('admins') OR region = 'US';

ALTER TABLE main.sales.orders SET ROW FILTER main.security.us_only ON (region);

-- Remove them
ALTER TABLE main.sales.payments ALTER COLUMN credit_card_number DROP MASK;
ALTER TABLE main.sales.orders DROP ROW FILTER;
\`\`\`

The function's parameter type must match the column type. The table owner (or someone with \`MANAGE\`) sets them, and the policy applies everywhere the table is queried: notebooks, SQL warehouses, dashboards.

**Older alternative: dynamic views.** A view that uses \`is_account_group_member\` in \`CASE\`/\`WHERE\`, with users granted the view instead of the table. It still works, but users must be kept away from the base table, and every new consumer needs the view.

### ABAC: policies driven by tags

Per-table filters and masks do not scale to thousands of tables. **[Attribute-based access control](https://en.wikipedia.org/wiki/Attribute-based_access_control)** (ABAC) decides access from **attributes** instead of listing objects. In Unity Catalog:

1. Data stewards attach **governed tags** to columns and tables (for example \`pii = email\`, \`pci = card\`).
2. Someone with \`MANAGE\` creates a **policy** on a **catalog or schema** (also table level; metastore level is Beta) saying: for tables/columns with tag X, apply this **row filter** or **column mask** function, **to** these principals, **except** those.
3. The policy applies automatically to every current and future matching object in scope. Tag a new column \`pii\` and it is masked with no further work.

\`\`\`sql
-- Shape of a column mask policy (Databricks SQL only; illustrative)
CREATE POLICY mask_pii_email
ON SCHEMA main.crm
COLUMN MASK main.security.mask_email
TO \`account users\` EXCEPT \`privacy_officers\`
FOR TABLES
MATCH COLUMNS has_tag_value('pii', 'email') AS e
ON COLUMN e;
\`\`\`

**When to use which:** one sensitive column on one table: a column mask. A rule like "every PII column in this catalog is masked for everyone but the privacy team": an ABAC policy. Simple read restriction on a whole table: just do not grant \`SELECT\`.

**Traps:**
- A column mask changes what is *returned*; it does not hide the column's existence. To hide the table entirely, do not grant SELECT.
- "Create a separate redacted copy of the table per group" duplicates data and drifts out of date: a distractor.
- Cloud IAM roles act at the storage level and cannot mask a single column for SQL users.
- \`DENY\` on a column is not how UC masks data.

**Learn more:** [Row filters and column masks](https://docs.databricks.com/aws/en/tables/row-and-column-filters) · [ABAC in Unity Catalog](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/) · [is_account_group_member](https://docs.databricks.com/aws/en/sql/language-manual/functions/is_account_group_member)
`
      }
    ],
    quiz: [
      { kind: 'concept', q: 'Which current product name replaced Delta Live Tables (DLT)?', choices: ['Lakeflow Spark Declarative Pipelines (exam guide: Lakeflow Declarative Pipelines)', 'Lakeflow Jobs', 'Declarative Automation Bundles', 'Lakehouse Federation'], answer: 0, explain: 'DLT became Lakeflow (Spark) Declarative Pipelines; newer docs just say Lakeflow pipelines. Lakeflow Jobs was Workflows, bundles were Databricks Asset Bundles, and Lakehouse Federation queries external databases.' },
      { kind: 'concept', q: 'Auto Loader reads JSON with no schema given and cloudFiles.inferColumnTypes unset. What type are the inferred columns?', choices: ['All strings', 'Inferred numeric and date types', 'Binary', 'Whatever the first file suggests, then fixed forever'], answer: 0, explain: 'For JSON and CSV, Auto Loader infers every column as string unless inferColumnTypes is true; schema hints can pin specific types.' },
      { kind: 'concept', q: 'What does the addNewColumns schema evolution mode do when a new column appears?', choices: ['Fails the stream once and records the wider schema; a restart continues', 'Silently ignores the column forever', 'Puts the column in _rescued_data and never fails', 'Drops the file'], answer: 0, explain: 'addNewColumns is the default without a provided schema: fail, update schema, restart. rescue keeps running and uses _rescued_data; none ignores new columns.' },
      { kind: 'pattern', q: 'A small country lookup table (2 MB) is joined to a 2 TB fact table. Which join strategy avoids shuffling the big table?', choices: ['Broadcast join of the lookup table', 'Cross join', 'Sort-merge join with more shuffle partitions', 'Union then filter'], answer: 0, explain: 'Broadcasting copies the small table to every executor so the fact table stays where it is. Spark does this automatically under autoBroadcastJoinThreshold (10 MB default).' },
      { kind: 'bug', q: 'df1.union(df2) produced amounts in the name column. Why?', choices: ['union matches columns by position, and the two DataFrames list columns in different orders', 'union removes duplicates', 'union requires a join key', 'union casts every column to string'], answer: 0, explain: 'PySpark union is positional (and keeps duplicates, like SQL UNION ALL). unionByName matches by column name.' },
      { kind: 'concept', q: 'Which setting changes the number of partitions after a DataFrame groupBy shuffle?', choices: ['spark.sql.shuffle.partitions', 'spark.default.parallelism', 'spark.driver.memory', 'spark.sql.autoBroadcastJoinThreshold'], answer: 0, explain: 'spark.default.parallelism is the RDD-side default; DataFrame and SQL shuffles use spark.sql.shuffle.partitions (default 200, or auto/AQE-coalesced on Databricks).' },
      { kind: 'concept', q: 'Rows in an upstream table are sometimes updated and deleted. Which gold object keeps a precomputed aggregate of it correct?', choices: ['Materialized view', 'Streaming table', 'Temporary view inside a notebook', 'A volume'], answer: 0, explain: 'Streaming tables assume append-only sources. A materialized view recomputes (incrementally when possible) to reflect updates and deletes.' },
      { kind: 'concept', q: 'What is the default action of a pipeline expectation with no ON VIOLATION clause?', choices: ['Keep the row and record the violation in metrics', 'Drop the row', 'Fail the update', 'Move the row to a quarantine table'], answer: 0, explain: 'Plain EXPECT is warn: rows are kept, violations counted. DROP ROW and FAIL UPDATE must be specified; quarantine is a pattern you build.' },
      { kind: 'pattern', q: 'A cleanup task must run after the main tasks whether they succeed or fail. Which Run if condition?', choices: ['All done', 'All succeeded', 'At least one failed', 'None failed'], answer: 0, explain: 'All done runs once upstream tasks finish regardless of outcome. All succeeded (default) skips it on failure; At least one failed skips it on success.' },
      { kind: 'concept', q: 'In a bundle, how do you reference a variable named catalog?', choices: ['${var.catalog}', '{{catalog}}', '$catalog', 'var(catalog)'], answer: 0, explain: 'Bundle substitutions use ${var.name}. Double braces are job dynamic value references, not bundle variables.' },
      { kind: 'complexity', q: 'In the Spark UI, median task shuffle read is 300 MB and max is 6 GB in a groupBy stage. What is it and what helps?', choices: ['Key skew; salt the key and aggregate in two steps', 'Too few executors; add nodes', 'Too many partitions; lower shuffle partitions', 'A driver problem; raise driver memory'], answer: 0, explain: 'Max far above median is skew. AQE skew handling covers joins, not aggregations, so salting spreads the hot key. More nodes or fewer partitions do not split one giant task.' },
      { kind: 'concept', q: 'Which tables does predictive optimization maintain?', choices: ['Unity Catalog managed tables', 'External tables only', 'Any Parquet folder', 'hive_metastore tables'], answer: 0, explain: 'Predictive optimization runs OPTIMIZE, VACUUM and ANALYZE on UC managed tables only.' },
      { kind: 'bug', q: 'An analyst has SELECT on main.gold.sales but gets a permission error. What is most likely missing?', choices: ['USE CATALOG on main and USE SCHEMA on main.gold', 'MODIFY on the table', 'Ownership of the table', 'A SQL warehouse restart'], answer: 0, explain: 'Reading a table needs USE CATALOG, USE SCHEMA and SELECT. MODIFY is for writes; ownership is not required.' },
      { kind: 'concept', q: 'What does DROP TABLE do to an external Unity Catalog table?', choices: ['Removes the metadata; the files stay in cloud storage', 'Deletes the files immediately', 'Deletes the files after 7 days', 'Converts it to a managed table'], answer: 0, explain: 'External table files are yours; UC only forgets the table. Managed tables are the ones whose files are purged after the UNDROP window.' }
    ],
    cards: [
      { id: 'exam-format', front: 'DE Associate format (May 2026 version)?', back: '45 scored multiple-choice (plus up to 10 unscored), 90 min, USD 200, valid 2 years, 7 sections.' },
      { id: 'weights', front: 'Section weights?', back: 'Platform 6, Ingestion 21, Transformation 22, Lakeflow Jobs 16, CI/CD 10, Troubleshooting 10, Governance 15 (%).' },
      { id: 'renames', front: 'Four renames to know', back: 'DLT -> Lakeflow (Spark) Declarative Pipelines; Workflows -> Lakeflow Jobs; Databricks Asset Bundles -> Declarative Automation Bundles; Repos -> Git folders.' },
      { id: 'delta-log', front: 'What gives Delta Lake ACID?', back: 'The _delta_log transaction log of ordered commits over immutable Parquet files, plus optimistic concurrency.' },
      { id: 'vacuum', front: 'VACUUM default retention?', back: '7 days. After VACUUM you cannot time travel to versions that needed the deleted files.' },
      { id: 'copy-vs-al', front: 'COPY INTO vs Auto Loader?', back: 'COPY INTO: SQL, thousands of files, idempotent. Auto Loader: streaming source, millions of files, schema inference/evolution, rescued data.' },
      { id: 'al-modes', front: 'Auto Loader file detection modes?', back: 'Directory listing (default) and file notification (recommended at scale, with file events).' },
      { id: 'rescued', front: 'What is _rescued_data?', back: 'Auto Loader column holding data that did not fit the schema (new fields, wrong types), as JSON with the source file path.' },
      { id: 'managed-connectors', front: 'Managed vs standard connectors?', back: 'Managed: Databricks runs the whole ingestion (SaaS, DB CDC). Standard: sources like Auto Loader or Kafka that you use in your own streaming/pipeline code.' },
      { id: 'union', front: 'PySpark union vs SQL UNION?', back: 'DataFrame.union = UNION ALL by position (keeps duplicates). SQL UNION removes duplicates. Use unionByName to match names.' },
      { id: 'approx', front: 'approx_count_distinct?', back: 'HyperLogLog++ estimate of distinct count; bounded relative error (default 0.05); far cheaper than exact countDistinct.' },
      { id: 'broadcast-threshold', front: 'autoBroadcastJoinThreshold default?', back: '10 MB in open-source Spark; -1 disables automatic broadcast.' },
      { id: 'st-vs-mv', front: 'Streaming table vs materialized view?', back: 'ST: append-only source, each row processed once. MV: precomputed query result, refreshed (incrementally when possible), handles updates/deletes.' },
      { id: 'expect-actions', front: 'Expectation actions?', back: 'Warn (default, keep row), DROP ROW, FAIL UPDATE.' },
      { id: 'run-if', front: 'Run if options?', back: 'All succeeded (default), At least one succeeded, None failed, All done, At least one failed, All failed.' },
      { id: 'repair', front: 'Repair run?', back: 'Re-runs only failed/skipped tasks and their dependants, reusing successful task results.' },
      { id: 'triggers', front: 'Data-driven job triggers?', back: 'File arrival (new files in a UC external location/volume) and table update (listed UC tables change).' },
      { id: 'bundle-var-env', front: 'Pass a secret to a bundle variable in CI?', back: 'Environment variable BUNDLE_VAR_<name> from the CI secret store (or use a Databricks secret scope).' },
      { id: 'dev-mode', front: 'Bundle mode: development does what?', back: 'Prefixes names with [dev user], pauses schedules/triggers, allows concurrent runs.' },
      { id: 'skew-sign', front: 'Spark UI sign of skew?', back: 'Max task duration / shuffle read far above the median in one stage.' },
      { id: 'liquid', front: 'Liquid clustering key facts?', back: 'CLUSTER BY (up to 4 keys) or AUTO; incremental; keys changeable; replaces partitioning and Z-ORDER; not combinable with them.' },
      { id: 'set-managed', front: 'Convert external to managed, and undo?', back: 'ALTER TABLE t SET MANAGED; undo with ALTER TABLE t UNSET MANAGED within 14 days.' },
      { id: 'deny-uc', front: 'Does SQL DENY work in Unity Catalog?', back: 'No: legacy hive_metastore only. UC is deny-by-default (grant/revoke); explicit denials use ABAC DENY policies (Beta).' },
      { id: 'mask', front: 'Mask a column for everyone but finance?', back: 'Column mask function using is_account_group_member(\'finance_team\'), set with ALTER COLUMN ... SET MASK.' }
    ],
    related: { label: 'Apache Spark and PySpark', href: '#/cs/spark', note: 'Spark internals behind the transformation and tuning sections.' },
    exam: {
      code: 'Databricks DE Associate',
      name: 'Databricks Certified Data Engineer Associate',
      provider: 'Databricks',
      officialUrl: 'https://www.databricks.com/learn/certification/data-engineer-associate',
      asOf: '2026-12-15',
      format: '45 scored multiple-choice questions plus up to 10 unscored; 90 minutes; USD 200 plus tax; online proctored or test center; English, Japanese, Brazilian Portuguese, Korean; no aids; no prerequisites (about 6 months hands-on recommended); valid 2 years; recertify with the renewal exam (25 questions, 60 minutes, online) or the full exam. Retake after 14 days at full fee. Passing score not published: check the official page. Exam version published May 4, 2026; guide updated August 6, 2026.',
      domains: [
        { id: 'platform', name: 'Databricks Intelligence Platform', weight: '6%', sections: ['exam-overview', 'platform-architecture', 'delta-lake', 'compute'] },
        { id: 'ingestion', name: 'Data Ingestion and Loading', weight: '21%', sections: ['ingestion-patterns', 'copy-into-auto-loader', 'connect-jdbc-semistructured'] },
        { id: 'transformation', name: 'Data Transformation and Modeling', weight: '22%', sections: ['bronze-to-silver', 'joins-unions', 'reshape-dedup-aggregate', 'spark-tuning', 'gold-objects', 'data-quality'] },
        { id: 'jobs', name: 'Working with Lakeflow Jobs', weight: '16%', sections: ['jobs-tasks-flow', 'jobs-triggers'] },
        { id: 'cicd', name: 'Implementing CI/CD', weight: '10%', sections: ['git-folders-and-bundles'] },
        { id: 'troubleshooting', name: 'Troubleshooting, Monitoring, and Optimization', weight: '10%', sections: ['monitoring-troubleshooting', 'spark-ui-bottlenecks', 'clustering-predictive-optimization', 'spark-tuning'] },
        { id: 'governance', name: 'Governance and Security', weight: '15%', sections: ['managed-external', 'privileges', 'row-column-abac'] }
      ],
      tips: [
        '**Study the current outline, not the old one.** The May 4, 2026 version replaced the five-section 2025 outline. Material that spends pages on Hive metastore, DBFS mounts, legacy table ACLs or the old DLT syntax is out of date. Re-check the [exam guide](https://www.databricks.com/sites/default/files/2026-10/Databricks-Certified-Data-Engineer-Associate-Exam-Guide-August-2026.pdf) two weeks before your date.',
        '**Learn both names for renamed products.** The exam uses Lakeflow Jobs, Lakeflow Declarative Pipelines, Git folders, Declarative Automation Bundles and standard/dedicated access modes; older study material says Workflows, DLT, Repos, Asset Bundles, shared/single user.',
        '**Most questions are scenarios with one constraint that decides it.** Underline the constraint: "no compute while idle" (file arrival trigger), "millions of files and schema drift" (Auto Loader), "only finance sees the full value" (column mask), "undo the conversion" (UNSET MANAGED), "one slow task" (skew). Then eliminate options that violate it.',
        '**Know the distractor families.** "Add more workers" for skew; "lower shuffle partitions" for spill; "scheduled every 5 minutes" for irregular files; "store the secret in a file/encrypt it in YAML"; "make a copy of the table per group"; "rely on AQE" for skewed aggregations; "DENY on a column" in Unity Catalog.',
        '**Do it hands-on.** Databricks says the exam assumes hands-on experience. Build one small bronze-silver-gold pipeline, one job with a file arrival trigger and a repair run, one bundle deployed to two targets, and one column mask in Free Edition. Seeing the UIs makes monitoring questions easy.',
        '**Time:** 90 minutes for up to 55 questions is about 1.6 minutes each. Flag long scenario questions and come back; unscored questions are unmarked, so treat every question as real.',
        '**Code reading:** expect PySpark and SQL snippets. Practise reading join/union/explode/groupBy code and predicting the output columns and row counts.'
      ],
      plan: [
        '**Week 1, days 1-2 (platform + Delta):** read the platform, Delta and compute sections. In Free Edition create a catalog/schema/volume, upload a CSV, CTAS a table, run DESCRIBE HISTORY, time travel and RESTORE.',
        '**Week 1, days 3-5 (ingestion, 21%):** COPY INTO a folder of JSON files twice (see it skip loaded files). Run Auto Loader with availableNow, add a file with a new column, watch addNewColumns fail and recover, then try rescue mode. Read the Lakeflow Connect overview and the managed connector setup steps.',
        '**Week 1, days 6-7 (transformation, 22%):** write a bronze-to-silver notebook (nulls, casts, dedup with ROW_NUMBER), joins of every type, union vs unionByName, explode, approx_count_distinct and summary(). Build a gold materialized view and a streaming table; add expectations with each action.',
        '**Week 2, days 8-10 (Lakeflow Jobs, 16%):** build a 4-task job with a parallel branch, an If/else task reading a task value, a For each over three regions, retries and a timeout. Break a task on purpose, then Repair run. Add a file arrival trigger on a volume and drop files into it. Look at the Matrix view.',
        '**Week 2, days 11-12 (CI/CD, 10%):** connect a Git folder to a GitHub repo, branch, commit and push, open a PR on GitHub. Create a bundle with databricks bundle init, add a variable and dev/prod targets, then validate and deploy with the CLI.',
        '**Week 2, days 13-14 (troubleshooting, 10%):** create a skewed dataset (90% of rows with one key), groupBy it, read the stage summary metrics, then fix it with salting. Try a broadcast join and compare the SQL plan. Read the liquid clustering and predictive optimization pages; create a CLUSTER BY AUTO table.',
        '**Week 3, days 15-17 (governance, 15%):** grant and revoke on catalog/schema/table to a group, test the USE CATALOG trap, create a managed and an external table and drop both, read the SET MANAGED / UNSET MANAGED page, write a row filter and a column mask with is_account_group_member, and read the ABAC overview.',
        '**Week 3, days 18-21 (exam practice):** take the 55 practice questions here under time (about 80 minutes). For every miss, re-read the section and redo the lab step. Retake missed questions after two days. Book the exam when you score 85%+ on a fresh attempt (a personal rule of thumb; the official passing score is not published).'
      ],
      labs: [
        '**[Databricks Free Edition](https://www.databricks.com/learn/free-edition)**: a no-cost, serverless-only, quota-limited workspace for learners (it replaced Community Edition in 2025). Enough for notebooks, SQL, Unity Catalog objects, Lakeflow pipelines and jobs at small scale. No classic clusters, so practise cluster settings by reading the docs. See the [Free Edition docs](https://docs.databricks.com/aws/en/getting-started/free-edition).',
        '**[Databricks Academy / training](https://www.databricks.com/learn/training/home)**: the exam guide recommends the self-paced courses *Data Ingestion with Lakeflow Connect*, *Deploy Workloads with Lakeflow Jobs*, *DevOps Essentials for Data Engineering*, *Build Data Pipelines with (Apache Spark / Lakeflow) Declarative Pipelines* and *Getting started with Governance*. Self-paced courses have been free to access (as of 2026); the hosted hands-on lab environments are a paid add-on, so do the labs in Free Edition instead.',
        '**Official exam guide sample questions**: the [August 2026 exam guide](https://www.databricks.com/sites/default/files/2026-10/Databricks-Certified-Data-Engineer-Associate-Exam-Guide-August-2026.pdf) contains 10 sample questions with answers and explanations. Do them after this guide.',
        '**Databricks AI Prep Guide**: linked from the exam guide; it shows how to use an AI chat assistant as a tutor primed with the official outline and suggests a 6-10 task hands-on checklist doable in Free Edition.',
        '**Docs tutorials** worth doing end to end: [Auto Loader](https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/auto-loader/), [Lakeflow pipelines](https://docs.databricks.com/aws/en/ldp/), [Lakeflow Jobs](https://docs.databricks.com/aws/en/jobs/), [Declarative Automation Bundles](https://docs.databricks.com/aws/en/dev-tools/bundles/), [row filters and column masks](https://docs.databricks.com/aws/en/tables/row-and-column-filters).',
        'In this app: [Apache Spark](#/cs/spark), [Data engineering](#/cs/data-engineering), [Streaming](#/cs/streaming), and the next step, [Databricks DE Professional](#/certs/databricks-de-professional).'
      ]
    },
    practice: [
      // ---- platform (4)
      { domain: 'platform', q: 'A team needs quick rollback after bad loads, a full change history for auditors, and one governed copy of data for both BI and ML. Which approach fits?', choices: ['Delta Lake tables (ACID, history, time travel) governed by Unity Catalog', 'Nightly CSV snapshots in DBFS with manual version folders', 'Raw files in cloud storage queried ad hoc, with recovery by re-uploading', 'Cached in-memory DataFrames shared between notebooks'], answer: 0, explain: 'Delta gives atomic commits, DESCRIBE HISTORY and RESTORE; Unity Catalog adds permissions and lineage over one copy. CSV snapshots are manual and ungoverned; raw files have no transactions or audit trail; in-memory DataFrames vanish when compute stops.' },
      { domain: 'platform', q: 'Many analysts run ad hoc SQL against curated tables all day. They want fast startup, good concurrency and no paying for idle, oversized clusters. Which compute?', choices: ['A serverless SQL warehouse with autoscaling', 'A classic jobs compute cluster', 'An all-purpose cluster with a fixed 20 workers', 'A single-node cluster'], answer: 0, explain: 'Serverless SQL warehouses start in seconds and add clusters for concurrency. Jobs compute is for scheduled job runs, not interactive users; a fixed large all-purpose cluster wastes money when idle; single-node cannot handle many concurrent queries.' },
      { domain: 'platform', q: 'Where should a team store incoming CSV files that are not yet tables, so access is governed by Unity Catalog?', choices: ['A Unity Catalog volume, e.g. /Volumes/main/landing/raw/', 'A DBFS mount under /mnt/', 'The driver node local disk', 'Inside the notebook as an attachment'], answer: 0, explain: 'Volumes are UC securables with READ/WRITE VOLUME privileges. DBFS mounts are legacy and not UC-governed; driver disk disappears with the cluster; notebooks are not a file store.' },
      { domain: 'platform', q: 'A nightly ETL notebook with standard libraries currently runs on a shared all-purpose cluster. What is the most cost-effective compute for it as a scheduled job?', choices: ['Serverless compute for jobs (or a classic job cluster)', 'Keep the all-purpose cluster running 24/7', 'A SQL warehouse', 'A larger all-purpose cluster with auto-termination disabled'], answer: 0, explain: 'Job compute is billed only for the run and at a lower rate than all-purpose; serverless removes startup tuning. An always-on all-purpose cluster pays for idle time; a SQL warehouse cannot run a PySpark notebook; disabling auto-termination increases cost.' },
      // ---- ingestion (11)
      { domain: 'ingestion', q: 'An analyst runs the same COPY INTO statement twice against the same folder with no new files. What happens on the second run?', choices: ['No rows are loaded, because already-loaded files are skipped', 'All files are loaded again, creating duplicates', 'The statement fails because the table is not empty', 'The table is truncated and reloaded'], answer: 0, explain: 'COPY INTO tracks loaded files, so it is idempotent. Reloading only happens with the force copy option; it neither fails on a non-empty table nor truncates.' },
      { domain: 'ingestion', q: 'Millions of JSON files land continuously, and the vendor adds fields without notice. The team wants new fields captured without losing data. Best tool?', choices: ['Auto Loader with a schema location and schema evolution', 'A scheduled COPY INTO with a fixed schema', 'spark.read.json on the whole folder every hour', 'Manual file upload in the UI'], answer: 0, explain: 'Auto Loader scales to millions of files, tracks state in its checkpoint and evolves the schema. A fixed-schema COPY INTO would reject or drop new fields; re-reading the folder reprocesses everything; manual upload is not a pipeline.' },
      { domain: 'ingestion', q: 'An Auto Loader stream with default settings and no provided schema stops with an UnknownFieldException after a new column appears. What should the engineer do?', choices: ['Restart the stream (or let job retries do it); it continues with the evolved schema', 'Delete the checkpoint and start over', 'Switch to COPY INTO', 'Cast all columns to string'], answer: 0, explain: 'addNewColumns intentionally fails once after recording the new column; a restart picks it up. Deleting the checkpoint reprocesses every file; switching tools or casting is unnecessary.' },
      { domain: 'ingestion', q: 'A stream must never stop for schema changes, and unexpected fields must still be kept for later review. Which schemaEvolutionMode?', choices: ['rescue', 'addNewColumns', 'failOnNewColumns', 'none without a rescued data column'], answer: 0, explain: 'rescue keeps the schema fixed and puts unexpected data in _rescued_data without failing. addNewColumns fails once; failOnNewColumns fails until fixed; none without rescue silently drops the new fields.' },
      { domain: 'ingestion', q: 'Auto Loader on a directory receiving hundreds of thousands of files per day is slow at discovering new files. What does Databricks recommend?', choices: ['File notification mode (with file events on the external location)', 'Increase spark.sql.shuffle.partitions', 'Switch to directory listing mode', 'Run the stream more often'], answer: 0, explain: 'File notification avoids listing a huge directory. Shuffle partitions do not affect discovery; directory listing is the slow default; running more often makes more listings.' },
      { domain: 'ingestion', q: 'The team needs Salesforce objects in Unity Catalog tables, incrementally, with the least code to maintain. Which option?', choices: ['A Lakeflow Connect managed Salesforce connector', 'A notebook calling the Salesforce REST API with requests, scheduled hourly', 'Exporting CSVs manually and uploading them', 'COPY INTO pointed at Salesforce'], answer: 0, explain: 'Managed connectors build and run incremental ingestion into UC tables. Custom REST code works but is the most to maintain; manual exports are not a pipeline; COPY INTO reads files from storage, not SaaS APIs.' },
      { domain: 'ingestion', q: 'A Spark JDBC read of a 200-million-row table runs as a single task. Which change parallelizes it?', choices: ['Set partitionColumn, lowerBound, upperBound and numPartitions', 'Increase spark.driver.memory', 'Add .cache() after load()', 'Use mode("append") on the write'], answer: 0, explain: 'Without partitioning options Spark opens one connection and one task. Driver memory, caching and the write mode do not split the read.' },
      { domain: 'ingestion', q: 'A notebook pulls data from an internal database using a password. Where should the password come from?', choices: ['dbutils.secrets.get from a secret scope', 'A string literal in the notebook', 'A job parameter visible in the run page', 'A comment in databricks.yml'], answer: 0, explain: 'Secrets are stored securely and redacted in output. Literals, job parameters and YAML files expose the password to anyone who can read code or runs.' },
      { domain: 'ingestion', q: 'A bronze table has a column items that is an array of structs. The silver table needs one row per item, keeping orders that have no items. Which function?', choices: ['explode_outer(items)', 'explode(items)', 'flatten(items)', 'split(items, ",")'], answer: 0, explain: 'explode_outer keeps rows whose array is null or empty (with null item). explode drops them; flatten merges nested arrays without creating rows; split works on strings.' },
      { domain: 'ingestion', q: 'Which statement best describes "incremental" ingestion?', choices: ['Each run processes only data that arrived since the last successful run', 'Data is always processed continuously with sub-second latency', 'The whole source is reloaded with overwrite each run', 'Files are processed in a guaranteed alphabetical order'], answer: 0, explain: 'Incremental means only new data, whether run as batch or stream. Continuous low latency is streaming specifically; full reloads are the opposite; Auto Loader does not guarantee file order.' },
      { domain: 'ingestion', q: 'Which choice uses Auto Loader as an incremental batch job that stops when done?', choices: ['writeStream with .trigger(availableNow=True)', 'writeStream with no trigger', 'spark.read.format("cloudFiles")', 'trigger(continuous="1 second")'], answer: 0, explain: 'availableNow processes all new files then stops, ideal for scheduled jobs. No trigger keeps running micro-batches; cloudFiles is a streaming-only source; continuous processing keeps running.' },
      // ---- transformation (12)
      { domain: 'transformation', q: 'df.dropna() is applied to a bronze table and most rows disappear. Why?', choices: ['With no arguments it drops a row if any column is null', 'It drops duplicate rows', 'It only keeps rows where every column is null', 'It filters negative numbers'], answer: 0, explain: 'Default how="any" across all columns removes any row with a single null. Use subset=[key columns]. It does not deduplicate or check values.' },
      { domain: 'transformation', q: 'You need the latest record per order_id based on updated_at. Which approach is deterministic?', choices: ['ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC) and keep rn = 1', 'dropDuplicates(["order_id"])', 'distinct()', 'groupBy("order_id").count()'], answer: 0, explain: 'The window ranks rows by time. dropDuplicates keeps an arbitrary row; distinct only removes fully identical rows; count does not return the record.' },
      { domain: 'transformation', q: 'df_a has columns (id, name) and df_b has (name, id). Which call combines them correctly?', choices: ['df_a.unionByName(df_b)', 'df_a.union(df_b)', 'df_a.join(df_b)', 'df_a.crossJoin(df_b)'], answer: 0, explain: 'unionByName aligns by column name. union aligns by position and would mix ids and names; joins combine columns, not rows.' },
      { domain: 'transformation', q: 'orders has 1,000 rows; customers has unique customer_id. orders LEFT JOIN customers ON customer_id returns how many rows?', choices: ['1,000', 'Only orders with a matching customer', 'Orders times customers', 'Customers count'], answer: 0, explain: 'A left join keeps every left row; with unique right keys there is no multiplication. Inner would keep only matches; cross join multiplies; the customer count is irrelevant.' },
      { domain: 'transformation', q: 'A dashboard needs an estimate of daily unique visitors over billions of events, quickly. Which function?', choices: ['approx_count_distinct', 'countDistinct', 'count("*")', 'sum'], answer: 0, explain: 'approx_count_distinct uses HyperLogLog with bounded error and little memory. countDistinct is exact but expensive; count(*) counts rows, not unique visitors; sum adds values.' },
      { domain: 'transformation', q: 'Which method returns count, mean, stddev, min, quartiles and max for numeric columns?', choices: ['DataFrame.summary()', 'DataFrame.describe() only', 'DataFrame.printSchema()', 'DataFrame.explain()'], answer: 0, explain: 'summary() includes the 25/50/75 percentiles; describe() omits them; printSchema shows types; explain shows the plan.' },
      { domain: 'transformation', q: 'A join with a 30 MB dimension table always shuffles the 5 TB fact table. Which change most directly avoids the shuffle?', choices: ['Use a broadcast hint on the dimension table (or raise autoBroadcastJoinThreshold above its size)', 'Lower spark.sql.shuffle.partitions to 10', 'Raise spark.default.parallelism', 'Convert the join to a cross join'], answer: 0, explain: '30 MB exceeds the 10 MB default threshold, so Spark shuffles; broadcasting sends the small table to every executor. Fewer shuffle partitions still shuffles (bigger partitions); default.parallelism affects RDDs; a cross join is wrong and huge.' },
      { domain: 'transformation', q: 'A team sets spark.conf.set("spark.executor.memory", "16g") in a running notebook. What happens?', choices: ['No effect on running executors; executor memory is set in the cluster configuration before start', 'Executors restart with 16 GB', 'The driver gets 16 GB', 'Shuffle partitions increase'], answer: 0, explain: 'Executor and driver memory are fixed when JVMs start. Session SQL confs like shuffle partitions can change at runtime; memory cannot.' },
      { domain: 'transformation', q: 'After changing spark.sql.shuffle.partitions, how should the engineer judge the result?', choices: ['Re-run on the same data and compare run time and the slow stage metrics with the baseline', 'Assume improvement because AQE is on', 'Change two more settings at once to save time', 'Look only at driver memory usage'], answer: 0, explain: 'Measure one change against a baseline. Assuming improvement, changing several settings at once or watching an unrelated metric gives no reliable answer.' },
      { domain: 'transformation', q: 'BI users need a daily revenue aggregate over a large silver table, read hundreds of times a day; source rows can be corrected later. Best gold object?', choices: ['A materialized view', 'A standard view', 'A streaming table', 'A temporary view'], answer: 0, explain: 'An MV precomputes and refreshes the result, handling updates. A view recomputes the heavy query on every read; a streaming table assumes append-only input; a temporary view is session-scoped.' },
      { domain: 'transformation', q: 'Rows with a null order_id must be removed from a silver pipeline table, but the update should continue. Which expectation?', choices: ['EXPECT (order_id IS NOT NULL) ON VIOLATION DROP ROW', 'EXPECT (order_id IS NOT NULL)', 'EXPECT (order_id IS NOT NULL) ON VIOLATION FAIL UPDATE', 'A CHECK constraint on the target table'], answer: 0, explain: 'DROP ROW removes bad rows and continues. The default keeps them (warn); FAIL UPDATE stops the update; a CHECK constraint fails the whole write.' },
      { domain: 'transformation', q: 'A silver table has ALTER TABLE ... ADD CONSTRAINT positive CHECK (amount >= 0). A batch with one negative amount is appended. Result?', choices: ['The whole write fails and nothing from the batch is committed', 'Only the bad row is dropped', 'The row is written and a warning is logged', 'The amount is set to 0'], answer: 0, explain: 'Delta CHECK constraints are enforced atomically: any violation fails the transaction. Dropping, warning or fixing values are pipeline expectation behaviours or custom logic.' },
      // ---- jobs (9)
      { domain: 'jobs', q: 'Vendor files arrive at random times, sometimes hours apart. The job must run soon after each drop, without idle compute or empty runs. Which trigger?', choices: ['File arrival trigger on the storage location', 'Scheduled every 5 minutes', 'Continuous trigger', 'Manual, started by an operator'], answer: 0, explain: 'File arrival starts runs only when new files appear. Frequent schedules create many empty runs; continuous pays all the time; manual needs a person.' },
      { domain: 'jobs', q: 'A downstream team job should run whenever the upstream team updates main.silver.orders, whose timing varies. Which trigger fits best?', choices: ['Table update trigger on main.silver.orders', 'Scheduled trigger at 03:00, assuming upstream is done', 'File arrival trigger on the notebook folder', 'Continuous trigger'], answer: 0, explain: 'A table update trigger reacts to the data actually changing. A fixed time races the upstream job; file arrival watches files, not tables; continuous wastes compute.' },
      { domain: 'jobs', q: 'A task failed with status Timed Out at 45 minutes. It now needs up to 60 minutes due to larger data. What should change?', choices: ['Raise the task timeout (with headroom, e.g. 90 minutes)', 'Change the upstream dependency condition', 'Raise maximum concurrent runs', 'Change the cluster auto-termination setting'], answer: 0, explain: 'Timed Out means the configured timeout was exceeded. Dependencies, concurrency and auto-termination do not limit a running task.' },
      { domain: 'jobs', q: 'In a 6-task job, task 4 failed after tasks 1-3 succeeded. What is the cheapest way to finish the run after fixing the bug?', choices: ['Repair run, which re-runs task 4 and the tasks that depend on it', 'Run now, re-running all six tasks', 'Delete and recreate the job', 'Clone the job and run the clone'], answer: 0, explain: 'Repair run reuses results of successful tasks. Run now repeats tasks 1-3; recreating or cloning the job also re-runs everything.' },
      { domain: 'jobs', q: 'A task should send an alert only if at least one upstream task failed. Which Run if condition?', choices: ['At least one failed', 'All succeeded', 'All done', 'None failed'], answer: 0, explain: 'At least one failed runs only on failure. All succeeded never runs on failure; All done also runs on success; None failed runs when nothing failed.' },
      { domain: 'jobs', q: 'A job should run a "full reload" branch only when a validation task reports bad_rows > 0. How?', choices: ['Set a task value in the validation task and use an If/else condition task on it', 'Use a For each task over bad_rows', 'Add retries to the validation task', 'Create a second schedule'], answer: 0, explain: 'Task values pass data between tasks; If/else branches on a comparison. For each loops over a list; retries re-run failures; schedules do not branch.' },
      { domain: 'jobs', q: 'The same ingestion notebook must run for 12 regions with a different parameter each, with limited parallelism. Which feature?', choices: ['A For each task over the list of regions with a concurrency setting', '12 separate jobs with identical schedules', 'An If/else task', 'A continuous trigger'], answer: 0, explain: 'For each runs a nested task per item with configurable concurrency. Twelve jobs duplicate config; If/else branches once; triggers decide when, not how many.' },
      { domain: 'jobs', q: 'Which pair of tasks can run in parallel in a Lakeflow Job?', choices: ['Two tasks with no dependency path between them', 'A task and its direct upstream dependency', 'A task and the task that depends on it', 'Any two tasks; dependencies are only advisory'], answer: 0, explain: 'The DAG runs independent tasks concurrently. A dependency forces order in both directions; dependencies are enforced, not advisory.' },
      { domain: 'jobs', q: 'An Auto Loader task occasionally fails once when a new column appears and succeeds on restart. How should the job handle this automatically?', choices: ['Configure task retries', 'Set Run if to All done on the task', 'Add a duration warning threshold', 'Use a manual trigger'], answer: 0, explain: 'Retries restart the stream, which then continues with the evolved schema. Run if affects downstream tasks; a duration warning only notifies; manual triggers need a person.' },
      // ---- cicd (5)
      { domain: 'cicd', q: 'In a Databricks Git folder, what is the right way to start work on a new feature?', choices: ['Create a new branch in the Git dialog, edit, then Commit & Push', 'Edit directly on main in the production Git folder', 'Copy notebooks to your home folder and email them', 'Rely on notebook revision history'], answer: 0, explain: 'Branch, commit and push, then open a pull request in the Git provider. Editing production main skips review; copies and revision history are not version control.' },
      { domain: 'cicd', q: 'Where are pull requests for code in a Databricks Git folder created and merged?', choices: ['In the Git provider (GitHub, GitLab, Azure DevOps...)', 'Only inside the Databricks notebook editor', 'In Catalog Explorer', 'In the Lakeflow Jobs UI'], answer: 0, explain: 'Git folders support branch, commit, push, pull, merge and rebase, but the docs direct you to the provider to create and merge PRs. Catalog Explorer and Jobs have nothing to do with PRs.' },
      { domain: 'cicd', q: 'A bundle job needs a database password during CI deployment without storing it in databricks.yml or source. What works?', choices: ['Declare a bundle variable and set BUNDLE_VAR_<name> from the CI secret store', 'Put it in passwords.txt in the bundle root', 'Run a "bundle encrypt" command before committing', 'spark.conf.set it in the notebook'], answer: 0, explain: 'BUNDLE_VAR_ environment variables feed bundle variables at deploy time. A text file in the repo leaks it; there is no bundle encrypt command; a literal in spark.conf.set is still in source.' },
      { domain: 'cicd', q: 'The same bundle must deploy to dev and prod with different catalogs and cluster sizes. How?', choices: ['Define dev and prod targets with variable values and resource overrides, then deploy with -t', 'Maintain two copies of the project', 'Edit databricks.yml by hand before each deployment', 'Use notebook widgets to choose the environment at run time'], answer: 0, explain: 'Targets plus variables/overrides promote one codebase. Copies drift; hand edits are error-prone; widgets change run values, not deployed resources.' },
      { domain: 'cicd', q: 'In a CI pipeline, which command should run on every pull request to catch configuration errors before deploying?', choices: ['databricks bundle validate -t <target>', 'databricks bundle destroy', 'databricks bundle run', 'databricks fs rm -r /'], answer: 0, explain: 'validate checks configuration and variable resolution without deploying. destroy removes resources; run executes a job; deleting files is harmful.' },
      // ---- troubleshooting (6)
      { domain: 'troubleshooting', q: 'A groupBy on customer_id doubled in run time. In the slow stage, median shuffle read is 400 MB and max is 5 GB; AQE is on with defaults. Which fix helps?', choices: ['Salt customer_id and aggregate in two steps', 'Add more executors', 'Rely on AQE skew join handling', 'Lower spark.sql.shuffle.partitions'], answer: 0, explain: 'This is skew in an aggregation; salting spreads the hot key. More executors leave one giant task; AQE skew handling targets joins; fewer partitions make them bigger.' },
      { domain: 'troubleshooting', q: 'Many tasks in a stage show large Spill (Disk) values but similar durations. Most likely fix?', choices: ['Increase the number of shuffle partitions so each is smaller', 'Decrease shuffle partitions', 'Broadcast the larger table', 'Disable AQE'], answer: 0, explain: 'Uniform spill means partitions are too big for memory; more, smaller partitions help. Fewer partitions worsens spill; broadcasting a large table risks OOM; disabling AQE removes useful optimisations.' },
      { domain: 'troubleshooting', q: 'An engineer wants to see whether last night\'s run was unusually slow compared to the past few weeks. Where?', choices: ['The job\'s run history matrix view in Lakeflow Jobs', 'The Environment tab of the Spark UI', 'Catalog Explorer lineage', 'The cluster\'s Libraries tab'], answer: 0, explain: 'The matrix view shows run and task durations across runs. Environment shows configs; lineage shows data flow; Libraries shows installed packages.' },
      { domain: 'troubleshooting', q: 'Which statement about liquid clustering is correct?', choices: ['Clustering keys can be changed later without immediately rewriting all data', 'It must be combined with ZORDER for best results', 'It creates one folder per distinct key value', 'It only supports a single key'], answer: 0, explain: 'Liquid clustering is incremental and keys can change. It is incompatible with ZORDER and partitioning, does not create folders, and allows up to four keys.' },
      { domain: 'troubleshooting', q: 'A notebook calls toPandas() on a 300-million-row DataFrame and the message says the Spark driver stopped unexpectedly. Best fix?', choices: ['Aggregate or limit in Spark first, or write results to a table instead of collecting', 'Add more worker nodes', 'Increase spark.sql.shuffle.partitions', 'Enable Photon'], answer: 0, explain: 'toPandas pulls all data to the driver and runs it out of memory. Workers, shuffle partitions and Photon do not change how much the driver must hold.' },
      { domain: 'troubleshooting', q: 'After adding a cluster library, notebooks fail with an ImportError in a package the runtime already includes. Likely cause and fix?', choices: ['Version conflict with the runtime\'s package; pin a compatible version (notebook-scoped %pip) and restart Python', 'Cloud quota exceeded; change regions', 'Init script failure; delete the cluster', 'Unity Catalog permissions; grant SELECT'], answer: 0, explain: 'Installing a clashing version of a pre-installed package is a classic library conflict. Quota and init-script problems stop the cluster starting; SELECT grants do not cause ImportError.' },
      // ---- governance (8)
      { domain: 'governance', q: 'Only members of finance_team may see full credit_card_number values; everyone else sees a masked value. What should be used?', choices: ['A column mask function using is_account_group_member(\'finance_team\')', 'A separate redacted copy of the table per group', 'Cloud IAM roles on the column', 'DENY SELECT on the column for all other users'], answer: 0, explain: 'A column mask returns real or masked values per user on the same table. Copies duplicate data; IAM works at storage level; SQL DENY is not supported in Unity Catalog.' },
      { domain: 'governance', q: 'An external table was converted with SET MANAGED yesterday, and the team must undo it. What restores it?', choices: ['ALTER TABLE ... UNSET MANAGED', 'RESTORE TABLE ... TO VERSION AS OF', 'Drop the table and recreate it as external', 'ALTER TABLE ... SET EXTERNAL'], answer: 0, explain: 'UNSET MANAGED is the documented rollback within 14 days. RESTORE changes data versions, not table type; dropping is unnecessary and risky; SET EXTERNAL is not the command.' },
      { domain: 'governance', q: 'A managed table was dropped by mistake an hour ago. What can recover it?', choices: ['UNDROP TABLE, within the recovery window (7 days by default)', 'Nothing; managed table data is deleted immediately', 'RESTORE TABLE TO VERSION AS OF 0', 'Re-running GRANT on the schema'], answer: 0, explain: 'Dropped managed tables are recoverable with UNDROP for 7 days by default. Data is not purged immediately; RESTORE needs the table to exist; grants do not recreate tables.' },
      { domain: 'governance', q: 'Analysts must read all current and future tables in main.gold. Minimal grants?', choices: ['USE CATALOG on main, plus USE SCHEMA and SELECT on schema main.gold, to the analysts group', 'SELECT on each existing table, to each analyst individually', 'ALL PRIVILEGES on catalog main', 'Ownership of main.gold'], answer: 0, explain: 'Schema-level SELECT inherits to future tables; USE privileges are required to reach them; groups scale. Per-table individual grants miss new tables; ALL PRIVILEGES and ownership grant far more than reading.' },
      { domain: 'governance', q: 'What happens to the files when you run DROP TABLE on an external table?', choices: ['They remain in the external location; only metadata is removed', 'They are deleted immediately', 'They are moved to managed storage', 'They are deleted after 14 days'], answer: 0, explain: 'External table data is owned by you; UC removes only the table definition.' },
      { domain: 'governance', q: 'Which is the recommended principal for a production job that writes to silver tables?', choices: ['A service principal with only the needed privileges', 'The personal account of the engineer who wrote it', 'A metastore admin account', 'An anonymous token shared in the team chat'], answer: 0, explain: 'Service principals are non-human identities that do not leave with employees and get least privilege. Personal and admin accounts are over-privileged or fragile; shared tokens are a security risk.' },
      { domain: 'governance', q: 'A company wants every column tagged pii=email in the crm catalog masked for all users except privacy officers, including columns added in future tables. Best approach?', choices: ['An ABAC column mask policy on the catalog matching the governed tag', 'A column mask set on each table by hand', 'A dynamic view per table', 'Revoke SELECT on the crm catalog from everyone'], answer: 0, explain: 'ABAC policies apply automatically to all matching tagged columns in scope, now and later. Per-table masks and views must be repeated for every new table; revoking SELECT blocks all access, not just emails.' },
      { domain: 'governance', q: 'An engineer runs DENY SELECT ON TABLE main.sales.orders TO interns in a Unity Catalog workspace. What happens?', choices: ['It is not supported: SQL DENY applies only to the legacy hive_metastore', 'Interns lose SELECT even if granted through a group', 'Interns can only see masked values', 'Interns lose SELECT for 7 days'], answer: 0, explain: 'Unity Catalog does not support the DENY statement; access is deny-by-default and restricted by not granting or REVOKE (explicit denials use ABAC DENY policies, Beta). It neither masks nor expires.' }
    ]
  });
})();
