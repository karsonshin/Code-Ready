"""Engine and lesson check: drives the real app from file:// and asserts the core learning flows,
including the resume stack, project walkthroughs, concept map, categorized tech feed and refresh-safe
Daily Signal, end-to-end system design simulator, with no console errors and no horizontal scroll at phone width.

A complete test topic (every schema section) is injected before the app loads; it never ships. A second
pass runs without it against the real lessons in data/topics/.
Run:  python tools/check_engine.py [screenshot-dir]
Needs the playwright Python package and Google Chrome.
"""
import os, sys, json, tempfile
from playwright.sync_api import sync_playwright

ROOT = "file:///" + os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "index.html")).replace("\\", "/")
CHROME = os.environ.get("CHROME_PATH", r"C:\Program Files\Google\Chrome\Application\chrome.exe")
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(tempfile.gettempdir(), "offer-ready-shots")

FIXTURE = r"""
window.OR = window.OR || {};
OR.viz = { 'test-viz': { mount: function (host, o) { host.innerHTML = '<p id="viz-ok">Visualizer mounted.</p>'; o.mark('expand'); return { destroy: function () {} }; } } };
OR.topics = [{
  id: 'sliding-window',
  hook: 'Test hook: the window that grows and shrinks.',
  cues: ['A **contiguous** subarray or substring', 'A condition on its sum, length or contents'],
  intuition: 'Test intuition paragraph.\n\n- point one\n- point two',
  viz: 'test-viz',
  template: { title: 'Variable window', code: {
    py: 'def longest(s):\n    seen, left, best = set(), 0, 0  #> state for the window\n    for right, ch in enumerate(s):  #@expand > grow by one\n        while ch in seen:  #@shrink\n            seen.remove(s[left]); left += 1\n        seen.add(ch)\n        best = max(best, right - left + 1)\n    return best',
    js: 'function longest(s) {\n  const seen = new Set(); let left = 0, best = 0; //> state for the window\n  for (let right = 0; right < s.length; right++) { //@expand\n    while (seen.has(s[right])) seen.delete(s[left++]); //@shrink\n    seen.add(s[right]);\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}' } },
  complexity: { time: 'O(n)', space: 'O(k)', why: 'Each index enters and leaves once.', trap: 'The inner while loop is still O(n) total.' },
  variations: [{ name: 'Fixed window', body: 'Slide a window of size k.' }],
  worked: [{ lc: 3, restate: 'Restated.', examples: 'Examples.', brute: 'Brute.', insight: 'Insight.', code: { py: 'def f():\n    return 1' }, complexity: 'O(n).', say: 'Say this.', followups: [{ q: 'What if Unicode?', a: 'Use a map.' }] }],
  practice: [
    { lc: 3, hints: ['Track what is inside the window.', 'Shrink from the left on a repeat.'],
      solution: { explain: 'Grow right, shrink left.', code: { py: 'class Solution:\n    def lengthOfLongestSubstring(self, s):\n        return 0' } },
      starter: { js: 'function lengthOfLongestSubstring(s) {\n  \n}', py: 'class Solution:\n    def lengthOfLongestSubstring(self, s: str) -> int:\n        ' },
      tests: { fn: 'lengthOfLongestSubstring', cases: [{ args: ['abcabcbb'], out: 3 }, { args: ['bbbbb'], out: 1 }, { args: [''], out: 0 }] } },
    { lc: 424 }, { lc: 76 }],
  mistakes: ['Forgetting to shrink.', 'Off by one on the length.'],
  quiz: [
    { kind: 'complexity', q: 'Time for the variable window?', choices: ['O(n)', 'O(n^2)', 'O(log n)'], answer: 0, explain: 'Amortized.' },
    { kind: 'pattern', q: 'Which apply?', choices: ['Contiguous', 'Sorted pairs', 'Window condition'], answer: [0, 2], explain: 'Both cues.' },
    { kind: 'bug', q: 'What is wrong?', code: 'best = right - left', choices: ['Missing + 1', 'Nothing'], answer: 0, explain: 'Length is inclusive.' }],
  flashcards: [{ id: 'a', front: 'Front A', back: 'Back A' }, { id: 'b', front: 'Front B', back: 'Back B' }, { id: 'c', front: 'Front C', back: 'Back C' }],
  deeper: [{ title: 'Good link', url: 'https://example.com/', note: 'Note.', time: '10 min' }, { title: 'Bad link', url: 'javascript:alert(1)' }]
}];
OR.topics.push = function () { return this.length; }; // real lesson files (data/topics/*.js) stay out of the engine checks
"""

