/* Offer Ready: Python for data work. pandas, NumPy, Polars/DuckDB, streaming files, APIs, databases, testing, typing, tooling and DE interview tasks.
   Snippets were run with Python 3.11, pandas 2.3, NumPy 2.4, requests and pydantic 2; outputs are pasted as comments. Polars, DuckDB, SQLAlchemy, pytest and Parquet (pyarrow) snippets are marked where they were not run. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.cs = OR.cs || [];
  OR.cs.push({
    id: 'python-data', order: 25, title: 'Python for data work', tag: 'Data engineering', minutes: 150,
    blurb: 'pandas from Series to method chains (selection, groupby, merges, reshaping, missing data, datetimes, windows), performance and memory, Polars and DuckDB, NumPy broadcasting, streaming large files, REST APIs with pagination and backoff, writing to databases, testing data code, typed records, logging, tooling, and tested solutions to common data engineering coding tasks.',
    sections: [
      {
        id: 'pandas-core',
        title: 'pandas core: Series, DataFrame, index, dtypes, reading files',
        caption: 'A DataFrame is a collection of aligned Series; the index labels rows and each column has a dtype.',
        diagram: {
          title: 'From a file to pandas columns',
          nodes: [
            { id: 'file', label: 'CSV / Parquet file', kind: 'storage', detail: { why: 'Files supply records and values; formats differ in schema and type preservation.' } },
            { id: 'frame', label: 'DataFrame', kind: 'service', detail: { why: 'A DataFrame is a table-like object with columns that share an index.' } },
            { id: 'series', label: 'Series column', kind: 'db', detail: { why: 'A Series contains values with labels; operations align by index label rather than always by row position.' } },
            { id: 'dtype', label: 'Values + dtype', kind: 'service', detail: { why: 'The dtype determines how values are represented and which operations make sense; missing values can affect inference.' } }
          ],
          edges: [
            { from: 'file', to: 'frame', label: 'read' },
            { from: 'frame', to: 'series', label: 'select column' },
            { from: 'series', to: 'dtype', label: 'typed values' }
          ]
        },
        body: `
**[pandas](https://pandas.pydata.org/docs/user_guide/10min.html)** is the standard Python library for tables in memory. Two objects ([intro to data structures](https://pandas.pydata.org/docs/user_guide/dsintro.html)):

- a **Series** is one labelled column: values plus an **index** (the row labels);
- a **DataFrame** is a table: several Series sharing one index, one **dtype** (data type) per column.

The **index** is not just row numbers. pandas *aligns on labels*: adding two Series matches rows by index label, not by position. That is powerful and a classic source of surprise NaN values when labels do not match.

\`\`\`py
import io
import pandas as pd
csv = io.StringIO("""order_id,customer,amount,placed_at,status
1001,ana,25.50,2026-11-01,paid
1002,ben,,2026-11-01,pending
1003,ana,99.00,2026-11-02,paid
1004,cy,12.25,2026-11-03,refunded
""")
df = pd.read_csv(csv, parse_dates=["placed_at"], dtype={"status": "category"})
print(df.dtypes)
# order_id int64 | customer object | amount float64 | placed_at datetime64[ns] | status category
s = df["amount"]                       # a Series
print(type(s).__name__, s.dtype, s.isna().sum())   # Series float64 1
df = df.set_index("order_id")          # labels used by loc, joins, alignment
print(df.loc[1003, "customer"])        # ana
a = pd.Series([1, 2, 3], index=["x", "y", "z"])
b = pd.Series([10, 20, 30], index=["z", "y", "x"])
print((a + b).to_dict())               # {'x': 31, 'y': 22, 'z': 13}  matched by label
\`\`\`

**Dtypes matter.** The empty amount made the column \`float64\` (NaN is a float). pandas has nullable types (\`Int64\`, \`boolean\`, \`string\`) that hold missing values without changing type. As of late 2026, **[pandas 3.0](https://pandas.pydata.org/community/blog/pandas-3.0.html)** (released January 2026) infers text columns as a dedicated \`str\` dtype instead of \`object\` (the output above is from pandas 2.3), makes **Copy-on-Write** the only mode, and parses date strings to microsecond resolution by default. Code that checks \`dtype == object\` for strings breaks on 3.0; use \`pd.api.types.is_string_dtype\`.

**Reading files** ([IO guide](https://pandas.pydata.org/docs/user_guide/io.html)):

\`\`\`py
pd.read_csv("orders.csv", usecols=["id", "amount"], dtype={"id": "int64"}, parse_dates=["ts"])
pd.read_parquet("orders.parquet", columns=["id", "amount"])   # needs pyarrow (not run here)
pd.read_json("events.jsonl", lines=True)                      # JSON Lines: one object per line
\`\`\`

**[Parquet](https://parquet.apache.org/docs/)** is a columnar, compressed file format that stores the schema with the data, so types survive the round trip and you can read only the columns you need. Prefer it over CSV for anything that is not a hand-off to a human. CSV loses types (everything is text), has quoting edge cases, and is slow to parse.

**Interview trap:** letting pandas guess dtypes on large or messy CSVs. A zip code becomes an integer and loses its leading zero; an ID column with one bad value becomes \`object\`. Pass \`dtype=\` explicitly for important columns.

**Learn more:** [10 minutes to pandas](https://pandas.pydata.org/docs/user_guide/10min.html) · [Data structures](https://pandas.pydata.org/docs/user_guide/dsintro.html) · [What's new in 3.0](https://pandas.pydata.org/docs/whatsnew/v3.0.0.html)
`
      },
      {
        id: 'selecting',
        title: 'Selecting and changing data: loc, iloc, filters, assign, apply',
        body: `
pandas has two main [indexers](https://pandas.pydata.org/docs/user_guide/indexing.html):

- **\`loc\`** selects by **label** (index values and column names). Slices *include* the end label.
- **\`iloc\`** selects by **integer position**, like Python lists. Slices *exclude* the end.

\`\`\`py
import numpy as np, pandas as pd
df = pd.DataFrame({"customer": ["ana", "ben", "ana", "cy", "dee"],
                   "amount": [25.5, np.nan, 99.0, 12.25, 40.0],
                   "status": ["paid", "pending", "paid", "refunded", "paid"]},
                  index=[1001, 1002, 1003, 1004, 1005])
df.loc[1001:1003, ["customer", "amount"]]     # 3 rows: label slice includes 1003
df.iloc[0:2, 0:2]                             # 2 rows: position slice excludes 2
paid_big = df[(df.status == "paid") & (df.amount > 30)]
print(paid_big.index.tolist())                # [1003, 1005]
print(df.query("status == 'paid' and amount > 30").index.tolist())   # same
df2 = df.assign(amount_cents=lambda d: (d.amount * 100).round().astype("Int64"),
                is_paid=lambda d: d.status.eq("paid"))
# amount_cents: 2550, <NA>, 9900, 1225, 4000   (nullable Int64 keeps the missing value)
df.loc[df.status == "refunded", "amount"] = 0.0      # update a subset safely
print(df.amount.tolist())                     # [25.5, nan, 99.0, 0.0, 40.0]
\`\`\`

**Boolean filters** combine with \`&\`, \`|\` and \`~\`, each condition in parentheses. Python's \`and\`/\`or\` raise "truth value of a Series is ambiguous". \`isin([...])\`, \`between(a, b)\` and \`str.contains\` are the other common filters.

**\`assign\`** returns a *new* DataFrame with added columns. Passing a lambda means "compute from the frame at this point in the chain", which is what makes method chaining work.

**Updating**: always write \`df.loc[mask, "col"] = value\` on the original. **Chained assignment** like \`df[df.x > 0]["y"] = 1\` modifies a temporary copy. In pandas 2 it raised \`SettingWithCopyWarning\`; under pandas 3's Copy-on-Write it simply never changes \`df\` ([Copy-on-Write guide](https://pandas.pydata.org/docs/user_guide/copy_on_write.html)).

**\`apply\` vs vectorized code.** \`df.apply(f, axis=1)\` calls a Python function once per row. **Vectorized** operations run one compiled loop over whole columns:

\`\`\`py
df = pd.DataFrame({"price": np.random.default_rng(0).uniform(1, 100, 500_000),
                   "qty": np.random.default_rng(1).integers(1, 10, 500_000)})
slow = df.apply(lambda r: r.price * r.qty, axis=1)   # measured 5.71 s
fast = df.price * df.qty                             # measured 0.0022 s, same values
df["tier"] = np.select([df.price >= 75, df.price >= 25], ["high", "mid"], default="low")
\`\`\`

Same answer, over a thousand times faster on this machine (timings vary). Use column arithmetic, \`np.where\` / \`np.select\` for if/else logic, \`.str\` and \`.dt\` accessors for strings and dates, and \`map\` with a dict for lookups. Keep \`apply\` for genuinely complex per-row logic on small data.

**Interview trap:** writing \`for i, row in df.iterrows():\` to compute a column. It works, and it is the first thing a reviewer flags.

**Learn more:** [Indexing and selecting](https://pandas.pydata.org/docs/user_guide/indexing.html) · [DataFrame.assign](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.assign.html)
`
      },
      {
        id: 'groupby',
        title: 'groupby: split, apply, combine',
        body: `
**[groupby](https://pandas.pydata.org/docs/user_guide/groupby.html)** follows *split-apply-combine*: split rows into groups by key, apply a function to each group, combine the results. It is SQL \`GROUP BY\` plus more. There are three kinds of result, and choosing the right one is the skill:

- **aggregate** (\`agg\`): one row per group (totals, counts);
- **transform**: one value per *original row*, the group result broadcast back (each row's share of its group total);
- **filter**: keep or drop whole groups.

\`\`\`py
import pandas as pd
sales = pd.DataFrame({"region": ["W", "W", "E", "E", "E", "S"],
                      "rep": ["ana", "ben", "cy", "cy", "dee", "eli"],
                      "amount": [100, 250, 80, 120, 300, 50]})
print(sales.groupby("region").agg(total=("amount", "sum"),
                                  deals=("amount", "size"),
                                  biggest=("amount", "max")))
#         total  deals  biggest
# region
# E         500      3      300
# S          50      1       50
# W         350      2      250
sales["region_total"] = sales.groupby("region").amount.transform("sum")
sales["share"] = (sales.amount / sales.region_total).round(2)
# rows keep their identity: ana 100/350 = 0.29, ben 0.71, cy 0.16 and 0.24, dee 0.60, eli 1.00
print(sales.groupby("region").filter(lambda g: len(g) >= 2).region.unique().tolist())   # ['W', 'E']
\`\`\`

**Named aggregation** (\`new_name=("column", "func")\`) gives flat, readable column names instead of a MultiIndex. Functions can be strings (\`"sum"\`, \`"mean"\`, \`"nunique"\`, \`"first"\`) or your own function (slower).

Things to know:

- The group keys become the **index** of the result. Add \`as_index=False\` or \`.reset_index()\` to get them back as columns.
- **\`size\` vs \`count\`**: \`size\` counts rows; \`count\` counts non-missing values per column.
- Group keys with NaN are **dropped by default**; pass \`dropna=False\` to keep them as their own group. This silently loses rows in pipelines.
- Grouping by a categorical column includes unused categories unless \`observed=True\` (pandas 3.0 makes \`observed=True\` the default).
- \`transform\` is how you do SQL window-function style work: "each row's value minus its group mean", "rank within group" (\`groupby(...).rank()\`), "running total within group" (\`cumsum\`).

SQL equivalent of the transform line: \`SUM(amount) OVER (PARTITION BY region)\`. If you know window functions, map them: \`transform\` ~ \`OVER (PARTITION BY)\`, \`cumsum\` ~ running \`SUM\` with \`ORDER BY\`, \`shift\` ~ \`LAG\`. See [SQL for data work](#/cs/sql-data).

**Interview trap:** using \`agg\` and then merging the result back onto the original to get "each row with its group total". That works but \`transform\` does it in one step without a join. The reverse trap: using \`apply\` with a lambda for something a built-in aggregation already does; built-ins run in compiled code.

**Learn more:** [Group by: split-apply-combine](https://pandas.pydata.org/docs/user_guide/groupby.html)
`
      },
      {
        id: 'merge-concat',
        title: 'Combining tables: merge, join types, concat',
        body: `
**\`merge\`** is pandas' SQL join ([merging guide](https://pandas.pydata.org/docs/user_guide/merging.html)). The \`how\` argument picks the join type:

| how | keeps | SQL |
|---|---|---|
| \`inner\` (default) | only keys in both | INNER JOIN |
| \`left\` | every left row; NaN where no match | LEFT JOIN |
| \`right\` | every right row | RIGHT JOIN |
| \`outer\` | all keys from both | FULL OUTER JOIN |
| \`cross\` | every pair | CROSS JOIN |

\`\`\`py
import pandas as pd
orders = pd.DataFrame({"order_id": [1, 2, 3, 4], "cust_id": [10, 10, 20, 99]})
custs = pd.DataFrame({"cust_id": [10, 20, 30], "name": ["ana", "ben", "cy"]})
for how in ("inner", "left", "outer"):
    m = orders.merge(custs, on="cust_id", how=how, indicator=True)
    print(how, len(m), m._merge.value_counts().to_dict())
# inner 3 {'both': 3, 'left_only': 0, 'right_only': 0}
# left 4 {'both': 3, 'left_only': 1, 'right_only': 0}
# outer 5 {'both': 3, 'left_only': 1, 'right_only': 1}
dup = pd.concat([custs, custs.head(1)])           # customer 10 now appears twice
try:
    orders.merge(dup, on="cust_id", validate="many_to_one")
except pd.errors.MergeError as e:
    print("MergeError:", e)   # Merge keys are not unique in right dataset; not a many-to-one merge
m = orders.merge(custs, on="cust_id", how="left", indicator=True)
print(m.loc[m._merge == "left_only", "order_id"].tolist())   # [4]  anti-join: unknown customer
\`\`\`

Three habits that prevent most join bugs:

1. **\`validate=\`** (\`"one_to_one"\`, \`"one_to_many"\`, \`"many_to_one"\`) raises if your assumption about key uniqueness is wrong. A duplicated key in a dimension table silently multiplies rows (the "join explosion"), inflating every sum downstream.
2. **\`indicator=True\`** adds a \`_merge\` column saying where each row came from. It makes anti-joins (rows with no match) and match-rate checks trivial.
3. **Check row counts** before and after. A left join onto a unique key must not change the row count.

Other details: \`on=\` for the same column name, \`left_on=\`/\`right_on=\` for different names; overlapping non-key columns get \`_x\`/\`_y\` suffixes (set \`suffixes=\`); keys must have the same dtype (an \`int\` key will not match a \`str\` key, giving zero matches with no error). \`df.join(other)\` is a shortcut that joins on the index.

**\`pd.concat\`** stacks frames **vertically** (same columns, more rows, like SQL \`UNION ALL\`) or horizontally with \`axis=1\` (aligned on index). Use \`ignore_index=True\` to renumber. Concatenating once at the end of a loop is much faster than appending inside it: collect frames in a list, then \`pd.concat(frames)\`.

**\`merge_asof\`** joins each row to the most recent earlier row by time (for example each trade to the latest quote), a common time-series need with no simple SQL equivalent.

**Interview trap:** "my revenue doubled after the join." Answer: a many-to-many join on a non-unique key. Show \`validate=\` and a row-count assertion as the fix.

**Learn more:** [Merge, join, concatenate](https://pandas.pydata.org/docs/user_guide/merging.html) · [pandas.merge](https://pandas.pydata.org/docs/reference/api/pandas.merge.html)
`
      },
      {
        id: 'reshaping',
        title: 'Reshaping: pivot, pivot_table, melt',
        body: `
Data comes in two shapes ([reshaping guide](https://pandas.pydata.org/docs/user_guide/reshaping.html)):

- **long** (tidy): one row per observation, with columns like \`day, metric, value\`. Best for storage, grouping, plotting libraries and databases.
- **wide**: one row per entity and one column per variable (\`day, clicks, views\`). Best for reports, spreadsheets and model features.

**\`pivot\`** turns long into wide. It fails if any (index, column) pair appears twice, because it cannot put two values in one cell. **\`pivot_table\`** handles that by aggregating duplicates. **\`melt\`** turns wide back into long.

\`\`\`py
import pandas as pd
long = pd.DataFrame({"day": ["mon", "mon", "tue", "tue", "tue"],
                     "metric": ["clicks", "views", "clicks", "views", "views"],
                     "value": [5, 50, 7, 60, 10]})
wide = long.pivot_table(index="day", columns="metric", values="value",
                        aggfunc="sum", fill_value=0)
print(wide)
# metric  clicks  views
# day
# mon          5     50
# tue          7     70        <- two tue/views rows summed
try:
    long.pivot(index="day", columns="metric", values="value")
except ValueError as e:
    print(e)                     # Index contains duplicate entries, cannot reshape
back = wide.reset_index().melt(id_vars="day", var_name="metric", value_name="value")
print(back.sort_values(["day", "metric"]).to_string(index=False))
# day metric  value
# mon clicks      5
# mon  views     50
# tue clicks      7
# tue  views     70
\`\`\`

Related tools:

- **\`stack\` / \`unstack\`** move a level between the column and row index. \`groupby([a, b]).sum().unstack()\` is a common way to get a wide table.
- **\`pd.crosstab(df.a, df.b)\`** counts combinations: a quick contingency table (the input to a chi-square test).
- **\`explode\`** turns a column of lists into one row per element, the pandas version of unnesting arrays.

The SQL view: pivoting is \`SUM(CASE WHEN metric = 'clicks' THEN value END)\` per column, and unpivoting is \`UNION ALL\` or a dialect's \`UNPIVOT\`. In a warehouse pipeline you usually keep tables long and pivot only in the final report layer, because adding a new metric to a long table is a new row, while a wide table needs a schema change.

**Trade-off:** wide tables are convenient for humans and ML features but have sparse columns and schema churn; long tables are flexible but need a pivot to read.

**Interview trap:** using \`pivot\` on data with accidental duplicates and "fixing" the error by dropping duplicates without asking why they exist. The duplicate is often the real bug (double-loaded data). Another trap: \`pivot_table\` defaults to \`aggfunc="mean"\`, so counts silently become averages if you forget to set it.

**Learn more:** [Reshaping and pivot tables](https://pandas.pydata.org/docs/user_guide/reshaping.html)
`
      },
      {
        id: 'missing-datetime',
        title: 'Missing values and datetimes',
        body: `
**Missing values** ([guide](https://pandas.pydata.org/docs/user_guide/missing_data.html)) appear as \`NaN\` (float), \`None\`, \`pd.NA\` (nullable types) or \`NaT\` (missing datetime). \`isna()\` detects all of them.

\`\`\`py
import numpy as np, pandas as pd
df = pd.DataFrame({"user": ["a", "b", "c", "d"],
                   "age": [31, np.nan, 25, np.nan],
                   "city": ["Phoenix", None, "Tempe", "Mesa"],
                   "signup": ["2026-03-01 08:00", "2026-03-02 23:30", "not a date", None]})
print(df.isna().sum().to_dict())   # {'user': 0, 'age': 2, 'city': 1, 'signup': 1}
print(df.age.mean(), df.age.fillna(0).mean())    # 28.0 14.0
df["age_filled"] = df.age.fillna(df.age.median())
print(df.dropna(subset=["city"]).user.tolist())  # ['a', 'c', 'd']
\`\`\`

Aggregations **skip NaN** by default, so the mean of ages is 28. Filling with 0 first gives 14, a wrong answer that looks plausible. Decide per column:

- **drop** rows (\`dropna(subset=[...])\`) when the field is required and rows are few;
- **fill** with a constant meaning "unknown", a median, or forward-fill (\`ffill\`) for slowly changing values in a time series;
- **flag** with an \`is_missing\` column so the information is not lost;
- **fix upstream** when missingness is a pipeline bug.

Comparisons with NaN are always False (\`np.nan == np.nan\` is False), and \`count()\` excludes them, which is why row counts and non-null counts disagree.

**Datetimes** ([time series guide](https://pandas.pydata.org/docs/user_guide/timeseries.html)). Parse with \`pd.to_datetime\`; \`errors="coerce"\` turns bad values into \`NaT\` instead of crashing, so you can count and quarantine them.

\`\`\`py
df["signup"] = pd.to_datetime(df.signup, errors="coerce")
print(df.signup.tolist())
# [Timestamp('2026-03-01 08:00:00'), Timestamp('2026-03-02 23:30:00'), NaT, NaT]
ts = df.signup.dt.tz_localize("America/Phoenix").dt.tz_convert("UTC")
print(ts.iloc[1])                                         # 2026-03-03 06:30:00+00:00
print(df.signup.dt.date.iloc[0], df.signup.dt.day_name().iloc[1])   # 2026-03-01 Monday
\`\`\`

Key ideas:

- A **naive** timestamp has no time zone; an **aware** one does. \`tz_localize\` *declares* the zone of naive values; \`tz_convert\` *changes* the zone of aware values. Store and join in UTC; convert to local time only for display. Note the example: 23:30 local on March 2 is March 3 in UTC, so "daily" counts depend on the zone you bucket in.
- The \`.dt\` accessor gives parts (\`year\`, \`hour\`, \`dayofweek\`, \`floor("D")\`).
- \`pd.Timedelta\` is a duration; subtracting timestamps gives one.
- \`resample("D")\` groups a datetime index into calendar buckets (daily, weekly); it is groupby for time.
- As of pandas 3.0 the default time zone library is the standard [zoneinfo](https://docs.python.org/3/library/zoneinfo.html), and parsed strings default to microsecond resolution, so avoid converting datetimes to integers and assuming nanoseconds.

**Interview trap:** comparing a tz-aware column with a naive timestamp (it raises a TypeError), or silently mixing local and UTC times from two sources. Ask "what zone is this in?" before any date logic.

**Learn more:** [Working with missing data](https://pandas.pydata.org/docs/user_guide/missing_data.html) · [Time series](https://pandas.pydata.org/docs/user_guide/timeseries.html)
`
      },
      {
        id: 'windows-chaining',
        title: 'Window operations and method chaining',
        body: `
**Window operations** compute a value for each row from nearby rows ([windowing guide](https://pandas.pydata.org/docs/user_guide/window.html)):

- **\`shift(n)\`** moves values down by n rows: the previous value, like SQL \`LAG\`. \`shift(-1)\` is \`LEAD\`.
- **\`diff()\`** is the value minus the previous value; \`pct_change()\` is the relative change.
- **\`rolling(k)\`** is a moving window of k rows (or a time span like \`"7D"\` on a datetime index); follow with \`.mean()\`, \`.sum()\` and so on.
- **\`expanding()\`** and **\`cumsum()\`** grow from the start: running totals.

Always **sort first**, and **group first** when the data has several entities, or the window crosses from one store's data into another's.

**Method chaining** writes a transformation as one expression of steps, each returning a new DataFrame: \`assign\` to add columns, \`query\` or \`loc\` to filter, \`pipe(f)\` to call your own function on the frame. It reads top to bottom like SQL, avoids half-modified intermediate variables, and makes steps easy to comment out while debugging.

\`\`\`py
import pandas as pd
daily = pd.DataFrame({"store": ["A"] * 5 + ["B"] * 5,
                      "day": list(pd.date_range("2026-12-01", periods=5)) * 2,
                      "sales": [10, 12, 9, 15, 20, 100, 90, 95, 110, 105]})
out = (daily
       .sort_values(["store", "day"])
       .assign(prev=lambda d: d.groupby("store").sales.shift(1),
               dod_change=lambda d: d.sales - d.prev,
               avg3=lambda d: d.groupby("store").sales
                               .transform(lambda s: s.rolling(3, min_periods=1).mean()).round(1),
               running=lambda d: d.groupby("store").sales.cumsum())
       .query("store == 'A'"))
print(out.to_string(index=False))
# store        day  sales  prev  dod_change  avg3  running
#     A 2026-12-01     10   NaN         NaN  10.0       10
#     A 2026-12-02     12  10.0         2.0  11.0       22
#     A 2026-12-03      9  12.0        -3.0  10.3       31
#     A 2026-12-04     15   9.0         6.0  12.0       46
#     A 2026-12-05     20  15.0         5.0  14.7       66
\`\`\`

Notes on the example:

- \`groupby("store").sales.shift(1)\` gives NaN on each store's first day instead of borrowing store B's last value.
- \`min_periods=1\` lets the rolling mean start on day one; the default (window size) would leave the first two rows NaN. Pick deliberately: partial windows can mislead in reports.
- A row-count window (\`rolling(3)\`) is not a time window when days are missing. With gaps, set the date as index and use \`rolling("3D")\`, or reindex to a full calendar first.
- Each \`lambda d:\` receives the frame *as it is at that point in the chain*, which is why \`dod_change\` can use \`prev\` created in the same \`assign\`.

**[pipe](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pipe.html)** keeps chains readable with reusable steps: \`df.pipe(clean_columns).pipe(add_features, cutoff=day)\`. Each step is a plain function you can unit test.

**Trade-off:** very long chains are hard to debug. Keep them to a screen, name intermediate results at meaningful boundaries, and use \`.pipe(lambda d: print(d.shape) or d)\` to peek mid-chain.

**Interview trap:** forgetting to sort before \`shift\` or \`rolling\`. The code runs and produces numbers; they are just wrong.

**Learn more:** [Windowing operations](https://pandas.pydata.org/docs/user_guide/window.html) · [DataFrame.pipe](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pipe.html)
`
      },
      {
        id: 'performance',
        title: 'pandas performance and memory',
        body: `
pandas holds the whole table in RAM, and operations often make temporary copies, so a rule of thumb is to have several times the data's in-memory size available. When data or runtime grows, work through this list ([scaling guide](https://pandas.pydata.org/docs/user_guide/scale.html), [enhancing performance](https://pandas.pydata.org/docs/user_guide/enhancingperf.html)):

**1. Vectorize.** Replace row loops and \`apply(axis=1)\` with column operations (previous sections showed a thousand-fold difference).

**2. Load less.** \`usecols=\` to read only needed columns; filter early; with Parquet, \`columns=\` and \`filters=\` skip data on disk.

**3. Use smaller dtypes.** \`category\` stores each distinct string once plus small integer codes ([categorical guide](https://pandas.pydata.org/docs/user_guide/categorical.html)); downcast numbers.

\`\`\`py
import io, numpy as np, pandas as pd
n = 1_000_000
df = pd.DataFrame({"country": np.random.default_rng(0).choice(["US", "MX", "CA", "IN"], n),
                   "clicks": np.random.default_rng(1).integers(0, 100, n)})
mb = lambda d: round(d.memory_usage(deep=True).sum() / 1e6, 1)
print("object strings:", mb(df), "MB")                # object strings: 67.0 MB
df["country"] = df.country.astype("category")
df["clicks"] = pd.to_numeric(df.clicks, downcast="integer")
print("category + int8:", mb(df), "MB")               # category + int8: 2.0 MB
\`\`\`

A 33x reduction, because four distinct strings repeated a million times are a perfect fit for \`category\`. Measure with \`memory_usage(deep=True)\`; without \`deep\`, object columns report only pointer sizes. (pandas 3.0's \`str\` dtype is more compact than Python objects when PyArrow is installed, but \`category\` still wins for low-cardinality columns.)

**4. Process in chunks.** \`chunksize=\` returns an iterator of DataFrames, so you can aggregate a file larger than memory by combining partial results:

\`\`\`py
csv = io.StringIO("country,clicks\\n" + "\\n".join(
    f"{c},{i % 7}" for i, c in zip(range(100_000), ["US", "MX"] * 50_000)))
totals = {}
for chunk in pd.read_csv(csv, chunksize=25_000, usecols=["country", "clicks"]):
    for k, v in chunk.groupby("country").clicks.sum().items():
        totals[k] = totals.get(k, 0) + int(v)
print(totals)                                         # {'MX': 149997, 'US': 149998}
\`\`\`

This works for sums, counts, min and max, which combine across chunks. Means need sum and count kept separately; medians and distinct counts do not combine simply.

**5. Change tools** when a single machine's pandas is the bottleneck: Polars or DuckDB (next section) for larger-than-memory work on one machine; Spark for truly distributed data (see [Apache Spark](#/cs/spark)).

**Other wins:** avoid growing DataFrames row by row (build a list, then one DataFrame); prefer \`merge\` over looping lookups; sort once; use \`.to_numpy()\` for tight numeric work; profile before optimizing (\`%timeit\` in a notebook, or \`time.perf_counter\`).

**Interview trap:** "pandas is slow" without saying why. Better: "it is single-threaded for most operations and in-memory, and Python-level loops defeat its vectorized core. First I vectorize and shrink dtypes; if the data still does not fit, I stream in chunks or move to DuckDB, Polars or Spark."

**Learn more:** [Scaling to large datasets](https://pandas.pydata.org/docs/user_guide/scale.html) · [Categorical data](https://pandas.pydata.org/docs/user_guide/categorical.html)
`
      },
      {
        id: 'polars-duckdb',
        title: 'Polars and DuckDB: modern single-machine engines',
        body: `
As of late 2026, two tools are the usual answer to "pandas is too slow or too memory-hungry, but Spark is overkill". Both are columnar, multi-threaded, and work well with Parquet and Arrow ([Apache Arrow](https://arrow.apache.org/docs/python/index.html) is a standard in-memory columnar format, so these tools can hand data to each other with little or no copying).

**[Polars](https://docs.pola.rs/)** is a DataFrame library written in Rust with a Python API. Its key feature is the **[lazy API](https://docs.pola.rs/user-guide/concepts/lazy-api/)**: \`scan_*\` functions build a query plan instead of loading data; nothing runs until \`.collect()\`. Before running, the optimizer pushes filters and column selection down to the file reader (**predicate and projection pushdown**), so it reads only the needed rows and columns, and it can stream data larger than memory.

\`\`\`py
# needs polars (not installed where this page was written; not run)
import polars as pl
top = (pl.scan_parquet("events/*.parquet")             # lazy: nothing read yet
         .filter(pl.col("event") == "purchase")
         .group_by("country")
         .agg(pl.col("amount").sum().alias("revenue"),
              pl.len().alias("orders"))
         .sort("revenue", descending=True)
         .head(10)
         .collect())                                    # plan optimized, then executed
\`\`\`

Differences from pandas to mention: no row index; expressions (\`pl.col(...)\`) instead of lambdas, which keeps work in Rust; strict types; method is \`group_by\` (not \`groupby\`).

**[DuckDB](https://duckdb.org/docs/stable/)** is an in-process analytical SQL database: it runs inside your Python process like SQLite, but is columnar and vectorized for analytics. It can query Parquet, CSV and JSON files directly by path, and even pandas or Polars DataFrames by variable name ([Python client](https://duckdb.org/docs/stable/clients/python/overview)).

\`\`\`py
# needs duckdb (not installed where this page was written; not run)
import duckdb
rel = duckdb.sql("""
    SELECT country, SUM(amount) AS revenue, COUNT(*) AS orders
    FROM read_parquet('events/*.parquet')
    WHERE event = 'purchase'
    GROUP BY country
    ORDER BY revenue DESC
    LIMIT 10
""")
df = rel.df()        # to pandas;  rel.pl() for Polars;  rel.fetchall() for tuples
duckdb.sql("COPY (SELECT * FROM 'raw.csv' WHERE amount > 0) TO 'clean.parquet' (FORMAT parquet)")
\`\`\`

The second statement converts a CSV to Parquet with a filter, in one line of SQL, without loading the file into pandas. DuckDB's [Parquet support](https://duckdb.org/docs/stable/data/parquet/overview) reads only the needed columns and skips row groups using file statistics, and its [CSV reader](https://duckdb.org/docs/stable/data/csv/overview) sniffs delimiters and types.

**Choosing (rule of thumb):**

| Need | Pick |
|---|---|
| Small data, rich ecosystem (plotting, scikit-learn) | pandas |
| DataFrame code, larger data, speed | Polars |
| SQL on local files, ad-hoc analysis, CSV to Parquet conversion | DuckDB |
| Data bigger than one machine, cluster | Spark |
| Shared warehouse tables | the warehouse (Snowflake, BigQuery, Databricks SQL, Fabric) |

**Interview trap:** presenting Polars or DuckDB as distributed systems. They are single-machine engines (very fast ones); the scaling ceiling is one machine's disk, cores and memory.

**Learn more:** [Polars user guide](https://docs.pola.rs/) · [DuckDB docs](https://duckdb.org/docs/stable/) · [DuckDB Python](https://duckdb.org/docs/stable/clients/python/overview)
`
      },
      {
        id: 'numpy',
        title: 'NumPy essentials: arrays and broadcasting',
        body: `
**[NumPy](https://numpy.org/doc/stable/user/absolute_beginners.html)** is the array library under pandas, scikit-learn and most scientific Python. An **ndarray** ([reference](https://numpy.org/doc/stable/reference/arrays.ndarray.html)) is a block of same-typed values with a **shape** (size of each dimension) and a **dtype**. Operations run in compiled loops over the whole array: this is what "vectorized" means in Python.

\`\`\`py
import numpy as np
a = np.arange(12).reshape(3, 4)            # 3 rows, 4 columns
print(a.shape, a.dtype, a[1], a[:, 2], a[a % 5 == 0])
# (3, 4) int64 [4 5 6 7] [ 2  6 10] [ 0  5 10]
col_means = a.mean(axis=0)                 # axis=0 collapses rows: one value per column
print(col_means)                           # [4. 5. 6. 7.]
centered = a - col_means                   # broadcasting: (3,4) - (4,) -> (3,4)
print(centered[0])                         # [-4. -4. -4. -4.]
print((a[:, :1] * np.array([1, 10, 100, 1000]))[2])   # (3,1) * (4,) -> (3,4): [8 80 800 8000]
try:
    a + np.array([1, 2, 3])                # (3,4) + (3,) does NOT broadcast
except ValueError as e:
    print(e)   # operands could not be broadcast together with shapes (3,4) (3,)
v = a[0]; v[0] = 99                        # basic slices are views
print(a[0, 0])                             # 99: the original changed
\`\`\`

**Axis.** \`axis=0\` means "along rows", so the result has one value per column; \`axis=1\` gives one value per row. Say it as "the axis you collapse".

**[Broadcasting](https://numpy.org/doc/stable/user/basics.broadcasting.html)** lets arrays of different shapes combine without copying. Compare shapes from the right; each pair of dimensions must be equal, or one of them must be 1 (which is stretched). (3, 4) with (4,) works: the row of 4 is reused for each of 3 rows. (3, 4) with (3,) fails because 4 and 3 differ. To subtract a per-row value, reshape it to (3, 1): \`a - a.mean(axis=1, keepdims=True)\`.

**Views vs copies** ([guide](https://numpy.org/doc/stable/user/basics.copies.html)): basic slicing (\`a[0]\`, \`a[1:3]\`) returns a **view** sharing memory, so writes go through to the original. **Fancy indexing** (with a list or boolean mask) returns a **copy**. Use \`.copy()\` when you need independence.

**Other essentials:** \`np.where(cond, x, y)\` for element-wise if/else; \`np.select\` for several conditions; \`np.unique(..., return_counts=True)\`; \`np.argsort\` for ordering; \`@\` for matrix multiplication; \`np.random.default_rng(seed)\` (the modern random API) for reproducible random numbers; \`np.nan\` propagates through arithmetic, so use \`np.nanmean\` and friends.

**Dtype pitfalls:** integer arrays cannot hold NaN (pandas converts such columns to float, or use nullable \`Int64\`); small integer types overflow silently (\`np.int8(127) + np.int8(1)\` wraps around); float equality needs \`np.isclose\`.

**Interview trap:** a shape bug that broadcasts "successfully" into the wrong shape, for example (n,) minus (n, 1) gives an (n, n) matrix instead of n differences. Print shapes when results look too big.

**Learn more:** [NumPy for beginners](https://numpy.org/doc/stable/user/absolute_beginners.html) · [Broadcasting](https://numpy.org/doc/stable/user/basics.broadcasting.html)
`
      },
      {
        id: 'large-files',
        title: 'Large files in pure Python: generators, itertools, csv, JSON Lines',
        body: `
Sometimes you cannot or should not load a file into a DataFrame: it is too large, the records are irregular, or the job runs where pandas is not installed. Pure Python can process files of any size in **constant memory** by streaming one record at a time.

A **[generator](https://en.wikipedia.org/wiki/Generator_(computer_programming))** is a function that uses \`yield\`: calling it returns an iterator that produces values on demand, pausing between them ([functional programming HOWTO](https://docs.python.org/3/howto/functional.html)). A **generator expression** \`(f(x) for x in xs)\` is the inline form. Chaining generators builds a lazy pipeline: read, parse, filter, aggregate, with only one record in memory at a time.

**[JSON Lines](https://jsonlines.org/)** (JSONL, NDJSON) stores one JSON object per line, so a file can be streamed and appended to, unlike one giant JSON array.

\`\`\`py
import csv, io, itertools, json
from collections import Counter

def read_jsonl(lines):
    """Yield one dict per line; skip blanks; report bad lines instead of dying."""
    for n, line in enumerate(lines, 1):
        if not line.strip():
            continue
        try:
            yield json.loads(line)
        except json.JSONDecodeError as e:
            print(f"line {n}: bad JSON ({e.msg})")

def batched(it, size):            # itertools.batched does this in Python 3.12+
    it = iter(it)
    while chunk := list(itertools.islice(it, size)):
        yield chunk

raw = io.StringIO('{"user": "a", "ms": 120}\\n{"user": "b", "ms": 80}\\n\\n{oops\\n{"user": "a", "ms": 300}\\n')
events = read_jsonl(raw)                          # nothing read yet
slow = (e for e in events if e["ms"] > 100)       # still nothing read
print(Counter(e["user"] for e in slow))           # now it streams through once
# line 4: bad JSON (Expecting property name enclosed in double quotes)
# Counter({'a': 2})
print(list(batched(range(7), 3)))                 # [[0, 1, 2], [3, 4, 5], [6]]

f = io.StringIO('id,name,note\\n1,"Smith, Ana","said ""hi"""\\n2,Ben,\\n')
for row in csv.DictReader(f):
    print(row)
# {'id': '1', 'name': 'Smith, Ana', 'note': 'said "hi"'}
# {'id': '2', 'name': 'Ben', 'note': ''}
\`\`\`

In real code, replace the \`StringIO\` with \`open(path, encoding="utf-8", newline="")\` (\`newline=""\` is what the [csv module](https://docs.python.org/3/library/csv.html) docs ask for); a file object is already a lazy iterator of lines.

Points worth saying in an interview:

- **Never split CSV lines on commas yourself.** Quoted fields contain commas and escaped quotes, as row 1 shows. The \`csv\` module handles that; it returns strings, so convert types yourself.
- **[itertools](https://docs.python.org/3/library/itertools.html)** has the streaming building blocks: \`islice\` (first n), \`batched\` (chunks for bulk inserts or API calls), \`groupby\` (groups *consecutive* equal keys, so sort first), \`chain\` (concatenate iterators), \`pairwise\`.
- **Generators are single-use.** After \`Counter\` consumed \`slow\`, iterating again yields nothing. Recreate the pipeline or materialize a list if you need two passes.
- **Bad records:** log and count them, write them to a quarantine file, and fail the job if the bad share exceeds a threshold, rather than silently skipping or crashing on line 9 million.
- Compressed files stream too: \`gzip.open(path, "rt")\` yields text lines.

**Interview trap:** \`json.load(f)\` on a multi-gigabyte JSON array or \`f.readlines()\` on a huge file: both load everything into memory. Stream lines instead.

**Learn more:** [itertools](https://docs.python.org/3/library/itertools.html) · [csv](https://docs.python.org/3/library/csv.html) · [JSON Lines](https://jsonlines.org/)
`
      },
      {
        id: 'rest-apis',
        title: 'Calling REST APIs: pagination, retries, backoff',
        body: `
Pulling data from a REST API is one of the most common ingestion tasks. Libraries: **[requests](https://requests.readthedocs.io/en/latest/)** (synchronous, ubiquitous) and **[httpx](https://www.python-httpx.org/)** (similar API, also async and HTTP/2). Four things make an ingestion client production-grade:

**1. Timeouts.** requests has *no* default timeout, so a hung server hangs your job forever. Always pass \`timeout=\`.

**2. Pagination.** APIs return data in pages. **Offset** pagination (\`?offset=200&limit=100\`) can skip or duplicate rows when data changes between calls; **cursor** pagination (the response includes a \`next_cursor\` token) is stable. Loop until there is no next page.

**3. Retries with [exponential backoff](https://en.wikipedia.org/wiki/Exponential_backoff).** Retry only *transient* failures: connection errors, timeouts, [429 Too Many Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429), and 5xx server errors. Do not retry other 4xx errors; they are bugs (bad auth, bad request) that will fail again. Wait longer each time (0.5 s, 1 s, 2 s...) up to a cap, add random **jitter** so many clients do not retry in lockstep, and honour the **[Retry-After](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After)** header when the server sends one.

**4. Idempotent loading.** A retried job must not double-load: write to a staging area keyed by run, or upsert by primary key (next section).

\`\`\`py
import random, time
import requests
RETRYABLE = {429, 500, 502, 503, 504}

def get_with_backoff(session, url, params=None, max_tries=5, base=0.5, cap=30.0, sleep=time.sleep):
    for attempt in range(max_tries):
        try:
            r = session.get(url, params=params, timeout=(3.05, 30))   # (connect, read) seconds
        except (requests.ConnectionError, requests.Timeout):
            r = None
        if r is not None and r.status_code not in RETRYABLE:
            r.raise_for_status()                  # other 4xx: a bug, fail fast
            return r.json()
        if attempt == max_tries - 1:
            raise RuntimeError(f"gave up on {url} after {max_tries} tries")
        retry_after = r.headers.get("Retry-After") if r is not None else None
        delay = (float(retry_after) if retry_after and retry_after.isdigit()
                 else random.uniform(0, min(cap, base * 2 ** attempt)))   # full jitter
        sleep(delay)

def fetch_all(session, url, sleep=time.sleep):
    cursor = None
    while True:
        params = {"limit": 100, **({"cursor": cursor} if cursor else {})}
        page = get_with_backoff(session, url, params=params, sleep=sleep)
        yield from page["items"]
        cursor = page.get("next_cursor")
        if not cursor:
            break
# Tested with a fake session (2 pages, a 429 with Retry-After: 1 on the second call):
# list(fetch_all(fake, url, sleep=waits.append)) -> [1, 2, 3]; calls: 3; waits: [1.0]
\`\`\`

Passing \`session\` and \`sleep\` in as parameters makes the function testable without a network or real waiting: the test hands in a fake session that returns canned responses and records the sleeps.

**The library route:** requests can mount urllib3's \`Retry\` ([docs](https://urllib3.readthedocs.io/en/stable/reference/urllib3.util.html)) on a \`Session\`: \`Retry(total=5, backoff_factor=0.5, status_forcelist=[429, 500, 502, 503, 504], respect_retry_after_header=True)\` with \`session.mount("https://", HTTPAdapter(max_retries=retry))\`. By default it retries only idempotent methods (GET, PUT, DELETE...), not POST, which is the right default.

Also: use a \`Session\` to reuse connections; keep API keys in environment variables or a secret manager, never in code; respect rate limits proactively (sleep between calls) rather than only reacting to 429s; save raw responses to storage before transforming, so you can reprocess without re-calling the API.

**Interview trap:** retrying every error forever, with no timeout and no jitter, on a POST that creates records. Each part of that is a production incident.

**Learn more:** [requests](https://requests.readthedocs.io/en/latest/) · [HTTPX](https://www.python-httpx.org/) · [Exponential backoff](https://en.wikipedia.org/wiki/Exponential_backoff)
`
      },
      {
        id: 'databases',
        title: 'Writing to databases: SQLAlchemy, parameters, bulk inserts',
        body: `
Every Python database driver follows the same pattern (the DB-API): connect, execute SQL with **parameters**, commit. **[SQLAlchemy](https://docs.sqlalchemy.org/en/20/)** sits on top: an **Engine** manages a pool of connections for a database URL, **Core** lets you write SQL (as text or Python expressions) portably, and the **ORM** maps classes to tables. For data pipelines, Core or plain SQL is usually enough; the ORM's per-object overhead is slow for bulk loads.

**Parameterized queries** pass values separately from the SQL text. The driver sends them as data, so they can never change the query's structure. That prevents **[SQL injection](https://owasp.org/www-community/attacks/SQL_Injection)** (input that rewrites your query) and handles quoting and types correctly. Runnable with the standard [sqlite3](https://docs.python.org/3/library/sqlite3.html) module:

\`\`\`py
import sqlite3
con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT UNIQUE, plan TEXT)")
rows = [(1, "ana@example.com", "pro"), (2, "ben@example.com", "basic"), (3, "cy@example.com", "pro")]
with con:                                              # one transaction: commit or roll back
    con.executemany("INSERT INTO users VALUES (?, ?, ?)", rows)   # bulk + parameterized
evil = "x' OR '1'='1"
print(con.execute("SELECT count(*) FROM users WHERE email = ?", (evil,)).fetchone())  # (0,)
print(con.execute(f"SELECT count(*) FROM users WHERE email = '{evil}'").fetchone())   # (3,) injected!
with con:                                              # upsert: reruns are idempotent
    con.executemany("""INSERT INTO users (id, email, plan) VALUES (?, ?, ?)
                       ON CONFLICT(id) DO UPDATE SET plan = excluded.plan""",
                    [(2, "ben@example.com", "pro"), (4, "dee@example.com", "basic")])
print(con.execute("SELECT id, plan FROM users ORDER BY id").fetchall())
# [(1, 'pro'), (2, 'pro'), (3, 'pro'), (4, 'basic')]
\`\`\`

The f-string version matched every row: the input closed the quote and added \`OR '1'='1'\`. Placeholder style differs by driver (\`?\` for sqlite3, \`%s\` for psycopg); SQLAlchemy uses named \`:name\` parameters everywhere.

The same load with SQLAlchemy 2.x (needs sqlalchemy; not installed where this page was written, not run):

\`\`\`py
from sqlalchemy import create_engine, text
engine = create_engine("postgresql+psycopg://etl_user@db.internal/analytics")  # password from env/secret store
with engine.begin() as conn:                     # transaction: commits on success, rolls back on error
    conn.execute(text("INSERT INTO users (id, email, plan) VALUES (:id, :email, :plan)"),
                 [{"id": 5, "email": "eli@example.com", "plan": "pro"}])   # list of dicts = executemany
    n = conn.execute(text("SELECT count(*) FROM users WHERE plan = :p"), {"p": "pro"}).scalar_one()
\`\`\`

**Bulk loading, fastest to slowest (rule of thumb):** the database's native bulk path (PostgreSQL [COPY](https://www.postgresql.org/docs/current/sql-copy.html), a warehouse \`COPY INTO\` from cloud storage) > batched multi-row inserts (\`executemany\` in batches of thousands) > row-by-row inserts in a loop with a commit each time (very slow). \`DataFrame.to_sql(..., chunksize=..., method="multi")\` is convenient for small and medium loads.

**Idempotency patterns:** upsert on the primary key (\`ON CONFLICT DO UPDATE\` in PostgreSQL and SQLite, \`MERGE\` in many warehouses); or load into a staging table, then swap or delete-and-insert the target partition inside one transaction.

**Interview traps:** building SQL with f-strings from user or file input; committing after every row; leaving connections open (use \`with\` blocks); a credential in the connection string committed to Git.

**Learn more:** [SQLAlchemy unified tutorial](https://docs.sqlalchemy.org/en/20/tutorial/index.html) · [sqlite3](https://docs.python.org/3/library/sqlite3.html) · [OWASP SQL injection](https://owasp.org/www-community/attacks/SQL_Injection)
`
      },
      {
        id: 'testing',
        title: 'Testing data code with pytest',
        body: `
Data bugs are quiet: the job succeeds and the numbers are wrong. Tests catch them before a dashboard does. **[pytest](https://docs.pytest.org/en/stable/)** is the standard Python test runner: it finds files named \`test_*.py\`, runs functions named \`test_*\`, and reports any failed \`assert\` with the values involved.

**Make transformations testable.** Separate I/O (read, write) from logic. A transformation should be a **pure function**: DataFrame in, DataFrame out, no file or network access, no mutation of its input. Then a test is just: build a tiny input, call the function, compare with the expected output.

\`\`\`py
# test_orders.py  (needs pandas + pytest; the same tests were run here as plain functions, all passed)
import pandas as pd
import pytest

def add_order_features(orders: pd.DataFrame) -> pd.DataFrame:
    return (orders
            .assign(amount=lambda d: d.amount.fillna(0.0),
                    is_large=lambda d: d.amount >= 100)
            .drop_duplicates(subset="order_id", keep="last"))

@pytest.fixture
def orders():
    return pd.DataFrame({"order_id": [1, 2, 2, 3], "amount": [50.0, None, 120.0, 100.0]})

def test_fills_missing_dedupes_and_flags(orders):
    out = add_order_features(orders)
    expected = pd.DataFrame({"order_id": [1, 2, 3], "amount": [50.0, 120.0, 100.0],
                             "is_large": [False, True, True]})
    pd.testing.assert_frame_equal(out.reset_index(drop=True), expected)

def test_does_not_mutate_input(orders):
    before = orders.copy()
    add_order_features(orders)
    pd.testing.assert_frame_equal(orders, before)

def test_empty_input():
    empty = pd.DataFrame({"order_id": pd.Series(dtype="int64"), "amount": pd.Series(dtype="float64")})
    assert add_order_features(empty).empty

@pytest.mark.parametrize("amount, large", [(99.99, False), (100.0, True), (None, False)])
def test_large_threshold(amount, large):
    df = pd.DataFrame({"order_id": [1], "amount": [amount]})
    assert add_order_features(df).is_large.iloc[0] == large
\`\`\`

Tools in that file:

- A **[fixture](https://docs.pytest.org/en/stable/how-to/fixtures.html)** is a function that builds test inputs; pytest passes it to any test that names it as a parameter, fresh for each test. Built-in fixtures include \`tmp_path\` (a temporary directory for file tests) and \`monkeypatch\` (replace environment variables or functions).
- **[parametrize](https://docs.pytest.org/en/stable/how-to/parametrize.html)** runs one test over many inputs. Boundary values (exactly 100, just below, missing) are where bugs live.
- **[assert_frame_equal](https://pandas.pydata.org/docs/reference/api/pandas.testing.assert_frame_equal.html)** compares values, dtypes, index and column order, with a readable diff. Plain \`==\` on DataFrames does not give one True/False.

**What to test in data code:** edge cases (empty input, nulls, duplicates, one row, unicode, time zones, month and year boundaries); schema (expected columns and dtypes); invariants (row count unchanged by a left join to a unique key; totals preserved by a reshape; no duplicate primary keys); idempotency (running twice gives the same result). For external calls, inject a fake client (as in the API section) or use [unittest.mock](https://docs.python.org/3/library/unittest.mock.html).

**Beyond unit tests:** data-quality checks run on real data inside the pipeline (dbt tests such as \`unique\` and \`not_null\`, Great Expectations, or simple assertions that fail the job), because production data breaks assumptions your fixtures never imagined.

**Interview trap:** "we test by eyeballing the output in a notebook." Offer the pure-function plus fixture pattern, and mention data-quality checks for production.

**Learn more:** [pytest](https://docs.pytest.org/en/stable/) · [How to use fixtures](https://docs.pytest.org/en/stable/how-to/fixtures.html)
`
      },
      {
        id: 'typed-records',
        title: 'Typed records: type hints, dataclasses, pydantic',
        body: `
Pipelines pass records around: events, orders, API responses. Plain dicts work until a key is misspelled (\`"user_Id"\`) and the bug shows up three steps later. Typed records fix that.

**[Type hints](https://docs.python.org/3/library/typing.html)** annotate what a function expects and returns (\`def load(rows: list[dict[str, str]]) -> int:\`). Python ignores them at run time; a **type checker** such as [mypy](https://mypy.readthedocs.io/en/stable/) or pyright reads them and reports mismatches before you run anything. Modern syntax (Python 3.10+): built-in generics \`list[int]\`, \`dict[str, float]\`, and \`X | None\` instead of \`Optional[X]\`. Python 3.12 added the \`type\` statement for aliases (\`type Row = dict[str, str]\`).

**[dataclasses](https://docs.python.org/3/library/dataclasses.html)** generate \`__init__\`, \`__repr__\` and \`__eq__\` from annotated fields. Use them for *internal* records you create yourself. They do **not** validate: \`Event(user_id=5)\` is accepted even though the hint says \`str\`.

**[pydantic](https://docs.pydantic.dev/latest/)** models **validate and convert** at run time. Use them at *boundaries* where data is untrusted: API payloads, config files, messages from a queue.

\`\`\`py
from dataclasses import dataclass, field
from datetime import datetime
from pydantic import BaseModel, ValidationError, field_validator

@dataclass(frozen=True, slots=True)
class Event:                                  # internal: cheap, typed, immutable
    user_id: str
    ts: datetime
    tags: list[str] = field(default_factory=list)   # never a bare mutable default
print(Event("u1", datetime(2026, 12, 15, 9, 30)))
# Event(user_id='u1', ts=datetime.datetime(2026, 12, 15, 9, 30), tags=[])

class OrderIn(BaseModel):                     # boundary: validate + convert
    order_id: int
    amount: float
    currency: str = "USD"

    @field_validator("currency")
    @classmethod
    def upper3(cls, v: str) -> str:
        if len(v) != 3:
            raise ValueError("currency must be a 3-letter code")
        return v.upper()

print(OrderIn.model_validate({"order_id": "42", "amount": "19.99", "currency": "usd"}))
# order_id=42 amount=19.99 currency='USD'       <- strings converted, currency normalized
try:
    OrderIn.model_validate({"order_id": "x", "amount": 5, "currency": "dollars"})
except ValidationError as err:
    print(err.error_count(), "errors:", [x["loc"] for x in err.errors()])
# 2 errors: [('order_id',), ('currency',)]
\`\`\`

Notes:

- \`frozen=True\` makes instances immutable (safe to share, hashable); \`slots=True\` saves memory for millions of records.
- \`field(default_factory=list)\`: a plain \`= []\` default would be shared by every instance; dataclasses reject it with an error for exactly that reason.
- pydantic reports *all* errors at once with their locations, which is what you want in a dead-letter log. The run above used pydantic 2 (\`model_validate\`, \`field_validator\`); pydantic 1 names (\`parse_obj\`, \`validator\`) are deprecated.
- Validation costs time per record; for millions of rows, validate the schema of a DataFrame or Arrow table in bulk instead of row by row.
- \`typing.TypedDict\` types a dict's keys for the checker without changing the runtime object, handy for JSON you pass through.

**Interview trap:** claiming type hints validate data at run time. They do not; pydantic (or explicit checks) does.

**Learn more:** [dataclasses](https://docs.python.org/3/library/dataclasses.html) · [pydantic](https://docs.pydantic.dev/latest/) · [typing](https://docs.python.org/3/library/typing.html)
`
      },
      {
        id: 'logging-tooling',
        title: 'Logging and project tooling: venv, uv, ruff',
        body: `
**[logging](https://docs.python.org/3/library/logging.html)** is the standard library's way to record what a job did. Unlike \`print\`, log records have a **level** (DEBUG, INFO, WARNING, ERROR, CRITICAL), a logger name, and a timestamp, and the destination and format are configured once, in one place.

\`\`\`py
import logging, sys
logging.basicConfig(level=logging.INFO, stream=sys.stdout,
                    format="%(asctime)s %(levelname)s %(name)s %(message)s", datefmt="%H:%M:%S")
log = logging.getLogger("pipeline.orders")    # in a module: logging.getLogger(__name__)

def load(rows):
    log.info("loading %d rows", len(rows))      # lazy %-formatting
    bad = [r for r in rows if r.get("amount") is None]
    if bad:
        log.warning("skipping %d rows with no amount", len(bad))
    try:
        return sum(r["amount"] for r in rows if r.get("amount") is not None) / 0
    except ZeroDivisionError:
        log.exception("load failed")              # ERROR level + full traceback
        return None
load([{"amount": 5}, {"amount": None}])
# 03:03:10 INFO pipeline.orders loading 2 rows
# 03:03:10 WARNING pipeline.orders skipping 1 rows with no amount
# 03:03:10 ERROR pipeline.orders load failed
# Traceback (most recent call last): ... ZeroDivisionError: division by zero
\`\`\`

Habits ([logging HOWTO](https://docs.python.org/3/howto/logging.html)):

- Configure logging once at the entry point (\`main\`); library modules only call \`getLogger(__name__)\`.
- Log counts and identifiers that help debugging: rows read, written, rejected, run id, partition date. Never log secrets or personal data.
- \`log.exception\` inside \`except\` keeps the traceback. Swallowing exceptions without logging is how jobs "succeed" with missing data. In a pipeline, usually log and **re-raise** so the orchestrator marks the task failed and retries.
- Write logs to stdout/stderr in containers and let the platform collect them ([twelve-factor](https://12factor.net/logs) style). Structured (JSON) logs are easier to search at scale.

**Environments and tooling.** A **virtual environment** is an isolated folder of installed packages per project, so projects do not fight over versions. The standard library's **[venv](https://docs.python.org/3/library/venv.html)**:

\`\`\`sh
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\\Scripts\\activate
python -m pip install pandas
\`\`\`

As of late 2026, many teams use **[uv](https://docs.astral.sh/uv/)** (from Astral, written in Rust), which replaces pip, venv and pip-tools style locking with one much faster tool. Dependencies are declared in **[pyproject.toml](https://packaging.python.org/en/latest/guides/writing-pyproject-toml/)** and pinned in a lockfile (\`uv.lock\`) so every machine and CI run installs the same versions:

\`\`\`sh
uv init etl-job && cd etl-job
uv add pandas requests             # updates pyproject.toml and uv.lock, syncs .venv
uv add --dev pytest ruff
uv run pytest                      # runs inside the project environment
\`\`\`

**[ruff](https://docs.astral.sh/ruff/)** (also from Astral) is a very fast linter and formatter that covers most of what flake8, isort and black did: \`ruff check .\` finds bugs and style problems (unused imports, undefined names), \`ruff format .\` formats code, close to [PEP 8](https://peps.python.org/pep-0008/). Run both in CI with pytest; the learner's GitHub Actions experience transfers directly.

**Interview trap:** "it works on my machine" from unpinned dependencies. Answer: a lockfile, a pinned Python version, and the same install command in CI and the Docker image.

**Learn more:** [logging HOWTO](https://docs.python.org/3/howto/logging.html) · [uv](https://docs.astral.sh/uv/) · [ruff](https://docs.astral.sh/ruff/)
`
      },
      {
        id: 'tasks-logs-dedupe',
        title: 'Interview tasks I: parse logs, dedupe records, top-N per group',
        body: `
Data engineering coding rounds favour practical tasks over puzzles. Solve with the standard library first (it shows you understand the logic), mention the pandas or SQL version, state the complexity, and test with a few asserts, including an edge case. Every solution below was run and its asserts passed.

**1. Parse logs: count server errors per path.** Lines follow the [Common Log Format](https://en.wikipedia.org/wiki/Common_Log_Format). Use a compiled regular expression with named groups ([re](https://docs.python.org/3/library/re.html)), stream lines, and count malformed lines instead of crashing.

\`\`\`py
import heapq, re
from collections import Counter, defaultdict

LINE = re.compile(r'(?P<ip>\\S+) \\S+ \\S+ \\[(?P<ts>[^\\]]+)\\] "(?P<method>\\S+) (?P<path>\\S+) \\S+" '
                  r'(?P<status>\\d{3}) (?P<bytes>\\d+|-)')
def errors_by_path(lines):
    c, bad = Counter(), 0
    for line in lines:
        m = LINE.match(line)
        if not m:
            bad += 1
            continue
        if m["status"].startswith("5"):
            c[m["path"]] += 1
    return c.most_common(), bad

logs = ['1.2.3.4 - - [15/Dec/2026:10:00:01 +0000] "GET /api/orders HTTP/1.1" 500 12',
        '1.2.3.5 - - [15/Dec/2026:10:00:02 +0000] "GET /api/orders HTTP/1.1" 200 512',
        '1.2.3.6 - - [15/Dec/2026:10:00:03 +0000] "POST /api/pay HTTP/1.1" 503 -',
        'garbage line',
        '1.2.3.4 - - [15/Dec/2026:10:00:04 +0000] "GET /api/orders HTTP/1.1" 502 0']
assert errors_by_path(logs) == ([("/api/orders", 2), ("/api/pay", 1)], 1)
\`\`\`

O(n) time, memory proportional to distinct paths. Follow-ups: bytes as \`-\` (handled), time-window counts (bucket on the parsed timestamp), huge files (already streaming).

**2. Dedupe: keep the latest version of each record.** Change-data feeds and retried loads produce several versions of one key.

\`\`\`py
def dedupe_latest(records, key="id", version="updated_at"):
    best = {}
    for r in records:
        k = r[key]
        if k not in best or r[version] > best[k][version]:
            best[k] = r
    return list(best.values())
recs = [{"id": 1, "updated_at": "2026-12-01", "v": "old"}, {"id": 2, "updated_at": "2026-12-02", "v": "x"},
        {"id": 1, "updated_at": "2026-12-03", "v": "new"}]
assert sorted((r["id"], r["v"]) for r in dedupe_latest(recs)) == [(1, "new"), (2, "x")]
\`\`\`

O(n) with a dict. ISO date strings compare correctly as text; other formats must be parsed first. Ask about ties (same timestamp): add a tiebreaker such as a sequence number. pandas: \`df.sort_values("updated_at").drop_duplicates("id", keep="last")\`. SQL: \`ROW_NUMBER() OVER (PARTITION BY id ORDER BY updated_at DESC) = 1\`.

**3. Top-N per group: the top 2 products by revenue in each category.** Use [heapq](https://docs.python.org/3/library/heapq.html)\`.nlargest\`, which is O(m log N) per group instead of sorting everything.

\`\`\`py
def top_n_per_group(rows, n=2):
    groups = defaultdict(list)
    for cat, product, revenue in rows:
        groups[cat].append((revenue, product))
    return {cat: [p for _, p in heapq.nlargest(n, items)] for cat, items in groups.items()}
rows = [("toys", "ball", 50), ("toys", "kite", 80), ("toys", "yo-yo", 20),
        ("books", "sql", 90), ("toys", "lego", 300)]
assert top_n_per_group(rows) == {"toys": ["lego", "kite"], "books": ["sql"]}
\`\`\`

A group with fewer than n items returns what it has. pandas: \`df.sort_values("revenue", ascending=False).groupby("cat").head(2)\` (run: lego 300, sql 90, kite 80). SQL: \`ROW_NUMBER()\` (or \`RANK()\` / \`DENSE_RANK()\` if ties should share a place; ask which).

**Learn more:** [collections](https://docs.python.org/3/library/collections.html) · [heapq](https://docs.python.org/3/library/heapq.html) · [re](https://docs.python.org/3/library/re.html)
`
      },
      {
        id: 'tasks-sessions-json',
        title: 'Interview tasks II: sessionize, merge intervals, flatten JSON',
        body: `
**4. Sessionize: split each user's events into sessions after 30 minutes of inactivity.** This is "merge intervals" in disguise: sort each user's timestamps, walk them, and start a new session whenever the gap exceeds the threshold.

\`\`\`py
from collections import defaultdict
from datetime import datetime, timedelta

def sessions(events, gap=timedelta(minutes=30)):
    by_user = defaultdict(list)
    for user, ts in events:
        by_user[user].append(ts)
    out = []
    for user, times in by_user.items():
        times.sort()
        start = prev = times[0]
        for t in times[1:]:
            if t - prev > gap:
                out.append((user, start, prev)); start = t
            prev = t
        out.append((user, start, prev))
    return sorted(out)

T = lambda s: datetime.fromisoformat("2026-12-15T" + s)
ev = [("a", T("10:00")), ("a", T("10:20")), ("a", T("11:30")), ("b", T("09:00")), ("a", T("10:45"))]
assert sessions(ev) == [("a", T("10:00"), T("10:45")), ("a", T("11:30"), T("11:30")),
                        ("b", T("09:00"), T("09:00"))]
\`\`\`

O(n log n) for the sort. Note the unsorted input (10:45 arrives last) and the single-event sessions. The pandas version uses the "gap flag plus cumulative sum" trick, which is also how you do it in SQL with \`LAG\` and a running \`SUM\`:

\`\`\`py
# ev is a DataFrame with columns user, ts (same events)
ev = ev.sort_values(["user", "ts"])
gap = ev.groupby("user").ts.diff()
ev["session_id"] = (gap.isna() | (gap > pd.Timedelta("30min"))).cumsum()
ev.groupby(["user", "session_id"]).ts.agg(["min", "max", "size"])
# a 1: 10:00-10:45 (3 events) | a 2: 11:30 (1) | b 3: 09:00 (1)
\`\`\`

**The classic merge intervals** (overlapping bookings, outage windows): sort by start, then extend the last merged interval or start a new one.

\`\`\`py
def merge_intervals(iv):
    out = []
    for s, e in sorted(iv):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)     # max: a short interval inside a long one
        else:
            out.append([s, e])
    return out
assert merge_intervals([(1, 3), (8, 10), (2, 6), (15, 18), (6, 7)]) == [[1, 7], [8, 10], [15, 18]]
\`\`\`

Ask whether touching intervals (6 and 6) merge; \`<=\` says yes.

**5. Flatten nested JSON** into dotted column names, ready for a table. Recursion over dicts and lists:

\`\`\`py
def flatten(obj, prefix=""):
    out = {}
    if isinstance(obj, dict):
        for k, v in obj.items():
            out.update(flatten(v, f"{prefix}{k}."))
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            out.update(flatten(v, f"{prefix}{i}."))
    else:
        out[prefix[:-1]] = obj
    return out

doc = {"id": 7, "user": {"name": "ana", "geo": {"city": "Tempe"}},
       "items": [{"sku": "A1"}, {"sku": "B2"}], "note": None}
assert flatten(doc) == {"id": 7, "user.name": "ana", "user.geo.city": "Tempe",
                        "items.0.sku": "A1", "items.1.sku": "B2", "note": None}
\`\`\`

Discuss the design choice: indexing list elements (\`items.0.sku\`) gives a variable number of columns. For tables, lists usually become **child rows** instead (one row per item with the parent id), which is what \`pd.json_normalize(docs, record_path="items", meta=["id"])\` does; plain \`pd.json_normalize\` flattens nested dicts to dotted columns (run: \`['id', 'user.name', 'user.geo.city']\`). Also mention empty dicts and lists (they vanish here), key collisions (a key that already contains a dot), and very deep nesting (Python's recursion limit; an explicit stack avoids it).

**How to present any of these:** restate the problem and ask about edge cases, write the simple correct version, test with asserts, give complexity, then the pandas/SQL equivalent and how it scales (streaming, chunking, or Spark).

**Learn more:** [pandas.json_normalize](https://pandas.pydata.org/docs/reference/api/pandas.json_normalize.html) · [datetime](https://docs.python.org/3/library/datetime.html)
`
      }
    ],
    quiz: [
      { kind: 'concept', q: 'What does df.loc[1001:1003] return when the index is [1001, 1002, 1003, 1004]?', choices: ['Rows 1001, 1002 and 1003: label slices include the end', 'Rows 1001 and 1002 only', 'An error, because loc needs positions', 'Rows at positions 1001 to 1002'], answer: 0, explain: 'loc is label-based and its slices include the end label. iloc is position-based and excludes the end, like Python lists.' },
      { kind: 'bug', q: 'df[df.status == "paid"]["amount"] = 0 runs without error, but df is unchanged under pandas 3. Why?', choices: ['Chained assignment writes to a temporary copy; use df.loc[df.status == "paid", "amount"] = 0', 'pandas 3 forbids setting numbers to zero', 'The mask needs .values', 'The column must be converted to float first'], answer: 0, explain: 'The first indexing step returns a new object; with Copy-on-Write it never writes back. A single .loc call on the original updates it.' },
      { kind: 'pattern', q: 'You need each row\'s share of its region\'s total sales, keeping every row. Which is most direct?', choices: ['groupby("region").amount.transform("sum"), then divide', 'groupby("region").agg("sum") only', 'groupby("region").filter(...)', 'A pivot_table'], answer: 0, explain: 'transform returns a value per original row (the group result broadcast back), like SUM(...) OVER (PARTITION BY region).' },
      { kind: 'bug', q: 'After a left join of orders to customers, total revenue doubled. What is the most likely cause?', choices: ['Duplicate keys in the customers table caused a many-to-many explosion; use validate="many_to_one" and check row counts', 'Left joins always duplicate rows', 'The join should have been outer', 'pandas sums NaN as values'], answer: 0, explain: 'A left join to a unique key keeps the row count. Duplicated keys on the right multiply matching rows, inflating sums.' },
      { kind: 'concept', q: 'Why does long.pivot(index="day", columns="metric", values="value") raise "Index contains duplicate entries"?', choices: ['Some (day, metric) pair appears more than once; pivot_table can aggregate them', 'pivot requires a datetime index', 'values must be a list', 'The columns must be categorical'], answer: 0, explain: 'pivot cannot place two values in one cell. pivot_table aggregates (set aggfunc explicitly; the default is mean).' },
      { kind: 'concept', q: 'A Series of ages is [31, NaN, 25, NaN]. What does .mean() return?', choices: ['28.0, because NaN values are skipped', '14.0', 'NaN', 'An error'], answer: 0, explain: 'pandas aggregations skip missing values by default. Filling with 0 first would give 14.0, a misleading answer.' },
      { kind: 'bug', q: 'A rolling 3-day average per store gives store B a first value mixed with store A data. What was missed?', choices: ['Group by store (and sort by date) before the rolling window', 'min_periods must be 3', 'rolling only works on datetime columns', 'The window must be odd'], answer: 0, explain: 'Without grouping, the window slides across the boundary between stores. Sort, group, then apply shift or rolling within each group.' },
      { kind: 'complexity', q: 'df.apply(lambda r: r.price * r.qty, axis=1) on 500,000 rows took seconds. What is the fix?', choices: ['Vectorize: df.price * df.qty runs one compiled loop', 'Use iterrows instead', 'Add more CPU cores', 'Convert the frame to a dict first'], answer: 0, explain: 'apply with axis=1 calls Python once per row. Column arithmetic, np.where and np.select stay in compiled code; here it was over 1,000 times faster.' },
      { kind: 'concept', q: 'What does Polars\' lazy API gain from scan_parquet(...).filter(...).select(...).collect()?', choices: ['The optimizer pushes the filter and column selection into the file read, so only needed data is loaded', 'It runs the query on a Spark cluster', 'It caches results in a database', 'Nothing; lazy only delays errors'], answer: 0, explain: 'Lazy evaluation builds a plan first, enabling predicate and projection pushdown and streaming. Polars is still single-machine.' },
      { kind: 'concept', q: 'Which statement about DuckDB is accurate?', choices: ['It is an in-process analytical SQL engine that can query Parquet and CSV files directly by path', 'It is a distributed database that needs a cluster', 'It is a pandas extension that only reads CSV', 'It is a row-store designed for transactional workloads'], answer: 0, explain: 'DuckDB runs inside your process like SQLite but is columnar and vectorized for analytics, with readers for Parquet, CSV and JSON.' },
      { kind: 'bug', q: 'a has shape (3, 4). a - a.mean(axis=1) raises a broadcasting error. What is the fix?', choices: ['a - a.mean(axis=1, keepdims=True), giving shape (3, 1)', 'a - a.mean(axis=0)', 'a.T - a.mean()', 'Convert a to a list first'], answer: 0, explain: 'mean(axis=1) has shape (3,), which aligns with the last dimension (4) and fails. Keeping the dimension gives (3, 1), which broadcasts across columns.' },
      { kind: 'pattern', q: 'Which errors should an API ingestion client retry with backoff?', choices: ['Timeouts, connection errors, 429 and 5xx responses', 'Every non-200 response', '401 and 403 responses', 'Only 404 responses'], answer: 0, explain: 'Transient failures may succeed later. Other 4xx errors (bad auth, bad request, not found) will fail again and should fail fast.' },
      { kind: 'concept', q: 'Why use parameterized queries instead of f-strings when inserting values?', choices: ['Values are sent as data, so input cannot change the SQL (prevents injection) and quoting is handled', 'They are always faster', 'f-strings cannot contain SQL keywords', 'Databases reject f-strings'], answer: 0, explain: 'In the example, the input x\' OR \'1\'=\'1 matched every row via an f-string and zero rows as a parameter.' },
      { kind: 'concept', q: 'What is the role of a pytest fixture?', choices: ['A function that builds test inputs, injected into tests that name it as a parameter', 'A decorator that skips slow tests', 'A file that stores expected outputs', 'A way to run tests in parallel'], answer: 0, explain: 'Fixtures provide fresh setup per test (sample DataFrames, temporary paths, fake clients), keeping tests short and independent.' },
      { kind: 'concept', q: 'What does a dataclass field annotated user_id: str do at run time if you pass an int?', choices: ['Nothing: dataclasses do not validate; use pydantic or explicit checks for that', 'Raises a TypeError', 'Converts the int to a string', 'Logs a warning'], answer: 0, explain: 'Type hints are for checkers like mypy. pydantic validates and converts at run time, which suits untrusted boundaries.' },
      { kind: 'complexity', q: 'What is the time complexity of sessionizing n events with a 30-minute gap rule?', choices: ['O(n log n), dominated by sorting each user\'s timestamps', 'O(n^2)', 'O(n) even for unsorted input', 'O(log n)'], answer: 0, explain: 'Sorting dominates; the single pass that compares each timestamp with the previous one is O(n).' }
    ],
    cards: [
      { id: 'series-df', front: 'Series vs DataFrame?', back: 'A Series is one labelled column (values + index). A DataFrame is a table of Series sharing one index.' },
      { id: 'alignment', front: 'What is index alignment?', back: 'Arithmetic between Series matches rows by index label, not position; unmatched labels give NaN.' },
      { id: 'loc-iloc', front: 'loc vs iloc?', back: 'loc: labels, slices include the end. iloc: integer positions, slices exclude the end.' },
      { id: 'bool-ops', front: 'How do you combine pandas filters?', back: 'With &, |, ~ and parentheses around each condition; and/or raise an ambiguity error.' },
      { id: 'pandas3', front: 'Two headline changes in pandas 3.0?', back: 'A dedicated str dtype for text by default, and Copy-on-Write as the only mode (chained assignment no longer works).' },
      { id: 'agg-transform', front: 'agg vs transform vs filter?', back: 'agg: one row per group. transform: one value per original row. filter: keep or drop whole groups.' },
      { id: 'groupby-nan', front: 'What happens to NaN group keys?', back: 'Dropped by default. Pass dropna=False to keep them as a group.' },
      { id: 'merge-validate', front: 'How to catch a join explosion?', back: 'merge(..., validate="many_to_one") and compare row counts before and after.' },
      { id: 'anti-join', front: 'Anti-join in pandas?', back: 'Left merge with indicator=True, keep rows where _merge == "left_only".' },
      { id: 'pivot-melt', front: 'pivot vs pivot_table vs melt?', back: 'pivot reshapes long to wide (fails on duplicates); pivot_table aggregates duplicates; melt goes wide to long.' },
      { id: 'tz', front: 'tz_localize vs tz_convert?', back: 'tz_localize declares the zone of naive times; tz_convert changes the zone of aware times. Store in UTC.' },
      { id: 'coerce', front: 'What does errors="coerce" do in to_datetime?', back: 'Turns unparseable values into NaT instead of raising, so you can count and quarantine them.' },
      { id: 'shift-lag', front: 'pandas equivalent of SQL LAG?', back: 'groupby(key).col.shift(1) after sorting by time.' },
      { id: 'category', front: 'Why convert low-cardinality strings to category?', back: 'Stores each distinct value once plus small integer codes; the example went from 67 MB to 2 MB.' },
      { id: 'chunksize', front: 'How to aggregate a CSV larger than memory with pandas?', back: 'read_csv(chunksize=...) and combine partial sums/counts across chunks (means need sum and count).' },
      { id: 'polars-duckdb', front: 'Polars vs DuckDB in one line each?', back: 'Polars: fast Rust DataFrame library with a lazy optimizer. DuckDB: in-process analytical SQL over files and DataFrames.' },
      { id: 'broadcast', front: 'Broadcasting rule?', back: 'Compare shapes from the right; dimensions must match or one must be 1.' },
      { id: 'view-copy', front: 'NumPy slice: view or copy?', back: 'Basic slices are views (writes change the original); boolean or list indexing returns a copy.' },
      { id: 'generator', front: 'Why use generators for big files?', back: 'They yield one record at a time, so memory stays constant. They are single-use.' },
      { id: 'csv-split', front: 'Why not line.split(",") for CSV?', back: 'Quoted fields can contain commas, quotes and newlines; the csv module parses them correctly.' },
      { id: 'backoff', front: 'Exponential backoff with jitter?', back: 'Wait base * 2^attempt (capped), randomized, between retries of transient errors; honour Retry-After.' },
      { id: 'timeout', front: 'Default timeout in requests?', back: 'None: a hung server hangs the job. Always pass timeout=(connect, read).' },
      { id: 'bulk-load', front: 'Fastest way to load many rows into PostgreSQL?', back: 'COPY; then batched executemany; row-by-row inserts with per-row commits are slowest.' },
      { id: 'upsert', front: 'How to make a load rerunnable?', back: 'Upsert on the primary key (INSERT ... ON CONFLICT DO UPDATE / MERGE) or replace a partition in one transaction.' },
      { id: 'uv-ruff', front: 'What are uv and ruff?', back: 'uv: fast package and project manager with lockfiles (replaces pip/venv workflows). ruff: fast linter and formatter.' }
    ],
    related: { label: 'Data science essentials', href: '#/cs/data-science', note: 'Statistics, experiments and machine learning built on the pandas and NumPy skills in this track.' }
  });
})();
