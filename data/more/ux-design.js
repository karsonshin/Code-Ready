OR.mk('cs', { id: 'ux-design', order: 123, tag: 'Design', title: 'UI and UX design principles', minutes: 45,
  blurb: 'Visual hierarchy, layout, typography, colour, spacing, accessibility, usability heuristics, user research, design systems and how developers and designers work together.',
  s: [
    ['ux-ui', 'UX vs UI, and the design process', `**UX (user experience)** is how the whole thing works for a person: can they find what they need, finish the task, and feel it was worth it. **UI (user interface)** is the visible and interactive layer: layout, colour, type, buttons. Good UI cannot rescue a product that solves the wrong problem.

**A simple design process:**
1. **Understand** the user and the problem: interviews, observation, data. Write the problem down in one sentence.
2. **Define** who it is for and what success looks like (a **persona** or **job to be done**: "When I am ___, I want to ___, so I can ___").
3. **Ideate** many options: sketches, flows. Quantity first.
4. **Prototype** cheaply: paper, wireframes, then clickable mockups.
5. **Test** with real people (five users find most major problems), watch them without helping, and note where they hesitate.
6. **Build, measure, iterate.**

**Wireframes** show structure without styling; **mockups** show the visual design; **prototypes** simulate interaction. Start low fidelity: it is cheaper to change a sketch than code.

**Information architecture (IA)** organises content: grouping, labelling, navigation depth. A **user flow** maps the steps from a goal to completion. Count the clicks and decisions in a flow; every extra step loses people.

**You are not the user.** Developers know how the system works and forget how confusing it is from outside. Observing even three real users is more valuable than hours of opinion.`],
    ['hierarchy', 'Visual hierarchy, layout and spacing', `**Visual hierarchy** tells the eye what matters first, second and third. You create it with **size, weight, colour/contrast, position and whitespace**. If everything is bold, nothing is.

**Tools of layout:**
- **Proximity:** items that belong together sit close; separate groups with more space. Spacing communicates relationships more than borders do.
- **Alignment:** align elements to shared edges. Inconsistent alignment looks accidental.
- **Repetition and consistency:** the same thing looks and behaves the same everywhere.
- **Contrast:** differences should be obvious, not subtle (a slightly different grey looks like a mistake).
- **Whitespace** (negative space) gives content room to breathe and focuses attention. Crowding is the most common amateur mistake.

**Grids and spacing scales.** Use a **grid** (commonly 12 columns on desktop) and a **spacing scale** based on a base unit such as 4 or 8 pixels (4, 8, 12, 16, 24, 32, 48…). Choosing from a short scale gives rhythm and removes endless "is 13px or 15px better?" decisions.

**Gestalt principles** explain how people group things: proximity, similarity, continuity, closure, and figure/ground.

**Reading patterns:** people scan, they do not read. Web pages are often scanned in an **F-pattern** (top line, then a shorter line, then down the left edge). Put the key message and action where eyes land first, use headings, short paragraphs and lists.

**Responsive design:** design for the smallest screen first (mobile-first), then add layout for wider screens. Touch targets should be at least about 44 by 44 pixels, with space between them.`],
    ['type-colour', 'Typography and colour', `**Typography** is most of design: most interfaces are text.
- Limit yourself to **one or two typefaces**. A clear sans-serif for UI; a serif is fine for long reading.
- Build a **type scale** with a ratio (for example sizes 12, 14, 16, 20, 24, 32, 48) and use few weights.
- **Body text** around 16 pixels or larger, **line height** about 1.4 to 1.6, and **line length** of roughly 45 to 75 characters. Lines much longer tire the eye.
- Left-align long text; avoid centred paragraphs, all caps for long strings, and low-contrast grey on white.

**Colour:**
- Start from **one brand/accent colour**, plus neutrals (greys) for most of the interface, plus **semantic colours**: green (success), red (error), amber (warning), blue (info).
- Use the **60-30-10** idea as a guide: 60 percent neutral, 30 percent secondary, 10 percent accent.
- **Never rely on colour alone** to convey meaning (about 1 in 12 men have some colour-vision deficiency). Pair it with text, icons or patterns.
- Build **tints and shades** of each colour for hover, disabled and background states.
- Dark mode is not just inverted colours: reduce pure white and pure black, lower saturation, and recheck contrast.

**Contrast ratios (WCAG):** body text needs at least **4.5:1** against its background; large text (about 24 px, or 19 px bold) needs **3:1**; interface components and focus indicators need **3:1**. Check with a contrast tool, not by eye.

**Icons and imagery:** use one consistent icon set, label icons that are not universal, and prefer real, relevant photos over generic stock images.`],
    ['usability', 'Usability heuristics and interaction design', `**Nielsen's 10 usability heuristics** are a checklist for finding problems:
1. **Visibility of system status:** show loading, progress, success.
2. **Match between system and the real world:** use the user's words.
3. **User control and freedom:** undo, cancel, back.
4. **Consistency and standards:** follow platform conventions.
5. **Error prevention:** constraints, confirmations for destructive actions, sensible defaults.
6. **Recognition rather than recall:** show options instead of making people remember.
7. **Flexibility and efficiency:** shortcuts for experts.
8. **Aesthetic and minimalist design:** remove what does not help.
9. **Help users recognise, diagnose and recover from errors:** plain language, say what happened and how to fix it.
10. **Help and documentation:** searchable, task-focused.

**Laws worth knowing:** **Fitts's law** (bigger and nearer targets are faster to hit, so make primary buttons large and put them within easy reach); **Hick's law** (more choices means slower decisions, so reduce and group options); **Jakob's law** (people expect your site to work like the others they use); **Miller's law** (people hold about 7 plus or minus 2 items in short-term memory, so chunk information).

**Forms** are where most conversions die: ask only for what you need, label every field above it (not just placeholder text), validate inline and politely, mark errors clearly near the field, keep the keyboard type right (numeric, email), and make the primary action unmistakable.

**Feedback and states:** design every state, not only the happy one: empty, loading (skeletons beat spinners), partial, error, offline, disabled, and success. **Microinteractions** (a button press, a toggle) confirm that the system heard you. Keep animation brief (100 to 300 ms), purposeful, and respect "reduce motion" settings.`],
    ['a11y', 'Accessibility (a11y)', `**Accessibility** means people with disabilities can use the product: blind, low vision, colour-blind, deaf, motor-impaired, cognitive differences, and also temporary or situational limits (a broken arm, bright sunlight, a noisy room). It is the right thing to do, widens your audience, and is a legal requirement in many places (ADA, Section 508, the European Accessibility Act). Standard: **WCAG 2.2**, organised around **POUR**: content must be **Perceivable, Operable, Understandable, Robust**.

**Developer checklist:**
- Use **semantic HTML**: ~button~ for actions, ~a~ for navigation, ~h1~ to ~h6~ in order, ~label~ tied to each input, ~nav~, ~main~, ~ul~. A ~div~ with a click handler is not a button.
- Everything works with the **keyboard**: logical tab order, visible **focus** outline (never remove it without a replacement), no keyboard traps, skip-to-content link.
- Provide **text alternatives**: meaningful ~alt~ on informative images, empty ~alt=""~ on decorative ones, captions and transcripts for audio and video.
- Meet **contrast** ratios and do not rely on colour alone.
- Support **zoom to 200 percent** and text resizing without breaking layout; avoid fixed pixel heights for text containers.
- Use **ARIA** only when native HTML cannot do the job ("no ARIA is better than bad ARIA"): ~aria-label~, ~aria-expanded~, ~role~, live regions (~aria-live~) for dynamic updates.
- Respect **prefers-reduced-motion** and avoid flashing content.
- Make touch targets large, and error messages specific and linked to their fields.

**Test it:** tab through your page; use a screen reader (VoiceOver, NVDA); run an automated checker (Lighthouse, axe), knowing it finds only about a third of issues; and test with real users with disabilities when you can.`],
    ['research', 'User research and testing', `**Research** replaces opinion with evidence. Match the method to the question.

| Question | Method |
|---|---|
| What do people do and why? | Interviews, contextual observation |
| What do they say vs what do they do? | Usability testing |
| How many people / how often? | Surveys, analytics |
| Which of two designs is better? | A/B testing |
| Where do people expect things? | Card sorting, tree testing |
| Can they find / do X? | Task-based usability tests |

**Qualitative** methods (interviews, tests) tell you **why**; **quantitative** methods (analytics, surveys, A/B tests) tell you **how much**. Use both.

**Running a usability test:** write 3 to 5 realistic **tasks** ("You want to change your delivery address"), not instructions ("Click Settings"); ask participants to **think aloud**; stay quiet and do not rescue them; record where they hesitate, misclick or misunderstand; look for patterns across users. Five participants typically reveal most of the major issues.

**Interview tips:** ask about past behaviour ("Tell me about the last time you…") rather than hypotheticals ("Would you use…?"); ask open questions; follow up with "why"; do not pitch your idea.

**A/B testing basics:** change one thing, split users randomly, decide the **metric** and sample size in advance, and run long enough to cover weekly cycles. Beware stopping early when it looks good (peeking inflates false positives).

**Metrics:** task success rate, time on task, error rate, and satisfaction (SUS score or NPS). Pair product metrics with the experience behind them.`],
    ['systems', 'Design systems and working with developers', `A **design system** is the shared language between design and code: **design tokens** (colours, spacing, type sizes, radii, shadows as named values), a **component library** (button, input, modal, table…) with documented states and usage rules, and **patterns** (forms, empty states, navigation).

**Why:** consistency, faster delivery (reuse instead of redraw), easier accessibility (fix it once in the component), and smaller, simpler code.

**Design tokens in practice:**
~~~
:root {
  --color-primary: #2f6fed;
  --space-2: 8px;
  --radius-1: 6px;
  --font-body: 16px/1.5 system-ui, sans-serif;
}
.btn { background: var(--color-primary); padding: var(--space-2) calc(var(--space-2) * 2); border-radius: var(--radius-1); }
~~~

**Component thinking:** build small, composable pieces with clear props; each component handles its own states (default, hover, focus, active, disabled, loading, error). Prefer **composition** over giant configurable components.

**Designer-developer handoff that works:**
- Share the same names for tokens and components in design files and code.
- Specify **all states** and **responsive behaviour**, not only the ideal screenshot.
- Use real content, not "lorem ipsum", early; real text lengths break layouts.
- Review the built version together; small spacing and motion differences matter.
- Developers: ask about the intent behind a design, not only the pixels; flag constraints early.

**Tools you will hear about:** Figma (design and prototyping), Storybook (component catalogue), CSS frameworks (Tailwind, Bootstrap), and component libraries (Material, Radix, Ant Design).

**Dark patterns** (hidden costs, confusing opt-outs, guilt-trip wording) harm trust and are increasingly illegal. Design for informed choice.`],
    ['front-end-craft', 'Design thinking for developers: a practical checklist', `When you build UI without a designer, these defaults give a respectable result.

**Layout and spacing**
- Pick a spacing scale (4 or 8 px base) and use only those values.
- Group related items closely; separate unrelated ones generously.
- Keep content in a **readable width** (about 60 to 75 characters per line) and centre it on wide screens.
- Align to a grid; align text left.

**Type and colour**
- One font family, 3 to 5 sizes, 2 weights.
- One accent colour, neutrals for everything else; red only for errors and destructive actions.
- Check contrast (4.5:1 body text).

**Components**
- One **primary** button per view; secondary actions are visually quieter.
- Label buttons with verbs ("Save changes", not "Submit").
- Show loading, empty and error states.
- Confirm destructive actions, and offer **undo** where possible.
- Make the whole row or card clickable when it acts as a link.

**Content**
- Write for scanning: front-load the key words, use headings and lists.
- Use plain language; avoid jargon and blame in error messages ("We could not save your changes. Check your connection and try again.").
- Use consistent terms: do not call the same thing "project", "workspace" and "folder".

**Before you ship, test:** keyboard-only; at 200 percent zoom; on a phone; with slow network; with long names, empty data and a thousand items; in dark mode if supported.

**Common mistakes:** low-contrast grey text, tiny tap targets, placeholder-only labels, centred body text, too many fonts and colours, no focus styles, disabling zoom, hiding navigation behind unlabelled icons, and animation that delays the user.`]
  ],
  q: [
    ['What minimum contrast ratio does WCAG require for normal body text?', ['2:1', '3:1', '4.5:1', '10:1'], 2, '4.5:1 for normal text; 3:1 for large text and UI components.'],
    ['Which is the best use of placeholder text in a form?', ['Replace the label', 'An example hint, with a real visible label above the field', 'Error messages', 'Instructions the user must remember'], 1, 'Placeholders disappear when typing and are often low contrast, so they cannot replace labels.'],
    ['Hick’s law says…', ['Bigger targets are faster to hit', 'More choices slow decisions', 'Users expect familiar patterns', 'People remember seven items'], 1, 'Reduce and group options to speed decisions.'],
    ['How many test users typically reveal most major usability problems?', ['1', 'About 5', '50', '500'], 1, 'Small rounds of about five users, repeated, find the big issues cheaply.'],
    ['Which HTML element should be used for an action that submits or changes something?', ['div with onclick', 'span', 'button', 'a with no href'], 2, 'A real button gives keyboard, focus and screen-reader behaviour for free.'],
    ['What are design tokens?', ['API keys for Figma', 'Named design values such as colours and spacing shared by design and code', 'A type of animation', 'Login credentials'], 1, 'Tokens keep design and code consistent from one source of truth.'],
    ['Why should colour never be the only way to convey meaning?', ['It looks bad', 'Some users cannot distinguish certain colours', 'Browsers block it', 'It slows loading'], 1, 'Pair colour with text, icons or patterns.'],
    ['What does proximity do in layout?', ['Makes text bold', 'Groups related items by placing them close together', 'Adds colour', 'Speeds loading'], 1, 'Spacing signals which things belong together.'],
    ['A/B tests should be judged on…', ['Whichever looks nicer', 'A metric and sample size decided in advance', 'The first day only', 'Designer opinion'], 1, 'Pre-registering the metric and sample size avoids false positives from peeking.'],
    ['Which describes the primary button guidance?', ['Make every button prominent', 'One primary action per view, with secondary actions quieter', 'Hide the primary action in a menu', 'Use only icons'], 1, 'A clear primary action reduces decision time.']
  ],
  c: [
    ['ux-def', 'UX vs UI?', 'UX is the overall experience and whether the task works. UI is the visible interface layer.'],
    ['ux-hier', 'How do you create visual hierarchy?', 'Size, weight, contrast, position and whitespace. If everything is emphasised, nothing is.'],
    ['ux-gestalt', 'Name Gestalt principles.', 'Proximity, similarity, continuity, closure, figure/ground: how people group visual elements.'],
    ['ux-contrast', 'WCAG contrast targets?', 'Body text 4.5:1, large text 3:1, UI components and focus indicators 3:1.'],
    ['ux-pour', 'What does POUR stand for?', 'Perceivable, Operable, Understandable, Robust: the four WCAG principles.'],
    ['ux-fitts', 'Fitts’s law?', 'Time to reach a target depends on its distance and size: make important targets big and close.'],
    ['ux-hick', 'Hick’s law?', 'Decision time grows with the number of choices.'],
    ['ux-jakob', 'Jakob’s law?', 'Users spend most time on other sites, so they expect yours to work the same.'],
    ['ux-miller', 'Miller’s law?', 'Short-term memory holds about 7 plus or minus 2 items; chunk information.'],
    ['ux-target', 'Minimum touch target?', 'About 44 by 44 pixels with spacing between targets.'],
    ['ux-line', 'Readable line length and height?', 'About 45 to 75 characters per line and line height around 1.4 to 1.6.'],
    ['ux-aria', 'First rule of ARIA?', 'Use native HTML elements first; add ARIA only when HTML cannot express the role or state.'],
    ['ux-focus', 'Why keep focus outlines?', 'Keyboard users need to see where they are. Replace, do not remove.'],
    ['ux-states', 'States to design?', 'Default, hover, focus, active, disabled, loading, empty, error, success, offline.'],
    ['ux-nielsen', 'Name three of Nielsen’s heuristics.', 'Visibility of system status, user control and freedom, error prevention, consistency, recognition over recall (any three).'],
    ['ux-ds', 'What is a design system?', 'Tokens, components and patterns with usage rules shared by design and code.']
  ]
});
