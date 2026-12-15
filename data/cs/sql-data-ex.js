/* Offer Ready: 20 data-engineering SQL practice exercises, appended to OR.csSql (load after data/cs/sql.js).
   Every solution was run in SQLite 3.42.0 and its real output pasted into `expected`. */
(function () {
  var S = OR.csSql;

  S.tables.cdc_customers = {
    ddl: "CREATE TABLE cdc_customers (lsn INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, email TEXT, city TEXT, op TEXT NOT NULL, updated_at TEXT NOT NULL)",
    cols: ["lsn", "customer_id", "email", "city", "op", "updated_at"],
    rows: [
      ["1", "1", "ana@ex.io", "Austin", "I", "2024-01-01 08:00"],
      ["2", "2", "bo@ex.io", "Boston", "I", "2024-01-02 09:00"],
      ["3", "3", "cy@ex.io", "Chicago", "I", "2024-01-03 10:00"],
      ["4", "3", "cy@new.io", "Chicago", "U", "2024-02-01 10:00"],
      ["5", "2", "bo@new.io", "Boston", "U", "2024-02-10 11:00"],
      ["6", "4", "di@ex.io", "Denver", "I", "2024-02-10 11:00"],
      ["7", "4", "di@ex.io", "Detroit", "U", "2024-02-10 11:00"],
      ["8", "1", "ana@ex.io", "Dallas", "U", "2024-03-05 12:00"],
      ["9", "3", "cy@new.io", "Chicago", "D", "2024-04-01 10:00"]
    ]
  };
  S.tables.raw_payments = {
    ddl: "CREATE TABLE raw_payments (payment_id INTEGER NOT NULL, order_id INTEGER NOT NULL, amount REAL NOT NULL, loaded_at TEXT NOT NULL)",
    cols: ["payment_id", "order_id", "amount", "loaded_at"],
    rows: [
      ["501", "9001", "20.0", "2024-06-01"],
      ["502", "9002", "35.0", "2024-06-01"],
      ["503", "9003", "12.5", "2024-06-01"],
      ["502", "9002", "35.0", "2024-06-02"],
      ["503", "9003", "12.5", "2024-06-02"],
      ["504", "9004", "50.0", "2024-06-02"],
      ["503", "9003", "12.5", "2024-06-03"]
    ]
  };
  S.tables.events = {
    ddl: "CREATE TABLE events (event_id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, ts TEXT NOT NULL, event_type TEXT NOT NULL)",
    cols: ["event_id", "user_id", "ts", "event_type"],
    rows: [
      ["1", "1", "2024-05-01 09:00:00", "view"],
      ["2", "1", "2024-05-01 09:05:00", "cart"],
      ["3", "1", "2024-05-01 09:07:00", "purchase"],
      ["4", "1", "2024-05-01 09:50:00", "view"],
      ["5", "1", "2024-05-01 10:05:00", "view"],
      ["6", "2", "2024-05-01 10:00:00", "view"],
      ["7", "2", "2024-05-01 10:20:00", "view"],
      ["8", "2", "2024-05-01 10:45:00", "cart"],
      ["9", "2", "2024-05-01 11:30:00", "view"],
      ["10", "2", "2024-05-02 08:00:00", "view"],
      ["11", "2", "2024-05-02 08:10:00", "cart"],
      ["12", "2", "2024-05-02 08:15:00", "purchase"],
      ["13", "3", "2024-05-01 12:00:00", "view"],
      ["14", "3", "2024-05-01 12:01:00", "cart"],
      ["15", "4", "2024-05-01 13:00:00", "view"],
      ["16", "5", "2024-05-02 09:00:00", "cart"],
      ["17", "5", "2024-05-02 09:02:00", "purchase"]
    ]
  };
  S.tables.users_de = {
    ddl: "CREATE TABLE users_de (user_id INTEGER PRIMARY KEY, signup_date TEXT NOT NULL, country TEXT)",
    cols: ["user_id", "signup_date", "country"],
    rows: [
      ["1", "2024-05-01", "US"],
      ["2", "2024-05-01", "IN"],
      ["3", "2024-05-02", "US"],
      ["4", "2024-05-03", "BR"],
      ["5", "2024-05-03", "US"]
    ]
  };
  S.tables.logins_de = {
    ddl: "CREATE TABLE logins_de (user_id INTEGER NOT NULL, login_date TEXT NOT NULL)",
    cols: ["user_id", "login_date"],
    rows: [
      ["1", "2024-05-01"],
      ["1", "2024-05-02"],
      ["1", "2024-05-03"],
      ["1", "2024-05-05"],
      ["1", "2024-05-06"],
      ["1", "2024-05-07"],
      ["1", "2024-05-08"],
      ["2", "2024-05-01"],
      ["2", "2024-05-03"],
      ["2", "2024-05-03"],
      ["2", "2024-05-04"],
      ["3", "2024-05-02"],
      ["3", "2024-05-03"],
      ["3", "2024-05-04"],
      ["4", "2024-05-10"]
    ]
  };
  S.tables.orders_de = {
    ddl: "CREATE TABLE orders_de (order_id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, order_date TEXT NOT NULL, amount REAL NOT NULL)",
    cols: ["order_id", "customer_id", "order_date", "amount"],
    rows: [
      ["1001", "1", "2024-01-03", "30.0"],
      ["1002", "2", "2024-01-09", "120.0"],
      ["1003", "3", "2024-01-15", "45.0"],
      ["1004", "1", "2024-01-28", "60.0"],
      ["1005", "1", "2024-02-02", "25.0"],
      ["1006", "4", "2024-02-11", "80.0"],
      ["1007", "5", "2024-02-19", "15.0"],
      ["1008", "1", "2024-03-01", "50.0"],
      ["1009", "2", "2024-03-05", "200.0"],
      ["1010", "4", "2024-03-12", "70.0"],
      ["1011", "6", "2024-03-20", "10.0"],
      ["1012", "4", "2024-03-29", "90.0"]
    ]
  };
  S.tables.daily_sales = {
    ddl: "CREATE TABLE daily_sales (day TEXT NOT NULL, store TEXT NOT NULL, revenue INTEGER NOT NULL, PRIMARY KEY (day, store))",
    cols: ["day", "store", "revenue"],
    rows: [
      ["2024-06-01", "A", "100"],
      ["2024-06-02", "A", "120"],
      ["2024-06-03", "A", "80"],
      ["2024-06-04", "A", "150"],
      ["2024-06-05", "A", "90"],
      ["2024-06-06", "A", "110"],
      ["2024-06-07", "A", "130"],
      ["2024-06-08", "A", "70"],
      ["2024-06-09", "A", "140"],
      ["2024-06-01", "B", "50"],
      ["2024-06-02", "B", "30"],
      ["2024-06-05", "B", "40"],
      ["2024-06-09", "B", "60"]
    ]
  };
  S.tables.dim_customer_scd2 = {
    ddl: "CREATE TABLE dim_customer_scd2 (customer_sk INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, city TEXT NOT NULL, valid_from TEXT NOT NULL, valid_to TEXT NOT NULL, is_current INTEGER NOT NULL)",
    cols: ["customer_sk", "customer_id", "city", "valid_from", "valid_to", "is_current"],
    rows: [
      ["1", "1", "Austin", "2024-01-01", "2024-03-01", "0"],
      ["2", "1", "Dallas", "2024-03-01", "9999-12-31", "1"],
      ["3", "2", "Boston", "2024-01-01", "9999-12-31", "1"],
      ["4", "3", "Chicago", "2024-01-01", "2024-02-15", "0"],
      ["5", "3", "Denver", "2024-02-15", "2024-04-01", "0"],
      ["6", "3", "Seattle", "2024-04-01", "9999-12-31", "1"],
      ["7", "5", "Miami", "2024-01-01", "2024-03-01", "0"],
      ["8", "5", "Tampa", "2024-02-01", "9999-12-31", "1"],
      ["9", "6", "Reno", "2024-01-01", "2024-05-01", "0"],
      ["10", "6", "Provo", "2024-05-01", "9999-12-31", "1"],
      ["11", "6", "Boise", "2024-04-15", "2024-06-01", "0"]
    ]
  };
  S.tables.fact_sales_de = {
    ddl: "CREATE TABLE fact_sales_de (sale_id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, sale_date TEXT NOT NULL, amount REAL NOT NULL)",
    cols: ["sale_id", "customer_id", "sale_date", "amount"],
    rows: [
      ["1", "1", "2024-02-10", "40.0"],
      ["2", "1", "2024-03-01", "25.0"],
      ["3", "2", "2024-02-20", "60.0"],
      ["4", "3", "2024-02-14", "30.0"],
      ["5", "3", "2024-02-15", "20.0"],
      ["6", "3", "2024-05-01", "70.0"],
      ["7", "4", "2024-03-03", "15.0"]
    ]
  };
  S.tables.products_de = {
    ddl: "CREATE TABLE products_de (product_id TEXT PRIMARY KEY, category TEXT NOT NULL, name TEXT NOT NULL, revenue INTEGER NOT NULL)",
    cols: ["product_id", "category", "name", "revenue"],
    rows: [
      ["B1", "Books", "SQL Basics", "500"],
      ["B2", "Books", "Data Pipelines", "300"],
      ["B3", "Books", "Spark Guide", "300"],
      ["B4", "Books", "Stats 101", "100"],
      ["G1", "Games", "Star Raid", "900"],
      ["G2", "Games", "Puzzle Box", "400"],
      ["T1", "Toys", "Robot Kit", "200"]
    ]
  };
  S.tables.monthly_revenue = {
    ddl: "CREATE TABLE monthly_revenue (month TEXT NOT NULL, region TEXT NOT NULL, revenue INTEGER NOT NULL, PRIMARY KEY (month, region))",
    cols: ["month", "region", "revenue"],
    rows: [
      ["2023-01-01", "West", "100"],
      ["2023-02-01", "West", "120"],
      ["2023-03-01", "West", "90"],
      ["2023-01-01", "East", "80"],
      ["2023-03-01", "East", "50"],
      ["2024-01-01", "West", "130"],
      ["2024-02-01", "West", "108"],
      ["2024-03-01", "West", "117"],
      ["2024-01-01", "East", "60"],
      ["2024-02-01", "East", "75"],
      ["2024-03-01", "East", "65"]
    ]
  };
  S.tables.kpi_wide = {
    ddl: "CREATE TABLE kpi_wide (day TEXT PRIMARY KEY, signups INTEGER, logins INTEGER, purchases INTEGER)",
    cols: ["day", "signups", "logins", "purchases"],
    rows: [
      ["2024-07-01", "12", "340", "25"],
      ["2024-07-02", "9", "310", null]
    ]
  };
  S.tables.src_orders = {
    ddl: "CREATE TABLE src_orders (order_id INTEGER PRIMARY KEY, amount REAL)",
    cols: ["order_id", "amount"],
    rows: [
      ["1", "10.0"],
      ["2", "20.0"],
      ["3", "30.0"],
      ["4", "40.0"]
    ]
  };
  S.tables.tgt_orders = {
    ddl: "CREATE TABLE tgt_orders (order_id INTEGER PRIMARY KEY, amount REAL)",
    cols: ["order_id", "amount"],
    rows: [
      ["1", "10.0"],
      ["2", "25.0"],
      ["4", null],
      ["5", "50.0"]
    ]
  };

  S.exercises.push(
    {
      id: "de-dedupe-latest",
      title: "Current state from a change feed",
      level: "Data engineering",
      tables: ["cdc_customers"],
      q: "`cdc_customers` is a change-data-capture feed: one row per insert (`I`), update (`U`) or delete (`D`). `lsn` (log sequence number) is the order the changes happened in; `updated_at` can tie. Build the current table: one row per customer with their latest email and city, leaving out customers whose latest change is a delete. Columns: customer_id, email, city. Sort by customer_id.",
      solution: `WITH ranked AS (
  SELECT customer_id, email, city, op,
         ROW_NUMBER() OVER (PARTITION BY customer_id
                            ORDER BY updated_at DESC, lsn DESC) AS rn
  FROM cdc_customers
)
SELECT customer_id, email, city
FROM ranked
WHERE rn = 1 AND op <> 'D'
ORDER BY customer_id;`,
      note: "Rank inside each key, keep `rn = 1`, then drop tombstones (deletes). Two traps: customer 4 has two changes with the same `updated_at`, so ordering by the timestamp alone picks one at random; always add a tie-breaker (`lsn`). And filter `op <> 'D'` *after* picking the latest row: filtering first would resurrect customer 3 from an older update. In Snowflake, BigQuery and Databricks you can write `QUALIFY ROW_NUMBER() OVER (...) = 1` instead of the CTE.",
      expected: {
        cols: ["customer_id", "email", "city"],
        rows: [
          ["1", "ana@ex.io", "Dallas"],
          ["2", "bo@new.io", "Boston"],
          ["4", "di@ex.io", "Detroit"]
        ]
      }
    },
    {
      id: "de-find-dupes",
      title: "A batch loaded twice",
      level: "Data engineering",
      tables: ["raw_payments"],
      q: "A retry re-loaded some payments into `raw_payments`. For each `payment_id` that appears more than once, show payment_id, copies (how many rows) and overcount (the extra amount the duplicates add to a naive SUM). Sort by payment_id.",
      solution: `SELECT payment_id,
       COUNT(*) AS copies,
       SUM(amount) - MAX(amount) AS overcount
FROM raw_payments
GROUP BY payment_id
HAVING COUNT(*) > 1
ORDER BY payment_id;`,
      note: "`GROUP BY` the business key and `HAVING COUNT(*) > 1` is the standard duplicate finder. The real fix is upstream: make the load *idempotent* (running it twice leaves the same result), for example `MERGE`/upsert on `payment_id` or delete-then-insert by load partition. `SUM - MAX` works here because the copies are identical; if copies can differ, compare `COUNT(DISTINCT amount)` first.",
      expected: {
        cols: ["payment_id", "copies", "overcount"],
        rows: [
          ["502", "2", "35.0"],
          ["503", "3", "25.0"]
        ]
      }
    },
    {
      id: "de-sessionize",
      title: "Sessionize clickstream events",
      level: "Data engineering",
      tables: ["events"],
      q: "A session ends after more than 30 minutes of inactivity: an event that comes more than 30 minutes after the same user's previous event starts a new session. For each user and session show user_id, session_no (1, 2, ... per user), session_start, session_end and events (count). Sort by user_id, session_no.",
      solution: `WITH gaps AS (
  SELECT user_id, ts,
         CASE WHEN strftime('%s', ts) - strftime('%s', LAG(ts) OVER w) <= 1800
              THEN 0 ELSE 1 END AS is_new
  FROM events
  WINDOW w AS (PARTITION BY user_id ORDER BY ts)
), numbered AS (
  SELECT user_id, ts,
         SUM(is_new) OVER (PARTITION BY user_id ORDER BY ts
                           ROWS UNBOUNDED PRECEDING) AS session_no
  FROM gaps
)
SELECT user_id, session_no,
       MIN(ts) AS session_start, MAX(ts) AS session_end, COUNT(*) AS events
FROM numbered
GROUP BY user_id, session_no
ORDER BY user_id, session_no;`,
      note: "Two steps: flag each event that starts a session (`LAG` gives the previous timestamp; the first event has no previous one, so the comparison is NULL and the `ELSE` branch flags it), then a running `SUM` of the flags numbers the sessions. Comparing whole seconds (`strftime('%s', ...)`) avoids floating-point noise from `julianday`. PostgreSQL would use `ts - LAG(ts) OVER w > interval '30 minutes'`; Spark has a built-in `session_window` for streaming and batch.",
      expected: {
        cols: ["user_id", "session_no", "session_start", "session_end", "events"],
        rows: [
          ["1", "1", "2024-05-01 09:00:00", "2024-05-01 09:07:00", "3"],
          ["1", "2", "2024-05-01 09:50:00", "2024-05-01 10:05:00", "2"],
          ["2", "1", "2024-05-01 10:00:00", "2024-05-01 10:45:00", "3"],
          ["2", "2", "2024-05-01 11:30:00", "2024-05-01 11:30:00", "1"],
          ["2", "3", "2024-05-02 08:00:00", "2024-05-02 08:15:00", "3"],
          ["3", "1", "2024-05-01 12:00:00", "2024-05-01 12:01:00", "2"],
          ["4", "1", "2024-05-01 13:00:00", "2024-05-01 13:00:00", "1"],
          ["5", "1", "2024-05-02 09:00:00", "2024-05-02 09:02:00", "2"]
        ]
      }
    },
    {
      id: "de-funnel",
      title: "Ordered funnel: view, cart, purchase",
      level: "Data engineering",
      tables: ["events"],
      q: "Count distinct users at each funnel step, where a step only counts if it happens after the previous step: users who viewed; users who added to cart after a view; users who purchased after such a cart. Show step, users and pct_of_prev (percent of the previous step, one decimal; NULL for the first step). Keep the funnel order.",
      solution: `WITH v AS (
  SELECT user_id, MIN(ts) AS t FROM events WHERE event_type = 'view' GROUP BY user_id
), c AS (
  SELECT e.user_id, MIN(e.ts) AS t
  FROM events e JOIN v ON v.user_id = e.user_id AND e.ts > v.t
  WHERE e.event_type = 'cart' GROUP BY e.user_id
), p AS (
  SELECT e.user_id, MIN(e.ts) AS t
  FROM events e JOIN c ON c.user_id = e.user_id AND e.ts > c.t
  WHERE e.event_type = 'purchase' GROUP BY e.user_id
), steps AS (
  SELECT 1 AS k, 'view' AS step, COUNT(*) AS users FROM v
  UNION ALL SELECT 2, 'cart', COUNT(*) FROM c
  UNION ALL SELECT 3, 'purchase', COUNT(*) FROM p
)
SELECT step, users,
       ROUND(100.0 * users / LAG(users) OVER (ORDER BY k), 1) AS pct_of_prev
FROM steps
ORDER BY k;`,
      note: "Each step takes the earliest qualifying time and joins forward, so order is enforced: user 5 added to cart and bought without ever viewing, so a naive `COUNT(DISTINCT CASE WHEN event_type = 'cart' ...)` would count 4 carts and 3 purchases. Use `100.0 *` (not `100 *`) to avoid integer division. A step-number column (`k`) keeps the funnel order; sorting by the step name would be alphabetical.",
      expected: {
        cols: ["step", "users", "pct_of_prev"],
        rows: [
          ["view", "4", null],
          ["cart", "3", "75.0"],
          ["purchase", "2", "66.7"]
        ]
      }
    },
    {
      id: "de-time-to-purchase",
      title: "Minutes from first view to first purchase",
      level: "Data engineering",
      tables: ["events"],
      q: "For each user who viewed and later purchased, show user_id and minutes from their first view to their first purchase after that view (whole minutes). Sort by user_id.",
      solution: `WITH first_view AS (
  SELECT user_id, MIN(ts) AS viewed FROM events
  WHERE event_type = 'view' GROUP BY user_id
)
SELECT f.user_id,
       (MIN(strftime('%s', e.ts)) - strftime('%s', f.viewed)) / 60 AS minutes
FROM first_view f
JOIN events e ON e.user_id = f.user_id
             AND e.event_type = 'purchase' AND e.ts > f.viewed
GROUP BY f.user_id, f.viewed
ORDER BY f.user_id;`,
      note: "Find each user's anchor event, then join to later events and aggregate. Inner joins drop users with no purchase (3, 4) and user 5, who never viewed. `strftime('%s', ...)` returns seconds as text and the subtraction makes them integers, so `/ 60` is integer division. PostgreSQL: `EXTRACT(EPOCH FROM p - v) / 60`; SQL Server: `DATEDIFF(minute, v, p)`; BigQuery: `TIMESTAMP_DIFF(p, v, MINUTE)`.",
      expected: {
        cols: ["user_id", "minutes"],
        rows: [
          ["1", "7"],
          ["2", "1335"]
        ]
      }
    },
    {
      id: "de-consecutive-3",
      title: "Users with 3+ consecutive login days",
      level: "Data engineering",
      tables: ["logins_de"],
      q: "Return the user_ids of users who logged in on at least 3 consecutive calendar days at some point. `logins_de` may contain the same user and day twice. Sort by user_id.",
      solution: `WITH d AS (
  SELECT DISTINCT user_id, login_date FROM logins_de
), g AS (
  SELECT user_id, login_date,
         julianday(login_date)
           - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) AS grp
  FROM d
)
SELECT DISTINCT user_id
FROM g
GROUP BY user_id, grp
HAVING COUNT(*) >= 3
ORDER BY user_id;`,
      note: "The *gaps and islands* trick: inside a run of consecutive days, the date and the row number both go up by 1, so `date - row_number` is constant and labels the run (the island). Group by it and count. Deduplicate first: user 2 has 2024-05-03 twice, which would break the arithmetic. `DISTINCT` (applied after `GROUP BY`) reports a user once even with two qualifying runs (user 1 has 3-day and 4-day runs). An alternative is `LAG(login_date, 2)` and checking it is exactly 2 days earlier.",
      expected: {
        cols: ["user_id"],
        rows: [
          ["1"],
          ["3"]
        ]
      }
    },
    {
      id: "de-longest-streak",
      title: "Longest login streak per user",
      level: "Data engineering",
      tables: ["logins_de"],
      q: "For each user, show user_id, longest_streak (most consecutive login days), streak_start and streak_end of that streak (if two streaks tie, take the earliest). Sort by user_id.",
      solution: `WITH d AS (
  SELECT DISTINCT user_id, login_date FROM logins_de
), islands AS (
  SELECT user_id, MIN(login_date) AS streak_start, MAX(login_date) AS streak_end,
         COUNT(*) AS len
  FROM (SELECT user_id, login_date,
               julianday(login_date)
                 - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) AS grp
        FROM d)
  GROUP BY user_id, grp
), ranked AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY user_id
                               ORDER BY len DESC, streak_start) AS rn
  FROM islands
)
SELECT user_id, len AS longest_streak, streak_start, streak_end
FROM ranked
WHERE rn = 1
ORDER BY user_id;`,
      note: "Islands first (as in the previous exercise), then *top-1 per group* over the islands. `MAX(len)` alone gives the length but loses the dates; ranking keeps the whole row and the `ORDER BY ..., streak_start` makes the tie-break explicit. In PostgreSQL write `login_date - ROW_NUMBER() OVER (...) * INTERVAL '1 day'` (or `login_date - rn::int` on a `date`).",
      expected: {
        cols: ["user_id", "longest_streak", "streak_start", "streak_end"],
        rows: [
          ["1", "4", "2024-05-05", "2024-05-08"],
          ["2", "2", "2024-05-03", "2024-05-04"],
          ["3", "3", "2024-05-02", "2024-05-04"],
          ["4", "1", "2024-05-10", "2024-05-10"]
        ]
      }
    },
    {
      id: "de-missing-days",
      title: "Days with no sales (date spine)",
      level: "Data engineering",
      tables: ["daily_sales"],
      q: "Store B has gaps. List every calendar day between store B's first and last sales day on which it has no row in `daily_sales`. Column: day. Sort by day.",
      solution: `WITH RECURSIVE bounds AS (
  SELECT MIN(day) AS lo, MAX(day) AS hi FROM daily_sales WHERE store = 'B'
), spine(day) AS (
  SELECT lo FROM bounds
  UNION ALL
  SELECT date(day, '+1 day') FROM spine, bounds WHERE day < hi
)
SELECT s.day
FROM spine s
LEFT JOIN daily_sales d ON d.day = s.day AND d.store = 'B'
WHERE d.day IS NULL
ORDER BY s.day;`,
      note: "A *date spine* (one row per calendar day) turns \"find what is missing\" into an anti-join. Put `d.store = 'B'` in the `ON` clause: in `WHERE` it would throw away exactly the NULL rows you are looking for. Built-ins instead of a recursive CTE: `generate_series` (PostgreSQL), `GENERATE_DATE_ARRAY` + `UNNEST` (BigQuery), `sequence` + `explode` (Spark). In a warehouse you usually keep a permanent calendar table.",
      expected: {
        cols: ["day"],
        rows: [
          ["2024-06-03"],
          ["2024-06-04"],
          ["2024-06-06"],
          ["2024-06-07"],
          ["2024-06-08"]
        ]
      }
    },
    {
      id: "de-retention-d1-d7",
      title: "Day-1 and day-7 retention by signup cohort",
      level: "Data engineering",
      tables: ["users_de", "logins_de"],
      q: "Group users by signup_date (their cohort). For each cohort show cohort, users, d1_pct (percent of the cohort who logged in exactly 1 day after signup) and d7_pct (exactly 7 days after). One decimal. Sort by cohort.",
      solution: `SELECT u.signup_date AS cohort,
       COUNT(*) AS users,
       ROUND(100.0 * SUM(EXISTS (SELECT 1 FROM logins_de l
                                 WHERE l.user_id = u.user_id
                                   AND l.login_date = date(u.signup_date, '+1 day')))
             / COUNT(*), 1) AS d1_pct,
       ROUND(100.0 * SUM(EXISTS (SELECT 1 FROM logins_de l
                                 WHERE l.user_id = u.user_id
                                   AND l.login_date = date(u.signup_date, '+7 day')))
             / COUNT(*), 1) AS d7_pct
FROM users_de u
GROUP BY u.signup_date
ORDER BY cohort;`,
      note: "Start from the *users* table, not the logins table: user 5 never logged in but still belongs in the denominator. `EXISTS` returns 1 or 0 in SQLite, so `SUM` counts retained users without fan-out (a plain join would double-count user 2's duplicate login). Portable version: `SUM(CASE WHEN EXISTS (...) THEN 1 ELSE 0 END)`. Recent cohorts whose day 7 has not happened yet should be shown as NULL, not 0, in a real report.",
      expected: {
        cols: ["cohort", "users", "d1_pct", "d7_pct"],
        rows: [
          ["2024-05-01", "2", "50.0", "50.0"],
          ["2024-05-02", "1", "100.0", "0.0"],
          ["2024-05-03", "2", "0.0", "50.0"]
        ]
      }
    },
    {
      id: "de-cohort-monthly",
      title: "Monthly cohort retention",
      level: "Data engineering",
      tables: ["orders_de"],
      q: "A customer's cohort is the month of their first order. For each cohort and each later month in which any of its customers ordered, show cohort, months_since (0 for the first month), active (distinct customers who ordered that month) and pct (active as a percent of the cohort size, one decimal). Sort by cohort, months_since.",
      solution: `WITH firsts AS (
  SELECT customer_id, MIN(substr(order_date, 1, 7)) AS cohort
  FROM orders_de GROUP BY customer_id
), activity AS (
  SELECT DISTINCT o.customer_id, f.cohort, substr(o.order_date, 1, 7) AS month
  FROM orders_de o JOIN firsts f ON f.customer_id = o.customer_id
), sizes AS (
  SELECT cohort, COUNT(*) AS size FROM firsts GROUP BY cohort
)
SELECT a.cohort,
       (CAST(substr(a.month, 1, 4) AS INTEGER) * 12 + CAST(substr(a.month, 6, 2) AS INTEGER))
     - (CAST(substr(a.cohort, 1, 4) AS INTEGER) * 12 + CAST(substr(a.cohort, 6, 2) AS INTEGER))
         AS months_since,
       COUNT(*) AS active,
       ROUND(100.0 * COUNT(*) / s.size, 1) AS pct
FROM activity a JOIN sizes s ON s.cohort = a.cohort
GROUP BY a.cohort, months_since
ORDER BY a.cohort, months_since;`,
      note: "Three building blocks: first activity per customer (the cohort), distinct customer-month activity, and cohort sizes. Month arithmetic as `year * 12 + month` avoids calendar surprises. Reading the result: of January's 3 customers, 1 came back in February and 2 in March, so retention is not monotonic here (it usually is when defined as \"active in month N or later\"). Dialects: `DATE_TRUNC('month', ...)` and `DATEDIFF(month, ...)`/`AGE` replace the string work.",
      expected: {
        cols: ["cohort", "months_since", "active", "pct"],
        rows: [
          ["2024-01", "0", "3", "100.0"],
          ["2024-01", "1", "1", "33.3"],
          ["2024-01", "2", "2", "66.7"],
          ["2024-02", "0", "2", "100.0"],
          ["2024-02", "1", "1", "50.0"],
          ["2024-03", "0", "1", "100.0"]
        ]
      }
    },
    {
      id: "de-rolling-7",
      title: "Seven-day moving average",
      level: "Data engineering",
      tables: ["daily_sales"],
      q: "For store A (one row per day, no gaps) show day, revenue and avg_7d: the average revenue of that day and the 6 days before it, rounded to 2 decimals (early days average over what exists). Sort by day.",
      solution: `SELECT day, revenue,
       ROUND(AVG(revenue) OVER (ORDER BY day
                                ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 2) AS avg_7d
FROM daily_sales
WHERE store = 'A'
ORDER BY day;`,
      note: "`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` is a frame of 7 *rows*. It equals 7 *days* only because store A has exactly one row per day. For the first six days the frame is shorter; if a partial window should be NULL instead, add `CASE WHEN COUNT(*) OVER (same frame) = 7 THEN ... END`. Without an explicit frame, `ORDER BY` in a window means `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`: a running average, not a moving one.",
      expected: {
        cols: ["day", "revenue", "avg_7d"],
        rows: [
          ["2024-06-01", "100", "100.0"],
          ["2024-06-02", "120", "110.0"],
          ["2024-06-03", "80", "100.0"],
          ["2024-06-04", "150", "112.5"],
          ["2024-06-05", "90", "108.0"],
          ["2024-06-06", "110", "108.33"],
          ["2024-06-07", "130", "111.43"],
          ["2024-06-08", "70", "107.14"],
          ["2024-06-09", "140", "110.0"]
        ]
      }
    },
    {
      id: "de-rolling-calendar",
      title: "Trailing 7 calendar days with gaps",
      level: "Data engineering",
      tables: ["daily_sales"],
      q: "Store B is missing some days. For each of its rows show day, revenue, sum_7d (total revenue over the 7 calendar days ending on that day) and rows_7d (a ROWS frame of 7 rows, to compare). Sort by day.",
      solution: `SELECT day, revenue,
       SUM(revenue) OVER (ORDER BY julianday(day)
                          RANGE BETWEEN 6 PRECEDING AND CURRENT ROW) AS sum_7d,
       SUM(revenue) OVER (ORDER BY day
                          ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS rows_7d
FROM daily_sales
WHERE store = 'B'
ORDER BY day;`,
      note: "A `RANGE` frame with an offset is measured in the *values* of the `ORDER BY` expression, so ordering by the day number makes `6 PRECEDING` mean 6 days. On 2024-06-09 the true 7-day window (06-03 to 06-09) holds 40 + 60 = 100, but the `ROWS` frame reaches back to 06-01 and reports 180. PostgreSQL: `ORDER BY day RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW`. Alternative everywhere: densify with a date spine first, then use `ROWS`.",
      expected: {
        cols: ["day", "revenue", "sum_7d", "rows_7d"],
        rows: [
          ["2024-06-01", "50", "50", "50"],
          ["2024-06-02", "30", "80", "80"],
          ["2024-06-05", "40", "120", "120"],
          ["2024-06-09", "60", "100", "180"]
        ]
      }
    },
    {
      id: "de-scd2-pit",
      title: "Point-in-time join to an SCD2 dimension",
      level: "Data engineering",
      tables: ["fact_sales_de", "dim_customer_scd2"],
      q: "`dim_customer_scd2` is a Type 2 slowly changing dimension: each version of a customer is valid from `valid_from` (inclusive) to `valid_to` (exclusive). For every sale show sale_id, customer_id, sale_date, city (the customer's city *on the sale date*) and customer_sk. Sales with no matching version must stay, with NULLs. Sort by sale_id.",
      solution: `SELECT f.sale_id, f.customer_id, f.sale_date, d.city, d.customer_sk
FROM fact_sales_de f
LEFT JOIN dim_customer_scd2 d
  ON  d.customer_id = f.customer_id
  AND f.sale_date >= d.valid_from
  AND f.sale_date <  d.valid_to
ORDER BY f.sale_id;`,
      note: "The join key is the business key *plus* the time range. Half-open intervals (`>=` from, `<` to) put a sale on a boundary day (sale 2 on 2024-03-01, sale 5 on 2024-02-15) in exactly one version; `BETWEEN` would match two versions and duplicate the sale. Joining on `is_current = 1` is the classic mistake: it rewrites history to today's city. Customer 4 has no dimension row yet (a *late-arriving dimension*); the left join keeps the sale, and real pipelines point it at an \"unknown\" member row.",
      expected: {
        cols: ["sale_id", "customer_id", "sale_date", "city", "customer_sk"],
        rows: [
          ["1", "1", "2024-02-10", "Austin", "1"],
          ["2", "1", "2024-03-01", "Dallas", "2"],
          ["3", "2", "2024-02-20", "Boston", "3"],
          ["4", "3", "2024-02-14", "Chicago", "4"],
          ["5", "3", "2024-02-15", "Denver", "5"],
          ["6", "3", "2024-05-01", "Seattle", "6"],
          ["7", "4", "2024-03-03", null, null]
        ]
      }
    },
    {
      id: "de-scd2-overlap",
      title: "Data quality: overlapping SCD2 versions",
      level: "Data engineering",
      tables: ["dim_customer_scd2"],
      q: "Each customer's versions in `dim_customer_scd2` must not overlap in time. Find every pair of overlapping versions: customer_id, sk_a, sk_b (with sk_a < sk_b), overlap_from and overlap_to. Sort by customer_id, sk_a, sk_b.",
      solution: `SELECT a.customer_id,
       a.customer_sk AS sk_a, b.customer_sk AS sk_b,
       MAX(a.valid_from, b.valid_from) AS overlap_from,
       MIN(a.valid_to, b.valid_to) AS overlap_to
FROM dim_customer_scd2 a
JOIN dim_customer_scd2 b
  ON  b.customer_id = a.customer_id
  AND a.customer_sk < b.customer_sk
  AND a.valid_from < b.valid_to
  AND b.valid_from < a.valid_to
ORDER BY a.customer_id, sk_a, sk_b;`,
      note: "Two half-open intervals overlap exactly when each starts before the other ends: `a.from < b.to AND b.from < a.to`. Memorize it; it also solves booking clashes. `a.sk < b.sk` reports each pair once and skips comparing a row with itself. SQLite's two-argument `MAX`/`MIN` are scalar; elsewhere use `GREATEST`/`LEAST` (SQL Server 2022+ has them too). Run checks like this as a test after every dimension load (dbt has packages for it).",
      expected: {
        cols: ["customer_id", "sk_a", "sk_b", "overlap_from", "overlap_to"],
        rows: [
          ["5", "7", "8", "2024-02-01", "2024-03-01"],
          ["6", "9", "11", "2024-04-15", "2024-05-01"],
          ["6", "10", "11", "2024-05-01", "2024-06-01"]
        ]
      }
    },
    {
      id: "de-top-n-category",
      title: "Top 2 products per category, keeping ties",
      level: "Data engineering",
      tables: ["products_de"],
      q: "For each category return its top 2 products by revenue. If products tie, keep all of them (a tie for 2nd place returns both). Columns: category, name, revenue, rnk. Sort by category, rnk, name.",
      solution: `SELECT category, name, revenue, rnk
FROM (
  SELECT category, name, revenue,
         DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS rnk
  FROM products_de
)
WHERE rnk <= 2
ORDER BY category, rnk, name;`,
      note: "The window runs before `WHERE` can see it, so filter in an outer query (or `QUALIFY` where supported). `ROW_NUMBER` would silently drop one of the tied 300s; `RANK` also keeps both here, but after a tie it skips numbers (1, 2, 2, 4), while `DENSE_RANK` does not (1, 2, 2, 3). Ask the interviewer which tie rule they want; it changes the answer.",
      expected: {
        cols: ["category", "name", "revenue", "rnk"],
        rows: [
          ["Books", "SQL Basics", "500", "1"],
          ["Books", "Data Pipelines", "300", "2"],
          ["Books", "Spark Guide", "300", "2"],
          ["Games", "Star Raid", "900", "1"],
          ["Games", "Puzzle Box", "400", "2"],
          ["Toys", "Robot Kit", "200", "1"]
        ]
      }
    },
    {
      id: "de-median",
      title: "Median order amount per month",
      level: "Data engineering",
      tables: ["orders_de"],
      q: "Show month (YYYY-MM), orders and median_amount (the middle value; the average of the two middle values when the count is even) without a built-in median function. Sort by month.",
      solution: `WITH r AS (
  SELECT substr(order_date, 1, 7) AS month, amount,
         ROW_NUMBER() OVER (PARTITION BY substr(order_date, 1, 7) ORDER BY amount) AS rn,
         COUNT(*) OVER (PARTITION BY substr(order_date, 1, 7)) AS n
  FROM orders_de
)
SELECT month, n AS orders, AVG(amount) AS median_amount
FROM r
WHERE rn IN ((n + 1) / 2, (n + 2) / 2)
GROUP BY month, n
ORDER BY month;`,
      note: "With integer division, `(n + 1) / 2` and `(n + 2) / 2` are the same row when `n` is odd and the two middle rows when `n` is even; averaging them covers both cases. Built-ins: `PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY amount)` in PostgreSQL and Snowflake (SQL Server needs an `OVER` clause with it), `MEDIAN` in Snowflake and Spark 3.4+, `APPROX_QUANTILES` in BigQuery. `PERCENTILE_DISC` returns an actual value from the data instead of interpolating.",
      expected: {
        cols: ["month", "orders", "median_amount"],
        rows: [
          ["2024-01", "4", "52.5"],
          ["2024-02", "3", "25.0"],
          ["2024-03", "5", "70.0"]
        ]
      }
    },
    {
      id: "de-pivot",
      title: "Pivot regions into columns",
      level: "Data engineering",
      tables: ["monthly_revenue"],
      q: "Turn `monthly_revenue` into one row per month with a column per region: month, west, east. A missing month for a region should show NULL (not 0). Sort by month.",
      solution: `SELECT month,
       SUM(CASE WHEN region = 'West' THEN revenue END) AS west,
       SUM(CASE WHEN region = 'East' THEN revenue END) AS east
FROM monthly_revenue
GROUP BY month
ORDER BY month;`,
      note: "Conditional aggregation is the portable pivot: one `CASE` per output column, no `ELSE`, so a missing region stays NULL (East had no February 2023 row). Use `ELSE 0` only when absence really means zero. SQL Server, Snowflake, BigQuery and Spark also have a `PIVOT` operator, but every form needs the column list known in advance; truly dynamic columns need generated SQL.",
      expected: {
        cols: ["month", "west", "east"],
        rows: [
          ["2023-01-01", "100", "80"],
          ["2023-02-01", "120", null],
          ["2023-03-01", "90", "50"],
          ["2024-01-01", "130", "60"],
          ["2024-02-01", "108", "75"],
          ["2024-03-01", "117", "65"]
        ]
      }
    },
    {
      id: "de-unpivot",
      title: "Unpivot a wide KPI table",
      level: "Data engineering",
      tables: ["kpi_wide"],
      q: "Turn `kpi_wide` into a long table: day, metric, value, one row per day and metric (signups, logins, purchases). Skip NULL values. Sort by day, then metric name.",
      solution: `SELECT day, metric, value FROM (
  SELECT day, 'signups' AS metric, signups AS value FROM kpi_wide
  UNION ALL SELECT day, 'logins', logins FROM kpi_wide
  UNION ALL SELECT day, 'purchases', purchases FROM kpi_wide
)
WHERE value IS NOT NULL
ORDER BY day, metric;`,
      note: "`UNION ALL` (not `UNION`, which would also deduplicate and sort) of one `SELECT` per column is the portable unpivot. Long format is what BI tools and `GROUP BY metric` want. Built-ins: `UNPIVOT` (SQL Server, Snowflake, BigQuery, Spark 3.4+), which drops NULLs by default in most of them; a `CROSS JOIN LATERAL (VALUES ...)` in PostgreSQL; `stack()` in Spark.",
      expected: {
        cols: ["day", "metric", "value"],
        rows: [
          ["2024-07-01", "logins", "340"],
          ["2024-07-01", "purchases", "25"],
          ["2024-07-01", "signups", "12"],
          ["2024-07-02", "logins", "310"],
          ["2024-07-02", "signups", "9"]
        ]
      }
    },
    {
      id: "de-yoy",
      title: "Year-over-year growth by region",
      level: "Data engineering",
      tables: ["monthly_revenue"],
      q: "For each 2024 month and region show month, region, revenue, prev_year (same month one year earlier, NULL if missing) and yoy_pct (growth in percent, one decimal). Sort by region, month.",
      solution: `SELECT cur.month, cur.region, cur.revenue,
       prev.revenue AS prev_year,
       ROUND(100.0 * (cur.revenue - prev.revenue) / prev.revenue, 1) AS yoy_pct
FROM monthly_revenue cur
LEFT JOIN monthly_revenue prev
  ON  prev.region = cur.region
  AND prev.month = date(cur.month, '-1 year')
WHERE cur.month >= '2024-01-01'
ORDER BY cur.region, cur.month;`,
      note: "Join on the *date one year earlier*, not on a row offset. `LAG(revenue, 12)` (or `LAG(..., 3)` here) silently compares the wrong months as soon as one month is missing, as East's February 2023 is. Divide by the old value and guard against zero with `NULLIF(prev.revenue, 0)` in real code. PostgreSQL: `cur.month - INTERVAL '1 year'`; SQL Server: `DATEADD(year, -1, cur.month)`.",
      expected: {
        cols: ["month", "region", "revenue", "prev_year", "yoy_pct"],
        rows: [
          ["2024-01-01", "East", "60", "80", "-25.0"],
          ["2024-02-01", "East", "75", null, null],
          ["2024-03-01", "East", "65", "50", "30.0"],
          ["2024-01-01", "West", "130", "100", "30.0"],
          ["2024-02-01", "West", "108", "120", "-10.0"],
          ["2024-03-01", "West", "117", "90", "30.0"]
        ]
      }
    },
    {
      id: "de-reconcile",
      title: "Reconcile source and target",
      level: "Data engineering",
      tables: ["src_orders", "tgt_orders"],
      q: "After a load, compare `src_orders` with `tgt_orders` and list every problem: order_id and issue, which is 'missing_in_target', 'extra_in_target' or 'amount_mismatch' (a NULL on only one side counts as a mismatch). Sort by order_id.",
      solution: `SELECT COALESCE(s.order_id, t.order_id) AS order_id,
       CASE WHEN t.order_id IS NULL THEN 'missing_in_target'
            WHEN s.order_id IS NULL THEN 'extra_in_target'
            ELSE 'amount_mismatch' END AS issue
FROM src_orders s
FULL OUTER JOIN tgt_orders t ON t.order_id = s.order_id
WHERE s.order_id IS NULL OR t.order_id IS NULL
   OR s.amount IS NOT t.amount
ORDER BY order_id;`,
      note: "A full outer join shows both sides' orphans in one pass. The mismatch test must be NULL-safe: `s.amount <> t.amount` is UNKNOWN for order 4 (40 vs NULL) and would hide it. SQLite spells the NULL-safe comparison `IS NOT`; PostgreSQL, Snowflake, BigQuery, Spark and SQL Server 2022+ use `IS DISTINCT FROM`, MySQL `NOT (a <=> b)`. MySQL has no `FULL OUTER JOIN`: emulate it with a `LEFT JOIN ... UNION ALL` the right-only rows. SQLite supports it from 3.39.",
      expected: {
        cols: ["order_id", "issue"],
        rows: [
          ["2", "amount_mismatch"],
          ["3", "missing_in_target"],
          ["4", "amount_mismatch"],
          ["5", "extra_in_target"]
        ]
      }
    }
  );
})();