errors, checks = [], []
def ok(cond, what):
    checks.append(what)
    if not cond: raise AssertionError(what)

def set_code(pg, text):
    """Type code into the editor: Monaco once it has loaded (the textarea is hidden then), else the textarea."""
    try: pg.wait_for_selector(".ide-box .monaco-editor", timeout=15000)
    except Exception: pg.fill(".editor-text", text); return
    pg.evaluate("t => monaco.editor.getEditors()[0].setValue(t)", text)

def no_overflow(pg, label):
    w = pg.evaluate("document.documentElement.scrollWidth"); v = pg.evaluate("innerWidth")
    ok(w <= v, f"{label}: no horizontal scroll ({w} <= {v})")

def onboard(pg):
    pg.goto(ROOT + "#/onboarding"); pg.wait_for_selector("#ob-form"); pg.click("button[type=submit]"); pg.wait_for_selector(".today")
    pg.evaluate("document.querySelectorAll('.toast').forEach(t => t.remove())")

def go(pg, hash, sel):
    pg.goto(ROOT + hash); pg.wait_for_selector(sel); pg.wait_for_timeout(250)
    pg.evaluate("document.querySelectorAll('.toast').forEach(t => t.remove())")

def functional(pg):
    # A fresh learner has no Daily Signal prompts until they have seen study material.
    go(pg, "#/daily", "[data-daily-start]")
    ok(pg.locator("[data-daily-start]").is_disabled() and "0 previously seen questions available" in pg.inner_text(".daily-start"), "Daily Signal: unseen material does not unlock a round")

    # Problem browser
    go(pg, "#/problems", "#pb-rows tr")
    total = pg.evaluate("OR.problems.length")
    ok(pg.locator("#pb-rows tr").count() == total, f"problems: all {total} rows")
    pg.click('[data-f="diff"][data-v="Hard"]'); pg.wait_for_timeout(150)
    hard = pg.locator("#pb-rows tr").count()
    ok(0 < hard < total and all(pg.locator("#pb-rows .diff").nth(i).inner_text() == "Hard" for i in range(hard)), "problems: difficulty filter")
    pg.click('[data-f="diff"][data-v=""]'); pg.fill('input[name="q"]', "window"); pg.wait_for_timeout(300)
    ok(set(pg.eval_on_selector_all("#pb-rows tr", "rs => rs.map(r => +r.dataset.lc)")) >= {76, 239}, "problems: text search")
    pg.reload(); pg.wait_for_selector("#pb-rows tr")
    ok(pg.input_value('input[name="q"]') == "window", "problems: filters survive reload")
    pg.select_option('[data-status-for="76"]', "attempted")
    ok(pg.evaluate("OR.store.problem(76).status") == "attempted", "problems: inline status change saves")

    # Problem page: ladder, solution, notes, timer, runner
    go(pg, "#/problem/3", ".ladder")
    ok(pg.locator(".rung").count() == 3, "problem: ladder = pattern + 2 written hints")
    pg.click("[data-hint]"); pg.click("[data-hint]")
    ok(pg.locator(".rung[data-open]").count() == 2 and pg.evaluate("OR.store.problem(3).hints") == 2, "problem: hints open one at a time and are logged")
    pg.click("[data-solution]"); ok(pg.locator("#pd-solution .code").count() == 1, "problem: solution shows on request")
    pg.fill("#pd-note-text", "remember the left pointer"); pg.wait_for_timeout(700)
    ok(pg.evaluate("OR.store.problem(3).notes") == "remember the left pointer", "problem: notes autosave")
    pg.click('[data-t="toggle"]'); pg.wait_for_timeout(1200); pg.click('[data-t="toggle"]')
    ok(pg.evaluate("OR.store.problem(3).minutes") > 0, "problem: timer logs time")
    pg.click('[data-run-lang="js"]')
    set_code(pg, "function lengthOfLongestSubstring(s) {\n  const seen = new Map(); let left = 0, best = 0;\n  for (let r = 0; r < s.length; r++) {\n    if (seen.has(s[r]) && seen.get(s[r]) >= left) left = seen.get(s[r]) + 1;\n    seen.set(s[r], r); best = Math.max(best, r - left + 1);\n  }\n  return best;\n}")
    pg.click('[data-c="run"]'); pg.wait_for_selector(".out-sum", timeout=8000)
    ok("3 of 3 passed" in pg.inner_text(".out-sum"), "problem: JS solution passes its tests")
    pg.click('[data-status="solved"]')
    rv = pg.evaluate("OR.store.problem(3).review")
    ok(rv and rv["stage"] == 0, "problem: solved with hints starts review at the 1-day step")

    # Review queue
    pg.evaluate("OR.store.update(s => { s.problems[3].review.due = OR.today(); })")
    go(pg, "#/review", ".page")
    ok(pg.locator('[data-rv="ok"]').count() == 1, "review: due problem listed")
    pg.click('[data-rv="ok"]'); pg.wait_for_timeout(200)
    ok(pg.evaluate("OR.store.problem(3).review.stage") == 1, "review: cold solve moves it up a step")

    # Topic lesson with every section
    go(pg, "#/topic/sliding-window", ".tp-body")
    secs = pg.eval_on_selector_all(".tp-sec", "s => s.map(x => x.dataset.sec)")
    ok(secs == ["cues", "intuition", "breakdown", "think", "visual", "template", "complexity", "variations", "worked", "practice", "drills", "mistakes", "quiz", "cards", "deeper", "next"], "topic: all 16 sections in order (the fixture shares an id with a real topic, so data/extras merges into it)")
    ok(pg.locator("#viz-ok").count() == 1 and pg.locator('#tp-template .ln.cur[data-mark="expand"]').count() == 2, "topic: visualizer mounts and lights the template line")
    ok(pg.locator(".deeper li").count() == 1, "topic: non-http links are dropped")
    ok(pg.locator('#tp-template .code-pane[data-l="py"]').is_visible(), "code: Python pane shows by default")
    pg.click('#lang-seg [data-lang="js"]')
    ok(pg.locator('#tp-template .code-pane[data-l="js"]').is_visible() and not pg.locator('#tp-template .code-pane[data-l="py"]').is_visible(), "code: global toggle switches panes")
    pg.click('#lang-seg [data-lang="java"]')
    ok(pg.locator('#tp-template .code-fb[data-l="java"]').is_visible() and pg.locator('#tp-template .code-pane[data-l="py"]').is_visible(), "code: missing language falls back with a note")
    pg.click('#lang-seg [data-lang="py"]')
    pg.hover('#tp-template .ln[data-note]')
    ok("state for the window" in pg.inner_text("#tp-template .code-note"), "code: line notes show on hover")
    ok("#>" not in pg.inner_text("#tp-template .code-body"), "code: note markers are stripped")
    # Quiz
    pg.check('.quiz-q[data-i="0"] input[value="0"]'); pg.click('.quiz-q[data-i="0"] [data-qz="check"]')
    ok(pg.get_attribute('.quiz-q[data-i="0"]', "data-state") == "right", "quiz: right answer graded right")
    pg.check('.quiz-q[data-i="1"] input[value="0"]'); pg.click('.quiz-q[data-i="1"] [data-qz="check"]')
    ok(pg.get_attribute('.quiz-q[data-i="1"]', "data-state") == "wrong", "quiz: partial multi-answer graded wrong")
    pg.check('.quiz-q[data-i="2"] input[value="0"]'); pg.click('.quiz-q[data-i="2"] [data-qz="check"]')
    best = pg.evaluate("OR.store.get().topics['sliding-window'].quiz.best")
    ok(abs(best - 2 / 3) < 1e-9 and "2/3" in pg.inner_text(".quiz-score"), "quiz: score recorded as topic best")
    pg.reload(); pg.wait_for_selector(".quiz-score")
    ok(pg.locator('.quiz-q[data-state]').count() == 3, "quiz: answers survive reload")

    # Flashcards
    go(pg, "#/flashcards/sliding-window", ".fc-card")
    pg.keyboard.press("Space"); ok(pg.locator("#fc-back").count() == 1, "cards: Space flips")
    pg.keyboard.press("1"); pg.wait_for_timeout(100)
    pg.keyboard.press("Space"); pg.keyboard.press("3"); pg.wait_for_timeout(100)
    pg.keyboard.press("Space"); pg.keyboard.press("4"); pg.wait_for_timeout(100)
    ok("4 / 4" in pg.inner_text(".fc-meta"), "cards: Again re-queues the card this session")
    pg.keyboard.press("Space"); pg.keyboard.press("3"); pg.wait_for_timeout(100)
    ok(pg.locator(".fc-done").count() == 1 and pg.evaluate("OR.store.get().activity[OR.today()].newCards") == 3, "cards: session ends, new cards counted")

    # Topic with no lesson yet
    go(pg, "#/topic/two-pointers", ".tp")
    ok(pg.locator(".tp > .banner").count() == 1 and pg.locator(".tp-practice tbody tr").count() == pg.evaluate("OR.problems.filter(p => p.topic === 'two-pointers').length"), "topic: lesson-less topic shows bank problems")

    # Playground (JS; Python is covered by the runner smoke test because it needs the network)
    go(pg, "#/playground", ".cpanel")
    pg.click('[data-run-lang="js"]'); pg.click('[data-c="run"]'); pg.wait_for_selector(".out-logs", timeout=8000)
    ok('"s",4' in pg.inner_text(".out-logs"), "playground: JS starter runs")

    # Resume skills and project walkthroughs
    go(pg, "#/skills", "[data-skill-list]")
    total_skills = pg.evaluate("OR.resumeStack.skills.length")
    ok(pg.locator('[data-skill-list] .csf-card[href^="#/skills/"]').count() == total_skills, "My Stack: every resume skill has a lesson page")
    ok(pg.locator(".stack-projects .stack-project-card").count() == pg.evaluate("OR.resumeStack.projects.length") and
       pg.locator(".stack-projects").evaluate("(el) => !!(el.compareDocumentPosition(document.querySelector('[data-skill-list]')) & Node.DOCUMENT_POSITION_FOLLOWING)"),
       "My Stack: project walkthroughs appear above the skills list")
    go(pg, "#/skills/python", ".tp-body")
    ok("Mental model" in pg.inner_text(".tp-body") and "Project evidence" in pg.inner_text(".tp-body"), "My Stack: lesson explains the concept and resume evidence")
    pg.click('[data-lesson-done="true"]')
    go(pg, "#/skills", "[data-skill-list]")
    pg.select_option("[data-skill-status]", "done")
    ok(pg.locator('[data-skill-list] .csf-card[href^="#/skills/"]').count() == 1, "My Stack: completion filter shows finished skills")

    # Quick Learn aggregates the student's existing curriculum and preserves completion filters.
    go(pg, "#/learn", "#ql-list")
    areas = pg.evaluate("Array.from(new Set(OR.quickLearn.bites().map(b => b.area)))")
    ok(all(x in areas for x in ["General Education", "Certifications", "My stack", "Resume projects", "AI"]), "Quick Learn: lessons include General Education, certifications, stack, projects, and AI")
    ok(pg.evaluate("OR.quickLearn.bites().some(b => b.id.indexOf('cs-ai-foundations-') === 0 && b.area === 'AI')"), "Quick Learn: AI foundations contributes review bites")
    pg.select_option("#ql-src", label="General Education")
    ok(pg.locator("#ql-list .ql-item").count() > 0, "Quick Learn: source filter shows General Education lessons")
    pg.select_option("#ql-src", label="All sources")
    pg.select_option("#ql-status", "todo")
    ok(pg.locator("#ql-list .ql-item").count() > 0, "Quick Learn: not-completed filter keeps new lessons visible")

    # Core CS tracks precede specialized data tracks.
    go(pg, "#/cs", ".csf")
    track_order = pg.locator(".section-title").all_inner_texts()
    ok(track_order.index("CS fundamentals") < track_order.index("Data engineering") < track_order.index("Data science"), "CS fundamentals: core track appears before data specializations")
    track_links = pg.locator('.csf-card[href^="#/cs/"]').evaluate_all("els => els.map(el => el.getAttribute('href'))")
    ok(track_links.index("#/cs/ai-foundations") < track_links.index("#/cs/ai-engineering") < track_links.index("#/cs/data-engineering"), "AI foundations: concepts precede the applied AI and data tracks")
    core_tracks = ["software-engineering", "programming-languages", "web-platform", "cybersecurity", "cryptography", "blockchain", "distributed-systems"]
    ok(all(track_links.index("#/cs/" + track) < track_links.index("#/cs/data-engineering") for track in core_tracks), "CS fundamentals: new core courses appear before data specializations")
    go(pg, "#/cs/ai-foundations", ".tp-body")
    ai_text = pg.inner_text(".tp-body")
    ok(all(term in ai_text.lower() for term in ["backpropagation", "neural network", "lambda calculus", "next-token", "retrieval-augmented"]), "AI foundations: lesson covers core model, training, language and application concepts")
    ok(pg.locator(".tp-body .tp-sec").count() >= 18, "AI foundations: foundational lesson sections render")
    pg.click('[data-lesson-done="true"]')
    pg.reload()
    pg.wait_for_selector(".learn-tools")
    ok(pg.locator('[data-lesson-done="false"]').count() == 1, "AI foundations: lesson completion survives a page refresh")

    go(pg, "#/projects", ".portfolio-project-card")
    total_projects = pg.evaluate("OR.resumeStack.projects.length")
    ok(pg.locator(".portfolio-project-card").count() == total_projects, "projects: all resume projects have walkthroughs")
    go(pg, "#/projects/digiclips", ".portfolio-flow")
    ok(pg.locator(".portfolio-flow li").count() > 0 and "Architecture" in pg.inner_text(".portfolio-fact"), "projects: walkthrough shows architecture and system flow")

    # Categorized feed and interactive concept map
    go(pg, "#/tech", "#tn-feed")
    total_feed = pg.evaluate("OR.techFeed.items.length")
    ok(pg.locator(".tn-feed-card").count() == total_feed, "tech pulse: daily feed renders every post as a card")
    category = pg.evaluate("OR.techFeed.items[0].a")
    expected_category = pg.evaluate("(a) => OR.techFeed.items.filter(x => x.a === a).length", category)
    pg.click('#tn-fa [data-fa="' + category + '"]')
    ok(pg.locator(".tn-feed-card").count() == expected_category, "tech pulse: category filter narrows the feed")
    pg.click('#tn-fa [data-fa=""]')
    pg.fill("#tn-feed-q", "AWS"); pg.wait_for_timeout(200)
    ok(pg.locator(".tn-feed-card").count() < total_feed, "tech pulse: headline search narrows the feed")
    go(pg, "#/concept-map", "[data-map-svg]")
    expected_nodes = pg.evaluate("OR.curriculum.length + OR.cs.length + OR.certs.length + OR.skills.length + OR.gened.length + OR.resumeStack.projects.length")
    ok(pg.locator("[data-map-key]").count() == expected_nodes and pg.locator(".map-edge").count() > 0, "concept map: all learning nodes and their links render")
    added_tracks = ["software-engineering", "programming-languages", "web-platform", "cybersecurity", "cryptography", "blockchain", "distributed-systems"]
    ok(pg.evaluate("(ids) => ids.every(id => OR.cs.some(track => track.id === id))", added_tracks), "concept map: new software, web, security, cryptography and distributed-systems tracks are registered")
    ok(pg.locator('[data-map-key="cs:software-engineering"]').count() == 1 and
       "Software engineering and testing" in pg.locator('[data-map-key="cs:software-engineering"]').evaluate("el => el.getAttribute('aria-label')"),
       "concept map: new CS courses appear as connected learning nodes")
    pg.locator("[data-map-key]").first.click()
    ok(pg.locator("[data-map-detail] a").count() == 1, "concept map: selecting a node exposes its lesson link")
    before = pg.get_attribute("[data-map-world]", "transform")
    pg.click('[data-map-zoom="in"]')
    ok(pg.get_attribute("[data-map-world]", "transform") != before, "concept map: zoom control changes scale")
    pg.select_option("[data-map-group]", label="CS fundamentals")
    ok(pg.locator("[data-map-key]").count() == pg.evaluate("OR.cs.length"), "concept map: area filter updates the graph")

    # Interactive end-to-end software development and request simulator.
    go(pg, "#/system-design", "[data-flow-svg]")
    ok(pg.locator("[data-flow-node]").count() == pg.evaluate("OR.sd.developmentFlow.nodes.length"), "system design flow: every configured stage renders")
    pg.locator('[data-flow-node="cache"]').click()
    pg.select_option('[data-flow-choice="cache"]', "redis")
    pg.select_option("[data-flow-profile]", "media")
    pg.click("[data-flow-run]")
    ok("Media upload" in pg.inner_text("[data-flow-result]") and
       pg.locator('[data-flow-node="object-storage"].is-active').count() == 1 and
       pg.locator('[data-flow-edge="runtime>object-storage"].is-active').count() == 1,
       "system design flow: media profile highlights storage and explains the simulated stack")
    pg.select_option("[data-flow-scenario]", "queue-backlog")
    pg.click("[data-flow-run]")
    ok(pg.locator('[data-flow-node="queue"].is-active').count() == 1 and
       pg.locator('[data-flow-node="worker"].is-active').count() == 1 and "queue age" in pg.inner_text("[data-flow-result]"),
       "system design flow: queue scenario traces queue, worker and backlog guidance")
    node = pg.locator('[data-flow-node="runtime"]')
    before = node.get_attribute("transform")
    box = node.bounding_box()
    pg.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
    pg.mouse.down(); pg.mouse.move(box["x"] + box["width"] / 2 + 56, box["y"] + box["height"] / 2 + 24, steps=4); pg.mouse.up()
    after = pg.locator('[data-flow-node="runtime"]').get_attribute("transform")
    ok(after != before, "system design flow: pointer drag repositions a stage and its links")
    pg.click("[data-flow-reset]")
    original = pg.evaluate("OR.sd.developmentFlow.nodes.find(n => n.id === 'runtime')")
    ok(pg.locator('[data-flow-node="runtime"]').get_attribute("transform") == f"translate({original['x']} {original['y']})",
       "system design flow: reset restores the default map layout")

    # Daily Signal only draws from questions already checked or flashcards already shown.
    go(pg, "#/daily", "[data-daily-start]")
    available = int(pg.locator(".daily-start").inner_text().split("previously seen questions available")[0].split("·")[-1].strip())
    ok(available >= 5 and not pg.locator("[data-daily-start]").is_disabled(), "Daily Signal: five seen questions unlock a round")
    pg.click("[data-daily-start]")
    pg.wait_for_selector(".daily-question")
    seen = pg.evaluate("""() => {
      const s = OR.store.get(), run = s.drafts.daily5.current, quiz = s.drafts.quizSeen || {};
      const quick = (s.drafts.ql || {}).seenQuestions || {}, cards = s.drafts['fc:shown'] || {};
      return run.questions.length === 5 && run.questions.every(q =>
        q.type === 'card' ? !!cards[q.id.slice(5)] || ((s.cards[q.id.slice(5)] || {}).seen || 0) > 0 :
        q.type === 'quick' ? !!quick[q.id] : !!quiz[q.id]);
    }""")
    ok(seen, "Daily Signal: every generated prompt was previously seen")
    snapshot = pg.evaluate("JSON.stringify(OR.store.get().drafts.daily5.current.questions)")
    pg.reload(); pg.wait_for_selector(".daily-question")
    ok(pg.evaluate("JSON.stringify(OR.store.get().drafts.daily5.current.questions)") == snapshot, "Daily Signal: question set survives refresh")

