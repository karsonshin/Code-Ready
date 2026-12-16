/* Offer Ready: Data engineering track. Apache Spark and PySpark. General Spark concepts; Databricks-only features are labelled. Facts dated "as of late 2026" were checked against spark.apache.org in Dec 2026. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.cs = OR.cs || [];
  OR.cs.push({
    id: 'spark',
    order: 22,
    title: 'Apache Spark and PySpark',
    blurb: 'Why distributed processing exists, Spark architecture, RDDs vs DataFrames, lazy evaluation, DAGs, stages and tasks, partitions and shuffles, join strategies, skew and AQE, Catalyst and Tungsten, caching, the PySpark DataFrame API with window functions and UDFs, Spark SQL, Parquet/Delta output, Structured Streaming, tuning, the Spark UI, Spark 4.x and the interview questions that come up every time.',
    minutes: 150,
    tag: 'Data engineering',
    sections: [
      {
        id: 'why-distributed',
        title: 'Why distributed processing (and where Spark came from)',
        caption: 'MapReduce makes the data movement visible: group values by key in a shuffle, then combine them; Spark can reuse intermediate data in memory when it fits.',
        diagram: {
          title: 'A distributed word-count job',
          nodes: [
            { id: 'input', label: 'Input partitions', kind: 'storage', detail: { why: 'A large dataset is split into pieces that different workers can process in parallel.' } },
            { id: 'map', label: 'Map to (word, 1)', kind: 'service', detail: { why: 'Each worker turns input records into key-value pairs, such as a word paired with the number one.' } },
            { id: 'shuffle', label: 'Shuffle by key', kind: 'queue', detail: { why: 'The system moves matching keys to the same partition; this network transfer is often a major cost.' } },
            { id: 'reduce', label: 'Reduce: sum values', kind: 'service', detail: { why: 'Workers combine values for each key, such as adding all counts for a word.' } },
            { id: 'output', label: 'Word counts', kind: 'storage', detail: { why: 'The job writes the aggregated results for later use.' } }
          ],
          edges: [
            { from: 'input', to: 'map' },
            { from: 'map', to: 'shuffle' },
            { from: 'shuffle', to: 'reduce' },
            { from: 'reduce', to: 'output' }
          ]
        },
        body: `
A single laptop can sort a few gigabytes comfortably. A company with 50 TB of click logs cannot: one machine's disk, memory and CPU would take days, and if it dies at hour 30 you start over. **Distributed processing** means splitting the data into pieces, processing the pieces on many machines at once, and combining the results. The hard parts are not the arithmetic; they are moving data between machines, and surviving a machine failing mid-job.

**[MapReduce](https://research.google/pubs/mapreduce-simplified-data-processing-on-large-clusters/)** (Google, 2004) made this approachable. You write two functions:

- **map**: turn each input record into key/value pairs, e.g. a line of text into \`("spark", 1)\` for each word.
- **reduce**: receive all values for one key and combine them, e.g. sum the 1s.

Between them the framework runs the **shuffle**: it routes every pair with the same key to the same machine. The framework handles splitting input, scheduling, retrying failed tasks and the shuffle. [Apache Hadoop](https://en.wikipedia.org/wiki/Apache_Hadoop) is the open-source implementation, paired with HDFS (a distributed file system) and later YARN (a cluster resource manager).

The weakness: every MapReduce job reads its input from disk and writes its output to disk. A pipeline of 10 steps, or an iterative algorithm such as machine-learning training that loops 50 times over the same data, pays that disk round trip every step.

**[Apache Spark](https://en.wikipedia.org/wiki/Apache_Spark)** started at UC Berkeley's AMPLab to fix this. Its core idea, from the [RDD paper](https://www.usenix.org/conference/nsdi12/technical-sessions/presentation/zaharia), is to keep intermediate data in memory across steps and to recover lost pieces by *recomputing* them from their recorded lineage (the list of steps that built them) instead of replicating every intermediate result. On top of that core it grew SQL, DataFrames, streaming and ML libraries, all on one engine.

| | Hadoop MapReduce | Spark |
|---|---|---|
| Between steps | write to disk | keep in memory when it fits, spill to disk when not |
| Programming model | map + reduce only | dozens of operators, SQL, DataFrames |
| Multi-step pipelines | chain of separate jobs | one plan, optimized as a whole |
| Fault tolerance | re-run failed task from disk input | recompute lost partitions from lineage |

**Where it fits today (as of late 2026):** Spark is the default batch engine for large data in lakehouse platforms (Databricks, Microsoft Fabric, AWS EMR and Glue, Google Dataproc all run it). For data that fits on one machine, single-node tools such as DuckDB or Polars are often faster and simpler; a strong candidate says so.

**Interview trap:** "Spark is fast because it is in-memory." Partly. It is also fast because it optimizes the whole query plan, avoids writing intermediates, and generates efficient code. And it still spills to disk when memory runs out; it is not memory-only.

**Learn more:** [MapReduce paper (Google Research)](https://research.google/pubs/mapreduce-simplified-data-processing-on-large-clusters/) · [RDD paper (NSDI 2012)](https://www.usenix.org/conference/nsdi12/technical-sessions/presentation/zaharia)
`
      },
      {
        id: 'architecture',
        title: 'Architecture: driver, executors, cluster manager, SparkSession',
        body: `
A running Spark application has three kinds of parts ([cluster overview](https://spark.apache.org/docs/latest/cluster-overview.html)):

- **Driver**: the process that runs your program (your \`main\` or your notebook). It turns your code into a plan, splits the plan into tasks, hands tasks out and collects results. There is exactly one driver per application. If the driver dies, the application dies.
- **Executors**: worker processes (JVMs) on the cluster machines. Each executor has a number of **cores** (task slots: how many tasks it runs at once) and a chunk of memory used both for computation and for cached data. Executors run tasks and report back to the driver.
- **Cluster manager**: the system that hands out machines and containers. Spark supports its own *standalone* manager, Hadoop *YARN* and *Kubernetes*. Managed platforms (Databricks, EMR, Fabric) hide this layer.

\`\`\`
            +--------------------+
your code ->|  DRIVER            |  builds plan, schedules tasks
            |  SparkSession      |
            +---------+----------+
                      | asks for resources
            +---------v----------+
            |  CLUSTER MANAGER   |  (standalone / YARN / Kubernetes)
            +---------+----------+
          launches    |
   +------------------+------------------+
   | EXECUTOR 1 (4 cores)  EXECUTOR 2 (4 cores) ...  run tasks, hold cached data
\`\`\`

So a cluster of 10 executors with 4 cores each can run **40 tasks at the same time**. That number, total cores, is the ceiling on parallelism.

**SparkSession** is your entry point object. In PySpark:

\`\`\`py
# needs pyspark installed (pip install pyspark) and Java 17+
from pyspark.sql import SparkSession

spark = (SparkSession.builder
         .appName("orders-daily")
         .config("spark.sql.shuffle.partitions", "64")
         .getOrCreate())          # returns the existing session if there is one
df = spark.read.parquet("s3://bucket/orders/")
\`\`\`

In Databricks and Fabric notebooks a session called \`spark\` already exists. Older code uses \`SparkContext\` (\`sc\`), the low-level entry point for RDDs; the session wraps it.

**Deploy modes:** in *client* mode the driver runs where you launched (your laptop or an edge node); in *cluster* mode it runs inside the cluster. Production jobs use cluster mode so a closed laptop does not kill the job.

**Spark Connect** (introduced in 3.4, much expanded in 4.x) splits this differently: your Python program is a thin *client* that sends query plans over the network (gRPC) to a Spark server that holds the real driver. The client cannot touch \`SparkContext\` or RDDs. More in the Spark 4 section.

**Interview trap:** calling \`.collect()\` on a big DataFrame. It pulls every row into the *driver's* memory, a single machine, and is the classic cause of "driver out of memory". Executors do the heavy work; the driver should only receive small results.

**Learn more:** [Cluster mode overview](https://spark.apache.org/docs/latest/cluster-overview.html) · [Spark docs home](https://spark.apache.org/docs/latest/)
`
      },
      {
        id: 'rdd-dataframe-dataset',
        title: 'RDD vs DataFrame vs Dataset',
        body: `
Spark has three data abstractions. Interviewers ask which you would use and why.

**[RDD](https://spark.apache.org/docs/latest/rdd-programming-guide.html)** (Resilient Distributed Dataset) is the original low-level API: an immutable, partitioned collection of arbitrary objects. "Resilient" means a lost partition can be rebuilt from its lineage. You manipulate it with functions you write: \`rdd.map(lambda x: ...)\`. Spark cannot see inside your lambda, so it cannot optimize it. In PySpark every row also has to be serialized into a Python worker process and back, which is slow.

**DataFrame** is a distributed table with named, typed columns (a *schema*). You describe *what* you want with column expressions (\`df.filter(df.amount > 100)\`), and the [Catalyst optimizer](https://www.databricks.com/glossary/catalyst-optimizer) decides *how*. Because Spark understands the expressions, it can prune unused columns, push filters into the file reader, pick join algorithms and generate code. In PySpark, DataFrame operations run in the JVM; Python only sends the plan, so they are about as fast as Scala.

**Dataset** is the typed version for Scala and Java: \`Dataset[Order]\` gives compile-time type checks on fields. In Scala a DataFrame *is* \`Dataset[Row]\`. **Python and R have no Dataset API** because they are not statically typed; in PySpark you use DataFrames.

| | RDD | DataFrame | Dataset |
|---|---|---|---|
| Schema | none (opaque objects) | yes | yes, plus a JVM class |
| Optimized by Catalyst | no | yes | yes |
| Languages | Scala, Java, Python | all | Scala, Java only |
| Type errors caught | at runtime | at runtime (analysis) | at compile time |
| Use today | rare: custom low-level logic | default | Scala teams wanting types |

Same word count in both APIs:

\`\`\`py
# needs Spark. RDD style: you write every step.
counts = (spark.sparkContext.textFile("logs.txt")
          .flatMap(lambda line: line.split())
          .map(lambda w: (w, 1))
          .reduceByKey(lambda a, b: a + b))

# DataFrame style: you describe the result; Catalyst plans it.
from pyspark.sql import functions as F
counts_df = (spark.read.text("logs.txt")
             .select(F.explode(F.split("value", r"\\s+")).alias("word"))
             .groupBy("word").count())
\`\`\`

**When an RDD is still right:** very rarely, e.g. custom partitioning logic or processing truly unstructured binary records. Even then you usually convert back to a DataFrame quickly. Note also that Spark Connect (the default client in some managed platforms) does not support RDDs at all.

**Interview trap:** "DataFrames are slower in Python than Scala." Not for built-in column expressions: those run in the JVM either way. The Python penalty appears only when you call Python code per row (RDD lambdas and plain Python UDFs).

**Learn more:** [RDD programming guide](https://spark.apache.org/docs/latest/rdd-programming-guide.html) · [SQL, DataFrames and Datasets guide](https://spark.apache.org/docs/latest/sql-programming-guide.html)
`
      },
      {
        id: 'lazy-evaluation',
        title: 'Lazy evaluation: transformations, actions, narrow and wide',
        body: `
Spark is **lazy**: a **transformation** such as \`filter\` or \`withColumn\` only records a step in a plan and returns a new DataFrame immediately; nothing is read or computed. Work starts only when an **action** asks for a result: \`count()\`, \`show()\`, \`collect()\`, \`take()\`, \`first()\`, or a write such as \`df.write.parquet(...)\`.

Why lazy? Because seeing the whole chain before running lets Spark optimize it: combine three filters into one, read only the columns used at the end, push a filter down into the Parquet reader, and skip work whose result is never used.

Python generators behave the same way, which makes a good mental model (runs with plain Python):

\`\`\`py
log = []
def read(rows):
    for r in rows:
        log.append(f"read {r}")
        yield r

rows = [5, 12, 7, 30]
plan = (r * 2 for r in read(rows) if r > 6)   # "transformations": nothing has run yet
print("after building plan:", log)              # []
result = list(plan)                             # the "action"
print("result:", result)                        # [24, 14, 60]
print("work done:", len(log), "reads")          # 4
\`\`\`

**Narrow vs wide transformations** is the most important split:

- **Narrow**: each output partition depends on *one* input partition. No data moves between machines. Examples: \`select\`, \`filter\`, \`withColumn\`, \`map\`, \`union\`, \`coalesce\`.
- **Wide**: an output partition needs data from *many* input partitions, so rows must be redistributed across the cluster by key. That redistribution is a **shuffle**. Examples: \`groupBy().agg()\`, \`join\` (unless one side is broadcast), \`distinct\`, \`orderBy\`, \`repartition\`, window functions with \`partitionBy\`.

\`\`\`
narrow:  [p1] -> [p1']      wide:  [p1] \\  / [q1]
         [p2] -> [p2']             [p2]  X   [q2]
         [p3] -> [p3']             [p3] /  \\ [q3]
\`\`\`

Spark *pipelines* consecutive narrow steps: a filter then a withColumn run together in one pass over each partition, with no intermediate storage.

**Common mistakes:**

- Timing a cell that only has transformations and concluding "it was fast". Nothing ran.
- Calling several actions on the same DataFrame (\`df.count()\`, then \`df.show()\`, then a write) without caching: each action re-runs the whole plan from the source.
- Using \`df.count() > 0\` to test emptiness; \`df.isEmpty()\` (or \`df.limit(1).count()\`) can stop after one row.
- Expecting an error on a bad transformation line. Analysis errors (unknown column) surface when the plan is analyzed, which is immediate in classic PySpark (Spark Connect defers it until the plan is sent), but *data* errors (a cast that fails, a UDF exception) only show up when an action runs, so the stack trace points at the action, not the guilty line.

**Learn more:** [RDD operations: transformations and actions](https://spark.apache.org/docs/latest/rdd-programming-guide.html) · [Lazy evaluation (Wikipedia)](https://en.wikipedia.org/wiki/Lazy_evaluation)
`
      },
      {
        id: 'dag-jobs-stages-tasks',
        title: 'The DAG: jobs, stages and tasks',
        body: `
When an action runs, the driver turns your plan into units of work. Knowing the vocabulary is how you read the Spark UI and how you answer "why is this slow?".

- **DAG** ([directed acyclic graph](https://en.wikipedia.org/wiki/Directed_acyclic_graph)): the graph of operations from sources to the result. Directed (data flows one way) and acyclic (no loops).
- **Job**: the work triggered by **one action**. Three actions, three jobs. (Some operations also launch small helper jobs, e.g. schema inference on CSV or computing a broadcast.)
- **Stage**: a chunk of a job that runs without a shuffle. **Shuffles are stage boundaries.** All the narrow steps between two shuffles are pipelined into one stage.
- **Task**: one stage applied to **one partition**. A stage over 200 partitions has 200 tasks. A task is the unit the scheduler sends to an executor core.

Example:

\`\`\`py
# needs Spark
from pyspark.sql import functions as F
orders = spark.read.parquet("orders/")              # say 8 files -> 8 input partitions
result = (orders.filter(F.col("status") == "paid")   # narrow
                .withColumn("usd", F.col("cents") / 100)  # narrow
                .groupBy("country").agg(F.sum("usd").alias("revenue")))  # wide -> shuffle
result.write.mode("overwrite").parquet("revenue/")   # action -> 1 job
\`\`\`

\`\`\`
Job 0
  Stage 0: read -> filter -> withColumn -> partial sum   (8 tasks, one per input partition)
           writes shuffle files, grouped by hash(country)
  ---------------- shuffle ----------------
  Stage 1: read shuffle -> final sum -> write             (shuffle partitions, e.g. 200,
                                                            or fewer after AQE coalesces)
\`\`\`

Note the **partial sum** in stage 0: Spark aggregates inside each partition before the shuffle (like a MapReduce combiner), so it ships one row per country per partition instead of every order.

**Scheduling**: tasks in a stage run in parallel, up to the total number of executor cores. A stage cannot start until the stages it depends on finish, so **one slow task holds up the whole stage**. That is why skew (one huge partition) hurts so much.

**Fault tolerance**: if a task fails, the scheduler retries it (by default up to 4 attempts) on another executor. If an executor dies and its shuffle output is lost, Spark re-runs the earlier stage tasks needed to rebuild it, using lineage.

You can see the plan without running it:

\`\`\`py
result.explain(mode="formatted")   # physical plan; look for "Exchange" = shuffle
\`\`\`

Every \`Exchange\` node in a physical plan is a shuffle, and therefore a stage boundary. Counting Exchanges is the quickest way to estimate how expensive a query is.

**Interview trap:** "number of tasks = number of executors". No: tasks per stage = partitions in that stage; tasks running *at once* = total executor cores.

**Learn more:** [Spark UI: jobs and stages](https://spark.apache.org/docs/latest/web-ui.html) · [EXPLAIN in Spark SQL](https://spark.apache.org/docs/latest/sql-ref-syntax-qry-explain.html)
`
      },
      {
        id: 'partitions',
        title: 'Partitions and parallelism: repartition vs coalesce',
        body: `
A **partition** is one slice of a DataFrame's rows that one task processes. Partitions are the unit of parallelism: 4 partitions on a 40-core cluster leaves 36 cores idle; 100,000 tiny partitions drown the scheduler in overhead.

**Where partition counts come from:**

- **Reading files**: Spark splits input into partitions of up to \`spark.sql.files.maxPartitionBytes\` (default 128 MB). 10 GB of Parquet gives roughly 80 partitions. Many tiny files make many tiny partitions (the *small files problem*).
- **After a shuffle**: \`spark.sql.shuffle.partitions\` (default 200). With [Adaptive Query Execution](https://spark.apache.org/docs/latest/sql-performance-tuning.html#adaptive-query-execution) (AQE, re-planning at runtime) on (the default since Spark 3.2), Spark merges small shuffle partitions at runtime toward a target size (\`spark.sql.adaptive.advisoryPartitionSizeInBytes\`, default 64 MB), so 200 is a ceiling more than a fixed number.
- **Explicit**: \`repartition\` and \`coalesce\`.

\`\`\`py
# needs Spark
df.rdd.getNumPartitions()        # how many partitions now (works on classic Spark, not Spark Connect)

df.repartition(64)               # full shuffle into 64 roughly equal partitions
df.repartition("customer_id")    # shuffle so equal customer_ids share a partition
df.repartition(64, "dt")         # both
df.coalesce(8)                   # merge down to 8 partitions WITHOUT a shuffle
\`\`\`

| | \`repartition(n)\` | \`coalesce(n)\` |
|---|---|---|
| Shuffle? | yes, full | no (narrow) |
| Increase partitions? | yes | no, only decrease |
| Balanced output? | yes, roughly even | can be uneven (merges neighbours) |
| Typical use | fix skew, raise parallelism, co-locate by key before a write | reduce output file count cheaply at the end |

**The coalesce trap:** because \`coalesce\` is narrow, Spark may pipeline it back into the earlier stage. \`df.filter(...).coalesce(1).write...\` can make the *entire* filter stage run as one task on one core. If the upstream work is heavy, \`repartition(1)\` (one extra shuffle, but the heavy stage keeps its parallelism) can be faster. Measure in the Spark UI.

**Rules of thumb (rules of thumb, not laws):**

- Aim for partitions of roughly 100-200 MB of data in memory, and at least 2-3x as many tasks as total cores so slow tasks do not leave cores idle.
- Output files: avoid thousands of small files; tens to hundreds of MB to about 1 GB per file reads well later.
- Do not \`repartition\` "just in case". Every repartition is a shuffle.

**Partitions in memory vs on disk:** \`repartition("dt")\` controls in-memory partitions. \`write.partitionBy("dt")\` controls the *folder layout* of output files (\`dt=2026-12-15/\`). They are different features with confusingly similar names; see the file formats section.

**Learn more:** [Performance tuning (SQL guide)](https://spark.apache.org/docs/latest/sql-performance-tuning.html) · [Tuning Spark](https://spark.apache.org/docs/latest/tuning.html)
`
      },
      {
        id: 'shuffles',
        title: 'Shuffles: what they are and why they are expensive',
        body: `
A **shuffle** is Spark redistributing rows across the cluster so that all rows with the same key end up in the same partition. It happens for wide transformations: groupBy, join (non-broadcast), distinct, orderBy, repartition, window \`partitionBy\`.

**How it works:**

1. **Map side** (end of the earlier stage): each task computes, for every row, which target partition it belongs to (by hashing the key, or by range for sorting), then writes its rows to **local disk** as shuffle files, sorted by target partition.
2. **Reduce side** (start of the next stage): each task **fetches** its slice from every map task's files over the **network**, then deserializes and processes them.

**Why it is expensive:** every shuffled row is serialized, written to disk, sent over the network, read and deserialized. With M map tasks and R reduce tasks there are M x R blocks to fetch. If a reduce partition does not fit in memory, Spark **spills** it to disk and merges again. A shuffle also forms a stage barrier: the next stage waits for the slowest map task.

**The classic interview question: \`groupByKey\` vs \`reduceByKey\`** (RDD API). Both shuffle, but \`reduceByKey\` combines values *inside each partition first* (a map-side combine) and ships only partial results. \`groupByKey\` ships every record, then the reducer holds all values for a key in memory, which can blow up on a hot key. Simulated with plain Python:

\`\`\`py
from collections import Counter, defaultdict

partitions = [  # 3 input partitions of (word, 1) pairs
    [("spark", 1), ("kafka", 1), ("spark", 1), ("spark", 1)],
    [("kafka", 1), ("spark", 1), ("kafka", 1)],
    [("spark", 1), ("spark", 1), ("flink", 1)],
]
# groupByKey: every single record is shuffled
group_sent = sum(len(p) for p in partitions)

# reduceByKey: combine inside each partition first, then shuffle the partial sums
partials = [Counter() for _ in partitions]
for i, p in enumerate(partitions):
    for k, v in p:
        partials[i][k] += v
reduce_sent = sum(len(c) for c in partials)

out = defaultdict(int)
for c in partials:
    for k, v in c.items():
        out[k] += v
print("records shuffled by groupByKey :", group_sent)    # 10
print("records shuffled by reduceByKey:", reduce_sent)   # 6
print("totals:", dict(sorted(out.items())))              # {'flink': 1, 'kafka': 3, 'spark': 6}
\`\`\`

On real data (billions of rows, few distinct keys) the gap is orders of magnitude, not 10 vs 6. The DataFrame \`groupBy().agg(sum)\` does the partial aggregation automatically; you get \`reduceByKey\` behaviour for free. (\`collect_list\` is the DataFrame equivalent of \`groupByKey\` and has the same memory risk.)

**How to shuffle less:**

- Filter and select columns *before* joins and aggregations, so fewer, narrower rows move.
- Broadcast small tables instead of shuffling both sides of a join.
- Do not repartition without a reason; reuse an existing partitioning if two operations share a key.
- Store data bucketed or clustered by a frequently joined key (table-format feature) so repeated joins avoid the shuffle.
- Let AQE coalesce tiny shuffle partitions.

**What triggers a shuffle?** Any operation that needs rows with the same key (or a global order) together: \`groupBy\`, \`join\` without broadcast, \`distinct\`/\`dropDuplicates\`, \`orderBy\`/\`sort\`, \`repartition\`, window functions with \`partitionBy\`, set operations like \`intersect\`/\`exceptAll\`. Not \`filter\`, \`select\`, \`withColumn\`, \`union\` or \`coalesce\`.

**Learn more:** [Shuffle operations (RDD guide)](https://spark.apache.org/docs/latest/rdd-programming-guide.html#shuffle-operations) · [Performance tuning](https://spark.apache.org/docs/latest/sql-performance-tuning.html)
`
      },
      {
        id: 'joins',
        title: 'Join strategies: broadcast hash, sort-merge, shuffle hash',
        body: `
Joining two big tables on a cluster means getting matching keys onto the same machine. Spark has several physical strategies and picks one per join. Look for them by name in \`explain()\`.

**1. Broadcast hash join (BHJ).** Spark sends a full copy of the *small* side to every executor, builds an in-memory hash table from it, and streams the big side through it. **No shuffle of the big side at all.**

- Chosen automatically when Spark estimates one side is below \`spark.sql.autoBroadcastJoinThreshold\` (default 10 MB), or when you add a hint.
- Fastest option for "fact table joined to a small dimension table" (orders to countries).
- Risk: broadcasting something big. The table is collected to the driver first, then shipped, which can cause driver or executor out-of-memory errors or long timeouts.

**2. Sort-merge join (SMJ).** Both sides are shuffled by the join key (so matching keys land in the same partition), each partition is sorted by key, then the two sorted streams are merged like the merge step of merge sort.

- The default for large equi-joins (joins on \`a.key = b.key\`). It scales to any size because sorted data can spill to disk.
- Cost: two shuffles plus two sorts.

**3. Shuffle hash join (SHJ).** Both sides are shuffled by key like SMJ, but instead of sorting, Spark builds a hash table from the smaller side *within each partition*. Skips the sort, but each partition's build side must fit in memory. Spark prefers SMJ by default; AQE can convert an SMJ to SHJ at runtime when all partitions are small enough.

**Others:** non-equi joins (\`a.ts BETWEEN b.start AND b.end\`) can't hash or merge on a key, so Spark uses a **broadcast nested loop join** (or a cartesian product), which compares every pair and can be very slow. Rewrite such joins with an equality key (e.g. join on date, then filter) when possible.

\`\`\`py
# needs Spark
from pyspark.sql import functions as F
big = spark.read.parquet("orders/")            # 2 TB
small = spark.read.parquet("countries/")       # 200 rows
joined = big.join(F.broadcast(small), "country_code", "left")
joined.explain()   # expect BroadcastHashJoin, no Exchange on the orders side
\`\`\`

Hints also work in SQL: \`SELECT /*+ BROADCAST(c) */ ... \`, and the others are \`MERGE\`, \`SHUFFLE_HASH\`, \`SHUFFLE_REPLICATE_NL\`. A hint is a request; Spark ignores it if the strategy cannot run that join type.

**How Spark picks (simplified):** an explicit hint wins if it is possible; otherwise broadcast if one side is under the threshold and the join type allows it; otherwise sort-merge for equi-joins (shuffle hash in some cases); nested loop for non-equi joins. With AQE, Spark re-decides **at runtime** using real sizes: a side that turned out tiny after a filter gets broadcast even if the estimate said it was big.

**Join-type limits on broadcast:** in a \`left\` outer join only the *right* side can be broadcast (the left side must be streamed so unmatched left rows are kept); a \`full outer\` join cannot use a broadcast hash join.

**Interview trap:** "just broadcast everything." Broadcast is great under a few hundred MB, but the driver collects the table first; broadcasting a multi-GB table is a common way to crash a job. Also: joining on columns with many NULLs or one hot value creates skew (next section).

**Learn more:** [Join strategy hints](https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-hints.html) · [Performance tuning: join hints and AQE](https://spark.apache.org/docs/latest/sql-performance-tuning.html)
`
      },
      {
        id: 'skew-aqe',
        title: 'Data skew, salting and Adaptive Query Execution',
        body: `
**Data skew** means rows are unevenly spread across keys, so after a shuffle one partition is far larger than the rest. Example: joining events on \`country\` when 90% of events are from one country. 199 tasks finish in 20 seconds; one task runs for 40 minutes, and the stage (and job) waits for it. In the Spark UI the stage's task summary shows a **max duration and shuffle read far above the median**. That is the signature.

Common causes: a dominant value (one big customer, a default like \`'unknown'\`), **NULL join keys** (all NULLs hash to the same partition), or natural popularity (one viral post).

**Fix 0: cheap checks first.** Filter out NULL or junk keys before the join if they cannot match anyway. Broadcast the small side if it is small; broadcast joins do not shuffle the big side, so they do not suffer join skew.

**Fix 1: let AQE handle it.** **[Adaptive Query Execution](https://spark.apache.org/docs/latest/sql-performance-tuning.html#adaptive-query-execution)** (AQE) re-optimizes the plan **while the job runs**, using real statistics collected at each shuffle (stage) boundary instead of estimates. It is on by default since Spark 3.2. Its main features:

- **Coalesce shuffle partitions**: merges many small post-shuffle partitions into fewer, right-sized ones, so the 200 default stops mattering much.
- **Switch join strategy**: converts a sort-merge join to a broadcast join (or to a shuffled hash join) when a side turns out small at runtime.
- **Skew join optimization**: splits a skewed partition of a sort-merge join into several smaller tasks and replicates the matching partition of the other side. A partition counts as skewed when it is larger than \`skewedPartitionFactor\` (default 5) times the median *and* larger than \`skewedPartitionThresholdInBytes\` (default 256 MB).

**Fix 2: salting (manual).** When AQE cannot help (e.g. skewed \`groupBy\`, or an older platform), spread the hot key over N sub-keys. Simulated in plain Python:

\`\`\`py
import random
from collections import Counter
random.seed(7)
N, SALT = 8, 8                                   # shuffle partitions, salt values
keys = ["us"] * 9000 + [f"c{i}" for i in range(1000)]   # 90% of rows share one key
def part(key):                                   # stand-in for hash partitioning
    return sum(map(ord, key)) % N
before = Counter(part(k) for k in keys)
after = Counter(part(f"{k}_{random.randrange(SALT)}") for k in keys)
print("largest partition before salting:", max(before.values()), "of", len(keys))  # 9124
print("largest partition after salting :", max(after.values()))                    # 1299
\`\`\`

In PySpark, for a join: add a random salt 0..N-1 to the big side, and *explode* the small side into N copies, one per salt, then join on (key, salt).

\`\`\`py
# needs Spark
from pyspark.sql import functions as F
N = 16
big_s = big.withColumn("salt", (F.rand() * N).cast("int"))
small_s = small.withColumn("salt", F.explode(F.array([F.lit(i) for i in range(N)])))
joined = big_s.join(small_s, ["key", "salt"]).drop("salt")
\`\`\`

For a skewed aggregation, aggregate twice: first by (key, salt), then by key.

**Trade-off:** salting multiplies the small side by N and adds a second step; use the smallest N that balances the tasks, and salt only the hot keys if you can identify them.

**Learn more:** [Adaptive Query Execution](https://spark.apache.org/docs/latest/sql-performance-tuning.html#adaptive-query-execution) · [AQE on Databricks](https://docs.databricks.com/aws/en/optimizations/aqe)
`
      },
      {
        id: 'catalyst-tungsten',
        title: 'Catalyst optimizer and Tungsten execution',
        body: `
Two components make DataFrame and SQL code fast without you hand-tuning every step.

**Catalyst** is Spark SQL's query optimizer ([overview](https://www.databricks.com/glossary/catalyst-optimizer)). Your DataFrame code and SQL both become the same tree of operators, which Catalyst transforms in phases:

1. **Unresolved logical plan**: what you wrote, with names not yet checked.
2. **Analysis**: resolve table and column names against the catalog, check types. A typo in a column name fails here with an \`AnalysisException\`.
3. **Logical optimization**: rule-based rewrites that do not change the result, such as:
   - **predicate pushdown**: move filters as early as possible, even into the file reader;
   - **column pruning**: read only the columns actually used;
   - **constant folding**: compute \`1 + 2\` once at planning time;
   - simplify or reorder expressions and joins (with table statistics, cost-based optimization can reorder joins).
4. **Physical planning**: choose concrete algorithms (broadcast vs sort-merge join, hash vs sort aggregate). AQE can revise these choices at runtime.
5. **Code generation**: produce JVM bytecode for the chosen plan.

You can read all four plans:

\`\`\`py
# needs Spark
from pyspark.sql import functions as F
q = (spark.read.parquet("orders/")
       .select("order_id", "country", "amount", "status")
       .filter(F.col("status") == "paid")
       .groupBy("country").agg(F.sum("amount")))
q.explain(mode="extended")   # parsed, analyzed, optimized logical, physical
\`\`\`

In the physical plan's Parquet scan you would see \`PushedFilters: [IsNotNull(status), EqualTo(status,paid)]\` and a \`ReadSchema\` with only the needed columns: proof that pushdown and pruning happened.

**Tungsten** is the execution-side work (memory and CPU efficiency):

- **Binary in-memory row format**: rows are stored as compact bytes managed by Spark (partly off the JVM heap), not as Java objects. Less memory, less garbage-collection pressure.
- **Whole-stage code generation**: instead of calling a function per operator per row, Spark fuses a chain of operators (scan, filter, project, partial aggregate) into one generated loop. In \`explain()\` output, operators prefixed with \`*(1)\` belong to code-generated stage 1.
- **Cache-aware algorithms** for sorting and hashing.

**What breaks the optimizer:**

- **Python UDFs**: Catalyst cannot see inside them, so filters on a UDF result cannot be pushed down, and every row is shipped to a Python process.
- **RDD code**: no optimizer at all.
- **Casting or wrapping a partition/filter column** (\`WHERE year(ts) = 2026\` instead of a range on \`ts\`, or comparing a string column to a number) can block pushdown.

**Vendor note:** Databricks' Photon is a proprietary native (C++) vectorized engine that replaces parts of Spark's execution on Databricks; it is not part of Apache Spark.

**Interview trap:** "SQL is slower than the DataFrame API" (or the reverse). Both compile to the same Catalyst plan; performance is identical for equivalent queries. Pick whichever is clearer.

**Learn more:** [Catalyst optimizer (Databricks glossary)](https://www.databricks.com/glossary/catalyst-optimizer) · [EXPLAIN](https://spark.apache.org/docs/latest/sql-ref-syntax-qry-explain.html)
`
      },
      {
        id: 'caching',
        title: 'Caching and persist: storage levels and when to bother',
        body: `
Because of lazy evaluation, every action recomputes its DataFrame from the source. If you use the same expensive intermediate result several times (an ML training loop, or three reports built from one cleaned table), you can **cache** it: keep the computed partitions on the executors so later actions reuse them.

\`\`\`py
# needs Spark
from pyspark import StorageLevel
clean = (spark.read.parquet("events/")
           .filter("event_type IS NOT NULL")
           .dropDuplicates(["event_id"]))      # expensive: a shuffle

clean.cache()            # or clean.persist(StorageLevel.MEMORY_AND_DISK)
clean.count()            # an action materializes the cache (cache itself is lazy)

daily = clean.groupBy("dt").count()            # reuses cached partitions
by_user = clean.groupBy("user_id").count()     # reuses again
...
clean.unpersist()        # free the memory when done
\`\`\`

**Storage levels** decide where and how cached partitions live ([RDD persistence](https://spark.apache.org/docs/latest/rdd-programming-guide.html#rdd-persistence)):

| Level | Meaning |
|---|---|
| \`MEMORY_ONLY\` | keep in memory; partitions that do not fit are recomputed when needed |
| \`MEMORY_AND_DISK\` | keep in memory, spill what does not fit to local disk |
| \`MEMORY_AND_DISK_DESER\` | as above, stored deserialized; the **default for \`DataFrame.cache()\`** in current PySpark |
| \`DISK_ONLY\` | local disk only |
| \`..._2\` variants | keep two copies on different executors (faster recovery, double space) |
| \`OFF_HEAP\` | store outside the JVM heap (needs off-heap memory configured) |

For RDDs, \`rdd.cache()\` means \`MEMORY_ONLY\`; for DataFrames, \`cache()\` uses the memory-and-disk default above. DataFrames are cached in Spark's compressed columnar format, so they are usually much smaller than the raw objects.

**When caching helps:** the same DataFrame feeds two or more actions, it is expensive to recompute (shuffles, wide joins, slow sources such as JDBC), and it fits reasonably in cluster memory.

**When it hurts:**

- Used once: you pay to store it and gain nothing.
- Too large: it evicts other cached data or spills, and can be slower than recomputing a cheap scan of Parquet.
- Forgotten: cached data stays until \`unpersist()\` or the session ends, starving later steps of memory. The Spark UI **Storage** tab lists what is cached and how much of it is actually in memory.

**Related tools:**

- **\`checkpoint()\`** writes the DataFrame to reliable storage and *cuts the lineage*. Use it when a very long iterative plan (hundreds of steps) makes planning slow or recovery deep.
- **Write an intermediate table** (Parquet/Delta) when the result is reused across jobs or sessions; a cache only lives inside one application.
- **Platform caches**: some managed platforms add their own disk cache of remote files automatically, and some serverless or Spark Connect environments restrict manual caching. Check the platform docs.

**Interview trap:** "I called \`cache()\` and the job got slower." Typical reasons: the cache was materialized but only used once, or the DataFrame did not fit and kept spilling. Cache deliberately, verify in the Storage tab, and unpersist.

**Learn more:** [RDD persistence and storage levels](https://spark.apache.org/docs/latest/rdd-programming-guide.html#rdd-persistence) · [Tuning: memory](https://spark.apache.org/docs/latest/tuning.html)
`
      },
      {
        id: 'pyspark-api',
        title: 'PySpark DataFrame API essentials',
        body: `
Most interview coding with Spark is the [PySpark DataFrame API](https://spark.apache.org/docs/latest/api/python/index.html). Import functions as \`F\` (the community convention) and refer to columns with \`F.col("name")\`. Everything below needs Spark; the logic mirrors SQL you already know.

\`\`\`py
from pyspark.sql import SparkSession, functions as F

spark = SparkSession.builder.appName("demo").getOrCreate()

orders = spark.createDataFrame(
    [(1, "ana", "US", 3000, "paid", ["book", "pen"]),
     (2, "ben", "DE", 1200, "refunded", ["mug"]),
     (3, "ana", "US", 4500, "paid", ["lamp"])],
    "order_id INT, customer STRING, country STRING, cents INT, status STRING, items ARRAY<STRING>")

# select / rename / compute columns
slim = orders.select("order_id", "customer", (F.col("cents") / 100).alias("usd"))

# withColumn adds or replaces ONE column; when/otherwise is SQL CASE WHEN
tagged = orders.withColumn(
    "size", F.when(F.col("cents") >= 4000, "large").otherwise("normal"))

# filter (alias: where). Combine conditions with & | ~ and parentheses
paid_us = orders.filter((F.col("status") == "paid") & (F.col("country") == "US"))

# groupBy + agg: several aggregates at once, always alias them
per_customer = (orders.groupBy("customer")
                .agg(F.count("*").alias("n_orders"),
                     F.sum("cents").alias("total_cents"),
                     F.max("cents").alias("biggest")))

# joins: on a column name list avoids duplicate key columns
countries = spark.createDataFrame([("US", "United States"), ("DE", "Germany")],
                                  "country STRING, country_name STRING")
enriched = orders.join(F.broadcast(countries), on="country", how="left")

# explode: one output row per array element
items = orders.select("order_id", F.explode("items").alias("item"))

# null handling and dedup
cleaned = orders.na.fill({"country": "UNKNOWN"}).dropDuplicates(["order_id"])

per_customer.orderBy(F.desc("total_cents")).show()
\`\`\`

**Details interviewers notice:**

- Use \`&\`, \`|\`, \`~\` for column logic, not \`and\`/\`or\`/\`not\`, and wrap each comparison in parentheses (Python operator precedence).
- \`withColumn\` in a loop over 200 columns builds a huge plan; use one \`select\` with a list of expressions (or \`withColumns\` with a dict) instead.
- Join types: \`inner\`, \`left\`, \`right\`, \`full\`, \`left_semi\` (keep left rows that have a match, like \`EXISTS\`), \`left_anti\` (keep left rows with no match, like \`NOT EXISTS\`). Semi and anti joins are the idiomatic "filter by another table".
- Joining on an expression (\`orders.country == countries.country\`) keeps both key columns; joining with \`on="country"\` keeps one.
- \`explode\` drops rows whose array is empty or NULL; \`explode_outer\` keeps them with a NULL element.
- Define schemas explicitly for CSV/JSON in production (\`spark.read.schema(...)\`) instead of \`inferSchema\`, which costs an extra pass and can guess wrong.
- \`show()\` is for humans; \`collect()\` returns Python \`Row\` objects to the driver and should only be used on small results. \`toPandas()\` is the same warning, faster with Arrow enabled.

**Learn more:** [PySpark documentation](https://spark.apache.org/docs/latest/api/python/index.html) · [Spark SQL guide](https://spark.apache.org/docs/latest/sql-programming-guide.html)
`
      },
      {
        id: 'windows-udfs-sql',
        title: 'Window functions, UDFs vs built-ins vs pandas UDFs, and Spark SQL',
        body: `
**Window functions** compute a value per row from a group of related rows *without* collapsing them (unlike \`groupBy\`). Classic uses: latest record per key, running totals, rank within a group, previous value (\`lag\`).

\`\`\`py
# needs Spark
from pyspark.sql import Window, functions as F

w_latest = Window.partitionBy("customer").orderBy(F.col("order_ts").desc())
w_running = (Window.partitionBy("customer").orderBy("order_ts")
             .rowsBetween(Window.unboundedPreceding, Window.currentRow))

out = (orders
       .withColumn("rn", F.row_number().over(w_latest))
       .withColumn("running_total", F.sum("amount").over(w_running)))
latest = out.filter("rn = 1")       # dedup: keep the newest order per customer
\`\`\`

A window with \`partitionBy\` shuffles by that key, and a window **without** \`partitionBy\` moves all rows into a single partition (Spark warns about it). The same logic in Spark SQL, run here against SQLite (the window syntax is the same in both):

\`\`\`sql
SELECT customer, order_ts, amount,
       ROW_NUMBER() OVER (PARTITION BY customer ORDER BY order_ts DESC) AS rn,
       SUM(amount)  OVER (PARTITION BY customer ORDER BY order_ts
                          ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total
FROM orders ORDER BY customer, order_ts;
-- ('ana','2026-12-01',30.0, 3, 30.0)
-- ('ana','2026-12-03',50.0, 2, 80.0)
-- ('ana','2026-12-09',20.0, 1, 100.0)
-- ('ben','2026-12-02',80.0, 2, 80.0)
-- ('ben','2026-12-05',10.0, 1, 90.0)
\`\`\`

**Spark SQL:** register any DataFrame as a view and query it with SQL; both paths compile to the same Catalyst plan.

\`\`\`py
orders.createOrReplaceTempView("orders")
top = spark.sql("SELECT customer, SUM(amount) AS total FROM orders GROUP BY customer")
\`\`\`

**UDFs** (user-defined functions) let you run your own Python on each row. Three tiers, from fastest to slowest:

1. **Built-in functions** (\`F.upper\`, \`F.regexp_extract\`, \`F.to_date\`, \`F.when\`, hundreds more): run in the JVM, optimized by Catalyst. Always check for one first.
2. **[pandas UDFs](https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.functions.pandas_udf.html)** (vectorized UDFs): Spark ships *batches* of rows to Python as Apache Arrow columns and your function receives a pandas Series, so numpy/pandas do the work vectorized.
3. **Plain Python UDFs** (\`@F.udf\`): one Python call per row, with each row serialized from the JVM to a Python worker and back. Opaque to the optimizer. (Spark 3.5+ can use Arrow to move data for these too, with \`useArrow=True\`, which reduces but does not remove the cost.)

\`\`\`py
# needs Spark (and pandas + pyarrow for the pandas UDF)
import pandas as pd
from pyspark.sql import functions as F
from pyspark.sql.functions import pandas_udf, udf

@udf("double")
def fee_slow(amount):                 # called once per row
    return amount * 0.029 + 0.30 if amount is not None else None

@pandas_udf("double")
def fee_fast(amount: pd.Series) -> pd.Series:   # called once per batch
    return amount * 0.029 + 0.30

fee_builtin = F.col("amount") * 0.029 + 0.30    # best: no Python at all
\`\`\`

**Interview trap:** writing a Python UDF for something a built-in does (string cleanup, date parsing, CASE logic). It is slower and blocks pushdown. Also, a Python UDF that raises on one bad row fails the whole task at action time; handle \`None\` explicitly.

**Learn more:** [Window functions (Spark SQL)](https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-window.html) · [Arrow and pandas in PySpark](https://spark.apache.org/docs/latest/api/python/tutorial/sql/arrow_pandas.html)
`
      },
      {
        id: 'files-formats',
        title: 'Reading and writing: Parquet, Delta, partitionBy, small files',
        body: `
**[Parquet](https://parquet.apache.org/docs/)** is a columnar file format: values of one column are stored together, compressed, with min/max statistics per chunk (row group). That lets a reader fetch only the needed columns (*column pruning*) and skip chunks whose statistics rule them out (*predicate pushdown*). It is the default file format for analytics, and Spark's default data source.

**Table formats** add a transaction log on top of Parquet files so a folder behaves like a database table: atomic commits, schema enforcement, \`MERGE\`/\`UPDATE\`/\`DELETE\`, time travel. The main ones are **[Delta Lake](https://docs.delta.io/latest/index.html)** (default on Databricks and the format used by Microsoft Fabric's OneLake) and **[Apache Iceberg](https://iceberg.apache.org/docs/latest/)** (broad multi-engine support). Outside Databricks/Fabric you add the \`delta-spark\` or Iceberg runtime package to use them.

\`\`\`py
# needs Spark (Delta also needs the delta-spark package or a Databricks/Fabric runtime)
raw = (spark.read
         .option("header", True)
         .schema("order_id INT, ts TIMESTAMP, country STRING, amount DOUBLE")
         .csv("landing/orders/*.csv"))

out = raw.withColumn("dt", F.to_date("ts"))

(out.write
    .mode("overwrite")                 # append | overwrite | error (default) | ignore
    .partitionBy("dt")                 # folder per value: .../dt=2026-12-15/part-...parquet
    .parquet("lake/orders_parquet"))

(out.write.format("delta").mode("append").saveAsTable("sales.orders"))   # a managed table

# partition pruning: only the dt=2026-12-15 folder is read
day = spark.read.parquet("lake/orders_parquet").filter(F.col("dt") == "2026-12-15")
\`\`\`

**\`partitionBy\` on write** creates a folder per distinct value. Readers that filter on that column skip whole folders: **partition pruning**. Choose a *low-cardinality* column you filter on constantly (a date, maybe a region). Partitioning by \`user_id\` creates millions of folders of tiny files and is a classic mistake. A rule of thumb used on Databricks is to avoid partitioning small tables at all (under about 1 TB) and rely on file statistics and clustering instead.

**Overwrite with care:** \`mode("overwrite")\` on a partitioned Parquet path replaces the *whole* dataset by default. To replace only the partitions present in your DataFrame, set \`spark.sql.sources.partitionOverwriteMode=dynamic\`, or use a table format's \`replaceWhere\`/\`MERGE\`. This is how you make a daily job **idempotent** (rerunning it gives the same result, no duplicates).

**The small files problem:** each task writes at least one file per partition value it holds. 200 tasks x 365 dates can produce 73,000 files of a few KB. Many small files make reads slow (per-file open cost, metadata listing). Fixes: \`repartition("dt")\` before \`partitionBy("dt")\` (one task per date), \`coalesce\` to fewer output files, \`spark.sql.files.maxRecordsPerFile\`, and table-format compaction (\`OPTIMIZE\` in Delta, rewrite data files in Iceberg).

**Other formats:** CSV and JSON are row text formats with no stats and weak types (use for landing zones only); Avro is a row-based binary format common in streaming; ORC is a columnar format similar to Parquet, popular in the Hive ecosystem.

**Learn more:** [Parquet files in Spark](https://spark.apache.org/docs/latest/sql-data-sources-parquet.html) · [Delta Lake docs](https://docs.delta.io/latest/index.html) · [Apache Iceberg docs](https://iceberg.apache.org/docs/latest/)
`
      },
      {
        id: 'structured-streaming',
        title: 'Structured Streaming: micro-batches, triggers, checkpoints, watermarks',
        body: `
**[Structured Streaming](https://spark.apache.org/docs/latest/streaming/index.html)** lets you write a streaming job with the same DataFrame API as a batch job. The model: treat the stream as an **unbounded table** that keeps getting new rows; your query defines a result table; Spark updates the result incrementally as data arrives. (The older DStream API, "Spark Streaming", is legacy.) Broader streaming concepts are in [Streaming and Kafka](#/cs/streaming).

**Micro-batch execution** (the default): every so often Spark checks the source for new data (e.g. new Kafka offsets), runs a small batch job over just that data, updates state, writes the output, and records progress. Latency is typically seconds.

\`\`\`py
# needs Spark plus the spark-sql-kafka connector package
from pyspark.sql import functions as F

events = (spark.readStream.format("kafka")
          .option("kafka.bootstrap.servers", "broker:9092")
          .option("subscribe", "clicks")
          .load()                                       # key, value (bytes), timestamp, ...
          .select(F.from_json(F.col("value").cast("string"),
                              "user STRING, page STRING, event_time TIMESTAMP").alias("e"))
          .select("e.*"))

counts = (events
          .withWatermark("event_time", "10 minutes")    # how late data may arrive
          .groupBy(F.window("event_time", "5 minutes"), "page")
          .count())

query = (counts.writeStream
         .outputMode("append")                          # emit each window once, when final
         .format("delta")
         .option("checkpointLocation", "chk/page_counts")
         .trigger(processingTime="1 minute")
         .toTable("analytics.page_counts"))
\`\`\`

**Key pieces:**

- **Triggers** decide when batches run: default (as soon as the previous batch finishes), \`processingTime="1 minute"\` (fixed interval), \`availableNow=True\` (process everything available now in batches, then stop: good for scheduled "incremental batch" jobs; it replaces the deprecated \`once=True\`). There is also an older experimental *continuous* mode, and a newer **real-time mode** (Spark 4.1+) for sub-second latency, covered in the Spark 4 section.
- **Checkpoint location**: a durable folder where Spark records which source offsets each batch covered, plus the state of aggregations. On restart, the query resumes exactly where it stopped. One checkpoint per query; never share or delete it casually.
- **Event time vs processing time**: event time is when the event happened (a field in the data); processing time is when Spark sees it. Windows should use event time.
- **Watermark**: \`withWatermark("event_time", "10 minutes")\` tells Spark "events more than 10 minutes older than the latest event time seen may be dropped". It lets Spark finalize windows and **discard old state**; without it, state for an aggregation grows forever.
- **Output modes**: \`append\` (only new final rows; with aggregations needs a watermark and emits a window once it is closed), \`update\` (rows that changed this batch), \`complete\` (the whole result table every batch; only for aggregations, and only sensible when the result is small).

**Exactly-once (end to end)** in Structured Streaming comes from three parts together: a replayable source (Kafka offsets), the checkpoint, and an **idempotent or transactional sink** (Delta, or \`foreachBatch\` doing a \`MERGE\`). A plain sink that appends to an external system can still see duplicates after a failure.

**Interview trap:** forgetting the watermark on a streaming aggregation or stream-stream join, so state grows until the job runs out of memory; or changing the query in incompatible ways and reusing the old checkpoint.

**Learn more:** [Structured Streaming guide](https://spark.apache.org/docs/latest/streaming/index.html) · [Kafka integration](https://spark.apache.org/docs/latest/structured-streaming-kafka-integration.html)
`
      },
      {
        id: 'tuning-ui',
        title: 'Performance tuning checklist and reading the Spark UI',
        body: `
"Why is my Spark job slow?" is the most common Spark interview question. Answer with a method, not a list of random configs: **look at the Spark UI, find the slow stage, then classify the problem.**

**The [Spark UI](https://spark.apache.org/docs/latest/web-ui.html)** (port 4040 on the driver while an app runs; the History Server or the platform's UI afterwards) has these tabs:

- **Jobs**: one row per action, with duration. Find the slow job.
- **Stages**: per stage, the task summary table (min / 25th / median / 75th / max) for duration, input size, **shuffle read/write**, and **spill (memory/disk)**. This is where diagnosis happens.
- **SQL / DataFrame**: the executed plan as a graph with real row counts per operator; shows which join strategy ran and what AQE changed.
- **Storage**: cached DataFrames and how much is in memory.
- **Executors**: per-executor memory, task time, **GC time**, failed tasks.
- **Environment**: the effective configuration (check that your config change actually applied).

**Symptom → likely cause → fix:**

| You see | Likely cause | Fix |
|---|---|---|
| Max task time far above median | data skew | AQE skew join, salting, filter NULL keys, broadcast |
| Huge shuffle read/write | wide ops on wide rows | filter and select earlier, broadcast small side, avoid extra repartitions |
| Spill (disk) large | partitions too big for memory | more shuffle partitions, AQE, more memory per core |
| Thousands of very short tasks | too many small partitions / small files | fewer shuffle partitions, AQE coalesce, compact input files |
| Few tasks, idle cores | too few partitions | repartition, check for \`coalesce(1)\` upstream |
| High GC time | memory pressure, Python objects, big collect | fewer cached objects, built-ins over UDFs, more executors |
| Driver OOM | \`collect()\`, \`toPandas()\`, broadcasting a big table | aggregate first, write instead of collect, lower broadcast size |
| Scan reads everything | no pruning/pushdown | filter on the partition column directly, avoid wrapping it in functions |

**The checklist:**

1. **Shuffle partitions**: \`spark.sql.shuffle.partitions\` defaults to 200. Too few means huge spilling tasks; too many means overhead. With AQE on, set it generously and let AQE coalesce.
2. **File sizes**: compact small input files; write reasonably sized output files.
3. **Predicate pushdown and partition pruning**: filter early, on raw columns (\`dt = '2026-12-15'\`, not \`date_format(ts, ...) = ...\`), and confirm \`PushedFilters\` and \`PartitionFilters\` in the plan.
4. **Read only needed columns**: \`select\` before joins; avoid \`select *\` on wide tables.
5. **Joins**: broadcast the small side; check the chosen strategy in the SQL tab.
6. **Avoid \`collect()\` on large data**; write results to storage instead.
7. **Built-ins over Python UDFs**; pandas UDFs when you need Python.
8. **Cache only what is reused**, and unpersist.
9. **Executor sizing**: a common rule of thumb is about 4-5 cores per executor with enough memory per core; very large executors suffer long GC pauses. Treat it as a starting point.
10. **Check the version and AQE**: make sure AQE is enabled (default in 3.2+).

**Learn more:** [Web UI guide](https://spark.apache.org/docs/latest/web-ui.html) · [SQL performance tuning](https://spark.apache.org/docs/latest/sql-performance-tuning.html) · [Tuning Spark](https://spark.apache.org/docs/latest/tuning.html)
`
      },
      {
        id: 'spark-4',
        title: 'Spark 4.x and Spark Connect (as of late 2026)',
        body: `
**Versions (as of late 2026):** the Spark 4 line started with 4.0 in 2025. According to the Apache Spark news page, **4.3.0 was released on 30 October 2026**, with maintenance releases continuing for 4.0, 4.1 and 4.2, and 3.5 still receiving fixes. Databricks' announcement of 4.3 says the project is moving to a **quarterly feature-release cadence**. Managed platforms ship their own runtime versions on their own schedules (e.g. a Databricks Runtime or Fabric runtime maps to a specific Spark version), so check which Spark your platform actually runs.

**[Spark Connect](https://spark.apache.org/docs/latest/spark-connect-overview.html)** (introduced in 3.4) is a client-server architecture. Your application is a thin client that builds **unresolved logical plans**, sends them over **gRPC** to a Spark Connect server, and gets results back as **Apache Arrow** batches. Why it matters:

- **Stability**: a client crash or memory blow-up no longer takes down the driver; many users can share a cluster safely.
- **Upgrades**: the client and server are decoupled, so the server can be upgraded with less client churn.
- **Lightweight clients**: Spark 4.0 added the **\`pyspark-client\`** package (about 1.5 MB, pure Python), plus clients in other languages.
- **Limits**: no \`SparkContext\`, no RDDs, no reaching into JVM internals. Code that relies on \`df.rdd\` or \`sc\` must be rewritten with DataFrames. Serverless and shared-access compute on managed platforms often run on Spark Connect, which is why "use DataFrames, not RDDs" is now a hard rule in some places.

\`\`\`py
# needs a running Spark Connect server (./sbin/start-connect-server.sh; default port 15002)
from pyspark.sql import SparkSession
spark = SparkSession.builder.remote("sc://localhost").getOrCreate()
spark.range(5).show()
\`\`\`

**Spark 4.0 highlights** (from the official release notes):

- **ANSI SQL mode on by default**: invalid casts and arithmetic overflow raise errors instead of silently returning NULL. Code that relied on the old lenient behaviour can break on upgrade; \`try_cast\` and \`try_*\` functions give the lenient behaviour explicitly.
- **VARIANT data type** for semi-structured (JSON-like) data, stored efficiently and queried with path expressions.
- **SQL pipe syntax** (\`FROM t |> WHERE ... |> AGGREGATE ...\`), SQL user-defined functions, session variables, string collations.
- **Python Data Source API** (write custom readers/writers in Python), Python user-defined table functions, unified UDF profiling, a native plotting API.
- Streaming: **\`transformWithState\`** (a new arbitrary-state API) and a **state data source** to read streaming state for debugging.
- Platform: Scala 2.13 only, Java 17 as the default (Java 8 and 11 dropped).

**Later 4.x releases:**

- **4.1** added **Spark Declarative Pipelines (SDP)**: you declare datasets and the queries that produce them, and Spark works out the dependency graph, ordering, checkpoints and retries. It is the open-source counterpart of the declarative model Databricks sells as Lakeflow Declarative Pipelines (formerly Delta Live Tables). 4.1 also introduced **real-time mode** for Structured Streaming (sub-second latency; stateless queries first).
- **4.3**, per Databricks' release announcement, extended real-time mode to **stateful** queries (aggregations, deduplication, \`transformWithState\`) and added features such as an ASOF JOIN (preview) and \`JSON_TABLE\`.

**Interview angle:** you do not need every feature. Know that Spark 4 made ANSI mode the default (a real migration risk), that Spark Connect separates client from driver (and forbids RDDs), and that declarative pipelines and lower-latency streaming are where the project is heading.

**Learn more:** [Spark 4.0.0 release notes](https://spark.apache.org/releases/spark-release-4-0-0.html) · [Spark Connect overview](https://spark.apache.org/docs/latest/spark-connect-overview.html) · [Spark Declarative Pipelines guide](https://spark.apache.org/docs/latest/declarative-pipelines-programming-guide.html)
`
      },
      {
        id: 'interview',
        title: 'Interview questions and strong answers',
        body: `
Practise these out loud. Each answer should take 30-90 seconds and include a concrete example. For the bigger picture of pipelines, see [Data engineering](#/cs/data-engineering); for certification-style practice, [Databricks DE Associate](#/certs/databricks-de-associate).

**"Why is my Spark job slow?"** "I'd open the Spark UI, find the longest job and stage, and look at the task summary. If max task time is far above the median, it's skew: I'd check AQE skew join is on, filter NULL keys, broadcast if one side is small, or salt the hot key. If shuffle read/write is huge, I'd filter and select columns earlier or broadcast. If there's disk spill, partitions are too big, so more shuffle partitions. If there are thousands of tiny tasks, small files or too many partitions. Then I'd read the SQL tab to check pushdown, pruning and the join strategy. I'd change one thing at a time and re-measure."

**"groupByKey vs reduceByKey?"** "Both shuffle by key. reduceByKey combines values inside each partition before the shuffle, so it sends far less data and never needs all values of a key in memory at once. groupByKey ships every record and builds the full list per key, which can run a reducer out of memory on a hot key. In DataFrames, groupBy().agg(sum) does the map-side combine automatically."

**"What triggers a shuffle?"** "Any operation that needs rows with the same key together or a global order: groupBy, a join that isn't broadcast, distinct and dropDuplicates, orderBy, repartition, window functions with partitionBy, intersect/except. In the plan it shows as an Exchange, and it's a stage boundary."

**"Transformations vs actions?"** "Transformations like filter or withColumn are lazy: they build a plan and return a new DataFrame. Actions like count, show, collect or a write trigger execution. Laziness lets Catalyst optimize the whole plan."

**"Narrow vs wide?"** "Narrow: each output partition depends on one input partition, no data movement (filter, select). Wide: needs data from many partitions, so a shuffle (groupBy, join)."

**"repartition vs coalesce?"** "repartition does a full shuffle and can increase or decrease to even partitions; coalesce only decreases, merges without a shuffle, and can be uneven. Watch out: coalesce(1) can collapse the upstream stage to one task."

**"How does Spark choose a join?"** "Broadcast hash join if a side is under the broadcast threshold (10 MB by default) or hinted; otherwise sort-merge for equi-joins; nested loop for non-equi joins. AQE can switch to broadcast at runtime when a side turns out small."

**"What is AQE?"** "Adaptive Query Execution re-plans at shuffle boundaries using real runtime statistics: coalescing small shuffle partitions, switching join strategies, and splitting skewed partitions. It's on by default since 3.2."

**"cache vs persist?"** "cache is persist with the default storage level (memory and disk for DataFrames). It's lazy, so it materializes on the next action. Use it only for DataFrames reused by multiple actions, and unpersist after."

**"Why avoid Python UDFs?"** "Each row is serialized from the JVM to a Python worker and back, and the optimizer can't see inside, so no pushdown. Use built-in functions, or pandas UDFs for vectorized Python via Arrow."

**"How would you make a daily Spark job idempotent?"** "Write to a partition for the run date with dynamic partition overwrite, or MERGE into a Delta/Iceberg table on a business key, so rerunning the job replaces rather than duplicates data."

**"Explain driver vs executor memory errors."** "Driver OOM usually means collect, toPandas or a big broadcast. Executor OOM usually means skew, oversized partitions, or a huge collect_list; fix partitioning, not just memory."

**Learn more:** [Spark SQL performance tuning](https://spark.apache.org/docs/latest/sql-performance-tuning.html) · [RDD programming guide](https://spark.apache.org/docs/latest/rdd-programming-guide.html)
`
      }
    ],
    quiz: [
      {
        kind: 'concept',
        q: 'You run `df2 = df.filter(...).withColumn(...)` and the cell finishes instantly. What happened?',
        choices: [
          'Nothing was computed: both are lazy transformations that only extended the plan; work runs on the next action',
          'Spark cached the result in memory, which is why it was fast',
          'The filter ran on the driver because the data was small',
          'Spark skipped the withColumn because no column was used'
        ],
        answer: 0,
        explain: 'Transformations only build the logical plan. An action such as count(), show() or a write triggers execution. Caching does not happen unless you ask for it, and nothing ran on the driver.'
      },
      {
        kind: 'concept',
        q: 'Which operation does NOT cause a shuffle?',
        choices: ['filter followed by withColumn', 'groupBy("country").agg(sum("amount"))', 'orderBy("ts")', 'distinct()'],
        answer: 0,
        explain: 'filter and withColumn are narrow: each output partition depends on one input partition. groupBy, orderBy and distinct all need rows with the same key (or a global order) together, so they shuffle.'
      },
      {
        kind: 'concept',
        q: 'Why is reduceByKey usually much cheaper than groupByKey for a sum?',
        choices: [
          'It combines values inside each partition before the shuffle, so far fewer records cross the network',
          'It avoids the shuffle completely',
          'It runs on the driver, which is faster',
          'It sorts the keys first, which makes hashing cheaper'
        ],
        answer: 0,
        explain: 'Both shuffle by key. reduceByKey does a map-side combine and ships partial sums; groupByKey ships every record and holds all values per key in memory.'
      },
      {
        kind: 'concept',
        q: 'A stage has 200 tasks and the cluster has 10 executors with 4 cores each. How many tasks can run at the same time?',
        choices: ['40', '10', '200', '4'],
        answer: 0,
        explain: 'Concurrent tasks = total executor cores = 10 x 4. The 200 tasks run in waves. The number of tasks in a stage equals its number of partitions.'
      },
      {
        kind: 'pattern',
        q: 'You join a 3 TB fact table to a 5 MB dimension table on country_code. What is the best strategy?',
        choices: [
          'Broadcast hash join: ship the small table to every executor so the big table is not shuffled',
          'Sort-merge join, because it always scales',
          'Repartition both tables to 10,000 partitions first',
          'Collect the big table to the driver and join in Python'
        ],
        answer: 0,
        explain: 'Broadcasting a small table avoids shuffling the 3 TB side entirely. Sort-merge would shuffle and sort both sides. Repartitioning adds a shuffle; collecting 3 TB crashes the driver.'
      },
      {
        kind: 'bug',
        q: 'In the Spark UI, one stage shows a median task time of 15 s but a max of 45 min, with the max task reading 40 GB of shuffle data. What is the most likely problem?',
        choices: [
          'Data skew: one key (possibly NULL) holds most of the rows',
          'Too many executors',
          'The driver is out of memory',
          'Predicate pushdown is disabled'
        ],
        answer: 0,
        explain: 'A huge gap between max and median task metrics on shuffle read is the signature of skew. Fixes: AQE skew join, filter NULL keys, broadcast, or salting.'
      },
      {
        kind: 'bug',
        q: 'A job ends with `df.filter(...).coalesce(1).write.csv(path)` and the whole filter stage now runs as a single task. Why?',
        choices: [
          'coalesce is a narrow transformation, so it was pipelined into the upstream stage, reducing that stage to one task',
          'CSV can only be written by one task',
          'filter forces a single partition',
          'coalesce triggered a broadcast'
        ],
        answer: 0,
        explain: 'coalesce merges partitions without a shuffle, so it becomes part of the previous stage. repartition(1) adds a shuffle but lets the heavy upstream work keep its parallelism.'
      },
      {
        kind: 'concept',
        q: 'What does Adaptive Query Execution use to re-optimize a query?',
        choices: [
          'Real statistics collected at shuffle boundaries while the query runs',
          'Statistics from the previous day\'s run of the same job',
          'A machine-learning model trained on the cluster logs',
          'Hints that the user must add to every join'
        ],
        answer: 0,
        explain: 'AQE re-plans at stage (shuffle) boundaries using actual sizes: coalescing partitions, switching join strategies and splitting skewed partitions. No history or ML model is involved and no hints are required.'
      },
      {
        kind: 'concept',
        q: 'Which statement about the Dataset API is correct?',
        choices: [
          'Datasets give compile-time typing in Scala and Java; PySpark has only DataFrames',
          'Datasets are the fastest API in PySpark',
          'Datasets are not optimized by Catalyst',
          'A DataFrame in Scala is a completely separate engine from Dataset'
        ],
        answer: 0,
        explain: 'In Scala a DataFrame is Dataset[Row]; both go through Catalyst. Python and R have no typed Dataset API.'
      },
      {
        kind: 'pattern',
        q: 'You need to normalize phone numbers in a 2-billion-row table. Which approach is usually fastest?',
        choices: [
          'Built-in functions such as regexp_replace',
          'A plain Python @udf',
          'Collect to pandas and use apply',
          'Convert to an RDD and map a lambda'
        ],
        answer: 0,
        explain: 'Built-ins run in the JVM and are optimized. Python UDFs and RDD lambdas serialize every row to Python; collecting 2 billion rows to the driver will fail. A pandas UDF is the fallback if no built-in fits.'
      },
      {
        kind: 'bug',
        q: 'A streaming aggregation by 5-minute event-time windows runs fine for days, then executors run out of memory. What is the most likely missing piece?',
        choices: [
          'A watermark, so old window state is never dropped',
          'A larger trigger interval',
          'Complete output mode',
          'A second checkpoint location'
        ],
        answer: 0,
        explain: 'Without withWatermark, Spark must keep state for every window forever in case late data arrives. Complete mode makes it worse; a longer trigger does not bound state; sharing checkpoints is wrong.'
      },
      {
        kind: 'concept',
        q: 'What is the role of the checkpoint location in Structured Streaming?',
        choices: [
          'It durably records processed source offsets and operator state so a restarted query resumes where it stopped',
          'It caches the output table in memory',
          'It stores the Spark UI history',
          'It is where late events are written'
        ],
        answer: 0,
        explain: 'The checkpoint (offset log, commit log and state) is what makes restart and exactly-once processing possible with a replayable source and an idempotent sink.'
      },
      {
        kind: 'complexity',
        q: 'A sort-merge join of tables A and B (neither small) costs roughly what?',
        choices: [
          'A shuffle of both sides plus a sort of each partition, then a linear merge',
          'One broadcast of the smaller side, no shuffle',
          'A nested loop over every pair of rows',
          'A single pass with no data movement'
        ],
        answer: 0,
        explain: 'SMJ hash-partitions both sides by key (two shuffles), sorts each partition (n log n per partition), then merges. Broadcast is a different strategy; nested loop is for non-equi joins.'
      },
      {
        kind: 'concept',
        q: 'What changed by default in Spark 4.0 that can break code relying on silent NULLs from bad casts?',
        choices: [
          'ANSI SQL mode is on, so invalid casts and overflows raise errors',
          'Python UDFs were removed',
          'Parquet is no longer the default format',
          'Adaptive Query Execution was disabled'
        ],
        answer: 0,
        explain: 'Spark 4.0 enables ANSI mode by default. Use try_cast or other try_ functions when lenient behaviour is wanted. The other options are false.'
      },
      {
        kind: 'bug',
        q: 'A notebook running on Spark Connect fails on `df.rdd.map(...)`. Why?',
        choices: [
          'Spark Connect clients do not support RDDs or SparkContext; rewrite with DataFrame operations',
          'map was renamed in Spark 4',
          'RDDs require ANSI mode to be off',
          'The cluster has too few executors'
        ],
        answer: 0,
        explain: 'Spark Connect sends logical plans from a thin client to a remote server; the RDD and SparkContext APIs are not available. Use DataFrame functions instead.'
      },
      {
        kind: 'pattern',
        q: 'A daily job writes `partitionBy("dt")` Parquet with mode overwrite, and rerunning it for one day wiped all other days. What is the fix?',
        choices: [
          'Use dynamic partition overwrite (or a table format MERGE/replaceWhere) so only the written partitions are replaced',
          'Switch to append mode',
          'Add coalesce(1) before the write',
          'Partition by a higher-cardinality column'
        ],
        answer: 0,
        explain: 'Static overwrite replaces the whole path. Dynamic partition overwrite replaces only partitions present in the DataFrame, making reruns idempotent. Append would duplicate data on rerun.'
      }
    ],
    cards: [
      { id: 'lazy', front: 'What is lazy evaluation in Spark?', back: 'Transformations only build a plan; nothing runs until an action (count, show, collect, write) asks for a result.' },
      { id: 'actions', front: 'Name five actions.', back: 'count(), show(), collect(), take(n), and any write (df.write...save / saveAsTable).' },
      { id: 'narrow-wide', front: 'Narrow vs wide transformation?', back: 'Narrow: each output partition uses one input partition (filter, select). Wide: needs many input partitions, so a shuffle (groupBy, join, distinct, orderBy).' },
      { id: 'job-stage-task', front: 'Job, stage, task?', back: 'Job = one action. Stage = work between shuffles. Task = one stage on one partition.' },
      { id: 'driver-executor', front: 'Driver vs executor?', back: 'Driver plans and schedules (one per app); executors run tasks and hold cached data. collect() pulls data into the driver.' },
      { id: 'shuffle-cost', front: 'Why are shuffles expensive?', back: 'Rows are serialized, written to local disk, sent over the network and read back; plus spills and a stage barrier.' },
      { id: 'reduce-vs-group', front: 'reduceByKey vs groupByKey?', back: 'reduceByKey combines per partition before shuffling (less data); groupByKey ships every record and holds all values per key.' },
      { id: 'repart-coalesce', front: 'repartition vs coalesce?', back: 'repartition: full shuffle, up or down, balanced. coalesce: no shuffle, only down, may be uneven and can shrink the upstream stage.' },
      { id: 'shuffle-partitions', front: 'Default spark.sql.shuffle.partitions?', back: '200. AQE (default on since 3.2) coalesces small post-shuffle partitions toward 64 MB by default.' },
      { id: 'bhj', front: 'When does Spark broadcast a join side?', back: 'When it is estimated under spark.sql.autoBroadcastJoinThreshold (10 MB default), when hinted, or when AQE sees it is small at runtime.' },
      { id: 'smj', front: 'How does a sort-merge join work?', back: 'Shuffle both sides by key, sort each partition, merge the sorted streams. Default for big equi-joins.' },
      { id: 'skew', front: 'Signs and fixes for skew?', back: 'Max task far above median in the Spark UI. Fix: AQE skew join, filter NULL keys, broadcast, salting.' },
      { id: 'salting', front: 'What is salting?', back: 'Add a random 0..N-1 salt to the hot key on the big side and replicate the small side N times; join on (key, salt).' },
      { id: 'aqe', front: 'Three things AQE does?', back: 'Coalesces shuffle partitions, switches join strategy (e.g. to broadcast), and splits skewed partitions, all from runtime stats.' },
      { id: 'catalyst', front: 'Catalyst phases?', back: 'Analysis (resolve names), logical optimization (pushdown, pruning, constant folding), physical planning (pick algorithms), code generation.' },
      { id: 'tungsten', front: 'What is Tungsten?', back: 'Spark execution efficiency: compact binary row format, off-heap memory, whole-stage code generation.' },
      { id: 'cache-default', front: 'What storage level does DataFrame.cache() use?', back: 'MEMORY_AND_DISK_DESER in current PySpark (memory, spilling to disk). It is lazy: materialized at the next action.' },
      { id: 'udf-tiers', front: 'Built-in vs pandas UDF vs Python UDF?', back: 'Built-ins run in the JVM (fastest). pandas UDFs process Arrow batches vectorized. Python UDFs run row by row and block optimization.' },
      { id: 'partitionby', front: 'partitionBy on write: what and when?', back: 'One folder per value (dt=...); enables partition pruning. Use low-cardinality columns you filter on, e.g. date.' },
      { id: 'pushdown', front: 'Predicate pushdown vs partition pruning?', back: 'Pushdown: filters applied inside the file reader using column stats. Pruning: skipping whole partition folders by their value.' },
      { id: 'watermark', front: 'What does a watermark do in Structured Streaming?', back: 'Says how late events may arrive; lets Spark finalize windows and drop old state.' },
      { id: 'output-modes', front: 'Structured Streaming output modes?', back: 'append (final new rows), update (changed rows), complete (whole result each batch).' },
      { id: 'available-now', front: 'What does trigger(availableNow=True) do?', back: 'Processes all data available at start in batches, then stops. Good for scheduled incremental jobs; replaces trigger once.' },
      { id: 'spark-connect', front: 'What is Spark Connect?', back: 'A thin client sends unresolved logical plans over gRPC to a Spark server; results return as Arrow. No RDDs or SparkContext.' },
      { id: 'spark4', front: 'Biggest Spark 4.0 behaviour change?', back: 'ANSI SQL mode on by default: bad casts and overflows raise errors instead of returning NULL.' }
    ],
    related: {
      label: 'Databricks DE Associate',
      href: '#/certs/databricks-de-associate',
      note: 'Spark, Delta Lake and Lakeflow topics in certification form. For streaming foundations see the Streaming and Kafka track.'
    }
  });
})();
