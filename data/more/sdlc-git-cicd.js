OR.mk('cs', { id: 'sdlc-git-cicd', order: 122, tag: 'Software development', title: 'Software development lifecycle, Git and CI/CD', minutes: 45,
  blurb: 'Agile and Scrum, requirements and estimation, code review, Git workflows and commands, branching strategies, CI/CD pipelines, releases and feature flags.',
  s: [
    ['sdlc', 'The software development lifecycle', `The **SDLC** is the path from an idea to running software and back again: **plan, design, build, test, deploy, operate, learn**.

- **Waterfall:** each phase finishes before the next starts. Works when requirements are fixed and change is expensive (hardware, regulated systems). Weakness: you learn that the requirements were wrong at the very end.
- **Iterative and incremental:** build in small slices, get feedback, adjust.
- **Agile:** a set of values (people over process, working software over documentation, collaboration over contracts, responding to change over following a plan) implemented through short cycles.
- **DevOps:** the same team builds **and** runs the software, with automation to ship safely and often.

Cost of change rises the later you find a problem: a misunderstanding caught in a conversation costs minutes; caught in production costs days. That is why modern practice pushes feedback earlier: short cycles, tests in the pipeline, code review, feature flags, staged rollouts, and monitoring.

**Artifacts you will meet:** a **backlog** (ordered list of work), **user stories** ("As a student I want to reset my password so I can log in again"), **acceptance criteria** (testable conditions), a **definition of done** (shared checklist: reviewed, tested, documented, deployed), and **technical debt** (shortcuts that make future work slower, which must be paid down deliberately).`],
    ['agile', 'Scrum, Kanban and estimation', `**Scrum** organises work in fixed-length **sprints** (usually 1 to 4 weeks).
- Roles: **Product Owner** (what and why, owns the backlog), **Scrum Master** (helps the team follow the process and removes blockers), **Developers** (the people doing the work).
- Events: **sprint planning**, **daily stand-up** (15 minutes: progress, plans, blockers), **sprint review** (demo to stakeholders), **retrospective** (what to improve in how we work).
- Artifacts: product backlog, sprint backlog, and an increment of working software.

**Kanban** is a continuous flow on a board (To do, In progress, In review, Done) with **WIP limits** that cap work in progress so things finish instead of piling up. No sprints; metrics are **cycle time** (start to finish) and **throughput**.

**Estimation.** Teams often use **story points**, a relative size, not hours, because people are better at "this is twice as big as that" than at predicting time. **Velocity** (points finished per sprint) helps forecast, and is a planning tool, not a performance score. For large uncertain work, break it down, use ranges, and say "I do not know yet" for the unknown parts.

**Useful habits:** keep stories small enough to finish within a few days; slice **vertically** (a thin end-to-end feature) rather than horizontally ("all the database work first"); write acceptance criteria before starting; limit WIP; hold retrospectives and actually change something afterwards.

In interviews, "tell me about a time your team missed a deadline" is usually answered best with how you flagged risk early and reduced scope, not how you worked weekends.`],
    ['git-model', 'Git: the mental model', `**Git** stores your project as a graph of **commits**. Each commit is a snapshot with a unique hash, a message, an author and pointers to its parent commit(s). A **branch** is just a movable label pointing at a commit; **HEAD** points at the branch (or commit) you are on.

Three areas matter:
1. **Working directory:** the files you edit.
2. **Staging area (index):** what the next commit will contain (~git add~).
3. **Repository:** committed history (~git commit~), then shared with a **remote** (~git push~, ~git fetch~, ~git pull~).

~~~
git status               # what changed
git add -p               # stage chosen hunks
git commit -m "Fix login redirect"
git log --oneline --graph
git diff                 # unstaged changes; --staged for staged
git switch -c feature/x  # new branch
git fetch && git rebase origin/main   # update your branch
git push -u origin feature/x
~~~

Good commits are small, do one thing, and have a message that says **why** ("Prevent double submit on checkout") with a short imperative summary line.

**Never commit secrets** (keys, passwords). If you do, rotate them immediately: deleting the file later does not remove it from history. Use ~.gitignore~ for build output and local config, and environment variables or a secrets manager for credentials.`],
    ['git-merge', 'Merge, rebase, conflicts and undoing things', `**Merge** joins two branches, creating a **merge commit** with two parents; history shows what really happened. **Rebase** replays your commits on top of another branch, producing a straight line of history. **Golden rule: never rebase commits that others have already pulled**, because it rewrites their hashes.

| Goal | Command |
|---|---|
| Bring main into my branch (keep history) | ~git merge main~ |
| Bring main into my branch (linear) | ~git rebase main~ |
| Combine several commits into one | ~git rebase -i HEAD{~}3~ (squash) |
| Take one commit from another branch | ~git cherry-pick <hash>~ |
| Save work-in-progress | ~git stash~ / ~git stash pop~ |

**Conflicts** happen when both sides changed the same lines. Git marks the file with ~<<<<<<<~, ~=======~, ~>>>>>>>~; you edit to the final content, ~git add~ the file, and continue (~git merge --continue~ or ~git rebase --continue~).

**Undoing, from safest to riskiest:**
- ~git restore file~: discard unstaged edits to a file.
- ~git restore --staged file~: unstage.
- ~git revert <hash>~: make a **new** commit that undoes an old one. Safe on shared branches.
- ~git reset --soft HEAD{~}1~: undo the last commit, keep changes staged. ~--mixed~ (default) keeps them unstaged. ~--hard~ **discards** them.
- ~git reflog~: a log of where HEAD has been; your lifeline for recovering "lost" commits.`],
    ['workflows', 'Branching strategies and code review', `**Trunk-based development:** everyone merges small changes to ~main~ at least daily, behind **feature flags** if unfinished. Short-lived branches (hours to two days). Best with strong automated tests; it is what high-performing teams tend to use.

**GitHub flow:** branch from ~main~, open a **pull request** (PR), review, merge, deploy. Simple and common.

**Git Flow:** long-lived ~develop~, ~release/*~ and ~hotfix/*~ branches. Suits packaged software with scheduled releases; heavy for web apps.

**Pull requests and code review:**
- Keep PRs **small** (a few hundred lines at most) and focused; large PRs get shallow reviews.
- The description says **what changed, why, how it was tested**, and links the ticket.
- Reviewers check correctness, readability, tests, security, naming, and design, in that order of importance, and distinguish **blocking** issues from **nits**. Be kind and specific: suggest, do not command.
- Authors respond to every comment, push fixes, and do not take feedback personally.
- Automate the boring checks (formatting, linting, tests) so humans spend attention on design.

**Protect main:** require passing CI and at least one approval, forbid force-push, and prefer squash or rebase merges for a clean history.

Good review habits are a frequent interview topic: describe how you give feedback, how you handle disagreement, and how you keep a review from blocking a teammate for days.`],
    ['ci', 'Continuous integration', `**Continuous integration (CI)** means every change is merged into the shared branch often and **automatically built and tested**. The point is fast feedback: a broken change is found minutes after it is written, while the author still remembers it.

A typical CI pipeline for a pull request:
1. **Checkout** the code.
2. **Install dependencies** (with caching so it is fast).
3. **Lint and format check**, then **type check**.
4. **Unit tests**, then **integration tests** (often with a real database in a container).
5. **Build** the artifact (a bundle, a binary, a container image).
6. **Security scans**: dependency vulnerabilities, secret detection, static analysis.
7. Report status back to the PR; block the merge if it fails.

~~~
# .github/workflows/ci.yml (GitHub Actions, abbreviated)
on: [pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm test
~~~

**Make CI trustworthy:** keep it fast (under about 10 minutes), fix or delete **flaky tests** immediately (a test that fails randomly teaches people to ignore red builds), run the same commands locally and in CI, and never skip it for "a quick fix".

**Test pyramid:** many fast unit tests, fewer integration tests, a few end-to-end tests. Inverting it (mostly slow UI tests) makes pipelines slow and brittle.`],
    ['cd', 'Continuous delivery, deployment and releases', `**Continuous delivery:** every change that passes the pipeline is **ready** to release at any time; a human presses the button. **Continuous deployment:** it releases automatically. Both rely on the same foundation: automated tests, reproducible builds and easy rollback.

**Build once, deploy the same artifact everywhere** (dev, staging, production). Configuration changes between environments; the artifact does not.

**Release strategies, from simplest to safest:**
- **Rolling:** replace instances a few at a time.
- **Blue-green:** run the new version (green) next to the old (blue) and switch traffic instantly; roll back by switching back.
- **Canary:** send a small percentage (1 to 5 percent) of real traffic to the new version, watch error rate and latency, then increase.
- **Feature flags:** deploy code switched **off**, then turn it on for staff, then for a percentage of users. This separates **deploying** (shipping code) from **releasing** (exposing a feature) and gives an instant kill switch. Remove old flags to avoid clutter.

**Database changes** need care: use backward-compatible migrations (add a nullable column first, deploy code that writes both, backfill, switch reads, drop the old column later) so old and new code can run together during a rollout.

**Metrics that show delivery health (DORA):** deployment frequency, lead time for changes, change failure rate, and time to restore service. Fast **and** stable go together.

**Be ready to roll back:** keep the previous artifact, know the command, and practise it. A deploy you cannot undo is a gamble.`],
    ['quality', 'Quality practices that make delivery safe', `**Testing in layers.** Unit tests (a function or class in isolation, with fakes for dependencies), integration tests (several parts plus a real database or queue), contract tests (a client and a server agree on an interface), end-to-end tests (the whole system through its UI or API), and performance and security tests where they matter.

**Test-driven development (TDD):** write a failing test, make it pass with the simplest code, then refactor. The tests become a safety net and a specification. It is a design tool as much as a testing one.

**What a good test looks like:** it is fast, deterministic, independent of other tests, readable (arrange, act, assert), and fails for one clear reason. Test behaviour, not implementation details, so refactors do not break tests.

**Code quality aids:** linters and formatters (consistent style with no debates), static type checking, code coverage as a **hint** (a covered line is not necessarily a tested behaviour), and **mutation testing** to check that tests notice injected bugs.

**Production feedback:** logs, metrics and traces; alerts on symptoms users feel (errors, latency) rather than on every server blip; **blameless postmortems** after incidents, focused on what in the system allowed the failure and what to change.

**Documentation that stays true:** a README that explains how to run and test the project, ADRs for decisions, API docs generated from code or an OpenAPI file, and runbooks for on-call.

**Technical debt** is a loan: sometimes worth taking to hit a date, but track it, give it interest in your estimates, and schedule repayment.`]
  ],
  q: [
    ['What is the safest way to undo a commit that is already on a shared branch?', ['git reset --hard', 'git revert', 'git push --force', 'Delete the branch'], 1, 'Revert adds a new commit that undoes the old one without rewriting shared history.'],
    ['What is the golden rule of rebasing?', ['Always rebase main', 'Never rebase commits others have already pulled', 'Rebase only on Fridays', 'Rebase instead of committing'], 1, 'Rebasing rewrites commit hashes, which breaks colleagues who based work on them.'],
    ['What does a WIP limit do in Kanban?', ['Limits team size', 'Caps work in progress so tasks get finished', 'Limits story points', 'Limits code review length'], 1, 'It exposes bottlenecks and keeps flow smooth.'],
    ['What is the difference between continuous delivery and continuous deployment?', ['None', 'Delivery keeps changes releasable and a human releases; deployment releases automatically', 'Deployment needs no tests', 'Delivery is only for mobile apps'], 1, 'Both automate the pipeline; deployment removes the manual approval step.'],
    ['Why use feature flags?', ['To make code faster', 'To separate deploying code from releasing a feature and allow instant disable', 'To replace tests', 'To avoid code review'], 1, 'A flag lets you ship code dark, enable gradually and switch off instantly.'],
    ['Which release strategy sends a small share of real traffic to the new version first?', ['Blue-green', 'Canary', 'Big bang', 'Waterfall'], 1, 'Canary releases limit the blast radius and give early signals.'],
    ['What does ~git reflog~ help with?', ['Compressing the repo', 'Recovering commits that seem lost by showing where HEAD has been', 'Sorting branches', 'Formatting code'], 1, 'The reflog records HEAD movements, letting you find and restore earlier states.'],
    ['What is velocity in Scrum best used for?', ['Ranking developers', 'Forecasting how much work a team can take on', 'Counting bugs', 'Setting salaries'], 1, 'It is a planning aid for the team, not a performance score.'],
    ['What makes a test flaky?', ['It runs fast', 'It sometimes passes and sometimes fails with no code change', 'It uses mocks', 'It tests one function'], 1, 'Flaky tests erode trust in CI and should be fixed or removed quickly.'],
    ['Why should secrets never be committed to Git even if deleted afterwards?', ['Git forbids it', 'They remain in history and must be considered compromised', 'It slows the build', 'Branches do not support them'], 1, 'Anyone with the repo history can recover them, so rotate the secret.']
  ],
  c: [
    ['git-hash', 'What is a Git commit?', 'A snapshot with a hash, message, author and pointer(s) to parent commit(s).'],
    ['git-branch', 'What is a branch?', 'A movable label pointing at a commit. HEAD points at the branch you are on.'],
    ['git-stage', 'Git’s three areas?', 'Working directory, staging area (index), repository.'],
    ['git-merge-rebase', 'Merge vs rebase?', 'Merge keeps true history with a merge commit. Rebase replays commits to make a straight line; never on shared commits.'],
    ['git-revert-reset', 'revert vs reset?', 'revert adds a new undo commit (safe when shared). reset moves the branch pointer (rewrites history; --hard discards work).'],
    ['git-stash', 'What does git stash do?', 'Shelves uncommitted changes so you can switch tasks; git stash pop brings them back.'],
    ['git-cherry', 'What does cherry-pick do?', 'Applies one chosen commit from another branch onto the current branch.'],
    ['sdlc-trunk', 'Trunk-based development?', 'Small changes merged to main at least daily, behind feature flags if unfinished.'],
    ['sdlc-ci', 'What is CI?', 'Merging often and automatically building and testing every change for fast feedback.'],
    ['sdlc-cd', 'Continuous delivery vs deployment?', 'Delivery: always releasable, human triggers release. Deployment: releases automatically.'],
    ['sdlc-bg', 'Blue-green deployment?', 'Run old and new side by side and switch traffic at once; roll back by switching back.'],
    ['sdlc-canary', 'Canary release?', 'Send a small percentage of traffic to the new version, watch metrics, then ramp up.'],
    ['sdlc-dora', 'DORA metrics?', 'Deployment frequency, lead time for changes, change failure rate, time to restore service.'],
    ['sdlc-dod', 'Definition of done?', 'A shared checklist (reviewed, tested, documented, deployed) that a story must meet.'],
    ['sdlc-debt', 'Technical debt?', 'Shortcuts that make future work slower. Track it and repay it deliberately.'],
    ['sdlc-tdd', 'What is TDD?', 'Write a failing test, make it pass simply, refactor. Repeat.']
  ]
});
