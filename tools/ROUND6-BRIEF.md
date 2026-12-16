# Brief: round 6 (student-friendly content) for Offer Ready

Read `tools/ROUND5-BRIEF.md` first: the track format, the teaching rules, the resume facts and the verification rules all still apply. This brief adds the student layer.

The learner is a CS student (ASU Online, graduating May 2027, previously UW) interviewing now. They said: *"make the content digestible for a student; I like the analogy of a queue and waiting in line; I want to know why I am learning this, why it matters, and how it connects into my brain of CS knowledge."*

## The student layer (every track and every section)

1. **Analogy first.** Each section opens with one concrete everyday picture (a queue is a line at a coffee shop; a hash map is a coat-check; a mutex is the one key to a bathroom; a cache is the notes on your desk vs the library). Then the precise definition, then how it really works. Say where the analogy breaks ("a real coat-check never has two coats on one ticket; a hash map can: that is a collision").
2. **Why it matters** in one or two sentences per section: what goes wrong in real software if you do not know this, or what it lets you build. Tie it to something the learner has met (their Node/Express/MySQL/AWS project, a phone app, a game, a bank transfer).
3. **How it connects.** Name the neighbouring ideas ("this is the same trade-off as caching vs consistency in databases"; "this is what the OS scheduler does for threads") and link them with in-app routes where a page exists.
4. Plain words, short sentences, define every term at first use, no unexplained acronyms. A smart 19-year-old with one year of CS should follow it without Googling.
5. Accuracy beats cleverness. If an analogy would mislead on an important point, pick a different one or state the limit. Verify facts you are not certain of (WebSearch/WebFetch for anything time-sensitive; run code and SQL you show).

## New top-level fields on a track (all optional for old tracks, REQUIRED for General Education tracks)

```js
why: `md, 80-160 words: why a CS student should learn this, what it unlocks, where it shows up in real jobs and interviews`,
connects: [ ['Operating systems', '#/cs/os', 'one phrase on how they relate'], ['Heaps', '#/topic/heaps', '...'] ],   // 3-6 real in-app routes
analogy: 'one sentence: the whole track as a picture (shown under the title)',
```
Routes you may link: `#/topic/<id>` (ids in data/curriculum.js), `#/cs/<id>`, `#/certs/<id>`, `#/gened/<id>`, `#/skills/<id>`, `#/system-design/...`, `#/patterns`, `#/learn`. Only link routes that exist (check the files).

## General Education (OR.gened, `data/gened/<id>.js`)

A new tab for the knowledge a CS student needs that CS courses usually skip. **More than a one-page overview, less than a full course**: roughly what an interested non-major picks up in a good intro course, aimed at "how this shows up in building software". Track format from ROUND5 (`OR.gened.push({ id, order, title, blurb, minutes, group, why, connects, analogy, sections, quiz, cards, related })`), 10-14 sections of 250-500 words, 10-14 quiz questions, 15-22 cards. `group` is the area name. Each section must say where the topic shows up in software or tech work. Include small runnable examples (Python or SQLite; run them) and worked numbers. Verify with `node --check` and `node tools/check_track.js data/gened/<id>.js`.

## Improving an existing track in place

You edit the files named in your assignment (nobody else touches them). For each section:
- If it lacks an everyday analogy, add one at the start (2-4 sentences) and where it breaks.
- Add a short **Why it matters** line and, where natural, a **Connects to** line with in-app links.
- Fix anything inaccurate, outdated for Dec 2026, or confusing; define undefined terms; add a missing concept if a student would be lost without it (a new section is fine; keep ids stable and unique; keep quiz and card ids stable).
- Keep the right answer first in quiz `choices`. Do not shrink content; deepen and clarify.
- Fill the track's top-level `why`, `connects`, `analogy`.
- Keep a short change log as the last lines of your final message: what you fixed (factual errors especially), what you added.
Re-run `node --check` and `node tools/check_track.js <file>` (old CS tracks may fail the length rules for sections-count; do not pad: just ensure no NEW problems).
