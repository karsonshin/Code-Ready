# Brief: round 5 content for Offer Ready (data engineering focus)

Offer Ready (`D:\Projects\dsaGod`) is a static HTML/JS study app (GitHub Pages, works offline). It is a personal learning app for one person:
a CS senior (ASU Online, graduating May 2027) interviewing NOW for **data engineer / data science / entry-level SWE** roles. Main language Python; also SQL,
JavaScript/TypeScript, Java. Today is **2026-12-15**. They need to learn fast, but completely.

You write ONE assignment (named in your prompt). Write ONLY the files it names. Do not edit app code, `index.html` or other people's files.

## Teaching rules (apply to everything)

1. **Define before you use.** The first time a term appears, define it in plain words in the same sentence or the next one. Assume a smart beginner.
   Example: "Spark is *lazy*: a transformation such as `filter` only records the step; nothing runs until an *action* such as `count()` asks for a result."
2. **Link the definition or original source** for key terms: put a markdown link on the term's first mention, e.g. `[Delta Lake](https://docs.delta.io/latest/index.html)`.
   Use official documentation, the original paper/spec, or Wikipedia. Only link URLs you are confident exist; for the important ones, fetch them with WebFetch to confirm.
   No blogs with tracking parameters, no paywalls. End each section with one line: `**Learn more:** [label](url) · [label](url)` (1-3 links).
