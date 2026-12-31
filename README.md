# Code Ready

Double-click `index.html` to open it. It works offline from `file://`, with no server or install. The first run asks four questions and builds your plan.

## Your progress

- Progress lives in this browser's localStorage. Back it up from **Settings > Export backup** (a JSON file), and restore it with **Import**. Export before clearing browser data or switching machines.
- Lesson completion is written immediately; other autosaved answers and notes update in memory as you type and are flushed when the page is hidden or closed. The whole versioned state is stored as one JSON value, so a refresh does not leave a lesson half-marked. Browser storage is not a substitute for backups: clearing site data or device failure can still remove it.
- JavaScript runs offline in a sandbox and stops after 5 seconds. Python runs through Pyodide, bundled in `vendor/pyodide` (falls back to jsDelivr when opened from file://).

## Student learning tools

- **General Education** contains practical foundations in math, statistics, hardware, HCI, physics, digital media/game design, and economics/finance. Each lesson explains why it matters and how it relates to CS.
- **CS Fundamentals** now includes student-focused lessons on software engineering, languages and compilers, the web platform, cybersecurity, cryptography, blockchain, and distributed systems, alongside operating systems, networking, databases, infrastructure, and AI.
- **More content** lives in `data/more/*.js`, written with the `OR.mk(ns, {...})` helper in `data/more/helper.js` (`~` is a backtick, `{~}` a literal tilde): REST APIs, application architecture, SDLC/Git/CI-CD, UX, data visualisation, cloud, application security, IT, Linux, DevOps, algorithm analysis and data representation. They show under **Topics** (CS fundamentals / Theory & design shelves).
- **Learning paths** are job-oriented (front end, back end, cloud/DevOps, security, IT, design, plus CS, SWE, data and ML) with an "on the job" summary and steps linking to tracks, theory, comparisons and tools.
- **Daily Signal** also has unlimited practice (`#/daily/practice`) with 1,300+ mixed questions. The **mock interview** has a whiteboard, kinds, lengths, pause and a 3-hour cap. The problem bank has 1,500 problems, each with hints, a Python and a JavaScript solution, time and space complexity and starter code (1,381 also run example tests in the browser); company tags in `tools/company-tags.json` are approximate community reports, not official, and `python tools/build-problems.py` regenerates `data/problems.js` (extra lists in `tools/more_problems.py`).
- **Concept index** (`#/index`) is a quick-lookup glossary: every term has a plain definition, an analogy and a tiny example. **Compare** (`#/compare/a~b~c`) puts related terms side by side with trade-offs and a "pick it when" row, for example GROUP BY vs HAVING vs WHERE or data lake vs warehouse. The Tutor answers "X vs Y" and "what is X" questions from these hand-written entries only.
- **Split view** (900px and wider) shows two pages side by side. Drag a sidebar item onto the page (right half opens it beside, left half opens it there and moves the current page right), Alt/Option-click any link, use the top-bar Split button, or press Ctrl/Cmd + \. The second window has Swap, To main, Full screen and Close, a page picker, and a draggable divider; its layout is remembered on this device.
- **CS Master** (`#/cs-master`, button at the top of Quick Learn) is one page of minimum-viable notes by topic, filterable by role (CS, software, data, AI/ML).
- **Concept map** is an interactive, zoomable graph connecting curriculum topics, CS tracks, certifications, resume skills, projects, and General Education; completed lessons are highlighted.
- **Brainrot** is a separate, local-first discovery feed with 74 sourced posts, interactive post-specific diagrams, worked examples, curiosity challenges, varied formats, topic filters, saved ideas, quizzes, share links, narration where supported, and optional XP/streak goals. Its likes, follows, interests, learned posts, and reading position persist in the existing backup-friendly state. Quick Learn remains a separate structured study flow.
- **Explain it back** saves a short learner-written explanation next to a model answer.
- **Unlimited practice** saves wrong answers and "I don't know" to a review bank, lets you mark a typo as right, lists weak spots by topic with a Drill button, and marks 5, 10 and 25 in a row. **Ask Tutor why** appears after a miss.
- **Daily coding problem** (on the Daily Signal page): one problem a day picked from the whole bank (Premium ones skipped), with a streak and a month calendar. Past days can be done late; they fill the calendar but not the streak.
- **Daily extras**: streak freezes (earn one every 7 on-time days, keep up to 3), a weekly Hard challenge, monthly badges and a calendar reminder (`.ics`). Passing every test on the day’s problem marks it done.
- **Problem page**: Question/Code/Notes/Hints tabs and a code key row on phones, run history with side-by-side compare, a complexity guess before the solution, and “Teach it back” (explain aloud or typed, against a checklist).
- **Study aids**: a 30-second / 2-minute / full switch on topic lessons and CS Master; on CS Master a concept map, a check question and a plain-words version for each hard part; brute force beside the optimal solution on 154 worked problems.
- **Surprise me** (Problems page) picks by topic, difficulty and time. Progress has a **skill map** and a shareable **year in review** card.
- **Daily Signal** is an offline five-question check-in drawn only from questions and flashcards you have already encountered. An in-progress round survives refresh, and a shareable result code lets two people compare the same day's score without an account or leaderboard server.
- **Reading view** works offline and saves text-size, line-spacing, and distraction-free preferences on this device.

## Adding content

Content is plain data in classic `<script>` files, because `file://` blocks `fetch()` and ES modules. Add each new file to `index.html` with `<script defer src="...">`, above `js/views/stubs.js`.

Brainrot cards live in `data/brainrot.js` as `OR.brainrotPosts`; each post pairs its hook and explanation with a custom interactive graphic, why-it-matters context, a concrete example, a challenge and answer, sources, and a deeper lesson link. The route and interactions are in `js/views/brainrot.js`, with responsive feed styles in `css/brainrot.css`. Add a unique graphic title and labeled, explained nodes for every post, add new source entries to the shared source catalog, and preserve unique post IDs.

### Concept index, comparisons and CS Master

`data/index/*.js` hold `OR.glossary` rows `[id, term, category, definition, analogy, example, { aka, vs, see }]` and `OR.compare` rows `[id, title, [term ids], [[dimension, one value per term]], [pick-it-when per term], rule of thumb]`. `data/master/*.js` hold `OR.master` sections `{ id, order, title, roles, body, deeper }`. Validate with `node tools/check_index.js` and `node tools/check_master.js`; a compare row with the wrong number of cells, an unknown id or a dead link fails the check.

CS Master sections live in `data/master/*.js`; the collapsible “hard parts, explained” blocks under each are in `hard-1.js` and `hard-2.js`.

### Problems: `data/problems.js` (generated)

Don't edit `data/problems.js` by hand. To add practice problems for a topic, list them in `tools/extra-problems/<topic-id>.json` as `[[lc, "pattern note"], ...]` (or edit `NC150`/`EXTRA` in `tools/build-problems.py`), then run `python tools/build-problems.py`. A number already in the bank fails the build, so check `data/problems.js` first. Title, slug, difficulty and premium come from `tools/lc-index.json`, LeetCode's own list, so links can't drift. Practice sets and worked problems refer to problems by number and must use numbers that are in the bank.

Hints, solutions, tests and starters for problems a topic file does not cover are in `data/bank/` (`OR.bank[lc]`), with statements and constraints for the newest 425 beside them.

### A topic lesson: `data/topics/<id>.js`

`id` must match `data/curriculum.js`, which already holds the title, phase, hours, interview frequency and prerequisites. Leave out any section you haven't written; the page skips it.

```js
OR.topics.push({
  id: 'sliding-window',
  hook: 'Why interviewers love it, and how often it shows up.',          // markdown
  cues: ['A **contiguous** subarray or substring', '...'],               // "Reach for it when you see..."
  intuition: 'Analogy first, then the precise version.',                  // markdown
  viz: 'sliding-window',                                                  // id of an OR.viz entry (js/viz/*.js)
  template: { title: 'Variable window', code: { py: '...', js: '...', java: '...', cpp: '...' }, note: 'markdown' },
  complexity: { time: 'O(n)', space: 'O(k)', why: 'markdown', trap: 'markdown' },
  variations: [{ name: 'Fixed window', body: 'markdown', code: { py: '...' } }],
  worked: [{ lc: 3, restate, examples, brute, insight, code: { py, js, java, cpp }, complexity, say, followups: [{ q, a }] }],
  practice: [{ lc: 3, hints: ['...', '...', '...'], solution: { explain: 'markdown', code: { py: '...' } },
               starter: { py: '...', js: '...' }, tests: { fn: 'lengthOfLongestSubstring', cases: [{ args: ['abcabcbb'], out: 3 }] } }],
  mistakes: ['markdown', '...'],
  quiz: [{ kind: 'complexity', q: 'markdown', code: 'optional snippet', lang: 'py', choices: ['...'], answer: 0, explain: 'markdown' }],
  flashcards: [{ id: 'window-shrink', front: 'markdown', back: 'markdown' }],
  deeper: [{ title: 'NeetCode: Sliding Window', url: 'https://...', note: 'What it is best for', time: '20 min' }],
  detective: [{ id: 'sw-streak', statement: 'markdown', why: 'markdown', decoys: ['two-pointers', 'prefix-sums'] }]
});
```

- **Code notes and visualizer marks.** End a template line with a comment that starts with `>` to attach a note, or with `@name` to name the line for visualizer sync. Python uses `#`, the other languages `//`. For example, `right += 1  #@expand > grow the window`. Both are stripped from the displayed code.
- **Quiz.** `answer` is an index, or an array of indices when several choices are right. `kind` is `concept`, `complexity`, `pattern` or `bug`.
- **Tests.** Write `fn` in LeetCode's camelCase, so `class Solution` (Python) and plain functions (JS) both work. Optional fields:
  - `compare: 'unordered' | 'deep' | 'float'` for answers whose order doesn't matter or that are floats.
  - `argTypes: ['list' | 'tree']` to build `ListNode` / `TreeNode` inputs from arrays.
  - `inPlace: <arg index>` for problems that mutate their input.
  - `design: true` for class-design problems, with cases written as `{ ops, args, out }`.
  - On a single case, `any: true` when `out` is a list of acceptable answers.
- **Flashcard and detective ids** must stay stable once written: progress is stored under `<topic>:<id>`.
- **Pattern Detective.** Each `detective` entry is an *original* problem statement (never LeetCode's wording) whose answer is this topic. Write it as a story, the way an interviewer would, without naming the pattern or its giveaway words. `why` names the cues that give it away. `decoys` are 2 or 3 curriculum topic ids it could plausibly be confused with.

### Extra lesson material: `data/extras/<id>.js`

Material added after the first lessons lives in a companion file per topic, so a 60 to 100 KB lesson never has to be rewritten. `js/extras.js` merges it into the lesson at load. Every topic has one; the brief for writing them is `tools/EXTRAS-BRIEF.md`.

```js
OR.extras['stacks'] = {
  primer:    { kind: 'structure' | 'technique', what, does, impl, possibilities },  // "At a glance" at the top of the lesson
  breakdown: [{ title, body, code? }],                    // "Break it down": 5+ tiny steps (required for hard topics)
  think:     [{ q, a }],                                  // "Build the intuition": questions to answer in your head first
  drills:    [{ title, q, hint, how, code: { py, js? }, explain, check }],   // new questions; `check` = hidden Python asserts
  how:       { 20: 'markdown' }                           // per practice problem (LeetCode number): how the solution was found
};
```

`node tools/check_extras.js [ids]` validates the structure and runs every drill's Python plus its `check`. Quiz choices are shuffled at display time (the right answer is authored first), so write `answer: 0`.

### Cheat sheets: `data/cheatsheets/sN-*.js`

`OR.cheatsheets.push({ n, id, title, blurb, keywords, pages?, render(h) })`. A sheet with no `pages` must print on one page; `pages: N` allows N. Helpers on `h`: `m`, `T`, `list`, `sec`, `code`, `cols`. Per-sheet print font sizes are in `css/cheatsheets.css`. Brief: `tools/CHEATSHEET-BRIEF.md`.

### Tutor and the answer bank

The tutor answers from `data/qa/*.js`, a bank of hand-written answers (795 at last count) each with a direct answer, working code, a cost line and links into the lessons. `js/qa.js` matches a question to the closest entries by comparing it with each entry's phrasings, title and tags (word overlap, BM25, a bonus when the title contains the question's words, a requirement that the entry contain the question's most distinctive word). No model is involved: an answer is exactly what was written and tested. Every entry with `code.py` carries a hidden `check` (Python asserts), and `code.js` a `checkJs`; `node tools/check_qa.js` validates structure and links and RUNS all of them. Brief for writing entries: `tools/QA-BRIEF.md`; a regression list of questions is in `tools/qa_questions*.json`. `python tools/fix_qa_links.py` drops problem links that are not in the bank.

When no entry is a confident match the tutor falls back to `js/kb.js`, which ranks passages from the lessons, cheat sheets, system design and CS content and composes a teacher-style walkthrough from them (plus a glossary of terms taken from lesson titles and flashcards), shows "Did you mean…" chips of close questions, and records the unanswered question (`drafts['ai:missed']`, copyable from the tutor settings) so entries can be added. Select text and right-click (touch: the "Ask AI" pill) to have it explained; `Ctrl J` opens the drawer.

An optional on-device model (`js/localai.js`, off by default) runs in the browser: Qwen2.5-0.5B-Instruct 4-bit through WebLLM on WebGPU, served from `ai/` (about 290 MB; needs https and a WebGPU browser, not `file://`). It only rewrites a lesson passage in simpler words under the verified text, labelled experimental: measured output was fluent but sometimes wrong, so it is never the main answer. `tools/build-sw.py` leaves `ai/` out of the offline cache.

### Cloud sync and hosting

`js/sync.js` (Settings > Cloud sync) keeps every device that uses the same private GitHub repo and fine-grained token in step: uploads a few seconds after a change, checks every 15 seconds, and merges three ways so edits and deletions from both sides survive (`node tools/check_sync.js`). The site is published with GitHub Pages; after changing any app file run `python tools/build-sw.py` so installed copies refresh, then commit and push.

### A visualizer: `js/viz/<id>.js`

Register `OR.viz[id] = { mount(host, { mark }) { ...; return { destroy } } }`, and build it on `OR.player` (`js/player.js`). Precompute every frame as a snapshot, so stepping back means painting an earlier frame. Each frame's `step` should match a `@name` mark in the template, and `paint` calls `mark(step)` (or `mark(null)`) so the template line lights in sync. The user must be able to edit the input. Escape anything they type with `OR.esc`. Reuse the array classes `.va`, `.va-row`, `.va-cell` (`in`, `ok`, `dup`, `cur`, `gone`, `best`), `.va-ptrs`/`.va-ptr`, `.va-read`, `.va-kv` and `.va-input` from `css/app.css` where they fit. Move things with `transform` and colour transitions, never `width`/`left`/`top`. Put new styles under the visualizer's own class prefix. Expose the frame builder (`frames: frames`) so a check can test it.

CS, certification, skill, and pattern track sections can include an optional `diagram` using the `OR.diagram` schema from `js/diagram.js`, plus a student-facing `caption`. General Education lessons can attach the same fields to a lesson. These diagrams provide selectable, keyboard-accessible node details and are destroyed when leaving the lesson. Algorithm topic pages already use focused interactive visualizers; System Design lessons can combine diagrams with simulations.

## Checks

GitHub Actions runs content and browser integration tests for pull requests and again after changes land on `main`; the Pages deploy job waits for those tests. To use the test-gated deployment, set **Settings > Pages > Build and deployment > Source** to **GitHub Actions** once.

- `node tools/check_qa.js`, `node tools/check_extras.js`, `node tools/check_bites.js`, and `node tools/check_tech.js` validate the app's authored content.
- `python tools/check_engine.py [screenshot-dir]` drives the app in Chromium from `file://`, including the learning views and refresh-safe Daily Signal (needs the `playwright` Python package).
- `python tools/build-sw.py` refreshes the offline cache manifest before deployment.

- `python tools/build-problems.py` verifies every problem against LeetCode's index, plus the NeetCode 150, Blind 75 and anchor counts.

Build status and next phases: see `BUILD-STATUS.md`. The original brief is `source/master-prompt.md`.


## System design content schema

The System design module (`#/system-design`) is data too: files in `data/sd/`, each a classic script that registers on `OR.sd`, listed in `index.html` before `js/diagram.js`. A file that is missing simply doesn't appear. The complete reference, with every field, is `data/sd/schema.md`; the gold-standard example to copy is `data/sd/url-shortener.js`. `md` fields use `OR.md`, `inline` fields use `OR.inline`; ids are kebab-case and stable once written (progress and flashcards are stored under them).

At the top of System Design, an interactive end-to-end development flow lets learners compare technology choices and trace sample application, deployment, and failure scenarios. Its draggable nodes and scenarios are conceptual only: the app does not deploy infrastructure or call cloud services. Its configuration schema is documented in `data/sd/schema.md`.

```js
// Case study: OR.sd.cases.push({...})   (ids are shared with OR.sd.lld; never 'fundamentals', 'framework' or 'calculator')
{ id, title, short, difficulty: 'Easy|Medium|Hard', time: '45 min', tags: [], prompt,
  requirements: { functional: [], nonFunctional: [], outOfScope: [], assumptions?: [], clarify: [{ q, a }] },
  estimates: { intro, inputs: { dau, writesPerUser, readsPerUser, peakFactor, bytesPerWrite, bytesPerRead, years, replication, hotFraction, serverQps, utilization },
               assumptions: [], extra: [{ label, formula, result }], notes: [] },     // rows are computed by OR.sd.estimate.compute(inputs)
  api: [{ method, path, desc, request?, response?, notes?: [] }], apiNotes: [],
  data: { intro, entities: [{ name, purpose, fields: [[name, type, note]] }], storage: [{ title, verdict?, body }],
          decisions: [{ title, question, options: [{ name, pros, cons }], pick }] },
  design: { intro, diagram: <diagram spec>, walkthrough: [], notes?: [] },
  deepDives: [{ id, title, question, answer, followups: [{ q, a }] }],
  bottlenecks: [{ title, problem, mitigation }], mistakes: [],
  pushes: [{ q, why, good }],                        // "What interviewers push on"
  quiz: [<same as a topic quiz>], flashcards: [{ id, front, back }] }

// Low-level design problem: OR.sd.lld.push({...})
{ id, title, short, difficulty, time, tags, prompt, requirements: { functional: [], ... },
  classDiagram: { title, intro?, classes: [...], relations: [...] },
  decisions: [{ title, pattern?, body, tradeoffs: [] }],
  code: [{ title, note?, code: { py, js, java, cpp } }], extensions: [{ q, a }], quiz: [], flashcards: [] }

// Fundamentals page: OR.sd.fundamentals.push({...})
{ id, title, group, hook, keywords?, sections: [{ id?, title, md, diagram?, viz?: 'ring', caption? }], takeaways: [], quiz: [], flashcards: [] }

// Diagram spec for OR.diagram(host, spec)
{ title, nodes: [{ id, label, kind: 'client|lb|service|cache|db|queue|cdn|storage|search|external', layer?, x?, y?,
                   detail: { why, tradeoffs: [], alternatives: [], scale /* what breaks first */ } }],
  edges: [{ from, to, label?, style?: 'sync|async|replication' }],
  scenarios: [{ id, label, steps: [{ title?, path: [nodeIds], note, tone? }] }] }      // or nodes/edges for non-linear steps

// Class diagram spec for OR.classDiagram(host, spec)
{ title, classes: [{ id, name, kind?: 'class|interface|abstract|enum', fields: ['- id: int'], methods: ['+ park(v): bool'], detail? }],
  relations: [{ from, to, type: 'inherits|implements|composes|aggregates|associates|depends', label?, fromMult?, toMult? }] }
```

Notes: sections with no data are hidden, so there is nothing to mark "coming soon". Auto layout runs left to right on wide containers and top to bottom on phones; give `x`/`y` to every node only for a hand-placed layout. Edge labels are dropped on phones, so put the meaning in the node detail too. Mark any rounded number `approx`. `node tools/test_estimate.js` checks the estimator math and the consistent-hashing ring.
