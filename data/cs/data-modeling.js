/* Offer Ready: Data modeling and warehousing (CS track, round 5). General concepts first; vendor specifics are labelled. Facts current as of late 2026. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.cs = OR.cs || [];
  OR.cs.push({
    id: 'data-modeling', order: 21, title: 'Data modeling and warehousing',
    blurb: 'OLTP vs OLAP, normalization and when to denormalize, Kimball dimensional modeling (grain, facts, dimensions, measures, star vs snowflake), keys, slowly changing dimensions with SCD2 in SQL, fact table types, conformed dimensions and the bus matrix, the date dimension, Data Vault 2.0, one big table, cloud warehouses and clustering, dbt (models, tests, incremental models, snapshots), semantic layers, and a worked modeling interview.',
    minutes: 150, tag: 'Data engineering',
    sections: [
      {
        id: 'oltp-olap',
        title: 'OLTP vs OLAP: two different jobs',
        caption: 'A common architecture separates small, correctness-critical application transactions from large analytical scans.',
        diagram: {
          title: 'Operational data flowing to analytics',
          nodes: [
            { id: 'app', label: 'Application writes', kind: 'client', detail: { why: 'User actions create small transactions such as placing an order or updating an account.' } },
            { id: 'oltp', label: 'OLTP database', kind: 'db', detail: { why: 'Normalized tables and transactions support concurrent application reads and writes.' } },
            { id: 'pipeline', label: 'Load and model', kind: 'service', detail: { why: 'A pipeline copies and transforms data, preserving the history needed for analysis.' } },
            { id: 'olap', label: 'OLAP warehouse', kind: 'db', detail: { why: 'Column-oriented and dimensional models support broad scans and business aggregates.' } },
            { id: 'reports', label: 'Analytics', kind: 'client', detail: { why: 'Reports and analysts query the modeled data without competing with live application traffic.' } }
          ],
          edges: [
            { from: 'app', to: 'oltp' },
            { from: 'oltp', to: 'pipeline' },
            { from: 'pipeline', to: 'olap' },
            { from: 'olap', to: 'reports' }
          ]
        },
        body: `
Databases serve two very different workloads, and a model that is great for one is poor for the other.

**[OLTP](https://en.wikipedia.org/wiki/Online_transaction_processing) (online transaction processing)** is the application database: place an order, update a profile, check a seat. Each query touches a handful of rows by key, many users write at once, and correctness of each transaction matters most. The DigiClips MySQL database is OLTP.

**[OLAP](https://en.wikipedia.org/wiki/Online_analytical_processing) (online analytical processing)** is analysis: "revenue by region by month for the last three years". Each query scans millions of rows but only a few columns, almost all reads, few concurrent users, and data is loaded in batches.

| | OLTP | OLAP |
|---|---|---|
| Typical query | Read or write one order by id | Aggregate all orders by month |
| Rows per query | A few | Millions to billions |
| Writes | Constant, small transactions | Bulk loads |
| Model | Normalized (3NF) | Dimensional (star schema) or wide tables |
| Storage | Row-oriented, B-tree indexes | Column-oriented, compression, partition pruning |
| Examples | PostgreSQL, MySQL, SQL Server | Snowflake, BigQuery, Redshift, Databricks SQL, Fabric Warehouse |
| History | Current state (updates overwrite) | History kept over time |

Why not just run analytics on the application database?

1. **Load:** a large scan competes with customer traffic and can slow the app.
2. **Shape:** normalized schemas need many joins for one business question, and nobody outside the dev team understands 200 tables.
3. **History:** OLTP overwrites. When a customer moves city, the old city is gone; analytics needs "where did they live when they ordered?".
4. **Integration:** analysis combines many sources (app DB, payments API, CRM, ad platforms), which no single OLTP database holds.

So data is copied (see [Data engineering fundamentals](#/cs/data-engineering)) into a **[data warehouse](https://en.wikipedia.org/wiki/Data_warehouse)**, a database designed and modelled for OLAP. *Data modeling* for analytics is the craft of designing those tables so that business questions are easy, fast and give one consistent answer.

**Column storage in one sentence:** OLAP engines store each column separately, so \`SUM(amount)\` reads just the amount column, which compresses well. Row stores keep each row together, ideal for fetching one whole order. See [Databases in depth](#/cs/databases-deep).

**HTAP** (hybrid transactional/analytical processing) systems try to serve both in one product. They exist, but in interviews the default answer is still: OLTP for the app, a separate analytical store for analytics, connected by pipelines or CDC.

**Interview trap:** "We'll just add indexes to the production DB for reports." Indexes help point lookups and narrow ranges, not full-history aggregates, and they slow down every write.

**Learn more:** [OLAP (Wikipedia)](https://en.wikipedia.org/wiki/Online_analytical_processing) · [OLTP (Wikipedia)](https://en.wikipedia.org/wiki/Online_transaction_processing)
`
      },
      {
        id: 'normalization',
        title: 'Normalization recap and when to denormalize',
        body: `
**[Normalization](https://en.wikipedia.org/wiki/Database_normalization)** organises tables so each fact is stored once, which prevents *update anomalies* (changing a value in one place but not another). The normal forms in short:

- **1NF:** each column holds one atomic value; no repeating groups (no \`phone1, phone2, phone3\`, no comma lists).
- **2NF:** 1NF, and every non-key column depends on the *whole* key (matters with composite keys). In \`order_items(order_id, product_id, product_name, qty)\`, \`product_name\` depends only on \`product_id\`, so move it to \`products\`.
- **3NF:** 2NF, and no non-key column depends on another non-key column. In \`customers(id, zip, city)\`, city depends on zip, a *transitive dependency*.
- **BCNF:** a stricter 3NF where every determinant is a candidate key. Rarely discussed outside exams.

Normalized (3NF) schemas are right for OLTP: writes are small and correct, and nothing is duplicated.

**[Denormalization](https://en.wikipedia.org/wiki/Denormalization)** deliberately stores redundant data to make reads simpler or faster. In analytics it is the norm, because:

- Data is written by controlled batch pipelines, not by thousands of users, so update anomalies are managed by the pipeline.
- Joins across many large tables cost time and confuse users; a dimension that already contains \`category\` and \`department\` avoids two joins.
- Columnar compression makes repeated values cheap: \`"Kitchen"\` repeated a million times compresses to almost nothing.

A 3NF product chain vs a denormalized dimension:

\`\`\`text
3NF (OLTP):        products(product_id, name, subcategory_id)
                   subcategories(subcategory_id, name, category_id)
                   categories(category_id, name, department_id)
                   departments(department_id, name)

Dimension (OLAP):  dim_product(product_key, product_id, name, subcategory, category, department)
\`\`\`

**When to denormalize (rules of thumb):**

- Analytical models consumed by people and BI tools: yes, flatten hierarchies into dimensions.
- Precomputed aggregates for dashboards with strict latency: yes.
- OLTP: only with evidence (a measured hot query), and with a plan to keep copies in sync (triggers, application logic or a materialized view).
- Never denormalize things that change often and must be consistent everywhere instantly (account balances) unless one process owns all writes.

**Trade-off summary:** normalization optimises *writes and consistency*; denormalization optimises *reads and simplicity*. Dimensional modeling (next sections) is a disciplined, well-tested form of denormalization.

**Interview trap:** calling a star schema "unnormalized" as if it were a mistake. Dimensions are intentionally denormalized; fact tables are actually quite normalized (narrow keys plus numbers).

**Learn more:** [Database normalization (Wikipedia)](https://en.wikipedia.org/wiki/Database_normalization) · [Denormalization (Wikipedia)](https://en.wikipedia.org/wiki/Denormalization)
`
      },
      {
        id: 'dimensional-modeling',
        title: 'Dimensional modeling: facts, dimensions and grain',
        body: `
**[Dimensional modeling](https://en.wikipedia.org/wiki/Dimensional_modeling)**, popularised by Ralph Kimball, designs analytical tables around how people ask questions: "*measure* something, *by* something". It has two kinds of tables.

- A **[fact table](https://en.wikipedia.org/wiki/Fact_table)** records measurements of a business process event: an order line, a payment, a trip. It holds foreign keys to dimensions and numeric **measures** (quantity, amount). Fact tables are long (many rows) and narrow.
- A **[dimension table](https://en.wikipedia.org/wiki/Dimension_(data_warehouse))** holds the descriptive context used to filter and group: customer, product, store, date. Dimensions are short and wide (many descriptive columns).

"Revenue by product category by month for customers in Arizona" becomes: sum a measure from the fact table, grouped and filtered by attributes from three dimensions.

**The grain** is the precise meaning of one fact row, stated in business words: "one row per order line", "one row per account per day", "one row per completed trip". Declaring the grain is the most important decision, because it fixes which dimensions and measures are legal. Mixing grains in one table (some rows per order, some per line) is the classic modeling bug: sums double count.

**[Kimball's four-step design process](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/four-4-step-design-process/):**

1. **Choose the business process** (taking orders, shipping, payments), not a department or a report.
2. **Declare the grain.** Prefer the *atomic* grain, the lowest level the source provides; you can always aggregate up, never drill below.
3. **Identify the dimensions**: everything that is true at that grain (date, customer, product, promotion, channel).
4. **Identify the facts**: the numeric measurements at that grain (quantity, unit price, discount, net amount).

\`\`\`text
fact_order_line                     grain: one row per order line
  order_id, line_number             degenerate dimension (an id with no table of its own)
  date_key        -> dim_date
  customer_key    -> dim_customer
  product_key     -> dim_product
  quantity, unit_price, discount, net_amount     measures
\`\`\`

An **order id** on a line-level fact is a *degenerate dimension*: useful for grouping lines into orders, but with no attributes worth its own table.

Low-cardinality flags and codes that do not belong to any one dimension (payment type, gift-wrap flag) can be grouped into a **junk dimension** instead of adding many tiny dimensions or cluttering the fact.

**Why this shape works:** BI tools and SQL writers learn one pattern (join the fact to its dimensions, filter, group, sum); queries are predictable for optimisers; and new dimensions or measures can be added without breaking existing queries.

**Interview trap:** starting with tables before the grain. Say the grain sentence out loud first; interviewers listen for it.

**Learn more:** [Kimball: dimensional modeling techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/) · [Dimensional modeling (Wikipedia)](https://en.wikipedia.org/wiki/Dimensional_modeling)
`
      },
      {
        id: 'measures',
        title: 'Measures: additive, semi-additive and non-additive',
        body: `
Not every number can be summed in every direction. Classifying measures stops a whole category of wrong dashboards.

- **Additive:** can be summed across *all* dimensions. Quantity sold and net amount: summing across days, stores and products all make sense.
- **Semi-additive:** can be summed across *some* dimensions but not time. Balances and inventory levels are snapshots: summing account balances across accounts on one day is valid, summing one account's balance across 30 days is nonsense. Across time you take the period-end value, or the average.
- **Non-additive:** cannot be summed at all: ratios, percentages, averages, unit prices, distinct counts. The average of daily averages is not the overall average.

The rule for non-additive measures: **store the additive parts, compute the ratio at query time.** Store \`revenue\` and \`order_count\`, compute \`revenue / order_count\` after aggregation.

Runnable in SQLite:

\`\`\`sql
CREATE TABLE fact_account_balance_daily (date_key INTEGER, account_id TEXT, balance REAL);
INSERT INTO fact_account_balance_daily VALUES
  (20261201,'A',100), (20261202,'A',120), (20261203,'A',90),
  (20261201,'B',50),  (20261202,'B',50),  (20261203,'B',70);

-- WRONG: summing a semi-additive measure over time
SELECT account_id, SUM(balance) FROM fact_account_balance_daily GROUP BY account_id;
-- A|310.0   B|170.0   (no account ever held these amounts)

-- RIGHT: period-end balance, then sum across accounts
SELECT SUM(balance) FROM fact_account_balance_daily
WHERE date_key = (SELECT MAX(date_key) FROM fact_account_balance_daily);
-- 160.0

-- RIGHT: average balance over the period
SELECT account_id, ROUND(AVG(balance), 2) FROM fact_account_balance_daily GROUP BY account_id;
-- A|103.33   B|56.67

-- Non-additive: average order value must come from additive parts
CREATE TABLE fact_order_line (order_id TEXT, net_amount REAL);
INSERT INTO fact_order_line VALUES ('O1',24),('O1',35),('O2',30),('O3',48),('O4',40);
SELECT ROUND(SUM(net_amount) / COUNT(DISTINCT order_id), 2) AS aov FROM fact_order_line;  -- 44.25 (correct)
SELECT ROUND(AVG(net_amount), 2) FROM fact_order_line;  -- 35.4 (average LINE value, a different question)
\`\`\`

The last pair is a favourite interview trap: \`AVG(net_amount)\` on a line-grain fact answers "average line value", not "average order value". Always ask at what grain an average is taken.

**Distinct counts** are non-additive too: daily active users for each day of a week cannot be summed to weekly active users, because the same person appears on several days. Compute distinct counts from the atomic data for each period, or use approximate sketches (HyperLogLog, \`APPROX_COUNT_DISTINCT\`) that can be merged.

**Where this matters in tools:** semantic layers and BI tools let you declare how a measure aggregates (sum, average, last value over time). Declaring \`balance\` as "last value over time" once prevents every dashboard author from making the mistake.

**Learn more:** [Kimball: additive, semi-additive and non-additive facts](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/) · [Fact table (Wikipedia)](https://en.wikipedia.org/wiki/Fact_table)
`
      },
      {
        id: 'star-snowflake',
        title: 'Star schema vs snowflake schema',
        body: `
A **[star schema](https://en.wikipedia.org/wiki/Star_schema)** is one fact table joined directly to denormalized dimension tables. Drawn out, the fact sits in the middle and the dimensions radiate like the points of a star. Every dimension is one join away.

A **[snowflake schema](https://en.wikipedia.org/wiki/Snowflake_schema)** normalizes the dimensions: \`dim_product\` points to \`dim_subcategory\`, which points to \`dim_category\`. The diagram branches like a snowflake. (Not to be confused with the Snowflake company.)

\`\`\`text
STAR                                     SNOWFLAKE
dim_date ----+                           dim_date ----+
dim_customer-+-- fact_order_line         dim_customer-+-- fact_order_line
dim_product -+                           dim_product -+
  (name, subcategory,                       (name, subcategory_key) -> dim_subcategory
   category, department)                                 (name, category_key) -> dim_category
\`\`\`

| | Star | Snowflake |
|---|---|---|
| Joins per query | One per dimension | More (one per hierarchy level) |
| Storage | Repeats hierarchy values (cheap with compression) | Less repetition |
| Ease for analysts and BI | Easier | Harder |
| Maintenance of a hierarchy change | Rewrite one dimension | Change one small table |
| Typical recommendation | Default for analytics | Only when a sub-dimension is large, shared or separately governed |

**Kimball's guidance** favours the star: the storage saved by snowflaking is tiny compared to the fact table, and the extra joins cost users and query planners. Power BI's modelling guidance likewise recommends star schemas for its semantic models.

**When snowflaking is reasonable:**

- A sub-dimension is shared by several dimensions (a \`geography\` table used by both customer and store).
- An outrigger is very large or changes on a different schedule.
- A tool or team needs to govern a hierarchy separately.

**Galaxy / fact constellation:** several fact tables sharing dimensions (orders and returns both use \`dim_product\` and \`dim_date\`). This is just a normal warehouse with conformed dimensions (see that section).

**Query pattern to memorise** (star join):

\`\`\`sql
-- pattern only, not SQLite-runnable on its own: the tables are created in the interview section
SELECT d.year, d.month, p.category, SUM(f.net_amount) AS revenue
FROM fact_order_line f
JOIN dim_date d    ON d.date_key = f.date_key        -- fact -> each dimension, one join each
JOIN dim_product p ON p.product_key = f.product_key
WHERE d.year = 2026                                   -- filter on dimension attributes
GROUP BY d.year, d.month, p.category;                 -- group by dimension attributes, sum the measure
\`\`\`

Modern engines also detect star joins and push dimension filters into the fact scan (sometimes called dynamic partition pruning or runtime filtering), so a filter on \`d.year\` skips fact partitions.

**Interview trap:** claiming snowflake schemas are "more efficient because normalized". In columnar warehouses the star is usually faster and simpler; the efficiency argument is about storage, which is the cheap part.

**Learn more:** [Star schema (Wikipedia)](https://en.wikipedia.org/wiki/Star_schema) · [Snowflake schema (Wikipedia)](https://en.wikipedia.org/wiki/Snowflake_schema)
`
      },
      {
        id: 'keys',
        title: 'Surrogate keys vs natural keys',
        body: `
A **[natural key](https://en.wikipedia.org/wiki/Natural_key)** (also *business key*) is an identifier that exists in the source: customer id \`C1\`, SKU \`SKU-2\`, an email, a government ID. A **[surrogate key](https://en.wikipedia.org/wiki/Surrogate_key)** is an identifier the warehouse makes up, with no business meaning: an integer sequence (\`customer_key = 1, 2, 3\`) or a hash.

Dimensional models use surrogate keys as the dimension's primary key and as the fact table's foreign keys. Reasons:

1. **History (SCD2):** one customer can have several versions over time. The natural key \`C1\` is no longer unique in \`dim_customer\`; each version needs its own key so a fact can point to the version that was true at the time.
2. **Integration:** two source systems may both use \`id = 42\` for different customers, or the same customer may have different ids in CRM and billing. The surrogate key is the warehouse's single identity.
3. **Insulation from source changes:** sources recycle ids, change formats, or migrate systems. Facts keyed on surrogates do not care.
4. **Unknown and special members:** reserve a key (often \`-1\` or \`0\`) for "unknown customer" or "not applicable", so a fact with a missing reference still joins instead of disappearing from an inner join or carrying \`NULL\`.
5. **Performance:** a small integer joins faster and compresses better than a long string (a minor point in modern columnar engines).

The dimension keeps the natural key too, as an ordinary column, for lookups and for tracing back to the source.

**Integer sequence vs hash key.** Sequences are compact but must be generated in one place, and the pipeline must look up the key when loading facts. **Hash keys** (for example MD5 or SHA-256 of the natural key plus source system) can be computed independently and in parallel by any job, which is why Data Vault and many dbt projects use them (\`dbt_utils.generate_surrogate_key\`). Costs: wider columns and a tiny collision risk.

\`\`\`py
import hashlib
def hash_key(*parts: str) -> str:
    # normalise first: trim and upper-case so ' c1 ' and 'C1' give the same key
    return hashlib.md5("||".join(p.strip().upper() for p in parts).encode()).hexdigest()

print(hash_key("crm", "C1"))
print(hash_key("crm", " c1 ") == hash_key("CRM", "C1"))   # True
\`\`\`

**Loading facts with surrogate keys** means a lookup: for each incoming order, find the \`customer_key\` whose natural key matches *and* whose validity range contains the order date (a point-in-time lookup, shown in the SCD2 and interview sections). If no match exists, use the unknown member and flag it, or create an *inferred member* (a placeholder dimension row filled in when the real data arrives).

**Common mistakes:** joining facts to dimensions on the natural key when the dimension is SCD2 (fan-out: one fact matches several versions); and using the source's auto-increment id as the warehouse key, which breaks when a second source arrives.

**Learn more:** [Surrogate key (Wikipedia)](https://en.wikipedia.org/wiki/Surrogate_key) · [Natural key (Wikipedia)](https://en.wikipedia.org/wiki/Natural_key)
`
      },
      {
        id: 'scd-types',
        title: 'Slowly changing dimensions: types 0, 1, 2, 3, 4 and 6',
        body: `
Dimension attributes change: a customer moves, a product changes category, a sales rep changes region. A **[slowly changing dimension (SCD)](https://en.wikipedia.org/wiki/Slowly_changing_dimension)** technique is a rule for what the dimension does when that happens. The choice is per attribute, driven by one question: **should past facts be reported with the old value or the new one?**

Running example: customer C1 moves from Phoenix to Mesa on 10 December.

- **Type 0, retain original:** never change the value. Used for attributes that are fixed by definition: original signup date, birth date, first acquisition channel.
- **Type 1, overwrite:** update the row in place; history is lost. All past orders now show Mesa. Use for corrections (fixing a typo) and attributes where only the current value matters.
- **Type 2, add a new row:** expire the current row and insert a new version with a new surrogate key, plus \`valid_from\`, \`valid_to\` and \`is_current\` columns. Old orders keep pointing to the Phoenix row, new orders to the Mesa row. Full history; this is the workhorse.
- **Type 3, add a column:** keep \`current_city\` and \`previous_city\` on one row. Limited history (one prior value), useful for "compare under old and new territory assignment" after a reorganisation.
- **Type 4, history table / mini-dimension:** two meanings in the literature. Wikipedia describes keeping current values in the dimension and all history in a separate history table. Kimball's type 4 is a *mini-dimension*: move rapidly changing attributes (age band, income band, loyalty tier) to a small separate dimension referenced from the fact, so the main dimension does not explode with type 2 rows.
- **Type 6, hybrid (1 + 2 + 3):** type 2 rows for history, plus a \`current_city\` column overwritten (type 1) on *all* versions. Each fact can be reported "as it was" (\`historical_city\`) or "as it is now" (\`current_city\`) without a self-join.

Kimball also names type 5 (mini-dimension plus a type 1 outrigger) and type 7 (facts carry both the surrogate key and the durable natural key, joined to current and historical views). Knowing they exist is enough for most interviews.

| Type | History kept | Fact sees | Cost |
|---|---|---|---|
| 0 | None (never changes) | Original | None |
| 1 | None | Current | Cheapest |
| 2 | Full | Value at time of event | More rows, point-in-time key lookup |
| 3 | One previous value | Both, as columns | Extra columns |
| 6 | Full + current on every row | Either | Type 2 cost + updates to all versions |

A type 2 dimension after the move:

\`\`\`text
customer_key | customer_id | city    | valid_from | valid_to   | is_current
1            | C1          | Phoenix | 2026-12-01 | 2026-12-10 | 0
3            | C1          | Mesa    | 2026-12-10 | 9999-12-31 | 1
\`\`\`

Conventions to state explicitly: \`valid_to\` is *exclusive* (a date belongs to the version where \`valid_from <= date < valid_to\`), and the current row uses a far-future date (or \`NULL\`) as \`valid_to\`. Pick one convention and test it; off-by-one overlaps double count.

**Interview trap:** applying type 2 to every column. Type 2 on a frequently changing attribute (last login time) makes the dimension grow like a fact table. Choose per attribute, and say why.

**Learn more:** [Slowly changing dimension (Wikipedia)](https://en.wikipedia.org/wiki/Slowly_changing_dimension) · [Kimball: type 2](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/)
`
      },
      {
        id: 'scd2-sql',
        title: 'Implementing SCD2 in SQL (SQLite and MERGE)',
        body: `
SCD2 load logic in words: for each staged source row, **(1)** if the key is new, insert a current version; **(2)** if the key exists and a tracked attribute changed, close the current version and insert a new one; **(3)** if nothing changed, do nothing. Step 3 is what makes the load idempotent.

**SQLite version** (two statements in one transaction, run with Python so the load can be repeated):

\`\`\`py
import sqlite3
con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE dim_customer (
  customer_key INTEGER PRIMARY KEY AUTOINCREMENT,   -- surrogate key
  customer_id  TEXT NOT NULL,                       -- natural key
  name TEXT, city TEXT, tier TEXT,
  valid_from TEXT NOT NULL,
  valid_to   TEXT NOT NULL DEFAULT '9999-12-31',
  is_current INTEGER NOT NULL DEFAULT 1);
CREATE TABLE stg_customer (customer_id TEXT, name TEXT, city TEXT, tier TEXT);
""")

def load_scd2(load_date: str) -> None:
    with con:
        # 1) close current versions whose tracked attributes changed (IS NOT = null-safe "differs")
        con.execute("""
            UPDATE dim_customer SET valid_to = ?, is_current = 0
            WHERE is_current = 1 AND EXISTS (
              SELECT 1 FROM stg_customer s
              WHERE s.customer_id = dim_customer.customer_id
                AND (s.city IS NOT dim_customer.city OR s.tier IS NOT dim_customer.tier))""", (load_date,))
        # 2) insert a current version for new keys and for keys just closed
        con.execute("""
            INSERT INTO dim_customer (customer_id, name, city, tier, valid_from)
            SELECT s.customer_id, s.name, s.city, s.tier, ? FROM stg_customer s
            WHERE NOT EXISTS (SELECT 1 FROM dim_customer d
                              WHERE d.customer_id = s.customer_id AND d.is_current = 1)""", (load_date,))

con.executescript("INSERT INTO stg_customer VALUES ('C1','Ana','Phoenix','silver'), ('C2','Ben','Tempe','gold');")
load_scd2("2026-12-01")
con.executescript("""DELETE FROM stg_customer;
INSERT INTO stg_customer VALUES ('C1','Ana','Mesa','silver'), ('C2','Ben','Tempe','gold'), ('C3','Cy','Tucson','bronze');""")
load_scd2("2026-12-10")
load_scd2("2026-12-10")          # rerun: no changes, no new rows
for row in con.execute("SELECT * FROM dim_customer ORDER BY customer_id, valid_from"):
    print(row)
# (1, 'C1', 'Ana', 'Phoenix', 'silver', '2026-12-01', '2026-12-10', 0)
# (3, 'C1', 'Ana', 'Mesa', 'silver', '2026-12-10', '9999-12-31', 1)
# (2, 'C2', 'Ben', 'Tempe', 'gold', '2026-12-01', '9999-12-31', 1)
# (4, 'C3', 'Cy', 'Tucson', 'bronze', '2026-12-10', '9999-12-31', 1)

# point-in-time lookup used when loading facts
print(con.execute("""SELECT customer_key FROM dim_customer
    WHERE customer_id = 'C1' AND '2026-12-05' >= valid_from AND '2026-12-05' < valid_to""").fetchone())  # (1,)
\`\`\`

The order matters: closing first means step 2's \`NOT EXISTS ... is_current = 1\` sees changed keys as "no current version" and inserts them.

**MERGE version.** One MERGE cannot both update the old row and insert the new row for the *same* source row, so the standard trick feeds changed rows in twice: once with their key (to close the old version) and once with a \`NULL\` merge key (which never matches, so it is inserted):

\`\`\`sql
-- Snowflake / Databricks SQL (not SQLite); customer_key generated by an identity column
MERGE INTO dim_customer AS d
USING (
  SELECT s.customer_id AS merge_key, s.* FROM stg_customer s
  UNION ALL
  SELECT NULL AS merge_key, s.* FROM stg_customer s
  JOIN dim_customer cur ON cur.customer_id = s.customer_id AND cur.is_current
  WHERE s.city IS DISTINCT FROM cur.city OR s.tier IS DISTINCT FROM cur.tier
) AS src
ON d.customer_id = src.merge_key AND d.is_current
WHEN MATCHED AND (d.city IS DISTINCT FROM src.city OR d.tier IS DISTINCT FROM src.tier) THEN
  UPDATE SET valid_to = CURRENT_DATE, is_current = FALSE
WHEN NOT MATCHED THEN
  INSERT (customer_id, name, city, tier, valid_from, valid_to, is_current)
  VALUES (src.customer_id, src.name, src.city, src.tier, CURRENT_DATE, DATE '9999-12-31', TRUE);
\`\`\`

Brand-new keys come through the first branch, do not match, and are inserted. Changed keys match (closed) and their \`NULL\`-key copy is inserted. Unchanged keys match but fail the change condition, so nothing happens.

**Shortcuts in real tools:** dbt *snapshots* generate this logic for you (dbt section), and Databricks Lakeflow pipelines offer \`AUTO CDC ... STORED AS SCD TYPE 2\` (formerly \`APPLY CHANGES\`).

**Bugs to test for:** comparing with \`<>\` (misses changes to or from \`NULL\`; use \`IS DISTINCT FROM\`, or \`IS NOT\` in SQLite); duplicate keys in staging (two new versions in one run); late-arriving changes older than the current version; and overlapping validity ranges. A good test: for each natural key, exactly one row has \`is_current = 1\`.

**Learn more:** [Snowflake MERGE](https://docs.snowflake.com/en/sql-reference/sql/merge) · [Databricks AUTO CDC](https://docs.databricks.com/aws/en/ldp/cdc) · [dbt snapshots](https://docs.getdbt.com/docs/build/snapshots)
`
      },
      {
        id: 'fact-types',
        title: 'Fact table types: transaction, periodic snapshot, accumulating snapshot, factless',
        body: `
Kimball identifies a small set of fact table types. Each answers a different kind of question, and picking the wrong one makes common questions painful.

**1. Transaction fact.** One row per event at the moment it happens: an order line, a payment, a click. Rows are inserted and never updated. Measures are usually additive. The most common and most flexible type. Example grain: "one row per order line".

**2. Periodic snapshot fact.** One row per entity per period, recording its state at the end of the period, whether or not anything happened: account balance per account per day, inventory on hand per product per store per week. Dense and predictable. Measures are typically semi-additive (see the measures section). Answers "what was the level at time T?" without replaying every transaction.

**3. Accumulating snapshot fact.** One row per instance of a process with a clear start and end and known milestones, such as an order moving through placed, paid, shipped, delivered. The row is **updated** as each milestone happens, with one date column per milestone and lag measures between them. Answers "how long does each step take?" and "what is stuck?".

**4. Factless fact.** A fact table with keys but no numeric measures. It records that something happened (student attended class, a promotion covered a product on a day). Counting rows is the measure. A *coverage* factless table also enables "what did **not** happen" questions: products on promotion that did not sell.

Runnable examples of types 3 and 4:

\`\`\`sql
-- accumulating snapshot: one row per order, updated at each milestone
CREATE TABLE fact_order_fulfillment (
  order_id TEXT PRIMARY KEY, ordered_date TEXT, paid_date TEXT, shipped_date TEXT, delivered_date TEXT);
INSERT INTO fact_order_fulfillment (order_id, ordered_date) VALUES ('O1', '2026-12-05');
UPDATE fact_order_fulfillment SET paid_date      = '2026-12-05' WHERE order_id = 'O1';
UPDATE fact_order_fulfillment SET shipped_date   = '2026-12-07' WHERE order_id = 'O1';
UPDATE fact_order_fulfillment SET delivered_date = '2026-12-10' WHERE order_id = 'O1';
SELECT order_id,
       julianday(shipped_date)   - julianday(ordered_date) AS days_to_ship,
       julianday(delivered_date) - julianday(ordered_date) AS days_to_deliver
FROM fact_order_fulfillment;
-- O1|2.0|5.0

-- factless coverage: which promoted products did not sell that day?
CREATE TABLE dim_product (product_key INTEGER PRIMARY KEY, name TEXT);
INSERT INTO dim_product VALUES (1,'Mug'), (2,'Kettle'), (3,'Lamp');
CREATE TABLE fact_sales (date_key INTEGER, product_key INTEGER, quantity INTEGER);
INSERT INTO fact_sales VALUES (20261212, 2, 1), (20261213, 3, 1);
CREATE TABLE fact_promotion_coverage (date_key INTEGER, product_key INTEGER);
INSERT INTO fact_promotion_coverage VALUES (20261212, 2), (20261212, 3);
SELECT pc.date_key, p.name
FROM fact_promotion_coverage pc JOIN dim_product p USING (product_key)
WHERE NOT EXISTS (SELECT 1 FROM fact_sales f
                  WHERE f.date_key = pc.date_key AND f.product_key = pc.product_key);
-- 20261212|Lamp
\`\`\`

| Type | Grain | Rows updated? | Typical question |
|---|---|---|---|
| Transaction | One event | No | How much did we sell? |
| Periodic snapshot | Entity per period | No (new rows each period) | What was the balance on day X? |
| Accumulating snapshot | One process instance | Yes, per milestone | How long from order to delivery? |
| Factless | An event or coverage, no measures | No | Who attended? What did not sell? |

Real warehouses often have several types for one process: a transaction fact for order lines and an accumulating snapshot for fulfillment, sharing dimensions.

**Interview trap:** answering "how long does shipping take on average?" with a self-join over an event log every time. An accumulating snapshot (or a derived model) makes that a one-table query. Conversely, do not use an accumulating snapshot for processes without a fixed set of milestones.

**Learn more:** [Kimball techniques: fact table types](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/) · [Fact table (Wikipedia)](https://en.wikipedia.org/wiki/Fact_table)
`
      },
      {
        id: 'conformed-bus',
        title: 'Conformed dimensions and the bus matrix',
        body: `
A company has many business processes: orders, returns, shipments, web sessions, support tickets. Each gets its own fact table. The question is how to make them **work together**, so that "revenue per web session by product category" combines two fact tables and gets a consistent answer.

A **conformed dimension** is a dimension shared, with identical keys, attribute names and values, by every fact table that uses it. If orders and returns both use the same \`dim_product\` and the same \`dim_date\`, you can put "units sold" and "units returned" side by side by category and month, and the categories mean the same thing in both.

Without conformance, each team builds its own product table: one says "Kitchen", another "Kitchenware", a third has a different category tree. Results disagree, meetings turn into arguing about whose number is right, and cross-process analysis is impossible.

**Drilling across** is the technique for combining facts: aggregate each fact table separately to the shared dimension grain, then join the results on the conformed attributes. Never join two fact tables row to row (that fans out and multiplies measures).

\`\`\`sql
CREATE TABLE fact_sales   (month TEXT, category TEXT, units INTEGER);
CREATE TABLE fact_returns (month TEXT, category TEXT, units INTEGER);
INSERT INTO fact_sales   VALUES ('2026-12','Kitchen',7), ('2026-12','Kitchen',3), ('2026-12','Home',2);
INSERT INTO fact_returns VALUES ('2026-12','Kitchen',1);
-- drill across: aggregate each fact first, then join on conformed attributes
WITH s AS (SELECT month, category, SUM(units) AS sold     FROM fact_sales   GROUP BY 1, 2),
     r AS (SELECT month, category, SUM(units) AS returned FROM fact_returns GROUP BY 1, 2)
SELECT s.month, s.category, s.sold, COALESCE(r.returned, 0) AS returned,
       ROUND(1.0 * COALESCE(r.returned, 0) / s.sold, 3) AS return_rate
FROM s LEFT JOIN r USING (month, category) ORDER BY s.category;
-- 2026-12|Home|2|0|0.0
-- 2026-12|Kitchen|10|1|0.1
\`\`\`

(A real model would use a full outer join, so categories with returns but no sales still appear.)

**The [enterprise data warehouse bus matrix](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/enterprise-data-warehouse-bus-matrix/)** is a planning grid: business processes as rows, dimensions as columns, an X where a process uses a dimension.

\`\`\`text
                    Date  Customer  Product  Store  Promotion  Carrier
Orders               X       X         X       X        X
Returns              X       X         X       X
Shipments            X       X         X                         X
Inventory snapshot   X                 X       X
Web sessions         X       X         X
\`\`\`

Reading down a column shows which teams must agree on a dimension (Product is used by four processes, so it must be conformed first). Reading across a row is the design checklist for one fact table. The matrix also sequences a project: build one process at a time, but always reuse conformed dimensions, which is Kimball's answer to the "one giant project vs department silos" problem.

**Shrunken (rollup) dimensions** are conformed subsets: a \`dim_month\` derived from \`dim_date\`, or \`dim_category\` from \`dim_product\`, used by facts at a coarser grain (a monthly budget fact). They conform because they are derived from the same source, not re-invented.

**Interview trap:** joining \`fact_orders\` directly to \`fact_returns\` on \`product_key\` and summing. Each sale row matches every return row for that product, multiplying both sums. Aggregate, then join.

**Learn more:** [Kimball: the bus matrix](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/enterprise-data-warehouse-bus-matrix/) · [Dimension (data warehouse), Wikipedia](https://en.wikipedia.org/wiki/Dimension_(data_warehouse))
`
      },
      {
        id: 'date-dimension',
        title: 'The date dimension',
        body: `
Almost every fact table has at least one date, and almost every analytical question filters or groups by time. The **date dimension** is a table with one row per calendar day and many precomputed attributes: year, quarter, month name, week of year, day of week, weekend flag, holiday flag, fiscal period, "is last day of month".

**Why not just use the date column with SQL functions?**

- **Business calendars are not computable:** fiscal years that start in July, retail 4-4-5 calendars, company holidays, "selling days", promotion seasons. They live as columns that someone maintains.
- **Consistency:** everyone uses the same definition of "week" (ISO weeks start Monday; US conventions often Sunday) instead of each analyst writing their own expression.
- **Usability:** BI users drag \`month_name\` and \`is_weekend\` onto a chart; no function needed.
- **Completeness:** joining to a full calendar exposes days with zero sales (a left join from the date dimension), which a fact table alone cannot show.

The key is commonly a **smart integer** \`YYYYMMDD\` (20261215): readable, sortable, and easy for partitioning. This is the main exception to "surrogate keys have no meaning", and Kimball accepts it for dates. Include a special row (for example key \`0\` or \`-1\`) for "unknown date".

Generating one in SQLite with a [recursive CTE](https://www.sqlite.org/lang_with.html):

\`\`\`sql
CREATE TABLE dim_date AS
WITH RECURSIVE d(day) AS (
  SELECT date('2026-12-01')
  UNION ALL
  SELECT date(day, '+1 day') FROM d WHERE day < '2026-12-31'
)
SELECT CAST(strftime('%Y%m%d', day) AS INTEGER) AS date_key,
       day                                       AS full_date,
       CAST(strftime('%Y', day) AS INTEGER)      AS year,
       CAST(strftime('%m', day) AS INTEGER)      AS month,
       CAST(strftime('%d', day) AS INTEGER)      AS day_of_month,
       CASE strftime('%w', day) WHEN '0' THEN 'Sun' WHEN '1' THEN 'Mon' WHEN '2' THEN 'Tue'
            WHEN '3' THEN 'Wed' WHEN '4' THEN 'Thu' WHEN '5' THEN 'Fri' ELSE 'Sat' END AS day_name,
       strftime('%w', day) IN ('0', '6')         AS is_weekend
FROM d;

SELECT COUNT(*), MIN(date_key), MAX(date_key), SUM(is_weekend) FROM dim_date;   -- 31|20261201|20261231|8
SELECT * FROM dim_date WHERE date_key IN (20261215, 20261219);
-- 20261215|2026-12-15|2026|12|15|Tue|0
-- 20261219|2026-12-19|2026|12|19|Sat|1
\`\`\`

In production you generate many years ahead (and back), and add fiscal and holiday columns from a maintained calendar. In dbt, the \`dbt_utils.date_spine\` macro generates the day list, and the dbt Semantic Layer requires a similar *time spine* model.

**Related ideas:**

- **Time-of-day dimension:** if you need hour or minute analysis, keep it separate from the date dimension (1,440 minute rows instead of multiplying every day by 1,440).
- **Role-playing dimensions:** one physical \`dim_date\` used several times by one fact (order date, ship date, delivery date), each join with its own alias or view.
- **Time zones:** decide whether \`date_key\` is the UTC date or the local business date. An order at 11 p.m. in Arizona on 14 December is already 15 December in UTC. Store the timestamp in UTC and derive the business date explicitly.

**Interview trap:** grouping sales by date and reporting "no sales on Christmas" by simply not showing the row. Left join from the date dimension to show zeros.

**Learn more:** [SQLite WITH clause (recursive CTEs)](https://www.sqlite.org/lang_with.html) · [dbt MetricFlow time spine](https://docs.getdbt.com/docs/build/metricflow-time-spine)
`
      },
      {
        id: 'data-vault',
        title: 'Data Vault 2.0 basics: hubs, links, satellites',
        body: `
**[Data Vault](https://en.wikipedia.org/wiki/Data_vault_modeling)** is a modeling method, created by Dan Linstedt, for the *integration* layer of an enterprise warehouse: the place where many sources are combined with full history and auditability. Data Vault 2.0 added hash keys, loading standards and methodology. It is not a replacement for star schemas; stars (*information marts*) are usually built on top of the vault for reporting.

Three table types:

- **Hub:** one row per unique **business key** (customer number, order number, product SKU). Columns: hash key of the business key, the business key, load date, record source. Hubs never change once a key is inserted.
- **Link:** one row per unique **relationship** between hubs (customer placed order, order contains product). Columns: link hash key, the hub hash keys, load date, record source. Many-to-many by design, so relationship cardinality changes in the source do not break the model.
- **Satellite:** the **descriptive attributes** and their history, attached to one hub or link. Columns: parent hash key, load date, a *hashdiff* (hash of all attribute values, used to detect change cheaply), record source, then the attributes. A new row is inserted only when the hashdiff changes. Satellites are often split by source or by rate of change.

\`\`\`py
import hashlib, sqlite3
h = lambda *p: hashlib.md5("||".join(str(x).strip().upper() for x in p).encode()).hexdigest()

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE hub_customer (customer_hk TEXT PRIMARY KEY, customer_id TEXT, load_dts TEXT, record_source TEXT);
CREATE TABLE sat_customer_details (customer_hk TEXT, load_dts TEXT, hashdiff TEXT, record_source TEXT,
                                   name TEXT, city TEXT, PRIMARY KEY (customer_hk, load_dts));
""")

def load(customer_id, name, city, load_dts):
    hk, diff = h(customer_id), h(name, city)
    with con:
        con.execute("INSERT OR IGNORE INTO hub_customer VALUES (?,?,?,?)", (hk, customer_id, load_dts, "crm"))
        latest = con.execute("""SELECT hashdiff FROM sat_customer_details WHERE customer_hk = ?
                                ORDER BY load_dts DESC LIMIT 1""", (hk,)).fetchone()
        if latest is None or latest[0] != diff:   # insert-only: new row only when attributes changed
            con.execute("INSERT INTO sat_customer_details VALUES (?,?,?,?,?,?)", (hk, load_dts, diff, "crm", name, city))

load("C1", "Ana", "Phoenix", "2026-12-01")
load("C1", "Ana", "Phoenix", "2026-12-05")   # no change: nothing inserted
load("C1", "Ana", "Mesa",    "2026-12-10")
print(con.execute("SELECT COUNT(*) FROM hub_customer").fetchone())                       # (1,)
print(con.execute("SELECT load_dts, city FROM sat_customer_details ORDER BY load_dts").fetchall())
# [('2026-12-01', 'Phoenix'), ('2026-12-10', 'Mesa')]
\`\`\`

**Strengths:**

- **Insert-only and auditable:** nothing is updated or deleted, every row says where and when it came from.
- **Parallel loading:** hash keys are computed from business keys, so hubs, links and satellites load independently without lookups.
- **Resilient to change:** a new source adds new satellites; a new relationship adds a link; existing tables are untouched.

**Weaknesses:** many more tables and joins; not directly usable by analysts (you must build marts); more design discipline and tooling (dbt packages such as AutomateDV help). For a small company with three sources, a Kimball star on a staging layer is usually simpler.

Data Vault also separates the *raw vault* (source data, hard rules only, such as type conversions) from the *business vault* (derived tables applying business rules).

**Interview angle:** you are unlikely to design a full vault in an interview, but be able to say what hubs, links and satellites hold, why hash keys enable parallel loads, and when you would choose Kimball instead.

**Learn more:** [Data vault modeling (Wikipedia)](https://en.wikipedia.org/wiki/Data_vault_modeling) · [Kimball techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/)
`
      },
      {
        id: 'obt',
        title: 'One big table and wide tables',
        body: `
**One big table (OBT)** is a fully denormalized model: the fact and all the dimension attributes users need are pre-joined into one wide table, often with hundreds of columns. Example: \`orders_wide\` with one row per order line plus customer name, city, tier, product name, category, order date, month, weekday, and so on.

Why it became popular in cloud warehouses:

- **Columnar storage makes width cheap.** A query reading 4 of 300 columns reads only those 4. Repeated values (city names) compress extremely well.
- **No joins at query time.** Simpler for analysts, BI tools, notebooks and ML feature extraction; predictable performance.
- **Self-service:** one table to document and point people at.

\`\`\`sql
CREATE TABLE dim_customer (customer_key INTEGER PRIMARY KEY, customer_id TEXT, city TEXT);
CREATE TABLE dim_product  (product_key  INTEGER PRIMARY KEY, name TEXT, category TEXT);
CREATE TABLE fact_order_line (order_id TEXT, customer_key INTEGER, product_key INTEGER, date_key INTEGER, net_amount REAL);
INSERT INTO dim_customer VALUES (1,'C1','Phoenix'), (2,'C2','Tempe');
INSERT INTO dim_product  VALUES (1,'Mug','Kitchen'), (3,'Lamp','Home');
INSERT INTO fact_order_line VALUES ('O1',1,1,20261204,24), ('O1',1,3,20261204,35), ('O3',2,1,20261211,48);

-- build the wide table FROM the star (the star stays the source of truth)
CREATE TABLE orders_wide AS
SELECT f.order_id, f.date_key, c.customer_id, c.city, p.name AS product_name, p.category, f.net_amount
FROM fact_order_line f
JOIN dim_customer c ON c.customer_key = f.customer_key
JOIN dim_product  p ON p.product_key  = f.product_key;

SELECT city, category, SUM(net_amount) FROM orders_wide GROUP BY city, category ORDER BY city, category;
-- Phoenix|Home|35.0
-- Phoenix|Kitchen|24.0
-- Tempe|Kitchen|48.0
\`\`\`

**Costs and risks:**

- **Dimension changes mean rewrites.** If a product is re-categorised (type 1), every row containing it must be rebuilt. A star updates one dimension row.
- **History semantics are frozen in:** the wide table contains whichever version of attributes you joined at build time. Decide whether it should be "as of the event" (join SCD2 by surrogate key) or "as of now" (join current rows), and document it.
- **Grain discipline is harder:** adding an order-level measure (shipping fee) to a line-level wide table repeats it on every line, so summing it overcounts. Put it on one line only, or keep a separate order-grain table.
- **Sprawl:** teams create \`orders_wide_v2\`, \`orders_wide_marketing\`, with drifting definitions.

**The common modern pattern (rule of thumb):** model a clean star (or a staging + intermediate layer) as the governed core, then publish wide tables as *marts* for specific consumers, built from that core by dbt or views. You get conformed definitions and convenient consumption. Semantic layers (later section) are another way to give users "one table" convenience while keeping a star underneath.

**Interview answer template:** "For a small team with one main use case and a columnar warehouse, I'd happily publish a wide table, but I'd build it from conformed dimensions and facts so definitions don't drift, and I'd watch for repeated measures at the wrong grain."

**Learn more:** [Column-oriented DBMS (Wikipedia)](https://en.wikipedia.org/wiki/Column-oriented_DBMS) · [dbt: how we structure projects](https://docs.getdbt.com/best-practices/how-we-structure/1-guide-overview)
`
      },
      {
        id: 'cloud-warehouses',
        title: 'Modern cloud warehouses: columnar, storage/compute split, clustering',
        body: `
The cloud warehouses you will meet (as of late 2026) share a design: **columnar storage, compression, massively parallel processing (MPP), and separation of storage and compute**. *MPP* means a query is split across many nodes that each scan a slice of the data in parallel. *Separation of storage and compute* means data sits in cheap durable object storage while compute clusters start, resize and stop independently, so you pay for compute only while it runs and different teams can use separate compute on the same data.

| Warehouse | Notes (as of late 2026) |
|---|---|
| [Snowflake](https://docs.snowflake.com/en/user-guide/intro-key-concepts) | Virtual warehouses (compute) over shared storage; data in *micro-partitions* of 50-500 MB uncompressed with per-column min/max metadata; optional clustering keys; runs on AWS, Azure and GCP; can manage Iceberg tables |
| [BigQuery](https://docs.cloud.google.com/bigquery/docs/introduction) | Serverless (no cluster to size); billed by data scanned or by reserved capacity; table partitioning plus clustering |
| [Amazon Redshift](https://docs.aws.amazon.com/redshift/latest/mgmt/welcome.html) | Provisioned clusters (RA3 nodes with managed storage) or Redshift Serverless; distribution styles and sort keys |
| [Databricks SQL](https://docs.databricks.com/aws/en/sql/) | SQL warehouses over Delta tables in your object storage, governed by Unity Catalog; liquid clustering |
| [Fabric Warehouse](https://learn.microsoft.com/en-us/fabric/data-warehouse/data-warehousing) | T-SQL warehouse in Microsoft Fabric; tables stored as Delta Parquet in OneLake, readable by other Fabric engines |

**Physical design knobs** (the warehouse equivalents of indexes):

- **Partitioning** splits a table by a column (usually a date) so filters skip whole partitions (BigQuery partitioned tables; Delta/Iceberg partitions).
- **Clustering / sort keys** co-locate rows with similar values so min/max metadata lets the engine skip blocks: Snowflake clustering keys, [BigQuery clustered tables](https://docs.cloud.google.com/bigquery/docs/clustered-tables), Redshift sort keys, Databricks liquid clustering.
- **Distribution** (Redshift) decides which node holds which rows: \`KEY\` distribution co-locates rows with the same join key so joins avoid moving data; \`ALL\` copies small dimensions to every node; \`AUTO\` lets Redshift choose.

\`\`\`sql
-- vendor DDL, not SQLite
-- BigQuery
CREATE TABLE shop.fact_order_line (order_id STRING, order_ts TIMESTAMP, customer_key INT64, net_amount NUMERIC)
PARTITION BY DATE(order_ts) CLUSTER BY customer_key;
-- Snowflake
ALTER TABLE fact_order_line CLUSTER BY (order_date);
-- Redshift
CREATE TABLE fact_order_line (order_id VARCHAR(20), order_date DATE, customer_key INT, net_amount DECIMAL(12,2))
DISTKEY (customer_key) SORTKEY (order_date);
-- Databricks SQL (Delta)
CREATE TABLE fact_order_line (order_id STRING, order_date DATE, customer_key BIGINT, net_amount DECIMAL(12,2))
CLUSTER BY (order_date, customer_key);
\`\`\`

**How to choose clustering columns (rule of thumb):** the columns most often used in filters and joins of large tables, roughly most-selective-filter first; date almost always. Small tables do not need it; clustering costs background compute to maintain.

**Cost habits** that interviewers like to hear: select only needed columns (\`SELECT *\` scans every column, which on BigQuery's on-demand pricing is billed by bytes scanned), filter on the partition column, auto-suspend idle compute, materialise expensive repeated aggregations, and watch for exploding joins.

**What modeling still matters for:** the engine makes scans fast, but it cannot fix a wrong grain, a fan-out join, or two teams' conflicting definitions of revenue. Fast wrong answers are still wrong.

**Interview trap:** "Warehouses don't need modeling anymore because compute is cheap." Compute is elastic, not free, and modeling is mostly about correctness and shared meaning.

**Learn more:** [Snowflake micro-partitions and clustering](https://docs.snowflake.com/en/user-guide/tables-clustering-micropartitions) · [Redshift distribution styles](https://docs.aws.amazon.com/redshift/latest/dg/t_Distributing_data.html) · [Databricks liquid clustering](https://docs.databricks.com/aws/en/tables/clustering)
`
      },
      {
        id: 'dbt',
        title: 'dbt: models, ref(), sources, tests and layers',
        body: `
**dbt** (data build tool) is the standard way to manage the T in ELT. You write each transformation as a SQL \`SELECT\` statement in a file; dbt turns it into a table or view in your warehouse, works out the order to build everything, runs tests and generates documentation and lineage. It exists as open-source **dbt Core** (a command-line tool) and the hosted **dbt platform** (formerly dbt Cloud).

**Core concepts:**

- **[Model](https://docs.getdbt.com/docs/build/models):** one \`.sql\` file containing one \`SELECT\`. The file name becomes the table or view name.
- **Materialization:** how the model is built: \`view\`, \`table\`, \`incremental\` (next section), \`ephemeral\` (inlined as a CTE), or \`materialized_view\` on supported warehouses.
- **[ref()](https://docs.getdbt.com/reference/dbt-jinja-functions/ref):** \`{{ ref('stg_orders') }}\` refers to another model. dbt replaces it with the right schema and table name for the current environment (dev or prod) *and* records the dependency, so it can build models in DAG order and draw lineage.
- **[source()](https://docs.getdbt.com/docs/build/sources):** \`{{ source('shop', 'orders') }}\` refers to raw tables loaded by your ingestion tool, declared in YAML. Sources can have **freshness** checks (warn if the newest \`loaded_at\` is older than N hours).
- **[Data tests](https://docs.getdbt.com/docs/build/data-tests):** assertions that return failing rows. Generic tests are declared in YAML: \`unique\`, \`not_null\`, \`accepted_values\`, \`relationships\`. Singular tests are custom SQL files. Since dbt 1.8 there are also **[unit tests](https://docs.getdbt.com/docs/build/unit-tests)** that check a model's logic against small fixed inputs.
- **Jinja and macros:** templating for reusable SQL snippets; packages such as \`dbt_utils\` provide common macros.

\`\`\`sql
-- models/staging/stg_orders.sql (dbt Jinja SQL, not SQLite)
with source as (
    select * from {{ source('shop', 'orders') }}
)
select
    id                      as order_id,
    customer_id,
    cast(amount_cents as numeric) / 100 as amount_usd,
    lower(status)           as status,
    created_at              as ordered_at
from source
\`\`\`

\`\`\`yaml
# models/staging/_stg_shop.yml
models:
  - name: stg_orders
    columns:
      - name: order_id
        data_tests: [unique, not_null]
      - name: status
        data_tests:
          - accepted_values:
              arguments:
                values: ['placed', 'paid', 'shipped', 'returned']
      - name: customer_id
        data_tests:
          - relationships:
              arguments:
                to: ref('stg_customers')
                field: customer_id
\`\`\`

(Older projects write the test arguments without the \`arguments:\` wrapper and use \`tests:\` instead of \`data_tests:\`; check the version your project runs.)

**The recommended layers** ([dbt's structure guide](https://docs.getdbt.com/best-practices/how-we-structure/1-guide-overview)):

1. **Staging** (\`stg_\`): one model per source table; rename, cast, light cleaning; no joins. Usually views.
2. **Intermediate** (\`int_\`): reusable building blocks: joins, deduplication, pivots. Not exposed to end users.
3. **Marts** (\`fct_\`, \`dim_\`): business-facing facts and dimensions (or wide tables), organised by business area.

This is the medallion idea expressed in dbt vocabulary. See [Data engineering fundamentals](#/cs/data-engineering).

**Commands to know:** \`dbt run\` (build models), \`dbt test\`, \`dbt build\` (run, test, snapshot and seed in DAG order, stopping downstream of failures), \`dbt run --select stg_orders+\` (a model and everything downstream), \`dbt docs generate\`.

**Interview trap:** hardcoding \`analytics.prod.stg_orders\` instead of \`ref()\`. That breaks dev/prod separation and hides the dependency from dbt's DAG, so models may build in the wrong order.

**Learn more:** [dbt models](https://docs.getdbt.com/docs/build/models) · [dbt ref()](https://docs.getdbt.com/reference/dbt-jinja-functions/ref) · [dbt data tests](https://docs.getdbt.com/docs/build/data-tests)
`
      },
      {
        id: 'dbt-incremental-snapshots',
        title: 'dbt incremental models and snapshots (SCD2)',
        body: `
**[Incremental models](https://docs.getdbt.com/docs/build/incremental-models)** solve "rebuilding this 2-billion-row table every hour is too slow". The first run builds the table fully; later runs process only new or changed rows and merge them in.

\`\`\`sql
-- models/marts/fct_events.sql (dbt Jinja SQL, not SQLite)
{{ config(materialized='incremental', unique_key='event_id', incremental_strategy='merge') }}

select event_id, user_id, event_type, event_ts
from {{ ref('stg_events') }}

{% if is_incremental() %}
  -- only on incremental runs: rows newer than what the table already has,
  -- minus a small overlap to catch late arrivals (unique_key makes the overlap harmless)
  where event_ts >= (select max(event_ts) from {{ this }}) - interval '3 hours'
{% endif %}
\`\`\`

- \`is_incremental()\` is true only when the table already exists, it is configured incremental, and you did not pass \`--full-refresh\`.
- \`{{ this }}\` refers to the model's own existing table.
- **Strategies** (availability depends on the warehouse adapter): \`append\` (just insert; duplicates possible), \`merge\` (upsert on \`unique_key\`), \`delete+insert\`, \`insert_overwrite\` (replace whole partitions), and \`microbatch\` (dbt splits the work into time batches by an event-time column, which also makes backfills of a date range straightforward).
- \`dbt run --full-refresh --select fct_events\` drops and rebuilds from scratch, needed after logic changes that affect old rows.

The trade-off is the same as any incremental load (see [Data engineering fundamentals](#/cs/data-engineering)): faster and cheaper, but late data, deletes and logic changes need explicit handling.

**[Snapshots](https://docs.getdbt.com/docs/build/snapshots)** are dbt's built-in **SCD type 2**. Point a snapshot at a mutable source table; each time it runs, dbt compares the current source rows to what it captured before and, for changed rows, closes the old version and inserts a new one. Since dbt 1.9 snapshots are configured in YAML:

\`\`\`yaml
# snapshots/customers_snapshot.yml
snapshots:
  - name: customers_snapshot
    relation: source('shop', 'customers')
    config:
      unique_key: id
      strategy: timestamp          # or: check, with check_cols: [city, tier]
      updated_at: updated_at
      hard_deletes: invalidate     # close the current version when the source row disappears
\`\`\`

dbt adds metadata columns: \`dbt_valid_from\`, \`dbt_valid_to\` (\`NULL\` for the current version unless you set \`dbt_valid_to_current\`), \`dbt_scd_id\` and \`dbt_updated_at\`. Strategies:

- **timestamp** (recommended): a row changed if its \`updated_at\` increased. Needs a reliable \`updated_at\`.
- **check**: a row changed if any listed column's value differs. Use when there is no trustworthy timestamp.

Important limits: a snapshot sees only the state at each run, so if a row changes three times between two runs, you capture only the last state; run snapshots at least as often as the history you need, or use CDC for every change. And a snapshot is *raw history*: build your \`dim_customer\` model on top of it (rename columns, add a surrogate key, set the far-future end date).

**Interview trap:** writing an incremental model whose filter uses \`current_date\`. Reruns and backfills then select the wrong rows. Filter relative to \`{{ this }}\` or use \`microbatch\` with an event-time column.

**Learn more:** [dbt incremental models](https://docs.getdbt.com/docs/build/incremental-models) · [dbt snapshots](https://docs.getdbt.com/docs/build/snapshots)
`
      },
      {
        id: 'semantic-layer',
        title: 'The semantic layer and metrics',
        body: `
Even with a clean star schema, "revenue" can be computed many ways: gross or net of refunds, including tax or not, by order date or ship date. If every dashboard writes its own SQL, the CEO's dashboard and the finance report disagree. A **semantic layer** defines business metrics and the dimensions they can be sliced by **once**, in code, and every tool asks the semantic layer instead of writing raw SQL.

What a semantic layer holds:

- **Entities and relationships:** how tables join (orders to customers on \`customer_id\`), so tools generate correct joins.
- **Dimensions:** attributes to group and filter by, including time with granularities (day, week, month).
- **Measures:** aggregations over columns (\`sum(net_amount)\`, \`count_distinct(customer_id)\`), with their aggregation behaviour.
- **Metrics:** named business definitions built on measures: simple (revenue), ratio (average order value = revenue / orders), cumulative (running total), derived (revenue minus refunds), and conversion metrics.

Example in the [dbt Semantic Layer](https://docs.getdbt.com/docs/use-dbt-semantic-layer/dbt-sl) (powered by MetricFlow), simplified:

\`\`\`yaml
semantic_models:
  - name: orders
    model: ref('fct_order_line')
    defaults: { agg_time_dimension: ordered_at }
    entities:
      - { name: order_line, type: primary, expr: "order_id || '-' || line_number" }
      - { name: customer, type: foreign, expr: customer_key }
    dimensions:
      - { name: ordered_at, type: time, type_params: { time_granularity: day } }
    measures:
      - { name: revenue, agg: sum, expr: net_amount }
      - { name: order_count, agg: count_distinct, expr: order_id }
metrics:
  - name: average_order_value
    label: Average order value
    type: ratio
    type_params: { numerator: revenue, denominator: order_count }
\`\`\`

A user (or BI tool, or AI assistant) then asks for "average_order_value by customer city by month", and the semantic layer generates the SQL with the right joins and computes the ratio *after* aggregation (the non-additive rule from the measures section, enforced for everyone).

**Other semantic layers (as of late 2026):** Looker's LookML, Power BI semantic models (formerly called datasets) and Microsoft Fabric's, Cube, [Snowflake semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/overview) and [Databricks Unity Catalog metric views](https://docs.databricks.com/aws/en/uc-semantics/metric-views). The trend is to put the definitions close to the data so every tool shares them.

**Why it matters more now:** natural-language "ask your data" tools built on LLMs answer much more reliably when they query governed metric definitions than when they guess SQL over raw tables. A semantic layer is the contract between the data team and every consumer, human or AI.

**Trade-offs:** another layer to learn and maintain; not every tool can query every semantic layer; very custom analyses still need raw SQL. Start with the 10-20 metrics leadership actually uses.

**Interview angle:** if asked "two dashboards show different revenue, how do you fix it for good?", the answer is: find the definitional difference, agree a single definition with stakeholders, implement it once (semantic layer or a governed mart), test it, and retire the duplicates.

**Learn more:** [dbt Semantic Layer](https://docs.getdbt.com/docs/use-dbt-semantic-layer/dbt-sl) · [dbt metrics overview](https://docs.getdbt.com/docs/build/metrics-overview) · [Databricks metric views](https://docs.databricks.com/aws/en/uc-semantics/metric-views)
`
      },
      {
        id: 'modeling-interview',
        title: 'Modeling interview: e-commerce orders and ride-sharing, worked',
        body: `
A modeling round usually sounds like: "Here is our product. Design the tables for analytics." Use the same five moves every time:

1. **Ask what questions the business needs answered** (3-5 example questions) and who asks them.
2. **Name the business processes** and pick one to start.
3. **State the grain** in one sentence.
4. **List dimensions and facts**, with keys and SCD choices.
5. **Prove it with queries** for the example questions, then discuss edge cases (late data, refunds, history, scale).

**E-commerce.** Questions: revenue by category by month; revenue by customer city at the time of order; weekend vs weekday sales; average order value. Process: order placement. **Grain: one row per order line.**

\`\`\`text
fact_order_line  (order_id, line_number) PK | date_key -> dim_date | customer_key -> dim_customer
                 product_key -> dim_product | quantity, unit_price, discount, net_amount
dim_customer     customer_key (surrogate) | customer_id (natural) | name, city, tier
                 valid_from, valid_to, is_current        SCD2 on city and tier
dim_product      product_key | sku | name, category (type 1)
dim_date         date_key YYYYMMDD | full_date, year, month, day_name, is_weekend
Later: fact_order_fulfillment (accumulating snapshot), fact_returns (shares conformed dims)
\`\`\`

\`\`\`sql
CREATE TABLE dim_date (date_key INTEGER PRIMARY KEY, full_date TEXT, month INTEGER, day_name TEXT, is_weekend INTEGER);
INSERT INTO dim_date VALUES (20261204,'2026-12-04',12,'Fri',0), (20261211,'2026-12-11',12,'Fri',0),
                            (20261212,'2026-12-12',12,'Sat',1), (20261213,'2026-12-13',12,'Sun',1);
CREATE TABLE dim_customer (customer_key INTEGER PRIMARY KEY, customer_id TEXT, city TEXT,
                           valid_from TEXT, valid_to TEXT, is_current INTEGER);
INSERT INTO dim_customer VALUES (1,'C1','Phoenix','2026-12-01','2026-12-10',0), (3,'C1','Mesa','2026-12-10','9999-12-31',1),
                                (2,'C2','Tempe','2026-12-01','9999-12-31',1),   (4,'C3','Tucson','2026-12-10','9999-12-31',1);
CREATE TABLE dim_product (product_key INTEGER PRIMARY KEY, sku TEXT, name TEXT, category TEXT);
INSERT INTO dim_product VALUES (1,'SKU-1','Mug','Kitchen'), (2,'SKU-2','Kettle','Kitchen'), (3,'SKU-3','Lamp','Home');
CREATE TABLE fact_order_line (order_id TEXT, line_number INTEGER, date_key INTEGER, customer_key INTEGER,
                              product_key INTEGER, quantity INTEGER, net_amount REAL, PRIMARY KEY (order_id, line_number));
-- customer_key was looked up point-in-time: C1 ordered O1 in Phoenix (key 1) and O2 in Mesa (key 3)
INSERT INTO fact_order_line VALUES ('O1',1,20261204,1,1,2,24), ('O1',2,20261204,1,3,1,35),
  ('O2',1,20261212,3,2,1,30), ('O3',1,20261211,2,1,4,48), ('O4',1,20261213,4,3,1,40);

-- Q1 revenue by city AT TIME OF ORDER (join on the surrogate key)
SELECT c.city, SUM(f.net_amount) FROM fact_order_line f
JOIN dim_customer c ON c.customer_key = f.customer_key GROUP BY c.city ORDER BY 2 DESC;
-- Phoenix|59.0  Tempe|48.0  Tucson|40.0  Mesa|30.0

-- Q2 revenue by customer's CURRENT city (hop to the current version via the natural key)
SELECT cur.city, SUM(f.net_amount) FROM fact_order_line f
JOIN dim_customer h   ON h.customer_key = f.customer_key
JOIN dim_customer cur ON cur.customer_id = h.customer_id AND cur.is_current = 1
GROUP BY cur.city ORDER BY 2 DESC;
-- Mesa|89.0  Tempe|48.0  Tucson|40.0

-- Q3 weekend vs weekday by category
SELECT p.category, d.is_weekend, SUM(f.quantity), SUM(f.net_amount) FROM fact_order_line f
JOIN dim_date d ON d.date_key = f.date_key JOIN dim_product p ON p.product_key = f.product_key
GROUP BY p.category, d.is_weekend ORDER BY p.category, d.is_weekend;
-- Home|0|1|35.0  Home|1|1|40.0  Kitchen|0|6|72.0  Kitchen|1|1|30.0

-- Q4 average order value from additive parts
SELECT ROUND(SUM(net_amount) / COUNT(DISTINCT order_id), 2) FROM fact_order_line;   -- 44.25
\`\`\`

Edge cases to raise: order-level shipping fees (allocate to lines or keep an order-grain fact); refunds (a separate returns fact, or negative lines, never updating the original); currency (store amount and currency, convert with a daily rate dimension); cancelled orders (status attribute or a junk dimension).

**Ride-sharing.** Questions: trips and revenue by city and hour; driver utilisation; average wait time; cancellation rate. **Grain: one row per trip request** (so cancelled requests are counted too).

\`\`\`text
fact_trip        trip_id | request_date_key, request_time_key | rider_key, driver_key (nullable: unassigned)
                 pickup_zone_key, dropoff_zone_key (role-playing dim_zone) | vehicle_type_key
                 status (completed / rider_cancelled / driver_cancelled / no_driver)
                 wait_seconds, trip_seconds, distance_km, fare, tip, surge_multiplier (non-additive: average)
dim_driver       SCD2 on city and vehicle; dim_rider SCD1 mostly; dim_zone (zone, city, region)
fact_driver_hourly   periodic snapshot: driver x hour -> online_minutes, on_trip_minutes (utilisation)
fact_trip_lifecycle  accumulating snapshot: requested, accepted, arrived, started, completed timestamps
\`\`\`

Cancellation rate = cancelled requests / all requests, computed from counts (non-additive ratio). Utilisation = on-trip minutes / online minutes from the hourly snapshot, not from trips alone (idle time has no trips).

**Learn more:** [Kimball: four-step design process](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/four-4-step-design-process/) · [Star schema (Wikipedia)](https://en.wikipedia.org/wiki/Star_schema)
`
      }
    ],
    quiz: [
      { kind: 'concept', q: 'What is the grain of a fact table?', choices: ['The precise business meaning of one row, such as one row per order line', 'The number of columns in the table', 'The partition size on disk', 'The level of compression'], answer: 0, explain: 'The grain fixes which dimensions and measures are valid. It is a business definition, not a physical property; declaring it comes before choosing dimensions and facts.' },
      { kind: 'concept', q: 'Which measure is semi-additive?', choices: ['Daily account balance', 'Quantity sold', 'Net sales amount', 'Unit price'], answer: 0, explain: 'Balances can be summed across accounts on one day but not across days. Quantity and amount are fully additive. Unit price is non-additive (average it with weights or recompute from totals).' },
      { kind: 'bug', q: 'On a fact table at order-line grain, an analyst reports `AVG(net_amount)` as "average order value". What is wrong?', choices: ['It averages line values, not orders; compute SUM(net_amount) / COUNT(DISTINCT order_id)', 'Nothing; AVG is the right function', 'AVG ignores NULLs, so it overstates the value', 'It should use MEDIAN instead'], answer: 0, explain: 'The grain is the line, so AVG averages lines. Orders with several lines are split. Build non-additive metrics from additive parts at the grain you mean.' },
      { kind: 'concept', q: 'A customer moves city. Reports must show old orders under the old city and new orders under the new city. Which SCD type?', choices: ['Type 2: close the old row and add a new version with its own surrogate key', 'Type 1: overwrite the city', 'Type 0: never change the city', 'Type 3: only keep the current city'], answer: 0, explain: 'Type 2 keeps full history, and each fact points at the version valid when it happened. Type 1 rewrites history; type 0 ignores the change; type 3 keeps one previous value as a column, not per-fact history.' },
      { kind: 'concept', q: 'Why do dimensional models use surrogate keys instead of source ids?', choices: ['To support multiple versions per entity (SCD2), integrate sources with clashing ids, and add unknown members', 'Because natural keys cannot be indexed', 'Because surrogate keys are required by SQL', 'To encrypt customer identities'], answer: 0, explain: 'A natural key stops being unique once SCD2 versions exist, and sources can collide or change ids. Surrogate keys are not encryption, and natural keys can be indexed fine.' },
      { kind: 'concept', q: 'Which statement about star vs snowflake schemas is most accurate?', choices: ['Stars denormalize dimensions for simpler, usually faster queries; snowflakes normalize them to reduce repetition at the cost of extra joins', 'Snowflake schemas are required on the Snowflake platform', 'Star schemas cannot have more than five dimensions', 'Snowflake schemas remove the need for fact tables'], answer: 0, explain: 'The trade-off is joins vs repetition; columnar compression makes the repetition cheap. The schema name is unrelated to the company, and both still center on facts.' },
      { kind: 'pattern', q: 'You need to report how long orders take from placement to delivery and which orders are stuck in "shipped". Which fact table type fits best?', choices: ['Accumulating snapshot with one row per order and a date per milestone', 'Transaction fact with one row per order line', 'Periodic snapshot of order counts per day', 'Factless fact of promotions'], answer: 0, explain: 'Accumulating snapshots are updated as milestones happen and make lag and "stuck" questions one-table queries. The other types do not track per-order milestones directly.' },
      { kind: 'bug', q: 'An analyst joins fact_sales to fact_returns on product_key and sums both quantities. Totals are far too high. Why?', choices: ['Row-to-row joining of two facts fans out; aggregate each fact to the shared grain first, then join (drill across)', 'Returns should be stored as negative sales in a different database', 'product_key must be a natural key', 'SUM does not work on joined tables'], answer: 0, explain: 'Each sale row matches every return row for the product, multiplying both measures. Drilling across aggregates each fact separately over conformed dimensions, then joins the results.' },
      { kind: 'concept', q: 'What makes a dimension "conformed"?', choices: ['It is shared with identical keys, attributes and values by every fact table that uses it', 'It has been normalized to third normal form', 'It follows SCD type 2 for every column', 'It is stored in the same partition as the fact'], answer: 0, explain: 'Conformed dimensions let separate processes be compared consistently. Normal form, SCD type and physical location are unrelated.' },
      { kind: 'concept', q: 'In Data Vault 2.0, where are descriptive attributes and their history stored?', choices: ['Satellites', 'Hubs', 'Links', 'Bridges'], answer: 0, explain: 'Hubs hold business keys, links hold relationships, satellites hold attributes over time (inserted when the hashdiff changes). Bridges are optional helper tables for query performance.' },
      { kind: 'bug', q: 'An SCD2 load detects changes with `s.city <> d.city`. A customer\'s city goes from NULL to "Mesa" but no new version appears. Why?', choices: ['Comparing with NULL yields unknown, not true; use IS DISTINCT FROM (or IS NOT in SQLite)', 'SCD2 cannot track NULL values', 'The surrogate key overflowed', 'MERGE ignores text columns'], answer: 0, explain: 'In SQL, NULL <> \'Mesa\' is NULL, which a WHERE or WHEN treats as false. Null-safe comparison operators fix it.' },
      { kind: 'concept', q: 'What does `{{ ref(\'stg_orders\') }}` do in a dbt model?', choices: ['Resolves to the environment-correct table name and records the dependency for build order and lineage', 'Copies stg_orders into the current model', 'Runs the tests for stg_orders', 'Creates a foreign key constraint in the warehouse'], answer: 0, explain: 'ref() is how dbt builds its DAG and swaps dev/prod schemas. It does not copy data, run tests or create constraints.' },
      { kind: 'concept', q: 'A dbt snapshot with the timestamp strategy runs once a day. A row changes three times in one afternoon. What is captured?', choices: ['Only the state at the next run, so the intermediate states are lost', 'All three changes as separate versions', 'Nothing, because snapshots only capture inserts', 'An error, because changes happened between runs'], answer: 0, explain: 'Snapshots compare current state to the last captured state at each run. To keep every change, run more often or capture changes with CDC.' },
      { kind: 'complexity', q: 'A 5 TB fact table is almost always filtered by order date and often by customer. Which physical design helps most in a cloud warehouse?', choices: ['Partition (or cluster) by order date, and cluster by customer within it', 'Partition by customer_id to get one partition per customer', 'Add a B-tree index on every column', 'Store it row-oriented for faster scans'], answer: 0, explain: 'Date partitioning prunes most data; clustering on the second filter makes block skipping effective. Partitioning by a high-cardinality key creates millions of tiny partitions. Warehouses rely on metadata pruning, not B-trees, and row storage is worse for scans.' },
      { kind: 'concept', q: 'What is the main benefit of a semantic layer?', choices: ['Metrics and joins are defined once in code, so every tool and user computes them the same way', 'It replaces the need for a warehouse', 'It makes queries faster by caching all results', 'It removes the need for data tests'], answer: 0, explain: 'Consistency of definitions is the point. It still queries the warehouse; caching is optional; tests are still needed on the underlying models.' }
    ],
    cards: [
      { id: 'oltp-olap', front: 'OLTP vs OLAP?', back: 'OLTP: many small transactional reads/writes by key, normalized, row store. OLAP: large scans and aggregates, dimensional or wide models, column store.' },
      { id: 'normal-forms', front: '1NF, 2NF, 3NF in one line each?', back: '1NF atomic values, no repeating groups; 2NF no dependence on part of a composite key; 3NF no dependence between non-key columns.' },
      { id: 'denormalize', front: 'When is denormalization appropriate?', back: 'In analytical models written by controlled pipelines, where fewer joins and simpler queries matter and compression makes repetition cheap.' },
      { id: 'four-step', front: "Kimball's four steps?", back: 'Choose the business process, declare the grain, identify the dimensions, identify the facts.' },
      { id: 'grain', front: 'What is the grain?', back: 'The exact meaning of one fact row, e.g. one row per order line. Declare it first; never mix grains.' },
      { id: 'additivity', front: 'Additive, semi-additive, non-additive?', back: 'Sum across all dims (sales); across some but not time (balances); never (ratios, prices, distinct counts).' },
      { id: 'degenerate', front: 'What is a degenerate dimension?', back: 'A dimension key with no table of its own, stored on the fact, such as order_id on an order-line fact.' },
      { id: 'star-vs-snow', front: 'Star vs snowflake?', back: 'Star: denormalized dimensions, one join each. Snowflake: normalized dimension hierarchies, more joins. Star is the usual default.' },
      { id: 'surrogate', front: 'Why surrogate keys?', back: 'SCD2 versions, integrating sources with clashing ids, unknown members, insulation from source id changes.' },
      { id: 'scd1-2-3', front: 'SCD types 1, 2, 3?', back: '1 overwrite (no history); 2 new row per version with validity dates (full history); 3 extra column for previous value.' },
      { id: 'scd6', front: 'SCD type 6?', back: 'Hybrid 1+2+3: type 2 rows plus a current-value column overwritten on every version, so facts can show historical or current values.' },
      { id: 'scd-mini', front: "Kimball's type 4 mini-dimension?", back: 'Move rapidly changing attributes (bands, tiers) into a small separate dimension referenced from the fact, so the main dimension does not explode.' },
      { id: 'pit-lookup', front: 'Point-in-time dimension lookup?', back: 'Find the version where natural key matches and valid_from <= event_date < valid_to; store its surrogate key on the fact.' },
      { id: 'merge-null-key', front: 'MERGE trick for SCD2?', back: 'Feed changed rows twice: with their key (to close the old version) and with a NULL merge key (never matches, so the new version is inserted).' },
      { id: 'fact-types', front: 'Four fact table types?', back: 'Transaction (event), periodic snapshot (state per period), accumulating snapshot (process milestones, updated), factless (events or coverage, no measures).' },
      { id: 'conformed', front: 'Conformed dimension?', back: 'One dimension shared with identical keys and values across fact tables, so different processes can be compared.' },
      { id: 'drill-across', front: 'How do you combine two fact tables?', back: 'Aggregate each to the shared conformed grain, then join the results. Never join facts row to row.' },
      { id: 'bus-matrix', front: 'What is the bus matrix?', back: 'A grid of business processes (rows) by dimensions (columns) showing which dimensions each fact uses and must be conformed.' },
      { id: 'date-dim', front: 'Why a date dimension?', back: 'Business calendars (fiscal, holidays), consistent definitions, easy BI grouping, and showing days with zero activity via left joins.' },
      { id: 'vault', front: 'Hubs, links, satellites?', back: 'Hubs: business keys. Links: relationships between hubs. Satellites: descriptive attributes with history.' },
      { id: 'obt', front: 'One big table: pros and cons?', back: 'Pros: no joins, simple, columnar makes width cheap. Cons: rewrites on dimension changes, frozen history semantics, measures repeated at wrong grain.' },
      { id: 'storage-compute', front: 'Separation of storage and compute?', back: 'Data in cheap object storage; compute clusters scale and stop independently, so you pay for compute only while it runs.' },
      { id: 'dbt-layers', front: 'dbt layers?', back: 'Staging (one per source, rename/cast), intermediate (joins, reusable logic), marts (facts, dimensions, business-facing).' },
      { id: 'dbt-snapshot', front: 'What is a dbt snapshot?', back: 'dbt\'s built-in SCD type 2: captures changes to a mutable source at each run, with dbt_valid_from and dbt_valid_to columns.' },
      { id: 'semantic', front: 'Semantic layer in one line?', back: 'Metrics, dimensions and joins defined once in code so every tool computes them identically.' }
    ],
    related: { label: 'Data engineering fundamentals', href: '#/cs/data-engineering', note: 'Ingestion, orchestration, incremental loads, table formats and data quality: the pipelines that feed these models.' }
  });
})();