def lesson(pg):
    """The real sliding-window lesson (no fixture): sections, visualizer frames, template sync, custom input."""
    go(pg, "#/topic/sliding-window", ".player")
    secs = pg.eval_on_selector_all(".tp-sec", "s => s.map(x => x.dataset.sec)")
    ok(len(secs) == 16 and secs[4] == "visual", "lesson: sliding window renders all 16 sections (13 core plus breakdown, think and drills)")
    bad = pg.evaluate("""() => {
      const brute = s => { let b = 0; for (let i = 0; i < s.length; i++) for (let j = i; j < s.length; j++) { if (new Set(s.slice(i, j + 1)).size === j - i + 1) b = Math.max(b, j - i + 1); } return b; };
      const bad = [];
      for (let k = 0; k < 400; k++) {
        let s = ''; const n = k % 13; for (let i = 0; i < n; i++) s += 'abcd '[Math.floor(Math.random() * 5)];
        const F = OR.viz['sliding-window'].frames(s), f = F[F.length - 1];
        if (f.best !== brute(s) || f.br - f.bl + 1 !== f.best) bad.push(s);
      }
      return bad; }""")
    ok(not bad, f"lesson: visualizer best matches brute force on 400 strings {bad[:3]}")
    pg.focus(".player"); pg.keyboard.press("ArrowRight")
    ok(pg.locator('#tp-template .ln.cur[data-mark="expand"]').count() >= 1, "lesson: stepping lights the template's expand line")
    while "Rule broke" not in pg.inner_text(".player-note"): pg.click('.player [data-c="fwd"]')
    ok(pg.locator(".va-cell.dup").count() == 2 and pg.locator('#tp-template .ln.cur[data-mark="check"]').count() >= 1, "lesson: a repeat marks both copies and the check line")
    pg.click('.player [data-c="reset"]')
    ok(pg.inner_text(".player-count").startswith("1 /"), "lesson: Reset returns to the first frame")
    pg.fill("#sw-in", "dvdf"); pg.click(".va-input [type=submit]")
    pg.focus(".player-track"); pg.keyboard.press("End")
    ok(pg.inner_text(".sw-best").startswith("3") and pg.locator(".va-cell.ok").count() == 3, "lesson: custom input reruns (dvdf -> 3)")
    pg.keyboard.press("Home"); pg.keyboard.press("ArrowRight")  # the last frame has no active step, so check mid-run
    ok(pg.locator('#tp-visual .ln.cur').count() >= 1 and pg.locator('#tp-visual .ln.cur').count() == pg.locator('#tp-template .ln.cur').count(), "lesson: the template copy under the visualizer lights in step")

