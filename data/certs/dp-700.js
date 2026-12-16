/* Offer Ready: certification guide for Microsoft DP-700 (Fabric Data Engineer Associate).
   Facts checked against the official exam page and study guide on 2026-12-15. Product specifics are labelled. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.certs = OR.certs || [];
  OR.certs.push({
    id: 'dp-700', order: 3,
    title: 'DP-700: Fabric Data Engineer Associate',
    blurb: 'Microsoft Fabric for data engineers, following the official skills outline (as of October 19, 2026): OneLake, Delta, capacities, lakehouse vs warehouse vs eventhouse, workspace settings, Git and deployment pipelines, security and governance, orchestration, full and incremental loads, dimensional loading, PySpark, T-SQL and KQL transforms, shortcuts and mirroring, eventstreams and windowing, monitoring, error resolution and performance tuning. Includes a 53-question practice exam.',
    minutes: 300, tag: 'Data engineering',
    sections: [
      {
        id: 'exam-overview', title: 'The DP-700 exam and how Fabric is organized',
        body: `
**DP-700: Implementing Data Engineering Solutions Using Microsoft Fabric** is the exam behind the **Microsoft Certified: Fabric Data Engineer Associate** credential. It tests whether you can build, secure, run and tune data engineering work in [Microsoft Fabric](https://learn.microsoft.com/en-us/fabric/fundamentals/microsoft-fabric-overview). Fabric is Microsoft's *software-as-a-service* (SaaS) analytics platform: Microsoft runs the servers, and you configure and use the services. As of 2026-12-15 the official page shows no retirement or replacement notice.

**Facts from the official pages (as of late 2026):**

- The skills outline is dated **October 19, 2026**. The change log calls the changes "minor" (workspace settings and performance optimization).
- There are three domains, each weighted **30-35%**: implement and manage an analytics solution; ingest and transform data; monitor and optimize an analytics solution.
- You get **100 minutes**. The exam is proctored and may include interactive components. Microsoft doesn't publish the number of questions.
- You need a score of **700 or greater** to pass.
- Price depends on the country where you take it; check the official page.
- Languages: English, Japanese, Chinese (Simplified), Chinese (Traditional), German, French, Italian, Korean, Spanish, Portuguese (Brazil).
- Associate certifications expire every year. You renew **for free** by passing an online assessment on Microsoft Learn.
- Most questions cover generally available (GA) features. Preview features can appear if they are commonly used.
- If you fail, you can retake after 24 hours. Later retakes have longer waits.

The audience profile says you should be able to transform data with **SQL, PySpark and KQL**. Expect to read all three languages.

**How Fabric is organized.** Every question uses this vocabulary:

- A **tenant** is your organization's Microsoft Entra ID directory. Each tenant has exactly one **OneLake**.
- A **capacity** is a pool of compute. You buy it as an F SKU or get it as a trial.
- A **workspace** is a container of items, assigned to one capacity. Roles, Git connections and many settings are set per workspace.
- An **item** is one thing you build: a lakehouse, warehouse, eventhouse, notebook, pipeline, Dataflow Gen2, eventstream, semantic model or report.
- Items are grouped into *workloads*: Data Factory, Data Engineering, Data Warehouse, Real-Time Intelligence, Data Science, Databases and Power BI.

**Renamed products you'll meet in older material:**

- *Data pipeline* is now **pipeline**.
- *Data Activator* is now **Activator**. Its items used to be called *Reflex*.
- *MSSparkUtils* is now **NotebookUtils**.
- *Real-Time Analytics* is now **Real-Time Intelligence**.
- *License mode* is now **workspace type**.

**Exam trap:** many answers would work, and the question asks for the *best* one under a stated constraint, such as "least development effort", "lowest latency", "without copying data" or "least privilege". Find the constraint before you read the choices.

**Learn more:** [DP-700 study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-700) · [Certification page](https://learn.microsoft.com/en-us/credentials/certifications/fabric-data-engineer-associate/) · [What is Fabric?](https://learn.microsoft.com/en-us/fabric/fundamentals/microsoft-fabric-overview)
`
      },
      {
        id: 'fabric-foundations', title: 'OneLake, Delta tables, capacities, and lakehouse vs warehouse vs eventhouse',
        caption: 'A simplified Fabric map: workspaces organize items, OneLake provides a shared data foundation, and each item type has suitable query tools.',
        diagram: {
          title: 'Fabric tenant, workspace, items, and data',
          nodes: [
            { id: 'tenant', label: 'Tenant', kind: 'external', detail: { why: 'An organization’s Fabric boundary; OneLake is tenant-wide.' } },
            { id: 'workspace', label: 'Workspace', kind: 'service', detail: { why: 'A collaborative container for Fabric items, assigned to a capacity and configured with roles and settings.' } },
            { id: 'item', label: 'Fabric item', kind: 'service', detail: { why: 'Items include lakehouses, warehouses, eventhouses, pipelines, notebooks, and other workload objects.' } },
            { id: 'onelake', label: 'OneLake data', kind: 'storage', detail: { why: 'OneLake is the unified logical data lake; item types still expose different storage and query behavior.' } },
            { id: 'tools', label: 'Spark · T-SQL · KQL', kind: 'client', detail: { why: 'Choose tools according to the item and task: Spark for lakehouse engineering, T-SQL for relational analytics, and KQL for event-focused analysis.' } }
          ],
          edges: [
            { from: 'tenant', to: 'workspace', label: 'contains' },
            { from: 'workspace', to: 'item', label: 'organizes' },
            { from: 'item', to: 'onelake', label: 'stores / references data' },
            { from: 'onelake', to: 'tools', label: 'access depends on item' }
          ]
        },
        body: `
[OneLake](https://learn.microsoft.com/en-us/fabric/onelake/onelake-overview) is the single, tenant-wide data lake under every Fabric item. It's built on Azure Data Lake Storage (ADLS) Gen2, so tools that speak the ADLS API can read it. The path runs tenant, then workspace, then item, then folders. A lakehouse has two top folders:

- **Tables** holds managed Delta tables.
- **Files** holds any other files: CSV, JSON, images and so on.

\`\`\`sh
# OneLake path of a lakehouse table (ABFS URI)
abfss://SalesWS@onelake.dfs.fabric.microsoft.com/Bronze.Lakehouse/Tables/orders
\`\`\`

**Delta tables.** [Delta Lake](https://docs.delta.io/latest/index.html) is an open table format. A table is a folder of Parquet files (a columnar, compressed file format) plus a \`_delta_log\` folder of JSON commit files. The log gives you:

- *ACID* writes: a write fully succeeds or leaves no trace, and readers never see half of it.
- \`MERGE\` (upsert: update rows that match, insert the rest).
- Schema enforcement.
- *Time travel*: you can query an older version of the table.

Every Fabric engine reads and writes Delta, and warehouse tables are Delta too. That's why one copy of the data can serve Spark, T-SQL and Power BI.

**Capacities and F SKUs.** A [capacity](https://learn.microsoft.com/en-us/fabric/enterprise/licenses) is a compute budget measured in *capacity units* (CUs).

- **F SKUs** are bought through Azure, billed per second, and can be paused. Sizes double from F2 (2 CUs) upward; the licensing table lists sizes up to F8192 as of late 2026.
- Every workload in every workspace on a capacity draws from the same CUs.
- From **F64** up, people with only a free Fabric license and a Viewer role can view Power BI content. Below F64, viewers need a Pro or PPU license.
- A **trial capacity** lasts 60 days and is F4 or F64 sized.
- If a capacity stays overloaded, Fabric *throttles* it: it first delays new work, then rejects it. The [Capacity Metrics app](https://learn.microsoft.com/en-us/fabric/enterprise/metrics-app) shows which items used the CUs.

**The three main analytical stores:**

| | Lakehouse | Warehouse | Eventhouse |
|---|---|---|---|
| Written by | Spark (PySpark, Spark SQL), Dataflows, pipelines | T-SQL (full DDL and DML), pipelines, Dataflows | Streaming or batch ingestion, KQL commands |
| Read by | Spark, plus a **read-only** SQL analytics endpoint | T-SQL | KQL (and a subset of SQL) |
| Data | Tables plus semi-structured and unstructured files | Relational tables | Events, logs, telemetry, time series |
| Sweet spot | Data engineering, medallion layers, data science | SQL-first teams, multi-table transactions | Analytics within seconds over huge event volumes |

Each lakehouse automatically gets a **SQL analytics endpoint**. You can use it for T-SQL reads, views, functions and security, but you can't \`INSERT\` or \`UPDATE\` through it.

An **eventhouse** holds one or more *KQL databases*. They store data in an indexed, compressed form that is fast for time-based queries.

A **SQL database in Fabric** also exists. It's an operational (OLTP) database that is mirrored to OneLake automatically, but DP-700 focuses on the three stores above.

**Exam trap:** match the store to the scenario, not to the format.

- "The team only knows T-SQL and needs multi-table transactions" means a warehouse.
- "Unstructured files and PySpark" means a lakehouse.
- "Telemetry queried within seconds by time window" means an eventhouse.

Don't pick a lakehouse just because "everything is Delta anyway".

**Learn more:** [OneLake overview](https://learn.microsoft.com/en-us/fabric/onelake/onelake-overview) · [Choose a data store](https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-data-store) · [Licenses and capacities](https://learn.microsoft.com/en-us/fabric/enterprise/licenses)
`
      },
      {
        id: 'workspace-settings', title: 'Configure workspace settings: Spark, domains, OneLake and Apache Airflow',
        body: `
The outline names four areas of workspace settings. To change them you need the workspace **Admin** role.

**Spark settings** (Workspace settings > Data Engineering/Science > Spark settings):

- **Pool.** Every workspace gets a *starter pool*: pre-warmed Spark clusters with medium nodes that start a session in seconds. A *custom pool* lets you choose the node size, autoscale and dynamic executor allocation. The cost is a slower session start, a few minutes instead of seconds. A capacity admin must allow custom workspace pools. Another toggle lets users customize compute per item through an environment.
- **Environment.** An [environment](https://learn.microsoft.com/en-us/fabric/data-engineering/create-and-use-environment) bundles a Spark runtime version, libraries and Spark properties. You can set one environment as the workspace default, or just choose the runtime version.
- **Jobs.** *Optimistic job admission* is on by default. Turning on "Reserve maximum cores for active Spark jobs" switches it off. You can also set the Spark session timeout (default 20 minutes for interactive sessions) and a *maximum job lifetime*, which stops runaway user jobs but not system maintenance jobs.
- **High concurrency.** Several notebooks, or several notebook runs inside pipelines, share one Spark session. That saves start-up time and CUs.

**Domain settings.** A [domain](https://learn.microsoft.com/en-us/fabric/governance/domains) groups workspaces by business area, such as Finance or Sales. It's Fabric's support for *data mesh*, the idea that each business area owns its own data.

- Fabric admins create domains and name domain admins.
- A **domain contributor** who is also the **workspace Admin** can assign that workspace to the domain from the workspace settings.
- Domains help people find data: the OneLake catalog can filter by domain.
- Some tenant settings can be delegated to a domain, such as the default sensitivity label and certification settings.

Assigning a domain doesn't grant or remove anyone's access to items.

**OneLake settings.** The workspace **OneLake** tab controls the **shortcut cache**. Files read through external shortcuts (Amazon S3, Google Cloud Storage and others) are cached in the workspace, so repeated reads avoid cross-cloud egress fees. You choose a retention period and can reset the cache. [OneLake diagnostics](https://learn.microsoft.com/en-us/fabric/onelake/onelake-diagnostics-overview) is also turned on per workspace; it logs data-access events to a lakehouse you choose. A separate *tenant* setting decides whether apps outside Fabric may use the OneLake APIs at all.

**Apache Airflow settings.** An [Apache Airflow job](https://learn.microsoft.com/en-us/fabric/data-factory/apache-airflow-jobs-concepts) runs Python DAGs on managed Apache Airflow. A *DAG* (directed acyclic graph) is a set of tasks plus the order they run in. Under Workspace settings > Data Factory > Apache Airflow runtime settings, you choose the default pool:

- **Starter pool.** Small nodes that shut down after about 20 minutes of inactivity, so idle time costs nothing. Expect a cold start of a few minutes. Best for development, testing and occasional jobs.
- **Custom pool.** Always on until you pause it, so jobs start right away. You choose small or large nodes and can add worker nodes or turn on autoscale; each extra node adds about three Airflow workers. Best for production schedules. You pay the base cost even while it's idle.

**Exam traps:**

- "A production DAG must start on time at 02:00 every night" points to a custom Airflow pool, because a starter pool may be cold.
- "Notebook sessions suddenly take minutes to start" usually means the default pool was switched from the starter pool to a custom pool.

**Learn more:** [Workspace Spark settings](https://learn.microsoft.com/en-us/fabric/data-engineering/workspace-admin-settings) · [Domains](https://learn.microsoft.com/en-us/fabric/governance/domains) · [Apache Airflow compute](https://learn.microsoft.com/en-us/fabric/data-factory/apache-airflow-compute)
`
      },
      {
        id: 'lifecycle', title: 'Lifecycle management: Git integration, database projects and deployment pipelines',
        body: `
*Application lifecycle management* (ALM) means moving changes from development to production in a controlled, repeatable and reversible way. Fabric gives you two tools that work together, plus database projects for SQL schemas.

**1. Version control with [Git integration](https://learn.microsoft.com/en-us/fabric/cicd/git-integration/intro-to-git-integration).** You connect a **workspace** to one branch (and optionally one folder) of a repository in **Azure DevOps**, **GitHub** or **GitHub Enterprise**, cloud versions only. Fabric saves each supported item's *definition* as files: notebook code, pipeline JSON, warehouse schema, semantic model metadata.

- **Commit** sends workspace changes to the branch.
- **Update** pulls branch changes into the workspace.
- **Branch out** creates a feature branch plus a new workspace for isolated work. You merge back with a pull request in Git.
- Git stores definitions, **not data**. Committing a lakehouse saves its metadata, not the rows in its tables.
- Unsupported items are ignored, not deleted.

**2. Database projects.** In Git, a warehouse (or a SQL database) appears as an SDK-style **SQL database project**, with one \`.sql\` file per object. In VS Code, the SQL Database Projects extension can build the project into a \`.dacpac\` (a compiled schema package). You then deploy the package with SqlPackage from Azure DevOps or GitHub Actions. This is how T-SQL schema changes get code review and continuous integration.

\`\`\`sql
-- T-SQL: Tables/dbo.DimCustomer.sql inside a warehouse database project
CREATE TABLE dbo.DimCustomer (
    CustomerKey  INT          NOT NULL,
    CustomerID   VARCHAR(20)  NOT NULL,
    City         VARCHAR(100) NULL
);
\`\`\`

**3. [Deployment pipelines](https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/intro-to-deployment-pipelines).** A deployment pipeline has **2 to 10 stages**. The default is three: Development, Test and Production. Each stage is a workspace.

- Deploying copies item definitions to the next stage and **overwrites paired items**.
- *Pairing* links an item to its counterpart in the next stage. If two items have the same name but aren't paired, deploying creates a duplicate.
- Some values must differ per stage, such as connections, lakehouse IDs and parameters. Handle them with **deployment rules** (for items that support them) or a **variable library**: an item that holds named values, with a different value set for each stage.
- You can also deploy through the REST API.

A common flow: feature workspace, then a pull request into the dev branch, which syncs to the Dev workspace, then the deployment pipeline promotes Dev to Test to Prod. Some teams use one Git branch per stage instead. Both are valid.

**Trade-off:** Git gives you history and code review. Deployment pipelines give you one-click promotion with rules. Neither one moves table data.

**Exam traps:**

- "Keep a history of notebook changes and roll back" means Git integration, not deployment pipelines.
- "The Test stage must use the test lakehouse after deployment" means a deployment rule or a variable library.
- Deploying a lakehouse copies its definition only. The Test lakehouse stays empty until a load job runs there.

**Learn more:** [Git integration](https://learn.microsoft.com/en-us/fabric/cicd/git-integration/intro-to-git-integration) · [Deployment pipelines](https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/intro-to-deployment-pipelines) · [SQL database projects](https://learn.microsoft.com/en-us/sql/tools/sql-database-projects/sql-database-projects)
`
      },
      {
        id: 'access-control', title: 'Security I: workspace, item and OneLake (folder, file, table) access',
        body: `
Fabric security works on two planes, described in the [OneLake security overview](https://learn.microsoft.com/en-us/fabric/onelake/security/get-started-security):

- The **control plane** decides what you can *do* to items: create, share, configure. You set it with workspace roles and item permissions.
- The **data plane** decides what *data* you can see. You set it with OneLake security roles and SQL permissions.

**Workspace roles** are the broadest grant. Assign them to security groups rather than to individuals.

| Role | What it adds |
|---|---|
| Admin | Everything, including deleting the workspace and adding admins |
| Member | Add members and lower roles, share items, edit OneLake security |
| Contributor | Create, edit and delete items; read and write all data |
| Viewer | View items and query through SQL endpoints; **no** direct OneLake file access by default |

*Least privilege* means giving the smallest role that still does the job. A developer who builds pipelines needs Contributor, not Member or Admin.

**Item-level access.** You can **share** a single item: the person gets that item without seeing the rest of the workspace. You can also set permissions on the item's **Manage permissions** page. For a lakehouse or warehouse the permissions are:

- **Read**: connect to the item and see its metadata.
- **ReadData**: query through the SQL endpoint (behaviour depends on the endpoint's security mode).
- **ReadAll**: read the underlying OneLake files, for example from Spark.
- **Write**: change the item and its data.
- **Build**: build reports on a semantic model.

Pick the narrowest set. An analyst who only uses SQL gets Read plus ReadData. A data scientist reading files from Spark needs ReadAll.

**OneLake security** adds data-plane roles on an item. Workspace Admins and Members create them. Each role has:

- a permission: Read or ReadWrite;
- the data it covers: tables, schemas or folders, optionally with **row-level** and **column-level** rules on tables;
- its members: Microsoft Entra users or groups.

These roles restrict **Viewers and users with item Read**. Admins, Members and Contributors already have full data access, so the roles don't restrict them.

Every lakehouse starts with a **DefaultReader** role, which gives anyone with ReadAll access to all its data. Edit or delete it when you need tighter access. The rules are enforced in every Fabric engine. This is how you implement **folder- and file-level** access, for example a role that can read only \`Files/hr/public\`.

**Shortcuts and security.** For a shortcut that points at another OneLake location, access is checked with the **caller's own identity** against the security of the *target*. External shortcuts (ADLS, S3) use the credentials stored in the shortcut's connection.

**Exam traps:**

- "Give a user one lakehouse table without exposing the other items in the workspace" means sharing the item plus OneLake security or SQL permissions. It does not mean the Viewer role on the whole workspace.
- OneLake security roles never limit Contributors. If a Contributor can still see restricted data, the fix is a lower workspace role, not another OneLake role.

**Learn more:** [OneLake security](https://learn.microsoft.com/en-us/fabric/onelake/security/get-started-security) · [Workspace roles](https://learn.microsoft.com/en-us/fabric/fundamentals/roles-workspaces) · [Permission model](https://learn.microsoft.com/en-us/fabric/security/permission-model)
`
      },
      {
        id: 'sql-security', title: 'Security II: row-, column- and object-level security and dynamic data masking (T-SQL)',
        body: `
In a Fabric **warehouse**, or in a lakehouse's **SQL analytics endpoint**, you secure data with familiar SQL Server features ([warehouse security](https://learn.microsoft.com/en-us/fabric/data-warehouse/security)):

- **Object-level security (OLS)**: \`GRANT\`, \`DENY\` and \`REVOKE\` on tables, views, schemas and procedures.
- **Column-level security (CLS)**: a \`GRANT\` that lists only some columns. Selecting any other column fails with an error.
- **Row-level security (RLS)**: an inline table-valued function, the *predicate*, decides which rows a user may see, and a *security policy* attaches it to a table. Fabric supports **filter predicates**: rows the user may not see silently disappear from \`SELECT\`, \`UPDATE\` and \`DELETE\`.
- **Dynamic data masking (DDM)**: query results show a disguised value while the stored data stays unchanged. The mask functions are \`default()\`, \`email()\`, \`random(start, end)\` for numbers and \`partial(prefix, "padding", suffix)\`.

\`\`\`sql
-- T-SQL (Fabric Warehouse). Not runnable in SQLite.
-- OLS: analysts may read the view but not the base table
GRANT SELECT ON dbo.vSalesSummary TO [analysts@contoso.com];
DENY  SELECT ON dbo.Sales         TO [analysts@contoso.com];

-- CLS: only these columns of Customer
GRANT SELECT ON dbo.Customer (CustomerID, City, Segment) TO [support@contoso.com];

-- RLS: reps see only their region's rows
CREATE SCHEMA sec;
GO
CREATE FUNCTION sec.fn_region(@Region AS VARCHAR(20))
RETURNS TABLE WITH SCHEMABINDING
AS RETURN
    SELECT 1 AS ok
    FROM dbo.RepRegion AS r
    WHERE r.Region = @Region AND r.UserEmail = USER_NAME();
GO
CREATE SECURITY POLICY sec.RegionFilter
ADD FILTER PREDICATE sec.fn_region(Region) ON dbo.Sales
WITH (STATE = ON);

-- DDM: show aXXX@XXXX.com unless the user holds UNMASK
ALTER TABLE dbo.Customer ALTER COLUMN Email ADD MASKED WITH (FUNCTION = 'email()');
GRANT UNMASK ON dbo.Customer(Email) TO [fraud-team@contoso.com];
\`\`\`

**How they differ:**

- OLS and CLS *block*: the query fails.
- RLS *filters*: rows vanish without an error.
- DDM *disguises*: values look fake.

DDM is not a real security boundary. Someone who can run \`WHERE Salary BETWEEN 99999 AND 100001\` can work out the hidden value. Use DDM to prevent accidental exposure, and combine it with CLS for truly sensitive columns.

**Who is affected:**

- DDM binds lower-privileged users only. Workspace Admins, Members and Contributors hold \`CONTROL\` on the database, so they always see unmasked data. If you test the mask while signed in as the workspace owner, you'll wrongly think it's broken.
- RLS applies to everyone the predicate excludes, including database owners. Write the predicate so that admins are allowed through when they need to be.

**Big trap:** these SQL rules protect T-SQL queries only. Someone who reads the same Delta files from Spark with ReadAll or a Contributor role bypasses them. To protect data in every engine, use OneLake security, or don't give that person file-level access.

**Choosing the right control:**

- "Querying the Salary column must fail" means CLS.
- "Users see the column, but the values are hidden" means DDM.
- "Each manager sees only their department's rows" means RLS.
- "Hide a whole table" means OLS.

**Learn more:** [Row-level security](https://learn.microsoft.com/en-us/fabric/data-warehouse/row-level-security) · [Column-level security](https://learn.microsoft.com/en-us/fabric/data-warehouse/column-level-security) · [Dynamic data masking](https://learn.microsoft.com/en-us/fabric/data-warehouse/dynamic-data-masking)
`
      },
      {
        id: 'governance', title: 'Governance: sensitivity labels, endorsement, audit logs and OneLake security setup',
        body: `
**Sensitivity labels** come from [Microsoft Purview Information Protection](https://learn.microsoft.com/en-us/fabric/governance/information-protection). A label such as *General*, *Confidential* or *Highly Confidential* is metadata on an item that says how sensitive it is. If the label carries protection settings, it can also encrypt files exported from the item. In Fabric:

- You apply a label manually from the item's header or settings.
- Labels can also be applied automatically: a **default label** for new items, a **domain default label**, or **downstream inheritance**. For example, a report built on a *Confidential* semantic model inherits *Confidential*.
- For supported items, the label travels with data exported to Excel, PowerPoint or PDF.
- Prerequisites: an admin has published Purview labels to users and turned on the Fabric tenant setting for labels.

**Endorsement** tells people which items to trust ([endorsement overview](https://learn.microsoft.com/en-us/fabric/governance/endorsement-overview)):

- **Promoted**: anyone with write permission on an item can promote it to say it's ready to share.
- **Certified**: only certifiers authorized by the Fabric admin (or by a domain admin, if certification is delegated to the domain) can certify an item. It means the item meets the organization's quality bar.
- **Master data**: marks a data item, such as a lakehouse or warehouse, as the authoritative source for core data like customers or products. Only authorized users can apply it.

Endorsed items rank higher in the OneLake catalog. Endorsement is a trust signal, not a permission.

**Audit logs.** Fabric records user and admin activity in the **Microsoft Purview unified audit log** ([track user activities](https://learn.microsoft.com/en-us/fabric/admin/track-user-activities)): creating, sharing and deleting items, changing security roles, viewing and exporting reports. You can search the log in the Purview portal (you need an audit role), or pull it with the Fabric admin **activity events** REST API to automate reporting.

The audit log covers control-plane changes, including edits to OneLake security roles, shortcuts and sharing. To audit *data access* in OneLake, meaning who read which file through the OneLake APIs, turn on **OneLake diagnostics**. It writes access events into a lakehouse you choose.

**Configuring OneLake security in practice:**

1. Decide who should *not* get a workspace role. Consumers get item access through sharing (Read) instead.
2. In the lakehouse, open **Manage OneLake security**. Edit or delete **DefaultReader** if ReadAll users shouldn't see everything.
3. Create roles: choose tables or folders, add row- and column-level rules, and add Microsoft Entra groups as members.
4. Check the SQL analytics endpoint's mode. *User identity* mode enforces OneLake security for SQL queries. *Delegated* mode uses SQL permissions instead.
5. Test as a non-admin user in each engine: Spark, SQL and Power BI.

**Exam traps:**

- "Who deleted the Sales warehouse yesterday?" is answered by the audit log. The Monitor hub shows job runs, not admin events.
- "Mark the official customer table" means Certified or Master data, not a sensitivity label. Labels describe sensitivity, not quality.

**Learn more:** [Sensitivity labels in Fabric](https://learn.microsoft.com/en-us/fabric/governance/information-protection) · [Endorsement](https://learn.microsoft.com/en-us/fabric/governance/endorsement-overview) · [Track user activities](https://learn.microsoft.com/en-us/fabric/admin/track-user-activities)
`
      },
      {
        id: 'orchestration-choice', title: 'Orchestrate I: Dataflow Gen2 vs pipeline vs notebook, schedules and event triggers',
        body: `
Three tools overlap, and the exam asks which one fits a scenario ([decision guide](https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-pipeline-dataflow-spark)).

| | Dataflow Gen2 | Pipeline | Notebook |
|---|---|---|---|
| What it is | Low-code Power Query (M language) transformations with many connectors, written to a destination | Orchestration: activities with control flow (ForEach, If Condition, Until), plus the Copy activity for bulk movement | Code (PySpark, Spark SQL, Scala, R, Python) running on Spark |
| Best for | Analysts shaping data in a GUI; small to medium volumes | Scheduling, chaining steps, bulk copies with little transformation, error handling | Large data, complex logic, MERGE into Delta, parsing, ML, testable code |
| Skills needed | Power Query | Configuration and expressions | Python or SQL |

Rules of thumb (labelled as such):

- To *move* lots of data with no transformation, use the pipeline Copy activity or a **Copy job**. A Copy job is a wizard-style item for full or incremental copies without building a pipeline.
- To *transform* with a GUI, use Dataflow Gen2.
- To *transform* at scale with code, use a notebook.
- To *coordinate* all of the above, use a pipeline. An **Apache Airflow job** is the Python-DAG alternative for teams that already use Airflow.

**Schedules.** Pipelines, notebooks, Dataflows Gen2, Spark job definitions and Copy jobs can each run on a schedule (by the minute, hourly, daily or weekly, with start and end dates and a time zone). A pipeline can have up to 20 schedules, each passing its own parameter values. A pipeline schedule can also email chosen users when a scheduled run fails.

*Interval-based schedules* (preview as of late 2026) create back-to-back time windows and pass *Window start time* and *Window end time* parameters to the run. That suits incremental loads by time slice.

**Event-based triggers.** A pipeline can start when something happens. Under the hood this uses **Activator**, Fabric's event-detection engine ([run, schedule or trigger a pipeline](https://learn.microsoft.com/en-us/fabric/data-factory/pipeline-runs)). The trigger types are:

- **file events**: a file created or deleted in OneLake or Azure Blob Storage, filtered by folder or file name;
- **job events**: another Fabric job succeeded or failed;
- **workspace events**: items created, changed or deleted.

The run receives trigger metadata, for example:

\`\`\`
@pipeline()?.TriggerEvent?.FileName
\`\`\`

The \`?\` makes the expression return null instead of failing when you test the pipeline by hand and no event exists.

**Exam traps:**

- "Start the load when a CSV lands in Files/landing, with the least delay" means a storage event trigger. A schedule that polls every five minutes with Get Metadata is slower and wastes runs.
- "Business users must maintain the transformation logic without writing code" means Dataflow Gen2.

**Learn more:** [Pipeline vs dataflow vs Spark](https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-pipeline-dataflow-spark) · [Run, schedule or trigger a pipeline](https://learn.microsoft.com/en-us/fabric/data-factory/pipeline-runs) · [Dataflow Gen2](https://learn.microsoft.com/en-us/fabric/data-factory/dataflows-gen2-overview)
`
      },
      {
        id: 'orchestration-patterns', title: 'Orchestrate II: parameters, dynamic expressions and notebook patterns',
        body: `
Three terms first:

- A **parameter** is an input you pass when a run starts.
- A **variable** is a value that activities set and change during the run.
- A **dynamic expression** is a formula evaluated at runtime. It starts with \`@\` and uses the [pipeline expression language](https://learn.microsoft.com/en-us/fabric/data-factory/expression-language).

\`\`\`
@pipeline().parameters.tableName                           -- a pipeline parameter
@concat('raw/', formatDateTime(utcNow(), 'yyyy/MM/dd'))    -- a date-partitioned folder
@activity('Get watermark').output.firstRow.last_value      -- a Lookup result
@item().source_table                                        -- the current element inside ForEach
@activity('Run silver notebook').output.result.exitValue    -- a notebook's exit value
@activity('Copy orders').output.rowsCopied                  -- rows written by a Copy activity
@variables('rowCount')                                       -- a pipeline variable
\`\`\`

To build a string, embed an expression with \`@{...}\`, for example \`SELECT * FROM @{pipeline().parameters.tableName}\`.

**Pattern 1: metadata-driven ingestion.** A control table lists the sources: table name, watermark column, target. A **Lookup** activity reads the list. A **ForEach** loops over it, in parallel with a batch count, and a **Copy** activity inside the loop uses the \`@item()\` values. Adding a source means adding a row, not building a new pipeline.

**Pattern 2: a pipeline runs a notebook with parameters.**

- In the notebook, mark one cell as the **parameters cell** (*Mark cell as parameters*). The Notebook activity's **base parameters** override its default values.
- The notebook returns a string with \`notebookutils.notebook.exit(...)\`. The pipeline reads it with the exitValue expression above.

\`\`\`py
# PySpark notebook, cell 1, marked as the parameters cell: defaults for interactive runs
run_date = "2026-12-14"
source_table = "bronze.orders"
\`\`\`
\`\`\`py
# PySpark notebook, last cell (needs a Fabric Spark session)
df = spark.read.table(source_table).where(f"order_date = '{run_date}'")
rows = df.count()
df.write.mode("append").saveAsTable("silver.orders")
notebookutils.notebook.exit(str(rows))   # exit values are always strings
\`\`\`

**Pattern 3: a notebook orchestrates other notebooks.**

- \`notebookutils.notebook.run("Child", 600, {"run_date": "2026-12-14"})\` runs one child notebook in the caller's Spark session.
- \`notebookutils.notebook.runMultiple(dag)\` runs many notebooks in parallel, with dependencies, retries and a concurrency limit. Because they share one session, it's cheaper than many separate Notebook activities.

NotebookUtils was formerly called MSSparkUtils; the old name still works.

**Pattern 4: error handling.**

- Activities connect on *success*, *failure*, *completion* or *skipped* paths.
- Put an alert (an Office 365 Outlook or Teams activity) on the failure path.
- Add a **Fail** activity to raise a clear custom error.
- Set **retry** and **timeout** on activities that sometimes fail for temporary reasons.
- Use **Invoke pipeline** to reuse child pipelines.

**Exam traps:**

- Never call \`notebookutils.notebook.exit()\` inside a try/except block; the exit doesn't take effect there.
- Parameter names in a schedule must exactly match the pipeline's parameter names. Mismatched names are ignored silently.
- Trigger parameters are null in manual test runs, so reference them with \`?\`.

**Learn more:** [Expression language](https://learn.microsoft.com/en-us/fabric/data-factory/expression-language) · [NotebookUtils](https://learn.microsoft.com/en-us/fabric/data-engineering/notebook-utilities) · [Pipeline activities](https://learn.microsoft.com/en-us/fabric/data-factory/activity-overview)
`
      },
      {
        id: 'loading-patterns', title: 'Loading patterns: full vs incremental, and designing a streaming load',
        body: `
A **full load** replaces the target with a complete copy of the source on every run, by truncate-and-load or overwrite. An **incremental load** moves only what changed since the last run. (More in the [Data engineering track](#/cs/data-engineering).)

| | Full | Incremental |
|---|---|---|
| Logic | Simple and self-healing | Needs change detection and saved state |
| Cost | Grows with total table size | Grows with the volume of changes |
| Deleted rows | Handled automatically | Need CDC or soft-delete flags |
| Use when | Small tables, rarely changing dimensions, sources with no change marker | Large, growing tables: facts, logs |

**How to detect changes:**

1. **Watermark.** Use a column whose value only goes up, such as \`modified_at\` or an identity ID. Save the last value you loaded; the next run loads rows above it. Then move the watermark to the **highest value actually loaded**, not to "now", so rows that commit late aren't skipped.
2. **Change data capture (CDC).** The source database records every insert, update and delete, and you read that change feed. **Mirroring** does this for you for supported databases.
3. **File arrival.** New files appear in a landing folder; use an event trigger.
4. **Hash compare.** Hash each row and compare with the target. It's expensive, so use it as a last resort.

Apply the changes with an **upsert**: update the row if the key exists, insert it if not. That makes reruns *idempotent*: running the load twice gives the same result as running it once.

Here is a runnable version (SQLite through Python's \`sqlite3\`). In Fabric the same idea is a T-SQL \`MERGE\` in a warehouse or a Delta \`MERGE\` in Spark.

\`\`\`sql
-- SQLite (tested). Watermark-based incremental upsert.
INSERT INTO tgt_orders(order_id, amount, modified_at)
SELECT order_id, amount, modified_at FROM src_orders
WHERE modified_at > (SELECT last_value FROM etl_watermark WHERE table_name = 'orders')
ON CONFLICT(order_id) DO UPDATE SET amount = excluded.amount, modified_at = excluded.modified_at;

UPDATE etl_watermark
SET last_value = (SELECT MAX(modified_at) FROM tgt_orders)
WHERE table_name = 'orders';
-- With the watermark at 2026-12-01: orders 2 and 3 load, order 1 is skipped,
-- and the watermark moves to 2026-12-03T08:30:00
\`\`\`

The same pattern in Fabric:

- **Pipeline:** a Lookup reads the old watermark, a Copy activity uses it in its source query, and a Script or Stored procedure activity saves the new one.
- **Dataflow Gen2:** has built-in **incremental refresh** on a date column.
- **Copy job:** can copy incrementally on a watermark column for you.

**Designing a streaming load.** Four decisions:

1. **Where events enter:** an eventstream, Azure Event Hubs or a Kafka endpoint.
2. **Where raw events land:** an eventhouse table for low-latency queries, a lakehouse Delta table for long-term history, or both.
3. **Where they're transformed:** in flight in the eventstream, at ingestion with KQL update policies, or in Spark Structured Streaming.
4. **Layers:** the *medallion* layers are bronze (raw, as received), silver (cleaned, deduplicated, typed) and gold (aggregated, business-ready).

Keep the raw events, so you can replay them after fixing a bug.

**Exam traps:**

- Setting the new watermark to \`GETDATE()\` or \`utcNow()\` can permanently skip rows whose transactions committed during the load.
- Incremental loads that filter on \`modified_at\` never see hard deletes.

**Learn more:** [Dataflow Gen2 incremental refresh](https://learn.microsoft.com/en-us/fabric/data-factory/dataflow-gen2-incremental-refresh) · [Copy job](https://learn.microsoft.com/en-us/fabric/data-factory/what-is-copy-job) · [Mirroring](https://learn.microsoft.com/en-us/fabric/mirroring/overview)
`
      },
      {
        id: 'dimensional-loading', title: 'Prepare data for a dimensional model: star schemas, SCDs and late arrivals',
        body: `
A [star schema](https://en.wikipedia.org/wiki/Star_schema) has two kinds of table:

- **Fact** tables hold measurable events: one row per sale, with numeric measures and foreign keys.
- **Dimension** tables hold the descriptive context: customer, product, date.

Power BI semantic models and SQL reports perform best on stars, so the gold layer is usually dimensional. More in [Data modeling](#/cs/data-modeling).

**What to prepare:**

1. **Surrogate keys.** Give each dimension row its own integer key (\`CustomerKey\`), separate from the source's *business key* (\`CustomerID\`). It survives source key changes and lets you keep history. In a Fabric warehouse, use \`IDENTITY\` columns (supported as of late 2026). In Spark, use \`row_number()\` added to the current maximum key; \`monotonically_increasing_id()\` gives unique but non-consecutive values.
2. **Slowly changing dimensions (SCD)** ([definition](https://en.wikipedia.org/wiki/Slowly_changing_dimension)). *Type 1* overwrites the attribute and keeps no history. *Type 2* closes the current row (sets \`valid_to\` and \`is_current = 0\`) and inserts a new row with a new surrogate key. Old facts keep pointing at the old version.
3. **Load dimensions before facts.** Then look up each fact's surrogate key by business key. For a Type 2 dimension, use the version that was current on the fact's date.
4. **Late-arriving dimension members.** A fact may arrive before its customer exists in the dimension. Either map the fact to an **unknown member** (key -1) and fix it later, or insert an **inferred member**: a placeholder row with only the business key, whose attributes you fill in when the real row arrives.
5. **Date dimension.** Generate it once, with a key like \`20261215\`.
6. **Denormalize.** Flatten chains of lookups (product, then subcategory, then category) into one product dimension.

SCD Type 2 in two statements (SQLite, tested):

\`\`\`sql
-- 1) close the current rows whose tracked attribute changed
UPDATE dim_customer SET valid_to = '2026-12-15', is_current = 0
WHERE is_current = 1 AND EXISTS (
  SELECT 1 FROM stg_customer s
  WHERE s.customer_id = dim_customer.customer_id AND s.city <> dim_customer.city);

-- 2) insert a new current row for changed and brand-new customers
INSERT INTO dim_customer(customer_id, city, valid_from, valid_to, is_current)
SELECT s.customer_id, s.city, '2026-12-15', '9999-12-31', 1
FROM stg_customer s
LEFT JOIN dim_customer d ON d.customer_id = s.customer_id AND d.is_current = 1
WHERE d.customer_id IS NULL;
-- customer 7 moved Tempe -> Phoenix: old row closed, new row with a new key
-- customer 8 unchanged: untouched; customer 9 is new: inserted
\`\`\`

Looking up a fact's key, with an unknown member as fallback (SQLite, tested):

\`\`\`sql
SELECT f.order_id, COALESCE(d.customer_sk, -1) AS customer_sk, f.amount
FROM fact_src f
LEFT JOIN dim_customer d ON d.customer_id = f.customer_id AND d.is_current = 1;
-- order 100 -> key 3 (customer 7's current row); order 101 (customer 42 unknown) -> -1
\`\`\`

In Fabric the same logic is usually one T-SQL \`MERGE\` in a warehouse, or a Delta \`MERGE\` in a notebook, plus an insert for the new versions.

**Exam traps:**

- If the fact's foreign key is the source business key, SCD Type 2 breaks: one business key now has several versions.
- An INNER JOIN in the fact lookup silently drops facts whose dimension row hasn't arrived yet. Use a LEFT JOIN plus an unknown member.

**Learn more:** [Star schema](https://en.wikipedia.org/wiki/Star_schema) · [Slowly changing dimension](https://en.wikipedia.org/wiki/Slowly_changing_dimension) · [Design and transform analytics data (Learn)](https://learn.microsoft.com/en-us/training/paths/design-transform-analytics-data/)
`
      },
      {
        id: 'choose-store-tool', title: 'Choose a data store and a transformation tool',
        body: `
Two outline bullets cover this: "choose an appropriate data store", and "choose between Dataflows Gen2, notebooks, KQL and T-SQL". Read each scenario for four signals: **data shape**, **latency**, **team skills** and **write pattern**.

**Choosing a data store** ([decision guide](https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-data-store)):

- **Lakehouse**: mixed tables and files, Spark skills, medallion architecture, data science. Spark writes; the SQL endpoint reads.
- **Warehouse**: relational star schemas, T-SQL developers, multi-table ACID transactions, stored procedures, SQL-based security.
- **Eventhouse (KQL database)**: huge, mostly-append event, log and telemetry data queried by time window within seconds of arrival; automatic indexing; retention and caching policies.
- **SQL database in Fabric**: an application's operational (OLTP) data that you also want to analyse; mirrored to OneLake automatically.
- **Semantic model**: not an engineering store. It's the BI layer on top.

**Choosing a transformation tool:**

| Tool | Choose when | Avoid when |
|---|---|---|
| Dataflow Gen2 | Low-code, Power Query skills, many connectors, moderate volume | Very large volumes; complex logic that needs code and tests |
| Notebook (PySpark or Spark SQL) | Large data, complex logic, MERGE into Delta, semi-structured parsing, ML features | The team only knows T-SQL and the target is a warehouse; tiny lookups |
| T-SQL (warehouse) | SQL-first team, data already in a warehouse or SQL endpoint, CTAS, MERGE, stored procedures | Unstructured files; writing into a lakehouse (its endpoint is read-only) |
| KQL (eventhouse) | Data already in an eventhouse; time-series parsing; transforms at ingestion with update policies; materialized aggregates | Relational star-schema ETL into a warehouse |

**The writer rule:** T-SQL writes into warehouses; Spark writes into lakehouses. Each store can still *read* the other:

- A warehouse can query lakehouse tables with **cross-database queries**, using three-part names within the same workspace.
- A notebook can read warehouse tables through OneLake.

Mixed designs are normal. For example, Spark cleans data from bronze to silver in a lakehouse, then T-SQL builds the gold dimensions and facts in a warehouse, reading silver through the SQL endpoint with \`INSERT ... SELECT\` or CTAS (\`CREATE TABLE AS SELECT\`, which creates and fills a table in one step).

\`\`\`sql
-- T-SQL in a warehouse, reading a lakehouse in the same workspace (three-part name)
INSERT INTO dbo.FactSales (OrderID, CustomerKey, Amount)
SELECT o.order_id, c.CustomerKey, o.amount
FROM SilverLakehouse.dbo.orders AS o
JOIN dbo.DimCustomer AS c ON c.CustomerID = o.customer_id AND c.IsCurrent = 1;
\`\`\`

**Exam trap:** "The team knows only SQL, and the data must be written to a lakehouse table." T-SQL can't write to a lakehouse. The answer is either **Spark SQL in a notebook** (SQL syntax running on the Spark engine) or changing the target to a warehouse. When "SQL skills" and "lakehouse" appear together, Spark SQL is often the intended answer.

**Learn more:** [Choose a data store](https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-data-store) · [Lakehouse overview](https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-overview) · [Warehouse overview](https://learn.microsoft.com/en-us/fabric/data-warehouse/data-warehousing)
`
      },
      {
        id: 'shortcuts-mirroring', title: 'Get data in: OneLake shortcuts, mirroring and pipelines',
        body: `
**[Shortcuts](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts)** are pointers. A shortcut is a folder in a lakehouse (or KQL database) that refers to data stored elsewhere, *without copying it*. It can point to:

- other OneLake locations: a lakehouse, warehouse or KQL database in any workspace;
- external storage: ADLS Gen2, Amazon S3 and S3-compatible storage, Google Cloud Storage, Dataverse and others. Some of these go through an on-premises data gateway.

How shortcuts behave:

- A shortcut under **Tables** must point to a Delta table folder to show up as a table. A shortcut under **Files** can point to anything.
- OneLake shortcuts check access with the **calling user's identity** on the target. External shortcuts use the credentials in the shortcut's connection.
- Deleting a shortcut removes only the pointer. But deleting files *through* a shortcut deletes them at the target, if you have write access there.
- Reading from another cloud can cost egress fees. The workspace **shortcut cache** cuts repeated reads.

**[Mirroring](https://learn.microsoft.com/en-us/fabric/mirroring/overview)** continuously replicates a source database into OneLake as Delta tables, in near real time, and adds a read-only SQL analytics endpoint. There are three types:

- **Database mirroring** copies the data. Sources include Azure SQL Database, Azure SQL Managed Instance, SQL Server, Azure Cosmos DB, Azure Database for PostgreSQL, Snowflake, Oracle, Google BigQuery and SAP (list as of late 2026).
- **Metadata mirroring** syncs only catalog metadata and uses shortcuts for the data. Example: Azure Databricks Unity Catalog.
- **Open mirroring** lets your own application write change files to a landing zone, following a public specification.

Cost (as of late 2026): the background replication compute is free, and mirrored storage is free up to **1 TB per capacity unit** (an F64 gets 64 TB). Queries against the mirror are charged normally.

**Pipelines** ([Data Factory in Fabric](https://learn.microsoft.com/en-us/fabric/data-factory/data-factory-overview)):

- The **Copy activity** moves data between many sources and destinations: lakehouse tables or files, warehouses, KQL databases, external stores. You choose append or overwrite and tune partitioning and parallelism.
- On-premises sources connect through an **on-premises data gateway**.
- A **Copy job** wraps full or incremental copies in a simple item, with no pipeline to author.

**Which one to choose:**

| Need | Choose |
|---|---|
| Use data in ADLS or S3 without copying it, always current | Shortcut |
| Near-real-time replica of an operational database with minimal setup | Mirroring |
| Scheduled bulk copy with steps around it, or a source mirroring doesn't support | Pipeline (Copy activity) or Copy job |
| Shape data in a GUI while ingesting | Dataflow Gen2 |

**Exam traps:**

- Mirroring doesn't write back to the source, and mirrored tables are read-only in Fabric.
- A shortcut to a folder of CSV files doesn't make them a Delta table. You still have to load or convert them.

**Learn more:** [Shortcuts](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts) · [Mirroring](https://learn.microsoft.com/en-us/fabric/mirroring/overview) · [Ingest data with Microsoft Fabric (Learn)](https://learn.microsoft.com/en-us/training/paths/ingest-data-with-microsoft-fabric/)
`
      },
      {
        id: 'transform-pyspark', title: 'Transform with PySpark: denormalize, aggregate, deduplicate, handle missing and late data',
        body: `
PySpark is Spark's Python API. Spark is *lazy*: transformations such as \`filter\` and \`join\` only build a plan, and nothing runs until an *action* such as \`count()\` or a write asks for a result. (More in the [Spark track](#/cs/spark).) A Fabric notebook gives you a ready \`spark\` session and an attached default lakehouse, so \`spark.read.table("silver.orders")\` just works.

The snippets below are PySpark and need a Spark session. They were checked by reading, not executed, because pyspark wasn't installed where this guide was written. The deduplication logic is also shown in SQLite further down, and that version was run.

\`\`\`py
from pyspark.sql import functions as F
from pyspark.sql.window import Window

orders    = spark.read.table("silver.orders")      # order_id, customer_id, product_id, qty, price, order_ts, updated_at
customers = spark.read.table("silver.customers")
products  = spark.read.table("silver.products")

# 1) Duplicates: keep the latest version of each order
w = Window.partitionBy("order_id").orderBy(F.col("updated_at").desc())
orders = orders.withColumn("rn", F.row_number().over(w)).where("rn = 1").drop("rn")
# exact duplicate rows only: orders.dropDuplicates()

# 2) Missing values
orders = orders.fillna({"qty": 0}).where(F.col("customer_id").isNotNull())
customers = customers.withColumn("city", F.coalesce("city", F.lit("Unknown")))

# 3) Denormalize: one wide table for reporting
wide = (orders.join(customers, "customer_id", "left")
              .join(F.broadcast(products), "product_id", "left"))   # small table -> broadcast join

# 4) Group and aggregate
daily = (wide.groupBy(F.to_date("order_ts").alias("order_date"), "city")
             .agg(F.sum(F.col("qty") * F.col("price")).alias("revenue"),
                  F.countDistinct("order_id").alias("orders")))
daily.write.mode("overwrite").saveAsTable("gold.daily_city_revenue")
\`\`\`

A *broadcast join* copies a small table to every worker, so the big table never has to be shuffled across the network.

**Late-arriving data** is data that shows up after its time period was already loaded. Handle it in two steps:

1. Use **MERGE**, so a late or corrected row updates the target instead of creating a duplicate.
2. Recompute the affected aggregates, for example by reprocessing the last N days on every run.

\`\`\`py
from delta.tables import DeltaTable

updates = spark.read.table("bronze.order_changes")
target = DeltaTable.forName(spark, "silver.orders")
(target.alias("t")
   .merge(updates.alias("s"), "t.order_id = s.order_id")
   .whenMatchedUpdateAll(condition="s.updated_at > t.updated_at")   # ignore stale versions
   .whenNotMatchedInsertAll()
   .execute())
\`\`\`

The Spark SQL equivalent:

\`\`\`sql
MERGE INTO silver.orders t USING updates s ON t.order_id = s.order_id
WHEN MATCHED AND s.updated_at > t.updated_at THEN UPDATE SET *
WHEN NOT MATCHED THEN INSERT *
\`\`\`

The same "latest per key" deduplication, runnable in SQLite (tested):

\`\`\`sql
SELECT customer_id, email, updated_at FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY updated_at DESC) AS rn
  FROM raw_customers) WHERE rn = 1;
-- (7, 'a2@x.com', '2026-12-05'), (8, 'b@x.com', '2026-12-02')
\`\`\`

**Exam traps:**

- \`dropDuplicates()\` with no column list removes only *identical* rows. It doesn't keep "the latest version of each key".
- \`collect()\` and \`toPandas()\` pull the whole DataFrame onto the driver, which causes out-of-memory errors on big data.
- \`mode("overwrite")\` on a fact table, when you meant \`append\`, wipes the history.

**Learn more:** [Ingest data with Spark notebooks (Learn)](https://learn.microsoft.com/en-us/training/modules/ingest-data-with-spark-fabric-notebooks/) · [Delta Lake docs](https://docs.delta.io/latest/index.html) · [Lakehouse tutorial](https://learn.microsoft.com/en-us/fabric/data-engineering/tutorial-lakehouse-introduction)
`
      },
      {
        id: 'transform-tsql-kql', title: 'Transform with T-SQL (warehouse) and KQL (eventhouse)',
        body: `
**T-SQL in a Fabric warehouse.** The T-SQL features that matter, as of late 2026 ([T-SQL surface area](https://learn.microsoft.com/en-us/fabric/data-warehouse/tsql-surface-area)):

- \`COPY INTO\` is the recommended fast bulk load from Azure storage.
- \`CREATE TABLE AS SELECT\` (CTAS) creates and fills a table in one parallel step.
- \`INSERT ... SELECT\` from lakehouse tables works through cross-database queries with three-part names.
- \`MERGE\` is generally available for upserts. \`TRUNCATE\`, \`IDENTITY\` columns and session \`#temp\` tables are supported.
- **Not supported:** triggers, recursive queries, materialized views, synonyms and \`SET TRANSACTION ISOLATION LEVEL\`. The warehouse always uses *snapshot isolation*: each transaction reads a consistent snapshot of the data.

\`\`\`sql
-- T-SQL (Fabric Warehouse). Not runnable in SQLite.
COPY INTO dbo.stg_sales
FROM 'https://<storageaccount>.blob.core.windows.net/landing/sales/*.parquet'
WITH (FILE_TYPE = 'PARQUET');          -- add a CREDENTIAL clause for private storage

CREATE TABLE dbo.fact_sales AS
SELECT s.order_id, d.CustomerKey, s.order_date, s.amount
FROM dbo.stg_sales AS s
LEFT JOIN dbo.DimCustomer AS d ON d.CustomerID = s.customer_id AND d.IsCurrent = 1;

MERGE dbo.DimProduct AS t
USING SilverLakehouse.dbo.products AS s       -- cross-database read from a lakehouse
   ON t.ProductID = s.product_id
WHEN MATCHED AND t.ListPrice <> s.list_price THEN UPDATE SET t.ListPrice = s.list_price
WHEN NOT MATCHED BY TARGET THEN INSERT (ProductID, ListPrice) VALUES (s.product_id, s.list_price);
\`\`\`

**KQL** ([Kusto Query Language](https://learn.microsoft.com/en-us/kusto/query/)) is a read-only query language built as a pipeline: data flows left to right through operators separated by \`|\`. Management *commands* start with a dot (\`.create\`, \`.alter\`) and are separate from queries. A rough mapping to SQL:

- \`where\` is WHERE.
- \`project\` is the SELECT list.
- \`extend\` adds a computed column.
- \`summarize ... by\` is GROUP BY.
- \`join kind=leftouter\` is a left join, and \`lookup\` is a join tuned for enriching facts with a small dimension.

\`\`\`
// KQL query: clean, deduplicate and aggregate telemetry
Telemetry
| where Timestamp > ago(1d) and isnotempty(DeviceId)
| extend TempC = todouble(Payload.temperature)           // read a field from dynamic JSON
| summarize arg_max(Timestamp, *) by DeviceId, EventId   // dedupe: keep the latest row per key
| summarize AvgTemp = avg(TempC), Readings = count() by DeviceId, bin(Timestamp, 15m)
| order by DeviceId asc, Timestamp asc
\`\`\`

To transform data **at ingestion**, use an *update policy*. Whenever rows land in a source table, the policy runs a function over them and writes the result into a target table:

\`\`\`
// KQL management commands
.create function ParseRaw() {
    RawEvents
    | extend d = parse_json(Body)
    | project Timestamp = todatetime(d.ts), DeviceId = tostring(d.device), TempC = todouble(d.temp)
}

.alter table Telemetry policy update
@'[{"IsEnabled": true, "Source": "RawEvents", "Query": "ParseRaw()", "IsTransactional": false}]'
\`\`\`

**Exam traps:**

- A KQL query never writes data. Persistent transformations need update policies, materialized views or ingestion commands such as \`.set-or-append\`.
- KQL names are case-sensitive, and \`==\` on strings is case-sensitive too. Use \`=~\` for a case-insensitive comparison.

**Learn more:** [T-SQL surface area](https://learn.microsoft.com/en-us/fabric/data-warehouse/tsql-surface-area) · [KQL overview](https://learn.microsoft.com/en-us/kusto/query/) · [Update policy](https://learn.microsoft.com/en-us/kusto/management/update-policy)
`
      },
      {
        id: 'streaming-choices', title: 'Streaming I: choose the engine, eventstreams, native tables vs shortcuts',
        body: `
[Real-Time Intelligence](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/overview) (RTI) is Fabric's workload for data in motion: *events*, which are small records with a timestamp that arrive continuously. Its parts:

- **Real-Time hub**: a catalog of the streams and events available to you.
- **Eventstream**: captures, transforms and routes events.
- **Eventhouse**: stores events and serves KQL queries.
- **Real-Time Dashboard**: live visuals.
- **Activator**: watches data for conditions and acts on them.

More in the [Streaming track](#/cs/streaming).

**Choosing a streaming engine:**

| Engine | Choose when |
|---|---|
| **Eventstream** | You want no-code capture from Azure Event Hubs, IoT Hub, Kafka, database CDC connectors, custom apps (custom endpoint) or Fabric and Azure events; light transforms in flight; fan-out to several destinations |
| **Eventhouse + KQL** | You must store and query huge event volumes within seconds; time-series analytics, ad hoc exploration and dashboards; transforms at ingestion (update policies) and pre-aggregation (materialized views) |
| **Spark Structured Streaming** | You need code: complex stateful logic, joins with lakehouse Delta tables, Delta output in a lakehouse, reuse of PySpark or ML code |

These are often combined: eventstream to eventhouse for hot analytics, plus eventstream to lakehouse for history.

**[Eventstream](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview) details:**

- Sources feed a default stream.
- Destinations include an eventhouse (direct ingestion, or event processing before ingestion), a lakehouse, Activator, a custom endpoint, and **derived streams**: transformed streams that others can subscribe to from the Real-Time hub.
- Transform operators: filter, manage fields, aggregate, group by (with time windows), union, expand and join.
- Operators can only feed destinations that accept pre-processed data: a lakehouse, an eventhouse with processing, a derived stream or Activator. For any other destination, route through a derived stream first.
- An *event throughput* setting (Low, Medium or High) sets the processing capacity and the CU cost.

**Native tables vs OneLake shortcuts in an eventhouse.** This is a named outline bullet:

- **Native table.** Data is ingested into the eventhouse, where it's indexed, compressed and kept in the SSD hot cache according to the caching policy. Supports update policies and materialized views. Fastest queries, but the data is copied.
- **OneLake shortcut**, queried with \`external_table("name")\`. No copy: the data stays as Delta in OneLake. Queries are slower because reads are remote and there's no index. Good for occasional joins with lakehouse data.
- **Shortcut with [query acceleration](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/query-acceleration-overview).** A policy indexes and caches the last N days (the *Hot* period) of the Delta table. You get near-native query speed without an ingestion pipeline. It costs cache storage plus indexing CUs, and it still behaves like an external table: no update policies or materialized views on it, and limits such as a maximum of 900 columns.

\`\`\`
// KQL: accelerate the last 30 days of a shortcut, then query it
.alter external table Orders policy query_acceleration '{"IsEnabled": true, "Hot": "30d"}'

external_table("Orders")
| where OrderDate > ago(7d)
| summarize Revenue = sum(Amount) by bin(OrderDate, 1d)
\`\`\`

**OneLake availability** works in the opposite direction: it exposes eventhouse tables as Delta in OneLake, so Spark and SQL can read them.

**Exam traps:**

- "Query lakehouse Delta data from KQL at near-ingested speed, without building ingestion" means a shortcut with query acceleration.
- "We need an update policy on this data" means a native table: ingest the data.

**Learn more:** [Real-Time Intelligence](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/overview) · [Eventstreams](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview) · [Eventhouse](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/eventhouse)
`
      },
      {
        id: 'streaming-processing', title: 'Streaming II: Spark Structured Streaming, KQL processing and windowing functions',
        body: `
**Spark Structured Streaming** ([programming guide](https://spark.apache.org/docs/latest/structured-streaming-programming-guide.html)) treats a stream as a table that keeps growing. You write ordinary DataFrame code, and Spark runs it in small *micro-batches*. The pieces you configure:

- a **source**: \`readStream\` from Kafka or Event Hubs, files, or a Delta table;
- a **sink**: \`writeStream\`, typically to Delta;
- a **checkpoint location**, where Spark saves its progress so a restart resumes exactly where it stopped;
- a **trigger**, which sets how often a micro-batch runs;
- a **watermark**, which sets how long to wait for late events before a window is finalized and its state dropped.

\`\`\`py
# PySpark Structured Streaming (needs a Fabric Spark session)
from pyspark.sql import functions as F

events = spark.readStream.table("bronze.device_events")        # stream the new rows of a Delta table

agg = (events
   .withWatermark("event_time", "10 minutes")                   # accept events up to 10 min late
   .groupBy(F.window("event_time", "5 minutes"), "device_id")   # 5-minute tumbling window
   .agg(F.avg("temp_c").alias("avg_temp"), F.count("*").alias("readings")))

(agg.writeStream
    .format("delta")
    .outputMode("append")                          # emit each window once, after the watermark passes
    .option("checkpointLocation", "Files/checkpoints/device_5min")
    .trigger(processingTime="1 minute")            # bigger batches mean fewer small files
    .toTable("silver.device_5min"))
\`\`\`

In production, run streaming code as a **Spark job definition** with a retry policy, not in an interactive notebook. The native execution engine doesn't accelerate Structured Streaming (as of late 2026).

**Processing with KQL.** Transform at ingestion with **update policies** (previous section). Keep aggregates up to date automatically with **materialized views**:

\`\`\`
// KQL: latest reading per device, maintained incrementally
.create materialized-view DeviceLatest on table Telemetry
{
    Telemetry | summarize arg_max(Timestamp, *) by DeviceId
}
\`\`\`

**Windowing functions** cut an endless stream into finite time windows that you can aggregate:

- **Tumbling**: fixed size, no overlap; every event lands in exactly one window. Example: a count per 10 seconds.
- **Hopping**: fixed size, but each window starts one *hop* after the previous one, and the hop is shorter than the size, so windows overlap. Example: a 10-second window every 5 seconds.
- **Sliding**: produces output only when the window's contents change, covering the last N seconds.
- **Session**: groups bursts of events separated by gaps of inactivity, so sizes vary.
- **Snapshot**: groups events that have the same timestamp.

Where to find them:

- Eventstream's **Group by** operator offers all five.
- In KQL, \`bin(Timestamp, 10s)\` makes tumbling windows.
- In Spark, \`window(col, "10 seconds")\` is tumbling, \`window(col, "10 seconds", "5 seconds")\` overlaps (Spark's docs call this a *sliding* window, which is what Fabric calls hopping), and \`session_window(col, "5 seconds")\` makes sessions.

Tumbling, hopping and session windows in plain Python (tested):

\`\`\`py
events = [2, 4, 7, 12, 13, 31, 33]   # seconds after 12:00:00

def tumbling(ts, size):
    out = {}
    for t in ts:
        start = t // size * size
        out[start] = out.get(start, 0) + 1
    return out

def hopping(ts, size, hop):
    out = {}
    for start in range(0, max(ts) + 1, hop):
        n = sum(start <= t < start + size for t in ts)
        if n: out[start] = n
    return out

def session(ts, gap):
    sessions, cur = [], [ts[0]]
    for t in ts[1:]:
        if t - cur[-1] > gap: sessions.append(cur); cur = [t]
        else: cur.append(t)
    sessions.append(cur)
    return [(s[0], s[-1], len(s)) for s in sessions]

print(tumbling(events, 10))    # {0: 3, 10: 2, 30: 2}
print(hopping(events, 10, 5))  # {0: 3, 5: 3, 10: 2, 25: 2, 30: 2}  (7, 12, 13 are counted twice)
print(session(events, 5))      # [(2, 13, 5), (31, 33, 2)]
\`\`\`

**Exam traps:**

- Hopping-window counts add up to more than the number of events, because windows overlap. Tumbling counts add up exactly.
- A streaming aggregation without a watermark keeps its state forever and grows until it fails.

**Learn more:** [Structured Streaming guide](https://spark.apache.org/docs/latest/structured-streaming-programming-guide.html) · [Streaming into a lakehouse](https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-streaming-data) · [Materialized views](https://learn.microsoft.com/en-us/kusto/management/materialized-views/materialized-view-overview)
`
      },
      {
        id: 'monitoring', title: 'Monitor ingestion, transformation and semantic model refresh, and configure alerts',
        body: `
**Where to look:**

- **[Monitor hub](https://learn.microsoft.com/en-us/fabric/admin/monitoring-hub)** (Monitor in the left navigation). It lists job runs for every item you're allowed to see: pipelines, Dataflows Gen2, notebooks, Spark job definitions, semantic model refreshes, Copy jobs and table maintenance. For each run you get status, start time, duration and who submitted it, with filters and drill-through to details. The redesigned hub, with pages for job runs, alerts, capacity, applications and agents, is labelled preview as of late 2026.
- **Run history inside each item:**
  - pipelines: the *Output* tab and run details, with each activity's input and output JSON, duration, rows read and written, and throughput;
  - Dataflow Gen2: **refresh history**, with status and errors per table or query;
  - notebooks: **Spark monitoring**, including the Spark UI, the Spark history server, stages, executors and logs;
  - Structured Streaming: input rate, processing rate and batch duration.
- **Eventstream:** data preview, *data insights* (incoming and outgoing event counts) and *runtime logs* for each node.
- **Eventhouse:** ingestion metrics, \`.show ingestion failures\` and \`.show commands-and-queries\`.
- **Warehouse:** the [query insights](https://learn.microsoft.com/en-us/fabric/data-warehouse/query-insights) views (\`queryinsights.exec_requests_history\`, \`long_running_queries\`, \`frequently_run_queries\`) and DMVs (dynamic management views) such as \`sys.dm_exec_requests\`.
- **Capacity Metrics app:** CU consumption by item and operation, plus throttling and overload.
- **Workspace monitoring:** sends logs and metrics from workspace items into a read-only eventhouse that you query with KQL.

**Monitoring semantic model refresh.** A *semantic model* (formerly called a Power BI dataset) can refresh on a schedule, from a pipeline's **Semantic model refresh** activity, or through the REST API. Check its refresh history in the model's settings or in the Monitor hub.

For **Direct Lake** models, which read Delta tables in OneLake directly, "refresh" means *framing*: pointing the model at the latest version of each Delta table. Automatic updates can be turned on or off. Failures usually come from schema changes in the underlying tables, or from credentials.

**Configuring alerts:**

- In a pipeline, put an Office 365 Outlook or Teams activity on the *on failure* path. Pipeline schedules can also email named users when a scheduled run fails.
- **Activator on job events**: notify people when a Fabric job fails or succeeds. The Monitor hub's alerts page manages these.
- **Activator rules on data**: a condition on an eventstream or a Real-Time Dashboard, such as "temperature above 80 for 5 minutes", can send email or a Teams message, or run a pipeline or notebook.
- **Capacity notifications**: alert admins when usage crosses a threshold.

\`\`\`
// KQL: failed ingestions in the last day (eventhouse)
.show ingestion failures
| where FailedOn > ago(1d)
| summarize Failures = count() by Table, ErrorCode
\`\`\`

\`\`\`sql
-- T-SQL (Fabric Warehouse): slowest recent queries
SELECT TOP 10 start_time, total_elapsed_time_ms, data_scanned_remote_storage_mb, command
FROM queryinsights.exec_requests_history
ORDER BY total_elapsed_time_ms DESC;
\`\`\`

**Exam trap:** match the question's verb to the tool.

- The Monitor hub shows *runs*.
- The audit log shows *who did what*.
- The Capacity Metrics app shows *how much compute* was used.

**Learn more:** [Monitor hub](https://learn.microsoft.com/en-us/fabric/admin/monitoring-hub) · [Capacity Metrics app](https://learn.microsoft.com/en-us/fabric/enterprise/metrics-app) · [Activator](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/data-activator/activator-introduction)
`
      },
      {
        id: 'errors', title: 'Identify and resolve errors: pipelines, dataflows, notebooks, RTI, T-SQL and shortcuts',
        body: `
**Method first:**

1. Find the failed run, in the Monitor hub or the item's own history.
2. Read the *first* error, not the last one in the chain.
3. Classify it: **permissions**, **connectivity or gateway**, **schema or data type**, **resources or capacity**, or **logic in the code**.
4. Fix it, then make the fix stick: add a retry, a validation step or an alert.

**Pipeline errors.** Open the run, select the failed activity and read its error (a code plus a message).

- Common causes: expired credentials, or a connection without access; the gateway is offline for an on-premises source; the source schema changed so column mapping fails; a dynamic expression evaluated to null or the wrong type; a timeout.
- Fixes: update the connection; set **retry** and **timeout** on the activity; guard expressions with \`?\` and \`coalesce()\`; add a **Fail** activity with a clear message.

**Dataflow Gen2 errors.** The refresh history shows which query or table failed.

- Usual suspects: a type conversion error in a column (an "abc" in a numeric column); a destination schema mismatch (a new column or a changed type); gateway or credential problems; staging problems; timeouts on very large queries.
- Fixes: set column types early in the query; use the *replace errors* or *keep errors* steps to isolate bad rows; check the destination's column mapping; move very large volumes to a notebook.

**Notebook errors:**

- \`AnalysisException\`, "table or column not found": usually the wrong default lakehouse is attached, or the schema changed.
- \`Py4JJavaError\`: a wrapper around a Java error. Scroll down to "Caused by" for the real cause.
- **Out of memory**, either on the driver (from \`collect()\`, \`toPandas()\` or an oversized broadcast) or on executors (from *skew*, where one key holds most of the data).
- Library conflicts: pin library versions in an environment.
- A session can't start because the capacity is busy. Spark returns an HTTP 430 "too many requests for capacity" error. Retry later, queue the job, or scale the capacity.

Use the Spark UI to find the slow or failing stage.

**Eventhouse errors:**

- Ingestion mapping or format errors, such as a JSON path that doesn't match or a wrong data type. Find them with \`.show ingestion failures\`.
- Permission errors: the user needs an ingestor or admin role on the database.
- Results truncated by the default query limits: aggregate or use \`take\` rather than just switching truncation off.
- Timeouts on unfiltered scans: put \`where Timestamp > ago(...)\` near the start of the query.

**Eventstream errors:**

- Source authorization failures, such as a wrong Event Hubs access key or a consumer group already used by another reader.
- A format or schema mismatch with the destination table.
- A destination that was paused or deleted.
- A throughput setting too low for the event rate.

Check each node's status, data preview and runtime logs.

**T-SQL errors:**

- Syntax the Fabric warehouse doesn't support: triggers, recursive queries, \`SET TRANSACTION ISOLATION LEVEL\`.
- DML sent to a **SQL analytics endpoint**, which is read-only.
- **Write-write conflicts** under snapshot isolation, when two transactions update the same table at once. Retry with backoff and keep explicit transactions short.
- Data type issues: lakehouse strings arrive as \`varchar(8000)\`; implicit conversions in joins.
- Stale metadata: new lakehouse tables can take a while to appear in the SQL endpoint. A pipeline can run the **Refresh SQL analytics endpoint** activity.

**OneLake shortcut errors:**

- The target was moved, renamed or deleted, so the shortcut is broken.
- The user lacks permission on the *target*, because OneLake shortcuts use the caller's identity.
- External shortcuts have expired or wrong connection credentials.
- A shortcut under Tables points at non-Delta data, so it shows up as *Unidentified*.
- Reads across regions or clouds are slow.

Fix the target path or permissions, or recreate the shortcut.

**Exam trap:** a pipeline that "succeeds" but loads 0 rows isn't an error to Fabric. Add validation, such as an If Condition on \`rowsCopied\`, so silent failures become loud.

**Learn more:** [Pipeline runs](https://learn.microsoft.com/en-us/fabric/data-factory/pipeline-runs) · [NotebookUtils](https://learn.microsoft.com/en-us/fabric/data-engineering/notebook-utilities) · [Shortcuts](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts)
`
      },
      {
        id: 'optimize-lakehouse-spark', title: 'Optimize lakehouse tables and Spark performance',
        body: `
**Why lakehouse tables slow down.** Streaming, frequent appends and \`MERGE\` leave many small Parquet files, and every file costs an open and a metadata read. Deleted and updated rows linger in old files or in *deletion vectors* (side files that mark rows as deleted).

**Table tools** ([V-Order and OPTIMIZE](https://learn.microsoft.com/en-us/fabric/data-engineering/delta-optimization-and-v-order)):

- **OPTIMIZE** compacts small files into larger ones (bin-compaction).
- **V-Order** is a Fabric write-time layout for Parquet: sorting, row-group distribution, encoding and compression. It speeds up reads in every Fabric engine (Direct Lake, the SQL endpoint, Spark), and the files stay standard Parquet. The cost is slower writes, about 15% on average according to Microsoft. **As of late 2026, new workspaces default to the \`writeHeavy\` resource profile, in which V-Order is off for Spark writes.** Turn it on for read-heavy tables. Warehouses have V-Order on by default.
- **Z-Order** (\`OPTIMIZE ... ZORDER BY (col)\`) stores rows with similar values of a high-cardinality filter column together, so queries can skip whole files. It works alongside V-Order.
- **Optimized write** makes Spark merge or split partitions before writing, so it writes fewer, larger files.
- **VACUUM** deletes unreferenced files older than the retention period (default 7 days). A shorter retention breaks time travel and can hurt concurrent readers, so Fabric refuses it unless you turn off a safety check.
- **Partitioning** (\`partitionBy\`) on a low-cardinality column used in filters, such as year or date, lets queries skip partitions. Over-partitioning creates tiny files.

\`\`\`sql
-- Spark SQL in a Fabric notebook (not runnable in SQLite)
OPTIMIZE silver.orders;                                 -- compaction
OPTIMIZE silver.orders ZORDER BY (customer_id) VORDER;  -- compaction + Z-Order + V-Order
VACUUM silver.orders RETAIN 168 HOURS;                  -- 7 days
ALTER TABLE gold.sales SET TBLPROPERTIES ('delta.parquet.vorder.enabled' = 'true');
\`\`\`

\`\`\`py
# PySpark: session-level settings
spark.conf.set("spark.sql.parquet.vorder.default", "true")             # V-Order for this session's writes
spark.conf.set("spark.databricks.delta.optimizeWrite.enabled", "true")
spark.conf.set("spark.fabric.resourceProfile", "readHeavyForSpark")    # or readHeavyForPBI / writeHeavy
\`\`\`

You can also run OPTIMIZE (with V-Order) and VACUUM without code: right-click a table and choose **Maintenance**, or use the pipeline **Lakehouse Maintenance** activity (preview). These runs appear in the Monitor hub as *TableMaintenance*.

**Spark performance** ([Spark compute](https://learn.microsoft.com/en-us/fabric/data-engineering/spark-compute)):

- Use the **starter pool** for fast session starts. Use a custom pool only when you need a different node size or limits.
- **High concurrency mode** shares one session across notebooks and pipeline runs, saving start-up time and CUs.
- The **[native execution engine](https://learn.microsoft.com/en-us/fabric/data-engineering/native-execution-engine-overview)** runs supported operators in vectorized C++ (built on Velox and Apache Gluten). Turn it on in the environment's Acceleration tab or with \`spark.native.enabled\`. Unsupported operators fall back to normal Spark automatically. It doesn't support Structured Streaming.
- **Resource profiles** apply tested setting bundles: \`writeHeavy\` (the default), \`readHeavyForSpark\`, \`readHeavyForPBI\` and \`custom\`.
- In your code: filter rows and select columns early, **broadcast** small dimension tables, fix **skew** with salting or Spark's adaptive skew-join handling, prefer built-in functions to Python UDFs, cache only what you reuse, and avoid \`collect()\`.
- Runtimes: Fabric Runtime 2.0 (Spark 4.1) is current as of late 2026. Runtime 1.3 (Spark 3.5) has an announced end of support.

**Exam trap:** "Direct Lake reports on a lakehouse table are slow. Spark writes the table every hour, in a new workspace." The fix is to enable V-Order (with \`readHeavyForPBI\` or the table property) and compact with OPTIMIZE. Don't partition by a high-cardinality ID.

**Learn more:** [V-Order and OPTIMIZE](https://learn.microsoft.com/en-us/fabric/data-engineering/delta-optimization-and-v-order) · [Table maintenance](https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-table-maintenance) · [Resource profiles](https://learn.microsoft.com/en-us/fabric/data-engineering/configure-resource-profile-configurations)
`
      },
      {
        id: 'optimize-warehouse-rti', title: 'Optimize warehouses, pipelines, eventstreams, eventhouses and queries',
        body: `
**Warehouse** ([performance guidelines](https://learn.microsoft.com/en-us/fabric/data-warehouse/guidelines-warehouse-performance)):

- The engine manages files for you, with automatic compaction, checkpointing and statistics. You can still run \`CREATE STATISTICS\` and \`UPDATE STATISTICS\` on single columns.
- **Right-size data types:** \`varchar(100)\` rather than \`varchar(max)\`; integers rather than \`decimal(18,0)\`; dates as \`date\`; matching types on both sides of a join; \`NOT NULL\` where possible.
- **Batch your writes:** avoid *trickle* single-row \`INSERT\`, \`UPDATE\` and \`DELETE\` statements, since each one creates small Parquet files. Load with \`COPY INTO\`, CTAS or \`INSERT ... SELECT\`, and aim for source files of 100 MB to 1 GB.
- **Data clustering** (preview as of late 2026): \`CREATE TABLE ... WITH (CLUSTER BY (col1, col2))\` on 1 to 4 columns stores similar rows together, so filters on medium- or high-cardinality columns skip files. You can only define it when creating the table.
- **Zero-copy clones** (\`CREATE TABLE dbo.Sales_dev AS CLONE OF dbo.Sales;\`) copy only metadata, and they carry the table's RLS, CLS and DDM.
- **Cold cache:** the first run of a query can be slow while data loads from OneLake. Check \`data_scanned_remote_storage_mb\` in query insights before judging performance.
- Don't disable V-Order on a warehouse unless it's write-only staging. Once disabled, it can't be turned back on.

**Pipelines:**

- Run independent activities in parallel. Set ForEach to non-sequential with a sensible batch count.
- In the Copy activity, tune parallelism, use partitioned reads for big sources, and turn on staging where the connector needs it.
- Prefer one set-based copy and incremental loads over many tiny runs.
- Push heavy transformations into the engine that holds the data: T-SQL in the warehouse, Spark in the lakehouse. Avoid row-by-row loops with Lookup and ForEach.
- Give Notebook activities a shared high-concurrency session (a session tag) to cut Spark start-up time.

**Eventstream:**

- Choose the *event throughput* level (Low, Medium or High) that matches the incoming rate.
- For Event Hubs sources, make sure there are enough partitions. With fewer than 4 partitions, the partition count limits throughput whatever level you choose.
- Filter and drop fields early to shrink payloads, and use derived streams so the same work isn't repeated.

**Eventhouse:**

- Set the **caching policy** (the hot cache on SSD) to cover the period most queries read. Set the **retention policy** to delete old data; the default in Fabric KQL databases is 3,650 days.
- Use **materialized views** for repeated aggregations, and **update policies** to parse data once at ingestion instead of in every query.
- Query hygiene: filter on time first; \`project\` only the columns you need; use \`has\` (indexed term search) instead of \`contains\`; \`summarize\` before \`join\`; put the smaller table on the left of a \`join\`; use \`lookup\` for dimension enrichment.

\`\`\`
// KQL management commands
.alter table Telemetry policy caching hot = 30d
.alter-merge table Telemetry policy retention softdelete = 365d
\`\`\`

**Query performance in any engine:**

- Read less: filters, column pruning, file and partition skipping.
- Move less: broadcast small tables, aggregate before joining.
- Compute less: materialize repeated aggregates, avoid UDFs.
- Measure with each engine's own tool: the Spark UI, query insights and query plans, or KQL query statistics.

**Exam trap:** "Eventhouse queries over the last 7 days are slow, and the hot cache is set to 1 day." Extend the caching policy to cover 7 days, which costs more SSD storage, before reaching for a bigger capacity.

**Learn more:** [Warehouse performance guidelines](https://learn.microsoft.com/en-us/fabric/data-warehouse/guidelines-warehouse-performance) · [Caching policy](https://learn.microsoft.com/en-us/kusto/management/cache-policy) · [Eventstream settings](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/configure-settings)
`
      }
    ],
    quiz: [
      { kind: "concept", q: "What does the SQL analytics endpoint of a lakehouse let you do?", choices: ["Query lakehouse Delta tables with T-SQL and create views, functions and security, but not modify table data", "Run INSERT, UPDATE and DELETE against lakehouse tables", "Run PySpark code through a SQL connection", "Replicate the lakehouse into a warehouse"], answer: 0, explain: "The endpoint is read-only for table data. Writes go through Spark, or you use a warehouse." },
      { kind: "concept", q: "Which statement about V-Order is correct as of late 2026?", choices: ["It is a write-time Parquet optimization that speeds up reads; new workspaces default to the writeHeavy profile, where it is off for Spark writes", "It is a proprietary format that only Fabric can read", "It is applied by VACUUM", "It makes writes faster and reads slower"], answer: 0, explain: "V-Order files stay standard Parquet. It costs about 15% on writes and helps reads. New workspaces use writeHeavy with spark.sql.parquet.vorder.default=false." },
      { kind: "pattern", q: "A DAG in an Apache Airflow job must start exactly on schedule every night in production. Which pool should you choose?", choices: ["A custom pool, which is always on", "A starter pool", "A Spark starter pool", "A high concurrency session"], answer: 0, explain: "Starter Airflow pools shut down after about 20 idle minutes and have a cold start of a few minutes. Custom pools stay on." },
      { kind: "concept", q: "What does a Fabric deployment pipeline copy from Dev to Test?", choices: ["Item definitions (metadata), overwriting paired items", "Item definitions and all table data", "Only Git commits", "Only semantic models"], answer: 0, explain: "Deployment pipelines move content definitions, not data. The data has to be loaded in each stage." },
      { kind: "bug", q: "You masked Email with email(), but when you query the table as the workspace owner you still see full addresses. Why?", choices: ["Admin, Member and Contributor roles hold CONTROL, which includes UNMASK", "DDM only works in Spark", "The mask needs a security policy", "email() only masks varchar(max) columns"], answer: 0, explain: "Privileged roles always see unmasked data. Test with a Viewer or a user with only SELECT." },
      { kind: "concept", q: "Who do OneLake security roles restrict?", choices: ["Users with the Viewer role or with item Read permission", "Workspace Admins", "Workspace Contributors", "Everyone, including Admins"], answer: 0, explain: "Admins, Members and Contributors already have full data access, so OneLake security roles don't affect them." },
      { kind: "pattern", q: "How should an incremental load set the new watermark?", choices: ["To the maximum change value actually loaded in this run", "To the current time when the load finishes", "To the current time when the load starts", "To the minimum value loaded"], answer: 0, explain: "Using the clock can skip rows that commit during the load. The max loaded value is safe and lets reruns stay correct." },
      { kind: "concept", q: "In SCD Type 2, what happens when a tracked attribute changes?", choices: ["The current row is closed and a new row with a new surrogate key is inserted", "The attribute is overwritten in place", "The fact rows are updated to the new value", "The dimension is reloaded fully"], answer: 0, explain: "Type 2 keeps history: old facts keep the old key, new facts get the new version's key." },
      { kind: "pattern", q: "You need to query Delta data in OneLake from KQL with near-ingested performance, without building ingestion. What do you use?", choices: ["A OneLake shortcut with query acceleration", "A native table with an update policy", "A standard OneLake shortcut", "A materialized view over external_table()"], answer: 0, explain: "Query acceleration indexes and caches the Hot period of the shortcut. Materialized views aren't supported on external tables." },
      { kind: "concept", q: "Which window type lets one event appear in more than one window?", choices: ["Hopping", "Tumbling", "Snapshot", "None of them"], answer: 0, explain: "Hopping windows overlap when the hop is shorter than the size. Tumbling windows never overlap." },
      { kind: "bug", q: "A streaming aggregation in Spark keeps using more memory until it fails. What is the most likely missing piece?", choices: ["A watermark (withWatermark) so old window state can be dropped", "A checkpoint location", "A larger trigger interval", "OPTIMIZE on the sink table"], answer: 0, explain: "Without a watermark, Spark must keep the state of every window forever, waiting for late data." },
      { kind: "concept", q: "Where do you find who deleted a warehouse yesterday?", choices: ["The Microsoft Purview unified audit log", "The Monitor hub", "The Capacity Metrics app", "Query insights"], answer: 0, explain: "Admin and user activity is audited in Purview. The Monitor hub shows job runs, and the metrics app shows compute." },
      { kind: "bug", q: "A KQL query on an eventhouse returns nothing for status == 'ERROR', but the data contains 'error'. Why?", choices: ["== on strings is case-sensitive in KQL; use =~", "KQL can't filter strings", "The caching policy hides old rows", "The update policy changed the column"], answer: 0, explain: "KQL string equality is case-sensitive. =~ compares case-insensitively." },
      { kind: "pattern", q: "Several notebooks in a pipeline each wait minutes for Spark to start. What reduces the start-up time and CU use most directly?", choices: ["Run them in a shared high-concurrency session, or orchestrate them with runMultiple in one session", "Switch to a custom pool with bigger nodes", "Turn on V-Order", "Add retries to each Notebook activity"], answer: 0, explain: "Sharing one session avoids repeated session starts. A custom pool usually starts more slowly than the starter pool." }
    ],
    cards: [
      { id: "onelake", front: "What is OneLake?", back: "The single tenant-wide data lake under all Fabric items, built on ADLS Gen2. Its hierarchy is workspace > item > folders." },
      { id: "delta", front: "What makes a Delta table?", back: "Parquet data files plus a _delta_log of JSON commits. This gives ACID writes, MERGE, schema enforcement and time travel." },
      { id: "fsku", front: "What is an F SKU?", back: "A Fabric capacity bought through Azure and measured in capacity units (F2 = 2 CUs). Billed per second and can be paused. F64+ lets free-license viewers see Power BI content." },
      { id: "stores", front: "Lakehouse vs warehouse vs eventhouse in one line each?", back: "Lakehouse: Spark plus files and tables. Warehouse: full T-SQL with transactions. Eventhouse: KQL over high-volume events, queried within seconds." },
      { id: "sql-endpoint", front: "Can you INSERT through a lakehouse SQL analytics endpoint?", back: "No. It's read-only for data (views, functions and security are allowed). Write with Spark, or use a warehouse." },
      { id: "starter-pool", front: "Starter pool vs custom Spark pool?", back: "Starter: pre-warmed, sessions start in seconds. Custom: choose node size and autoscale, but sessions take minutes to start." },
      { id: "git", front: "What does Fabric Git integration store?", back: "Item definitions (code, JSON, schema) for one workspace on one branch, in Azure DevOps or GitHub. Never table data." },
      { id: "deploy-pipeline", front: "Deployment pipeline basics?", back: "2-10 stages, each a workspace. Deploying overwrites paired items. Per-stage values come from deployment rules or a variable library." },
      { id: "item-perms", front: "Read vs ReadData vs ReadAll?", back: "Read: connect and see metadata. ReadData: query through the SQL endpoint. ReadAll: read the OneLake files (for example from Spark)." },
      { id: "defaultreader", front: "What is the DefaultReader role?", back: "The default OneLake security role on a lakehouse, giving all ReadAll holders access to all its data. Edit or delete it to restrict access." },
      { id: "rls-cls-ddm", front: "RLS vs CLS vs DDM?", back: "RLS filters rows silently. CLS blocks columns (the query errors). DDM shows masked values; holders of UNMASK or CONTROL see the real ones." },
      { id: "endorse", front: "What are the three endorsement levels?", back: "Promoted (any writer), Certified (authorized certifiers only), Master data (the authoritative core data item)." },
      { id: "tool-choice", front: "Dataflow Gen2 vs pipeline vs notebook?", back: "Dataflow Gen2: low-code shaping. Pipeline: orchestration and bulk copy. Notebook: code-heavy, large-scale transforms." },
      { id: "exitvalue", front: "How does a pipeline read a notebook's result?", back: "The notebook calls notebookutils.notebook.exit('value'); the pipeline reads @activity('Name').output.result.exitValue." },
      { id: "trigger-file", front: "How do you get the triggering file name in a pipeline?", back: "@pipeline()?.TriggerEvent?.FileName (the ? guards against nulls in manual runs)." },
      { id: "watermark", front: "What is a watermark load?", back: "Load rows where change_col > the stored last value, upsert them, then store the max value actually loaded." },
      { id: "scd2", front: "What is SCD Type 2?", back: "Close the current row (valid_to, is_current = 0) and insert a new row with a new surrogate key. Facts keep the old key." },
      { id: "late-dim", front: "How do you handle a fact that arrives before its dimension row?", back: "LEFT JOIN and map it to an unknown member (-1), or insert an inferred member and update it later." },
      { id: "shortcut-auth", front: "Whose identity does a OneLake-to-OneLake shortcut use?", back: "The caller's own identity, checked against the target's permissions. External shortcuts use the connection's credentials." },
      { id: "mirroring", front: "What is mirroring?", back: "Near-real-time replication of a source database into OneLake Delta tables, with a read-only SQL endpoint. Replication compute is free." },
      { id: "qa", front: "What is query acceleration?", back: "An eventhouse policy that indexes and caches the Hot period of a OneLake shortcut for near-native KQL speed. Still no update policies or materialized views on it." },
      { id: "windows", front: "The five window types?", back: "Tumbling (no overlap), hopping (overlapping), sliding (on change), session (gap-based), snapshot (same timestamp)." },
      { id: "optimize-vacuum", front: "OPTIMIZE vs VACUUM?", back: "OPTIMIZE compacts small files (optionally with V-Order or Z-Order). VACUUM deletes unreferenced files older than the retention period (default 7 days)." },
      { id: "kql-cache", front: "What do the eventhouse caching and retention policies control?", back: "Caching: how many days stay in the SSD hot cache (fast queries). Retention: when data is deleted." }
    ],
    related: { label: 'Data engineering track', href: '#/cs/data-engineering', note: 'General pipeline, modeling and orchestration concepts behind the Fabric specifics. Also see the Spark and Streaming tracks.' },
    exam: {
      code: 'DP-700',
      name: 'Microsoft Certified: Fabric Data Engineer Associate',
      provider: 'Microsoft',
      officialUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-700',
      asOf: '2026-12-15',
      format: '100 minutes, proctored; may include interactive components. Number of questions not published (check the official page). Passing score: 700 or greater. Price varies by country (check the official page). Languages: English, Japanese, Chinese (Simplified), Chinese (Traditional), German, French, Italian, Korean, Spanish, Portuguese (Brazil). Expires annually; renew free with an online assessment on Microsoft Learn. Skills measured as of October 19, 2026; no retirement notice as of 2026-12-15.',
      domains: [
        { id: 'implement', name: 'Implement and manage an analytics solution', weight: '30-35%', sections: ['exam-overview', 'fabric-foundations', 'workspace-settings', 'lifecycle', 'access-control', 'sql-security', 'governance', 'orchestration-choice', 'orchestration-patterns'] },
        { id: 'ingest', name: 'Ingest and transform data', weight: '30-35%', sections: ['loading-patterns', 'dimensional-loading', 'choose-store-tool', 'shortcuts-mirroring', 'transform-pyspark', 'transform-tsql-kql', 'streaming-choices', 'streaming-processing'] },
        { id: 'monitor', name: 'Monitor and optimize an analytics solution', weight: '30-35%', sections: ['monitoring', 'errors', 'optimize-lakehouse-spark', 'optimize-warehouse-rti'] }
      ],
      tips: [
        "Read the **official study guide** first and use its bullets as a checklist. Each bullet maps to a section here.",
        "The domains are weighted almost equally (30-35% each), so don't skip monitoring and optimization. Hands-on troubleshooting questions are common there.",
        "Every question has a **constraint**: least effort, lowest latency, no data copy, least privilege, lowest cost. Underline it, then eliminate the choices that break it.",
        "Learn the **writer rule**: Spark writes lakehouses, T-SQL writes warehouses, ingestion and KQL commands write eventhouses. The lakehouse SQL endpoint is read-only.",
        "Expect to **read** PySpark, T-SQL and KQL. Practise recognizing \`summarize ... by bin()\`, \`arg_max\`, \`MERGE\`, \`withWatermark\` and \`CREATE SECURITY POLICY\`.",
        "Security trap triad: Contributors bypass OneLake security roles; Admins, Members and Contributors see unmasked DDM data; SQL-level RLS doesn't protect files read from Spark.",
        "Know the renamed products (pipeline, Activator, NotebookUtils, Real-Time Intelligence, workspace type) so older blog posts don't confuse you.",
        "Use the **free official practice assessment** (aka.ms/DP700-PA, new experience) and the **exam sandbox** (aka.ms/examdemo) to get used to the interface.",
        "On exam day: answer everything (there is no penalty for guessing), flag long case studies and return to them, and budget time, because 100 minutes goes fast.",
        "Preview features can appear if they are commonly used, so skim the 'What's new' pages for Fabric, but don't memorize UI click paths."
      ],
      plan: [
        "**Week 1, foundations and Domain 1 (implement and manage).** Day 1: start the [Fabric trial](https://learn.microsoft.com/en-us/fabric/fundamentals/fabric-trial); read the exam overview and Fabric foundations sections; create a workspace, lakehouse, warehouse and eventhouse. Day 2: workspace settings (Spark pools, environment, domain, OneLake cache, Airflow pools). Day 3: connect the workspace to a GitHub repo, commit, branch out, and build a 3-stage deployment pipeline with a variable library. Day 4: security: workspace roles, sharing, OneLake security role with RLS; in the warehouse, write RLS, CLS and DDM and test as a second user. Day 5: governance: labels, endorsement, audit log search. Day 6: build a pipeline with parameters, Lookup, ForEach and a Notebook activity reading an exitValue; add a schedule and a storage event trigger. Day 7: practice questions for Domain 1 and review mistakes.",
        "**Week 2, Domain 2 (ingest and transform).** Day 8: full vs incremental loads; build a watermark pipeline and a Copy job. Day 9: dimensional modeling; implement SCD Type 2 with MERGE in the warehouse and in a notebook. Day 10: shortcuts (OneLake plus one external) and a mirrored database (Azure SQL or open mirroring). Day 11: PySpark transforms: dedupe, fillna, joins, groupBy, Delta MERGE. Day 12: T-SQL (COPY INTO, CTAS, cross-database queries) and KQL (summarize, bin, arg_max, update policy). Day 13: eventstream from sample data to an eventhouse and a lakehouse with a Group by window; a materialized view; a shortcut with query acceleration; a Structured Streaming job. Day 14: practice questions for Domain 2.",
        "**Week 3, Domain 3 (monitor and optimize) and review.** Day 15: Monitor hub, refresh history, Spark UI, query insights, Capacity Metrics app; set Activator and pipeline failure alerts. Day 16: break things on purpose (wrong column type in a Dataflow, missing table in a notebook, bad shortcut target, DML on a SQL endpoint) and fix them. Day 17: OPTIMIZE, V-Order, Z-Order, VACUUM, resource profiles, native execution engine. Day 18: warehouse tuning (types, batching, clustering, clones), eventhouse caching and retention, eventstream throughput. Day 19: the full practice exam in this guide under a 100-minute timer. Day 20: the official practice assessment; reread the sections behind every miss. Day 21: light review of cards and traps, then rest."
      ],
      labs: [
        "**Fabric trial capacity (free, 60 days):** [start a trial](https://learn.microsoft.com/en-us/fabric/fundamentals/fabric-trial). It is F4 or F64 sized, includes all Fabric workloads, and has 1 TB of OneLake storage. Copilot and some AI features aren't included. Trials aren't guaranteed for every tenant; if you're blocked, Microsoft points learners to an Azure free account or Azure for Students with a small pay-as-you-go F capacity that you pause when idle.",
        "**Microsoft Learn learning paths with hands-on exercises:** [Get started with Microsoft Fabric](https://learn.microsoft.com/en-us/training/paths/get-started-fabric/) · [Ingest data with Microsoft Fabric](https://learn.microsoft.com/en-us/training/paths/ingest-data-with-microsoft-fabric/) · [Implement a Lakehouse with Microsoft Fabric](https://learn.microsoft.com/en-us/training/paths/implement-lakehouse-microsoft-fabric/) · [Implement a data warehouse with Microsoft Fabric](https://learn.microsoft.com/en-us/training/paths/work-with-data-warehouses-using-microsoft-fabric/) · [Implement Real-Time Intelligence with Microsoft Fabric](https://learn.microsoft.com/en-us/training/paths/explore-real-time-analytics-microsoft-fabric/) · [Design and transform analytics data](https://learn.microsoft.com/en-us/training/paths/design-transform-analytics-data/). The exercises run in your own Fabric trial.",
        "**Official course outline:** [DP-700T00 Implement data engineering solutions using Microsoft Fabric](https://learn.microsoft.com/en-us/training/courses/dp-700t00) (a 4-day instructor-led course; the self-paced paths cover the same material for free).",
        "**Microsoft Applied Skills:** [Implement a Real-Time Intelligence solution with Microsoft Fabric](https://learn.microsoft.com/en-us/credentials/applied-skills/implement-a-real-time-intelligence-solution-with-microsoft-fabric) is a lab-based assessment in a provided environment, and good RTI practice. The lakehouse Applied Skill was retired on 2026-01-30, but its learning path is still useful.",
        "**Official practice assessment and exam sandbox:** the practice assessment is free (new experience at aka.ms/DP700-PA; the legacy one is no longer updated), and the [exam sandbox](https://aka.ms/examdemo) shows the question types.",
        "**Tutorials to rebuild end to end:** [Lakehouse tutorial](https://learn.microsoft.com/en-us/fabric/data-engineering/tutorial-lakehouse-introduction) · [End-to-end pipeline tutorial](https://learn.microsoft.com/en-us/fabric/data-factory/tutorial-end-to-end-pipeline)."
      ]
    },
    practice: [
      { domain: "implement", q: "After a workspace admin created a custom Spark pool and made it the default, notebook sessions take several minutes to start. Users want sessions to start in seconds, and the workload doesn't need special node sizes. What should you do?", choices: ["Set the workspace default pool back to the starter pool", "Enable high concurrency mode only", "Increase the custom pool's maximum nodes", "Turn on the native execution engine"], answer: 0, explain: "Starter pools are pre-warmed and start in seconds; custom pools start in minutes. High concurrency helps only when sessions are shared, and doesn't fix the cold start of the first session. More nodes don't speed up start-up. The native engine speeds execution, not session start." },
      { domain: "implement", q: "Twelve notebooks in a workspace must use the same pinned versions of three Python libraries and the same Spark properties. The setup should need the least per-notebook effort. What should you do?", choices: ["Create an environment with the libraries and properties and set it as the workspace default environment", "Add %pip install cells to every notebook", "Create a custom Spark pool for each notebook", "Upload the wheel files to the lakehouse Files folder"], answer: 0, explain: "An environment bundles the runtime, libraries and Spark properties, and can be the workspace default. %pip in every notebook is repetitive and slows sessions. Pools set compute, not libraries. Files alone don't install anything." },
      { domain: "implement", q: "A production Apache Airflow job must start its DAG runs on time at 02:00 every night, with no cold-start delay. Which configuration meets this?", choices: ["Use a custom Apache Airflow pool", "Use the starter Apache Airflow pool", "Schedule the DAG from a pipeline instead", "Increase the Spark session timeout"], answer: 0, explain: "Custom Airflow pools stay on, so runs start right away. Starter pools shut down after about 20 minutes of inactivity and take a few minutes to start again. A pipeline schedule doesn't remove the Airflow cold start. The Spark timeout has nothing to do with Airflow." },
      { domain: "implement", q: "The Finance team's workspace admin must assign their workspace to the Finance domain without involving a Fabric admin each time. Which combination is required?", choices: ["The user is a domain contributor for Finance and has the Admin role on the workspace", "The user has the Member role on the workspace", "The user is a domain admin of any domain", "The user has Contributor permission on the capacity"], answer: 0, explain: "Domain contributors assign workspaces that they administer, from the workspace settings. Member isn't enough. Being admin of a different domain doesn't help. Capacity permissions don't control domain assignment." },
      { domain: "implement", q: "A lakehouse reads the same files from an Amazon S3 shortcut many times a day, and egress costs are high. What should you configure?", choices: ["Enable the shortcut cache in the workspace OneLake settings", "Convert the S3 shortcut to a OneLake shortcut", "Enable V-Order on the lakehouse", "Turn on OneLake diagnostics"], answer: 0, explain: "The workspace shortcut cache serves repeated reads from cache instead of S3. A OneLake shortcut can't point at S3 data. V-Order changes the file layout of written tables, not remote reads. Diagnostics logs access but doesn't reduce it." },
      { domain: "implement", q: "Developers need a history of every notebook change, code review before changes reach the shared workspace, and the ability to roll back. What should you implement?", choices: ["Git integration with a feature branch and pull requests", "A deployment pipeline with three stages", "Item endorsement", "Workspace monitoring"], answer: 0, explain: "Git keeps history, supports pull request review, and lets you revert. Deployment pipelines promote content between stages but aren't version history. Endorsement and monitoring don't version code." },
      { domain: "implement", q: "After deploying from Dev to Test with a deployment pipeline, the Test notebooks must read the Test lakehouse instead of the Dev lakehouse, without editing each notebook. What should you use?", choices: ["A variable library (or deployment rules) with a value set for each stage", "Branch out to a new workspace", "Rename the Test lakehouse to match Dev", "Commit the Test workspace to Git"], answer: 0, explain: "Variable libraries and deployment rules set values per stage. Branch out is for feature isolation. Renaming items doesn't change which item a notebook is bound to. Git doesn't change stage configuration." },
      { domain: "implement", q: "Warehouse schema changes must be reviewed in pull requests and deployed to Test and Prod by Azure DevOps pipelines. Which approach fits best?", choices: ["Manage the warehouse as a SQL database project, build a dacpac, and deploy with SqlPackage", "Export the tables to CSV and import them in each stage", "Use a Dataflow Gen2 to recreate the tables", "Use mirroring from Dev to Prod"], answer: 0, explain: "Database projects are the code-first, CI/CD-friendly way to manage warehouse schemas. CSV export copies data, not schema changes. Dataflows aren't schema deployment tools. Mirroring replicates source databases into Fabric, not schema between stages." },
      { domain: "implement", q: "An analyst must query one lakehouse's tables with T-SQL only. They must not see the other items in the workspace or read the files from Spark. What should you grant?", choices: ["Share the lakehouse with Read and ReadData, and no workspace role", "The Viewer role on the workspace", "The Contributor role on the workspace", "Share the lakehouse with Read and ReadAll"], answer: 0, explain: "Item sharing limits visibility to that item, and ReadData allows SQL queries. A Viewer sees every item in the workspace. Contributor is far too broad. ReadAll grants file access from Spark, which was forbidden." },
      { domain: "implement", q: "Users with the Viewer role must read only the Files/hr/public folder of a lakehouse. A Contributor in the same workspace complains that the restriction doesn't apply to them. What explains this?", choices: ["OneLake security roles restrict Viewers and Read users; Contributors already have full data access", "OneLake security only works on Tables, not Files", "The DefaultReader role overrides all custom roles for everyone", "Folder security needs a sensitivity label"], answer: 0, explain: "Admins, Members and Contributors aren't limited by OneLake security roles, so restricting them means a lower role. Folder-level roles are supported. DefaultReader applies to ReadAll holders, not Contributors. Labels don't grant or deny access." },
      { domain: "implement", q: "Support agents need to see customer email addresses in the form aXXX@XXXX.com, while the fraud team sees full addresses. The data must not change. What do you implement in the warehouse?", choices: ["Dynamic data masking with email() and GRANT UNMASK to the fraud team", "Column-level security denying SELECT on Email to support", "A view that replaces Email with a hashed value for everyone", "Row-level security on Email"], answer: 0, explain: "DDM changes only query results and supports exceptions through UNMASK. CLS would make support's queries fail instead of showing a masked value. A hashing view hides the address from the fraud team too. RLS filters rows, not column values." },
      { domain: "implement", q: "Each salesperson must see only their own rows in dbo.Sales when querying the warehouse from any tool. Which T-SQL feature do you use?", choices: ["An inline table-valued predicate function plus CREATE SECURITY POLICY with a FILTER PREDICATE", "GRANT SELECT on a subset of columns", "Dynamic data masking with partial()", "A sensitivity label on the table"], answer: 0, explain: "RLS is implemented with a predicate function and a security policy. Column grants are CLS. DDM disguises values but doesn't remove rows. Labels classify data without filtering it." },
      { domain: "implement", q: "Contractors must get an error if they try to select the Salary column of dbo.Employee, but they may query the other columns. What should you do?", choices: ["GRANT SELECT only on the allowed columns of dbo.Employee to the contractors (column-level security)", "Mask Salary with default()", "Create an RLS policy on Salary", "Deny SELECT on the whole table"], answer: 0, explain: "CLS makes queries on ungranted columns fail. Masking would return zeros without an error. RLS filters rows. Denying the whole table blocks the allowed columns too." },
      { domain: "implement", q: "Management asks who deleted a production warehouse late yesterday. Where do you look?", choices: ["The Microsoft Purview unified audit log (or the Fabric activity events API)", "The Monitor hub", "Warehouse query insights", "The Capacity Metrics app"], answer: 0, explain: "Item deletion is a user activity recorded in the audit log. The Monitor hub shows job runs. Query insights shows queries on an existing warehouse. The metrics app shows compute consumption." },
      { domain: "implement", q: "The data governance team wants only a few designated experts to mark lakehouses as officially approved and trustworthy for company-wide use. Which feature fits?", choices: ["Certified endorsement with authorized certifiers", "Promoted endorsement", "A Highly Confidential sensitivity label", "Assigning the lakehouses to a domain"], answer: 0, explain: "Certification is limited to authorized certifiers and signals quality. Anyone with write access can promote. Labels describe sensitivity, not quality. Domains group items for discovery but don't certify them." },
      { domain: "implement", q: "A pipeline must start as soon as a CSV file is created in a lakehouse's Files/landing folder, with minimal delay and without wasted runs. What should you configure?", choices: ["A storage (OneLake file) event trigger filtered to the landing folder", "A schedule every minute that uses Get Metadata to check for files", "A Dataflow Gen2 with incremental refresh", "A notebook running an infinite loop"], answer: 0, explain: "Event triggers fire when the file arrives. Polling schedules add delay and waste runs. Incremental refresh is a Dataflow loading feature, not a trigger. Infinite notebook loops burn capacity." },
      { domain: "implement", q: "Business analysts who know Power Query, but no Python, must maintain the logic that cleans a moderate-size customer file and writes it to a warehouse. Which item should they use?", choices: ["Dataflow Gen2", "A notebook", "A Spark job definition", "An Apache Airflow job"], answer: 0, explain: "Dataflow Gen2 is low-code Power Query with warehouse destinations. Notebooks, Spark job definitions and Airflow all need code." },
      { domain: "implement", q: "A Notebook activity is followed by an If Condition that must test the row count the notebook calculated. The notebook ends with notebookutils.notebook.exit(str(rows)). Which expression reads the value?", choices: ["@activity('Run notebook').output.result.exitValue", "@pipeline().parameters.rows", "@variables('exitValue')", "@activity('Run notebook').output.rowsCopied"], answer: 0, explain: "The exit string is exposed as output.result.exitValue. Pipeline parameters are inputs. A variable would need a Set variable activity first. rowsCopied is a Copy activity output, not a notebook output." },

      { domain: "ingest", q: "A nightly incremental load reads rows where modified_at > @watermark from a busy OLTP source. Which value should the pipeline store as the next watermark?", choices: ["The maximum modified_at among the rows loaded in this run", "utcNow() at the end of the run", "utcNow() at the start of the run", "The minimum modified_at loaded"], answer: 0, explain: "The max loaded value never skips rows. Clock values can skip transactions that commit during the load, with timestamps earlier than the clock reading. The minimum value would reload almost everything." },
      { domain: "ingest", q: "A 5,000-row product table has no modified date, no CDC and no row versioning, and changes a few times a week. What is the simplest reliable load?", choices: ["A full load (overwrite) each run", "An incremental watermark load on ProductID", "Mirroring the table", "A hash compare on every column every minute"], answer: 0, explain: "Small tables with no change marker are cheap and safe to reload fully. ProductID doesn't capture updates. Mirroring might work for supported sources, but it's more setup than a tiny table needs. Constant hashing is overkill." },
      { domain: "ingest", q: "An incremental load must also remove rows that were hard-deleted in an Azure SQL Database source, with near-real-time latency and minimal development. What should you use?", choices: ["Mirroring for Azure SQL Database", "A watermark load on modified_at", "A Copy activity in append mode", "A OneLake shortcut to the database"], answer: 0, explain: "Mirroring replicates changes, including deletes, in near real time. Watermark loads never see deleted rows. Append mode only adds rows. Shortcuts point to storage locations, not to SQL databases." },
      { domain: "ingest", q: "A customer moves from Tempe to Phoenix, and reports must keep showing past sales under Tempe. How should DimCustomer handle the change?", choices: ["SCD Type 2: close the current row and insert a new row with a new surrogate key", "SCD Type 1: overwrite the city", "Update the city on past fact rows", "Delete and re-insert the customer with the same surrogate key"], answer: 0, explain: "Type 2 preserves history through versioned rows. Type 1 loses history. Facts shouldn't store attributes. Reusing the key on a re-inserted row overwrites history." },
      { domain: "ingest", q: "During the fact load, some orders reference customer IDs that aren't in DimCustomer yet. The orders must not be lost. What should the load do?", choices: ["LEFT JOIN to the dimension and assign an unknown or inferred member key, then fix it when the customer arrives", "INNER JOIN and skip unmatched orders", "Fail the pipeline until the customer exists", "Store the business key in the fact instead of a surrogate key"], answer: 0, explain: "Unknown or inferred members keep the facts and allow a later fix. An INNER JOIN drops them silently. Failing blocks every other order. Business keys in facts break SCD2 lookups." },
      { domain: "ingest", q: "A team of SQL Server developers needs multi-table transactions, stored procedures and a star schema for Power BI. They don't use Spark. Which store should hold the gold layer?", choices: ["A Fabric warehouse", "A lakehouse", "An eventhouse", "A semantic model only"], answer: 0, explain: "Warehouses provide full T-SQL with transactions. A lakehouse's SQL endpoint is read-only. Eventhouses target event analytics. A semantic model is the BI layer, not a store you load with ETL." },
      { domain: "ingest", q: "Millions of IoT readings per minute must be queryable by time window within seconds of arrival, with automatic retention after 90 days. Which store fits best?", choices: ["An eventhouse (KQL database) with a retention policy", "A warehouse", "A lakehouse Files folder", "A SQL database in Fabric"], answer: 0, explain: "Eventhouses are built for high-volume, time-based, low-latency queries, with retention policies. Warehouses suit relational batch analytics. Files aren't queryable tables. An OLTP database isn't designed for this volume of telemetry." },
      { domain: "ingest", q: "Parquet files in an existing ADLS Gen2 account must be used in a Fabric lakehouse without copying them, and must always reflect the latest files. What should you create?", choices: ["An ADLS Gen2 shortcut", "A Copy activity that runs every hour", "Mirroring for ADLS", "A Dataflow Gen2"], answer: 0, explain: "Shortcuts reference data in place, so it's always current. Copies duplicate the data and lag behind. Mirroring targets databases. Dataflows copy and transform." },
      { domain: "ingest", q: "A team knows only SQL, and must write transformed data into tables in an existing lakehouse. Which approach works?", choices: ["Spark SQL in a notebook (for example CREATE TABLE AS SELECT or MERGE INTO)", "INSERT statements through the lakehouse SQL analytics endpoint", "T-SQL stored procedures in the SQL analytics endpoint that write to lakehouse tables", "KQL commands in the lakehouse"], answer: 0, explain: "Spark SQL uses SQL syntax on the Spark engine, which writes lakehouse Delta tables. The SQL endpoint is read-only for data, so its INSERTs and procedures can't write. KQL works on eventhouses." },
      { domain: "ingest", q: "A bronze table holds several versions of each order (same order_id, different updated_at). Silver must keep only the latest version. Which PySpark approach is correct?", choices: ["row_number() over a window partitioned by order_id ordered by updated_at desc, then keep row 1", "df.dropDuplicates()", "df.distinct()", "df.groupBy('order_id').count()"], answer: 0, explain: "A window with row_number picks the latest row per key. dropDuplicates() and distinct() remove only identical rows. A count doesn't return the row's data." },
      { domain: "ingest", q: "Corrected order rows sometimes arrive days late. The silver Delta table must reflect the newest version and never regress to an older one. What should you use?", choices: ["A Delta MERGE that updates when matched and s.updated_at > t.updated_at, and inserts when not matched", "Append every incoming row", "Overwrite the table with each batch", "VACUUM the table after each load"], answer: 0, explain: "A conditional MERGE upserts and ignores stale versions. Append creates duplicates. Overwrite loses all other data. VACUUM only cleans up files." },
      { domain: "ingest", q: "In an eventhouse, the Telemetry table has duplicate events (same DeviceId and EventId). A query must return the latest row per event. Which KQL does this?", choices: ["Telemetry | summarize arg_max(Timestamp, *) by DeviceId, EventId", "Telemetry | distinct DeviceId", "Telemetry | top 1 by Timestamp", "Telemetry | take 1"], answer: 0, explain: "arg_max returns the whole row with the maximum Timestamp for each group. distinct returns only the key column. top 1 and take 1 return a single row overall." },
      { domain: "ingest", q: "Events from Azure Event Hubs must be filtered and routed, without code, to both an eventhouse (real-time queries) and a lakehouse (history). What should you use?", choices: ["An eventstream with a filter operator and two destinations", "Spark Structured Streaming in a notebook", "A pipeline Copy activity on a 1-minute schedule", "A Dataflow Gen2"], answer: 0, explain: "Eventstreams capture, transform and fan out events with no code. Structured Streaming needs code. Scheduled copies are batch, not streaming. Dataflows are batch transformations." },
      { domain: "ingest", q: "A KQL dashboard must join live eventhouse data with a large Delta table in a lakehouse. Queries over the last 14 days must perform close to native tables, and you don't want an ingestion pipeline. What should you configure?", choices: ["A OneLake shortcut in the eventhouse with query acceleration and a Hot period of 14 days", "A standard OneLake shortcut", "Ingest the Delta table into a native table with a pipeline", "A materialized view on external_table()"], answer: 0, explain: "Query acceleration caches and indexes the Hot period for near-native speed, with no ingestion. A standard shortcut is slower. Ingestion is the pipeline you wanted to avoid. Materialized views aren't supported over external tables." },
      { domain: "ingest", q: "Raw JSON events must be parsed into typed columns automatically as they land in an eventhouse, using an update policy. Where must the parsed data live?", choices: ["In a native eventhouse table, fed from the raw table by the update policy", "In a OneLake shortcut with query acceleration", "In a standard OneLake shortcut", "In a lakehouse Files folder"], answer: 0, explain: "Update policies work on ingested native tables. Accelerated and standard shortcuts behave like external tables, without update policies. Files aren't an eventhouse table." },
      { domain: "ingest", q: "Every minute, a dashboard must show the average temperature over the previous 5 minutes. Which window fits?", choices: ["A hopping window of size 5 minutes with a 1-minute hop", "A tumbling window of 5 minutes", "A tumbling window of 1 minute", "A session window with a 5-minute gap"], answer: 0, explain: "Overlapping 5-minute windows that advance every minute is exactly a hopping window. A 5-minute tumbling window updates only every 5 minutes. A 1-minute tumbling window covers only 1 minute. Session windows depend on gaps in activity." },
      { domain: "ingest", q: "In a Spark Structured Streaming aggregation by 5-minute windows, what does withWatermark('event_time', '10 minutes') do?", choices: ["It accepts events up to 10 minutes late, then finalizes the windows and drops their old state", "It saves progress so the job can restart", "It runs a micro-batch every 10 minutes", "It deletes events older than 10 minutes from the source"], answer: 0, explain: "A watermark bounds lateness and state. The checkpoint location saves progress. Triggers control batch frequency. Nothing deletes source data." },

      { domain: "monitor", q: "You need one place to see the failed runs of pipelines, Dataflows Gen2 and notebooks across all the workspaces you can access. Where do you look?", choices: ["The Monitor hub", "The Purview audit log", "The Capacity Metrics app", "OneLake diagnostics"], answer: 0, explain: "The Monitor hub lists job runs across items. The audit log records user activities, not run status. The metrics app shows CU usage. OneLake diagnostics logs data access." },
      { domain: "monitor", q: "The capacity is being throttled every afternoon. You must find which items and operations consume the most capacity units. What should you use?", choices: ["The Microsoft Fabric Capacity Metrics app", "The Monitor hub", "Warehouse query insights", "The eventstream data insights tab"], answer: 0, explain: "The metrics app breaks CU consumption down by item and operation. The others show runs, or one engine's details, without capacity-wide CU attribution." },
      { domain: "monitor", q: "A scheduled nightly pipeline sometimes fails, and the on-call engineer must get an email immediately, including the failed activity's error message. Which design works?", choices: ["Add an Office 365 Outlook activity on the failure path that includes the activity's error in the body", "Check the Monitor hub every morning", "Enable V-Order", "Add a Wait activity after each step"], answer: 0, explain: "A failure-path notification activity alerts immediately and can include the error. Schedule failure notifications also email people, but a custom body needs the activity. Manual checks aren't immediate. V-Order and Wait activities are unrelated." },
      { domain: "monitor", q: "A Direct Lake semantic model doesn't show rows that a pipeline loaded into the lakehouse an hour ago. The model's automatic updates are turned off. What should you do?", choices: ["Refresh (reframe) the semantic model, for example with a Semantic model refresh activity at the end of the pipeline", "Run VACUUM on the tables", "Recreate the shortcut", "Increase the hot cache"], answer: 0, explain: "With automatic updates off, the model keeps the old Delta version until it's refreshed (reframed). VACUUM removes old files. There's no shortcut involved. Hot cache is an eventhouse setting." },
      { domain: "monitor", q: "A scheduled notebook fails with AnalysisException: table or view not found: silver.orders. It runs fine interactively for its author. What is the most likely cause?", choices: ["The notebook's default lakehouse in the scheduled context isn't the lakehouse that contains silver.orders", "The Spark pool is too small", "V-Order is disabled", "The table needs OPTIMIZE"], answer: 0, explain: "Unqualified table names resolve against the attached default lakehouse. Pool size, V-Order and compaction don't cause 'not found' errors." },
      { domain: "monitor", q: "A notebook crashes with a driver out-of-memory error on the line pdf = big_df.toPandas(), where big_df has 400 million rows. What is the best fix?", choices: ["Keep the processing in Spark (aggregate or write with Spark) instead of collecting everything to the driver", "Add more executors", "Enable high concurrency", "Use dropDuplicates() first"], answer: 0, explain: "toPandas() pulls every row onto the single driver. More executors don't enlarge the driver. High concurrency shares sessions. Deduplication might not shrink the data enough." },
      { domain: "monitor", q: "A Dataflow Gen2 refresh fails because a few rows contain text in a column typed as number. Good rows must still load, and bad rows must be reviewable. What should you do?", choices: ["Handle errors in the query: keep the error rows in a separate query or destination and remove or replace them in the main one", "Change the destination to CSV", "Increase the refresh timeout", "Disable staging"], answer: 0, explain: "Power Query error-handling steps isolate bad rows. CSV doesn't fix type errors. A timeout isn't the problem. Staging doesn't affect type conversion." },
      { domain: "monitor", q: "Some events from an eventstream never appear in the eventhouse table, and you suspect JSON mapping problems. Which KQL command helps you investigate?", choices: [".show ingestion failures", ".show tables", "external_table()", ".alter table policy caching"], answer: 0, explain: ".show ingestion failures lists failed ingestions with error details. The other commands list tables, read shortcuts, or change caching." },
      { domain: "monitor", q: "A stored procedure that runs INSERT INTO SalesLakehouse.dbo.orders fails. The target is a lakehouse table, reached through its SQL analytics endpoint. Why?", choices: ["The SQL analytics endpoint is read-only for table data", "MERGE is not supported", "The lakehouse needs V-Order", "Cross-database queries aren't allowed"], answer: 0, explain: "You can read lakehouse tables through the endpoint but not write them; write with Spark or target a warehouse. MERGE is supported in warehouses. V-Order is irrelevant. Cross-database reads are allowed." },
      { domain: "monitor", q: "Two warehouse jobs that update the same table at the same time intermittently fail with an update conflict. What is the best mitigation?", choices: ["Keep transactions short, avoid concurrent updates to the same table, and add retry with backoff", "Set the transaction isolation level to READ UNCOMMITTED", "Add a trigger to serialize the updates", "Disable V-Order"], answer: 0, explain: "The warehouse uses snapshot isolation, and isolation-level changes are ignored. Triggers aren't supported. V-Order is unrelated to write conflicts." },
      { domain: "monitor", q: "One user gets access denied when reading a OneLake shortcut that points to a table in another workspace. Other users can read it. What is the most likely cause?", choices: ["That user lacks permission on the target item, because OneLake shortcuts use the caller's identity", "The shortcut's connection credentials expired", "The shortcut cache is full", "The target table isn't V-Ordered"], answer: 0, explain: "Internal shortcuts check the calling user's own access to the target. An expired connection affects external shortcuts and would fail for everyone. Cache and V-Order don't cause per-user denials." },
      { domain: "monitor", q: "A streaming job writes a lakehouse Delta table every 10 seconds, and reads have slowed sharply because of thousands of small files. What should you do first?", choices: ["Run OPTIMIZE regularly (and use a longer trigger interval or optimized write)", "Run VACUUM with a 0-hour retention", "Partition the table by event_id", "Convert the table to CSV"], answer: 0, explain: "Compaction plus bigger micro-batches fix small files. VACUUM with 0 hours is blocked by default and breaks time travel. Partitioning by a high-cardinality ID makes even more tiny files. CSV is slower to read." },
      { domain: "monitor", q: "In a workspace created in 2026, Spark writes a gold table hourly, and Power BI Direct Lake reports on it are slow. What change most directly improves read performance?", choices: ["Enable V-Order for the table or session (for example the readHeavyForPBI profile) and compact it with OPTIMIZE", "Disable optimized write", "Switch the workspace to a custom Spark pool", "Lower the Spark session timeout"], answer: 0, explain: "New workspaces default to writeHeavy, with V-Order off. V-Order and compaction speed up Direct Lake reads. The other options don't change how the files are laid out." },
      { domain: "monitor", q: "VACUUM silver.orders RETAIN 1 HOURS fails from the lakehouse maintenance API. Why, and what is the safe approach?", choices: ["Retention below 7 days is blocked by default because it breaks time travel and concurrent readers; keep at least 7 days unless you deliberately disable the check", "VACUUM isn't supported in Fabric", "VACUUM needs V-Order first", "Only warehouses support VACUUM"], answer: 0, explain: "Fabric blocks short retention unless spark.databricks.delta.retentionDurationCheck.enabled is false. VACUUM is supported in lakehouses and doesn't depend on V-Order." },
      { domain: "monitor", q: "An app inserts rows into a warehouse one at a time, thousands of times an hour, and queries keep getting slower. What should you recommend?", choices: ["Batch the writes (stage the rows, then load with one INSERT ... SELECT or COPY INTO)", "Add more single-row inserts in parallel", "Disable V-Order on the warehouse", "Create triggers to merge the rows"], answer: 0, explain: "Trickle inserts create many small files; batching produces healthy files. More parallel singletons make it worse. Disabling V-Order hurts reads and can't be undone. Triggers aren't supported." },
      { domain: "monitor", q: "KQL queries over the last 7 days of a large eventhouse table are slow. The caching policy is hot = 1d. What should you change first?", choices: ["Set the caching policy to cover at least 7 days", "Shorten the retention policy to 1 day", "Convert the table to a OneLake shortcut", "Remove the time filter from the queries"], answer: 0, explain: "Data inside the hot cache sits on SSD and is queried much faster. Shorter retention deletes the data you need. A shortcut is slower than a native table. Removing the time filter scans more data." },
      { domain: "monitor", q: "In the Spark UI, one task of a join stage runs for 40 minutes while the other 199 finish in seconds. One customer_id holds most of the rows. What should you do?", choices: ["Mitigate skew: rely on adaptive skew-join handling, or salt the hot key; broadcast the smaller side if it's small", "Increase the session timeout", "Run VACUUM", "Switch to a starter pool"], answer: 0, explain: "One giant task is the classic sign of data skew. Timeouts, VACUUM and pool type don't redistribute the hot key's rows." },
      { domain: "monitor", q: "A pipeline reports Succeeded every night, but one morning the target table is empty because the source returned no rows. How do you make this failure visible?", choices: ["Add validation: an If Condition on the Copy activity's rowsCopied, followed by a Fail activity and an alert", "Set the Copy activity's retry to 5", "Enable high concurrency", "Run OPTIMIZE after the copy"], answer: 0, explain: "Fabric treats 0 rows as success, so you need an explicit check. Retries only run when the activity errors. High concurrency and OPTIMIZE don't detect missing data." }
    ]
  });
})();
