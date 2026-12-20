/* Code Ready: SQL from zero. A beginner track that assumes nothing; every idea ends with something to try in the SQL lab (#/cs/sql-lab). */
OR.cs = OR.cs || [];
OR.cs.push({
  id: "sql-basics",
  order: 3.5,
  title: "SQL from zero",
  blurb: "Never written SQL? Start here: what a database and a table are, reading data, filtering, sorting, grouping, joining, and creating, changing and deleting data, with examples you can run in the SQL lab.",
  minutes: 90,
  sections: [
    { id: "what-is-a-database", title: "What a database is, and why SQL", body: `
A **database** is an organized collection of data that programs can store, search and change safely. A spreadsheet is a good first picture: it has named columns, and each row is one record. A **relational database** stores data in many such tables and links them to each other. Examples are SQLite, MySQL, PostgreSQL, SQL Server and Oracle. They are programs called **database management systems** (DBMS).

**SQL** (Structured Query Language, often said "sequel") is the language you use to talk to them. You describe *what* you want, such as "the names of customers in Austin", and the database works out *how* to get it. That is called a **declarative** language. Almost every job that touches data uses SQL: web apps, analytics, data engineering and data science.

The vocabulary you need first:

- **Table**: one kind of thing, for example \`students\`.
- **Row** (record): one item in the table, for example one student.
- **Column** (field): one property, such as \`name\` or \`year\`.
- **Primary key**: a column whose value is unique for every row (usually \`id\`), so each row can be pointed at.
- **Query**: a request that reads data. **Statement**: any SQL command, including ones that change data.
- **Schema**: the design of the tables: their names, columns, types and rules.

SQL keywords are not case sensitive (\`select\` equals \`SELECT\`); by habit they are written in capitals. A statement ends with a semicolon. Text values use **single quotes** like \`'Maya'\`. Comments start with \`--\`.

**Try it:** open the [SQL lab](#/cs/sql-lab), look at the table list on the left, and run \`SELECT * FROM students;\`. You just read your first table.` },
    { id: "reading-data", title: "Reading data with SELECT", body: `
\`SELECT\` is the command you will write most. Its simplest shape is: **SELECT** the columns you want **FROM** a table.

\`\`\`sql
SELECT * FROM products;              -- every column, every row
SELECT name, price FROM products;    -- only two columns
SELECT name, price * 1.1 AS price_with_tax FROM products;
SELECT DISTINCT category FROM products;
\`\`\`

\`*\` means "all columns". It is handy for exploring but in real programs list the columns you need, because tables change. \`AS\` gives a result column a new name (an **alias**). You can calculate in the SELECT list using \`+ - * /\`, and functions such as \`UPPER(name)\`, \`LENGTH(name)\` and \`ROUND(price, 1)\`. \`DISTINCT\` removes duplicate rows from the result.

Two things to remember. First, \`SELECT\` never changes the table; it only reads. Second, the order of the rows in a result is **not guaranteed** unless you ask for one (next lessons).

**Common mistakes:** forgetting a comma between columns, using double quotes for text (use single quotes), and misspelling a column name. Error messages such as "no such column" tell you exactly what is wrong, so read them.

**Practice:** the lab's *SELECT basics* group has six short questions on exactly this.` },
    { id: "filtering-sorting", title: "Filtering, sorting and limiting", body: `
A table can hold millions of rows, so you narrow it down.

**WHERE** keeps only the rows where a condition is true:

\`\`\`sql
SELECT name FROM products WHERE price < 10;
SELECT name FROM products WHERE category = 'Stationery' AND stock > 0;
SELECT name FROM products WHERE category IN ('Bags', 'Kitchen') OR name LIKE 'S%';
SELECT name FROM products WHERE price BETWEEN 10 AND 30;
\`\`\`

Comparison operators are \`=\` (one equals sign, not two), \`<>\` or \`!=\` (not equal), \`<\`, \`<=\`, \`>\`, \`>=\`. Combine conditions with \`AND\`, \`OR\` and \`NOT\`; use parentheses when mixing AND with OR because AND is evaluated first. \`LIKE\` matches patterns: \`%\` is any run of characters and \`_\` is exactly one.

**NULL** means "no value / unknown". It is not zero and not an empty string. Any comparison with NULL is neither true nor false, so \`email = NULL\` never matches. Write \`email IS NULL\` or \`email IS NOT NULL\`.

**ORDER BY** sorts: \`ORDER BY price DESC\` (high to low) or \`ASC\` (the default). Sort by several columns with commas. **LIMIT n** keeps the first n rows, commonly used with ORDER BY for "top 3" questions. (SQL Server writes \`SELECT TOP 3\`, Oracle writes \`FETCH FIRST 3 ROWS ONLY\`.)

The clauses must be written in this order: SELECT, FROM, WHERE, ORDER BY, LIMIT. The database *reads* them in a different order (FROM, WHERE, SELECT, ORDER BY, LIMIT), which explains why you cannot use a SELECT alias inside WHERE in most databases.` },
    { id: "aggregates-grouping", title: "Counting, summing and grouping", body: `
An **aggregate function** turns many rows into one value: \`COUNT\`, \`SUM\`, \`AVG\`, \`MIN\`, \`MAX\`.

\`\`\`sql
SELECT COUNT(*) FROM products;                 -- how many rows
SELECT MIN(price), MAX(price), AVG(price) FROM products;
SELECT category, COUNT(*) FROM products GROUP BY category;
SELECT category, COUNT(*) FROM products GROUP BY category HAVING COUNT(*) > 1;
\`\`\`

\`COUNT(*)\` counts rows; \`COUNT(column)\` counts rows where that column is not NULL. \`SUM\` and \`AVG\` skip NULLs.

**GROUP BY** splits the rows into groups that share a value, then computes the aggregate once per group. The rule beginners trip over: every column in the SELECT list must either be in the GROUP BY or be inside an aggregate function.

**WHERE vs HAVING:** WHERE filters individual rows *before* grouping; HAVING filters whole groups *after* aggregating. So "categories with more than one product" needs HAVING, while "only products under 10 euros, counted by category" needs WHERE.

A useful mental model: first rows are picked (FROM, WHERE), then grouped (GROUP BY), then group results are filtered (HAVING), then shown and sorted (SELECT, ORDER BY).

**Practice:** lab group *Aggregates and GROUP BY*.` },
    { id: "keys-relationships", title: "Several tables: keys and relationships", body: `
Real data is split over several tables to avoid repeating itself. A shop does not write the customer's address on every order; it stores the customer once and each order points to the customer's \`id\`.

- A **primary key** (PK) uniquely identifies a row in its own table.
- A **foreign key** (FK) is a column holding another table's primary key, such as \`orders.customer_id\`. It creates a **relationship** and the database can refuse values that point nowhere.

Relationship shapes:

- **One-to-many**: one customer has many orders (the FK lives on the "many" side).
- **Many-to-many**: students take many courses and courses have many students. Use a **junction table** (here \`enrollments\` with \`student_id\` and \`course_id\`).
- **One-to-one**: rare; one row relates to exactly one row elsewhere.

Splitting data this way is called **normalization**. The rules of thumb: one fact in one place; every row describes one thing; columns depend on the key. It prevents the classic mistakes of data that disagrees with itself (changing a customer's name in one place but not another).

**Try it:** in the lab, open \`students\`, \`courses\` and \`enrollments\` in the table list and find how a student is linked to their courses.` },
    { id: "joins", title: "Joining tables", body: `
A **join** combines rows from two tables where a condition matches, usually primary key to foreign key.

\`\`\`sql
SELECT s.name, c.title
FROM enrollments e
JOIN students s ON s.id = e.student_id
JOIN courses  c ON c.id = e.course_id;
\`\`\`

\`s\`, \`e\`, \`c\` are table aliases; they shorten the query and let you say which table a column comes from (\`s.name\`). The \`ON\` clause says how rows match.

The join types:

- **INNER JOIN** (plain \`JOIN\`): only rows with a match on both sides.
- **LEFT JOIN**: every row from the left table, with NULLs where the right side has no match. Great for "show everything, even without related rows" and for finding gaps: add \`WHERE right.id IS NULL\` to list left rows with no match (students with no enrollments).
- **RIGHT JOIN**: the mirror image of LEFT (you can always swap table order instead).
- **FULL OUTER JOIN**: all rows from both sides (not available in every database, for example older SQLite and MySQL).
- **CROSS JOIN**: every combination; rarely wanted, easy to do by accident.
- **Self join**: a table joined to itself with two aliases, e.g. employee to manager.

Most "wrong number of rows" bugs come from joining on the wrong column or from a one-to-many join repeating rows you then add up twice. When a result looks too big, run the join with \`SELECT *\` and look at it.

**Practice:** lab group *Joins* covers inner, left and self joins.` },
    { id: "insert-update-delete", title: "Changing data: INSERT, UPDATE, DELETE", body: `
Reading is \`SELECT\`. The three commands that change rows are **INSERT**, **UPDATE** and **DELETE**. Together with SELECT they are called **CRUD**: Create, Read, Update, Delete.

\`\`\`sql
INSERT INTO products (id, name, category, price, stock)
VALUES (9, 'Calculator', 'Electronics', 15.5, 10);

UPDATE products SET price = price * 1.1 WHERE category = 'Electronics';

DELETE FROM products WHERE stock = 0;
\`\`\`

**The most important safety rule: UPDATE and DELETE without a WHERE affect every row.** Before running either, write the same WHERE in a SELECT and check which rows come back. In real systems wrap changes in a transaction (see below) so you can undo a slip.

Details: always list the column names in INSERT so a later schema change cannot shift your values into the wrong columns. You can insert many rows with \`VALUES (...), (...)\`, or copy rows with \`INSERT INTO t SELECT ...\`. Columns you leave out get their \`DEFAULT\` or NULL. An **upsert** ("insert, or update if it already exists") is \`ON CONFLICT ... DO UPDATE\` in SQLite and PostgreSQL, \`ON DUPLICATE KEY UPDATE\` in MySQL, and \`MERGE\` in SQL Server and Oracle.

If a row is referenced by a foreign key, the database may refuse to delete it. Delete the child rows first, or define the key with \`ON DELETE CASCADE\`.

**Practice:** the lab group *Create and change data (CRUD)* checks the table afterwards to see your change worked. Use *Reset all tables* in free play to start over.` },
    { id: "creating-tables", title: "Creating and changing tables (DDL)", body: `
Statements that define structure, not data, are **DDL** (data definition language): \`CREATE\`, \`ALTER\`, \`DROP\`.

\`\`\`sql
CREATE TABLE books (
  id     INTEGER PRIMARY KEY,
  title  TEXT NOT NULL,
  author TEXT,
  year   INTEGER CHECK (year > 0),
  isbn   TEXT UNIQUE
);
ALTER TABLE books ADD COLUMN rating REAL;
DROP TABLE IF EXISTS books;
\`\`\`

**Data types** vary by database but the families are the same: whole numbers (\`INTEGER\`), decimals (\`REAL\`, \`DECIMAL(10,2)\` for money), text (\`TEXT\`, \`VARCHAR(n)\`), true/false (\`BOOLEAN\`), dates and times (\`DATE\`, \`TIMESTAMP\`). SQLite is relaxed about types; PostgreSQL and MySQL are strict.

**Constraints** are rules the database enforces so bad data cannot get in:

- \`PRIMARY KEY\`: unique and not null, identifies the row.
- \`NOT NULL\`: a value is required.
- \`UNIQUE\`: no two rows may repeat it (an email).
- \`DEFAULT\`: the value used when none is given.
- \`CHECK\`: any condition, such as \`balance >= 0\`.
- \`FOREIGN KEY ... REFERENCES\`: must match a row in another table.

\`DROP TABLE\` deletes the table and all its data permanently. \`ALTER TABLE\` adds, renames or removes columns. Changing structure of a big live table is a careful operation in real systems (it is called a **migration**).

**Practice:** lab group *Tables, constraints and transactions*.` },
    { id: "subqueries-cte-case", title: "Subqueries, CTEs, CASE and set operations", body: `
Once the basics feel natural, these tools make harder questions manageable.

A **subquery** is a query in parentheses inside another:

\`\`\`sql
SELECT name FROM products WHERE price > (SELECT AVG(price) FROM products);
\`\`\`

A **CTE** (common table expression, \`WITH\`) names a subquery so the whole thing reads top to bottom:

\`\`\`sql
WITH avg_g AS (SELECT student_id, AVG(grade) AS a FROM enrollments GROUP BY student_id)
SELECT s.name FROM avg_g JOIN students s ON s.id = avg_g.student_id WHERE a >= 85;
\`\`\`

**CASE** is if/else inside a query: \`CASE WHEN price < 10 THEN 'cheap' ELSE 'other' END\`.

**Set operations** stack results with matching columns: \`UNION\` (combine, remove duplicates), \`UNION ALL\` (combine, keep duplicates, faster), \`INTERSECT\` (rows in both), \`EXCEPT\` (rows only in the first).

**Useful functions:** \`COALESCE(x, 0)\` replaces NULL with a fallback; \`ROUND\`, \`ABS\`; text functions \`LOWER\`, \`SUBSTR\`, \`REPLACE\`, \`||\` (join text); date functions differ by database (\`DATE('now')\` in SQLite, \`CURRENT_DATE\` in PostgreSQL, \`CURDATE()\` in MySQL).

A **view** (\`CREATE VIEW v AS SELECT ...\`) saves a query under a name so you can query it like a table.` },
    { id: "window-functions", title: "Window functions", body: `
A **window function** calculates over a set of related rows **without collapsing them** the way GROUP BY does. You keep every row and add a calculated column.

\`\`\`sql
SELECT name, category, price,
       RANK()        OVER (PARTITION BY category ORDER BY price DESC) AS rnk,
       SUM(price)    OVER (PARTITION BY category)                     AS category_total,
       price - AVG(price) OVER ()                                     AS vs_average
FROM products;
\`\`\`

The pieces: the function (\`RANK\`, \`ROW_NUMBER\`, \`DENSE_RANK\`, \`LAG\`, \`LEAD\`, or an aggregate like \`SUM\`), then \`OVER (...)\`. Inside, \`PARTITION BY\` restarts the calculation for each group (like GROUP BY without collapsing), and \`ORDER BY\` sets the order within it. An empty \`OVER ()\` means "all rows".

Typical uses: **top N per group** (rank then filter in an outer query or CTE), **running totals** (\`SUM(x) OVER (ORDER BY date)\`), **change from the previous row** (\`x - LAG(x) OVER (ORDER BY date)\`) and **percent of total**.

Window functions need SQLite 3.25+, PostgreSQL, MySQL 8+, SQL Server or Oracle. You cannot filter on a window result in the same WHERE; wrap the query in a CTE and filter outside.` },
    { id: "transactions-indexes", title: "Transactions, indexes and performance", body: `
A **transaction** groups statements so they succeed or fail together:

\`\`\`sql
BEGIN;
UPDATE accounts SET balance = balance - 30 WHERE id = 1;
UPDATE accounts SET balance = balance + 30 WHERE id = 2;
COMMIT;      -- or ROLLBACK; to undo everything since BEGIN
\`\`\`

Databases promise **ACID**: *Atomicity* (all or nothing), *Consistency* (constraints always hold), *Isolation* (concurrent transactions do not see each other's half-done work), *Durability* (committed data survives a crash). Money transfers, orders and bookings all rely on this.

An **index** is a separate, sorted structure (usually a B-tree) that lets the database find rows by a column without reading the whole table, like a book's index. \`CREATE INDEX idx_products_category ON products(category);\` Indexes make reads faster and writes slower and take space, so add them for columns you filter, join and sort on. Primary keys and UNIQUE columns are indexed automatically.

To see how a query runs, use \`EXPLAIN\` (\`EXPLAIN QUERY PLAN\` in SQLite). If you see a full table **scan** on a big table in a hot query, an index may help.

Other habits that matter: select only the columns you need, filter early, avoid functions on indexed columns inside WHERE, and **never build SQL by gluing user input into strings**. Use **parameterized queries** in application code to prevent **SQL injection**.` },
    { id: "dialects-next", title: "Dialects, tools and where to go next", body: `
SQL is a standard, but every database adds its own flavor (a **dialect**). The core in this track is the same everywhere. Differences you will notice:

- **Row limits:** \`LIMIT\` (SQLite, PostgreSQL, MySQL), \`TOP\` (SQL Server), \`FETCH FIRST\` (Oracle, standard).
- **Auto-numbering keys:** \`AUTOINCREMENT\` (SQLite), \`SERIAL\` / \`GENERATED ... AS IDENTITY\` (PostgreSQL), \`AUTO_INCREMENT\` (MySQL), \`IDENTITY\` (SQL Server).
- **Dates and strings:** function names differ; check the manual.
- **Quoting names:** double quotes in standard SQL and PostgreSQL, backticks in MySQL, brackets in SQL Server.

**Tools:** \`sqlite3\` on the command line, DB Browser for SQLite, DBeaver, pgAdmin / \`psql\` for PostgreSQL, MySQL Workbench, and the SQL lab on this site. From code you use a driver or library: Python \`sqlite3\` / \`psycopg\`, JavaScript \`pg\` / \`mysql2\`, Java JDBC, or an ORM such as SQLAlchemy, Prisma or Hibernate.

**A study path:** (1) this track and the lab questions; (2) the *Databases* and *Data modeling* tracks for design; (3) the older *SQL practice* page for harder interview queries (windows, self joins, NULL traps); (4) build a small project with a real database. The lab page lists free interactive courses (SQLBolt, Mode, SQLZoo, SQLite Tutorial, PostgreSQL Tutorial) and practice sites.

**Habit that makes you fast:** write queries in small steps. Start with \`SELECT * FROM t LIMIT 10\`, add the WHERE, check, add the JOIN, check, then group. Never write the whole query at once.` }
  ],
  quiz: [
    { kind: "concept", q: "Which statement reads data without changing it?", choices: ["INSERT", "SELECT", "UPDATE", "DROP"], answer: 1, explain: "SELECT only reads. INSERT, UPDATE and DELETE change rows; DROP removes a table." },
    { kind: "concept", q: "How do you correctly find rows where `email` is missing?", choices: ["WHERE email = NULL", "WHERE email = ''", "WHERE email IS NULL", "WHERE NOT email"], answer: 2, explain: "NULL is unknown, so equality with it is never true. Use IS NULL." },
    { kind: "concept", q: "You run `DELETE FROM products;` with no WHERE. What happens?", choices: ["Nothing; it needs a WHERE", "Only the first row is deleted", "Every row is deleted", "The table is dropped"], answer: 2, explain: "Without a WHERE, DELETE removes all rows (the empty table still exists)." },
    { kind: "concept", q: "Which clause filters groups after aggregation?", choices: ["WHERE", "HAVING", "ORDER BY", "LIMIT"], answer: 1, explain: "WHERE filters rows before grouping; HAVING filters the groups." },
    { kind: "concept", q: "What does a LEFT JOIN return?", choices: ["Only rows with a match on both sides", "All rows from the left table, with NULLs where the right has no match", "All rows from both tables", "Only rows with no match"], answer: 1, explain: "LEFT JOIN keeps every left row. Unmatched right columns are NULL." },
    { kind: "concept", q: "What is a foreign key?", choices: ["A column that is unique in its table", "A column holding another table's primary key", "A key used to encrypt data", "The first column of a table"], answer: 1, explain: "A foreign key points to a row in another table and the database can enforce that it exists." },
    { kind: "concept", q: "Why use a junction table such as `enrollments`?", choices: ["To make queries slower", "To model a many-to-many relationship", "To store passwords", "To avoid primary keys"], answer: 1, explain: "Students take many courses and courses have many students, so a table of pairs links them." },
    { kind: "concept", q: "In `SELECT category, COUNT(*) FROM products GROUP BY category`, what does the query return?", choices: ["One row per product", "One row per distinct category with its row count", "Only the first category", "An error"], answer: 1, explain: "GROUP BY collapses rows into one per category and COUNT is computed per group." },
    { kind: "concept", q: "What does a transaction guarantee for two UPDATEs inside BEGIN ... COMMIT?", choices: ["They run faster", "Both succeed or neither does", "They run on different servers", "The tables are locked forever"], answer: 1, explain: "Atomicity: all or nothing. ROLLBACK undoes the whole group." },
    { kind: "concept", q: "What is the main cost of adding an index?", choices: ["Reads become slower", "Writes are slower and it uses space", "It deletes duplicates", "It changes column types"], answer: 1, explain: "Indexes speed up lookups but each insert, update or delete must also maintain them." },
    { kind: "concept", q: "How should an application put a user's typed value into a query?", choices: ["Concatenate it into the SQL string", "Use a parameterized query", "Wrap it in double quotes", "Convert it to uppercase"], answer: 1, explain: "Parameters keep data separate from SQL, preventing SQL injection." },
    { kind: "concept", q: "What does a window function do that GROUP BY does not?", choices: ["Sorts the table on disk", "Calculates over related rows while keeping every row", "Deletes duplicates", "Creates indexes"], answer: 1, explain: "Window functions add a calculated column per row instead of collapsing rows into groups." }
  ],
  cards: [
    { id: "sql-def", front: "What is SQL?", back: "A declarative language for defining, querying and changing data in relational databases. You say what you want; the database decides how." },
    { id: "table-row-col", front: "Table, row, column?", back: "A table holds one kind of thing; a row is one record; a column is one property of every record." },
    { id: "pk", front: "Primary key?", back: "A column (or set) that uniquely identifies each row in a table, never NULL." },
    { id: "fk", front: "Foreign key?", back: "A column that references another table's primary key, linking rows and letting the database enforce that the target exists." },
    { id: "select-order", front: "Order to write the clauses?", back: "SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT." },
    { id: "null", front: "How do you test for NULL?", back: "IS NULL / IS NOT NULL. `= NULL` is never true because NULL means unknown." },
    { id: "where-having", front: "WHERE vs HAVING?", back: "WHERE filters rows before grouping; HAVING filters groups after aggregation." },
    { id: "joins", front: "INNER vs LEFT JOIN?", back: "INNER keeps only matching rows from both sides. LEFT keeps all left rows and fills NULLs when the right has no match." },
    { id: "crud", front: "CRUD in SQL?", back: "Create = INSERT, Read = SELECT, Update = UPDATE, Delete = DELETE." },
    { id: "where-safety", front: "Safety rule for UPDATE and DELETE?", back: "Always include a WHERE and preview it with a SELECT first; without WHERE every row changes." },
    { id: "ddl", front: "DDL commands?", back: "CREATE, ALTER and DROP define or change structure (tables, indexes, views), not rows." },
    { id: "constraints", front: "Name six constraints.", back: "PRIMARY KEY, NOT NULL, UNIQUE, DEFAULT, CHECK, FOREIGN KEY." },
    { id: "acid", front: "ACID?", back: "Atomicity (all or nothing), Consistency (rules hold), Isolation (no peeking at partial work), Durability (committed data survives crashes)." },
    { id: "index", front: "What is an index?", back: "A sorted structure that lets the database find rows by a column without scanning the table. Faster reads, slower writes, more storage." },
    { id: "injection", front: "How do you prevent SQL injection?", back: "Use parameterized queries (placeholders) so user input is never parsed as SQL." },
    { id: "window", front: "Window function shape?", back: "FUNCTION() OVER (PARTITION BY group ORDER BY order). Adds a value per row without collapsing rows." },
    { id: "union", front: "UNION vs UNION ALL?", back: "UNION removes duplicate rows; UNION ALL keeps them and is faster." }
  ],
  related: [
    { label: "SQL lab (run real SQL)", href: "#/cs/sql-lab", note: "Example tables, free play and graded questions." },
    { label: "SQL practice set", href: "#/cs/sql", note: "Harder interview queries with hidden solutions." },
    { label: "Databases", href: "#/cs/databases", note: "Indexes, transactions and how databases work inside." }
  ]
});
