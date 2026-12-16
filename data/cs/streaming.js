/* Offer Ready: Data engineering track. Streaming and Kafka. Concepts are general; Kafka defaults quoted from the Kafka 4.4 docs (Dec 2026); managed-service facts labelled "as of late 2026". Python simulations were run with Python 3.11. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.cs = OR.cs || [];
  OR.cs.push({
    id: 'streaming',
    order: 23,
    title: 'Streaming and Kafka',
    blurb: 'Events and logs, queues vs logs, Kafka brokers, topics, partitions, replication and KRaft, producers and consumer groups, delivery semantics and transactions, ordering, retention and compaction, schema registry and evolution, event time, windows, watermarks, state and joins, Flink vs Spark vs Kafka Streams, Lambda vs Kappa, CDC with Debezium, backpressure, managed services and how to design a real-time pipeline in an interview.',
    minutes: 150,
    tag: 'Data engineering',
    sections: [
      {
        id: 'events-queues-logs',
        title: 'Events, logs, and message queue vs log',
        caption: 'A retained event log lets multiple consumer groups progress independently and replay within the retention window.',
        diagram: {
          title: 'One event log, multiple readers',
          nodes: [
            { id: 'producer', label: 'Producer', kind: 'client', detail: { why: 'An application publishes an immutable event describing something that happened.' } },
            { id: 'log', label: 'Partitioned event log', kind: 'queue', detail: { why: 'The broker appends ordered records and retains them according to policy; a reader does not delete a record just by consuming it.' } },
            { id: 'billing', label: 'Billing group', kind: 'service', detail: { why: 'This consumer group tracks its own offsets and processes events for billing.' } },
            { id: 'analytics', label: 'Analytics group', kind: 'service', detail: { why: 'A separate consumer group can read the same retained records at its own pace.' } },
            { id: 'search', label: 'Search indexer', kind: 'service', detail: { why: 'Another subscriber can build a different view, and may replay retained events to rebuild it.' } }
          ],
          edges: [
            { from: 'producer', to: 'log', label: 'append' },
            { from: 'log', to: 'billing' },
            { from: 'log', to: 'analytics' },
            { from: 'log', to: 'search' }
          ]
        },
        body: `
An **event** is a record that something happened, at a point in time: "order 42 was paid at 10:03:17". Events are facts about the past, so they are naturally **immutable**: you do not edit "paid", you append a new event "refunded". [Stream processing](https://en.wikipedia.org/wiki/Stream_processing) means handling events continuously as they arrive instead of collecting them into a daily batch.

A **log** here means an **append-only, ordered sequence of records**, each with a position number (an *offset*). Writers only add to the end; readers read from any position forward and remember where they are. A database's write-ahead log is one (see [Databases in depth](#/cs/databases-deep)); a Kafka topic is another. The log is a powerful abstraction because many readers can consume the same data independently, at their own speed, and can **replay** history by rewinding.

A **[message queue](https://en.wikipedia.org/wiki/Message_queue)** (e.g. [Amazon SQS](https://aws.amazon.com/sqs/), [RabbitMQ](https://www.rabbitmq.com/docs)) is a different model: a message is a *task* to be done once. A consumer receives it, works on it, **acknowledges** it, and the broker deletes it. Unacknowledged messages are redelivered; repeatedly failing ones go to a *dead-letter queue*.

| | Message queue (SQS, RabbitMQ) | Log (Kafka, Kinesis, Event Hubs) |
|---|---|---|
| After consumption | message deleted (per ack) | record stays until retention expires |
| Many independent readers | needs fan-out (one queue per reader) | built in: each group keeps its own offset |
| Replay history | no | yes, rewind the offset |
| Tracking | broker tracks each message | consumer tracks one offset per partition |
| Ordering | weak or per group (FIFO queues) | strict within a partition |
| Parallelism | add consumers freely | bounded by partition count |
| Per-message retry / DLQ | built in | you build it (retry topics) |
| Best for | job/task distribution | event streams, data pipelines, CDC, analytics |

**Rule of thumb:** use a queue when each message is work for exactly one worker and you never need it again (send this email, resize this image). Use a log when several systems need the same events, when order per key matters, or when you might need to reprocess (new consumer next month, bug fix, backfill).

The lines are blurring as of late 2026: Kafka 4.x added **share groups** ("Queues for Kafka", [KIP-932](https://cwiki.apache.org/confluence/display/KAFKA/KIP-932%3A+Queues+for+Kafka)), early access in 4.0 and declared production-ready in 4.2, which let several consumers cooperatively take records from the same partition with per-record acknowledgement; and Kinesis Data Streams now offers queue consumers. The underlying storage is still a log.

**Interview trap:** "Kafka is a message queue." Say it is a distributed, partitioned, replicated **commit log**; it can be used like a queue, but consumers pull and track offsets, and data is retained after reading. See also [Queues and pub/sub](#/system-design/fundamentals/queues-pubsub).

**Learn more:** [Kafka introduction](https://kafka.apache.org/44/getting-started/introduction/) · [Message queue (Wikipedia)](https://en.wikipedia.org/wiki/Message_queue)
`
      },
      {
        id: 'kafka-core',
        title: 'Kafka core: brokers, topics, partitions, offsets',
        body: `
**[Apache Kafka](https://kafka.apache.org/44/getting-started/introduction/)** is an open-source distributed event-streaming platform. The vocabulary:

- **Broker**: one Kafka server. A **cluster** is several brokers. Brokers store data on disk and serve reads and writes.
- **Topic**: a named stream of records, like a table name for events: \`orders\`, \`clicks\`.
- **Partition**: a topic is split into partitions, each an independent ordered log stored on a broker. Partitions are Kafka's unit of **parallelism** (more partitions, more consumers can read in parallel) and of **ordering** (order is guaranteed only within a partition).
- **Record**: key (optional), value (bytes), timestamp, headers. Kafka does not interpret the bytes; serialization is the client's job.
- **Offset**: the position of a record within its partition: 0, 1, 2, ... It never changes and is never reused. (Offsets are *per partition*, so "offset 5" means nothing without the partition.)
- **Segment**: on disk each partition is a series of segment files (1 GiB by default); retention deletes whole old segments.

\`\`\`
topic "orders", 3 partitions
  P0: [0][1][2][3][4][5]  <- producers append here
  P1: [0][1][2][3]
  P2: [0][1][2][3][4]
          ^ consumer group "billing" is at offset 2 on P2
                  ^ group "analytics" is at offset 4 on P2 (independent)
\`\`\`

**Why it is fast:** writes are sequential appends; reads are mostly sequential; the OS page cache serves recent data from memory; records are batched and compressed by producers; and brokers can send file data to the network without copying it through the application (zero-copy). Consumers **pull** records in batches at their own pace, so a slow consumer does not slow the brokers.

**Choosing the partition count:** more partitions give more parallelism but cost more open files, more metadata and longer recovery. Sizing method (a rule of thumb): target throughput divided by the throughput one consumer can handle, with headroom for growth, since **adding partitions later changes which partition each key maps to** and breaks per-key ordering for existing keys. Partitions can be increased but never decreased.

**Commands you may be asked about** (ship with Kafka):

\`\`\`sh
bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --topic orders \\
  --partitions 6 --replication-factor 3
bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic orders
bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic orders --from-beginning
bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group billing   # shows LAG
\`\`\`

**Consumer lag** = latest offset in a partition minus the group's committed offset. It is the single most important health metric of a streaming system: growing lag means consumers cannot keep up.

**Kafka Connect** ([docs](https://kafka.apache.org/44/kafka-connect/)) is Kafka's framework for moving data in and out with configuration instead of code: *source connectors* (database to Kafka) and *sink connectors* (Kafka to S3, a warehouse, Elasticsearch).

**Interview trap:** "Kafka guarantees global ordering of a topic." Only per partition. If you need all events of an order in sequence, use the order id as the key.

**Learn more:** [Kafka introduction](https://kafka.apache.org/44/getting-started/introduction/) · [Kafka design](https://kafka.apache.org/44/design/design/)
`
      },
      {
        id: 'replication-kraft',
        title: 'Replication, leaders, ISR and KRaft (no more ZooKeeper)',
        body: `
Each partition is copied to several brokers; the **replication factor** (RF) is the number of copies, commonly 3 in production. One copy is the **leader**: producers write to it and consumers normally read from it. The others are **followers** that continuously fetch from the leader to stay in sync.

**ISR (in-sync replicas)** is the set of replicas (leader included) that are fully caught up with the leader. A follower that falls too far behind or stops fetching is removed from the ISR, and re-added when it catches up. If the leader's broker dies, a new leader is elected **from the ISR**, so no acknowledged write is lost.

Durability is a combination of three settings:

- Producer \`acks=all\` (the default since Kafka 3.0): the leader acknowledges only after every replica in the current ISR has the record.
- Topic \`min.insync.replicas\` (default 1): if the ISR is smaller than this, \`acks=all\` writes are **rejected** instead of silently accepted with too few copies.
- \`unclean.leader.election.enable\` (default false): never elect an out-of-sync replica as leader, because it would lose data.

The standard production combination, described in the Kafka docs themselves, is **RF=3, min.insync.replicas=2, acks=all**: every acknowledged write is on at least two brokers, and the topic keeps accepting writes with one broker down.

\`\`\`
RF=3, min.insync.replicas=2, acks=all
ISR={1,2,3} -> write acked after 3 copies
broker 3 down, ISR={1,2} -> still writable (2 >= 2)
broker 2 also down, ISR={1} -> producers get NotEnoughReplicas; reads still work
\`\`\`

**High watermark:** consumers only see records up to the *high watermark*, the highest offset copied to all ISR members. This prevents a consumer from reading a record that could vanish if the leader died. (Do not confuse it with the event-time *watermark* of stream processing, a completely different idea with the same name.)

**KRaft replaces ZooKeeper.** Kafka used to store cluster metadata (which brokers exist, topic configs, which replica leads each partition) in a separate system, Apache ZooKeeper. **[KRaft](https://kafka.apache.org/44/operations/kraft/)** ("Kafka Raft", proposed in [KIP-500](https://cwiki.apache.org/confluence/display/KAFKA/KIP-500%3A+Replace+ZooKeeper+with+a+Self-Managed+Metadata+Quorum)) moves metadata into Kafka itself: a small quorum of **controller** nodes keeps it in an internal replicated log using the Raft consensus algorithm. Benefits: one system to run and secure instead of two, faster controller failover, and support for far more partitions.

Timeline (verified on kafka.apache.org): **Kafka 4.0 (March 2025) is the first release that runs entirely without ZooKeeper**. Kafka 3.9 is the bridge release: ZooKeeper clusters must migrate to KRaft on 3.9 before upgrading to 4.x. As of late 2026 the 4.x line is current (4.4 was the newest release listed on the downloads page in December 2026). Kafka 4.x brokers require Java 17; clients require Java 11.

**Interview trap:** "acks=all means all replicas." It means all replicas *currently in the ISR*, which could be just the leader. That is exactly why \`min.insync.replicas\` exists.

**Learn more:** [KRaft operations](https://kafka.apache.org/44/operations/kraft/) · [Topic configs (min.insync.replicas)](https://kafka.apache.org/44/configuration/topic-configs/) · [Kafka 4.0 announcement](https://kafka.apache.org/blog/2025/03/18/apache-kafka-4.0.0-release-announcement/)
`
      },
      {
        id: 'producers',
        title: 'Producers: keys, partitioners, acks, idempotence, batching',
        body: `
A **producer** is a client that writes records to topics. Most behaviour is configuration ([producer configs](https://kafka.apache.org/44/configuration/producer-configs/)); the defaults below are from the Kafka 4.4 docs.

**Keys and partitioners.** The key decides the partition:

- **Keyed record**: the default partitioner hashes the key (murmur2 in the Java client) modulo the partition count. **Same key, same partition, so per-key order is kept.** Choose the key as the entity whose events must stay in order: \`customer_id\`, \`order_id\`, \`device_id\`.
- **Null key**: records are spread across partitions. The current default is "sticky": fill a batch for one partition, then move to another, which gives bigger batches than strict round-robin.

Simulated in Python (with CRC32 as a stand-in hash; the idea is identical):

\`\`\`py
import zlib
P = 6
def partition(key: str) -> int:
    return zlib.crc32(key.encode()) % P

orders = [("alice", "created"), ("bob", "created"), ("alice", "paid"),
          ("alice", "shipped"), ("bob", "paid")]
logs = {p: [] for p in range(P)}
for key, ev in orders:
    logs[partition(key)].append((key, ev))
for p, recs in logs.items():
    if recs:
        print(f"partition {p}: {recs}")
# partition 2: [('bob', 'created'), ('bob', 'paid')]
# partition 5: [('alice', 'created'), ('alice', 'paid'), ('alice', 'shipped')]
\`\`\`

**Hot partitions:** if one key is huge (one giant customer), its partition and its consumer become the bottleneck. Fixes: a finer key (\`customer_id + region\`), or a salted key when strict per-key order is not needed.

**acks** controls when a write counts as done:

| acks | Waits for | Risk |
|---|---|---|
| \`0\` | nothing | silent loss; fastest |
| \`1\` | leader wrote it | loss if leader dies before followers copy |
| \`all\` (\`-1\`), **default** | all in-sync replicas | slowest, safest |

**Idempotent producer** (\`enable.idempotence=true\`, the default unless a conflicting setting is present). A network timeout makes a producer retry, and without protection the retry can write a **duplicate** (the first attempt actually succeeded). With idempotence, the broker gives the producer an id, the producer numbers each batch per partition, and the broker discards a batch whose sequence number it has already stored. Result: retries cannot duplicate or reorder records within a partition, for the lifetime of that producer session.

**Batching and compression.** The producer groups records per partition into batches: \`batch.size\` (16 KB default) caps a batch, \`linger.ms\` (5 ms default in 4.x) is how long to wait to fill one. Larger batches plus \`compression.type\` (\`none\` by default; \`lz4\` or \`zstd\` are common choices) mean far higher throughput for a few milliseconds of latency. This is the latency/throughput dial.

\`\`\`py
# needs the confluent-kafka package and a running broker
from confluent_kafka import Producer
p = Producer({"bootstrap.servers": "localhost:9092", "acks": "all",
              "enable.idempotence": True, "linger.ms": 20, "compression.type": "zstd"})
p.produce("orders", key="alice", value=b'{"event":"paid","amount":30}')
p.flush()     # send() is asynchronous; flush/poll delivers callbacks and errors
\`\`\`

**Interview trap:** fire-and-forget sends with no delivery callback or \`flush()\`; the app exits and buffered records are lost, or send errors are never seen.

**Learn more:** [Producer configs](https://kafka.apache.org/44/configuration/producer-configs/) · [Kafka producer (Confluent docs)](https://docs.confluent.io/platform/current/clients/producer.html)
`
      },
      {
        id: 'consumers',
        title: 'Consumers, consumer groups, rebalancing and offset commits',
        body: `
A **consumer** reads records by calling \`poll()\` in a loop; it pulls batches and processes them. Consumers that share a \`group.id\` form a **consumer group**, which divides the work: **each partition is assigned to exactly one consumer in the group**, while one consumer may own several partitions. Different groups are fully independent; each gets every record.

Consequences, shown with a simple range-style assignment (plain Python):

\`\`\`py
def assign(parts, consumers):
    out, per, extra = {}, len(parts) // len(consumers), len(parts) % len(consumers)
    i = 0
    for n, c in enumerate(consumers):
        take = per + (1 if n < extra else 0)
        out[c] = parts[i:i + take]; i += take
    return out
P = 6
print(assign(list(range(P)), ["c1", "c2"]))            # {'c1': [0, 1, 2], 'c2': [3, 4, 5]}
print(assign(list(range(P)), ["c1", "c2", "c3", "c4"]))  # {'c1': [0, 1], 'c2': [2, 3], 'c3': [4], 'c4': [5]}
print(assign(list(range(P)), [f"c{i}" for i in range(1, 9)]))  # c7 and c8 get []
\`\`\`

**More consumers than partitions leaves the extra consumers idle.** The partition count is the ceiling on a group's parallelism.

**Rebalancing** is reassigning partitions when group membership changes: a consumer joins, leaves, crashes (stops sending heartbeats within \`session.timeout.ms\`), or takes too long between polls (\`max.poll.interval.ms\`, default 5 minutes, after which it is considered stuck and kicked out). Older *eager* rebalancing stopped every consumer while partitions moved; *cooperative* (incremental) rebalancing only moves the partitions that need to move. Kafka 4.0 made the next-generation group protocol ([KIP-848](https://cwiki.apache.org/confluence/display/KAFKA/KIP-848%3A+The+Next+Generation+of+the+Consumer+Rebalance+Protocol)) generally available: the broker coordinates assignment and rebalances are incremental. It is on by default on the broker; clients opt in with \`group.protocol=consumer\` (the client default is still \`classic\` in the 4.4 docs).

**Offset commits.** The group records its progress by **committing** offsets to an internal topic (\`__consumer_offsets\`). The committed offset is "the next record to read". After a restart or rebalance, the new owner of a partition continues from the committed offset. Defaults ([consumer configs](https://kafka.apache.org/44/configuration/consumer-configs/)): \`enable.auto.commit=true\` every 5 seconds; \`auto.offset.reset=latest\` (a brand-new group starts at the end; set \`earliest\` to read history).

**When you commit decides your delivery semantics:**

- Commit **before** processing: a crash after commit skips records (**at-most-once**).
- Commit **after** processing: a crash before commit reprocesses records (**at-least-once**). This is the usual choice, paired with idempotent processing.

\`\`\`py
# needs confluent-kafka and a broker; manual commits after processing = at-least-once
from confluent_kafka import Consumer
c = Consumer({"bootstrap.servers": "localhost:9092", "group.id": "billing",
              "enable.auto.commit": False, "auto.offset.reset": "earliest"})
c.subscribe(["orders"])
while True:
    msg = c.poll(1.0)
    if msg is None or msg.error():
        continue
    handle(msg.value())                 # your idempotent processing
    c.commit(message=msg, asynchronous=False)
\`\`\`

**Common mistakes:** slow processing inside the poll loop exceeding \`max.poll.interval.ms\`, causing endless rebalances; auto-commit with asynchronous processing (offsets committed for work not done yet: silent loss); and scaling consumers beyond the partition count expecting more throughput.

**Learn more:** [Consumer configs](https://kafka.apache.org/44/configuration/consumer-configs/) · [Kafka consumer (Confluent docs)](https://docs.confluent.io/platform/current/clients/consumer.html)
`
      },
      {
        id: 'delivery-semantics',
        title: 'Delivery semantics: at-most, at-least, exactly-once',
        body: `
Failures happen between "processed" and "recorded that I processed". **Delivery semantics** describe what you get after a failure:

- **At-most-once**: each record is processed zero or one times. Possible loss, no duplicates. (Commit first, then process.)
- **At-least-once**: one or more times. No loss, possible duplicates. (Process, then commit.) The practical default.
- **Exactly-once**: the *effect* happens once, even with retries and crashes. Strictly, records may still be *processed* more than once internally; the system makes the visible result as if once. Many people say **effectively-once** for this reason.

**The most useful pattern: at-least-once delivery + an idempotent sink.** An operation is **idempotent** if doing it twice has the same effect as once. Upserting by a unique event id is idempotent; appending a row is not. Simulation (plain Python) of a consumer that crashes after writing but before committing:

\`\`\`py
log = [{"offset": i, "id": f"evt-{i}", "amount": a} for i, a in enumerate([10, 20, 30, 40])]

def run(sink, committed, crash_after=None):
    """Process from the committed offset; commit AFTER writing (at-least-once)."""
    for rec in log[committed:]:
        sink(rec)
        if crash_after is not None and rec["offset"] == crash_after:
            return committed                  # crashed before committing
    return len(log)

naive = []                                     # plain append: duplicates on replay
c = run(naive.append, 0, crash_after=2)
run(naive.append, c)
print("naive sink total:", sum(r["amount"] for r in naive), "rows:", len(naive))   # 160, 7 rows

store = {}                                     # upsert keyed by event id
c = run(lambda r: store.__setitem__(r["id"], r), 0, crash_after=2)
run(lambda r: store.__setitem__(r["id"], r), c)
print("idempotent sink total:", sum(r["amount"] for r in store.values()), "rows:", len(store))  # 100, 4 rows
\`\`\`

Same delivery, correct result. In SQL this is \`MERGE\` / \`INSERT ... ON CONFLICT DO UPDATE\` on the event id or business key.

**Kafka's exactly-once (inside Kafka)** combines two features ([delivery semantics](https://docs.confluent.io/kafka/design/delivery-semantics.html)):

1. The **idempotent producer** (no duplicates from retries).
2. **Transactions**: a producer with a \`transactional.id\` can write to several partitions *and* commit the consumer's input offsets (\`sendOffsetsToTransaction\`) **atomically**. Either the outputs and the offset move all become visible, or none do. Consumers set \`isolation.level=read_committed\` to skip records of aborted transactions (the default is \`read_uncommitted\`).

This gives exactly-once for **read from Kafka, process, write to Kafka** loops. Kafka Streams turns it on with \`processing.guarantee=exactly_once_v2\`; Flink and Spark have their own mechanisms built on checkpoints plus transactional or idempotent sinks.

**Exactly-once end to end** to an external system (a database, an email service) needs that system's cooperation: an idempotent write keyed by event id, or a transactional sink that commits output together with the source position (e.g. a Delta table where Spark records the batch id). For side effects like emails or payments, use an idempotency key on the downstream API.

**Interview trap:** claiming "Kafka gives exactly-once, so my pipeline is exactly-once." Kafka's guarantee stops at Kafka's boundary. Ask: what happens if the job crashes after writing to the sink but before committing the offset?

**Learn more:** [Delivery semantics (Confluent docs)](https://docs.confluent.io/kafka/design/delivery-semantics.html) · [Kafka design](https://kafka.apache.org/44/design/design/)
`
      },
      {
        id: 'ordering',
        title: 'Ordering guarantees and how they break',
        body: `
Ordering questions are a favourite because the honest answer is "it depends on the key".

**What Kafka guarantees:** records in **one partition** are stored and delivered in the order they were appended. Nothing is promised **across partitions**: a consumer reading partitions 0 and 1 may see P1's record before an earlier P0 record.

**So ordering is a design decision about keys.** If "created, paid, shipped" for one order must be processed in sequence, give all three the same key (the order id). They land in one partition, are read by one consumer in the group, in order. Events for *different* orders can be processed in parallel, which is what you want.

**How ordering breaks in practice:**

1. **Retries without idempotence.** Batch A fails transiently, batch B (sent while A was in flight) succeeds, then A's retry lands after B: reordered. With the idempotent producer (the default) the broker uses sequence numbers to keep order with up to 5 in-flight requests per connection. If you disable idempotence and need order, set \`max.in.flight.requests.per.connection=1\` (slower).
2. **Changing the partition count.** \`hash(key) % 6\` and \`hash(key) % 8\` differ, so after adding partitions new events for a key may go to a different partition than old ones, and a consumer may process them out of order during the transition. Plan partition counts up front.
3. **Parallel processing inside a consumer.** Handing records from one partition to a thread pool destroys order. Parallelize by key (one worker per key hash) if you must.
4. **Retry topics.** Moving a failed record to a retry topic and continuing means later records for that key overtake it. If order per key matters, pause that key (or the partition) instead, or park all later records for the same key too.
5. **Multiple producers for one key.** Two services writing events for the same order have no shared clock; Kafka orders by arrival at the leader, not by when events happened.
6. **Merging streams.** Joining or unioning topics interleaves them unpredictably. This is where **event time** and watermarks (later sections) come in: order by when it happened, not by when it arrived.

**Defensive consumer techniques:** carry a version or sequence number per entity in the event and ignore stale updates ("apply only if version > stored version"); make state transitions explicit ("shipped" before "paid" is rejected or held); and design sinks as upserts of the latest state so late-arriving older updates do not overwrite newer ones.

\`\`\`sql
-- PostgreSQL / SQLite: only apply an update if it is newer than what we have
INSERT INTO order_state (order_id, status, version) VALUES (42, 'shipped', 3)
ON CONFLICT (order_id) DO UPDATE SET status = excluded.status, version = excluded.version
WHERE excluded.version > order_state.version;
\`\`\`

**Other systems:** Kinesis orders records per shard (by partition key), Event Hubs per partition, SQS standard queues are best-effort ordered and SQS FIFO queues order per message group. The pattern is universal: **order is per key-group, never global at scale.**

**Interview trap:** answering "use one partition" to get global order. It works, but caps throughput at one consumer and one broker leader. Ask whether global order is really required (it rarely is) and use per-entity keys.

**Learn more:** [Kafka design: producer and ordering](https://kafka.apache.org/44/design/design/) · [Producer configs](https://kafka.apache.org/44/configuration/producer-configs/)
`
      },
      {
        id: 'retention-compaction',
        title: 'Retention and log compaction',
        body: `
Kafka keeps records after they are read. How long is controlled per topic by a **cleanup policy** ([topic configs](https://kafka.apache.org/44/configuration/topic-configs/)):

**\`cleanup.policy=delete\` (default): time or size retention.** Whole old segments are deleted once they are older than \`retention.ms\` (default 7 days) or the partition exceeds \`retention.bytes\` (default -1: no size limit). Because deletion works on whole segments, data can live a little longer than the setting. Retention is an **SLA for consumers**: a consumer that is down longer than retention loses data (its committed offset points to deleted records, and \`auto.offset.reset\` decides where it restarts).

**\`cleanup.policy=compact\`: keep the latest value per key.** A background cleaner rewrites old segments, keeping only the newest record for each key. The topic becomes a durable "current state" table: replaying it from the start rebuilds the latest value of every key.

- A record with a **null value is a tombstone**, meaning "delete this key". The cleaner keeps tombstones for \`delete.retention.ms\` (default 1 day) so slow consumers still see the delete, then removes them.
- The *active* (newest) segment is never compacted, and compaction is not instant; consumers can see several versions of a key.
- Offsets are preserved; compacted topics simply have gaps.
- Policies can be combined: \`delete,compact\`.

Simulation of compaction (plain Python):

\`\`\`py
log = [("u1", "NY"), ("u2", "LA"), ("u1", "SF"), ("u3", "TX"), ("u2", None), ("u1", "SEA")]

def compact(records):
    last = {}
    for offset, (k, v) in enumerate(records):
        last[k] = (offset, v)                  # later offsets win
    return [(o, k, v) for k, (o, v) in sorted(last.items(), key=lambda kv: kv[1][0])]

for o, k, v in compact(log):
    print(o, k, v)
# 3 u3 TX
# 4 u2 None     <- tombstone, removed later
# 5 u1 SEA
\`\`\`

**Where compaction is used:** Kafka's own \`__consumer_offsets\` topic, CDC topics keyed by primary key (a replayable copy of a table), Kafka Streams changelog topics that back state stores, and configuration or reference-data topics used to build lookup tables.

**Tiered storage.** Kafka can move older segments to object storage (S3, Azure Blob, GCS) while recent data stays on broker disks (topic setting \`remote.storage.enable\`). This makes long retention (months or "forever") affordable and decouples storage from broker count. Managed services offer similar long-retention features.

**Sizing back-of-envelope:** 5 MB/s average x 86,400 s/day x 7 days x RF 3 = about 9 TB of broker storage. Always multiply by the replication factor.

**Interview trap:** using compaction as if it gave instant "latest value" reads. A Kafka topic is not a key-value store you can query by key; you consume it and build a table (in a database, a cache, or a Kafka Streams/Flink state store).

**Learn more:** [Topic configs](https://kafka.apache.org/44/configuration/topic-configs/) · [Kafka design: log compaction](https://kafka.apache.org/44/design/design/)
`
      },
      {
        id: 'schemas',
        title: 'Schema registry, Avro/Protobuf and schema evolution',
        body: `
Kafka stores bytes. Producers and consumers must agree on what the bytes mean, and they are deployed by different teams at different times. Without a contract, one producer renames a field and every consumer breaks at 2 a.m.

**Serialization formats:**

- **JSON**: human-readable, no enforced schema, verbose (field names repeated in every record).
- **[Apache Avro](https://en.wikipedia.org/wiki/Apache_Avro)** ([docs](https://avro.apache.org/docs/)): compact binary, schema written in JSON. Field names are not stored in each record; the reader needs the writer's schema to decode. Supports default values, which is what makes evolution work. Very common with Kafka.
- **[Protocol Buffers](https://protobuf.dev/)** (Protobuf): compact binary from Google; every field has a **field number** that is what goes on the wire. Never reuse or change a field number.
- **JSON Schema**: keeps JSON but validates it.

**A schema registry** is a service that stores versioned schemas per topic (per *subject*) and enforces compatibility rules when a new version is registered. The most widely used is [Confluent Schema Registry](https://docs.confluent.io/platform/current/schema-registry/index.html); alternatives include Apicurio Registry, AWS Glue Schema Registry and a schema registry in Azure Event Hubs. With Confluent's serializers, each record carries a small header (a magic byte plus a 4-byte **schema id**) and the consumer fetches and caches that schema from the registry.

**Compatibility modes** (Confluent's definitions; the default is \`BACKWARD\`):

| Mode | Meaning | Typical allowed change | Upgrade first |
|---|---|---|---|
| BACKWARD | new schema can read data written with the previous schema | delete fields, add **optional** fields (with defaults) | consumers |
| FORWARD | data written with the new schema can be read by the previous schema | add fields, delete optional fields | producers |
| FULL | both | add or remove optional fields only | either |
| NONE | no checks | anything | good luck |

The \`_TRANSITIVE\` variants check against **all** previous versions, not only the latest, which matters when consumers can replay old data from a long-retention topic.

Example: adding a field safely in Avro (backward compatible because it has a default):

\`\`\`json
{"type": "record", "name": "Order", "fields": [
  {"name": "order_id", "type": "long"},
  {"name": "amount_cents", "type": "long"},
  {"name": "currency", "type": "string", "default": "USD"}
]}
\`\`\`

A consumer on this version reading an old record without \`currency\` gets "USD". Adding \`currency\` *without* a default would be rejected under BACKWARD.

**Breaking changes** (rename a field, change a type incompatibly, make an optional field required): create a new field and deprecate the old one, or publish to a new topic version (\`orders.v2\`) and migrate consumers.

**Interview trap:** "we use JSON so we do not need schemas." You still have a schema; it is just implicit and unenforced. Data contracts (schemas plus ownership and rules) are increasingly standard practice on data teams.

**Learn more:** [Schema evolution and compatibility (Confluent)](https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html) · [Avro docs](https://avro.apache.org/docs/) · [Protocol Buffers](https://protobuf.dev/)
`
      },
      {
        id: 'time-windows',
        title: 'Event time vs processing time, and windows',
        body: `
**Event time** is when the event actually happened, recorded by the device or service in the event itself. **Processing time** is when your stream processor sees it. They differ because of network delays, retries, phones that were offline for an hour, and backfills. A mobile app may upload yesterday's events this morning.

If you count "orders per minute" by processing time, a 10-minute outage followed by catch-up shows a fake spike. Count by **event time** and the numbers are right regardless of when data arrives. The price: you must handle **out-of-order** and **late** data (next section). The [Dataflow model paper](https://www.vldb.org/pvldb/vol8/p1792-Akidau.pdf) is the classic reference for these ideas, and [Flink's time concepts page](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/) explains them well.

**Windows** turn an infinite stream into finite groups you can aggregate:

- **Tumbling**: fixed size, no overlap, every event in exactly one window. "Count per 10 minutes": [10:00, 10:10), [10:10, 10:20).
- **Hopping** (Flink calls these *sliding*): fixed size, start every *hop*; they overlap, so one event belongs to size/hop windows. "Last 10 minutes, updated every 5".
- **Sliding** in Kafka Streams has yet another meaning (windows defined by the time difference between records). Terminology differs per engine, so define your terms in an interview.
- **Session**: dynamic windows per key, closed after a gap of inactivity. "A user's session ends after 30 minutes with no clicks." Sizes vary per user.
- **Global / unwindowed**: aggregate everything so far (needs care: state grows).

Assigning events to windows (plain Python):

\`\`\`py
def tumbling(t, size):
    s = t - t % size
    return [(s, s + size)]

def hopping(t, size, hop):
    first = (t - size + hop) // hop * hop     # earliest window start that still covers t
    return [(s, s + size) for s in range(max(first, 0), t + 1, hop) if s <= t < s + size]

def sessions(times, gap):
    out = []
    for t in sorted(times):
        if out and t - out[-1][1] <= gap:
            out[-1][1] = t                     # extend the current session
        else:
            out.append([t, t])                 # start a new session
    return [tuple(s) for s in out]

print(tumbling(13, 10))                         # [(10, 20)]
print(hopping(13, 10, 5))                       # [(5, 15), (10, 20)]
print(sessions([1, 3, 4, 20, 22, 40], 5))       # [(1, 4), (20, 22), (40, 40)]
\`\`\`

Windows are usually **keyed**: one set of windows per user, per page, per device, computed in parallel across partitions.

In Spark Structured Streaming, \`F.window("event_time", "10 minutes")\` is tumbling, \`F.window("event_time", "10 minutes", "5 minutes")\` is hopping, and \`F.session_window("event_time", "30 minutes")\` is a session window. Flink and Kafka Streams have equivalent window assigners.

**Trade-offs:** small windows give fresher results and more output rows; hopping windows multiply work by size/hop; session windows need state per active key and merge when a late event bridges two sessions.

**Interview trap:** building a "daily active users" stream on processing time, then wondering why yesterday's late mobile events count toward today.

**Learn more:** [Flink: timely stream processing](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/) · [Flink window assigners](https://nightlies.apache.org/flink/flink-docs-stable/docs/dev/datastream/operators/windows/)
`
      },
      {
        id: 'watermarks',
        title: 'Watermarks and late data',
        body: `
With event time, a window [10:00, 10:10) could in theory receive another event at any moment: a phone might reconnect next week. A stream processor cannot wait forever to emit a result or keep every window's state forever. A **watermark** is its answer: a moving timestamp that means "I believe all events with event time earlier than this have now arrived".

The common way to compute it is **bounded out-of-orderness**: watermark = (largest event time seen so far) - (allowed lateness). When the watermark passes a window's end, the window is **closed**: its result is final, emitted (in append-style outputs), and its state is freed. An event arriving for an already-closed window is **late**.

Simulation of tumbling 10-second windows with a 5-second watermark delay (plain Python, events listed in *arrival* order):

\`\`\`py
from collections import defaultdict

WINDOW, LATENESS = 10, 5
events = [(1, "a"), (4, "b"), (12, "a"), (9, "c"), (15, "b"), (21, "a"),
          (3, "late!"), (26, "c"), (19, "b"), (40, "a")]

counts = defaultdict(int)   # window_start -> count (this is the "state")
max_seen = 0
emitted, dropped = [], []
for t, user in events:
    max_seen = max(max_seen, t)
    watermark = max_seen - LATENESS
    start = t - t % WINDOW
    if start + WINDOW <= watermark:          # its window already closed -> too late
        dropped.append((t, user))
    else:
        counts[start] += 1
    for s in sorted(counts):                 # close and emit windows the watermark has passed
        if s + WINDOW <= watermark:
            emitted.append((f"[{s},{s + WINDOW})", counts.pop(s)))
print("emitted:", emitted)        # [('[0,10)', 3), ('[10,20)', 2), ('[20,30)', 2)]
print("still open:", dict(counts))  # {40: 1}
print("dropped as too late:", dropped)  # [(3, 'late!'), (19, 'b')]
\`\`\`

Notice: the out-of-order event at t=9 (arrived after t=12) was still counted, because the watermark was only 7. The event at t=19 arrived when the watermark was 21, after [10,20) had closed, so it was dropped.

**The trade-off is latency vs completeness.** A larger allowed lateness waits longer (later results, more state held) but loses fewer events; a smaller one gives fast results that miss more stragglers. Choose it from the measured delay distribution of your data (e.g. the 99.9th percentile of arrival minus event time), not by guessing.

**What to do with late data** (options vary by engine):

- **Drop** it (Spark's default once past the watermark); count how many so you know.
- **Allowed lateness / grace period**: keep window state a bit longer and emit *updated* results when late events arrive (Flink allowed lateness, Kafka Streams grace period). Downstream must accept updates (upsert sink).
- **Side output** late events to a separate stream or table for a later batch correction (Flink side outputs).
- **Reconcile in batch**: a nightly job recomputes yesterday from the full data and overwrites the streaming result.

**Idle partitions:** the watermark of an operator reading several partitions is the **minimum** across them. If one partition stops receiving data, the watermark stops advancing and windows never close. Engines provide idleness settings for this; know the symptom ("my windows never emit").

**Interview trap:** confusing this watermark with Kafka's *high watermark* (the last fully replicated offset). Same word, unrelated meaning.

**Learn more:** [Flink: event time and watermarks](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/) · [Spark Structured Streaming guide](https://spark.apache.org/docs/latest/streaming/index.html)
`
      },
      {
        id: 'state-joins',
        title: 'Stateful processing and stream joins',
        body: `
**Stateless** operations look at one event at a time: filter, map, parse, route. **Stateful** operations remember something across events: counts per window, deduplication ("have I seen this event id?"), sessions, joins, pattern detection ("3 failed logins within 1 minute"). Most valuable streaming logic is stateful, and state is where the difficulty lives.

**Where state lives:** in a **state store** local to each parallel task, partitioned by key, so the task that owns key K owns K's state. Flink and Kafka Streams commonly use embedded RocksDB (an on-disk key-value store) for large state; Spark keeps state in executors with a RocksDB option. ([Flink stateful processing](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/stateful-stream-processing/))

**Fault tolerance of state:** the engine periodically snapshots state together with the input positions (Kafka offsets) that produced it. After a crash it restores the latest snapshot and rewinds input to the matching offsets, so state and input agree. Flink calls these **checkpoints** (taken with barriers flowing through the stream, without stopping it); Spark writes state and offsets to its checkpoint location every micro-batch; Kafka Streams backs each store with a compacted **changelog topic** and replays it to rebuild state.

**Bounding state** is a design requirement, not an optimization: windows plus watermarks, TTLs on per-key state (expire users inactive for 30 days), and dedup windows ("dedupe event ids within 24 hours", not forever).

**Stream joins:**

- **Stream-table (enrichment) join**: each click is joined to the *current* user profile. The table side is a changelog (e.g. a compacted CDC topic) materialized as state. Kafka Streams calls it KStream-KTable; Flink has temporal and lookup joins. Question to ask: do you want the profile *as of the event time* (temporal join) or *as of now*?
- **Stream-stream join**: both sides are unbounded, so the join must be **windowed**: "match an ad impression to a click on the same ad id within 30 minutes". Both sides are buffered in state until the window and watermark say a match can no longer happen. Without time bounds, state grows forever.
- **Stream-static join**: join to a small, rarely changing dataset loaded at startup (a country list). Simple, but the data goes stale until restart.

\`\`\`py
# needs Spark: stream-stream join with watermarks and a time-range condition
from pyspark.sql import functions as F
imps = impressions.withWatermark("imp_time", "1 hour")
clks = clicks.withWatermark("click_time", "2 hours")
joined = imps.join(clks, F.expr("""
    clk_ad_id = imp_ad_id AND
    click_time >= imp_time AND click_time <= imp_time + interval 30 minutes"""))
\`\`\`

**Interview trap:** proposing to "join the click stream with the orders database by querying the database per event". At thousands of events per second this hammers the database and couples latency to it. Prefer streaming the table in via CDC and joining against local state, or a cache, and discuss staleness.

**Learn more:** [Flink stateful stream processing](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/stateful-stream-processing/) · [Kafka Streams core concepts](https://kafka.apache.org/44/streams/core-concepts/)
`
      },
      {
        id: 'engines',
        title: 'Flink vs Spark Structured Streaming vs Kafka Streams',
        body: `
Three open-source engines cover most streaming jobs. Interviewers want the trade-offs, not loyalty.

**[Apache Flink](https://flink.apache.org/)** is a dedicated stream processor. It processes events one at a time as they arrive (true streaming), with first-class event time, watermarks, large keyed state (RocksDB) and checkpoint-based exactly-once. APIs: DataStream (Java), Table API and **Flink SQL**, and PyFlink. It runs as a cluster (JobManager coordinating TaskManagers; see [Flink architecture](https://flink.apache.org/what-is-flink/flink-architecture/)) on Kubernetes, YARN or a managed service. The 2.x line is current as of late 2026. Strengths: lowest latency at scale, complex event-time logic, huge state. Costs: another cluster to run and a steeper learning curve.

**[Spark Structured Streaming](https://spark.apache.org/docs/latest/streaming/index.html)** uses the Spark DataFrame API on unbounded tables, executed as micro-batches (seconds of latency) by default. Strengths: the same code and team as your batch jobs, tight lakehouse integration (Delta/Iceberg sinks, Databricks), easy incremental batch with \`availableNow\` triggers. Latency has been its weak spot; Spark 4.1 added a **real-time mode** for sub-second latency and later 4.x releases extended it (see the [Spark track](#/cs/spark)).

**[Kafka Streams](https://kafka.apache.org/44/streams/)** is a **Java library**, not a cluster: you embed it in an ordinary application and run as many instances as you like; Kafka's consumer group protocol splits partitions among them. State lives in local RocksDB backed by changelog topics. Strengths: no extra infrastructure, natural for microservices, exactly-once with Kafka transactions. Limits: Kafka-to-Kafka only, JVM only, and parallelism capped by input partitions.

| | Flink | Spark Structured Streaming | Kafka Streams |
|---|---|---|---|
| Deployment | its own cluster | Spark cluster | library inside your app |
| Execution | event at a time | micro-batch (real-time mode in 4.1+) | event at a time |
| Typical latency | milliseconds | seconds (sub-second in real-time mode) | milliseconds |
| Sources/sinks | many connectors | many, lakehouse-first | Kafka in, Kafka out |
| Languages | Java, SQL, Python | Python, Scala, Java, SQL | Java/Scala |
| Best fit | complex low-latency, big state | teams already on Spark, lakehouse ingestion | event-driven microservices on Kafka |

**Also in the landscape:** ksqlDB (SQL over Kafka Streams, Confluent's licence), Apache Beam (a portable API that runs on Flink, Spark or Google Dataflow), and managed Flink services (Confluent Cloud for Apache Flink, Amazon Managed Service for Apache Flink).

**How to choose in an interview:** start from requirements. Latency target (ms, seconds, minutes)? If minutes are fine, a scheduled incremental batch (Spark \`availableNow\`, or dbt on a warehouse) is simpler and cheaper than any always-on stream. State size and event-time complexity? Team skills and existing platform? Where does output go (another topic, a lakehouse table, an API)?

**Interview trap:** "Spark Streaming is not real streaming, so it is bad." Micro-batch is a design choice with real benefits (throughput, simpler exactly-once, shared batch code). Latency needs decide.

**Learn more:** [Flink docs](https://nightlies.apache.org/flink/flink-docs-stable/) · [Kafka Streams](https://kafka.apache.org/44/streams/) · [Spark Structured Streaming](https://spark.apache.org/docs/latest/streaming/index.html)
`
      },
      {
        id: 'lambda-kappa',
        title: 'Lambda vs Kappa architecture',
        body: `
Two named architectures describe how batch and streaming coexist. You will meet both terms in interviews and in older system documentation.

**[Lambda architecture](https://en.wikipedia.org/wiki/Lambda_architecture)** (popularized by Nathan Marz) runs two paths over the same input:

- **Batch layer**: periodically recomputes complete, accurate views from all historical data (e.g. a nightly Spark job over the data lake).
- **Speed layer**: a streaming job computes approximate, recent results to cover the hours since the last batch run.
- **Serving layer**: queries merge the batch view and the speed view.

\`\`\`
              +--> batch layer (nightly, complete) ---+
events ---+---|                                        +--> serving / query merges both
              +--> speed layer (stream, recent)  -----+
\`\`\`

Why people built it: early stream processors were not reliable or exact, so the batch layer corrected their mistakes. The cost: **two codebases implementing the same logic** in two frameworks, which drift apart, plus merge logic at query time. Every bug fix is made twice.

**Kappa architecture** (proposed by Jay Kreps, one of Kafka's creators) removes the batch layer: **everything is a stream**. Keep the raw events in a log with long retention; one streaming job computes the views. To fix a bug or change logic, start a *new* version of the job reading the log from the beginning, let it catch up, switch readers to its output, then retire the old job.

\`\`\`
events --> log (long retention) --> stream job v1 --> view v1
                                \\--> stream job v2 (replay from offset 0) --> view v2 (switch when caught up)
\`\`\`

| | Lambda | Kappa |
|---|---|---|
| Code paths | two (batch + stream) | one (stream) |
| Reprocessing | rerun batch | replay the log |
| Needs | data lake + stream engine | long-retention log + strong stream engine |
| Weakness | duplicated logic, merge complexity | replaying years of data through a stream job can be slow and expensive |

**What teams actually do in 2026 (a general observation, not a standard):** the **lakehouse** blurs the line. Raw events land continuously in a table format (Delta or Iceberg) via streaming ingestion; the *same* DataFrame or SQL logic runs either continuously or as incremental batches (Spark Structured Streaming with \`availableNow\`, declarative pipelines, streaming tables), and full recomputation is a batch run of the same code. That gives Kappa's single codebase with batch-style reprocessing. Medallion layering (bronze raw, silver cleaned, gold aggregated) is the usual vocabulary; see [Data engineering](#/cs/data-engineering).

**Interview angle:** if asked "Lambda or Kappa?", say you prefer one codebase (Kappa-style or unified lakehouse) to avoid logic drift, explain how you would reprocess (replay the log, or rerun the same job in batch mode over the bronze table), and mention the cost of replay for long histories.

**Learn more:** [Lambda architecture (Wikipedia)](https://en.wikipedia.org/wiki/Lambda_architecture) · [Kafka introduction](https://kafka.apache.org/44/getting-started/introduction/)
`
      },
      {
        id: 'cdc',
        title: 'CDC into Kafka with Debezium (and the outbox pattern)',
        body: `
**[Change data capture (CDC)](https://en.wikipedia.org/wiki/Change_data_capture)** turns every insert, update and delete in a database into an event stream, so other systems (search index, cache, warehouse, microservices) stay in sync without the application writing to all of them.

**Two approaches:**

- **Query-based**: poll \`SELECT * FROM orders WHERE updated_at > :last_seen\`. Simple, but it misses hard deletes, misses intermediate updates between polls, depends on a reliable \`updated_at\`, and adds query load.
- **Log-based**: read the database's own change log, the **write-ahead log** in PostgreSQL or the **binlog** in MySQL. It captures every committed change, including deletes, in commit order, with low load on the database. This is what serious CDC uses.

**[Debezium](https://debezium.io/documentation/reference/stable/index.html)** is the leading open-source log-based CDC platform. It usually runs as a set of **Kafka Connect source connectors** (PostgreSQL, MySQL, SQL Server, Oracle, MongoDB and more). For a [PostgreSQL connector](https://debezium.io/documentation/reference/stable/connectors/postgresql.html):

1. It takes an initial **snapshot** of the existing tables (so the topic starts complete), then
2. streams changes from the WAL via a logical replication slot,
3. writing one topic per table, **keyed by the primary key** (so all changes to a row are ordered in one partition, and the topic can be compacted).

A change event carries an envelope like this (simplified):

\`\`\`json
{ "before": {"id": 42, "status": "pending"},
  "after":  {"id": 42, "status": "paid"},
  "source": {"db": "shop", "table": "orders", "lsn": 23987456},
  "op": "u",
  "ts_ms": 1765800000000 }
\`\`\`

\`op\` is \`c\` (create), \`u\` (update), \`d\` (delete, \`after\` is null) or \`r\` (read during snapshot). Downstream, a sink applies these as upserts and deletes (e.g. a Spark/Flink job doing \`MERGE\` into a Delta or Iceberg table, or a JDBC sink connector).

**Operational gotchas:**

- A PostgreSQL replication slot holds WAL until the connector confirms it. **If the connector is down for days, WAL piles up and can fill the database disk.** Monitor slot lag.
- Schema changes in the source table flow into events; pair CDC with a schema registry and agreed compatibility rules.
- CDC delivery is at-least-once; sinks must be idempotent (upsert by primary key, apply only newer LSNs/versions).
- Large snapshots of big tables take time and load; plan them (incremental snapshots exist for this).

**The outbox pattern** solves "update my table **and** publish an event, atomically". Writing to the database and then to Kafka can fail between the two (dual-write problem). Instead, in **one local transaction**, write the business row *and* an \`outbox\` row describing the event; Debezium captures the outbox table and publishes it (it has an outbox event router for this). The event is published if and only if the transaction committed.

\`\`\`sql
BEGIN;
UPDATE orders SET status = 'paid' WHERE id = 42;
INSERT INTO outbox (aggregate_id, event_type, payload)
VALUES (42, 'OrderPaid', '{"order_id": 42, "amount_cents": 3000}');
COMMIT;
\`\`\`

**Interview trap:** proposing "the service writes to Postgres, then publishes to Kafka" for something that must not get out of sync. Name the dual-write problem and use CDC or the outbox.

**Learn more:** [Debezium documentation](https://debezium.io/documentation/reference/stable/index.html) · [Change data capture (Wikipedia)](https://en.wikipedia.org/wiki/Change_data_capture)
`
      },
      {
        id: 'backpressure',
        title: 'Backpressure, lag and flow control',
        body: `
**Backpressure** is what happens when a downstream stage is slower than the upstream stage feeding it: the slow stage must push back ("slow down") somehow, or the system buffers without limit until it runs out of memory or drops data. Every streaming design must answer: **when the sink is slow, where does the data wait?**

Three possible responses to a fast producer and slow consumer:

1. **Buffer** (in memory, on disk, or in a log). Fine for bursts; only delays the problem for sustained overload.
2. **Slow the producer down** (true backpressure): the signal propagates upstream until the source reads slower.
3. **Drop or sample** data deliberately (metrics, video frames) when completeness is not required.

A bounded buffer is the simplest backpressure mechanism (plain Python; the exact wait count varies run to run):

\`\`\`py
import queue, threading, time

buf = queue.Queue(maxsize=3)                 # bounded: the whole point
waits = 0

def producer():
    global waits
    for i in range(10):
        try:
            buf.put_nowait(i)
        except queue.Full:
            waits += 1                       # signal reached the producer: slow down
            buf.put(i)                       # block until there is room
    buf.put(None)

def consumer():
    while (item := buf.get()) is not None:
        time.sleep(0.01)                     # slow sink

t1, t2 = threading.Thread(target=producer), threading.Thread(target=consumer)
t1.start(); t2.start(); t1.join(); t2.join()
print("producer had to wait", waits, "times; max items in memory was 3")
\`\`\`

An unbounded \`queue.Queue()\` would never make the producer wait, and memory would grow for as long as the overload lasts.

**How real systems do it:**

- **Kafka as a durable buffer.** Consumers *pull*, so a slow consumer simply reads less; records wait on broker disks (bounded by retention, not RAM) and the gap shows up as **consumer lag**. Kafka decouples producer speed from consumer speed, which is a big reason it sits in the middle of pipelines. The danger moves to retention: if lag exceeds retention, data is lost.
- **Flink** uses credit-based flow control between tasks: a task only sends data downstream when the receiver has granted buffer credits, so a slow sink slows the whole pipeline back to the source, which then reads Kafka more slowly. Its UI shows which operators are backpressured.
- **Spark Structured Streaming** limits how much each micro-batch reads (\`maxOffsetsPerTrigger\` for Kafka), so a slow batch makes the next one start later rather than larger.
- **Reactive libraries** standardize demand signalling ([Reactive Streams](https://www.reactive-streams.org/)).

**Diagnosing a lagging pipeline:** watch consumer lag per partition. Lag growing on *all* partitions: total capacity is too low (scale consumers up to the partition count, speed up the sink with batching, or add partitions). Lag on *one* partition: a hot key or a stuck consumer. Lag in sawtooth spikes: rebalances or slow checkpoints.

**Fixes, in order:** make the sink efficient (batch writes, bulk APIs), scale consumers (up to the partition count), increase partitions for future scale, and shed or sample non-critical data.

**Interview trap:** "add more consumers" when the sink (a database) is the bottleneck. More consumers just hit the database harder; fix or scale the sink first.

**Learn more:** [Reactive Streams](https://www.reactive-streams.org/) · [Spark Kafka integration (maxOffsetsPerTrigger)](https://spark.apache.org/docs/latest/structured-streaming-kafka-integration.html)
`
      },
      {
        id: 'managed-services',
        title: 'Managed streaming services (as of late 2026)',
        body: `
Few companies run Kafka on their own servers anymore if they can avoid it. Know the major managed options and their vocabulary. Product details change often; everything here is **as of late 2026**, checked against official docs.

**AWS**

- **[Amazon Kinesis Data Streams](https://docs.aws.amazon.com/streams/latest/dev/introduction.html)**: AWS's own log service (not Kafka). A stream is made of **shards** (the partition equivalent); a record's **partition key** is hashed (MD5) to pick the shard, and order holds per shard. Each shard supports up to 1 MB/s or 1,000 records/s of writes and 2 MB/s of reads. **Capacity modes**: *on-demand* (AWS scales shards automatically) or *provisioned* (you choose the shard count). Retention defaults to 24 hours, extendable to 365 days. Consumers use the Kinesis Client Library (which tracks progress in DynamoDB) or *enhanced fan-out* for dedicated read throughput. Newer additions include queue consumers and managed delivery into Apache Iceberg tables on S3 Tables.
- **[Amazon Data Firehose](https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html)** (formerly Kinesis Data Firehose): no-code delivery of streams into S3, Redshift, OpenSearch and others, with buffering and optional transformation.
- **[Amazon MSK](https://docs.aws.amazon.com/msk/latest/developerguide/what-is-msk.html)** (Managed Streaming for Apache Kafka): real Apache Kafka, managed. *Provisioned* clusters with Standard or **Express** brokers (Express: higher throughput per broker and no storage to manage), plus *MSK Serverless* and *MSK Connect* for Kafka Connect.
- **[Amazon Managed Service for Apache Flink](https://docs.aws.amazon.com/managed-flink/latest/java/what-is.html)** (formerly Kinesis Data Analytics): managed Flink jobs.

**Azure / Microsoft**

- **[Azure Event Hubs](https://learn.microsoft.com/en-us/azure/event-hubs/event-hubs-about)**: a partitioned log service with its own protocol (AMQP) **and a Kafka-compatible endpoint** on the Standard, Premium and Dedicated tiers, so many Kafka clients work by changing only configuration. Mapping: Kafka cluster = *namespace*, topic = *event hub*, partitions, consumer groups and offsets map directly. **Capture** writes events to Blob Storage / Data Lake automatically.
- **[Microsoft Fabric Real-Time Intelligence](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview)**: *Eventstreams* ingest and route events (no-code), landing in Eventhouse (KQL databases) or lakehouse tables. Relevant for [DP-700](#/certs/dp-700).

**Confluent**

- **[Confluent Cloud](https://docs.confluent.io/cloud/current/overview.html)**: fully managed Kafka from the company founded by Kafka's creators, with managed Schema Registry, many managed connectors, [managed Flink](https://docs.confluent.io/cloud/current/flink/overview.html), and features for turning topics into Iceberg/Delta tables. **IBM completed its acquisition of Confluent on 17 March 2026**; Confluent's products continue under IBM.
- **Confluent Platform**: the self-managed distribution.

**Others** exist (Google Cloud Pub/Sub and its managed Kafka service, Redpanda, Aiven, StreamNative/Pulsar); name them only if relevant.

**How to choose (rule of thumb):** already on Kafka APIs or need portability → MSK, Confluent Cloud or Event Hubs' Kafka endpoint. All-in on AWS with simple needs → Kinesis plus Firehose. On Azure or Fabric → Event Hubs / Eventstreams. Need managed connectors, schema governance and Flink in one place → Confluent Cloud. Cost models differ (shards, throughput units, brokers, or usage-based) and should be checked on official pricing pages, never quoted from memory.

**Interview trap:** treating Kinesis and Kafka terms as identical. Shards are like partitions, but limits, retention, consumer tracking and pricing differ.

**Learn more:** [Kinesis Data Streams concepts](https://docs.aws.amazon.com/streams/latest/dev/key-concepts.html) · [Event Hubs for Apache Kafka](https://learn.microsoft.com/en-us/azure/event-hubs/azure-event-hubs-apache-kafka-overview) · [Amazon MSK](https://docs.aws.amazon.com/msk/latest/developerguide/what-is-msk.html)
`
      },
      {
        id: 'design-interview',
        title: 'Designing a real-time pipeline in an interview',
        body: `
A typical prompt: **"Design a pipeline that shows near-real-time revenue per product category on a dashboard and also feeds the warehouse."** Use a fixed structure so you never freeze. (Background: [queues and pub/sub](#/system-design/fundamentals/queues-pubsub) and the [Data engineering](#/cs/data-engineering) track.)

**1. Clarify requirements (2-3 minutes).**

- Freshness: seconds, a minute, 15 minutes? (If 15 minutes is fine, an incremental batch may beat a stream.)
- Volume: events per second average and peak? Event size? Example answer: 2,000 orders/s at peak, 1 KB each, about 2 MB/s.
- Correctness: are approximate numbers OK on the dashboard if the warehouse is exact by morning? Can we tolerate duplicates?
- Late data: how late can events arrive (mobile clients offline)?
- Sources: application events, or changes in an orders database?

**2. Sketch the architecture.**

\`\`\`
orders DB --(Debezium CDC)--> Kafka topic orders.cdc (key=order_id, Avro + schema registry)
app events ------------------> Kafka topic checkout.events
                                   |
                                   +--> Flink / Spark job: parse, dedupe by event_id,
                                   |     enrich with product->category (compacted topic as state),
                                   |     1-minute tumbling windows on event time, watermark 2 min
                                   |       --> upsert into serving store (dashboard reads)
                                   |
                                   +--> bronze Delta/Iceberg table (raw, append) --> silver --> gold (warehouse)
\`\`\`

**3. Walk through the key decisions, naming the trade-offs.**

- **Keys and partitions**: key by \`order_id\` for per-order ordering; size partitions for peak throughput with headroom (e.g. 12-24), since repartitioning later breaks key mapping.
- **Durability**: RF=3, min.insync.replicas=2, acks=all, idempotent producers.
- **Schemas**: Avro with a registry, BACKWARD compatibility; new fields with defaults.
- **Semantics**: at-least-once from Kafka, dedupe by \`event_id\` within a bounded window, **idempotent upserts** in the sink; exactly-once checkpoints in Flink/Spark where supported.
- **Time**: event-time windows with a watermark chosen from measured lateness; late events beyond it go to a side table and the nightly batch recomputes the exact numbers.
- **State**: bounded by windows and TTLs; product-category table loaded from a compacted topic.
- **Serving**: a store that supports fast upserts and reads (an OLAP database or key-value store); the dashboard never queries Kafka directly.
- **Reprocessing**: raw events kept in the bronze table (and long Kafka retention or tiered storage) so a fixed job can replay.

**4. Operations.** Monitor consumer lag, end-to-end latency (event time to dashboard), late-event counts, dead-letter volume, and checkpoint duration. Alert on lag growth. Poison messages (cannot be parsed) go to a dead-letter topic with the error, so one bad record does not stop a partition. Backpressure plan: Kafka absorbs bursts; scale consumers up to the partition count; fix slow sinks with batching.

**5. Close with failure scenarios.** "If the stream job crashes, it restores from the last checkpoint and replays from the stored offsets; the sink is idempotent, so no double counting. If a broker dies, a new leader is elected from the ISR. If the source DB is down, CDC pauses and resumes from its log position, but watch replication slot growth."

**Interview trap:** jumping to tools ("Kafka + Flink") before asking about freshness and correctness. The best answers sometimes conclude that a 5-minute micro-batch is enough, which is cheaper and simpler. Saying so, with reasons, is a senior signal.

**Learn more:** [Kafka introduction](https://kafka.apache.org/44/getting-started/introduction/) · [Spark Structured Streaming](https://spark.apache.org/docs/latest/streaming/index.html) · [Flink architecture](https://flink.apache.org/what-is-flink/flink-architecture/)
`
      }
    ],
    quiz: [
      {
        kind: 'concept',
        q: 'What does Kafka guarantee about ordering?',
        choices: [
          'Records are ordered within a partition, not across the partitions of a topic',
          'Records are globally ordered across the whole topic',
          'Records are ordered by event time',
          'There is no ordering guarantee at all'
        ],
        answer: 0,
        explain: 'Order is per partition. To keep events for one entity in order, give them the same key so they land in the same partition. Kafka orders by append, not by event time.'
      },
      {
        kind: 'concept',
        q: 'A consumer group has 8 consumers reading a topic with 6 partitions. What happens?',
        choices: [
          '6 consumers each get one partition and 2 sit idle',
          'Each partition is split between consumers, 8 ways',
          'All 8 consumers read every partition',
          'Kafka automatically adds 2 partitions'
        ],
        answer: 0,
        explain: 'Within a group each partition is assigned to exactly one consumer, so the partition count caps parallelism. Partitions are never added automatically.'
      },
      {
        kind: 'pattern',
        q: 'Your consumer writes to a database, then commits offsets. It sometimes crashes in between. How do you avoid double counting?',
        choices: [
          'Make the write idempotent, e.g. upsert keyed by a unique event id',
          'Commit the offset before writing',
          'Increase max.poll.interval.ms',
          'Use acks=0 on the producer'
        ],
        answer: 0,
        explain: 'Commit-after-write is at-least-once, so replays happen; an idempotent sink turns that into effectively-once results. Committing first risks data loss. The other options do not address duplicates.'
      },
      {
        kind: 'concept',
        q: 'With replication factor 3, acks=all and min.insync.replicas=2, two brokers holding a partition go down. What happens to writes to that partition?',
        choices: [
          'They are rejected with a not-enough-replicas error until a replica returns',
          'They succeed with only the leader storing them',
          'They are silently dropped',
          'Kafka elects an out-of-sync replica and continues'
        ],
        answer: 0,
        explain: 'The ISR has 1 member, below min.insync.replicas=2, so acks=all writes fail rather than being accepted with too few copies. Unclean leader election is off by default.'
      },
      {
        kind: 'concept',
        q: 'What replaced ZooKeeper in Kafka 4.0?',
        choices: [
          'KRaft: a quorum of Kafka controllers storing metadata in a Raft-replicated log',
          'etcd',
          'A relational database for metadata',
          'Nothing; Kafka 4.0 has no metadata'
        ],
        answer: 0,
        explain: 'KIP-500 introduced KRaft; Kafka 4.0 is the first release that runs only in KRaft mode. Clusters migrate on 3.9 first.'
      },
      {
        kind: 'concept',
        q: 'What problem does the idempotent producer solve?',
        choices: [
          'Retries after a timeout writing duplicate or reordered records to a partition',
          'Consumers processing the same record twice after a crash',
          'Two different applications writing the same business event',
          'Schema changes breaking consumers'
        ],
        answer: 0,
        explain: 'The broker deduplicates producer retries using a producer id and per-partition sequence numbers. It does not cover consumer-side replays or duplicates created by separate producers.'
      },
      {
        kind: 'concept',
        q: 'In a compacted topic, what does a record with a key and a null value mean?',
        choices: [
          'A tombstone: delete this key; it is removed after delete.retention.ms',
          'A corrupt record that will be skipped',
          'A request to compact immediately',
          'A heartbeat'
        ],
        answer: 0,
        explain: 'Null-value records are tombstones. Compaction eventually removes earlier values and, after delete.retention.ms (1 day by default), the tombstone itself.'
      },
      {
        kind: 'pattern',
        q: 'Under BACKWARD compatibility, which change to an Avro schema is allowed?',
        choices: [
          'Adding a new field with a default value',
          'Adding a new required field with no default',
          'Renaming an existing field',
          'Changing a field from string to long'
        ],
        answer: 0,
        explain: 'BACKWARD means a consumer on the new schema can read old data; a new field needs a default to fill in for old records. Renames and incompatible type changes break readers.'
      },
      {
        kind: 'concept',
        q: 'Why should a "revenue per minute" stream be windowed by event time rather than processing time?',
        choices: [
          'Delays, outages and backfills shift processing time, producing fake spikes and dips; event time reflects when sales happened',
          'Processing time is not available in Kafka records',
          'Event time requires no state',
          'Processing-time windows cannot be tumbling'
        ],
        answer: 0,
        explain: 'Processing time depends on when data arrived. Event time is correct but requires handling out-of-order and late data with watermarks. Both window types can be tumbling.'
      },
      {
        kind: 'bug',
        q: 'An event-time windowed aggregation reading 12 Kafka partitions stops emitting results, though data still arrives on 11 of them. Likely cause?',
        choices: [
          'One idle partition holds the watermark back, since the operator watermark is the minimum across inputs',
          'The topic retention expired',
          'acks is set to 1',
          'The consumer group has too many consumers'
        ],
        answer: 0,
        explain: 'Watermarks advance at the pace of the slowest input. An idle partition freezes it, so windows never close. Engines offer idleness settings for this.'
      },
      {
        kind: 'complexity',
        q: 'A hopping window of size 10 minutes with a 1-minute hop: how many windows does each event belong to?',
        choices: ['10', '1', '2', '60'],
        answer: 0,
        explain: 'Each event falls into size / hop = 10 overlapping windows, so hopping windows multiply aggregation work and output compared with tumbling windows (1 each).'
      },
      {
        kind: 'pattern',
        q: 'A service must update an orders table and publish an OrderPaid event, and they must never disagree. Best approach?',
        choices: [
          'Write the order change and an outbox row in one transaction, then publish the outbox via CDC',
          'Write to the database, then publish to Kafka in the same function',
          'Publish to Kafka first, then write to the database',
          'Use acks=all'
        ],
        answer: 0,
        explain: 'Two separate writes can fail between them (dual-write problem). The outbox makes the event part of the database transaction; CDC publishes it after commit.'
      },
      {
        kind: 'concept',
        q: 'Which statement about Kafka Streams is correct?',
        choices: [
          'It is a Java library embedded in your application, scaling through consumer groups, reading from and writing to Kafka',
          'It is a separate cluster like Flink with its own JobManager',
          'It can read directly from S3 and write to Snowflake',
          'It only supports stateless processing'
        ],
        answer: 0,
        explain: 'Kafka Streams has no cluster of its own; instances share partitions via the group protocol and keep state in local stores backed by changelog topics.'
      },
      {
        kind: 'bug',
        q: 'Consumer lag is growing on all partitions. The consumers spend most of their time waiting on single-row database inserts. What is the best first fix?',
        choices: [
          'Batch the database writes (bulk upserts) so the sink keeps up',
          'Add more consumers than there are partitions',
          'Lower the topic retention',
          'Switch the producer to acks=0'
        ],
        answer: 0,
        explain: 'The sink is the bottleneck, so make it efficient. Consumers beyond the partition count sit idle; lower retention risks losing lagging data; producer acks do not affect consumer speed.'
      },
      {
        kind: 'concept',
        q: 'What is the main drawback of Lambda architecture that Kappa tries to remove?',
        choices: [
          'Maintaining the same logic in two codebases (batch and streaming) that drift apart',
          'It cannot process historical data',
          'It does not support event time',
          'It requires ZooKeeper'
        ],
        answer: 0,
        explain: 'Lambda runs batch and speed layers in parallel with duplicated logic. Kappa uses one streaming path and reprocesses by replaying the log.'
      },
      {
        kind: 'concept',
        q: 'In Azure Event Hubs, what corresponds to a Kafka topic?',
        choices: ['An event hub', 'A namespace', 'A consumer group', 'A capture container'],
        answer: 0,
        explain: 'Microsoft maps a Kafka cluster to an Event Hubs namespace and a topic to an event hub; partitions, consumer groups and offsets map directly.'
      }
    ],
    cards: [
      { id: 'event', front: 'What is an event?', back: 'An immutable record that something happened at a point in time, e.g. "order 42 paid at 10:03".' },
      { id: 'queue-vs-log', front: 'Message queue vs log?', back: 'Queue: message deleted after ack, one worker per message. Log: records retained, many groups read independently and can replay.' },
      { id: 'partition', front: 'What is a Kafka partition for?', back: 'Unit of parallelism and of ordering: an ordered log on one leader broker; order is only guaranteed inside it.' },
      { id: 'offset', front: 'What is an offset?', back: 'A record\'s permanent position in its partition (0, 1, 2...). Groups commit the next offset to read.' },
      { id: 'lag', front: 'What is consumer lag?', back: 'Latest offset minus committed offset per partition. Growing lag means consumers cannot keep up.' },
      { id: 'isr', front: 'What is the ISR?', back: 'In-sync replicas: replicas fully caught up with the leader. New leaders are elected from it.' },
      { id: 'durable-config', front: 'Standard durable Kafka settings?', back: 'Replication factor 3, min.insync.replicas=2, acks=all, idempotent producer.' },
      { id: 'kraft', front: 'What is KRaft?', back: 'Kafka\'s built-in Raft-based metadata quorum that replaced ZooKeeper; Kafka 4.0 runs only in KRaft mode.' },
      { id: 'key-partitioner', front: 'How does the producer choose a partition?', back: 'Keyed: hash(key) mod partitions, so same key, same partition. Null key: sticky batching across partitions.' },
      { id: 'idempotent-producer', front: 'What does enable.idempotence do?', back: 'Broker drops duplicate retried batches using producer id + sequence numbers; keeps order per partition. Default on.' },
      { id: 'linger', front: 'linger.ms and batch.size?', back: 'How long to wait to fill a batch, and its max size. Bigger batches + compression = more throughput, slightly more latency.' },
      { id: 'consumer-group', front: 'Consumer group rule?', back: 'Each partition goes to exactly one consumer in the group; extra consumers beyond partitions are idle.' },
      { id: 'rebalance', front: 'What triggers a rebalance?', back: 'A consumer joining, leaving, missing heartbeats, or exceeding max.poll.interval.ms between polls.' },
      { id: 'commit-semantics', front: 'Commit before vs after processing?', back: 'Before: at-most-once (possible loss). After: at-least-once (possible duplicates).' },
      { id: 'eos', front: 'How does Kafka do exactly-once?', back: 'Idempotent producer + transactions that atomically write outputs and commit input offsets; readers use read_committed.' },
      { id: 'effectively-once', front: 'Practical exactly-once to a database?', back: 'At-least-once delivery plus an idempotent sink: upsert keyed by event id or business key.' },
      { id: 'compaction', front: 'What is log compaction?', back: 'Keeps the latest record per key; null value = tombstone deleting the key. Turns a topic into a replayable table.' },
      { id: 'retention-default', front: 'Default Kafka topic retention?', back: 'retention.ms = 7 days, no size limit, cleanup.policy=delete (whole segments removed).' },
      { id: 'schema-registry', front: 'What does a schema registry do?', back: 'Stores versioned schemas per subject, enforces compatibility on registration; records carry a schema id.' },
      { id: 'backward', front: 'BACKWARD compatibility?', back: 'New schema can read old data: add optional fields with defaults, delete fields. Upgrade consumers first. Confluent default.' },
      { id: 'event-time', front: 'Event time vs processing time?', back: 'When it happened (in the data) vs when the processor sees it. Window on event time for correct results.' },
      { id: 'window-types', front: 'Tumbling, hopping, session windows?', back: 'Tumbling: fixed, no overlap. Hopping: fixed size, overlapping by hop. Session: closes after an inactivity gap per key.' },
      { id: 'watermark', front: 'What is a watermark?', back: 'A moving timestamp: "events older than this are complete". Closes windows and frees state; trades latency for completeness.' },
      { id: 'cdc', front: 'Log-based CDC vs polling?', back: 'Log-based reads the WAL/binlog: every change, deletes included, in order, low load. Polling misses deletes and intermediate updates.' },
      { id: 'backpressure', front: 'What is backpressure?', back: 'A slow downstream signalling upstream to slow down, instead of unbounded buffering or data loss.' }
    ],
    related: {
      label: 'Apache Spark and PySpark',
      href: '#/cs/spark',
      note: 'Structured Streaming, the DataFrame API and the batch side of the same pipelines.'
    }
  });
})();