3. **Then teach how it works**: what it is, the problem it solves, how it works with a small concrete example (code, SQL, command or numbers), the trade-off, and the interview trap / common mistake.
4. **Current as of 2026-12.** Use today's names and conventions (e.g. Databricks "Lakeflow Declarative Pipelines" formerly DLT, Unity Catalog, Microsoft Fabric, Apache Iceberg, Python 3.12+ idioms, `uv`/`ruff` where tooling comes up, Airflow 2/3, dbt). When a product was renamed, give both names once. Label time-sensitive facts "as of late 2026". Never invent statistics, versions, prices, exam numbers or dates: verify with WebSearch/WebFetch or leave them out.
5. **Accuracy first.** Distinguish general concepts from one vendor's implementation. Rules of thumb are labelled as such.
6. **Run what you show.** Python snippets: run with Python (pandas/numpy may be installed; if not, use the standard library or say the snippet needs pandas and keep it obviously correct). SQL: run against SQLite via `python -c "import sqlite3..."` when the dialect allows; say when a snippet is Spark SQL / T-SQL / PostgreSQL only.
7. **Original wording.** No copying from docs, books, exam dumps or other sites. Never reproduce real exam questions; write your own practice questions that test the same skills.
8. Markdown in `body`/`md` strings supports paragraphs, **bold**, *italics*, `code`, lists, fenced code (```py, ```sql, ```sh, ```yaml, ```js), tables, `>` quotes, `##`/`###` headings, links. Strings are JS template literals: escape backticks as \` and `${` as \${.
9. In-app links only to real routes: `#/topic/<id>` (ids in `data/curriculum.js`), `#/cs/<id>`, `#/certs/<id>`, `#/skills/<id>`, `#/system-design/fundamentals/<page id>`, `#/system-design/<case id>`, `#/cheatsheets/<id>`, `#/patterns`, `#/learn`, `#/algorithms`. New ids from this round you may link to: cs tracks `data-engineering`, `data-modeling`, `spark`, `streaming`, `data-science`, `python-data`, `sql-data`, `distributed-systems`, `security`, `web-apis`, `how-computers-work`; certs `dp-700`, `dp-900`, `az-900`, `databricks-de-associate`, `databricks-de-professional`.

## Format A: a track (CS track, cert guide, skill page, patterns playbook)

Read `data/cs/databases-deep.js` first and match its depth and voice.

```js
(function () {
  var OR = (window.OR = window.OR || {}); OR.cs = OR.cs || [];        // certs: OR.certs ; skills: OR.skills
  OR.cs.push({
    id: 'spark', order: 20, title: 'Apache Spark and PySpark',
    blurb: 'One or two sentences listing what it covers.', minutes: 120, tag: 'Data engineering',
    sections: [ { id: 'why-spark', title: '...', body: `markdown` } ],
    quiz: [ { kind: 'concept', q: '...', choices: ['right answer FIRST', 'wrong', 'wrong', 'wrong'], answer: 0, explain: '...' } ],
    cards: [ { id: 'lazy-eval', front: 'short question', back: 'short answer' } ],
    related: { label: 'Databricks DE Associate', href: '#/certs/databricks-de-associate', note: '' }
  });
})();
```
CS tracks: 14-18 sections of 250-600 words, 12-16 quiz (kind concept/complexity/pattern/bug), 18-25 cards. Use `order` 20+ and `tag` one of: `Data engineering`, `Data science`, `CS fundamentals`.

**Certification guide** (`OR.certs`) adds:
```js
exam: { code: 'DP-700', name: 'Microsoft Certified: Fabric Data Engineer Associate', provider: 'Microsoft',
        officialUrl: 'https://learn.microsoft.com/...study-guide...', asOf: '2026-12-15',
        format: 'questions, minutes, passing score, cost, validity/renewal, languages: only what the official page states; say "check the official page" otherwise',
        domains: [ { id: 'implement', name: 'Implement and manage an analytics solution', weight: '30-35%', sections: ['section-id', ...] } ],
        tips: [ 'md strings: how to study, exam-day tactics, common traps' ],
        plan: [ 'md strings: a day-by-day or week-by-week study plan' ],
        labs: [ 'md strings: free hands-on practice options (official free trials, sandboxes, Microsoft Learn modules) with links' ] },
practice: [ { domain: 'implement', q: '...', choices: ['right FIRST', ...], answer: 0, explain: 'why right AND why each wrong one is wrong' } ]   // 45-60 original questions, weighted by domain
```
Sections follow the official skills outline, in order, covering EVERY bullet of it (12-22 sections). Every domain lists the section ids that teach it. Research the official exam page and study guide FIRST (WebSearch + WebFetch) and base the outline on what it says today. If the exam is being retired or replaced, say so prominently in the first section.

**Skill page** (`OR.skills`, one file per skill under `data/skills/`) adds:
```js
group: 'Cloud & DevOps',     // one of: 'Languages', 'Web & APIs', 'Data & ML', 'Cloud & DevOps', 'Practices'
mine: `markdown: how this skill appears on the resume (quote the relevant bullet), what was actually done, how to explain it in an interview in 30 seconds, follow-up questions an interviewer will ask with strong answers, and what to say if asked about something they have NOT done ("I haven't used X in production, but here's how it works and how I'd approach it")`,
```
6-14 sections teaching the whole skill (for AWS: the whole platform, not just the two services named), 6-12 quiz, 8-15 cards. **Never invent experience** beyond the resume text below; when suggesting talking points that go beyond it, mark them "(only if true)".

## Format B: Quick Learn bites (`data/quick/<file>.js`)

A bite is a 10-minute (or 30-minute) interactive lesson read on a phone in spare moments. Fun, punchy, but educational and complete.

```js
(function () {
  var OR = (window.OR = window.OR || {}); OR.bites = OR.bites || [];
  OR.bites.push({
    id: 'qb-idempotent-pipelines', title: 'Idempotent pipelines', minutes: 10,         // 10 or 30
    area: 'Data engineering',     // one of: Data engineering, Data science, SQL, Cloud, System design, Patterns, Algorithms, CS fundamentals, AI, Tools, Career
    level: 'beginner',            // beginner | intermediate | advanced
    hook: 'One line on why you will care (shown on the card).',
    tags: 'extra search words',
    cards: [
      { t: 'learn', title: 'Short title', body: `md, 50-150 words, one idea, define terms, an example` },
      { t: 'check', q: 'question', choices: ['right FIRST', 'wrong', 'wrong'], answer: 0, explain: 'why' },
      { t: 'order', prompt: 'Put the steps in order', items: ['first', 'second', 'third', 'fourth'] },   // CORRECT order; app shuffles
      { t: 'match', prompt: 'Match each term to its meaning', pairs: [['term', 'meaning'], ['term', 'meaning'], ['term', 'meaning']] },
      { t: 'fill', prompt: 'md with one blank written as ___', answer: 'word', alts: ['other accepted spelling'], explain: 'why' },
      { t: 'code', title: 'See it', lang: 'py', code: 'short runnable code', note: 'what to notice' },   // lang py | sql | js | sh
      { t: 'recap', points: ['3-5 takeaways'] }
    ],
    refs: [['Official docs: ...', 'https://...']],      // 1-3
    next: '#/cs/data-engineering'                        // where to go deeper (real route)
  });
})();
```
10-minute bite: 9-14 cards, at least 4 interactive (check/order/match/fill), ends with recap. 30-minute deep dive: 24-36 cards, sections signposted by learn-card titles, at least 10 interactive. Start with a hook card that makes it concrete (a scenario, a puzzle, a surprising fact that is TRUE). Verify with `node tools/check_bites.js data/quick/<file>.js`.

## The learner's resume (facts you may rely on; do not add to them)

- Education: B.S. Computer Science, Arizona State University Online (Sept 2024 – May 2027 expected), GPA 3.5. Earlier CS coursework at University of Washington (2022-2024). Coursework: data structures, algorithms, computer architecture, AI foundations, web development, OOP, statistics, data analytics, linear algebra, discrete math.
- **DigiClips Administration Dashboard** (team capstone, May 2026 – present): 4-person Agile/Scrum team maintaining a production Angular + Node.js/Express + MySQL app hosted on **AWS Lightsail**, with industry sponsors and a prioritized backlog. Audited REST routing, Angular component architecture, **AWS SES** email workflows and dependencies; found, documented and fixed runtime defects (broken routes, missing database tables, false error logging), improving reliability and log accuracy. Designed and implemented **role-based access control** across Angular and Express: 9 permissions enforced server-side with reusable middleware (session validation, audit logging, permission checks) on every protected route.
- **The Verdant Archive** (personal): Node.js ingest pipeline (sharp, ffmpeg) converting uploads into 4 image tiers and transcoded video, **SHA-256 deduplication**, originals in a private **Git LFS** repo, auto-publishing to **GitHub Pages** in about a minute. EXIF extraction, reverse geocoding, GPS stripping; a localhost-only admin app with request-header validation; **Supabase row-level security** for visitor ratings and comments. Vanilla JS front end (3D photo orb, timeline, zoomable lightbox, map, search); containerized with **Docker**; **GitHub Actions CI** running 25+ tests and validating **Terraform** and **Kubernetes** manifests.
- **HeartHero** (UW DubHacks hackathon): full-stack mobile app in React Native, Python and JavaScript; real-time tracking of multiple responders with sub-second location updates over **WebSockets**; health profiles and proximity matching; used 5G via Nokia's Network as Code to reduce latency; simulated geolocation to work around location API limits; Git teamwork.
- **Starbucks barista** (Apr 2024 – present): high-volume customer service; onboarded and trained 9 new baristas.
- Skills listed: Python, Java, JavaScript, TypeScript, C, C++, C#, SQL; Node.js, Express.js, Angular, React, React Native, HTML/CSS, REST APIs; MySQL, PostgreSQL, row-level security, EXIF/media processing (sharp, ffmpeg), scikit-learn, PyTorch; AWS (Lightsail, SES), Docker, Kubernetes, Terraform, GitHub Actions CI/CD, Linux, Git; Agile/Scrum, code review, automated testing, debugging, technical documentation.

Never put the learner's email, phone number or LinkedIn in any file.

## Verify before you finish

- `node --check <file>` for every file.
- Tracks/certs/skills: `node tools/check_track.js <file>` prints "track OK".
- Bites: `node tools/check_bites.js <file>` prints "bites OK".
- Fix everything reported. Run your code snippets.

## Final message

Under 120 words: files written, counts, anything you could not verify and left out or softened.
