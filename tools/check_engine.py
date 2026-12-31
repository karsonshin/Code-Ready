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
    pg.click("#pd-wb [data-tab=notes]"); pg.fill("#pd-wb .wb-notes", "remember the left pointer"); pg.wait_for_timeout(700)
    ok(pg.evaluate("OR.store.problem(3).notes") == "remember the left pointer", "problem: notes autosave")
    pg.click('[data-t="toggle"]'); pg.wait_for_timeout(1200); pg.click('[data-t="toggle"]')
    ok(pg.evaluate("OR.store.problem(3).minutes") > 0, "problem: timer logs time")
    pg.select_option('[data-run-sel]', 'js')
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
    pg.select_option('#lang-sel', 'js')
    ok(pg.locator('#tp-template .code-pane[data-l="js"]').is_visible() and not pg.locator('#tp-template .code-pane[data-l="py"]').is_visible(), "code: global toggle switches panes")
    pg.select_option('#lang-sel', 'java')
    ok(pg.locator('#tp-template .code-fb[data-l="java"]').is_visible() and pg.locator('#tp-template .code-pane[data-l="py"]').is_visible(), "code: missing language falls back with a note")
    pg.select_option('#lang-sel', 'py')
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
    go(pg, "#/playground", ".pgx")
    pg.select_option('#pgx-lang', 'js'); pg.click('#pgx-run'); pg.wait_for_selector("#pgx-out .out-logs", timeout=8000)
    ok('"s",4' in pg.inner_text("#pgx-out .out-logs"), "playground: JS starter runs")

    # Resume skills and project walkthroughs
    go(pg, "#/skills", "[data-skill-list]")
    total_skills = pg.evaluate("OR.resumeStack.skills.length")
    ok(pg.locator('[data-skill-list] .csf-card[href^="#/skills/"]').count() == total_skills, "My Stack: every resume skill has a lesson page")
    ok(pg.locator(".stack-projects .stack-project-card").count() == pg.evaluate("OR.resumeStack.projects.length") and
       pg.locator(".stack-projects").evaluate("(el) => !!(el.compareDocumentPosition(document.querySelector('[data-skill-list]')) & Node.DOCUMENT_POSITION_FOLLOWING)"),
       "My Stack: project walkthroughs appear above the skills list")
    go(pg, "#/skills/python", ".tp-body")
    ok("Mental model" in pg.inner_text(".tp-body") and "Project evidence" in pg.inner_text(".tp-body"), "My Stack: lesson explains the concept and resume evidence")
    ok(pg.locator(".csf-visual .dg-svg").count() == 1, "My Stack: skill map connects a skill to related concepts and projects")
    pg.click('.csf-visual .dg-node[data-id="skill-javascript"]')
    ok("ECMAScript" in pg.inner_text(".csf-visual .dg-panel"), "My Stack: selecting a related skill shows its definition")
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
    ok(pg.locator(".csf-visual .dg-svg").count() >= 2, "AI foundations: neural network and training flow diagrams render")
    pg.click('.csf-visual .dg-node[data-id="activation"]')
    ok("nonlinear activation" in pg.inner_text(".csf-visual .dg-panel"), "CS lesson diagrams: selecting a node explains its role")
    backprop = pg.locator(".csf-visual").nth(1)
    backprop.locator('.dg-node[data-id="gradients"]').click()
    ok("calculates how the loss changes" in backprop.locator(".dg-panel").inner_text(), "AI foundations: backprop diagram distinguishes gradients from updates")
    pg.click('[data-lesson-done="true"]')
    pg.reload()
    pg.wait_for_selector(".learn-tools")
    ok(pg.locator('[data-lesson-done="false"]').count() == 1, "AI foundations: lesson completion survives a page refresh")
    pg.evaluate("""() => {
        window.__diagramDestroyCount = 0;
        const original = OR.diagram;
        OR.diagram = function(host, spec) {
            const instance = original(host, spec);
            const destroy = instance.destroy;
            instance.destroy = function() {
                window.__diagramDestroyCount++;
                return destroy();
            };
            return instance;
        };
    }""")
    for track in core_tracks:
        go(pg, "#/cs/" + track, ".csf-visual .dg-svg")
        ok(pg.locator(".csf-visual .dg-svg").count() == 1, "CS lesson diagrams: " + track + " visual mounts")
    additional_cs_tracks = ["ai-engineering", "concurrency", "data-engineering", "data-modeling", "data-science", "databases-deep", "databases", "modern-infra", "networking", "os", "python-data", "spark", "sql-data", "streaming"]
    for track in additional_cs_tracks:
        go(pg, "#/cs/" + track, ".csf-visual .dg-svg")
        ok(pg.locator(".csf-visual .dg-svg").count() == 1, "CS lesson diagrams: " + track + " visual mounts")
    ok(pg.evaluate("window.__diagramDestroyCount") >= 1, "CS lesson diagrams: leaving a lesson destroys mounted diagram observers")

    gened_tracks = ["math-logic", "math-quantitative", "stats-data", "hardware-electrical", "hci-psychology", "physics-computing", "digital-media-games", "economics-finance"]
    go(pg, "#/general-education/math-logic", ".gened-visual .dg-svg")
    ok(pg.locator(".gened-visual .dg-svg").count() == 1, "General Education: logic lesson visual renders")
    pg.click('.gened-visual .dg-node[data-id="base"]')
    ok("first allowed value" in pg.inner_text(".gened-visual .dg-panel"), "General Education: diagram nodes explain proof steps")
    gened_destroyed = pg.evaluate("window.__diagramDestroyCount")
    go(pg, "#/general-education/math-quantitative", ".gened-visual .dg-svg")
    ok(pg.locator(".gened-visual .dg-svg").count() == 1, "General Education: math-quantitative visual renders")
    ok(pg.evaluate("window.__diagramDestroyCount") > gened_destroyed, "General Education: leaving a lesson destroys mounted diagram observers")
    for lesson in gened_tracks[2:]:
        go(pg, "#/general-education/" + lesson, ".gened-visual .dg-svg")
        ok(pg.locator(".gened-visual .dg-svg").count() == 1, "General Education: " + lesson + " visual renders")

    go(pg, "#/certs/dp-700", ".csf-visual .dg-svg")
    ok(pg.locator(".csf-visual .dg-svg").count() == 1, "DP-700: Fabric architecture visual renders")
    cert_destroyed = pg.evaluate("window.__diagramDestroyCount")
    go(pg, "#/certs/databricks-de-associate", ".csf-visual .dg-svg")
    ok(pg.locator(".csf-visual .dg-svg").count() == 1, "Databricks: platform architecture visual renders")
    ok(pg.evaluate("window.__diagramDestroyCount") > cert_destroyed, "Certification guides: leaving a guide destroys mounted diagram observers")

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

    # Brainrot is a separate, local-first feed; Quick Learn remains a distinct route.
    go(pg, "#/brainrot", ".br-card")
    ok(pg.locator('#rail-nav [data-nav="brainrot"]').count() == 1 and pg.locator('#sheet-nav [data-nav="brainrot"]').count() == 1, "Brainrot: new destination is in desktop and mobile navigation")
    ok(pg.evaluate("OR.brainrotPosts.length >= 50 && new Set(OR.brainrotPosts.map(p => p.id)).size === OR.brainrotPosts.length"), "Brainrot: at least 50 unique educational posts are registered")
    ok(pg.evaluate("() => { const p=OR.brainrotPosts, kinds=['flow','lookup','compare','cycle','layers','plot','tree','network','matrix']; return p.every(x => x.why && x.example && x.challenge && x.reveal && x.graphic && x.graphic.title && kinds.includes(x.graphic.kind) && x.graphic.nodes.length === 4 && x.graphic.nodes.every(n => n.label && n.note)) && new Set(p.map(x => x.graphic.title)).size === p.length; }"), "Brainrot: every post has a unique interactive graphic and expanded learning content")
    ok(pg.evaluate("new Set(OR.brainrotPosts.map(p => p.type)).size >= 8"), "Brainrot: multiple short-form content formats are available")
    ok(pg.locator(".br-card").first.locator(".br-topic-mastery").count() == 1 and pg.locator(".br-deeper").count() > 0 and pg.locator(".br-learning-lab").count() > 0, "Brainrot: cards show expanded context, mastery and sources")
    graphic = pg.locator(".br-graphic").first
    graphic_id = graphic.get_attribute("data-post")
    expected_note = pg.evaluate("id => OR.brainrotPosts.find(p => p.id === id).graphic.nodes[1].note", graphic_id)
    graphic.locator(".br-graphic-node").nth(1).click()
    ok(graphic.locator(".br-graphic-node").nth(1).get_attribute("aria-pressed") == "true" and graphic.locator("[data-br-graphic-detail]").inner_text() == expected_note, "Brainrot: selecting a graphic node reveals its explanation")
    graphic.locator(".br-graphic-next").click()
    ok(graphic.locator(".br-graphic-node").nth(2).get_attribute("aria-pressed") == "true", "Brainrot: walkthrough advances the active diagram step")
    expected_reveal = pg.evaluate("id => OR.brainrotPosts.find(p => p.id === id).reveal", graphic_id)
    pg.locator(".br-learning-lab .br-lab-challenge > summary").first.click()  # folded by default
    pg.locator(".br-learning-lab .br-answer-reveal summary").first.click()
    ok(pg.locator(".br-answer-reveal[open]").count() > 0 and expected_reveal in pg.locator(".br-answer-reveal[open]").first.inner_text(), "Brainrot: each post challenge can reveal its reasoning")
    feed = pg.locator("[data-br-feed]")
    ok("mandatory" in pg.evaluate("getComputedStyle(document.querySelector('[data-br-feed]')).scrollSnapType"), "Brainrot: feed uses vertical snap scrolling")
    layout = pg.evaluate("() => { const f=document.querySelector('[data-br-feed]'), c=document.querySelector('.br-card'); return Math.abs(f.clientHeight-c.offsetHeight); }")
    ok(layout <= 2, "Brainrot: each post fills one feed viewport")
    first_count = pg.locator(".br-card").count()
    feed.evaluate("el => { el.scrollTop = el.scrollHeight; }")
    pg.wait_for_function("(n) => document.querySelectorAll('.br-card').length > n", arg=first_count, timeout=5000)
    ok(pg.locator(".br-card").count() > first_count, "Brainrot: local feed preloads additional cards as you scroll")
    feed.evaluate("el => { el.scrollTop = 0; }")
    pg.wait_for_function("OR.store.get().brainrot.position.index === 0", timeout=8000)  # the scroll back is smooth: wait for it to land
    pg.wait_for_timeout(300)
    feed.focus()
    before_index = pg.evaluate("OR.store.get().brainrot.position.index")
    pg.keyboard.press("ArrowDown")
    pg.wait_for_function("(idx) => OR.store.get().brainrot.position.index !== idx", arg=before_index, timeout=3000)
    pg.wait_for_timeout(900)  # smooth scroll passes through other cards on the way
    ok(pg.evaluate("OR.store.get().brainrot.position.index") != before_index, "Brainrot: ArrowDown advances to the next card")
    before_index = pg.evaluate("OR.store.get().brainrot.position.index")
    pg.wait_for_timeout(900)  # let the smooth scroll settle before the next key
    pg.keyboard.press("Space")
    pg.wait_for_function("(idx) => OR.store.get().brainrot.position.index !== idx", arg=before_index, timeout=3000)
    pg.wait_for_timeout(900)  # smooth scroll passes through other cards on the way
    ok(pg.evaluate("OR.store.get().brainrot.position.index") != before_index, "Brainrot: Space advances to the next card")
    feed.evaluate("el => { el.scrollTop = 0; }")
    pg.wait_for_timeout(250)
    current = pg.evaluate("OR.store.get().brainrot.position.id")
    if not current:
        current = pg.locator(".br-card").first.get_attribute("data-post-id")
    card_sel = f'.br-card[data-post-id="{current}"]'
    pg.click(card_sel + ' [data-br-action="like"]')
    pg.click(card_sel + ' [data-br-action="save"]')
    pg.click(card_sel + ' [data-br-action="follow"]')
    pg.click(card_sel + ' [data-br-action="learn"]')
    pg.evaluate("OR.store.flush()")
    pg.reload(); pg.wait_for_selector(".br-card")
    pg.wait_for_timeout(250)
    persisted = pg.evaluate("""id => {
      const b = OR.store.get().brainrot;
      return b.liked.includes(id) && b.saved.includes(id) && b.learned.includes(id) &&
        b.followed.includes(OR.brainrotPosts.find(p => p.id === id).category) && b.xp === 10;
    }""", current)
    ok(persisted, "Brainrot: likes, saves, follows, learned progress and XP survive refresh")
    saved_position = pg.evaluate("OR.store.get().brainrot.position.id")
    go(pg, "#/learn", "#ql-list")
    go(pg, "#/brainrot", ".br-card")
    ok(pg.evaluate("OR.store.get().brainrot.position.id") == saved_position, "Brainrot: scroll position survives leaving and returning")
    pg.click('[data-br-tab="saved"]')
    ok(pg.locator(f'.br-card[data-post-id="{current}"]').count() > 0, "Brainrot: saved filter shows the saved collection")
    pg.click('[data-br-tab="following"]')
    ok(pg.locator(".br-card").count() > 0, "Brainrot: followed-topic feed filters to followed categories")
    quiz_id = pg.evaluate("OR.brainrotPosts.find(p => p.quiz).id")
    go(pg, "#/brainrot?post=" + quiz_id, ".br-quiz-option")
    pg.click('.br-quiz-option[data-choice="0"]')
    ok(pg.evaluate("id => OR.store.get().brainrot.quizAnswers[id] === 0", quiz_id) and pg.locator(".br-quiz-feedback").count() == 1, "Brainrot: quiz reveals an explanation and saves the answer")
    pg.reload(); pg.wait_for_selector(".br-quiz-feedback")
    ok(pg.evaluate("id => OR.store.get().brainrot.quizAnswers[id] === 0", quiz_id), "Brainrot: quiz answer survives refresh")
    go(pg, "#/brainrot?post=choose-storage", ".br-adventure .br-quiz-option")
    pg.click(".br-adventure .br-quiz-option")
    ok(pg.evaluate("OR.store.get().brainrot.choices['choose-storage'] === 0") and pg.locator(".br-adventure .br-quiz-feedback").count() == 1, "Brainrot: choose-your-path interaction explains and persists its result")
    go(pg, "#/learn", "#ql-list")
    ok(pg.locator("#ql-list .ql-item").count() > 0 and pg.locator('#rail-nav [data-nav="learn"]').count() == 1, "Quick Learn: structured lesson flow remains available separately")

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

