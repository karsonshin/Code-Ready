# Brief: ingesting an outside study repo into Offer Ready

Source: `D:\Projects\dsaGod\Data-Structures-and-Algorithms-Python-master` (git-ignored; never edit or commit it). PDF text is already extracted to the folder named in your prompt, with `===== PAGE n =====` markers. If a page refers to a figure or looks garbled, Read the PDF itself with `pages`.

Goal: **lose nothing useful** (every hint, pattern, warning, edge case, piece of advice, technique, comparison table, interview tip) and **add** it to the app so the lessons get richer. Keep the app's voice (read `tools/ROUND6-BRIEF.md`: plain words, analogy first where it helps, why it matters). Never delete or rewrite existing app content.

## Copyright (hard rule)
The source has no license and includes commercial books; the app is public. Take **ideas and facts only**. Write every sentence yourself, write your own code examples (do not copy the source's code, tables' wording, exercises or problem statements), and use your own numbers in worked examples.

## Accuracy
The source has mistakes and dated advice (old Python, C-only idioms). Verify, run your code with Python 3, translate C into Python (keep a short C note only where it teaches something about memory). Fix, do not repeat, errors and list them in your ledger.

## Where content goes (write ONLY your own files)
1. `data/plus/<your-name>.js`: notes attached to existing lessons:
```js
(function () {
  var OR = (window.OR = window.OR || {}); var P = (OR.plus = OR.plus || {});
  (P['heaps'] = P['heaps'] || []).push({ title: 'Building a heap is O(n), not O(n log n)', body: `markdown, 60-300 words`, src: 'textbook' });
})();
```
Keys are existing topic ids (`data/curriculum.js`) or CS track ids (`data/cs/*.js`). Read the target lesson (and `data/extras/<id>.js`) first and add only what is **not already there**.
2. If material fits no lesson (e.g. Python language features, a data structure the app lacks, competitive-programming technique), you may write a new CS track `data/cs/<new-id>.js` in the format of `tools/ROUND5-BRIEF.md`, using only the id(s) your prompt gives you.
3. `tools/ingest/<your-name>.md`: the coverage ledger. One line per source file or chapter/page range: what you took and where it went (`-> plus:heaps`), "already covered in <id>", or "left out: reason". **No silent skips.** End with "Errors found in source" and "Not sure".

## Work in batches, save as you go
You may be cut off by a usage limit. After each batch (about 20-30 files or 50 pages), write your plus file and append to the ledger before reading on. If your files already exist, read the ledger and continue where it stops.

## Before finishing
`node --check` your files, `node tools/check_plus.js data/plus/<your-name>.js` must print "plus OK", and `node tools/check_track.js` must pass for any new track. Do a second pass over your ledger against the source for missed items. Final message under 120 words. Do not edit index.html, app code or other agents' files.
