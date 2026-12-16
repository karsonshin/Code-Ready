/* Offer Ready: Data engineering fundamentals (CS track, round 5). General concepts first; vendor specifics are labelled. Facts current as of late 2026. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.cs = OR.cs || [];
  OR.cs.push({
    id: 'data-engineering', order: 20, title: 'Data engineering fundamentals',
    blurb: 'What data engineers do, ingestion from files, APIs, databases and streams, ETL vs ELT, batch vs streaming, orchestration with Airflow, idempotency, incremental loads and MERGE, change data capture, lakes, warehouses and lakehouses, Parquet and table formats (Delta, Iceberg, Hudi), partitioning, data quality and lineage, the medallion architecture, the cloud service map, governance, and how to answer pipeline design interviews.',
    minutes: 150, tag: 'Data engineering',
    sections: [
      {
        id: 'de-role',
        title: 'What a data engineer actually does',
        caption: 'A reliable data product takes raw data through repeatable ingestion and transformation before it reaches analysts or models.',
        diagram: {
          title: 'The data engineering path',
          nodes: [
            { id: 'sources', label: 'Apps, files, events', kind: 'external', detail: { why: 'Operational databases, partner files, APIs, and event streams are common data sources.' } },
            { id: 'ingest', label: 'Ingest and land', kind: 'service', detail: { why: 'Capture source data reliably, preserve useful raw records, and track progress so work can resume.' } },
            { id: 'transform', label: 'Clean and model', kind: 'service', detail: { why: 'Validate, deduplicate, join, and shape the data for defined analytical questions.' } },
            { id: 'curated', label: 'Trusted tables', kind: 'db', detail: { why: 'Curated data should have documented meaning, quality checks, and clear ownership.' } },
            { id: 'users', label: 'Reports and models', kind: 'client', detail: { why: 'Analysts, applications, and machine-learning workflows consume the published data.' } }
          ],
          edges: [
            { from: 'sources', to: 'ingest' },
            { from: 'ingest', to: 'transform' },
            { from: 'transform', to: 'curated' },
            { from: 'curated', to: 'users' }
          ]
        },
        body: `
A **data engineer** builds and runs the systems that move data from where it is created to where it is used, and keeps it correct, on time and affordable along the way. The product is not a model or a chart; it is *reliable data*: tables people can trust every morning.

A typical week looks like this:

- **Ingestion:** pulling data out of application databases, SaaS APIs (Stripe, Salesforce), files dropped by partners and event streams, and landing it in a lake or warehouse.
- **Transformation:** cleaning, deduplicating, joining and reshaping raw data into tables that answer business questions (see [Data modeling and warehousing](#/cs/data-modeling)).
- **Orchestration:** scheduling all of this as dependent jobs, with retries and alerts.
- **Operations:** a job failed at 3 a.m., a source added a column, a dashboard shows double revenue. Debugging these is a large part of the job.
- **Platform work:** choosing storage formats, partitioning, access control, cost tuning, CI/CD for pipelines.

How the neighbouring roles differ (titles vary a lot between companies, so treat this as the common pattern, not a rule):

| Role | Main output | Typical tools |
|---|---|---|
| Data analyst | Answers, reports, dashboards | SQL, BI tools (Power BI, Tableau), spreadsheets |
| Analytics engineer | Clean, tested, documented models in the warehouse | SQL, [dbt](https://docs.getdbt.com/docs/build/models), Git |
| Data engineer | Pipelines, ingestion, storage, platform | Python, SQL, Spark, Airflow, cloud services |
| Data scientist | Experiments, statistical analysis, predictive models | Python, notebooks, scikit-learn, statistics |
| ML engineer | Models running in production (training pipelines, serving, monitoring) | Python, PyTorch, feature stores, MLOps tools |

The analytics engineer role sits between analyst and data engineer: it owns the SQL transformation layer inside the warehouse. In smaller companies one person does all of it.

**How your background maps (only what is on your resume):** the Verdant Archive ingest pipeline is a real ingestion pipeline: it takes raw uploads, transforms them (image tiers, transcoding, EXIF extraction), deduplicates with SHA-256 and publishes automatically. That is the same shape as a data pipeline: *land, transform, deduplicate, publish, rerun safely*. The DigiClips work (finding missing tables, fixing false error logging) is the operations side.

**Interview trap:** describing the job as "writing ETL scripts". Stronger: "I make data reliable: pipelines that are idempotent, tested, observable and cheap to rerun." Every later section of this track is one piece of that sentence.

**Learn more:** [Extract, transform, load (Wikipedia)](https://en.wikipedia.org/wiki/Extract,_transform,_load) · [dbt: what is a model](https://docs.getdbt.com/docs/build/models)
`
      },
      {
        id: 'sources-ingestion',
        title: 'Sources and ingestion: files, APIs, databases, streams',
        body: `
**Ingestion** means copying data from a *source system* (where it is created) into your *analytical platform* (where it is analysed). Each kind of source has its own failure modes.

**1. Batch files.** A partner drops \`orders_2026-12-14.csv\` into an SFTP server or a cloud bucket every night. Problems: late or missing files, a file uploaded twice, a half-written file being read, header changes. Defences: a *landing zone* that keeps every file untouched, a manifest or \`_SUCCESS\` marker that says "this file is complete", and file-level deduplication by name plus checksum.

**2. APIs.** A REST API (a web endpoint returning JSON) such as a payments provider. Problems: **pagination** (results come in pages and you follow a cursor), **rate limits** (HTTP 429 means "slow down"), transient 5xx errors, and changing schemas. Defences: retries with exponential backoff, saving the cursor so a crash resumes instead of restarting, and storing the raw JSON before parsing it.

\`\`\`py
import json, time

PAGES = {None: {"data": [1, 2], "next": "c1"}, "c1": {"data": [3], "next": None}}
calls = {"n": 0}

def fake_api(cursor):                 # stands in for requests.get(url, params={"cursor": cursor})
    calls["n"] += 1
    if calls["n"] == 2:               # simulate one transient failure
        raise ConnectionError("503")
    return PAGES[cursor]

def fetch_all(max_retries=3):
    cursor, rows = None, []
    while True:
        for attempt in range(max_retries):
            try:
                page = fake_api(cursor)
                break
            except ConnectionError:
                time.sleep(0.01 * 2 ** attempt)   # exponential backoff (tiny for the demo)
        else:
            raise RuntimeError(f"gave up at cursor {cursor!r}")
        rows += page["data"]
        cursor = page["next"]
        if cursor is None:
            return rows

print(fetch_all())   # [1, 2, 3]
\`\`\`

**3. Databases.** The application's PostgreSQL or MySQL. Options, from simplest to best: a full dump each night (simple, gets slow), an **incremental query** on an \`updated_at\` column (see the incremental loads section; misses hard deletes), or **change data capture** from the database log (see the CDC section). Rule: never run heavy analytical queries on the production primary; read from a replica or the log.

**4. Event streams.** Clicks, app events, IoT readings published to a log such as [Apache Kafka](https://kafka.apache.org/documentation/), Amazon Kinesis or Azure Event Hubs. Events arrive continuously, sometimes out of order and sometimes twice. You read them with a consumer that tracks an *offset* (its position in the log). See [Streaming](#/cs/streaming).

**Push vs pull:** in *pull* ingestion your pipeline asks the source (API calls, queries). In *push* ingestion the source sends to you (webhooks, events). Push needs an always-on endpoint and a buffer.

A universal habit: **land raw data first, exactly as received, then transform it.** If a transformation has a bug, you rerun it from the raw copy instead of asking the source again (which may be impossible for yesterday's API state).

**Common mistake:** parsing and transforming inside the extraction step, so a parsing bug loses data that cannot be re-fetched.

**Learn more:** [Apache Kafka documentation](https://kafka.apache.org/documentation/) · [Change data capture (Wikipedia)](https://en.wikipedia.org/wiki/Change_data_capture)
`
      },
      {
        id: 'etl-elt',
        title: 'ETL vs ELT',
        body: `
Both names describe the same three steps. **Extract** reads data from sources. **Transform** cleans, joins and reshapes it. **Load** writes it into the target. The difference is *where* and *when* transformation happens.

**[ETL](https://en.wikipedia.org/wiki/Extract,_transform,_load) (extract, transform, load):** data is transformed on a separate processing engine (historically an ETL server or tool such as Informatica or SSIS; today often Spark) *before* it is loaded into the warehouse. Only clean, shaped data reaches the warehouse.

**[ELT](https://en.wikipedia.org/wiki/Extract,_load,_transform) (extract, load, transform):** raw data is loaded into the warehouse or lakehouse first, then transformed there with SQL, typically managed by a tool such as dbt. This became the default once cloud warehouses (Snowflake, BigQuery, Redshift, Databricks SQL, Fabric Warehouse) made storage cheap and compute elastic.

| | ETL | ELT |
|---|---|---|
| Where transforms run | Outside the warehouse (Spark, Python, ETL tool) | Inside the warehouse/lakehouse (SQL) |
| Raw data kept? | Often not | Yes, in a raw layer |
| Re-transform after a bug | Need to re-extract | Rerun SQL over the raw layer |
| Who can change logic | Engineers who know the tool | Anyone who knows SQL (analytics engineers) |
| Good for | Heavy non-SQL processing (images, ML features, complex parsing), removing sensitive fields before they land | Most business reporting pipelines |

A concrete ELT flow:

\`\`\`sql
-- 1. Load: raw JSON lands untouched (one row per API record)
CREATE TABLE raw_payments (payload TEXT, loaded_at TEXT);
INSERT INTO raw_payments VALUES
  ('{"id":"p1","amount_cents":1250,"status":"succeeded"}', '2026-12-15 02:00'),
  ('{"id":"p2","amount_cents":900,"status":"failed"}',     '2026-12-15 02:00');

-- 2. Transform inside the database: typed, filtered, renamed
CREATE VIEW stg_payments AS
SELECT json_extract(payload, '$.id')                   AS payment_id,
       json_extract(payload, '$.amount_cents') / 100.0 AS amount_usd,
       json_extract(payload, '$.status')               AS status
FROM raw_payments;

SELECT * FROM stg_payments WHERE status = 'succeeded';
-- p1 | 12.5 | succeeded
\`\`\`

Real platforms mix both. A common pattern is "EtLT": a light transform during extraction (drop or hash a sensitive column, fix encoding), load, then the heavy modelling in SQL. Another variant is **reverse ETL**: pushing modelled warehouse data back into operational tools (CRM, ad platforms).

**Trade-off:** ELT puts raw data, including anything sensitive, inside the warehouse, so access control on the raw layer matters. It also makes warehouse compute the main cost driver.

**Interview trap:** saying "ELT replaced ETL". Better: "ELT is the default for analytics on cloud warehouses because raw data is kept and SQL transforms are cheap to rerun; ETL still fits when the transform is not SQL-shaped or data must be cleaned before it lands."

**Learn more:** [ELT (Wikipedia)](https://en.wikipedia.org/wiki/Extract,_load,_transform) · [dbt sources](https://docs.getdbt.com/docs/build/sources)
`
      },
      {
        id: 'batch-streaming',
        title: 'Batch vs streaming vs micro-batch',
        body: `
The question is: **how fresh must the data be, and what are you willing to pay for that freshness?**

**Batch processing** runs on a schedule over a bounded chunk of data: "every night at 2 a.m., process all of yesterday's orders". Batch is simple to reason about (the input is fixed, so a rerun gives the same answer), cheap (compute runs only briefly) and easy to backfill. Its *latency* (delay from event to usable data) is at least the schedule interval: hours, typically.

**Stream processing** handles each event (or small group) continuously as it arrives, with latency of seconds or less. The input is *unbounded* (it never ends), which creates new problems:

- **Event time vs processing time:** *event time* is when something happened; *processing time* is when your system saw it. A phone offline in a tunnel sends events minutes late.
- **Windows:** to count "orders per minute" over an endless stream you group events into time windows (tumbling, sliding, session).
- **Watermarks (streaming sense):** a watermark is the engine's estimate that "no more events older than time T will arrive", which lets it close a window. Events later than that are *late data*, dropped or handled separately. (This is a different meaning from the high-water mark in incremental batch loads.)
- **State and exactly-once:** the engine stores running counts and must survive crashes without double counting. See [Streaming](#/cs/streaming).

**Micro-batch** is the middle ground: the engine runs very small batches every few seconds or minutes. Spark Structured Streaming works this way by default (each trigger processes the new data since the last one), which gives near-real-time latency with batch-style simplicity. See [Apache Spark](#/cs/spark).

| | Batch | Micro-batch | Streaming |
|---|---|---|---|
| Typical latency | Hours to a day | Seconds to minutes | Milliseconds to seconds |
| Complexity | Low | Medium | High |
| Cost | Low (runs then stops) | Medium | Higher (always on) |
| Examples | Nightly finance reports | Dashboards refreshed every 5 minutes | Fraud checks, live location tracking |

Your HeartHero hackathon project (sub-second location updates over WebSockets) is a real-time system: the value of a responder's location disappears within seconds, so batch would be useless there. A monthly revenue report is the opposite: real time adds cost and no value.

**Rule of thumb:** ask "what decision is made with this data, and how fast?" If a human looks at it once a day, batch. If a machine must react within seconds, streaming. Many teams also use a hybrid: a streaming path for fresh approximate numbers and a batch path that recomputes exact numbers later (the old *Lambda architecture* idea), or one streaming engine for both (*Kappa architecture*).

**Interview trap:** choosing streaming because it sounds advanced. Interviewers reward asking for the latency requirement first, then picking the simplest option that meets it.

**Learn more:** [Spark Structured Streaming guide](https://spark.apache.org/docs/latest/streaming/index.html) · [Apache Kafka documentation](https://kafka.apache.org/documentation/)
`
      },
      {
        id: 'orchestration',
        title: 'Orchestration: DAGs, tasks, operators, sensors, retries',
        body: `
A real pipeline is many steps with dependencies: extract orders, extract customers, then join them, then run tests, then refresh a dashboard. An **orchestrator** runs these steps in the right order, on a schedule, retries failures, records history and alerts people.

The steps and dependencies form a **[DAG](https://en.wikipedia.org/wiki/Directed_acyclic_graph)** (directed acyclic graph): *directed* because edges point from a step to the steps that depend on it, *acyclic* because no step can (even indirectly) depend on itself. A DAG can be topologically sorted, which is exactly how the orchestrator decides what may run next.

**[Apache Airflow](https://airflow.apache.org/docs/apache-airflow/stable/index.html)** is the most widely used open-source orchestrator (Airflow 3 is current as of late 2026; Airflow 2 is still common at companies). Its vocabulary:

- **DAG (Dag in the newer docs):** a Python file that defines the workflow and its schedule.
- **Task:** one node in the DAG, one unit of work.
- **Operator:** a template for a task, such as \`BashOperator\`, \`PythonOperator\` or a provider's \`SnowflakeOperator\`. The **TaskFlow API** lets you turn a plain Python function into a task with \`@task\`.
- **Sensor:** a special task that *waits* for a condition (a file exists in S3, a partition lands, another DAG finishes). Sensors in *deferrable* mode release their worker slot while waiting.
- **Scheduler / executor / workers:** the scheduler decides what is ready, the executor hands tasks to workers, workers run them.
- **XCom:** a small message passed between tasks (a file path, a row count), not a way to move datasets.
- **Retries:** per-task \`retries\` and \`retry_delay\` rerun failed tasks automatically, which is only safe if tasks are *idempotent* (next section but one).
- **Assets (called Datasets before Airflow 3):** a DAG can be scheduled to run when an upstream task updates an asset, instead of on a clock.

\`\`\`py
# Airflow 3 style (needs Airflow installed; shown, not run here)
from datetime import datetime, timedelta
from airflow.sdk import dag, task

@dag(schedule="0 2 * * *", start_date=datetime(2026, 12, 1), catchup=False,
     default_args={"retries": 3, "retry_delay": timedelta(minutes=5)})
def orders_daily():
    @task
    def extract(ds=None) -> str:          # ds = the run's logical date, "YYYY-MM-DD"
        return f"s3://lake/raw/orders/dt={ds}/"

    @task
    def load(path: str) -> int:
        ...                               # COPY/MERGE the partition into the warehouse
        return 0

    @task
    def check(rows: int):
        if rows == 0:
            raise ValueError("no rows loaded")   # fail loudly; the alert fires

    check(load(extract()))

orders_daily()
\`\`\`

**Alternatives:** [Dagster](https://dagster.io/docs) is *asset-centric*: you declare the tables (assets) you want to exist and how each is computed, and it derives the graph, lineage and freshness from that. [Prefect](https://www.prefect.io/docs/v3/get-started) turns ordinary Python functions into flows and tasks with little ceremony. Managed options include Cloud Composer (GCP) and Amazon MWAA (both run Airflow), Azure Data Factory and Fabric pipelines, and Databricks Lakeflow Jobs.

**Key principle:** the orchestrator should *coordinate*, not *compute*. Heavy work runs in Spark, the warehouse or a container; the Airflow task just triggers it and checks the result. Pulling a 5 GB table into an Airflow worker's memory is a classic mistake.

**Learn more:** [Airflow: Dags](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html) · [Airflow: sensors](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/sensors.html) · [Airflow: assets](https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/assets.html)
`
      },
      {
        id: 'scheduling-backfills',
        title: 'Scheduling, logical dates, catchup and backfills',
        body: `
Scheduled pipelines need a precise idea of *which slice of time a run is responsible for*. Get this wrong and you load the wrong day, or the same day twice.

**Logical date.** Each Airflow run has a **logical date** (called \`execution_date\` before Airflow 2.2), exposed to tasks as \`ds\` (\`YYYY-MM-DD\`). Your task should process "the data for the logical date", never "the data for \`datetime.now()\`". Using the logical date is what makes a rerun of last Tuesday load last Tuesday.

**Data interval.** A run can also have a **data interval**, the time range it covers (\`data_interval_start\` to \`data_interval_end\`). In the Airflow 2 default, a \`@daily\` run for 14 December ran *after* that day ended, early on 15 December, with logical date = interval start = 14 December. This surprises everyone once.

**Airflow 3 change (as of late 2026):** a bare cron string such as \`"0 2 * * *"\` now uses a *trigger* timetable by default (the config \`create_cron_data_intervals\` defaults to False): the logical date is the moment the run fires, and the interval has zero length. If your task means "load yesterday", either compute yesterday from the logical date explicitly or pick the interval timetable (\`CronDataIntervalTimetable\`) by name. Do not rely on whoever configures the server.

\`\`\`py
from datetime import date, timedelta
logical = date(2026, 12, 15)              # the run fired on 15 Dec at 02:00
target_day = logical - timedelta(days=1)  # this run loads 14 Dec
print(f"s3://lake/raw/orders/dt={target_day}/")   # s3://lake/raw/orders/dt=2026-12-14/
\`\`\`

**Catchup.** If a DAG's \`start_date\` is in the past, should the scheduler create runs for every missed interval? \`catchup=True\` says yes; \`catchup=False\` runs only the latest. In Airflow 3 the default (\`catchup_by_default\`) is False, so missed intervals are *not* filled automatically. Set it explicitly in every DAG so behaviour does not depend on configuration.

**Backfill.** A **backfill** deliberately reruns a pipeline for a range of past dates, for example after fixing a bug or adding a new column. In Airflow 3 it is a first-class operation:

\`\`\`sh
airflow backfill create --dag-id orders_daily --from-date 2026-11-01 --to-date 2026-11-30
\`\`\`

(It can also be started from the UI.) Backfills are where design flaws surface:

- If a task appends instead of overwriting its slice, a backfill duplicates data.
- If a task reads "current state" (a dimension table today) instead of state as of the logical date, historical runs get today's values.
- If 30 runs start at once, they can overload the source; limit concurrency (\`--max-active-runs\`).

**Retries vs reruns vs backfills.** A *retry* is automatic and immediate (same run, same logical date). A *rerun* is a human clearing a failed task. A *backfill* is a planned rerun over many dates. All three are safe only if each run fully replaces its own slice: idempotency, the next section.

**Interview trap:** "My job loads everything where \`created_at\` is today." Ask: what happens when it is rerun tomorrow, or backfilled for last month? Parameterise by the run's date.

**Learn more:** [Airflow: Dag runs, catchup and backfill](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dag-run.html) · [Airflow documentation home](https://airflow.apache.org/docs/apache-airflow/stable/index.html)
`
      },
      {
        id: 'idempotency',
        title: 'Idempotency and safe reruns',
        body: `
An operation is **[idempotent](https://en.wikipedia.org/wiki/Idempotence)** if running it once or many times leaves the system in the same state. For pipelines that means: **running the job for 14 December twice produces exactly the same tables as running it once.** It is the single most important property in data engineering, because jobs *will* be retried, rerun and backfilled.

Non-idempotent (bad): \`INSERT INTO fact_sales SELECT * FROM staging WHERE sale_date = '2026-12-14'\`. Run it twice and every sale is counted twice.

Three standard ways to make a load idempotent:

1. **Delete-then-insert (overwrite the slice) in one transaction.** The run owns a partition (a day, a file) and replaces it completely.
2. **Upsert / MERGE on a key.** Rows are inserted if new and updated if they exist, so repeating changes nothing (next section).
3. **Write to a new location, then swap atomically.** Build \`sales_new\`, then rename or repoint a view; readers never see half a load. Table formats such as Delta and Iceberg give atomic commits for this.

Here is pattern 1 in SQLite, run three times:

\`\`\`py
import sqlite3
con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE fact_sales (sale_date TEXT, store TEXT, amount REAL);
CREATE TABLE staging_sales (sale_date TEXT, store TEXT, amount REAL);
INSERT INTO staging_sales VALUES ('2026-12-14','A',10), ('2026-12-14','B',5.5);
""")

def load_day(day: str) -> None:
    with con:   # one transaction: both statements commit together or not at all
        con.execute("DELETE FROM fact_sales WHERE sale_date = ?", (day,))
        con.execute("INSERT INTO fact_sales SELECT * FROM staging_sales WHERE sale_date = ?", (day,))

for _ in range(3):
    load_day("2026-12-14")
print(con.execute("SELECT COUNT(*), SUM(amount) FROM fact_sales").fetchone())   # (2, 15.5)
\`\`\`

Other idempotency tools:

- **Deterministic inputs:** a run reads a fixed slice (by logical date or file name), not "whatever is new right now".
- **Deduplication keys:** every event carries a unique ID; keep one row per ID with \`ROW_NUMBER()\`. Your Verdant Archive pipeline already applies this idea: a SHA-256 content hash makes re-uploading the same photo a no-op.
- **Processed-file log:** record which files were loaded (name + checksum) and skip them on the next run.

\`\`\`sql
-- keep one row per event_id (duplicates from at-least-once delivery)
CREATE TABLE raw_events (event_id TEXT, user_id INT, status TEXT, event_ts TEXT);
INSERT INTO raw_events VALUES ('e1',1,'created','2026-12-15 08:00'), ('e1',1,'created','2026-12-15 08:00'),
                              ('e2',1,'paid','2026-12-15 08:05'),    ('e3',2,'created','2026-12-15 09:00');
SELECT event_id, user_id, status, event_ts FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY event_ts DESC) AS rn
  FROM raw_events)
WHERE rn = 1 ORDER BY event_id;
-- e1|1|created|2026-12-15 08:00
-- e2|1|paid|2026-12-15 08:05
-- e3|2|created|2026-12-15 09:00
\`\`\`

**Side effects break idempotency.** Sending an email, calling a payment API or incrementing a counter in a task is not undone by rerunning the SQL. Isolate side effects in their own task and guard them with an "already sent" record.

**Interview trap:** answering "how do you avoid duplicates?" with "the job only runs once". Interviewers want: the job *will* run twice, and here is why that is harmless.

**Learn more:** [Idempotence (Wikipedia)](https://en.wikipedia.org/wiki/Idempotence) · [SQLite window functions](https://www.sqlite.org/windowfunctions.html)
`
      },
      {
        id: 'incremental-loads',
        title: 'Incremental loads, high-water marks and MERGE',
        body: `
A **full load** copies the whole source table every run. It is simple and naturally idempotent, but once a table has hundreds of millions of rows it becomes too slow and expensive. An **incremental load** copies only rows that are new or changed since the last run.

The usual mechanism is a **high-water mark** (also called a *watermark* in batch tools such as Azure Data Factory): the largest value of a monotonically increasing column (\`updated_at\`, or an auto-increment \`id\`) that has been loaded so far. Each run:

1. Read the stored mark.
2. Extract rows with \`updated_at > mark\`.
3. **Upsert** them into the target: update rows whose key exists, insert the rest.
4. Save the new mark, *in the same transaction* as the load (or only after it succeeds).

SQLite has no \`MERGE\`, but its [UPSERT clause](https://www.sqlite.org/lang_upsert.html) (\`INSERT ... ON CONFLICT DO UPDATE\`) does the same job for one key:

\`\`\`py
import sqlite3
con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE src_customers (id INTEGER PRIMARY KEY, email TEXT, city TEXT, updated_at TEXT);
INSERT INTO src_customers VALUES (1,'a@x.com','Phoenix','2026-12-01 09:00'), (2,'b@x.com','Tempe','2026-12-01 10:00');
CREATE TABLE dw_customers (id INTEGER PRIMARY KEY, email TEXT, city TEXT, updated_at TEXT);
CREATE TABLE etl_watermark (table_name TEXT PRIMARY KEY, high_water TEXT);
INSERT INTO etl_watermark VALUES ('customers', '1970-01-01 00:00');
""")

def run():
    with con:   # load and mark move together
        con.execute("""
            INSERT INTO dw_customers (id, email, city, updated_at)
            SELECT id, email, city, updated_at FROM src_customers
            WHERE updated_at > (SELECT high_water FROM etl_watermark WHERE table_name = 'customers')
            ON CONFLICT(id) DO UPDATE SET email = excluded.email, city = excluded.city,
                                          updated_at = excluded.updated_at""")
        con.execute("""UPDATE etl_watermark SET high_water = (SELECT MAX(updated_at) FROM dw_customers)
                       WHERE table_name = 'customers'""")

run(); run()                                  # the second run finds nothing new
con.executescript("""UPDATE src_customers SET city = 'Mesa', updated_at = '2026-12-02 08:00' WHERE id = 2;
INSERT INTO src_customers VALUES (3,'c@x.com','Chandler','2026-12-02 09:30');""")
run()
print(con.execute("SELECT id, city FROM dw_customers").fetchall())   # [(1, 'Phoenix'), (2, 'Mesa'), (3, 'Chandler')]
print(con.execute("SELECT high_water FROM etl_watermark").fetchone()) # ('2026-12-02 09:30',)
\`\`\`

(SQLite quirk: when the upsert's source is a \`SELECT\`, it needs a \`WHERE\` clause, even \`WHERE true\`, so the parser does not confuse \`ON CONFLICT\` with a join's \`ON\`.)

In warehouses and lakehouses the same step is a **[MERGE](https://en.wikipedia.org/wiki/Merge_(SQL))** statement (Snowflake, Databricks/Delta, BigQuery, Fabric Warehouse, SQL Server, PostgreSQL 15+; syntax details vary):

\`\`\`sql
-- Snowflake / Databricks SQL style, not SQLite
MERGE INTO silver.customers AS t
USING staging.customer_changes AS s
  ON t.id = s.id
WHEN MATCHED AND s.updated_at > t.updated_at THEN
  UPDATE SET email = s.email, city = s.city, updated_at = s.updated_at
WHEN NOT MATCHED THEN
  INSERT (id, email, city, updated_at) VALUES (s.id, s.email, s.city, s.updated_at);
\`\`\`

The extra \`s.updated_at > t.updated_at\` guard stops an older change from overwriting a newer one when batches arrive out of order.

**Known gaps of watermark loads:**

- **Hard deletes are invisible:** a deleted row has no \`updated_at\`. Use soft deletes, periodic full reconciliation, or CDC.
- **Late or equal timestamps:** a transaction that commits after you read, with an older \`updated_at\`, is skipped forever. Rule of thumb: re-read a small overlap window (\`updated_at > mark - 10 minutes\`); the upsert makes the overlap harmless.
- **Untrustworthy \`updated_at\`:** not every code path updates it. Verify before relying on it.
- **MERGE needs a unique source key.** Two staging rows for the same \`id\` make MERGE fail or behave nondeterministically; deduplicate staging first.

**Learn more:** [SQLite UPSERT](https://www.sqlite.org/lang_upsert.html) · [Merge (SQL) on Wikipedia](https://en.wikipedia.org/wiki/Merge_(SQL)) · [dbt incremental models](https://docs.getdbt.com/docs/build/incremental-models)
`
      },
      {
        id: 'cdc',
        title: 'Change data capture (CDC)',
        body: `
**[Change data capture](https://en.wikipedia.org/wiki/Change_data_capture) (CDC)** means capturing every insert, update and delete in a source database as a stream of change events, so downstream systems can mirror the table without repeatedly querying it.

There are three ways to do it:

1. **Query-based (timestamp polling):** the watermark load from the previous section. Simple, but misses hard deletes and intermediate updates, and adds query load to the source.
2. **Trigger-based:** database triggers write each change into a change table. Captures deletes, but adds work to every write transaction in production.
3. **Log-based:** read the database's own transaction log, the write-ahead log every database already keeps for crash recovery (PostgreSQL WAL via logical decoding, MySQL binlog, SQL Server transaction log). See [Databases in depth](#/cs/databases-deep). This is the preferred approach: it sees every committed change including deletes, in commit order, with almost no extra load on the source.

**[Debezium](https://debezium.io/documentation/reference/stable/index.html)** is the best-known open-source log-based CDC tool. It runs connectors (typically on Kafka Connect) that read the log and publish one event per row change to a Kafka topic. Each event carries the row *before* and *after* the change, the operation type and source metadata:

\`\`\`json
{
  "op": "u",
  "before": { "id": 2, "city": "Tempe" },
  "after":  { "id": 2, "city": "Mesa" },
  "source": { "table": "customers", "lsn": 123456789 },
  "ts_ms": 1765785600000
}
\`\`\`

(\`op\` is \`c\` create, \`u\` update, \`d\` delete, \`r\` read during the initial snapshot.)

A full CDC pipeline usually has two phases:

- **Initial snapshot:** copy the current table once, recording the log position at that moment.
- **Streaming:** from that log position on, apply each change event.

Applying the events to a lake or warehouse table is a **MERGE** keyed on the primary key: \`op = 'd'\` deletes, others upsert. Many platforms package this: Databricks' \`AUTO CDC\` APIs in Lakeflow pipelines (formerly \`APPLY CHANGES\` in Delta Live Tables), AWS DMS, Google Datastream, Fabric mirroring.

**Things that go wrong:**

- **Ordering:** apply changes for the same key in log order (by LSN or a sequence column), not arrival order. Kafka keeps order only within a partition, so partition the topic by primary key.
- **Duplicates:** delivery is typically *at-least-once* (an event can arrive twice after a failure), so the MERGE must be idempotent and ignore older versions.
- **Log retention:** if the CDC reader stops for longer than the database keeps its log, you must re-snapshot. On PostgreSQL an abandoned replication slot makes the server *keep* WAL, which can fill the disk.
- **Schema changes:** a new column in the source must flow through without breaking consumers (schema evolution).

**The outbox pattern** is CDC's cousin for applications: the service writes its business change and an "event" row to an outbox table in one transaction, and CDC publishes the outbox rows. That avoids the "wrote to the DB but failed to publish" problem.

**Interview trap:** "We poll the table every 5 minutes for changes" is fine to start with, but say what it misses (deletes, intermediate states) and when you would switch to log-based CDC.

**Learn more:** [Debezium documentation](https://debezium.io/documentation/reference/stable/index.html) · [Change data capture (Wikipedia)](https://en.wikipedia.org/wiki/Change_data_capture)
`
      },
      {
        id: 'lake-warehouse-lakehouse',
        title: 'Data lakes, warehouses and lakehouses',
        body: `
Three architectures answer "where does analytical data live?"

**[Data warehouse](https://en.wikipedia.org/wiki/Data_warehouse).** A database built for analytics: structured tables, SQL, strong schemas, fast aggregations. Data is cleaned and modelled before analysts use it (*schema-on-write*: the schema is enforced when data is written). Cloud examples: Snowflake, Google BigQuery, Amazon Redshift, Microsoft Fabric Warehouse, Databricks SQL. Strengths: easy SQL, governance, performance. Weaknesses: historically expensive for huge raw data, awkward for images, logs and ML training data, and data sits in the vendor's storage format.

**[Data lake](https://en.wikipedia.org/wiki/Data_lake).** Cheap object storage (Amazon S3, Azure Data Lake Storage Gen2, Google Cloud Storage) holding files of any kind: CSV, JSON, Parquet, images. *Schema-on-read*: structure is applied when you query. Many engines (Spark, Trino, Athena) can read the same files. Weakness: plain files give no transactions. Two jobs writing at once, a half-finished write, or an update of a single row are all hard, and without discipline the lake becomes a "data swamp" nobody trusts.

**Lakehouse.** Keep data as open files on object storage, but add a **table format** (Delta Lake, Apache Iceberg, Apache Hudi; see the table formats section) that provides ACID transactions, schema enforcement, time travel and efficient updates on top of those files. Warehouse-style SQL engines then query the lake directly. The term was popularised by Databricks; the [CIDR 2021 lakehouse paper](https://www.cidrdb.org/cidr2021/papers/cidr2021_paper17.pdf) lays out the argument. Examples: Databricks with Delta Lake and Unity Catalog, Microsoft Fabric's OneLake (Delta format by default), Snowflake and BigQuery reading and writing Iceberg tables, Amazon S3 Tables (managed Iceberg).

| | Warehouse | Lake | Lakehouse |
|---|---|---|---|
| Storage | Managed by the engine | Object storage files | Object storage + table format |
| Data types | Structured | Anything | Anything; tables for structured |
| Transactions | Yes | No | Yes (via table format) |
| Engines | Mostly one | Many | Many |
| Typical user | Analysts, BI | Engineers, data scientists | Both |

By late 2026 the lines have blurred: warehouses read open table formats, and lakehouse engines offer warehouse-grade SQL. So the useful interview question is less "which one?" and more "**where is the source of truth stored, in what format, and which engines may read and write it?**"

**Separation of storage and compute** is the key cloud idea behind all three: data lives in cheap durable storage, and compute clusters start, scale and stop independently. You pay for storage continuously and for compute only while it runs, and several teams can query the same data with separate compute so they do not slow each other down.

**Interview trap:** describing the lake as "unstructured data" and the warehouse as "structured data". Better: the difference is about *where schema is enforced, who can write, and what guarantees you get*. A lake full of Parquet is highly structured; it just lacks transactions without a table format.

**Learn more:** [Lakehouse paper (CIDR 2021)](https://www.cidrdb.org/cidr2021/papers/cidr2021_paper17.pdf) · [Data lake (Wikipedia)](https://en.wikipedia.org/wiki/Data_lake) · [Data warehouse (Wikipedia)](https://en.wikipedia.org/wiki/Data_warehouse)
`
      },
      {
        id: 'file-formats',
        title: 'File formats: CSV, JSON, Avro, Parquet, ORC',
        body: `
Files in a lake are only as useful as their format. The big split is **row-oriented** (all fields of one record stored together) vs **column-oriented** (all values of one column stored together).

| Format | Layout | Schema | Good for |
|---|---|---|---|
| CSV | Row, text | None (header at best) | Exchange with humans and spreadsheets |
| JSON / JSON Lines | Row, text | None, self-describing keys | APIs, semi-structured raw data |
| [Avro](https://avro.apache.org/docs/) | Row, binary | Required, stored with the data, supports evolution | Kafka messages, write-heavy record streams |
| [Parquet](https://parquet.apache.org/docs/) | Columnar, binary | Stored in the file footer | Analytics in lakes and lakehouses (the default) |
| [ORC](https://orc.apache.org/docs/) | Columnar, binary | Stored in the file | Analytics, especially the Hive ecosystem |

**Why CSV hurts at scale:** no types (is \`01234\` a number or a ZIP code?), quoting and newline edge cases, no compression by default, and a query that needs one column must still read and parse every byte.

**Why columnar wins for analytics.** Analytical queries usually read a few columns across many rows (\`SUM(amount) GROUP BY state\`). With a columnar format:

- **Column pruning:** the engine reads only the columns the query names.
- **Better compression:** similar values sit next to each other, and encodings such as *dictionary* (store each distinct value once, then small integer codes) and *run-length* (store "AZ x 500") shrink them further.
- **Predicate pushdown / skipping:** Parquet stores min/max statistics per *row group* (a horizontal chunk of rows), so a filter like \`order_date = '2026-12-14'\` can skip row groups whose range excludes it.

A stdlib-only demonstration of the first two effects (real Parquet adds typed encodings on top, so the gains are much larger in practice):

\`\`\`py
import random, zlib
random.seed(7)
rows = [(i, random.choice(["AZ", "WA", "CA"]), random.choice(["web", "app"]), round(random.uniform(5, 80), 2))
        for i in range(100_000)]
row_bytes = "\\n".join(",".join(map(str, r)) for r in rows).encode()                   # CSV-like
col_bytes = b"".join("\\n".join(map(str, col)).encode() for col in zip(*rows))         # column by column
print(len(zlib.compress(row_bytes, 6)), len(zlib.compress(col_bytes, 6)))   # 554241 491731
state_only = "\\n".join(r[1] for r in rows).encode()
print(len(zlib.compress(state_only, 6)))   # 32229  <- all a "GROUP BY state" query must read
\`\`\`

The column layout compresses somewhat better, but the big win is the last line: a query on one column reads about 6% of the bytes.

**Compression codecs** (Snappy, ZSTD, GZIP) trade CPU for size. Rule of thumb: Snappy or ZSTD for Parquet (fast, splittable inside the format); avoid a single huge \`.csv.gz\`, because GZIP files cannot be split, so one task must read the whole file.

**Avro vs Parquet in one line:** Avro for *writing records one at a time* with a strict evolving schema (streams); Parquet for *reading columns across many records* (analytics). Pipelines often land Avro or JSON from streams and rewrite to Parquet.

**Common mistake:** thinking Parquet supports updates. A Parquet file is immutable; "updating" means rewriting files. That gap is what table formats fill.

**Learn more:** [Apache Parquet docs](https://parquet.apache.org/docs/) · [Apache Avro docs](https://avro.apache.org/docs/) · [Column-oriented DBMS (Wikipedia)](https://en.wikipedia.org/wiki/Column-oriented_DBMS)
`
      },
      {
        id: 'table-formats',
        title: 'Table formats: Delta Lake, Apache Iceberg, Apache Hudi',
        body: `
A **table format** is a metadata layer that turns a folder of immutable Parquet files into a real table with transactions. The three open ones are [Delta Lake](https://docs.delta.io/index.html), [Apache Iceberg](https://iceberg.apache.org/docs/latest/) and [Apache Hudi](https://hudi.apache.org/docs/overview/).

**The problem.** With plain files, "the table" is whatever files are in the folder. A writer that crashes halfway leaves partial files that readers pick up. Two writers can clobber each other. Updating one row means rewriting files with no atomic switch. Listing millions of files on object storage is slow.

**The core idea, shared by all three:** keep a **log or tree of metadata** that lists exactly which data files make up each *version* (snapshot) of the table. A write adds new data files, then commits a new metadata entry atomically. Readers read the latest committed version and ignore any file not listed in it. That gives:

- **ACID transactions:** a commit is all or nothing; concurrent writers are serialised by optimistic concurrency (a conflicting commit fails and retries).
- **Updates, deletes and MERGE:** rewrite affected files (*copy-on-write*) or write small delete markers to apply at read time (*merge-on-read*, deletion vectors).
- **Time travel:** old versions remain readable until cleaned up.
- **Schema enforcement and evolution:** a write with the wrong schema is rejected; adding or renaming columns is a metadata change.
- **Faster planning:** per-file statistics in metadata let engines skip files without listing folders.

How each stores it:

- **Delta Lake:** a \`_delta_log/\` folder of numbered JSON commit files plus periodic Parquet checkpoints. Default in Databricks and Microsoft Fabric.
- **Iceberg:** a tree: a *catalog* points to the current metadata file, which points to manifest lists, then manifests, then data files. Known for *hidden partitioning* (partition by \`days(ts)\` without a separate date column) and broad engine support (Spark, Trino, Flink, Snowflake, BigQuery, Athena, S3 Tables).
- **Hudi:** a timeline of actions, with explicit copy-on-write and merge-on-read table types; strong on upsert-heavy and incremental-pull workloads.

\`\`\`sql
-- Spark SQL on Delta (not SQLite)
SELECT * FROM sales VERSION AS OF 12;                       -- time travel by version
SELECT * FROM sales TIMESTAMP AS OF '2026-12-14 00:00:00';  -- or by time
DESCRIBE HISTORY sales;                                     -- the commit log
RESTORE TABLE sales TO VERSION AS OF 12;                    -- undo a bad load
\`\`\`

**Interoperability (as of late 2026):** the formats have converged. Delta's UniForm can expose Iceberg metadata for Delta tables, and most engines read more than one format. Unity Catalog and other catalogs can serve tables to many engines. In interviews, describe the shared mechanism first and the brand second.

**Maintenance you must schedule:** compaction of small files (\`OPTIMIZE\` in Delta, \`rewrite_data_files\` in Iceberg), and removing unreferenced old files (\`VACUUM\` in Delta, \`expire_snapshots\` in Iceberg). Cleaning up old files also ends time travel to those versions, which is a retention trade-off.

**Interview trap:** "Delta Lake is a database." It is a storage *format and protocol*; the compute comes from Spark, Databricks SQL, Trino and others.

**Learn more:** [Delta Lake docs](https://docs.delta.io/index.html) · [Apache Iceberg docs](https://iceberg.apache.org/docs/latest/) · [Apache Hudi overview](https://hudi.apache.org/docs/overview/)
`
      },
      {
        id: 'partitioning',
        title: 'Partitioning, bucketing, small files and compaction',
        body: `
Even with columnar files, a query over a 10 TB table must not read 10 TB. Physical layout decides how much data a query can *skip*.

**Partitioning** splits a table into folders by the value of a column, usually a date:

\`\`\`text
s3://lake/silver/orders/order_date=2026-12-13/part-0000.parquet
s3://lake/silver/orders/order_date=2026-12-14/part-0000.parquet
s3://lake/silver/orders/order_date=2026-12-14/part-0001.parquet
\`\`\`

A query with \`WHERE order_date = '2026-12-14'\` reads only that folder: **partition pruning**. It also makes idempotent loads easy: a daily run overwrites exactly one partition.

Choosing a partition column (rules of thumb):

- Pick a column that most queries filter on (date is the classic).
- Keep cardinality (number of distinct values) low enough that each partition holds a lot of data. Partitioning by \`user_id\` creates millions of tiny folders.
- Do not partition small tables at all; file statistics and clustering do better.

**Bucketing** (Hive/Spark) hashes a column into a fixed number of buckets (files): \`hash(customer_id) % 32\`. Two tables bucketed the same way on the join key can be joined without a full shuffle, because matching keys already sit in matching buckets.

**Clustering / sorting** orders data inside files so min/max statistics become selective: Z-ordering, Databricks *liquid clustering* (recommended for new Delta tables there, and adjustable without rewriting the table layout by hand), BigQuery and Snowflake clustering keys. See [Data modeling and warehousing](#/cs/data-modeling) for the warehouse side.

**The small-files problem.** Streaming jobs and frequent small batches write many tiny files (kilobytes each). Every file costs a metadata entry, an open request and a task to schedule, so a table with a million 10 KB files is far slower than the same data in a hundred 100 MB files. Causes: high-frequency writes, over-partitioning, too many output tasks in Spark.

**Compaction** rewrites many small files into fewer large ones (rule of thumb target: roughly 128 MB to 1 GB per file). Table formats make this safe, because the rewrite commits atomically and readers never see a half-compacted state:

\`\`\`sql
-- Delta / Databricks SQL (not SQLite)
OPTIMIZE silver.orders WHERE order_date >= '2026-12-01';
-- Iceberg via Spark procedure (not SQLite)
CALL catalog.system.rewrite_data_files(table => 'silver.orders');
\`\`\`

In Spark you also control file count at write time with \`repartition(n)\` or \`coalesce(n)\`, and many platforms offer auto-compaction or optimized writes. See [Apache Spark](#/cs/spark).

**Data skew** is the related problem in processing: one partition key (one huge customer, or \`NULL\`) holds far more data than the others, so one task runs for an hour while the rest finish in a minute.

**Interview trap:** "I would partition by every column we filter on." Too many partitions is worse than too few. Say: partition coarsely by date for pruning and lifecycle (dropping old data), then cluster or sort within partitions for other filters, and compact regularly.

**Learn more:** [Databricks liquid clustering](https://docs.databricks.com/aws/en/tables/clustering) · [BigQuery partitioned tables](https://docs.cloud.google.com/bigquery/docs/partitioned-tables)
`
      },
      {
        id: 'data-quality',
        title: 'Data quality, contracts, observability and lineage',
        body: `
A pipeline that runs green but loads wrong data is worse than one that fails, because people make decisions on it. **Data quality** work catches bad data before consumers do.

**The dimensions people test** (a common checklist, not a standard):

- **Completeness:** required fields are not null; expected rows exist.
- **Uniqueness:** primary keys are unique.
- **Validity:** values are in range or in an allowed set (\`status IN ('paid','refunded')\`, \`amount >= 0\`).
- **Referential integrity:** every \`customer_id\` in orders exists in customers.
- **Freshness:** the newest row is recent enough (data arrived on time).
- **Volume:** today's row count is within a normal range of recent days (a sudden 90% drop means an upstream break).
- **Schema:** columns and types match what consumers expect.

Every one of these is a SQL query that returns *failing rows* (zero means pass):

\`\`\`sql
CREATE TABLE customers (id INTEGER PRIMARY KEY);
INSERT INTO customers VALUES (1), (3);
CREATE TABLE orders (order_id INTEGER, customer_id INTEGER, amount REAL, loaded_at TEXT);
INSERT INTO orders VALUES (1,1,20,'2026-12-15 06:00'), (2,NULL,15,'2026-12-15 06:00'),
                          (2,3,15,'2026-12-15 06:00'), (3,9,-4,'2026-12-15 06:00');
SELECT 'null customer_id', COUNT(*) FROM orders WHERE customer_id IS NULL
UNION ALL SELECT 'duplicate order_id', COUNT(*) FROM
  (SELECT order_id FROM orders GROUP BY order_id HAVING COUNT(*) > 1)
UNION ALL SELECT 'negative amount', COUNT(*) FROM orders WHERE amount < 0
UNION ALL SELECT 'orphan customer_id', COUNT(*) FROM orders
  WHERE customer_id IS NOT NULL AND customer_id NOT IN (SELECT id FROM customers)
UNION ALL SELECT 'stale (> 24h)', (julianday('2026-12-15 12:00') - julianday(MAX(loaded_at))) * 24 > 24 FROM orders;
-- null customer_id|1, duplicate order_id|1, negative amount|1, orphan customer_id|1, stale (> 24h)|0
\`\`\`

**Tools.** [dbt data tests](https://docs.getdbt.com/docs/build/data-tests) declare checks in YAML next to the model (\`unique\`, \`not_null\`, \`accepted_values\`, \`relationships\`) and compile them to queries like these. [Great Expectations](https://docs.greatexpectations.io/docs/home/) (GX Core is the open-source library) defines *expectations* in Python and produces readable validation reports. Databricks Lakeflow pipelines have built-in *expectations* that can warn, drop bad rows or fail the update. Soda and others offer similar checks.

**Where to put checks:** at ingestion (schema, volume), after each transformation layer (keys, relationships), and before publishing (business rules). Decide per check whether it should **fail the pipeline** (wrong data is worse than late data) or **warn** and quarantine bad rows.

**Data contracts.** A *data contract* is an explicit agreement between a producer team and its consumers about a dataset: schema, meaning of fields, quality rules, freshness SLA and how changes are announced. It moves quality "left", to the producer, so a backend team cannot silently rename a column. The [Open Data Contract Standard](https://bitol-io.github.io/open-data-contract-standard/) is one open YAML format for writing them.

**Observability** is monitoring for data: track freshness, volume, schema and distribution of every table over time and alert on anomalies, the way application monitoring tracks latency and errors. It catches problems nobody wrote a test for.

**[Lineage](https://en.wikipedia.org/wiki/Data_lineage)** records which datasets and jobs produced which datasets, down to columns in good tools. It answers "if I change this column, what breaks?" (impact analysis) and "where did this wrong number come from?" (root cause). dbt builds lineage from \`ref()\`; Unity Catalog and Microsoft Purview capture it automatically; [OpenLineage](https://openlineage.io/docs/) is an open standard for emitting lineage events from Airflow, Spark and others.

**Interview trap:** "I'd add tests" with no specifics. Name the check, where it runs, and whether it blocks or warns.

**Learn more:** [dbt data tests](https://docs.getdbt.com/docs/build/data-tests) · [Great Expectations docs](https://docs.greatexpectations.io/docs/home/) · [OpenLineage docs](https://openlineage.io/docs/)
`
      },
      {
        id: 'medallion',
        title: 'The medallion architecture: bronze, silver, gold',
        body: `
The **[medallion architecture](https://docs.databricks.com/aws/en/lakehouse/medallion)** is a naming convention for layers of increasing quality in a lakehouse. Databricks popularised it; Microsoft Fabric documentation uses it too. The idea is older than the name (raw, staging and mart layers in warehouses).

- **Bronze (raw):** data as it arrived, append-only, with load metadata (source file, load time). Minimal changes, maybe parsed into columns. Purpose: a replayable history so you can rebuild everything downstream.
- **Silver (cleaned, conformed):** typed, deduplicated, validated, joined to reference data, with consistent keys and names. One row per real-world entity or event. Purpose: a trustworthy base for many uses.
- **Gold (business-level):** aggregates and dimensional models for specific consumers: \`daily_revenue\`, \`fact_orders\` + dimensions, ML feature tables. Purpose: fast, simple to query, matches business definitions.

A miniature version you can run in SQLite:

\`\`\`sql
-- bronze: raw JSON exactly as received (note the duplicate and the bad amount)
CREATE TABLE bronze_orders (raw TEXT);
INSERT INTO bronze_orders VALUES
  ('{"id": 1, "amt": "20.00", "ts": "2026-12-15T08:00:00"}'),
  ('{"id": 1, "amt": "20.00", "ts": "2026-12-15T08:00:00"}'),
  ('{"id": 2, "amt": "oops",  "ts": "2026-12-15T09:00:00"}');

-- silver: typed, deduplicated, invalid rows filtered (in real life: quarantined, not dropped silently)
CREATE TABLE silver_orders AS
SELECT DISTINCT json_extract(raw, '$.id')                 AS order_id,
                CAST(json_extract(raw, '$.amt') AS REAL)  AS amount,
                date(json_extract(raw, '$.ts'))           AS order_date
FROM bronze_orders
WHERE json_extract(raw, '$.amt') GLOB '[0-9]*.[0-9][0-9]';

-- gold: the business metric
CREATE TABLE gold_daily_revenue AS
SELECT order_date, SUM(amount) AS revenue, COUNT(*) AS orders
FROM silver_orders GROUP BY order_date;

SELECT * FROM gold_daily_revenue;   -- 2026-12-15|20.0|1
\`\`\`

**Why layers help:**

- **Replay:** a bug in silver logic is fixed and silver is rebuilt from bronze; no re-extraction.
- **Separation of concerns:** ingestion engineers own bronze, platform/data engineers own silver, analytics engineers own gold.
- **Different consumers, different needs:** data scientists may want silver detail; executives want gold.

**What it is not:** a law of nature. Some teams have more layers (a landing zone before bronze, a "platinum" serving layer), some fewer. In dbt projects the same idea is called *staging, intermediate and marts*. Name your layers by contract, not by metal.

**Common mistakes:**

- Business logic creeping into bronze, so raw history is lost.
- Gold tables built straight from bronze, skipping shared cleaning, so every gold table cleans data differently and numbers disagree.
- Silently dropping bad rows. Keep a quarantine table with the reason, and alert when it grows.
- Copying every table through all three layers "because the pattern says so", tripling storage and compute for no benefit.

**Learn more:** [Databricks: medallion architecture](https://docs.databricks.com/aws/en/lakehouse/medallion) · [dbt: how we structure projects](https://docs.getdbt.com/best-practices/how-we-structure/1-guide-overview)
`
      },
      {
        id: 'cloud-map',
        title: 'The cloud services map (as of late 2026)',
        body: `
Interviewers often ask "which services would you use?". Learn the *job* each service does; the names map across clouds. Everything here is as of late 2026; cloud product names change often.

| Job | AWS | Azure / Microsoft | Google Cloud |
|---|---|---|---|
| Object storage (the lake) | [S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-tables.html); S3 Tables for managed Iceberg | [ADLS Gen2](https://learn.microsoft.com/en-us/azure/storage/blobs/data-lake-storage-introduction); OneLake in Fabric | [Cloud Storage (GCS)](https://docs.cloud.google.com/storage/docs/introduction) |
| Batch ETL / Spark | [Glue](https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html) (serverless Spark), [EMR](https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-what-is-emr.html) | Fabric notebooks and Spark, Azure Databricks, Synapse Spark | Dataproc, [Dataflow](https://docs.cloud.google.com/dataflow/docs/overview) (Apache Beam) |
| Data movement / low-code pipelines | Glue jobs, AWS DMS for database migration and CDC | [Data Factory](https://learn.microsoft.com/en-us/azure/data-factory/introduction), Fabric Data Factory | Datastream (CDC), Data Fusion |
| Warehouse | [Redshift](https://docs.aws.amazon.com/redshift/latest/mgmt/welcome.html) (provisioned or Serverless) | Fabric Warehouse; Synapse dedicated SQL pools | [BigQuery](https://docs.cloud.google.com/bigquery/docs/introduction) |
| SQL directly on lake files | [Athena](https://docs.aws.amazon.com/athena/latest/ug/what-is.html) | Fabric SQL analytics endpoint; Synapse serverless SQL | BigQuery external / BigLake tables |
| Event streams | [Kinesis Data Streams](https://docs.aws.amazon.com/streams/latest/dev/introduction.html), MSK (managed Kafka), Amazon Data Firehose (formerly Kinesis Data Firehose) | Event Hubs (Kafka-compatible), Fabric Eventstream | [Pub/Sub](https://docs.cloud.google.com/pubsub/docs/overview) |
| Orchestration | MWAA (managed Airflow), Step Functions | Data Factory / Fabric pipelines | Cloud Composer (managed Airflow) |
| Catalog and governance | Glue Data Catalog, Lake Formation | Microsoft Purview, OneLake catalog | Dataplex, BigQuery policy tags |

**Microsoft notes.** [Microsoft Fabric](https://learn.microsoft.com/en-us/fabric/fundamentals/microsoft-fabric-overview) is a single SaaS analytics platform: [OneLake](https://learn.microsoft.com/en-us/fabric/onelake/onelake-overview) storage (Delta tables), Lakehouse, Warehouse, Data Factory pipelines and Dataflow Gen2, Spark notebooks, Real-Time Intelligence (Eventstream, Eventhouse) and Power BI. Azure Synapse Analytics is still supported, but Microsoft states that most new investment goes into Fabric and offers migration tooling, so new projects usually start on Fabric. Certifications: [DP-700](#/certs/dp-700), [DP-900](#/certs/dp-900).

**Cross-cloud platforms.** Snowflake and Databricks run on all three clouds and are common choices regardless of cloud. Databricks bundles Lakeflow Connect (ingestion), Lakeflow Spark Declarative Pipelines (formerly Delta Live Tables, DLT; briefly called Lakeflow Declarative Pipelines), Lakeflow Jobs (orchestration), Databricks SQL and Unity Catalog. See [Databricks DE Associate](#/certs/databricks-de-associate).

**A typical AWS batch design in one breath:** sources land in S3 (raw/bronze), Glue or EMR Spark cleans them into Iceberg or Parquet tables registered in the Glue Data Catalog, Athena or Redshift serves SQL, MWAA orchestrates, Lake Formation controls access. Your resume's AWS experience (Lightsail, SES) is application hosting and email, so frame data services as "learned and practised", not production use.

**Interview trap:** listing ten services. Pick the minimum set, say why each is there, and mention one alternative.

**Learn more:** [Microsoft Fabric overview](https://learn.microsoft.com/en-us/fabric/fundamentals/microsoft-fabric-overview) · [AWS Glue](https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html) · [BigQuery introduction](https://docs.cloud.google.com/bigquery/docs/introduction)
`
      },
      {
        id: 'governance',
        title: 'Security and governance: PII, masking, access control, catalogs',
        body: `
Data platforms concentrate a company's most sensitive information in one place. **Governance** is the set of rules and tools deciding who may see what, how data is classified, how long it is kept and how its use is audited.

**[PII](https://en.wikipedia.org/wiki/Personal_data) (personally identifiable information)** is data that identifies a person directly (name, email, phone, government ID) or in combination (birth date + ZIP code). Laws such as the EU GDPR and California's CCPA/CPRA give people rights over it (access, deletion) and require protecting it. Your Verdant Archive pipeline's GPS stripping is a PII control: location metadata in photos can reveal where someone lives.

**Techniques, from strongest to weakest protection of the raw value:**

- **Don't collect it / drop it early:** the cheapest protection; do it in the extract step (the "t" in EtLT).
- **Tokenisation / pseudonymisation:** replace the value with a token or keyed hash so joins still work. Plain unsalted hashes of emails or phone numbers can be reversed by guessing, so use a keyed hash (HMAC) with the key kept secret.
- **Encryption:** at rest (storage encrypted, usually on by default in clouds) and in transit (TLS). Protects against stolen disks, not against a user with legitimate query access.
- **Dynamic masking:** the column is stored in full, but queries by users without permission see \`****@x.com\`.
- **Row-level security:** users see only rows they are entitled to, such as their own region. You have used this: Supabase row-level security in the Verdant Archive is PostgreSQL RLS policies.

**Access control models.** *RBAC* (role-based) grants permissions to roles and roles to people, as in your DigiClips RBAC work (9 permissions enforced server-side). Data platforms add privileges on catalogs, schemas, tables, columns and rows, and *ABAC* (attribute- or tag-based): tag a column \`pii\` once and a policy masks every tagged column everywhere.

**Catalogs.** A data catalog is the inventory of tables with owners, descriptions, tags, lineage and permissions. [Unity Catalog](https://docs.databricks.com/aws/en/data-governance/unity-catalog/) is Databricks' governance layer: a three-level namespace (\`catalog.schema.table\`), central grants, row filters and column masks, lineage and auditing across workspaces; an [open-source version](https://unitycatalog.io/) also exists. Equivalents: AWS Lake Formation with the Glue Data Catalog, Microsoft Purview and OneLake security, Google Dataplex.

\`\`\`sql
-- Databricks SQL (Unity Catalog), not SQLite
GRANT SELECT ON TABLE main.sales.orders TO \`analysts\`;
CREATE FUNCTION main.sec.mask_email(email STRING) RETURNS STRING
  RETURN CASE WHEN is_account_group_member('pii_readers') THEN email
              ELSE concat('***@', split(email, '@')[1]) END;
ALTER TABLE main.sales.customers ALTER COLUMN email SET MASK main.sec.mask_email;
\`\`\`

**Other governance duties:** least privilege for pipeline service accounts, secrets in a vault (never in DAG code or Git), audit logs of who queried what, retention and deletion (honouring a deletion request means deleting from raw layers and old table versions too, so \`VACUUM\`/snapshot expiry matters), and environment separation (dev must not read production PII).

**Interview trap:** "We encrypt the data, so it's secure." Encryption at rest does nothing against an over-privileged analyst. Talk about access control, masking and auditing too.

**Learn more:** [Unity Catalog docs](https://docs.databricks.com/aws/en/data-governance/unity-catalog/) · [Personal data (Wikipedia)](https://en.wikipedia.org/wiki/Personal_data)
`
      },
      {
        id: 'de-interview',
        title: 'Interview: "design a pipeline that..." and common question types',
        body: `
Data engineering interviews usually mix four or five kinds of rounds. Knowing the kinds lets you practise for each.

**Common question types:**

1. **SQL live coding:** joins, \`GROUP BY\`/\`HAVING\`, window functions (\`ROW_NUMBER\` for dedup and "latest per group", \`LAG\` for change detection, running totals), gaps and islands, sessionisation. See [SQL](#/cs/sql).
2. **Python data wrangling:** parse a log file, deduplicate records, aggregate with dictionaries or pandas, write a generator for a large file, sometimes a LeetCode-style problem.
3. **Data modeling:** "model orders for an e-commerce site", grain, facts and dimensions, SCD2. See [Data modeling and warehousing](#/cs/data-modeling).
4. **Pipeline / system design:** "design a pipeline that ingests X and serves Y". The framework below.
5. **Concepts and tools:** ETL vs ELT, partitioning, Parquet, Spark shuffles, Airflow, idempotency, CDC.
6. **Debugging and operations:** "the dashboard doubled overnight, what do you check?"
7. **Behavioral:** a time a pipeline or system broke and what you did (the DigiClips defects are a good true story).

**A framework for "design a pipeline that..."** (talk through it in this order):

1. **Clarify requirements.** Sources and formats; volume (rows/day, GB/day) and growth; latency (daily, hourly, seconds?); consumers (dashboard, ML model, API); correctness (exactly once? late data?); history needed?; PII?
2. **Sketch the flow end to end:** source, ingestion, raw/bronze storage, transformation layers, serving, orchestration, monitoring.
3. **Go deep on the hard parts:** idempotency and reruns, incremental strategy, deduplication, schema changes, late data, backfill plan.
4. **Quality and operations:** which checks block, alerting, lineage, SLAs.
5. **Trade-offs and cost:** why batch not streaming, why this format, what you would do at 10x scale.

**Worked mini-example:** "Design a pipeline for a daily active users (DAU) dashboard from mobile app events."

- *Clarify:* about 50 million events/day, dashboard refreshed daily by 7 a.m.; events can arrive up to 2 days late; user IDs are PII.
- *Flow:* the app sends events to a collector that writes to Kafka/Kinesis; a sink lands them as JSON in object storage partitioned by arrival date (bronze); a daily Spark job parses, deduplicates on \`event_id\`, converts to Parquet/Delta partitioned by *event* date (silver); a SQL model computes \`COUNT(DISTINCT user_id)\` per event date (gold); Airflow orchestrates; BI reads gold.
- *Hard parts:* late events mean each run **recomputes the last 3 event-date partitions** (overwrite, idempotent), so late data is included; dedup on \`event_id\` handles at-least-once delivery; user IDs pseudonymised with a keyed hash in silver.
- *Quality:* volume check against the 7-day average, freshness check before 7 a.m., \`event_id\` uniqueness test; failure alerts the on-call channel and the dashboard shows "data delayed".
- *Trade-off:* batch is enough because the decision is daily. If product asks for live DAU, add a streaming approximate count and keep the batch job as the source of truth.

**Debugging question checklist** ("revenue doubled overnight"): did a job run twice and append? Did a join fan out (a dimension key became non-unique)? Did a source resend data? Compare row counts per layer to find where the jump starts, then check that step's history and inputs.

**Learn more:** [Airflow documentation](https://airflow.apache.org/docs/apache-airflow/stable/index.html) · [dbt best practices: project structure](https://docs.getdbt.com/best-practices/how-we-structure/1-guide-overview)
`
      }
    ],
    quiz: [
      { kind: 'concept', q: 'A nightly job does `INSERT INTO fact_sales SELECT * FROM staging WHERE sale_date = :ds`. It is retried after a timeout that happened after the insert committed. What happens, and what is the standard fix?', choices: ['Sales for that day are duplicated; delete the day\'s slice and insert in one transaction (or MERGE on a key)', 'Nothing; databases reject duplicate inserts automatically', 'The retry fails because the staging table is locked', 'Sales are duplicated; fix it by disabling retries'], answer: 0, explain: 'Plain INSERT is not idempotent. Overwriting the slice or upserting on a key makes reruns harmless. Disabling retries just trades duplicates for missing data and does not cover manual reruns or backfills. Tables without a unique constraint accept duplicates happily.' },
      { kind: 'concept', q: 'What is the main difference between ETL and ELT?', choices: ['Where and when transformation runs: before loading on a separate engine (ETL) or inside the warehouse after loading raw data (ELT)', 'ETL is batch and ELT is streaming', 'ELT does not transform data', 'ETL only works on-premises'], answer: 0, explain: 'Both transform; the difference is the location and order. Both can be batch. ETL runs in the cloud too (for example Spark on Glue or Databricks).' },
      { kind: 'concept', q: 'A watermark-based incremental load reads rows with `updated_at > last_mark`. Which change will it never see?', choices: ['A row that was hard-deleted in the source', 'A newly inserted row', 'An updated row whose updated_at was bumped', 'A row inserted with a later timestamp than the mark'], answer: 0, explain: 'A deleted row no longer exists to be selected. Use soft deletes, periodic reconciliation, or log-based CDC, which emits delete events. The others all have updated_at above the mark.' },
      { kind: 'concept', q: 'Why is log-based CDC usually preferred over trigger-based CDC?', choices: ['It reads the existing transaction log, so it captures all committed changes including deletes with little extra load on the source', 'It does not need the database to be running', 'It guarantees exactly-once delivery to every consumer', 'It works without a primary key on any table'], answer: 0, explain: 'Triggers add work to every production write. Log-based CDC reuses the write-ahead log or binlog. Delivery is typically at-least-once, so consumers still need idempotent MERGE; keys are still needed to apply changes.' },
      { kind: 'concept', q: 'What does a table format such as Delta Lake or Iceberg add on top of Parquet files in object storage?', choices: ['A transactional metadata log listing which files form each table version, enabling ACID commits, time travel and MERGE', 'A faster compression codec', 'A query engine that replaces Spark', 'Row-oriented storage for fast single-row lookups'], answer: 0, explain: 'The metadata layer is the key: readers only see committed file lists. Compression is still Parquet\'s; compute comes from engines like Spark or Trino; data stays columnar.' },
      { kind: 'complexity', q: 'A table has 2,000,000 files averaging 50 KB each. Queries are slow even though the total data is only about 100 GB. What is the best first fix?', choices: ['Compact into files of roughly 128 MB to 1 GB (OPTIMIZE / rewrite_data_files) and fix the writer producing tiny files', 'Add more partition columns', 'Convert the files to CSV', 'Increase the cluster size tenfold'], answer: 0, explain: 'This is the small-files problem: per-file overhead dominates. More partitions make files even smaller. CSV loses columnar benefits. A bigger cluster still opens two million files.' },
      { kind: 'concept', q: 'In Airflow 3, a DAG has `start_date` one month ago and no `catchup` argument. With default configuration, what happens when it is enabled?', choices: ['Only the most recent interval runs; missed intervals are not backfilled because catchup_by_default is False', 'One run is created for every missed day', 'The DAG fails to parse without an explicit catchup argument', 'It waits a month before the first run'], answer: 0, explain: 'Airflow 3 defaults catchup to False. Airflow 2 defaulted to True, which is why setting it explicitly in every DAG is recommended. Past dates are filled deliberately with a backfill.' },
      { kind: 'pattern', q: 'Events can arrive up to 2 days late. Your daily batch job builds a DAU table partitioned by event date. Which design keeps it correct and idempotent?', choices: ['Each run recomputes and overwrites the last 3 event-date partitions', 'Each run appends late events to yesterday\'s partition', 'Ignore late events because they are a small fraction', 'Switch to streaming, which removes late data'], answer: 0, explain: 'Overwriting a sliding window of partitions absorbs late data and stays idempotent. Appending double counts on rerun. Ignoring them silently undercounts. Streaming still has late data, handled with watermarks.' },
      { kind: 'concept', q: 'Why is Parquet usually faster than CSV for `SELECT state, SUM(amount) FROM sales GROUP BY state` over a wide table?', choices: ['It stores columns separately, so only two columns are read, and they compress and skip well', 'Parquet files are always sorted by every column', 'Parquet keeps an index on every column like a B-tree', 'CSV cannot store numbers'], answer: 0, explain: 'Column pruning, encodings and row-group statistics are the reasons. Parquet is not globally sorted and has min/max stats, not B-tree indexes. CSV stores numbers as text, which is slower but possible.' },
      { kind: 'bug', q: 'A task computes `target_day = date.today() - timedelta(days=1)` and loads that day. What breaks?', choices: ['Reruns and backfills load the wrong day, because the date comes from the wall clock instead of the run\'s logical date', 'Nothing; this is the recommended pattern', 'It fails on leap years', 'Airflow forbids importing datetime'], answer: 0, explain: 'A backfill for 1 November run today would load yesterday again. Derive the date from the logical date (or data interval) passed to the task.' },
      { kind: 'concept', q: 'In the medallion architecture, which layer should keep data closest to how it arrived from the source?', choices: ['Bronze', 'Silver', 'Gold', 'Platinum'], answer: 0, explain: 'Bronze is raw and replayable. Silver is cleaned and conformed; gold is business-level aggregates and models. Platinum is a non-standard extra layer some teams add.' },
      { kind: 'concept', q: 'What is the main job of an orchestrator such as Airflow?', choices: ['Run dependent tasks in order on a schedule or trigger, retry failures and record run history', 'Store large datasets between tasks', 'Replace the warehouse\'s query engine', 'Guarantee that tasks are idempotent'], answer: 0, explain: 'Orchestrators coordinate. Data should move through storage, not XCom. Idempotency is the task author\'s responsibility; retries are only safe if tasks are idempotent.' },
      { kind: 'pattern', q: 'Daily active users suddenly doubled overnight and nothing changed in user behaviour. What is the most useful first step?', choices: ['Compare row counts layer by layer (raw, cleaned, final) for that day to find where the jump starts', 'Delete the last day of data', 'Restart the orchestrator', 'Add more retries to every task'], answer: 0, explain: 'Locating the step where counts diverge narrows the cause to a double load, a join fan-out or a source resend. Deleting data or restarting things without a diagnosis loses evidence.' },
      { kind: 'concept', q: 'Which statement about PII protection is most accurate?', choices: ['Encryption at rest protects stolen storage, but access control, masking and auditing are needed against over-privileged users', 'Encryption at rest is sufficient for compliance with privacy laws', 'Hashing an email without a key makes it anonymous', 'Masking deletes the underlying value'], answer: 0, explain: 'Unsalted hashes of emails can be reversed by guessing. Masking hides values at query time while storing them in full. Encryption at rest does not stop legitimate users from reading data.' },
      { kind: 'bug', q: 'A MERGE from staging into a target fails with an error about multiple source rows matching one target row. What is the likely cause and fix?', choices: ['Staging has duplicate keys; deduplicate staging (for example ROW_NUMBER per key, keep the latest) before MERGE', 'The target table is too large; partition it', 'MERGE cannot update rows; use INSERT instead', 'The warehouse needs more compute'], answer: 0, explain: 'MERGE requires at most one source row per target key. Deduplicate first, keeping the newest version. INSERT would create duplicates, and compute size is unrelated.' }
    ],
    cards: [
      { id: 'de-role', front: 'What does a data engineer deliver?', back: 'Reliable data: pipelines that ingest, transform and publish data that is correct, on time, governed and affordable.' },
      { id: 'ae-vs-de', front: 'Analytics engineer vs data engineer?', back: 'Analytics engineers own SQL models in the warehouse (often dbt); data engineers own ingestion, pipelines, storage and the platform.' },
      { id: 'land-raw', front: 'Why land raw data before transforming?', back: 'So a transformation bug can be fixed by rerunning from the raw copy, without re-extracting data the source may no longer have.' },
      { id: 'etl-elt', front: 'ETL vs ELT in one line?', back: 'ETL transforms before loading on a separate engine; ELT loads raw data and transforms inside the warehouse with SQL.' },
      { id: 'micro-batch', front: 'What is micro-batch processing?', back: 'Running very small batches every few seconds or minutes (Spark Structured Streaming\'s default), giving near-real-time latency with batch semantics.' },
      { id: 'dag', front: 'What is a DAG in orchestration?', back: 'A directed acyclic graph of tasks and dependencies; acyclic so it can be topologically ordered and run.' },
      { id: 'sensor', front: 'What is an Airflow sensor?', back: 'A task that waits for a condition (file arrives, partition lands, other DAG finishes); deferrable sensors free their worker slot while waiting.' },
      { id: 'logical-date', front: 'Why use the logical date instead of now()?', back: 'So reruns and backfills process the slice they are responsible for, not whatever today is.' },
      { id: 'catchup', front: 'catchup vs backfill?', back: 'catchup makes the scheduler create runs for missed intervals automatically (default False in Airflow 3); a backfill is a deliberate rerun over a chosen date range.' },
      { id: 'idempotent', front: 'Idempotent pipeline?', back: 'Running it once or many times for the same input slice gives the same result; achieved by overwrite-the-slice, MERGE on a key, or atomic swap.' },
      { id: 'high-water', front: 'What is a high-water mark?', back: 'The largest updated_at (or id) already loaded; the next run extracts rows above it and saves the new mark with the load.' },
      { id: 'watermark-gaps', front: 'Two blind spots of watermark loads?', back: 'Hard deletes, and late commits with older timestamps; fix with soft deletes, overlap windows plus upsert, or CDC.' },
      { id: 'merge', front: 'What does MERGE do?', back: 'Matches source rows to target rows on a key, then updates matches, inserts non-matches and optionally deletes, in one statement.' },
      { id: 'cdc', front: 'Log-based CDC?', back: 'Reading the database\'s transaction log (WAL, binlog) to emit every insert, update and delete as an event; Debezium is the open-source example.' },
      { id: 'lakehouse', front: 'Lakehouse in one line?', back: 'Open files in object storage plus a table format that adds ACID transactions, so warehouse-style SQL runs directly on the lake.' },
      { id: 'columnar', front: 'Three reasons columnar formats suit analytics?', back: 'Column pruning, better compression (dictionary, run-length) and skipping via min/max statistics.' },
      { id: 'avro-parquet', front: 'Avro vs Parquet?', back: 'Avro: row-based, schema-first, good for writing records and streams. Parquet: columnar, good for analytical reads.' },
      { id: 'table-format', front: 'How do Delta and Iceberg give ACID on object storage?', back: 'A metadata log or tree lists the files in each table version; a write commits a new version atomically and readers ignore uncommitted files.' },
      { id: 'small-files', front: 'The small-files problem and fix?', back: 'Too many tiny files make metadata and task overhead dominate; compact into ~128 MB-1 GB files and fix the writer (rule of thumb sizes).' },
      { id: 'partition-choice', front: 'Rule for partition columns?', back: 'Partition coarsely on a commonly filtered low-cardinality column (usually date); cluster or sort for other filters.' },
      { id: 'dq-dims', front: 'Common data quality checks?', back: 'Not null, unique, accepted values, referential integrity, freshness, volume, schema.' },
      { id: 'contract', front: 'What is a data contract?', back: 'A producer-consumer agreement on a dataset\'s schema, meaning, quality rules, freshness and change process.' },
      { id: 'medallion', front: 'Bronze, silver, gold?', back: 'Raw as received; cleaned, typed and deduplicated; business-level models and aggregates.' },
      { id: 'pii-hash', front: 'Why is an unsalted hash of an email not anonymous?', back: 'Anyone can hash candidate emails and compare; use a keyed hash (HMAC) with a secret key, and treat the result as pseudonymous.' }
    ],
    related: { label: 'Data modeling and warehousing', href: '#/cs/data-modeling', note: 'Facts, dimensions, SCD2, dbt and the modeling interview: the layer this track feeds.' }
  });
})();