SHOTS = [("problems", "#/problems", "#pb-rows tr"), ("problem", "#/problem/3", ".pd-tabs ~ .pd-grid"), ("topic", "#/topic/sliding-window", ".tp-body"),
         ("topic-empty", "#/topic/two-pointers", ".tp"), ("cards", "#/flashcards/sliding-window", "#fc-stage > *"), ("review", "#/review", ".page"),
         ("playground", "#/playground", ".pgx"), ("tech", "#/tech", "#tn-feed"), ("concept-map", "#/concept-map", "[data-map-svg]"),
         ("system-design", "#/system-design", "[data-flow-svg]"), ("brainrot", "#/brainrot", ".br-card"),
         ("skills", "#/skills", "[data-skill-list]"), ("projects", "#/projects", ".portfolio-project-card")]

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME if os.path.isfile(CHROME) else None)
    for theme in ("light", "dark"):
        for label, vp, mobile in [("desktop", {"width": 1440, "height": 900}, False), ("mobile", {"width": 390, "height": 844}, True)]:
            ctx = b.new_context(viewport=vp, color_scheme=theme, is_mobile=mobile, has_touch=mobile)
            ctx.add_init_script(FIXTURE)
            pg = ctx.new_page()
            pg.route("https://hn.algolia.com/**", lambda route: route.fulfill(status=200, content_type="application/json", body='{"hits":[]}'))
            pg.on("console", lambda m, t=f"{theme}/{label}": errors.append(f"[{t}] {m.type}: {m.text}") if m.type in ("error", "warning") else None)
            pg.on("pageerror", lambda e, t=f"{theme}/{label}": str(e) != "Canceled" and errors.append(f"[{t}] pageerror: {e}"))  # Monaco cancels in-flight loads when a route changes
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
                if mobile and name == "brainrot":
                    ok(pg.evaluate("() => document.querySelector('.br-card').offsetHeight >= document.querySelector('[data-br-feed]').clientHeight - 2"), f"{theme}/mobile/brainrot: card at least fills the feed")
                    ok(pg.evaluate("() => { const c=document.querySelector('.br-card-content'); return getComputedStyle(c).overflowY === 'visible'; }"), f"{theme}/mobile/brainrot: post text has no scroll box of its own")
                    ok(pg.evaluate("() => { const f=document.querySelector('[data-br-feed]'), h=document.querySelector('.br-head'), a=document.querySelector('.br-actions'); return f.getBoundingClientRect().right <= innerWidth + 1 && h.getBoundingClientRect().right <= innerWidth + 1 && a.getBoundingClientRect().right <= f.getBoundingClientRect().right + 1; }"), f"{theme}/mobile/brainrot: header and card actions fit viewport")
                pg.screenshot(path=os.path.join(OUT, theme, f"{label}-{name}.png"), full_page=False)
            ctx.close()
    for theme in ("light", "dark"):
        for label, vp, mobile in [("desktop", {"width": 1440, "height": 900}, False), ("mobile", {"width": 390, "height": 844}, True)]:
            ctx = b.new_context(viewport=vp, color_scheme=theme, is_mobile=mobile, has_touch=mobile)
            pg = ctx.new_page()
            pg.on("console", lambda m, t=f"lesson {theme}/{label}": errors.append(f"[{t}] {m.type}: {m.text}") if m.type in ("error", "warning") else None)
            pg.on("pageerror", lambda e, t=f"lesson {theme}/{label}": str(e) != "Canceled" and errors.append(f"[{t}] pageerror: {e}"))
            onboard(pg)
            lesson(pg)
            if mobile: no_overflow(pg, f"{theme}/lesson")
            pg.screenshot(path=os.path.join(OUT, theme, f"{label}-lesson.png"), full_page=False)
            pg.locator("#tp-visual").screenshot(path=os.path.join(OUT, theme, f"{label}-lesson-viz.png"))
            detective(pg); pg.keyboard.press("2"); pg.wait_for_selector(".dt-verdict")
            if mobile: no_overflow(pg, f"{theme}/detective")
            pg.screenshot(path=os.path.join(OUT, theme, f"{label}-detective.png"), full_page=False)
            ctx.close()
    b.close()

print(f"{len(checks)} checks passed")
print(json.dumps(errors, indent=1) if errors else "no console errors")
print("screenshots:", OUT)
sys.exit(1 if errors else 0)
