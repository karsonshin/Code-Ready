/* CS Master, part 3: data engineering, math and statistics, machine learning, deep learning and LLMs, MLOps, theory, trade-offs, interview habits. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.master = OR.master || [];
  var md = function (s) { return s.raw[0].replace(/~/g, '`'); };
  OR.master.push(
    { id: 'data-modeling', order: 13, title: 'Data modelling and warehousing', roles: 'de swe ml', deeper: [['Data modeling track', '#/cs/data-modeling'], ['Data engineering track', '#/cs/data-engineering']], body: md`**Modelling** decides how data is shaped. Operational systems (**OLTP**) are *normalised* for fast, correct small writes; analytical systems (**OLAP**) are *denormalised* for fast big reads.

**Star schema.** A central **fact table** (measurable events: sales, clicks) joined to **dimension tables** (descriptive context: customer, product, date). **Analogy:** a receipt (fact) and the catalogues describing each item and shopper (dimensions). **Snowflake schema** normalises the dimensions further: less duplication, more joins.

~~~sql
SELECT d.month, p.category, SUM(f.amount) AS revenue
FROM fact_sales f
JOIN dim_date d ON d.date_id = f.date_id
JOIN dim_product p ON p.product_id = f.product_id
GROUP BY d.month, p.category;
~~~

**Slowly changing dimensions (SCD):** Type 1 overwrites an attribute (history lost); Type 2 adds a new row with validity dates (history kept).

**Where to store analytics data**

| | Data lake | Data warehouse | Lakehouse |
| --- | --- | --- | --- |
| Holds | Raw files of any kind | Cleaned, modelled tables | Both, on lake storage with table structure |
| Schema | On read | On write | Enforced by the table format |
| Strength | Cheap, flexible | Fast, governed SQL | One copy for BI and ML |
| Weakness | Can become a swamp | Costlier; less suited to raw data | Newer; depends on table-format support |

**Storage layout:** *row* storage suits transactions (fetch whole records); *columnar* storage (Parquet, warehouse engines) suits analytics (read a few columns, compress well). **Partition** big tables by a column such as date so queries skip irrelevant data.

**Trade-off:** normalised data protects correctness; denormalised data speeds reads. Warehouses trade write simplicity for query speed.

**Tip:** state the **grain** first ("one row per order line"), because every join and metric follows from it.` },
    { id: 'pipelines', order: 14, title: 'Data pipelines and processing', roles: 'de ml swe', deeper: [['Data engineering track', '#/cs/data-engineering'], ['Streaming track', '#/cs/streaming'], ['Spark track', '#/cs/spark']], body: md`A **pipeline** moves data from sources to places where it is useful: ingest, clean and transform, store, serve.

**ETL vs ELT:** ETL transforms before loading (use when data must be masked or shrunk first). ELT loads raw data first and transforms inside the warehouse (common with cloud warehouses; raw history can be reprocessed).

**Batch vs streaming**

| | Batch | Streaming |
| --- | --- | --- |
| Data | Bounded chunk on a schedule | Continuous events |
| Latency | Minutes to hours | Seconds or less |
| Complexity | Lower | Higher: ordering, late data, state |
| Choose when | Results can wait | Value drops fast with delay |

**Rules of reliable pipelines**
- **Idempotent:** re-running gives the same result (overwrite a partition, or MERGE by key), so retries are safe.
- **Incremental:** process only what is new (watermark, change data capture) instead of everything.
- **Observable:** row counts, freshness, schema and quality checks; alerts on failure.
- **Replayable:** keep raw data so you can **backfill** after fixing a bug.
- **Orchestrated:** a scheduler such as Airflow runs tasks as a DAG (directed acyclic graph) with dependencies, retries and alerts.

**Delivery guarantees:** at-most-once may lose data, at-least-once may duplicate it, exactly-once is usually at-least-once plus idempotent writes.

~~~python
# idempotent load: the same input re-run cannot double-count
def load_day(conn, day, rows):
    conn.execute("DELETE FROM sales WHERE day = ?", (day,))
    conn.executemany("INSERT INTO sales(day, sku, qty) VALUES (?,?,?)", rows)
~~~
(Run both statements in one transaction so a failure leaves the old data intact.)

**Distributed processing:** Spark splits data into partitions processed in parallel; *shuffles* (moving data between machines for joins and group-bys) are the expensive part, so filter early and avoid skewed keys.

**Streaming concepts:** an event log such as Kafka keeps ordered, replayable events per partition; **windows** group events by time; a **watermark** says how late data may still arrive.

**Data quality:** check nulls, uniqueness, ranges and referential integrity at the boundaries; fail loudly rather than load bad data silently.

**Trade-off:** freshness versus cost and complexity. Ask how fresh the answer must be; hourly batch is often enough.` },
    { id: 'math-stats', order: 15, title: 'Math and statistics you actually use', roles: 'ml de cs', deeper: [['Data science track', '#/cs/data-science'], ['General Education: math', '#/general-education']], body: md`**Descriptive statistics:** the **mean** is the average (pulled by outliers); the **median** is the middle (robust); the **standard deviation** measures spread; the **percentile** (p95) says what share is below a value. Always look at a plot.

**Probability:** P(A) is between 0 and 1; independent events multiply; **conditional probability** P(A|B) is the chance of A once B is known. **Bayes' rule:** P(A|B) = P(B|A) × P(A) / P(B). **Analogy:** a positive test result updates your belief using how common the condition was beforehand.

*Worked example.* A condition affects 1% of people; a test catches 90% of cases and has a 5% false-positive rate. Among positives: true positives 0.9 × 0.01 = 0.009; false positives 0.05 × 0.99 = 0.0495. So P(has it | positive) = 0.009 / 0.0585 ≈ 15%. Rare conditions make most positives false alarms.

**Distributions:** *normal* (bell curve; averages of many things), *binomial* (count of successes in n tries), *Poisson* (events per time), *power-law* (a few huge values, such as city sizes).

**Inference:** a **sample** estimates a population; the **standard error** shrinks as 1/√n; a **confidence interval** gives a plausible range for the true value. A **p-value** is the probability of data at least this extreme if the null hypothesis were true, *not* the probability the hypothesis is true. Beware testing many things (multiple comparisons) and confusing statistical with practical significance.

**A/B tests:** randomise users, pick the metric and sample size in advance, do not peek and stop early, and check for effects on guardrail metrics.

**Correlation is not causation:** confounders can drive both; randomised experiments are the cleanest fix.

**Linear algebra for ML:** vectors (lists of numbers), matrices (grids), the **dot product** (similarity), and matrix multiplication (applying many weighted sums at once). **Calculus for ML:** the **gradient** points uphill; training steps downhill.

**Discrete math:** sets, logic (AND, OR, NOT, implication), combinations (n choose k = n! / (k!(n−k)!)), and induction to prove recursive algorithms.

**Tip:** quote uncertainty ("about 15%, with wide error because the sample is small") rather than false precision.` },
    { id: 'ml', order: 16, title: 'Machine learning fundamentals', roles: 'ml de swe', deeper: [['Machine learning and MLOps track', '#/cs/machine-learning'], ['Data science track', '#/cs/data-science'], ['AI foundations', '#/cs/ai-foundations']], body: md`**Machine learning (ML)** learns patterns from data to make predictions. **AI** is the broad goal; ML is one way to do it; **deep learning** is ML with many-layer neural networks.

| Type | Learns from | Goal | Example |
| --- | --- | --- | --- |
| **Supervised** | Labelled examples | Predict a label or number | Spam detection, price prediction |
| **Unsupervised** | Unlabelled data | Find structure | Customer segments (k-means) |
| **Reinforcement** | Rewards from actions | Choose good actions over time | Game agents, robotics |

**Classification** predicts a category; **regression** predicts a number.

**The loop:** frame the problem, split data (train / validation / test), baseline, train, evaluate, iterate, deploy, monitor.

**Overfitting vs underfitting:** overfitting memorises training noise (great train score, poor test score); underfitting is too simple (both poor). Fix overfitting with more data, regularization, simpler models or early stopping. This is the **bias–variance** trade-off.

**Metrics:** accuracy (misleading when classes are imbalanced), **precision** = TP / (TP + FP) (how many flagged are right), **recall** = TP / (TP + FN) (how many real ones found), F1 (balance), AUC (ranking quality). Raising the threshold raises precision and lowers recall.

**Models in one line each:** linear/logistic regression (explainable baseline), decision tree (interpretable), random forest (robust average of trees), gradient boosting (often best on tables), k-means (clusters), kNN (vote of nearest examples), neural networks (unstructured data).

**Gradient descent:** repeatedly step the parameters opposite the gradient of the loss, w ← w − lr × gradient. Learning rate too high diverges; too low is slow.

~~~python
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score
scores = cross_val_score(RandomForestClassifier(random_state=0), X, y, cv=5)   # honest estimate
~~~

**Data leakage** (test or future information used in training) is the classic way to get great numbers that collapse in production. Split first; fit preprocessing on training data only; split time series by time.

**Trade-offs:** simple versus accurate, interpretable versus powerful, fast versus precise, precision versus recall (set by the cost of each error).

**Tip:** most gains come from better data and features, not fancier algorithms.` },
    { id: 'dl-llm', order: 17, title: 'Deep learning and LLMs', roles: 'ml swe', deeper: [['AI foundations', '#/cs/ai-foundations'], ['AI engineering', '#/cs/ai-engineering'], ['Machine learning and MLOps', '#/cs/machine-learning']], body: md`A **neural network** is layers of simple units: each takes weighted inputs, sums them and applies a non-linear function. **Training** adjusts the weights to reduce a **loss** using **backpropagation** (the chain rule applied backwards) and **gradient descent**. **Analogy:** a panel of dials turned until the output is right.

| Architecture | Built for | Key idea |
| --- | --- | --- |
| **CNN** | Images | Sliding filters, shared weights |
| **RNN / LSTM** | Sequences (older) | Hidden state carried forward |
| **Transformer** | Language, and more | **Attention**: every position looks at every other |
| **Autoencoder / VAE** | Compression, anomalies | Reconstruct from a small code |
| **GAN / Diffusion** | Generating images | Adversarial game / learn to denoise |

**Large language model (LLM):** a transformer trained to predict the next **token** on huge text. Text is split into tokens (word pieces); each becomes an **embedding** (a vector capturing meaning); attention mixes information; the model outputs a probability for every possible next token.

**Key knobs and limits**
- **Context window:** the maximum tokens it can consider at once (prompt plus reply). Attention cost grows with the square of length.
- **Temperature:** low is focused and repeatable, high is varied.
- **Hallucination:** fluent but false output, because the model optimises plausibility, not truth.

**Adapting a model: cheapest first**

| Method | Changes | Use for |
| --- | --- | --- |
| Prompting | The instructions | Format, tone, simple tasks |
| **RAG** (retrieve documents, add to the prompt) | The context | Fresh or private facts, citations |
| **Fine-tuning** | The weights | Consistent style or specialised behaviour |

**RAG pipeline:** split documents into chunks → embed them → store in a vector index → at question time embed the query, retrieve the nearest chunks → give them to the model with the question → answer with citations. Quality depends first on retrieval (chunking, hybrid keyword + vector search, reranking).

**Agents:** a model in a loop that decides on an action, calls a tool, observes the result and repeats. Limit steps and permissions; treat retrieved text as untrusted (**prompt injection**).

**Evaluation:** build your own test set from real cases and check it on every change; benchmarks may not match your task.

**Serving costs:** tokens, latency and memory; use caching, batching, smaller or **quantized** models.

**Tip:** do not fine-tune to add facts; retrieve them. Fine-tune for behaviour.` },
    { id: 'mlops', order: 18, title: 'MLOps and production ML', roles: 'ml de swe', deeper: [['Machine learning and MLOps', '#/cs/machine-learning']], body: md`**MLOps** is DevOps for models: a model is **code + data + parameters**, so all three are versioned and tested.

**Lifecycle:** data pipeline → features → train and evaluate (tracked experiments) → register model → deploy → monitor → retrain.

| Serving mode | How | Best for |
| --- | --- | --- |
| Batch | Score many rows on a schedule | Nightly scores, recommendations (cheap, stale) |
| Online | A service answers each request | Fraud checks, search (needs low latency, high uptime) |
| Streaming | Score events as they flow | Alerts |
| Edge / on-device | Model runs in the app | Privacy, offline |

**Safe rollout:** shadow mode (run silently and compare) → canary (small traffic share) → A/B test → full release, with an instant rollback.

**What goes wrong in production**
- **Training–serving skew:** features computed differently offline and online. Fix with one shared feature definition (a feature store).
- **Data drift / concept drift:** the world changes, performance quietly decays. Monitor input distributions, prediction distributions and (delayed) outcomes; retrain on a schedule or trigger.
- **Pipeline breakage:** a changed upstream field. Add data checks.
- **Feedback loops:** the model's decisions shape future data.

**Monitor four things:** system health (latency, errors), input quality, prediction distribution, real outcomes once labels arrive.

**Responsible ML:** measure error rates by group, document intended use and limits, keep a human in the loop for consequential decisions, protect privacy.

**Trade-offs:** freshness (retrain often) versus cost and stability; accuracy versus latency; a bigger model versus serving cost.

**Tip:** start with a reproducible scripted pipeline and one scheduled job; add a registry and feature store when pain appears.` },
    { id: 'theory', order: 19, title: 'Logic and theory of computation', roles: 'cs', deeper: [['Theory & design', '#/theory']], body: md`**Boolean logic:** AND, OR, NOT, XOR, and implication (A → B is false only when A is true and B is false). **De Morgan:** NOT(A AND B) = NOT A OR NOT B, and NOT(A OR B) = NOT A AND NOT B. A **truth table** lists every input combination.

| A | B | A AND B | A OR B | A XOR B | A → B |
| --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 0 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 1 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 | 1 |

**Machines and what they can compute**

| Model | Memory | Recognises | Cannot |
| --- | --- | --- | --- |
| **Finite automaton** (regex) | Just the current state | Regular languages | Match unlimited nested brackets |
| **Pushdown automaton** | A stack | Context-free languages (balanced brackets, most programming syntax) | Equal counts of three symbols (aⁿbⁿcⁿ) |
| **Turing machine** | Unlimited tape | Anything computable | Solve the halting problem |

**Analogy:** a turnstile is a finite automaton (locked or unlocked); a Turing machine is a clerk with an endless strip of paper.

**Compilers:** source code → lexer (tokens) → parser (tree, from the grammar) → analysis → code generation. A *compiler* translates ahead of time; an *interpreter* executes as it reads; many languages use bytecode and a JIT.

**Complexity classes:** **P** are problems solvable in polynomial time; **NP** are problems whose answer can be *checked* in polynomial time; **NP-hard** problems are at least as hard as everything in NP (the best known exact algorithms take exponential time in the worst case). Whether P = NP is open. Practical response to NP-hard problems: approximation, heuristics, or exact methods on small inputs.

**Undecidable:** the **halting problem** (will this program stop?) has no general algorithm.

**Tip:** if a problem looks like "choose a subset that satisfies a rule", suspect NP-hard and ask for the size limits; it may allow exponential or DP solutions for small n.` },
    { id: 'tradeoffs', order: 20, title: 'The trade-offs cheat table', roles: 'cs swe de ml', deeper: [['Concept index', '#/index'], ['Compare terms', '#/compare']], body: md`Most engineering decisions are trade-offs. When comparing options, name what you gain and what you pay.

| Choice | Gain | Pay |
| --- | --- | --- |
| Cache | Speed, less load on the source | Stale data, invalidation bugs, memory |
| Index | Fast reads | Slower writes, extra storage |
| Denormalize | Fast reads, simple queries | Duplicate data, harder updates |
| Replicate | Availability, read capacity | Lag, conflict handling |
| Shard | Capacity beyond one machine | Cross-shard queries, rebalancing |
| Microservices | Independent teams and scaling | Network failures, operational complexity |
| Strong consistency | Always-correct reads | Latency, lower availability under partitions |
| Eventual consistency | Availability, speed | Temporarily stale or conflicting data |
| Batch | Simple, cheap | Stale results |
| Streaming | Fresh results | Complexity, always-on cost |
| Async / queue | Decoupling, smooth bursts | Harder debugging, eventual results |
| Threads | Shared data, cheap sharing | Races and deadlocks |
| Hash map | O(1) lookup | No order, extra memory |
| Sorted structure (tree) | Order, range queries | O(log n) operations |
| Recursion | Clear code | Stack depth |
| Dynamic programming | Avoids repeated work | Memory for states |
| Complex model | Higher potential accuracy | Data hunger, cost, hard to explain |
| High recall | Few misses | More false alarms |
| Lake (raw) | Cheap, flexible | Weak governance |
| Warehouse (modelled) | Fast, trusted SQL | Upfront modelling, cost |

**Patterns for advice**
- *Reads dominate:* cache, index, denormalize, replicate.
- *Writes dominate:* batch writes, append-only logs (LSM), shard by key, queue.
- *Latency matters:* fewer round trips, CDN, cache, precompute.
- *Correctness matters:* transactions, idempotency, strong consistency.
- *Budget is tight:* start simple, measure, optimise the real bottleneck.

**Tip:** answer "which is better?" with "it depends on X, Y, Z", then pick for the stated constraints.` },
    { id: 'habits', order: 21, title: 'How to apply it: habits and interview tips', roles: 'cs swe de ml', deeper: [['Behavioral', '#/behavioral'], ['Mock interview', '#/mock'], ['Cheat sheets', '#/cheatsheets']], body: md`**A loop for any technical problem**
1. **Clarify:** restate it, ask about inputs, limits, edge cases and what "good" means.
2. **Examples:** work a small one by hand.
3. **Brute force:** say it and its cost; it gives a correct baseline.
4. **Improve:** find repeated work or structure; choose the pattern (hash map, two pointers, DP, graph search).
5. **Code:** small functions, clear names.
6. **Test:** empty input, one item, duplicates, extremes; trace through an example.
7. **Analyse:** time and space; discuss trade-offs and what you would change at scale.

**By role**
- **CS major:** fluency in structures, algorithms, OS, networks, theory; explain *why* things work.
- **Software engineer:** clean design, testing, APIs, databases, delivery, debugging.
- **Data engineer:** SQL fluency, modelling, pipelines, idempotency, quality, batch versus streaming.
- **AI/ML engineer:** statistics, evaluation, leakage, serving, monitoring, LLM application patterns (RAG, tools, evaluation).

**Debugging method:** reproduce, shrink the case, form a hypothesis, test it, fix the cause, add a test.

**Communication:** think aloud, name trade-offs, ask before assuming, say "I don't know, but I would find out by…".

**Stories:** use situation, task, action, result, then the lesson; prepare 5 stories you can bend to many questions.

**Learning plan:** read the short idea here, look up unknown words in the concept index, compare look-alike terms, then solve one practice problem. Review what you got wrong a day and a week later.

**Tip:** depth beats breadth. Be able to explain any one thing you mention two levels deeper.` }
  );
})();
