/* Offer Ready: CS track, SQL for data interviews. Every block marked "SQLite" was run in SQLite and its real output
   is pasted underneath as comments. Blocks labelled PostgreSQL / T-SQL / Snowflake / Spark SQL / BigQuery were not run. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.cs = OR.cs || [];
  OR.cs.push({
    id: 'sql-data', order: 26, title: 'SQL for data interviews', tag: 'Data engineering', minutes: 150,
    blurb: 'The SQL that data engineer and data science interviews actually test: logical query order, joins and fan-out, NULL traps, conditional aggregation, CTEs and recursion, window functions and frames, and the classic patterns (top-N per group, dedupe, gaps and islands, sessions, retention, funnels, YoY, medians, pivots), plus upserts, performance and dialect differences.',
    sections: [
      {
        id: 'demo-data', title: 'What gets tested, and the demo tables',
        body: `
Data interviews almost always include a live SQL round. You get a schema, a question in plain English ("for each user, find their longest login streak"), and 20 to 40 minutes in a shared editor. The interviewer is checking three things: that you get the **right rows** (including edge cases such as NULLs, ties and duplicates), that you can **explain** each step, and that you know which patterns scale on a real warehouse.

**SQL** (Structured Query Language) is a *declarative* language: you describe the result you want, and the database's *query planner* decides how to compute it. That is why the same question has several correct queries, and why reading a query in the order it is *evaluated* (next section) matters more than the order it is typed.

Every example in this track was run in [SQLite](https://www.sqlite.org/lang_select.html) (version 3.42; window functions need 3.25+, \`FULL OUTER JOIN\` needs 3.39+) and the real output is pasted underneath as \`--\` comments. SQLite is a good practice engine because it is a single file with no server, and Python ships with it (\`import sqlite3\`). Where a feature is PostgreSQL-, T-SQL- (SQL Server), Spark- or warehouse-only, the block says so and was not run.

The demo tables (prices in dollars, salaries in thousands):

\`\`\`sql
CREATE TABLE users  (user_id INTEGER PRIMARY KEY, name TEXT, country TEXT, signup_date TEXT);
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, user_id INTEGER, order_date TEXT,
                     amount REAL, status TEXT);          -- user_id NULL = guest checkout
CREATE TABLE employees (emp_id INTEGER PRIMARY KEY, name TEXT, manager_id INTEGER,
                        dept TEXT, salary INTEGER);
CREATE TABLE events (user_id INTEGER, ts TEXT, event TEXT);  -- clickstream
CREATE TABLE logins (user_id INTEGER, day TEXT);             -- one row per login day
\`\`\`

\`\`\`sql
SELECT * FROM users;
-- user_id | name | country | signup_date
-- --------+------+---------+------------
-- 1       | Ana  | US      | 2024-01-03
-- 2       | Bao  | VN      | 2024-01-10
-- 3       | Cy   | US      | 2024-02-01
-- 4       | Dee  | NULL    | 2024-02-15
-- 5       | Eve  | IN      | 2024-03-01
SELECT * FROM orders;
-- order_id | user_id | order_date | amount | status
-- ---------+---------+------------+--------+---------
-- 10       | 1       | 2024-01-05 | 40.0   | paid
-- 11       | 1       | 2024-01-20 | 25.0   | paid
-- 12       | 2       | 2024-01-21 | 60.0   | refunded
-- 13       | 2       | 2024-02-03 | 35.0   | paid
-- 14       | 3       | 2024-02-10 | NULL   | pending
-- 15       | 1       | 2024-03-02 | 80.0   | paid
-- 16       | 3       | 2024-03-15 | 20.0   | paid
-- 17       | NULL    | 2024-03-20 | 15.0   | paid
\`\`\`

\`\`\`sql
SELECT * FROM employees;
-- emp_id | name | manager_id | dept  | salary
-- -------+------+------------+-------+-------
-- 1      | Maya | NULL       | Eng   | 200
-- 2      | Raj  | 1          | Eng   | 150
-- 3      | Lin  | 1          | Eng   | 150
-- 4      | Omar | 2          | Eng   | 120
-- 5      | Zoe  | 1          | Sales | 180
-- 6      | Kai  | 5          | Sales | 110
-- 7      | Ivy  | 5          | Sales | 110
-- 8      | Tom  | 6          | Sales | 90
\`\`\`

Notice the planted traps: Dee has a NULL country, order 14 has a NULL amount, order 17 has a NULL \`user_id\`, Eve has no orders, and Raj and Lin share a salary. Interview datasets are built the same way, so get in the habit of asking "what happens to the NULL row and the tie?" before you run anything. Dates are stored as ISO text (\`YYYY-MM-DD\`), which sorts correctly as a string; SQLite has no separate date type.

The exercises in [SQL practice](#/cs/sql) use their own tables; this track teaches the ideas, the practice set drills them.

**Learn more:** [SQLite SELECT](https://www.sqlite.org/lang_select.html) · [PostgreSQL SELECT](https://www.postgresql.org/docs/current/sql-select.html)
`
      },
      {
        id: 'logical-order', title: 'Logical query processing order',
        caption: 'This is the logical meaning of a query, not necessarily the physical order the optimizer uses to execute it.',
        diagram: {
          title: 'The logical order of SQL query processing',
          nodes: [
            { id: 'from', label: 'FROM + JOIN', kind: 'db', detail: { why: 'Build the row set by reading sources and combining matching rows.' } },
            { id: 'where', label: 'WHERE', kind: 'service', detail: { why: 'Filter individual rows before groups are formed.' } },
            { id: 'group', label: 'GROUP BY + HAVING', kind: 'service', detail: { why: 'Form groups, then filter groups with HAVING.' } },
            { id: 'window', label: 'Window functions', kind: 'service', detail: { why: 'Compute window results over the surviving rows or groups, depending on the query.' } },
            { id: 'select', label: 'SELECT + DISTINCT', kind: 'service', detail: { why: 'Compute output expressions and aliases, then remove duplicates if DISTINCT is requested.' } },
            { id: 'order', label: 'ORDER BY + LIMIT', kind: 'client', detail: { why: 'Sort the final result and return the requested slice.' } }
          ],
          edges: [
            { from: 'from', to: 'where' },
            { from: 'where', to: 'group' },
            { from: 'group', to: 'window' },
            { from: 'window', to: 'select' },
            { from: 'select', to: 'order' }
          ]
        },
        body: `
You type \`SELECT\` first, but the database *logically* evaluates the clauses in a different order. **Logical query processing order** is the order in which the clauses' effects are defined; the planner may physically do things differently (push a filter into a scan, for example) but the result must be the same as if it followed this order:

1. \`FROM\` and \`JOIN\` (build the combined rows)
2. \`WHERE\` (filter rows)
3. \`GROUP BY\` (form groups)
4. \`HAVING\` (filter groups)
5. window functions (\`OVER (...)\`) are computed
6. \`SELECT\` (compute output expressions and give them aliases), then \`DISTINCT\`
7. \`ORDER BY\`
8. \`LIMIT\` / \`OFFSET\` (or \`TOP\`, \`FETCH FIRST\`)

Some warehouses add \`QUALIFY\` between 5 and 6: a filter on window results.

**Why aliases fail in WHERE.** An alias such as \`AS total\` is created in step 6. \`WHERE\` runs in step 2, before the alias exists. In PostgreSQL (not run here):

\`\`\`sql
-- PostgreSQL
SELECT order_id, amount * 1.1 AS with_tax FROM orders WHERE with_tax > 50;
-- ERROR:  column "with_tax" does not exist
\`\`\`

The same logic explains three more rules:

- You cannot use an aggregate in \`WHERE\` (\`WHERE SUM(amount) > 100\`): groups do not exist yet. Use \`HAVING\`.
- You cannot filter on a window function in \`WHERE\`: windows are computed in step 5. Wrap the query in a subquery or CTE and filter outside (or use \`QUALIFY\`).
- \`ORDER BY\` *can* use aliases, because it runs after \`SELECT\`.

The fix for the alias is to repeat the expression or compute it one level down:

\`\`\`sql
SELECT order_id, with_tax
FROM (SELECT order_id, amount * 1.1 AS with_tax FROM orders)
WHERE with_tax > 50
ORDER BY with_tax DESC;
-- order_id | with_tax
-- ---------+---------
-- 15       | 88.0
-- 12       | 66.0
\`\`\`

**Dialect gotcha:** SQLite and MySQL are lenient. SQLite even accepts an alias in \`WHERE\`, and MySQL accepts aliases in \`HAVING\`. PostgreSQL accepts aliases in \`GROUP BY\` and \`ORDER BY\` but not in \`WHERE\` or \`HAVING\`. Write the portable version in interviews; if you rely on a lenient engine, your query breaks when you paste it into the warehouse.

**Interview trap:** "Why does \`SELECT name, COUNT(*) FROM orders GROUP BY user_id\` work in SQLite but fail in PostgreSQL?" Because after \`GROUP BY\` every output column must be either grouped or aggregated. SQLite (and MySQL without \`ONLY_FULL_GROUP_BY\`) silently picks a value from some row in the group. Never depend on that.

**Learn more:** [PostgreSQL SELECT: description of clause order](https://www.postgresql.org/docs/current/sql-select.html) · [SQL Server SELECT: logical processing order](https://learn.microsoft.com/en-us/sql/t-sql/queries/select-transact-sql)
`
      },
      {
        id: 'joins', title: 'Joins in depth, and join fan-out',
        body: `
A [join](https://en.wikipedia.org/wiki/Join_(SQL)) combines rows from two tables. Conceptually it starts from every pair of rows and keeps the pairs that satisfy the \`ON\` condition.

- **INNER JOIN**: only matching pairs. Rows with no partner disappear from both sides.
- **LEFT (OUTER) JOIN**: every row of the left table, with NULLs on the right when nothing matches. **RIGHT JOIN** is the mirror; most people rewrite it as a left join.
- **FULL (OUTER) JOIN**: every row from both sides; NULLs fill whichever side is missing.
- **CROSS JOIN**: every pair, no condition (a *Cartesian product*: 5 rows x 3 rows = 15 rows). Useful to build grids, such as every user x every month.

\`\`\`sql
SELECT u.name, o.order_id, o.amount
FROM users u
FULL OUTER JOIN orders o ON o.user_id = u.user_id
WHERE u.user_id IS NULL OR o.order_id IS NULL;
-- name | order_id | amount
-- -----+----------+-------
-- Dee  | NULL     | NULL
-- Eve  | NULL     | NULL
-- NULL | 17       | 15.0
\`\`\`

That one query finds orphans on both sides: Eve and Dee never ordered, and order 17 belongs to no user. MySQL has no \`FULL OUTER JOIN\`; emulate it with a \`LEFT JOIN\` \`UNION ALL\` the right-only rows.

**ON versus WHERE with outer joins.** A condition on the right table belongs in \`ON\` if you want to keep unmatched left rows. \`LEFT JOIN orders o ON ... WHERE o.status = 'paid'\` turns the left join back into an inner join, because for unmatched users \`o.status\` is NULL and the \`WHERE\` throws them away. Put \`AND o.status = 'paid'\` in the \`ON\` clause instead.

**Join fan-out.** If a key appears several times on the right, each left row is repeated once per match. Joining two one-to-many tables to the same parent multiplies: 3 orders x 4 logins = 12 rows for Ana, and every sum is inflated.

\`\`\`sql
SELECT u.name, SUM(o.amount) AS wrong_total, COUNT(*) AS rows_seen
FROM users u
JOIN orders o ON o.user_id = u.user_id
JOIN logins l ON l.user_id = u.user_id
GROUP BY u.name;
-- name | wrong_total | rows_seen
-- -----+-------------+----------
-- Ana  | 580.0       | 12
-- Bao  | 190.0       | 4
-- Cy   | 20.0        | 2
\`\`\`

Ana really spent 145.0 and Bao 95.0. The fix is to **aggregate each child table to the parent's grain first, then join**:

\`\`\`sql
WITH o AS (SELECT user_id, SUM(amount) AS spent FROM orders GROUP BY user_id),
     l AS (SELECT user_id, COUNT(*) AS login_days FROM logins GROUP BY user_id)
SELECT u.name, o.spent, l.login_days
FROM users u
LEFT JOIN o ON o.user_id = u.user_id
LEFT JOIN l ON l.user_id = u.user_id
ORDER BY u.user_id;
-- name | spent | login_days
-- -----+-------+-----------
-- Ana  | 145.0 | 4
-- Bao  | 95.0  | 2
-- Cy   | 20.0  | 1
-- Dee  | NULL  | NULL
-- Eve  | NULL  | NULL
\`\`\`

**Grain** is the meaning of one row ("one row per order"). Before every join, say the grain of both sides out loud. If the result has more rows than you expected, you have fan-out; \`SELECT DISTINCT\` on top hides the symptom and keeps the wrong sums.

**Interview trap:** joining on a nullable column. \`NULL = NULL\` is not true, so rows with a NULL key never match anything, even each other. Order 17 vanishes from every inner join on \`user_id\`.

**Learn more:** [Join (SQL), Wikipedia](https://en.wikipedia.org/wiki/Join_(SQL)) · [PostgreSQL table expressions and joins](https://www.postgresql.org/docs/current/queries-table-expressions.html)
`
      },
      {
        id: 'semi-anti-self', title: 'Semi-joins, anti-joins and self-joins',
        body: `
Two questions come up in nearly every interview: "which users *have* an order?" and "which users have *no* order?". They have names.

A **[semi-join](https://en.wikipedia.org/wiki/Semijoin)** returns rows of the left table that have *at least one* match on the right, each left row at most once. Write it with \`EXISTS\`:

\`\`\`sql
SELECT u.name
FROM users u
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.user_id);
-- name
-- ----
-- Ana
-- Bao
-- Cy
\`\`\`

An inner join would return Ana three times (one row per order) and you would need \`DISTINCT\`. \`EXISTS\` stops at the first match, does not duplicate, and states the intent. \`IN (SELECT user_id FROM orders)\` is also a semi-join and is fine.

An **anti-join** returns left rows with *no* match. Two safe spellings:

\`\`\`sql
SELECT u.name FROM users u
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.user_id);
-- name
-- ----
-- Dee
-- Eve

SELECT u.name FROM users u
LEFT JOIN orders o ON o.user_id = u.user_id
WHERE o.order_id IS NULL;
-- name
-- ----
-- Dee
-- Eve
\`\`\`

The left-join version must test a column that is never NULL in a real match (the primary key), not a nullable column such as \`amount\`. The unsafe spelling is \`NOT IN\`; the NULL section shows why it can return nothing at all. Spark SQL has explicit syntax: \`LEFT SEMI JOIN\` and \`LEFT ANTI JOIN\`.

A **self-join** joins a table to itself under two aliases. It answers questions about pairs of rows in the same table: employee and manager, consecutive events, overlapping bookings.

\`\`\`sql
SELECT e.name AS employee, e.salary, m.name AS manager, m.salary AS mgr_salary
FROM employees e
JOIN employees m ON m.emp_id = e.manager_id
WHERE e.salary > 0.75 * m.salary
ORDER BY e.emp_id;
-- employee | salary | manager | mgr_salary
-- ---------+--------+---------+-----------
-- Omar     | 120    | Raj     | 150
-- Zoe      | 180    | Maya    | 200
-- Tom      | 90     | Kai     | 110
\`\`\`

Maya, the root, has no manager; an inner join drops her, a \`LEFT JOIN\` would keep her with NULLs. Self-joins used to be the way to compare a row with the previous one (\`a.day = b.day + 1\`); window functions (\`LAG\`) now do that with one pass over the data, which is usually faster and harder to get wrong.

**Correlated subquery:** the \`EXISTS\` subquery refers to \`u.user_id\` from the outer query, so logically it runs once per outer row. Modern planners turn \`EXISTS\` and \`NOT EXISTS\` into hash semi/anti-joins, so this is not slow in practice; say that if asked.

**Interview trap:** asked "customers who bought product A but never product B", candidates join to both and get fan-out. Write it as one \`EXISTS\` and one \`NOT EXISTS\`.

**Learn more:** [PostgreSQL subquery expressions (EXISTS, IN)](https://www.postgresql.org/docs/current/functions-subquery.html) · [Spark SQL joins (SEMI, ANTI)](https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select-join.html)
`
      },
      {
        id: 'nulls', title: 'NULL semantics: three-valued logic and its traps',
        body: `
**NULL** means "unknown or missing". It is not zero and not the empty string. Because the value is unknown, SQL uses **[three-valued logic](https://en.wikipedia.org/wiki/Three-valued_logic)**: a comparison can be TRUE, FALSE or UNKNOWN. Any comparison with NULL (\`=\`, \`<>\`, \`<\`) is UNKNOWN, and \`WHERE\`, \`HAVING\` and \`ON\` keep a row only when the condition is TRUE.

\`\`\`sql
SELECT NULL = NULL AS eq, NULL <> 1 AS ne, NULL IS NULL AS is_null,
       (NULL AND 0) AS null_and_false, (NULL OR 1) AS null_or_true;
-- eq   | ne   | is_null | null_and_false | null_or_true
-- -----+------+---------+----------------+-------------
-- NULL | NULL | 1       | 0              | 1
\`\`\`

(SQLite shows TRUE as 1 and FALSE as 0; UNKNOWN shows as NULL.) The rules: \`UNKNOWN AND FALSE\` is FALSE, \`UNKNOWN OR TRUE\` is TRUE, \`NOT UNKNOWN\` is UNKNOWN. Test for missing values with \`IS NULL\` / \`IS NOT NULL\`.

**The NOT IN trap.** \`x NOT IN (a, b, NULL)\` means \`x <> a AND x <> b AND x <> NULL\`. The last part is UNKNOWN, so the whole thing can never be TRUE.

\`\`\`sql
SELECT name FROM users WHERE user_id NOT IN (SELECT user_id FROM orders);
-- (no rows)
SELECT name FROM users u
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.user_id);
-- name
-- ----
-- Dee
-- Eve
\`\`\`

The first query returns no rows at all (the result above is empty) because order 17 has a NULL \`user_id\`. Rule: never \`NOT IN\` a subquery over a nullable column; use \`NOT EXISTS\`.

**Aggregates skip NULLs**, except \`COUNT(*)\`, which counts rows:

\`\`\`sql
SELECT COUNT(*) AS all_rows, COUNT(amount) AS with_amount,
       COUNT(DISTINCT user_id) AS distinct_users,
       SUM(amount) AS total, AVG(amount) AS avg_ignoring_null,
       SUM(amount) / COUNT(*) AS avg_null_as_zero
FROM orders;
-- all_rows | with_amount | distinct_users | total | avg_ignoring_null  | avg_null_as_zero
-- ---------+-------------+----------------+-------+--------------------+-----------------
-- 8        | 7           | 3              | 275.0 | 39.285714285714285 | 34.375
\`\`\`

\`AVG\` divided by 7 (non-NULL amounts), not 8. Whether that is right depends on the business meaning; say which one you chose. \`COUNT(DISTINCT ...)\` also ignores NULL, so the guest order does not count as a user.

**Tools:**
- \`COALESCE(a, b, ...)\` returns the first non-NULL argument: \`COALESCE(country, 'unknown')\`.
- \`NULLIF(a, b)\` returns NULL when \`a = b\`: \`x / NULLIF(y, 0)\` avoids a division-by-zero error.
- NULL-safe equality: \`IS NOT DISTINCT FROM\` (PostgreSQL, BigQuery, Snowflake, SQL Server 2022+), \`<=>\` (MySQL, Spark), \`IS\` (SQLite).
- \`SUM\` over zero rows (or only NULLs) is NULL, not 0: wrap it in \`COALESCE(SUM(x), 0)\` after a left join.

**Sorting:** where NULLs land is dialect-specific. PostgreSQL sorts NULLs last in ascending order; SQLite, MySQL and SQL Server sort them first. Say \`NULLS LAST\` explicitly where supported.

**Interview trap:** \`WHERE country <> 'US'\` silently drops Dee, whose country is NULL. If "not US" should include unknowns, write \`WHERE country <> 'US' OR country IS NULL\`.

**Learn more:** [Null (SQL), Wikipedia](https://en.wikipedia.org/wiki/Null_(SQL)) · [NULL handling across engines (SQLite)](https://www.sqlite.org/nulls.html)
`
      },
      {
        id: 'aggregation', title: 'Aggregation, conditional aggregation and FILTER',
        body: `
An **aggregate function** (\`COUNT\`, \`SUM\`, \`AVG\`, \`MIN\`, \`MAX\`) collapses many rows into one value. \`GROUP BY\` decides which rows are collapsed together; with no \`GROUP BY\` the whole table is one group. \`HAVING\` filters the groups afterwards.

**Conditional aggregation** puts a \`CASE\` expression inside the aggregate, so one pass over the table computes several filtered totals side by side. A \`CASE\` without \`ELSE\` returns NULL for non-matching rows, and aggregates skip NULLs, so only matching rows count:

\`\`\`sql
SELECT strftime('%Y-%m', order_date) AS month,
       COUNT(*) AS orders,
       COUNT(CASE WHEN status = 'paid' THEN 1 END) AS paid,
       SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS paid_revenue,
       ROUND(100.0 * SUM(CASE WHEN status = 'refunded' THEN 1 ELSE 0 END) / COUNT(*), 1)
         AS refund_pct
FROM orders
GROUP BY month
HAVING COUNT(*) >= 2
ORDER BY month;
-- month   | orders | paid | paid_revenue | refund_pct
-- --------+--------+------+--------------+-----------
-- 2024-01 | 3      | 2    | 65.0         | 33.3
-- 2024-02 | 2      | 1    | 35.0         | 0.0
-- 2024-03 | 3      | 3    | 115.0        | 0.0
\`\`\`

This one technique also gives you pivots (one \`CASE\` per output column) and funnel counts. Two details: write \`100.0 *\` (not \`100 *\`) so integer division does not round to 0, and decide between \`ELSE 0\` (absent means zero) and no \`ELSE\` (absent means NULL).

**FILTER** is the standard SQL spelling of the same idea, and reads better:

\`\`\`sql
SELECT COUNT(*) FILTER (WHERE status = 'paid') AS paid,
       SUM(amount) FILTER (WHERE status = 'paid') AS paid_revenue
FROM orders;
-- paid | paid_revenue
-- -----+-------------
-- 6    | 215.0
\`\`\`

\`FILTER\` works in PostgreSQL, SQLite 3.30+ and Spark SQL. MySQL and SQL Server do not support it; BigQuery has \`COUNTIF\` and Snowflake \`COUNT_IF\`. \`CASE\` works everywhere, so default to it in interviews unless you know the dialect.

**Grouping on expressions.** You can group by a computed value (\`strftime('%Y-%m', order_date)\` above). In PostgreSQL write \`date_trunc('month', order_date)\`; it returns the first instant of the month, which sorts and joins better than a formatted string.

**Beyond one level of grouping:** \`GROUPING SETS\`, \`ROLLUP\` and \`CUBE\` (PostgreSQL, SQL Server, Spark, BigQuery, Snowflake; MySQL has \`WITH ROLLUP\`) compute subtotals and grand totals in one query. They come up in reporting interviews; know they exist and that \`GROUPING()\` tells a subtotal NULL from a data NULL.

**Distinct counts at scale:** \`COUNT(DISTINCT user_id)\` must remember every value it has seen, which is expensive on billions of rows. Warehouses offer approximate versions (\`APPROX_COUNT_DISTINCT\`, HyperLogLog sketches) with a small, bounded error. Mention them when the interviewer asks about scale.

**Interview trap:** "average order value per user" is two levels of aggregation: total per user first, then the average of those totals. \`AVG(amount) GROUP BY user_id\` gives each user's average order, which is a different number. Say the grain before you aggregate.

**Learn more:** [SQLite aggregate functions and FILTER](https://www.sqlite.org/lang_aggfunc.html) · [PostgreSQL aggregate functions](https://www.postgresql.org/docs/current/functions-aggregate.html)
`
      },
      {
        id: 'ctes', title: 'CTEs and recursive CTEs',
        body: `
A **[common table expression](https://en.wikipedia.org/wiki/Common_table_expression)** (CTE) is a named subquery written with \`WITH name AS (...)\` before the main query. It exists only for that statement. CTEs turn a nested query into a readable top-to-bottom pipeline, which is exactly how you want to *talk through* an interview answer: "first I compute X, then Y, then I join them."

\`\`\`sql
WITH paid AS (SELECT * FROM orders WHERE status = 'paid'),
     per_user AS (SELECT user_id, SUM(amount) AS spent FROM paid GROUP BY user_id)
SELECT * FROM per_user WHERE spent > 50;
\`\`\`

**Performance is engine-specific.** PostgreSQL 12+ inlines a non-recursive CTE that is referenced once (unless you write \`MATERIALIZED\`); some engines compute a CTE once and reuse it, others re-run it for every reference. In warehouses a CTE is just a named subquery to the optimizer. Do not promise that a CTE "caches" anything.

**Recursive CTEs** repeat a query until it produces no new rows. Structure: an *anchor* member (the starting rows) \`UNION ALL\` a *recursive* member that refers to the CTE itself. Each round feeds the previous round's new rows back in. Classic uses: walking a **hierarchy** (org chart, folder tree, bill of materials) and generating **series** (dates, numbers).

\`\`\`sql
WITH RECURSIVE chain(emp_id, name, depth, path) AS (
  SELECT emp_id, name, 0, name FROM employees WHERE manager_id IS NULL   -- anchor
  UNION ALL
  SELECT e.emp_id, e.name, c.depth + 1, c.path || ' > ' || e.name          -- recursive
  FROM employees e JOIN chain c ON e.manager_id = c.emp_id
)
SELECT depth, name, path FROM chain ORDER BY path;
-- depth | name | path
-- ------+------+-----------------------
-- 0     | Maya | Maya
-- 1     | Lin  | Maya > Lin
-- 1     | Raj  | Maya > Raj
-- 2     | Omar | Maya > Raj > Omar
-- 1     | Zoe  | Maya > Zoe
-- 2     | Ivy  | Maya > Zoe > Ivy
-- 2     | Kai  | Maya > Zoe > Kai
-- 3     | Tom  | Maya > Zoe > Kai > Tom
\`\`\`

A **date series** (also called a *date spine*: one row per day) is needed whenever days with no data must still appear, for example a daily revenue chart where a quiet day should show 0 instead of disappearing:

\`\`\`sql
WITH RECURSIVE days(day) AS (
  SELECT '2024-03-01'
  UNION ALL
  SELECT date(day, '+1 day') FROM days WHERE day < '2024-03-05'
)
SELECT d.day, COUNT(l.user_id) AS active_users
FROM days d LEFT JOIN logins l ON l.day = d.day
GROUP BY d.day ORDER BY d.day;
-- day        | active_users
-- -----------+-------------
-- 2024-03-01 | 2
-- 2024-03-02 | 2
-- 2024-03-03 | 2
-- 2024-03-04 | 0
-- 2024-03-05 | 1
\`\`\`

March 4 has no logins but still appears with 0, because the spine is on the left of the join and \`COUNT(l.user_id)\` counts only matches.

**Safety:** a recursive CTE over data with a cycle (A manages B manages A) never ends. Guard with a depth limit (\`WHERE c.depth < 20\`), or track the path and stop when a node repeats; PostgreSQL 14+ also has a \`CYCLE\` clause. SQL Server writes \`WITH\` without \`RECURSIVE\` and stops at 100 levels by default (\`OPTION (MAXRECURSION n)\`); MySQL 8 caps depth with \`cte_max_recursion_depth\`.

**Built-in series:** PostgreSQL \`generate_series\`, BigQuery \`GENERATE_DATE_ARRAY\` with \`UNNEST\`, Spark \`sequence\` with \`explode\`. In a warehouse, the usual answer is a permanent calendar (date dimension) table.

**Interview trap:** using \`UNION\` instead of \`UNION ALL\` in the recursive part. Some engines reject it, and where allowed it deduplicates every round, which is slower and can hide a bug.

**Learn more:** [PostgreSQL WITH queries](https://www.postgresql.org/docs/current/queries-with.html) · [SQLite WITH clause](https://www.sqlite.org/lang_with.html) · [Hierarchical and recursive queries, Wikipedia](https://en.wikipedia.org/wiki/Hierarchical_and_recursive_queries_in_SQL)
`
      },
      {
        id: 'window-ranking', title: 'Window functions I: PARTITION BY and ranking',
        body: `
A **[window function](https://en.wikipedia.org/wiki/Window_function_(SQL))** computes a value for each row from a set of related rows (its *window*) *without* collapsing them. \`GROUP BY\` turns 8 employees into 2 department rows; a window function keeps all 8 rows and adds a column such as "rank within department". The syntax is \`function() OVER (PARTITION BY ... ORDER BY ... frame)\`:

- \`PARTITION BY\` splits rows into independent groups (like \`GROUP BY\`, but rows survive). Omit it and the whole result is one partition.
- \`ORDER BY\` orders rows inside each partition; ranking and offset functions need it.
- The *frame* (next section) says which rows around the current one an aggregate sees.

**Ranking functions** differ only in how they treat ties:

\`\`\`sql
SELECT dept, name, salary,
       ROW_NUMBER() OVER w AS row_num,
       RANK()       OVER w AS rnk,
       DENSE_RANK() OVER w AS dense,
       NTILE(2)     OVER w AS half
FROM employees
WINDOW w AS (PARTITION BY dept ORDER BY salary DESC)
ORDER BY dept, salary DESC, name;
-- dept  | name | salary | row_num | rnk | dense | half
-- ------+------+--------+---------+-----+-------+-----
-- Eng   | Maya | 200    | 1       | 1   | 1     | 1
-- Eng   | Lin  | 150    | 3       | 2   | 2     | 2
-- Eng   | Raj  | 150    | 2       | 2   | 2     | 1
-- Eng   | Omar | 120    | 4       | 4   | 3     | 2
-- Sales | Zoe  | 180    | 1       | 1   | 1     | 1
-- Sales | Ivy  | 110    | 3       | 2   | 2     | 2
-- Sales | Kai  | 110    | 2       | 2   | 2     | 1
-- Sales | Tom  | 90     | 4       | 4   | 3     | 2
\`\`\`

- \`ROW_NUMBER\` numbers 1, 2, 3, 4 with no ties. Raj and Lin both earn 150 and get 2 and 3 in *some* order: without a unique tie-breaker the order is arbitrary and can change between runs.
- \`RANK\` gives ties the same number and then skips (1, 2, 2, 4), like a sports podium.
- \`DENSE_RANK\` gives ties the same number without gaps (1, 2, 2, 3).
- \`NTILE(n)\` splits the ordered partition into n buckets as evenly as possible (quartiles, deciles).

The \`WINDOW w AS (...)\` clause names a window once and reuses it (PostgreSQL, SQLite, MySQL, Spark, BigQuery support it; SQL Server added it in 2022). Otherwise repeat the \`OVER (...)\` text.

**Which to pick:** "the 2nd highest salary" as a value is \`DENSE_RANK = 2\` (a tie for first should not consume 2nd place). "Exactly one row per group" (deduplication) is \`ROW_NUMBER\` with a deterministic tie-breaker. "Top 3 products, ties included" is \`RANK <= 3\` or \`DENSE_RANK <= 3\` depending on whether a tie should push others out. Say which tie rule you are using out loud; interviewers often probe exactly this.

**Window results can be combined with aggregates.** Windows run after \`GROUP BY\`, so \`RANK() OVER (ORDER BY SUM(amount) DESC)\` ranks groups by their total in one query. And a window aggregate with an empty \`OVER ()\` puts a total on every row, which makes percent-of-total a one-liner: \`100.0 * salary / SUM(salary) OVER (PARTITION BY dept)\`.

**Interview trap:** filtering on a window in \`WHERE\` (\`WHERE ROW_NUMBER() OVER (...) = 1\`) is an error, because \`WHERE\` runs first. Wrap it in a subquery/CTE or use \`QUALIFY\` (Snowflake, BigQuery, Databricks, Spark 4.2+).

**Learn more:** [PostgreSQL window function tutorial](https://www.postgresql.org/docs/current/tutorial-window.html) · [SQLite window functions](https://www.sqlite.org/windowfunctions.html)
`
      },
      {
        id: 'window-frames', title: 'Window functions II: LAG, LEAD, running totals and frames',
        body: `
**Offset functions** read another row of the same partition: \`LAG(x, n, default)\` looks n rows back, \`LEAD(x, n, default)\` n rows ahead (n defaults to 1). They replace most "compare with previous row" self-joins. \`FIRST_VALUE(x)\` and \`LAST_VALUE(x)\` read the first and last row of the *frame*.

A **frame** is the slice of the partition, relative to the current row, that a window aggregate (\`SUM\`, \`AVG\`, \`FIRST_VALUE\`...) sees. Two frame units matter:

- \`ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\`: physical rows, exactly the current row and the 2 before it.
- \`RANGE BETWEEN ...\`: rows whose \`ORDER BY\` *value* falls in a range. All rows with the same value (*peers*) are included together.

**The default frame trap.** With \`ORDER BY\` and no explicit frame, the default is \`RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\`. That is a running total, but tied rows are peers, so they get the *same* total:

\`\`\`sql
SELECT name, salary,
       SUM(salary) OVER (ORDER BY salary) AS default_range,
       SUM(salary) OVER (ORDER BY salary, emp_id
                         ROWS UNBOUNDED PRECEDING) AS running_rows
FROM employees WHERE dept = 'Eng'
ORDER BY salary, emp_id;
-- name | salary | default_range | running_rows
-- -----+--------+---------------+-------------
-- Omar | 120    | 120           | 120
-- Raj  | 150    | 420           | 270
-- Lin  | 150    | 420           | 420
-- Maya | 200    | 620           | 620
\`\`\`

Raj and Lin both show 420 in the \`RANGE\` column. For a running total, use \`ROWS\` and a unique ordering.

**Moving averages and offsets in one query:**

\`\`\`sql
SELECT order_id, order_date, amount,
       LAG(amount) OVER w AS prev_amount,
       amount - LAG(amount) OVER w AS change,
       ROUND(AVG(amount) OVER (ORDER BY order_date
             ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS avg_last_3,
       FIRST_VALUE(order_date) OVER w AS first_order
FROM orders WHERE user_id = 1
WINDOW w AS (ORDER BY order_date)
ORDER BY order_date;
-- order_id | order_date | amount | prev_amount | change | avg_last_3 | first_order
-- ---------+------------+--------+-------------+--------+------------+------------
-- 10       | 2024-01-05 | 40.0   | NULL        | NULL   | 40.0       | 2024-01-05
-- 11       | 2024-01-20 | 25.0   | 40.0        | -15.0  | 32.5       | 2024-01-05
-- 15       | 2024-03-02 | 80.0   | 25.0        | 55.0   | 48.33      | 2024-01-05
\`\`\`

The first row has no previous row, so \`LAG\` is NULL (pass a default as the third argument if you want 0). \`AVG\` over the frame averages whatever rows exist, so early rows average fewer values.

**LAST_VALUE trap:** with the default frame ending at the current row, \`LAST_VALUE(x) OVER (ORDER BY d)\` returns the current row's value, not the partition's last. Use \`ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING\`, or simply \`FIRST_VALUE\` with the order reversed.

**ROWS is not days.** \`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW\` is a 7-day window only if there is exactly one row per day. With gaps, either densify with a date spine first or use a \`RANGE\` frame on a date: PostgreSQL \`RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW\`; SQLite accepts numeric \`RANGE\` offsets, so order by \`julianday(day)\` and use \`6 PRECEDING\`. The practice set has an exercise on exactly this.

**Interview trap:** "running total per user" needs \`PARTITION BY user_id\`; forgetting it gives one running total across everyone. And a window cannot see rows the \`WHERE\` clause removed: if you filter to March, \`LAG\` on the first March row returns NULL, not February's value. Compute the window in an inner query, then filter.

**Learn more:** [PostgreSQL window function calls and frames](https://www.postgresql.org/docs/current/sql-expressions.html#SYNTAX-WINDOW-FUNCTIONS) · [PostgreSQL window functions list](https://www.postgresql.org/docs/current/functions-window.html)
`
      },
      {
        id: 'top-n-dedupe', title: 'Top-N per group and deduplication',
        body: `
**Top-N per group** ("the 2 highest-paid people in each department", "each user's latest order") is the most asked window pattern. Recipe: rank inside the partition, then filter in an outer query.

\`\`\`sql
WITH ranked AS (
  SELECT dept, name, salary,
         DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS r
  FROM employees
)
SELECT dept, name, salary, r FROM ranked WHERE r <= 2 ORDER BY dept, r, name;
-- dept  | name | salary | r
-- ------+------+--------+--
-- Eng   | Maya | 200    | 1
-- Eng   | Lin  | 150    | 2
-- Eng   | Raj  | 150    | 2
-- Sales | Zoe  | 180    | 1
-- Sales | Ivy  | 110    | 2
-- Sales | Kai  | 110    | 2
\`\`\`

Both departments return three people because of ties for second place (Raj and Lin, Kai and Ivy). With \`ROW_NUMBER\` one of them would be dropped at random. Ask the interviewer which behaviour they want.

**Deduplication keeping the latest row.** Raw data from APIs, change-data-capture feeds and retried loads contains several versions of the same key. The pattern is the same ranking with \`ROW_NUMBER\`, ordered newest first, keeping row 1:

\`\`\`sql
WITH ranked AS (
  SELECT o.*, ROW_NUMBER() OVER (PARTITION BY user_id
                                 ORDER BY order_date DESC, order_id DESC) AS rn
  FROM orders o
  WHERE user_id IS NOT NULL
)
SELECT user_id, order_id, order_date, amount FROM ranked WHERE rn = 1;
-- user_id | order_id | order_date | amount
-- --------+----------+------------+-------
-- 1       | 15       | 2024-03-02 | 80.0
-- 2       | 13       | 2024-02-03 | 35.0
-- 3       | 16       | 2024-03-15 | 20.0
\`\`\`

The \`order_id DESC\` tie-breaker matters: if two versions share a timestamp, a deterministic second key guarantees reruns produce the same answer. In change feeds the natural tie-breaker is the log sequence number or offset.

**Shorter dialect forms:**

\`\`\`sql
-- Snowflake, BigQuery, Databricks, Spark 4.2+
SELECT * FROM orders
QUALIFY ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date DESC) = 1;

-- PostgreSQL only: one row per user_id, the first in ORDER BY
SELECT DISTINCT ON (user_id) * FROM orders ORDER BY user_id, order_date DESC;
\`\`\`

**Why not \`MAX\` and join back?** \`SELECT user_id, MAX(order_date) ... GROUP BY user_id\` then joining to \`orders\` on both columns works, but if two orders share the max date you get both (fan-out), and it reads the table twice. The window version is one pass and handles ties explicitly.

**Removing duplicates permanently.** In an OLTP database you can delete all but the kept row (\`DELETE ... WHERE id NOT IN (SELECT id FROM ranked WHERE rn = 1)\`, careful with NULLs). In a warehouse or lakehouse the usual move is to rewrite: \`CREATE OR REPLACE TABLE t AS SELECT ... QUALIFY ROW_NUMBER() ... = 1\`, or \`MERGE\` only the latest version of each key into the target.

**Exact duplicates** (every column identical) are found with \`GROUP BY\` all columns \`HAVING COUNT(*) > 1\`, and removed with \`SELECT DISTINCT\`. Duplicates usually mean a non-*idempotent* load: running it twice inserted rows twice. Fix the load (upsert on the key) rather than deduplicating forever downstream.

**Interview trap:** "second highest salary" with \`ORDER BY salary DESC LIMIT 1 OFFSET 1\` returns 180 here, correct only because nobody ties Maya's 200: with a tie for first it would return the top salary again. \`DENSE_RANK() = 2\` (or \`MAX(salary) WHERE salary < (SELECT MAX(salary) ...)\`) is the robust answer, and it should return NULL when there is no second value.

**Learn more:** [Snowflake QUALIFY](https://docs.snowflake.com/en/sql-reference/constructs/qualify) · [PostgreSQL DISTINCT ON](https://www.postgresql.org/docs/current/sql-select.html#SQL-DISTINCT)
`
      },
      {
        id: 'gaps-islands', title: 'Gaps and islands, streaks and consecutive days',
        body: `
**Gaps and islands** is the family of problems about runs in ordered data. An *island* is a maximal run of consecutive values (login days in a row, a machine's uninterrupted uptime); a *gap* is the hole between islands. Interview forms: "longest login streak per user", "users active 3+ days in a row", "find missing invoice numbers", "merge back-to-back bookings".

**The row-number trick.** Inside an island the value and its row number both increase by exactly 1, so \`value - ROW_NUMBER()\` stays constant. That constant labels the island:

\`\`\`sql
SELECT user_id, day,
       ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) AS rn,
       date(day, '-' || ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) || ' day') AS grp
FROM logins ORDER BY user_id, day;
-- user_id | day        | rn | grp
-- --------+------------+----+-----------
-- 1       | 2024-03-01 | 1  | 2024-02-29
-- 1       | 2024-03-02 | 2  | 2024-02-29
-- 1       | 2024-03-03 | 3  | 2024-02-29
-- 1       | 2024-03-05 | 4  | 2024-03-01
-- 2       | 2024-03-02 | 1  | 2024-03-01
-- 2       | 2024-03-03 | 2  | 2024-03-01
-- 3       | 2024-03-01 | 1  | 2024-02-29
\`\`\`

User 1's first three days share \`grp = 2024-02-29\`; March 5 starts a new island. Then group by the label:

\`\`\`sql
WITH g AS (
  SELECT user_id, day,
         julianday(day) - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) AS grp
  FROM (SELECT DISTINCT user_id, day FROM logins)
)
SELECT user_id, MIN(day) AS streak_start, MAX(day) AS streak_end, COUNT(*) AS days
FROM g GROUP BY user_id, grp
ORDER BY user_id, streak_start;
-- user_id | streak_start | streak_end | days
-- --------+--------------+------------+-----
-- 1       | 2024-03-01   | 2024-03-03 | 3
-- 1       | 2024-03-05   | 2024-03-05 | 1
-- 2       | 2024-03-02   | 2024-03-03 | 2
-- 3       | 2024-03-01   | 2024-03-01 | 1
\`\`\`

From here "longest streak per user" is a top-1-per-group on these islands, and "3+ consecutive days" is \`HAVING COUNT(*) >= 3\`.

**Deduplicate first.** If a user logs in twice on one day, the row number advances but the date does not, and the island breaks in two. That is why the query reads \`SELECT DISTINCT\`. (Alternatively use \`DENSE_RANK\`, which gives duplicates the same number.)

**Finding gaps** is easier with \`LEAD\`: compare each value with the next one.

\`\`\`sql
SELECT user_id, day AS gap_after, next_day,
       julianday(next_day) - julianday(day) - 1 AS missing_days
FROM (SELECT user_id, day, LEAD(day) OVER (PARTITION BY user_id ORDER BY day) AS next_day
      FROM logins)
WHERE julianday(next_day) - julianday(day) > 1;
-- user_id | gap_after  | next_day   | missing_days
-- --------+------------+------------+-------------
-- 1       | 2024-03-03 | 2024-03-05 | 1.0
\`\`\`

**A second technique (flag and running sum)** works when "consecutive" is not a fixed step, for example "a new run starts when the status changes" or "when the gap exceeds 30 minutes": flag the rows that start a new island with \`LAG\`, then a running \`SUM\` of the flags numbers the islands. The next section uses it for sessions. Learn both: the subtraction trick is shorter, the flag trick is more general.

**Dialect notes:** date minus integer is \`day - rn\` in PostgreSQL (for \`date\` columns), \`DATEADD(day, -rn, day)\` in SQL Server, \`DATE_SUB(day, INTERVAL rn DAY)\` in MySQL and BigQuery, \`date_sub(day, rn)\` in Spark.

**Interview trap:** ordering by a string that is not ISO-formatted (\`'3/10/2024'\` sorts before \`'3/9/2024'\`). Convert to a real date first. Ask whether "consecutive" means calendar days or "every day the user was expected to log in" (business days).

**Learn more:** [SQLite date and time functions](https://www.sqlite.org/lang_datefunc.html) · [PostgreSQL window functions](https://www.postgresql.org/docs/current/functions-window.html)
`
      },
      {
        id: 'sessionization', title: 'Sessionization of event streams',
        body: `
**Sessionization** groups a user's events into *sessions*: bursts of activity separated by idle time. Web analytics usually closes a session after 30 minutes of inactivity (a convention, not a law; ask the interviewer). Sessions drive metrics such as sessions per user, session length and events per session.

It is a gaps-and-islands problem where the step is not fixed, so use the **flag and running sum** technique:

1. For each event, get the previous event's time for the same user with \`LAG\`.
2. Flag the event as a session start (1) if there is no previous event or the gap exceeds the timeout; otherwise 0.
3. A running \`SUM\` of the flags per user is the session number.
4. Aggregate by user and session number.

\`\`\`sql
WITH flagged AS (
  SELECT user_id, ts, event,
         CASE WHEN LAG(ts) OVER w IS NULL
                OR strftime('%s', ts) - strftime('%s', LAG(ts) OVER w) > 30 * 60
              THEN 1 ELSE 0 END AS new_session
  FROM events
  WINDOW w AS (PARTITION BY user_id ORDER BY ts)
), numbered AS (
  SELECT *, SUM(new_session) OVER (PARTITION BY user_id ORDER BY ts
                                   ROWS UNBOUNDED PRECEDING) AS session_no
  FROM flagged
)
SELECT user_id, session_no, MIN(ts) AS started, MAX(ts) AS ended, COUNT(*) AS events,
       (strftime('%s', MAX(ts)) - strftime('%s', MIN(ts))) / 60 AS minutes
FROM numbered
GROUP BY user_id, session_no
ORDER BY user_id, session_no;
-- user_id | session_no | started          | ended            | events | minutes
-- --------+------------+------------------+------------------+--------+--------
-- 1       | 1          | 2024-03-01 09:00 | 2024-03-01 09:12 | 3      | 12
-- 1       | 2          | 2024-03-01 11:00 | 2024-03-01 11:00 | 1      | 0
-- 2       | 1          | 2024-03-01 10:00 | 2024-03-01 10:20 | 2      | 20
-- 2       | 2          | 2024-03-01 10:55 | 2024-03-01 10:55 | 1      | 0
-- 3       | 1          | 2024-03-01 12:00 | 2024-03-01 12:00 | 1      | 0
\`\`\`

User 1 is idle from 09:12 to 11:00, so 11:00 starts session 2. User 2's gaps are 20 and 35 minutes, so the 10:55 view starts a new session.

Details worth saying out loud:

- \`strftime('%s', ts)\` converts to whole seconds since 1970, so the difference is exact. PostgreSQL: \`ts - LAG(ts) OVER w > interval '30 minutes'\`; BigQuery: \`TIMESTAMP_DIFF(ts, prev, MINUTE) > 30\`; Spark: \`unix_timestamp(ts) - unix_timestamp(prev) > 1800\`.
- A single-event session has length 0. Some teams add a fixed duration for the last event; it is a business decision.
- A session ID that is stable across reruns can be built as \`user_id || '-' || session_no\` or a hash of user and session start time.
- Ties: two events with the same timestamp make the order arbitrary. Add an event ID as a tie-breaker.

**At scale:** the window needs all of a user's events sorted together, so in Spark this is a shuffle by \`user_id\` plus a sort. Skewed users (bots with millions of events) make one task slow; filter bots first. For streaming data, Spark Structured Streaming has a built-in \`session_window\` function, and Apache Flink has session windows; there the challenge is late events that arrive after a session was closed.

**Interview trap:** using a fixed clock bucket ("events in the same hour") instead of inactivity gaps. A session from 09:50 to 10:10 would be split in two. Another trap: forgetting \`PARTITION BY user_id\`, so one user's event "continues" another user's session.

**Learn more:** [Spark session windows (Structured Streaming guide)](https://spark.apache.org/docs/latest/streaming/apis-on-dataframes-and-datasets.html) · [SQLite window functions](https://www.sqlite.org/windowfunctions.html)
`
      },
      {
        id: 'retention-funnel', title: 'Retention cohorts and funnel conversion',
        body: `
**[Cohort analysis](https://en.wikipedia.org/wiki/Cohort_analysis)** groups users by when they started (their *cohort*, often signup week or month) and tracks what fraction is still active N periods later. **Retention** answers "do people come back?", and comparing cohorts shows whether the product is getting better.

Recipe:
1. Cohort per user (signup month, or first activity month).
2. Activity per user per period, deduplicated.
3. Period number = activity period minus cohort period.
4. Count distinct active users per cohort and period, divide by cohort size.

\`\`\`sql
WITH cohort AS (
  SELECT user_id, substr(signup_date, 1, 7) AS cohort FROM users
), activity AS (
  SELECT DISTINCT user_id, substr(order_date, 1, 7) AS month FROM orders
), sized AS (
  SELECT cohort, COUNT(*) AS size FROM cohort GROUP BY cohort
)
SELECT c.cohort, s.size,
       (CAST(substr(a.month, 6, 2) AS INT) - CAST(substr(c.cohort, 6, 2) AS INT)) AS month_n,
       COUNT(*) AS active,
       ROUND(100.0 * COUNT(*) / s.size, 1) AS pct
FROM cohort c
JOIN activity a ON a.user_id = c.user_id AND a.month >= c.cohort
JOIN sized s ON s.cohort = c.cohort
GROUP BY c.cohort, month_n
ORDER BY c.cohort, month_n;
-- cohort  | size | month_n | active | pct
-- --------+------+---------+--------+------
-- 2024-01 | 2    | 0       | 2      | 100.0
-- 2024-01 | 2    | 1       | 1      | 50.0
-- 2024-01 | 2    | 2       | 1      | 50.0
-- 2024-02 | 2    | 0       | 1      | 50.0
-- 2024-02 | 2    | 1       | 1      | 50.0
\`\`\`

(The month arithmetic only works within one year; use \`year * 12 + month\` or \`DATEDIFF(month, ...)\` in real code.) March's cohort (Eve) has no orders, so it does not appear at all. A real report starts from the cohort table and left-joins activity so empty cells show 0, and shows cells whose period has not happened yet as blank.

A **funnel** measures how many users pass each step of a flow (view, add to cart, buy) and the conversion between steps. The key subtlety is *order*: a purchase should count only if it happened after the cart, which happened after the view. Conditional aggregation per user, then comparisons:

\`\`\`sql
WITH per_user AS (
  SELECT user_id,
         MIN(CASE WHEN event = 'view' THEN ts END) AS viewed,
         MIN(CASE WHEN event = 'cart' THEN ts END) AS carted,
         MIN(CASE WHEN event = 'buy'  THEN ts END) AS bought
  FROM events GROUP BY user_id
)
SELECT COUNT(viewed) AS step1_view,
       COUNT(CASE WHEN carted > viewed THEN 1 END) AS step2_cart,
       COUNT(CASE WHEN bought > carted AND carted > viewed THEN 1 END) AS step3_buy,
       ROUND(100.0 * COUNT(CASE WHEN bought > carted AND carted > viewed THEN 1 END)
             / COUNT(viewed), 1) AS overall_pct
FROM per_user;
-- step1_view | step2_cart | step3_buy | overall_pct
-- -----------+------------+-----------+------------
-- 3          | 2          | 1         | 33.3
\`\`\`

Comparisons with NULL are UNKNOWN, so a user who never carted fails \`carted > viewed\` and is not counted, which is what we want. Using the *first* time of each event is a simplification; a stricter funnel takes the first cart *after* the first view (the practice set does that with joins).

Define these before you write SQL: the conversion window (must the purchase be within 7 days of the view?), whether a user can enter the funnel more than once, and whether steps must be in the same session.

**Interview trap:** computing retention from the activity table alone. Users with no activity vanish, the denominator shrinks, and retention looks better than it is. Always divide by the cohort size from the users table.

**Learn more:** [Cohort analysis, Wikipedia](https://en.wikipedia.org/wiki/Cohort_analysis) · [Funnel analysis, Wikipedia](https://en.wikipedia.org/wiki/Funnel_analysis)
`
      },
      {
        id: 'reporting-patterns', title: 'YoY growth, medians and percentiles, pivot and unpivot',
        body: `
**Growth over time.** Period-over-period growth is \`(current - previous) / previous\`. The robust way to find "the same month last year" is to **join on the date shifted by one year**, not \`LAG(x, 12)\`: \`LAG\` counts rows, so one missing month silently compares the wrong months.

\`\`\`sql
CREATE TABLE monthly (month TEXT PRIMARY KEY, revenue INTEGER);
INSERT INTO monthly VALUES ('2023-01-01', 100), ('2023-03-01', 90),
  ('2024-01-01', 130), ('2024-02-01', 110), ('2024-03-01', 117);
SELECT c.month, c.revenue, p.revenue AS last_year,
       ROUND(100.0 * (c.revenue - p.revenue) / NULLIF(p.revenue, 0), 1) AS yoy_pct
FROM monthly c
LEFT JOIN monthly p ON p.month = date(c.month, '-1 year')
WHERE c.month >= '2024-01-01'
ORDER BY c.month;
-- month      | revenue | last_year | yoy_pct
-- -----------+---------+-----------+--------
-- 2024-01-01 | 130     | 100       | 30.0
-- 2024-02-01 | 110     | NULL      | NULL
-- 2024-03-01 | 117     | 90        | 30.0
\`\`\`

February 2024 correctly has no prior year (February 2023 is missing). Over these five rows, \`LAG(revenue, 2)\` for March 2024 would return January 2024, not March 2023: a row offset assumes no gaps. \`NULLIF\` prevents division by zero.

**Median and percentiles.** The [median](https://en.wikipedia.org/wiki/Median) is the middle value (the average of the two middle values for an even count). It resists outliers, which is why "median order value" is asked more than average. Built-ins (not run):

\`\`\`sql
-- PostgreSQL / Snowflake: interpolated (CONT) or an actual data value (DISC)
SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY amount) AS median,
       percentile_cont(0.9) WITHIN GROUP (ORDER BY amount) AS p90
FROM orders;
-- SQL Server: PERCENTILE_CONT(...) WITHIN GROUP (...) OVER (PARTITION BY ...)  (window only)
-- BigQuery: APPROX_QUANTILES(amount, 100)[OFFSET(50)];  Spark: percentile_approx / median (3.4+)
\`\`\`

Without a built-in (SQLite, MySQL), rank and pick the middle:

\`\`\`sql
WITH r AS (
  SELECT amount, ROW_NUMBER() OVER (ORDER BY amount) AS rn, COUNT(*) OVER () AS n
  FROM orders WHERE amount IS NOT NULL
)
SELECT AVG(amount) AS median FROM r WHERE rn IN ((n + 1) / 2, (n + 2) / 2);
-- median
-- ------
-- 35.0
\`\`\`

Seven amounts, so the 4th (35.0) is the median. \`PERCENT_RANK\` and \`CUME_DIST\` window functions give each row's percentile position.

**Pivot** turns rows into columns (one column per category); **unpivot** turns columns into rows. Portable pivot = conditional aggregation; portable unpivot = \`UNION ALL\`:

\`\`\`sql
SELECT user_id,
       SUM(CASE WHEN event = 'view' THEN 1 ELSE 0 END) AS views,
       SUM(CASE WHEN event = 'cart' THEN 1 ELSE 0 END) AS carts,
       SUM(CASE WHEN event = 'buy'  THEN 1 ELSE 0 END) AS buys
FROM events GROUP BY user_id;
-- user_id | views | carts | buys
-- --------+-------+-------+-----
-- 1       | 2     | 1     | 1
-- 2       | 2     | 1     | 0
-- 3       | 1     | 0     | 0
\`\`\`

\`\`\`sql
SELECT name, 'salary' AS metric, salary AS value FROM employees WHERE emp_id = 1
UNION ALL
SELECT name, 'manager_id', manager_id FROM employees WHERE emp_id = 1;
-- name | metric     | value
-- -----+------------+------
-- Maya | salary     | 200
-- Maya | manager_id | NULL
\`\`\`

SQL Server, Snowflake, BigQuery and Spark have \`PIVOT\`/\`UNPIVOT\` operators, but all need the output columns listed in advance; truly dynamic columns require generating the SQL.

**Interview trap:** pivoting with \`ELSE 0\` when absence should be NULL (or the reverse); and \`UNION\` instead of \`UNION ALL\` in an unpivot, which silently removes duplicate rows.

**Learn more:** [T-SQL PIVOT and UNPIVOT](https://learn.microsoft.com/en-us/sql/t-sql/queries/from-using-pivot-and-unpivot) · [PostgreSQL ordered-set aggregates](https://www.postgresql.org/docs/current/functions-aggregate.html)
`
      },
      {
        id: 'upsert-merge', title: 'Upserts and MERGE',
        body: `
An **upsert** inserts a row, or updates it if a row with the same key already exists. Pipelines need it because loads must be **idempotent**: running the same load twice (after a retry, a backfill, a duplicate message) must leave the same result, not duplicate rows. "Insert everything again" is not idempotent; "upsert on the business key" is.

**INSERT ... ON CONFLICT** (PostgreSQL 9.5+, SQLite 3.24+) needs a unique constraint or primary key to detect the conflict. \`excluded\` refers to the row you tried to insert:

\`\`\`sql
CREATE TABLE dim_user (user_id INTEGER PRIMARY KEY, email TEXT, updated_at TEXT);
INSERT INTO dim_user VALUES (1, 'ana@old.io', '2024-01-01'), (2, 'bao@ex.io', '2024-01-01');

INSERT INTO dim_user (user_id, email, updated_at) VALUES
  (1, 'ana@new.io', '2024-03-01'),     -- existing key: update
  (2, 'bao@stale.io', '2023-12-01'),   -- existing key, older data: ignore
  (3, 'cy@ex.io', '2024-03-01')        -- new key: insert
ON CONFLICT (user_id) DO UPDATE
  SET email = excluded.email, updated_at = excluded.updated_at
  WHERE excluded.updated_at > dim_user.updated_at;

SELECT * FROM dim_user ORDER BY user_id;
-- user_id | email      | updated_at
-- --------+------------+-----------
-- 1       | ana@new.io | 2024-03-01
-- 2       | bao@ex.io  | 2024-01-01
-- 3       | cy@ex.io   | 2024-03-01
\`\`\`

The \`WHERE\` on the update protects against **out-of-order** data: a late, older record does not overwrite a newer one. MySQL spells it \`INSERT ... ON DUPLICATE KEY UPDATE\`.

**[MERGE](https://en.wikipedia.org/wiki/Merge_(SQL))** is the SQL-standard statement for synchronizing a target with a source: per source row, decide \`WHEN MATCHED\` (update or delete) or \`WHEN NOT MATCHED\` (insert). It is the workhorse of warehouses and lakehouses. Supported in SQL Server, Oracle, PostgreSQL 15+, Snowflake, BigQuery, and Spark/Databricks on table formats that support row-level changes (Delta Lake, Apache Iceberg). Not run here (SQLite has no \`MERGE\`):

\`\`\`sql
-- T-SQL / Snowflake / Databricks (Delta), almost identical
MERGE INTO dim_user AS t
USING (
  SELECT * FROM staging_users
  QUALIFY ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY updated_at DESC) = 1
) AS s                      -- T-SQL has no QUALIFY: dedupe in a CTE first
ON t.user_id = s.user_id
WHEN MATCHED AND s.op = 'D' THEN DELETE
WHEN MATCHED AND s.updated_at > t.updated_at THEN
  UPDATE SET email = s.email, updated_at = s.updated_at
WHEN NOT MATCHED AND s.op <> 'D' THEN
  INSERT (user_id, email, updated_at) VALUES (s.user_id, s.email, s.updated_at);
\`\`\`

Rules that interviews probe:

- **Deduplicate the source.** If two source rows match the same target row, SQL Server, Delta Lake and PostgreSQL raise an error, and Snowflake raises one by default for conflicting updates. Keep one row per key first.
- **Deletes** come from change feeds as a delete flag (a *tombstone*); handle them with \`WHEN MATCHED ... THEN DELETE\` or a soft-delete column.
- **SCD Type 2** (keep history: close the old version, insert a new one) needs two actions for one source row; the usual trick is to union the changed rows in twice with different merge keys, or do an update then an insert.
- **Cost:** in a lakehouse a \`MERGE\` rewrites every data file that contains a matched row. Partition or cluster the target on the merge key's natural filter (for example, date) and add that filter to \`ON\` so most files are skipped.

**Interview trap:** answering "how do you make a daily load safe to rerun?" with "truncate and reload". It works for small tables, but say the scalable options too: \`MERGE\` on the key, or overwrite only the affected partition (for example \`INSERT OVERWRITE\` of one day).

**Learn more:** [PostgreSQL MERGE](https://www.postgresql.org/docs/current/sql-merge.html) · [SQLite UPSERT](https://www.sqlite.org/lang_upsert.html) · [Databricks MERGE INTO](https://docs.databricks.com/aws/en/sql/language-manual/delta-merge-into)
`
      },
      {
        id: 'performance', title: 'Query performance: indexes, EXPLAIN, sargable filters, pruning',
        body: `
Interviewers for data roles ask "this query is slow, what do you check?". The answer differs between a row-store database (PostgreSQL, MySQL, SQL Server) and a columnar warehouse (BigQuery, Snowflake, Databricks).

**Indexes (row stores).** A [database index](https://en.wikipedia.org/wiki/Database_index), usually a B-tree, is a sorted structure that finds rows by key without scanning the table. Rules of thumb:

- A composite index \`(a, b)\` helps filters on \`a\` or on \`a\` and \`b\`, not on \`b\` alone (the *leftmost prefix* rule).
- A *covering* index contains every column the query needs, so the table itself is never read.
- Indexes speed reads and slow writes; low-selectivity columns (a yes/no flag) rarely benefit.

**EXPLAIN** shows the planner's chosen plan without running it; \`EXPLAIN ANALYZE\` (PostgreSQL) runs it and adds real timings and row counts. Look for full scans of big tables, row estimates that are far off, and sorts or hash tables spilling to disk. SQLite's version is \`EXPLAIN QUERY PLAN\`:

\`\`\`sql
CREATE INDEX idx_orders_date ON orders(order_date);
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE substr(order_date, 1, 4) = '2024';
-- id | parent | notused | detail
-- ---+--------+---------+------------
-- 2  | 0      | 0       | SCAN orders
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE order_date >= '2024-01-01' AND order_date < '2025-01-01';
-- id | parent | notused | detail
-- ---+--------+---------+--------------------------------------------------------------------------
-- 3  | 0      | 0       | SEARCH orders USING INDEX idx_orders_date (order_date>? AND order_date<?)
\`\`\`

A **[sargable](https://en.wikipedia.org/wiki/Sargable)** predicate (from "Search ARGument ABLE") is one the engine can answer with an index seek or range scan. Wrapping the column in a function (\`substr(order_date, ...)\`, \`YEAR(order_date)\`, \`LOWER(email)\`) hides the sorted order, so the first plan is a \`SCAN\` of every row while the range version is a \`SEARCH\` using the index. Same rule for \`col + 1 = 5\` (write \`col = 4\`) and leading wildcards (\`LIKE '%son'\`). If you must filter on an expression, some engines support an *expression index* on it.

**Warehouses and lakehouses** usually have no B-tree indexes. They store data in columnar files and skip work in other ways:

- **Column pruning:** only the selected columns are read. \`SELECT *\` on a wide table reads everything; in BigQuery's on-demand pricing it is billed by bytes scanned, so it costs money directly.
- **Partition pruning:** a table partitioned by date stores each day separately; a filter on the partition column lets the engine skip the other partitions. The same sargability rule applies: \`WHERE event_date >= '2024-03-01'\` prunes, a function on the partition column may not. BigQuery can require a partition filter on a table to prevent full scans.
- **Data skipping / clustering:** files keep min/max statistics per column, so a filter skips files whose range cannot match. Snowflake does this with *micro-partitions* and clustering keys; Delta Lake and Iceberg with file statistics, plus Z-ordering or liquid clustering on Databricks.

**General moves:** filter early and aggregate before joining (smaller joins), avoid \`DISTINCT\` as a fix for fan-out, prefer \`UNION ALL\` over \`UNION\`, replace correlated subqueries the planner cannot decorrelate, and use approximate functions (\`APPROX_COUNT_DISTINCT\`) when exactness is not required. In Spark, check for data skew and whether a small table is broadcast to avoid a shuffle.

**Interview trap:** "add an index" as the answer for a warehouse query, or "use a CTE to make it faster". Say how you would *measure* (the plan, bytes scanned, partitions read) before changing anything.

**Learn more:** [PostgreSQL: using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) · [BigQuery partitioned tables](https://cloud.google.com/bigquery/docs/partitioned-tables) · [Snowflake micro-partitions and clustering](https://docs.snowflake.com/en/user-guide/tables-clustering-micropartitions)
`
      },
      {
        id: 'dialects', title: 'Dialect differences that bite in interviews',
        body: `
Every engine implements the SQL standard plus its own extensions, and interview platforms run one specific engine (often PostgreSQL or MySQL; warehouse-focused companies may use Snowflake, BigQuery or Spark SQL). Ask "which dialect?" at the start. The table lists the spellings you are most likely to need, as of late 2026; when unsure, the portable defaults at the end of this section are safest.

| Need | PostgreSQL | MySQL 8 | SQL Server (T-SQL) | Spark SQL | BigQuery | Snowflake |
|---|---|---|---|---|---|---|
| First n rows | \`LIMIT n\` | \`LIMIT n\` | \`TOP n\` / \`OFFSET ... FETCH\` | \`LIMIT n\` | \`LIMIT n\` | \`LIMIT n\` / \`TOP n\` |
| FULL OUTER JOIN | yes | no (LEFT + UNION ALL) | yes | yes | yes | yes |
| Conditional count | \`FILTER (WHERE)\` | \`SUM(CASE ...)\` | \`SUM(CASE ...)\` | \`FILTER\` / \`count_if\` | \`COUNTIF\` | \`COUNT_IF\` |
| Filter on window | subquery | subquery | subquery | \`QUALIFY\` (4.2+) | \`QUALIFY\` | \`QUALIFY\` |
| Upsert | \`ON CONFLICT\`, \`MERGE\` (15+) | \`ON DUPLICATE KEY UPDATE\` | \`MERGE\` | \`MERGE INTO\` (Delta/Iceberg) | \`MERGE\` | \`MERGE\` |
| Median | \`percentile_cont(0.5) WITHIN GROUP\` | none built in | \`PERCENTILE_CONT ... OVER\` | \`median\` (3.4+), \`percentile\` | \`PERCENTILE_CONT(x, 0.5) OVER()\` | \`MEDIAN\` |
| Month start | \`date_trunc('month', d)\` | \`DATE_FORMAT(d, '%Y-%m-01')\` | \`DATETRUNC(month, d)\` (2022+) | \`date_trunc('MONTH', d)\` | \`DATE_TRUNC(d, MONTH)\` | \`DATE_TRUNC('MONTH', d)\` |
| Days between | \`d2 - d1\` (dates) | \`DATEDIFF(d2, d1)\` | \`DATEDIFF(day, d1, d2)\` | \`datediff(d2, d1)\` | \`DATE_DIFF(d2, d1, DAY)\` | \`DATEDIFF(day, d1, d2)\` |
| Date series | \`generate_series\` | recursive CTE | recursive CTE | \`sequence\` + \`explode\` | \`GENERATE_DATE_ARRAY\` | recursive CTE / \`GENERATOR\` |
| String aggregate | \`string_agg\` | \`GROUP_CONCAT\` | \`STRING_AGG\` | \`array_join(collect_list(x), ',')\` | \`STRING_AGG\` | \`LISTAGG\` |
| NULL-safe equal | \`IS NOT DISTINCT FROM\` | \`<=>\` | \`IS NOT DISTINCT FROM\` (2022+) | \`<=>\` | \`IS NOT DISTINCT FROM\` | \`IS NOT DISTINCT FROM\`, \`EQUAL_NULL\` |
| Semi / anti join | \`EXISTS\` | \`EXISTS\` | \`EXISTS\` | \`LEFT SEMI\` / \`LEFT ANTI JOIN\` | \`EXISTS\` | \`EXISTS\` |

More differences that cause silent wrong answers, not just errors:

- **Integer division:** \`5 / 2\` is 2 in PostgreSQL, SQL Server and SQLite, but 2.5 in MySQL, BigQuery (\`/\` returns FLOAT64), Spark and Snowflake. Multiply by \`1.0\` or \`CAST\` when you need a fraction; it is harmless everywhere.
- **String concatenation:** \`||\` in PostgreSQL, SQLite, Snowflake, BigQuery and Spark; \`+\` or \`CONCAT\` in SQL Server; \`CONCAT()\` in MySQL (where \`||\` means OR by default). \`CONCAT\` is the most portable.
- **Identifiers and case:** PostgreSQL folds unquoted names to lower case, Snowflake to upper case. Quoted \`"MyCol"\` is case-sensitive in both. MySQL and BigQuery use backticks for quoting.
- **Booleans:** SQL Server has no boolean column type (use \`BIT\`); SQLite stores them as 1/0.
- **Week numbering, time zones and timestamp types** differ everywhere. In data work, store UTC and convert at the edges.

**Portable defaults for interviews:** \`CASE\` instead of \`FILTER\`/\`IIF\`; \`COALESCE\` instead of \`IFNULL\`/\`ISNULL\`/\`NVL\`; CTEs and subqueries instead of \`QUALIFY\`; \`ROW_NUMBER\` instead of \`DISTINCT ON\`; \`EXISTS\` for semi- and anti-joins; \`1.0 *\` before division.

**Interview trap:** writing PostgreSQL date syntax on a MySQL platform and debugging the error under time pressure. Ask first, and if you forget a function name, say the intent ("truncate to month") and the interviewer will usually tell you.

**Learn more:** [BigQuery query syntax](https://cloud.google.com/bigquery/docs/reference/standard-sql/query-syntax) · [Spark SQL SELECT](https://spark.apache.org/docs/latest/sql-ref-syntax-qry-select.html) · [MySQL 8.0 window functions](https://dev.mysql.com/doc/refman/8.0/en/window-functions.html)
`
      },
      {
        id: 'live-interview', title: 'How to approach a live SQL interview question',
        body: `
Technical skill gets you most of the way; process gets you the rest. Interviewers grade *how* you reach the query: clarifying, structuring, testing and explaining. A five-step routine that works for almost every question:

**1. Restate and clarify (1-2 minutes).** Say the question back in your own words, then ask about the things that change the answer:
- **Grain** of each table ("one row per order, or per order line?") and of the output ("one row per user per month?").
- **Keys and duplicates** ("can a user have two rows on the same day?").
- **NULLs and missing data** ("can \`user_id\` be NULL? should users with no orders show 0?").
- **Ties** ("if two products tie for 2nd, return both?").
- **Definitions** ("active means logged in, or made a purchase?", "consecutive calendar days?", "timezone?").

**2. Look at the data.** If you can run queries, \`SELECT * ... LIMIT 10\` each table and check row counts and \`COUNT(DISTINCT key)\`. Ten seconds here catches most fan-out bugs before they happen.

**3. Plan out loud, in CTE steps.** "First I'll dedupe logins per user and day. Then compute islands with date minus row number. Then group to get streak lengths. Then take the top streak per user." Write the CTE names before the bodies. This shows structure and lets the interviewer correct a misunderstanding early.

**4. Build incrementally and check each step.** Run the first CTE alone and look at it; then add the next. Sanity checks: does the row count match the grain you promised? Does a known user's value match a hand calculation? Do totals reconcile with a simple \`SUM\` over the source?

**5. Test edge cases and discuss trade-offs.** Walk through the NULL row, the tie, the user with no activity, the empty group. Then mention what changes at scale: an index or partition filter, approximate distinct counts, incremental processing instead of full recompute.

A worked example of the narration for "monthly revenue and month-over-month change, paid orders only":

\`\`\`sql
WITH monthly AS (          -- step 1: grain = one row per month
  SELECT strftime('%Y-%m', order_date) AS month, SUM(amount) AS revenue
  FROM orders
  WHERE status = 'paid'     -- clarified: refunds and pending excluded
  GROUP BY 1
)
SELECT month, revenue,                                   -- step 2: compare to previous
       revenue - LAG(revenue) OVER (ORDER BY month) AS mom_change,
       ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month))
             / LAG(revenue) OVER (ORDER BY month), 1) AS mom_pct
FROM monthly ORDER BY month;
-- month   | revenue | mom_change | mom_pct
-- --------+---------+------------+--------
-- 2024-01 | 65.0    | NULL       | NULL
-- 2024-02 | 35.0    | -30.0      | -46.2
-- 2024-03 | 115.0   | 80.0       | 228.6
\`\`\`

Then say: "January has no previous month, so the change is NULL by design. If a month had no paid orders at all it would be missing from \`monthly\`, and \`LAG\` would compare non-adjacent months; for production I would left-join to a calendar of months."

**When stuck:** solve a smaller version (one user, no ties), write the brute-force version (a correlated subquery) and then improve it, or describe the pattern by name ("this is gaps and islands"). Silence is the only real failure.

**Practice plan:** do the [SQL practice](#/cs/sql) exercises with a timer (aim for 10-15 minutes each), say your plan out loud, and redo the ones you missed two days later. Pair this track with [Data modeling](#/cs/data-modeling) for schema questions and [Spark](#/cs/spark) for the same patterns in PySpark.

**Learn more:** [PostgreSQL tutorial: window functions](https://www.postgresql.org/docs/current/tutorial-window.html) · [SQLite SELECT](https://www.sqlite.org/lang_select.html)
`
      }
    ],
    quiz: [
      { kind: 'concept', q: 'Why does `SELECT amount * 2 AS dbl FROM orders WHERE dbl > 50` fail in PostgreSQL?', choices: ['WHERE is evaluated before SELECT, so the alias does not exist yet', 'Aliases can only be used in GROUP BY', 'Arithmetic is not allowed in SELECT', 'WHERE cannot compare numbers to literals'], answer: 0, explain: 'Logical order is FROM, WHERE, GROUP BY, HAVING, windows, SELECT, ORDER BY, LIMIT. The alias is created in SELECT. Repeat the expression or filter in an outer query. SQLite and MySQL are more lenient, which is a portability trap.' },
      { kind: 'bug', q: '`SELECT name FROM users WHERE user_id NOT IN (SELECT user_id FROM orders)` returns no rows, although some users never ordered. Most likely cause?', choices: ['The subquery returns at least one NULL user_id', 'NOT IN requires an index', 'The subquery returns duplicates', 'users has no primary key'], answer: 0, explain: '`x NOT IN (..., NULL)` includes `x <> NULL`, which is UNKNOWN, so the condition is never TRUE. Use NOT EXISTS. Duplicates in the subquery do not change IN/NOT IN results.' },
      { kind: 'concept', q: 'After `users LEFT JOIN orders`, which expression counts orders per user correctly, giving 0 for users with none?', choices: ['COUNT(o.order_id)', 'COUNT(*)', 'COUNT(u.user_id)', 'SUM(1)'], answer: 0, explain: 'A user with no orders still has one joined row with NULLs on the order side. COUNT(*), COUNT(u.user_id) and SUM(1) count that row as 1; COUNT(o.order_id) skips NULL and returns 0.' },
      { kind: 'bug', q: 'A query joins users to orders and to logins, then reports SUM(amount) per user. The totals are several times too high. What happened?', choices: ['Join fan-out: each order row is repeated once per login row', 'SUM ignores NULLs', 'The GROUP BY is missing a column', 'LEFT JOIN should be used instead of JOIN'], answer: 0, explain: 'Two one-to-many joins to the same parent multiply rows (orders x logins). Aggregate each child table to one row per user first, then join. A left join would not fix the multiplication.' },
      { kind: 'pattern', q: 'Users with at least one order, each listed once, with intent stated clearly:', choices: ['WHERE EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.user_id)', 'INNER JOIN orders and no DISTINCT', 'LEFT JOIN orders WHERE o.order_id IS NULL', 'WHERE u.user_id NOT IN (SELECT user_id FROM orders)'], answer: 0, explain: 'EXISTS is a semi-join: each user at most once, no fan-out. The inner join repeats users with several orders. The other two are anti-joins (users without orders).' },
      { kind: 'concept', q: 'Salaries 200, 150, 150, 120 ordered descending. What does DENSE_RANK give the 120 row?', choices: ['3', '4', '2', '1'], answer: 0, explain: 'DENSE_RANK gives ties the same rank without gaps: 1, 2, 2, 3. RANK would give 4 (1, 2, 2, 4); ROW_NUMBER gives 4 as well but breaks the tie arbitrarily.' },
      { kind: 'bug', q: '`SUM(amount) OVER (ORDER BY order_date)` shows the same running total on two rows. Why?', choices: ['The default frame is RANGE, so rows with the same order_date are peers and share a total', 'SUM ignores duplicates', 'Window functions require PARTITION BY', 'The engine is caching the result'], answer: 0, explain: 'With ORDER BY and no frame, the default is RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW. Ties are included together. Use ROWS UNBOUNDED PRECEDING and a unique ordering for a true running total.' },
      { kind: 'concept', q: 'Data has one row per day but some days are missing. You need a trailing 7-day sum. Which is correct?', choices: ['Densify with a date spine then use ROWS, or use a RANGE frame on the date', 'ROWS BETWEEN 6 PRECEDING AND CURRENT ROW on the raw rows', 'LAG(revenue, 7)', 'GROUP BY week'], answer: 0, explain: 'ROWS counts rows, so with gaps it reaches further back than 7 days. RANGE measures the ORDER BY value, so it covers exactly 7 days. LAG reads one row; calendar weeks are a different metric.' },
      { kind: 'pattern', q: 'A change feed has many versions per customer. Which keeps the latest version per customer deterministically?', choices: ['ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY updated_at DESC, lsn DESC) = 1', 'RANK() OVER (PARTITION BY customer_id ORDER BY updated_at DESC) = 1', 'SELECT DISTINCT customer_id, email, city', 'GROUP BY customer_id with MAX(email)'], answer: 0, explain: 'ROW_NUMBER with a unique tie-breaker returns exactly one row per key every run. RANK keeps all rows tied on the timestamp; DISTINCT keeps every distinct version; MAX per column mixes values from different versions.' },
      { kind: 'pattern', q: 'Which expression labels each run of consecutive login days (after deduplication)?', choices: ['login_date minus ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date)', 'RANK() OVER (ORDER BY login_date)', 'LAG(login_date) OVER (PARTITION BY user_id)', 'COUNT(*) OVER (PARTITION BY user_id)'], answer: 0, explain: 'Inside a consecutive run, date and row number both increase by 1, so their difference is constant and identifies the island. The others do not produce a per-run label.' },
      { kind: 'pattern', q: 'Sessionization with a 30-minute timeout: what are the two core steps?', choices: ['Flag events whose gap from the previous event (LAG) exceeds 30 minutes, then a running SUM of flags per user', 'GROUP BY user and hour', 'ROW_NUMBER per user, then divide by 30', 'Self-join every pair of events and keep pairs under 30 minutes'], answer: 0, explain: 'The flag-and-running-sum technique numbers sessions. Fixed hourly buckets split sessions that cross the hour; the pairwise self-join is quadratic and does not produce session ids.' },
      { kind: 'bug', q: 'A retention query divides active users by COUNT(DISTINCT user_id) taken from the activity table. Retention looks too high. Why?', choices: ['Users with no activity are missing from the denominator', 'COUNT(DISTINCT) counts NULLs', 'The cohort should be the last activity month', 'Retention must use AVG'], answer: 0, explain: 'The denominator must be the cohort size from the users table. Counting from activity excludes users who never came back, inflating the rate.' },
      { kind: 'concept', q: 'Why join on `prev.month = cur.month - 1 year` instead of `LAG(revenue, 12)` for year-over-year growth?', choices: ['LAG counts rows, so a missing month makes it compare the wrong months', 'LAG cannot look back more than one row', 'Joins are always faster than window functions', 'LAG ignores PARTITION BY'], answer: 0, explain: 'LAG(x, 12) is 12 rows back, which equals 12 months only if no month is missing. Joining on the shifted date is correct even with gaps and returns NULL when last year is missing.' },
      { kind: 'concept', q: 'What must you do before a MERGE when the staging table may contain two rows for the same key?', choices: ['Deduplicate the source to one row per key', 'Add an index on the staging table', 'Switch to INSERT ... ON CONFLICT DO NOTHING', 'Nothing: MERGE picks the newest row automatically'], answer: 0, explain: 'If several source rows match one target row, most engines (SQL Server, Delta Lake, PostgreSQL, Snowflake by default) raise an error. MERGE does not know which version is newest; keep one row per key with ROW_NUMBER first.' },
      { kind: 'complexity', q: 'Which filter lets a B-tree index on order_date (or partition pruning on it) be used?', choices: ["order_date >= '2024-01-01' AND order_date < '2025-01-01'", "substr(order_date, 1, 4) = '2024'", "YEAR(order_date) = 2024", "order_date LIKE '%2024%'"], answer: 0, explain: 'A range on the bare column is sargable: the engine can seek in sorted order or skip partitions. Wrapping the column in a function or a leading-wildcard LIKE forces a full scan (unless an expression index exists).' },
      { kind: 'concept', q: 'In which engine does `SELECT 5 / 2` return 2?', choices: ['PostgreSQL', 'MySQL', 'BigQuery', 'Snowflake'], answer: 0, explain: 'PostgreSQL, SQL Server and SQLite use integer division for two integers. MySQL, BigQuery and Snowflake return 2.5. Multiply by 1.0 to be safe everywhere.' }
    ],
    cards: [
      { id: 'lqp-order', front: 'Logical query processing order?', back: 'FROM/JOIN, WHERE, GROUP BY, HAVING, window functions, SELECT (aliases), DISTINCT, ORDER BY, LIMIT. QUALIFY (where supported) filters after windows.' },
      { id: 'alias-where', front: 'Why can WHERE not use a SELECT alias?', back: 'WHERE runs before SELECT creates the alias. Repeat the expression or filter in an outer query. ORDER BY can use aliases.' },
      { id: 'where-vs-having', front: 'WHERE vs HAVING?', back: 'WHERE filters rows before grouping; HAVING filters groups after aggregation, so aggregates are allowed there.' },
      { id: 'fan-out', front: 'What is join fan-out and how do you fix it?', back: 'A one-to-many join repeats parent rows, inflating sums (two such joins multiply). Aggregate each child to the parent grain first, then join.' },
      { id: 'on-vs-where', front: 'LEFT JOIN with a filter on the right table: ON or WHERE?', back: 'ON keeps unmatched left rows. In WHERE, NULLs from unmatched rows fail the test and the left join becomes an inner join.' },
      { id: 'semi-join', front: 'Semi-join?', back: 'Left rows with at least one match, each once: WHERE EXISTS (...). No fan-out, unlike an inner join.' },
      { id: 'anti-join', front: 'Safe anti-join spellings?', back: 'NOT EXISTS (...), or LEFT JOIN ... WHERE right.pk IS NULL. Avoid NOT IN over a nullable column.' },
      { id: 'three-valued', front: 'Result of NULL = NULL?', back: 'UNKNOWN (shown as NULL). WHERE keeps only TRUE rows. Use IS NULL or IS NOT DISTINCT FROM.' },
      { id: 'not-in-null', front: 'Why can NOT IN return zero rows?', back: 'If the list contains a NULL, x <> NULL is UNKNOWN, so NOT IN is never TRUE.' },
      { id: 'count-star', front: 'COUNT(*) vs COUNT(col) vs COUNT(DISTINCT col)?', back: 'Rows; non-NULL values of col; distinct non-NULL values. AVG also ignores NULLs.' },
      { id: 'cond-agg', front: 'Conditional aggregation?', back: 'SUM(CASE WHEN cond THEN x END) or COUNT(CASE WHEN cond THEN 1 END): several filtered totals in one pass. FILTER (WHERE ...) where supported.' },
      { id: 'recursive-cte', front: 'Parts of a recursive CTE?', back: 'Anchor member UNION ALL recursive member that references the CTE; repeats until no new rows. Guard depth against cycles.' },
      { id: 'rank-trio', front: 'ROW_NUMBER vs RANK vs DENSE_RANK on ties?', back: '1,2,3,4 (arbitrary tie order) vs 1,2,2,4 vs 1,2,2,3.' },
      { id: 'default-frame', front: 'Default window frame with ORDER BY?', back: 'RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW: ties (peers) share a value. Use ROWS for exact running totals.' },
      { id: 'last-value', front: 'Why does LAST_VALUE return the current row?', back: 'The default frame ends at the current row. Use ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING.' },
      { id: 'top-n', front: 'Top-N per group recipe?', back: 'Rank with PARTITION BY group ORDER BY metric DESC in a CTE, then filter rank <= N outside (or QUALIFY). Pick the tie rule.' },
      { id: 'dedupe-latest', front: 'Dedupe keeping the latest row?', back: 'ROW_NUMBER() OVER (PARTITION BY key ORDER BY updated_at DESC, tiebreaker DESC) = 1.' },
      { id: 'islands', front: 'Gaps and islands trick?', back: 'value minus ROW_NUMBER() is constant within a consecutive run; group by it. Deduplicate first.' },
      { id: 'sessions', front: 'Sessionization recipe?', back: 'LAG to get the previous event time, flag gaps over the timeout, running SUM of flags per user = session number.' },
      { id: 'retention', front: 'Retention denominator?', back: 'The cohort size from the users table, not users found in the activity table.' },
      { id: 'yoy', front: 'Safe year-over-year comparison?', back: 'Join to the row whose date is one year earlier; LAG(x, 12) breaks when a month is missing. Use NULLIF to avoid dividing by zero.' },
      { id: 'median', front: 'Median without a built-in?', back: 'ROW_NUMBER and COUNT over the group; average the rows where rn IN ((n+1)/2, (n+2)/2).' },
      { id: 'upsert', front: 'Idempotent load in SQL?', back: 'Upsert on the business key: INSERT ... ON CONFLICT DO UPDATE (PostgreSQL, SQLite), ON DUPLICATE KEY UPDATE (MySQL), or MERGE. Dedupe the source first.' },
      { id: 'sargable', front: 'Sargable predicate?', back: 'One that can use an index or prune partitions: a bare column compared to a value or range. Functions on the column usually prevent it.' },
      { id: 'pruning', front: 'How do warehouses skip data without indexes?', back: 'Column pruning, partition pruning, and min/max file statistics (micro-partitions, data skipping, clustering).' }
    ],
    related: { label: 'SQL practice', href: '#/cs/sql', note: 'Drill these patterns on 35 exercises with exact expected output, including 20 data-engineering ones.' }
  });
})();