def detective(pg):
    """Pattern Detective, fed by the lessons' detective cases."""
    go(pg, "#/detective", ".dt-case")
    ok(pg.locator(".dt-choice").count() == 4, "detective: a case with four choices")
    first = pg.inner_text(".dt-statement")
    pg.keyboard.press("1"); pg.wait_for_selector(".dt-verdict")
    tot = pg.evaluate("Object.values(OR.store.get().detective.byPattern).reduce((n, b) => n + b.total, 0)")
    ok(tot == 1 and pg.locator(".dt-choice.is-right").count() == 1 and pg.locator(".dt-table tbody tr").count() == 1, "detective: key 1 answers, scores and shows accuracy")
    pg.keyboard.press("n"); pg.wait_for_timeout(150)
    ok(pg.locator(".dt-verdict").count() == 0 and pg.inner_text(".dt-statement") != first, "detective: N moves to a new case")

SHOTS = [("problems", "#/problems", "#pb-rows tr"), ("problem", "#/problem/3", ".ladder"), ("topic", "#/topic/sliding-window", ".tp-body"),
         ("topic-empty", "#/topic/two-pointers", ".tp"), ("cards", "#/flashcards/sliding-window", "#fc-stage > *"), ("review", "#/review", ".page"),
         ("playground", "#/playground", ".cpanel"), ("tech", "#/tech", "#tn-feed"), ("concept-map", "#/concept-map", "[data-map-svg]"),
         ("system-design", "#/system-design", "[data-flow-svg]"), ("skills", "#/skills", "[data-skill-list]"), ("projects", "#/projects", ".portfolio-project-card")]

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME if os.path.isfile(CHROME) else None)
    for theme in ("light", "dark"):
        for label, vp, mobile in [("desktop", {"width": 1440, "height": 900}, False), ("mobile", {"width": 390, "height": 844}, True)]:
            ctx = b.new_context(viewport=vp, color_scheme=theme, is_mobile=mobile, has_touch=mobile)
            ctx.add_init_script(FIXTURE)
            pg = ctx.new_page()
            pg.route("https://hn.algolia.com/**", lambda route: route.fulfill(status=200, content_type="application/json", body='{"hits":[]}'))
            pg.on("console", lambda m, t=f"{theme}/{label}": errors.append(f"[{t}] {m.type}: {m.text}") if m.type in ("error", "warning") else None)
            pg.on("pageerror", lambda e, t=f"{theme}/{label}": errors.append(f"[{t}] pageerror: {e}"))
            pg.on("requestfailed", lambda r, t=f"{theme}/{label}": errors.append(f"[{t}] requestfailed: {r.url}"))
            onboard(pg)
            if theme == "light" and label == "desktop":
                functional(pg)
            else:
                pg.evaluate("OR.store.update(s => { s.problems[3] = { status: 'solved', hints: 1, minutes: 22, notes: 'n', review: { stage: 0, due: OR.today(), log: [] } }; })")
            os.makedirs(os.path.join(OUT, theme), exist_ok=True)
            for name, hash, sel in SHOTS:
                go(pg, hash, sel)
                if mobile: no_overflow(pg, f"{theme}/{name}")
                pg.screenshot(path=os.path.join(OUT, theme, f"{label}-{name}.png"), full_page=True)
            ctx.close()
    for theme in ("light", "dark"):
        for label, vp, mobile in [("desktop", {"width": 1440, "height": 900}, False), ("mobile", {"width": 390, "height": 844}, True)]:
            ctx = b.new_context(viewport=vp, color_scheme=theme, is_mobile=mobile, has_touch=mobile)
            pg = ctx.new_page()
            pg.on("console", lambda m, t=f"lesson {theme}/{label}": errors.append(f"[{t}] {m.type}: {m.text}") if m.type in ("error", "warning") else None)
            pg.on("pageerror", lambda e, t=f"lesson {theme}/{label}": errors.append(f"[{t}] pageerror: {e}"))
            onboard(pg)
            lesson(pg)
            if mobile: no_overflow(pg, f"{theme}/lesson")
            pg.screenshot(path=os.path.join(OUT, theme, f"{label}-lesson.png"), full_page=True)
            pg.locator("#tp-visual").screenshot(path=os.path.join(OUT, theme, f"{label}-lesson-viz.png"))
            detective(pg); pg.keyboard.press("2"); pg.wait_for_selector(".dt-verdict")
            if mobile: no_overflow(pg, f"{theme}/detective")
            pg.screenshot(path=os.path.join(OUT, theme, f"{label}-detective.png"), full_page=True)
            ctx.close()
    b.close()

print(f"{len(checks)} checks passed")
print(json.dumps(errors, indent=1) if errors else "no console errors")
print("screenshots:", OUT)
sys.exit(1 if errors else 0)
