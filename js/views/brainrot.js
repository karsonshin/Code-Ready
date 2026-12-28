/* Brainrot: an optional, local-first short-form discovery feed. */
(function () {
  'use strict';
  var OR = window.OR, PAGE_SIZE = 8;
  var TYPE_LABELS = {
    explain: 'Brainrot explainer', fact: 'Did you know?', story: 'POV story', myth: 'Myth vs. reality',
    experiment: 'Visual experiment', compare: 'Quick comparison', quiz: 'Guess before reveal',
    rabbit: 'Rabbit hole', meme: 'Meme learning', minute: 'One-minute university', choice: 'Choose your path'
  };
  var CATEGORY_WHY = {
    Technology: 'Connect the moving parts and ask where delay, failure, or trust boundaries can appear.',
    Cybersecurity: 'Use this mental model to reason about what is protected, what is not, and which assumptions matter.',
    Programming: 'This helps you choose a correct implementation and explain its trade-offs.',
    Hardware: 'The software you write ultimately runs on physical hardware with finite time, memory, and energy.',
    'AI and Machine Learning': 'This helps separate what a model computes from what people may assume it understands.',
    Mathematics: 'A clear model lets you predict how a solution behaves as the problem grows.',
    Statistics: 'Good statistical habits help distinguish signal, uncertainty, and overconfident conclusions.',
    Psychology: 'Understanding how people learn and perceive helps you build better study habits and interfaces.',
    Finance: 'The model is useful for decisions, but always check assumptions, time horizon, and risk.',
    'Physics and Engineering': 'This connects the visual intuition to measurable forces, signals, and constraints.',
    'Digital Media': 'The representation choices shape file size, quality, and what the audience can perceive.',
    'Game Design': 'A playable experience depends on consistent timing as well as creative ideas.',
    'Space and Nature': 'These models explain patterns in the natural world while leaving room for exceptions.',
    Economics: 'Economic diagrams simplify a complex system; use them to explore one mechanism at a time.',
    Science: 'Careful comparisons help separate an observed change from a plausible explanation.',
    'Human-Computer Interaction': 'Accessible interfaces work across different people, devices, and situations.',
    'System Design': 'Start with the user need and constraints; let those justify the architecture.'
  };
  function state() { return OR.store.get().brainrot || {}; }
  function list(value) { return Array.isArray(value) ? value : []; }
  function contains(items, value) { return list(items).indexOf(value) >= 0; }
  function safeRoute(route) { return typeof route === 'string' && /^#\/[A-Za-z0-9/_-]+$/.test(route) ? route : '#/learn'; }
  function escapeAttr(value) { return OR.esc(value).replace(/`/g, '&#96;'); }
  function dayCount() {
    var learned = state().learnedOn || {}, today = OR.today(), n = 0;
    Object.keys(learned).forEach(function (id) { if (learned[id] === today) n++; });
    return n;
  }
  function masteryHTML(post) {
    var same = OR.brainrotPosts.filter(function (item) { return item.category === post.category; });
    var learned = same.filter(function (item) { return contains(state().learned, item.id); }).length;
    var pct = same.length ? Math.round(learned * 100 / same.length) : 0;
    return '<div class="br-topic-mastery"><div><span>Topic mastery</span><strong>' + learned + ' / ' + same.length + '</strong></div><div class="br-mastery-track" role="progressbar" aria-label="' + escapeAttr(post.category) + ' mastery" aria-valuemin="0" aria-valuemax="' + same.length + '" aria-valuenow="' + learned + '"><span style="width:' + pct + '%"></span></div></div>';
  }
  function relatedHTML(post) {
    var related = OR.brainrotPosts.filter(function (item) { return item.category === post.category && item.id !== post.id; }).slice(0, 2);
    if (!related.length) return '';
    return '<h3>Related ideas</h3><ul class="br-related">' + related.map(function (item) {
      return '<li><a href="#/brainrot?post=' + encodeURIComponent(item.id) + '">' + OR.esc(item.hook) + ' ' + OR.icon('arrow-right', 'icon-sm') + '</a></li>';
    }).join('') + '</ul>';
  }
  function sourceHTML(post) {
    var html = '', refs = OR.brainrotSources || {};
    list(post.refs).forEach(function (key) {
      var source = refs[key];
      if (source && /^https:\/\//.test(source.url)) {
        html += '<li><a href="' + escapeAttr(source.url) + '" target="_blank" rel="noopener noreferrer">' + OR.esc(source.label) + ' ' + OR.icon('external', 'icon-sm') + '</a></li>';
      }
    });
    if (post.deepLink) html += '<li><a href="' + escapeAttr(safeRoute(post.deepLink)) + '">Open the deeper lesson ' + OR.icon('arrow-right', 'icon-sm') + '</a></li>';
    html += '<li><a href="#/learn">Continue in Quick Learn ' + OR.icon('arrow-right', 'icon-sm') + '</a></li>';
    return html || '<li>Explore this idea in Quick Learn.</li>';
  }
  function graphicSVG(kind) {
    var lines = {
      flow: '<path d="M24 75h272m-12-9 12 9-12 9"/>',
      lookup: '<path d="M28 75h264m-12-9 12 9-12 9M65 45v60m95-60v60m95-60v60"/>',
      compare: '<path d="M160 24v102M54 75h212M54 75l9-7m-9 7 9 7m203-7-9-7m9 7-9 7"/>',
      cycle: '<path d="M97 30a54 54 0 0 1 77 0m7 7-7-7 9-5M223 68a54 54 0 0 1-28 68m-8-3 8 3-1-9M125 135a54 54 0 0 1-45-24m0-9 0 9 9-2M63 76a54 54 0 0 1 25-41m9 1-9-1 2 9"/>',
      layers: '<path d="M160 14v122m-7-8 7 8 7-8m-7-26 7 8 7-8m-7-26 7 8 7-8m-7-26 7 8 7-8"/>',
      plot: '<path d="M40 24v102h250M55 108l58-25 55 11 76-57 34 8"/><circle cx="55" cy="108" r="4"/><circle cx="113" cy="83" r="4"/><circle cx="168" cy="94" r="4"/><circle cx="244" cy="37" r="4"/>',
      tree: '<path d="M160 34v32M160 66 66 112m94-46 94 46m-188 0v19m94-19v19m94-19v19"/>',
      network: '<path d="m60 48 94 28 103-31M60 48l19 69 75-41 56 48 47-79m-178 72 16 21 115-14"/>',
      matrix: '<path d="M64 34v82m96-82v82m96-82v82M38 61h244M38 89h244"/>'
    };
    return '<svg class="br-graphic-lines" viewBox="0 0 320 150" preserveAspectRatio="none" aria-hidden="true" focusable="false"><g>' + (lines[kind] || lines.flow) + '</g></svg>';
  }
  function visualHTML(post) {
    var graphic = post.graphic;
    if (!graphic || !Array.isArray(graphic.nodes) || !graphic.nodes.length) throw new Error('Brainrot post is missing its custom graphic: ' + post.id);
    var kind = /^(flow|lookup|compare|cycle|layers|plot|tree|network|matrix)$/.test(graphic.kind) ? graphic.kind : 'flow';
    var nodes = graphic.nodes.map(function (node, index) {
      return '<button type="button" class="br-graphic-node' + (index === 0 ? ' is-active' : '') + '" data-br-action="graphic-step" data-post="' + escapeAttr(post.id) + '" data-step="' + index + '" aria-pressed="' + (index === 0) + '"><span>' + String(index + 1).padStart(2, '0') + '</span><strong>' + OR.esc(node.label) + '</strong></button>';
    }).join('');
    return '<figure class="br-card-art br-graphic br-graphic-' + kind + '" data-br-graphic data-post="' + escapeAttr(post.id) + '">' +
      '<figcaption class="br-graphic-heading"><span>INTERACTIVE MODEL · SELECT A NODE</span><strong>' + OR.esc(graphic.title) + '</strong></figcaption>' +
      '<div class="br-diagram" data-layout="' + kind + '">' + graphicSVG(kind) + '<div class="br-graphic-nodes">' + nodes + '</div></div>' +
      '<div class="br-graphic-foot"><p data-br-graphic-detail aria-live="polite">' + OR.esc(graphic.nodes[0].note) + '</p><div class="br-graphic-controls"><span data-br-graphic-progress>Step 1 / ' + graphic.nodes.length + '</span><button type="button" class="br-graphic-next" data-br-action="graphic-next" data-post="' + escapeAttr(post.id) + '" aria-label="Advance the diagram">Next: ' + OR.esc(graphic.nodes[1] ? graphic.nodes[1].label : 'Start again') + ' →</button></div></div>' +
      '</figure>';
  }
  var quizOrder = {};   // per visit: the answers show in a random order; picks are saved as indices into the authored list
  function orderFor(post) {
    var o = quizOrder[post.id];
    if (o) return o;
    o = post.quiz.choices.map(function (c, i) { return i; });
    for (var i = o.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = o[i]; o[i] = o[j]; o[j] = t; }
    return (quizOrder[post.id] = o);
  }
  function quizHTML(post) {
    if (!post.quiz) return '';
    var answer = (state().quizAnswers || {})[post.id], answered = answer !== undefined && answer !== null;
    return '<section class="br-quiz" aria-label="Quick knowledge check"><p class="br-quiz-label">' + (answered ? 'Your answer' : 'Pause and predict') + '</p><p class="br-quiz-question">' + OR.esc(post.quiz.question) + '</p><div class="br-quiz-options">' +
      orderFor(post).map(function (i) {
        var choice = post.quiz.choices[i];
        var klass = answered ? (i === post.quiz.answer ? ' is-correct' : ' is-incorrect') + (i === answer ? ' is-picked' : '') : '';
        return '<button type="button" class="br-quiz-option' + klass + '" data-br-action="quiz" data-post="' + escapeAttr(post.id) + '" data-choice="' + i + '"' + (answered ? ' disabled' : '') + '>' + OR.esc(choice) + '</button>';
      }).join('') + '</div>' + (answered ? '<p class="br-quiz-feedback" role="status">' + OR.esc(post.quiz.explain) + '</p>' : '') + '</section>';
  }
  function choiceHTML(post) {
    if (!post.choices) return '';
    var selected = (state().choices || {})[post.id];
    return '<section class="br-quiz br-adventure" aria-label="Choose an option"><p class="br-quiz-label">Choose your path</p><div class="br-quiz-options">' +
      post.choices.map(function (choice, i) {
        var picked = Number(selected) === i;
        return '<button type="button" class="br-quiz-option' + (picked ? ' is-correct' : '') + '" data-br-action="path" data-post="' + escapeAttr(post.id) + '" data-choice="' + i + '" aria-pressed="' + picked + '">' + OR.esc(choice.label) + '</button>';
      }).join('') + '</div>' + (selected !== undefined && post.choices[Number(selected)] ? '<p class="br-quiz-feedback" role="status">' + OR.esc(post.choices[Number(selected)].result) + '</p>' : '') + '</section>';
  }
  function postHTML(post, index, cycle) {
    var b = state(), liked = contains(b.liked, post.id), saved = contains(b.saved, post.id), learned = contains(b.learned, post.id);
    var following = contains(b.followed, post.category), canSpeak = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
    var type = TYPE_LABELS[post.type] || 'Quick idea', details = post.why || CATEGORY_WHY[post.category] || CATEGORY_WHY.Technology;
    var readingText = [post.body, post.why, post.example, post.challenge, post.reveal].join(' ');
    var readSeconds = Math.max(30, Math.ceil(readingText.split(/\s+/).length / 3));
    var content = post.type === 'myth'
      ? '<div class="br-myth"><span><small>Fast take</small>' + OR.esc(post.hook) + '</span><span><small>More accurate</small>' + OR.esc(post.takeaway) + '</span></div>'
      : '';
    if (post.type === 'rabbit') content += '<p class="br-connection">' + OR.icon('link', 'icon-sm') + '<span>This connects to ' + OR.esc(post.category) + '—follow the topic or open the deeper lesson to keep exploring.</span></p>';
    if (post.quiz) content += quizHTML(post);
    if (post.choices) content += choiceHTML(post);
    return '<article class="br-card br-type-' + escapeAttr(post.type) + '" data-br-card data-post-id="' + escapeAttr(post.id) + '" data-index="' + index + '" data-cycle="' + cycle + '" data-category="' + escapeAttr(post.category) + '" tabindex="-1">' +
      visualHTML(post) +
      '<div class="br-card-content"><div class="br-post-meta"><span class="br-format">' + OR.esc(type) + '</span><span>' + readSeconds + ' sec read</span><span>' + OR.esc(post.difficulty) + '</span></div>' +
      '<h2>' + OR.esc(post.hook) + '</h2>' + (post.type === 'myth' ? '' : '<p class="br-takeaway"><strong>TL;DR:</strong> ' + OR.esc(post.takeaway) + '</p>') + '<div class="br-reel" data-reel role="button" tabindex="0" aria-label="Tap to pause or replay the word reel"><div class="br-reel-view" aria-hidden="true"><p class="br-reel-text"></p></div><div class="br-reel-bar" aria-hidden="true"><span></span></div></div><p class="br-post-body">' + OR.esc(post.body) + '</p>' + content +
      '<section class="br-learning-lab"><details class="br-fold"><summary>Why it matters</summary><p>' + OR.esc(details) + '</p></details><details class="br-fold"><summary>Picture it</summary><p>' + OR.esc(post.example) + '</p></details>' +
      '<details class="br-fold br-lab-challenge"><summary>Your turn</summary><p>' + OR.esc(post.challenge) + '</p><details class="br-answer-reveal"><summary>Reveal the reasoning</summary><p>' + OR.esc(post.reveal) + '</p></details></details></section>' +
      '<details class="br-deeper"><summary>Open the rabbit hole ' + OR.icon('chevron-down', 'icon-sm') + '</summary><div class="br-depth-body">' + masteryHTML(post) + '<p><strong>Go deeper:</strong> The linked lesson explores edge cases and implementation details that this picture leaves out.</p>' + relatedHTML(post) + '<h3>References and next steps</h3><ul class="br-sources">' + sourceHTML(post) + '</ul></div></details>' +
      '<aside class="br-actions" aria-label="Post actions">' +
      '<button type="button" class="br-action' + (liked ? ' is-active' : '') + '" data-br-action="like" data-post="' + escapeAttr(post.id) + '" aria-pressed="' + liked + '" aria-label="' + (liked ? 'Unlike' : 'Like') + '"><span class="br-action-icon">♥</span><span>' + (liked ? 'Liked' : 'Like') + '</span></button>' +
      '<button type="button" class="br-action' + (saved ? ' is-active' : '') + '" data-br-action="save" data-post="' + escapeAttr(post.id) + '" aria-pressed="' + saved + '" aria-label="' + (saved ? 'Remove saved post' : 'Save post') + '">' + OR.icon('library') + '<span>' + (saved ? 'Saved' : 'Save') + '</span></button>' +
      '<button type="button" class="br-action' + (learned ? ' is-active' : '') + '" data-br-action="learn" data-post="' + escapeAttr(post.id) + '" aria-pressed="' + learned + '" aria-label="' + (learned ? 'Learned' : 'Mark as learned') + '">' + OR.icon(learned ? 'check' : 'bulb') + '<span>' + (learned ? 'Learned' : 'Learned?') + '</span></button>' +
      '<button type="button" class="br-action" data-br-action="share" data-post="' + escapeAttr(post.id) + '" aria-label="Share this post">' + OR.icon('link') + '<span>Share</span></button>' +
      '<button type="button" class="br-action' + (following ? ' is-active' : '') + '" data-br-action="follow" data-post="' + escapeAttr(post.id) + '" data-category="' + escapeAttr(post.category) + '" aria-pressed="' + following + '" aria-label="' + (following ? 'Unfollow ' : 'Follow ') + escapeAttr(post.category) + '">' + OR.icon('plus') + '<span>' + (following ? 'Following' : 'Follow') + '</span></button>' +
      (canSpeak ? '<button type="button" class="br-action" data-br-action="speak" data-post="' + escapeAttr(post.id) + '" aria-label="Listen to this card">' + OR.icon('play') + '<span>Listen</span></button>' : '') +
      '<details class="br-more-actions"><summary aria-label="More post options">' + OR.icon('chevron-down') + '</summary><div><button type="button" data-br-action="more" data-category="' + escapeAttr(post.category) + '">More like this</button><button type="button" data-br-action="less" data-category="' + escapeAttr(post.category) + '">Less like this</button><button type="button" data-br-action="hide" data-post="' + escapeAttr(post.id) + '">Hide this post</button></div></details>' +
      '</aside></div></article>';
  }
  function defaults() {
    return { liked: [], saved: [], hidden: [], followed: [], interests: [], moreTopics: [], lessTopics: [], learned: [], learnedOn: {}, seen: [], quizAnswers: {}, choices: {}, achievements: [], xp: 0, streak: 0, lastLearnDate: '', goal: 5, filters: { tab: 'for-you', category: 'all', difficulty: 'all', tone: 'all' }, position: { id: '', index: 0, at: 0 } };
  }
  function update(fn) {
    OR.store.update(function (root) { root.brainrot = root.brainrot || defaults(); fn(root.brainrot); });
  }
  function toggle(items, id) {
    var index = items.indexOf(id);
    if (index >= 0) items.splice(index, 1); else items.push(id);
  }
  function uniqueCategories() {
    var found = {};
    OR.brainrotPosts.forEach(function (post) { found[post.category] = true; });
    return Object.keys(found).sort();
  }
  function hashOrder(value) {
    var h = 0;
    for (var i = 0; i < value.length; i++) h = ((h << 5) - h + value.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  var LOAD_SEED = String(Math.random());   // new order every page load, steady while you scroll
  function filteredOrder() {
    var b = state(), f = b.filters || defaults().filters;
    var saved = list(b.saved), followed = list(b.followed), interests = list(b.interests), likedCats = {};
    OR.brainrotPosts.forEach(function (post) { if (contains(b.liked, post.id) || contains(saved, post.id)) likedCats[post.category] = true; });
    var out = OR.brainrotPosts.filter(function (post) {
      if (contains(b.hidden, post.id)) return false;
      if (f.tab === 'saved' && !contains(saved, post.id)) return false;
      if (f.tab === 'following' && !contains(followed, post.category)) return false;
      if (f.category !== 'all' && post.category !== f.category) return false;
      if (f.difficulty !== 'all' && post.difficulty !== f.difficulty) return false;
      if (f.tone !== 'all' && post.tone !== f.tone) return false;
      return true;
    });
    out.sort(function (a, c) {
      var seed = LOAD_SEED, scoreA = 0, scoreC = 0;
      if (f.tab === 'discover') return hashOrder(a.id + seed) - hashOrder(c.id + seed);
      if (!contains(b.seen, a.id)) scoreA += 40;
      if (!contains(b.seen, c.id)) scoreC += 40;
      if (contains(followed, a.category)) scoreA += 16;
      if (contains(followed, c.category)) scoreC += 16;
      if (contains(interests, a.category)) scoreA += 12;
      if (contains(interests, c.category)) scoreC += 12;
      if (likedCats[a.category]) scoreA += 6;
      if (likedCats[c.category]) scoreC += 6;
      if (contains(b.moreTopics, a.category)) scoreA += 10;
      if (contains(b.moreTopics, c.category)) scoreC += 10;
      if (contains(b.lessTopics, a.category)) scoreA -= 20;
      if (contains(b.lessTopics, c.category)) scoreC -= 20;
      return scoreC - scoreA || (hashOrder(a.id + seed) - hashOrder(c.id + seed));
    });
    return out;
  }
  function drawStats(root) {
    var b = state(), goal = Number(b.goal) || 5, count = dayCount();
    var gap = b.lastLearnDate ? OR.daysBetween(b.lastLearnDate, OR.today()) : 999, liveStreak = gap <= 1 && gap >= 0 ? (b.streak || 0) : 0;
    var seen = list(b.seen).length, total = OR.brainrotPosts.length, pct = total ? Math.min(100, Math.round(seen * 100 / total)) : 0;
    var xp = root.querySelector('[data-br-xp]'), streak = root.querySelector('[data-br-streak]'), learned = root.querySelector('[data-br-learned]'), saved = root.querySelector('[data-br-saved]');
    if (xp) xp.textContent = b.xp || 0;
    if (streak) streak.textContent = liveStreak;
    if (learned) learned.textContent = list(b.learned).length;
    if (saved) saved.textContent = list(b.saved).length;
    var progress = root.querySelector('[data-br-progress]');
    if (progress) { progress.style.width = pct + '%'; progress.parentNode.setAttribute('aria-valuenow', pct); }
    var challenge = root.querySelector('[data-br-challenge]');
    if (challenge) {
      challenge.textContent = Math.min(count, goal) + ' / ' + goal + ' today';
      challenge.title = count >= goal ? 'Daily learning goal complete. Take a break whenever you like.' : 'Optional daily goal: learn ' + goal + ' posts.';
    }
    root.querySelectorAll('[data-br-tab]').forEach(function (button) {
      var tab = button.dataset.brTab;
      button.setAttribute('aria-pressed', (b.filters || {}).tab === tab);
      if (tab === 'saved') button.textContent = 'Saved ' + list(b.saved).length;
      if (tab === 'following') button.textContent = 'Following ' + list(b.followed).length;
    });
    var badges = root.querySelector('[data-br-achievements]');
    if (badges) {
      var earned = list(b.achievements), all = [
        ['first-post', 'First idea', list(b.learned).length >= 1],
        ['ten-posts', 'Curious 10', list(b.learned).length >= 10],
        ['three-day-streak', 'Three-day rhythm', liveStreak >= 3],
        ['five-topics', 'Wide-angle learner', list(b.followed).length >= 5]
      ];
      badges.innerHTML = all.map(function (item) { return '<span class="br-badge' + (contains(earned, item[0]) || item[2] ? ' is-earned' : '') + '">' + OR.esc(item[1]) + '</span>'; }).join('');
    }
  }
  function buildPage(main) {
    var cats = uniqueCategories();
    main.innerHTML = '<div class="br-page"><header class="br-head"><div class="br-head-title"><div><p class="br-eyebrow">CASUAL DISCOVERY · SEPARATE FROM QUICK LEARN</p><h1 class="display">Brainrot <span aria-hidden="true">✦</span></h1><p class="br-subtitle">Short ideas, useful rabbit holes, and sources when you want the deeper story.</p></div><button class="btn br-filter-toggle" type="button" aria-expanded="false">Filters</button><a class="btn br-ql-link" href="#/learn" aria-label="Quick Learn">' + OR.icon('zap', 'icon-sm') + '<span>Quick Learn</span></a></div>' +
      '<div class="br-insights" aria-label="Your learning stats"><span><strong data-br-xp>0</strong> XP</span><span><strong data-br-streak>0</strong> day streak</span><span><strong data-br-learned>0</strong> learned</span><span><strong data-br-saved>0</strong> saved</span><label class="br-goal">Daily goal <select class="select" data-br-goal aria-label="Optional daily learning goal"><option value="3">3 cards</option><option value="5">5 cards</option><option value="10">10 cards</option></select></label><span class="br-challenge" data-br-challenge></span><details class="br-badges"><summary>Milestones</summary><div data-br-achievements></div></details></div>' +
      '<div class="br-progress-track" role="progressbar" aria-label="Posts explored" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span data-br-progress></span></div>' +
      '<div class="br-controls"><div class="br-tabs" role="group" aria-label="Feed selection"><button type="button" data-br-tab="for-you">For you</button><button type="button" data-br-tab="following">Following 0</button><button type="button" data-br-tab="discover">Discover</button><button type="button" data-br-tab="saved">Saved 0</button></div><div class="br-selects"><label>Topic <select class="select" data-br-filter="category"><option value="all">All topics</option>' + cats.map(function (cat) { return '<option value="' + escapeAttr(cat) + '">' + OR.esc(cat) + '</option>'; }).join('') + '</select></label><label>Level <select class="select" data-br-filter="difficulty"><option value="all">Any</option><option value="starter">Starter</option><option value="intermediate">Intermediate</option><option value="deep">Deep dive</option></select></label><label>Vibe <select class="select" data-br-filter="tone"><option value="all">Any vibe</option><option value="playful">Playful</option><option value="thoughtful">Thoughtful</option></select></label></div>' +
      '<details class="br-interests"><summary>Choose interests</summary><div class="br-interest-list">' + cats.map(function (cat) { return '<button type="button" class="br-interest" data-br-interest="' + escapeAttr(cat) + '">' + OR.esc(cat) + '</button>'; }).join('') + '</div></details></div></header>' +
      '<section class="br-feed" data-br-feed aria-label="Brainrot learning feed" tabindex="0"><div class="br-stack" data-br-stack></div><div class="br-sentinel" data-br-sentinel role="status">Loading more ideas…</div></section><div class="br-empty" data-br-empty hidden></div></div>';
  }
  function render(main, ctx) {
    buildPage(main);
    main.querySelector('.br-filter-toggle').addEventListener('click', function (e) { e.currentTarget.setAttribute('aria-expanded', String(main.querySelector('.br-page').classList.toggle('br-open'))); });
    var root = main.querySelector('.br-page'), feed = root.querySelector('[data-br-feed]'), stack = root.querySelector('[data-br-stack]');
    var cleanupFns = [], live = true, observer = null, sentinelObserver = null, feedSizer = null, cycleOrder = [], cursor = 0, cycle = 0, totalRendered = 0, lastPost = '', currentId = '', currentIndex = 0, loading = false, fittedHeight = 0;
    function alignCard(card) {
      if (!card) return;
      var previousBehavior = feed.style.scrollBehavior;
      feed.style.scrollBehavior = 'auto';
      feed.scrollTop += card.getBoundingClientRect().top - feed.getBoundingClientRect().top;
      requestAnimationFrame(function () { feed.style.scrollBehavior = previousBehavior; });
    }
    function fitCards() {
      var height = feed.clientHeight;
      if (!height || height === fittedHeight) return;
      fittedHeight = height;
      stack.style.setProperty('--br-card-height', height + 'px');
      var active = currentId && stack.querySelector('[data-post-id="' + currentId.replace(/"/g, '\\"') + '"]');
      alignCard(active);
    }
    fitCards();
    if ('ResizeObserver' in window) {
      feedSizer = new ResizeObserver(fitCards);
      feedSizer.observe(feed);
    }
    var filters = state().filters || defaults().filters;
    root.querySelector('[data-br-goal]').value = String([3, 5, 10].indexOf(Number(state().goal)) >= 0 ? state().goal : 5);
    ['category', 'difficulty', 'tone'].forEach(function (key) {
      var select = root.querySelector('[data-br-filter="' + key + '"]');
      select.value = filters[key] || 'all';
    });
    drawStats(root);
    function syncInterests() {
      root.querySelectorAll('[data-br-interest]').forEach(function (button) {
        var on = contains(state().interests, button.dataset.brInterest);
        button.setAttribute('aria-pressed', on);
      });
    }
    syncInterests();
    function paintCardState(postId) {
      var b = state(), cardEl = root.querySelector('[data-post-id="' + postId.replace(/"/g, '\\"') + '"]');
      if (!cardEl) return;
      var post = OR.brainrotPosts.filter(function (item) { return item.id === postId; })[0];
      if (!post) return;
      var follow = cardEl.querySelector('[data-br-action="follow"]');
      var save = cardEl.querySelector('[data-br-action="save"]');
      var like = cardEl.querySelector('[data-br-action="like"]');
      var learned = cardEl.querySelector('[data-br-action="learn"]');
      [[follow, contains(b.followed, post.category), 'Following', 'Follow', 'Unfollow ' + post.category, 'Follow ' + post.category],
        [save, contains(b.saved, postId), 'Saved', 'Save', 'Remove saved post', 'Save post'],
        [like, contains(b.liked, postId), 'Liked', 'Like', 'Unlike', 'Like'],
        [learned, contains(b.learned, postId), 'Learned', 'Learned?', 'Learned', 'Mark as learned']].forEach(function (row) {
        var button = row[0]; if (!button) return;
        button.classList.toggle('is-active', row[1]); button.setAttribute('aria-pressed', row[1]); button.setAttribute('aria-label', row[1] ? row[4] : row[5]);
        var label = button.querySelector('span:last-child'); if (label) label.textContent = row[1] ? row[2] : row[3];
      });
      drawStats(root);
    }
    function paintMastery(category) {
      if (!category) return;
      stack.querySelectorAll('[data-br-card]').forEach(function (cardEl) {
        if (cardEl.dataset.category !== category) return;
        var post = OR.brainrotPosts.filter(function (item) { return item.id === cardEl.dataset.postId; })[0];
        var old = cardEl.querySelector('.br-topic-mastery');
        if (post && old) old.outerHTML = masteryHTML(post);
      });
    }
    // Scroll reel: the card's body scrolls up like captions at reading pace, so it is read as it moves. Tap to stop or replay.
    var reelTimer = 0, reelCard = null;
    function stopReel() { clearTimeout(reelTimer); reelTimer = 0; if (reelCard) reelCard.classList.remove('is-reeling'); reelCard = null; }
    function playReel(cardEl) {
      stopReel();
      var box = cardEl && cardEl.querySelector('[data-reel]'), bodyEl = cardEl && cardEl.querySelector('.br-post-body');
      if (!box || !bodyEl || OR.reducedMotion()) return;
      var view = box.querySelector('.br-reel-view'), text = box.querySelector('.br-reel-text'), bar = box.querySelector('.br-reel-bar span');
      text.textContent = bodyEl.textContent;
      var total = bodyEl.textContent.split(/\s+/).filter(Boolean).length * 260 + 1500;
      reelCard = cardEl; cardEl.classList.add('is-reeling');
      var h = view.clientHeight, th = text.offsetHeight;
      text.style.transition = 'none'; text.style.transform = 'translateY(' + h * 0.55 + 'px)';
      bar.style.transition = 'none'; bar.style.transform = 'scaleX(0)'; void text.offsetWidth;
      text.style.transition = 'transform ' + total + 'ms linear'; text.style.transform = 'translateY(' + -(th - h * 0.45) + 'px)';
      bar.style.transition = 'transform ' + total + 'ms linear'; bar.style.transform = 'scaleX(1)';
      reelTimer = setTimeout(stopReel, total);
    }
    stack.addEventListener('click', function (e) {
      var box = e.target.closest && e.target.closest('[data-reel]'); if (!box) return;
      var cardEl = box.closest('[data-br-card]');
      if (reelCard === cardEl) stopReel(); else playReel(cardEl);
    });
    function markSeen(postId, idx) {
      if (currentId === postId && currentIndex === idx) return;
      currentId = postId; currentIndex = idx;
      playReel(stack.querySelector('[data-post-id="' + postId.replace(/"/g, '\\"') + '"]'));
      update(function (b) {
        if (!contains(b.seen, postId)) b.seen.push(postId);
        b.position = { id: postId, index: idx, at: Date.now() };
      });
      drawStats(root);
    }
    function markClosest() {
      var cards = stack.querySelectorAll('[data-br-card]'), feedRect = feed.getBoundingClientRect();
      var middle = feedRect.top + feed.clientHeight / 2, best = null, distance = Infinity;
      cards.forEach(function (cardEl) {
        var rect = cardEl.getBoundingClientRect(), delta = Math.abs(rect.top + rect.height / 2 - middle);
        if (delta < distance) { distance = delta; best = cardEl; }
      });
      if (best) markSeen(best.dataset.postId, Number(best.dataset.index));
    }
    function observeCards(fromIndex) {
      var cards = stack.querySelectorAll('[data-br-card]');
      for (var i = fromIndex || 0; i < cards.length; i++) if (observer) observer.observe(cards[i]);
    }
    function chooseOrder(requestedId) {
      var ordered = filteredOrder();
      if (requestedId) {
        var matchIndex = ordered.findIndex(function (post) { return post.id === requestedId; });
        if (matchIndex < 0) {
          var requested = OR.brainrotPosts.filter(function (post) { return post.id === requestedId; })[0];
          if (requested) ordered.unshift(requested);
        } else if (matchIndex > 0) ordered.unshift(ordered.splice(matchIndex, 1)[0]);
      }
      return ordered;
    }
    function fillBatch() {
      if (loading || !live) return;
      if (!cycleOrder.length) { showEmpty(); return; }
      loading = true;
      var start = totalRendered, batch = [];
      for (var i = 0; i < PAGE_SIZE; i++) {
        if (cursor >= cycleOrder.length) {
          cycle++;
          cycleOrder = filteredOrder();
          cursor = 0;
          if (cycleOrder.length > 1 && cycleOrder[0].id === lastPost) cycleOrder.push(cycleOrder.shift());
          if (!cycleOrder.length) break;
        }
        var post = cycleOrder[cursor++];
        batch.push(postHTML(post, totalRendered, cycle));
        lastPost = post.id; totalRendered++;
      }
      stack.insertAdjacentHTML('beforeend', batch.join(''));
      observeCards(start);
      loading = false;
      var empty = root.querySelector('[data-br-empty]');
      if (empty) empty.hidden = true;
      var sentinel = root.querySelector('[data-br-sentinel]');
      if (sentinel) sentinel.hidden = false;
      if (feed.scrollHeight <= feed.clientHeight + 20 && cursor < cycleOrder.length) fillBatch();
    }
    function showEmpty() {
      var empty = root.querySelector('[data-br-empty]');
      var b = state(), tab = (b.filters || {}).tab;
      if (!empty) return;
      empty.hidden = false;
      empty.innerHTML = '<h2>' + (tab === 'saved' ? 'Your saved shelf is waiting.' : tab === 'following' ? 'Follow a topic to build this feed.' : 'No posts match these filters.') + '</h2><p>' + (tab === 'saved' ? 'Save any card to keep it here for later.' : tab === 'following' ? 'Use “Choose interests” or the Follow button on a post.' : 'Adjust the topic, level, or vibe to see more ideas.') + '</p><button class="btn btn-primary" type="button" data-br-reset>Show all posts</button>';
      root.querySelector('[data-br-sentinel]').hidden = true;
    }
    function startFeed(requestedId, restore) {
      if (observer) observer.disconnect();
      if (sentinelObserver) sentinelObserver.disconnect();
      stack.innerHTML = '';
      totalRendered = 0; cursor = 0; cycle = 0; lastPost = ''; currentId = ''; currentIndex = 0;
      var targetId = requestedId || (restore && state().position && state().position.id);
      cycleOrder = chooseOrder(targetId);
      if (!cycleOrder.length) { showEmpty(); return; }
      root.querySelector('[data-br-empty]').hidden = true;
      fitCards();
      fillBatch();
      var targetMatches = targetId && cycleOrder.some(function (post) { return post.id === targetId; });
      if (targetMatches) {
        while (cursor < cycleOrder.length && !stack.querySelector('[data-post-id="' + targetId.replace(/"/g, '\\"') + '"]')) fillBatch();
        var target = stack.querySelector('[data-post-id="' + targetId.replace(/"/g, '\\"') + '"]');
        if (target) {
          currentIndex = Number(target.dataset.index);
          alignCard(target);
          currentId = targetId;
        }
      } else feed.scrollTop = 0;
      observeCards(0);
      playReel(currentId ? stack.querySelector('[data-post-id="' + currentId.replace(/"/g, '\\"') + '"]') : stack.querySelector('[data-br-card]'));
      if (sentinelObserver) sentinelObserver.observe(root.querySelector('[data-br-sentinel]'));
    }
    function setFilter(key, value) {
      update(function (b) {
        b.filters = b.filters || defaults().filters;
        b.filters[key] = value;
        b.position = { id: '', index: 0, at: Date.now() };
      });
      drawStats(root);
      startFeed('', false);
      feed.focus({ preventScroll: true });
    }
    function learn(postId) {
      var wasLearned = contains(state().learned, postId), today = OR.today(), goal = Number(state().goal) || 5, countBefore = dayCount(), newGoal = false;
      if (wasLearned) { OR.toast('Already in your learned collection.'); return; }
      update(function (b) {
        b.learned.push(postId);
        b.learnedOn[postId] = today;
        b.xp = (b.xp || 0) + 10;
        if (b.lastLearnDate !== today) {
          b.streak = b.lastLearnDate && OR.daysBetween(b.lastLearnDate, today) === 1 ? (b.streak || 0) + 1 : 1;
          b.lastLearnDate = today;
        }
        var count = Object.keys(b.learnedOn).filter(function (id) { return b.learnedOn[id] === today; }).length;
        newGoal = countBefore < goal && count >= goal;
        var total = b.learned.length;
        if (total >= 1 && !contains(b.achievements, 'first-post')) b.achievements.push('first-post');
        if (total >= 10 && !contains(b.achievements, 'ten-posts')) b.achievements.push('ten-posts');
        if (b.streak >= 3 && !contains(b.achievements, 'three-day-streak')) b.achievements.push('three-day-streak');
      });
      paintMastery((OR.brainrotPosts.filter(function (item) { return item.id === postId; })[0] || {}).category);
      paintCardState(postId);
      OR.toast(newGoal ? 'Daily goal reached. Nice work—pause whenever you like.' : 'Saved to learned · +10 XP', { tone: 'ok' });
    }
    function share(post) {
      var url = location.href.split('#')[0] + '#/brainrot?post=' + encodeURIComponent(post.id);
      if (navigator.share) {
        navigator.share({ title: post.hook, text: post.takeaway, url: url }).catch(function (err) {
          if (!err || err.name !== 'AbortError') OR.toast('Sharing did not complete. You can copy the page address instead.', { tone: 'error' });
        });
        return;
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url).then(function () { OR.toast('Link copied to clipboard.', { tone: 'ok' }); }, function () { OR.toast('Could not copy the link in this browser.', { tone: 'error' }); });
        return;
      }
      var field = document.createElement('textarea');
      field.value = url; field.setAttribute('readonly', ''); field.style.position = 'fixed'; field.style.opacity = '0';
      document.body.appendChild(field); field.select();
      var copied = false;
      var copyError = '';
      try { copied = document.execCommand('copy'); }
      catch (err) { copyError = err && err.message ? err.message : 'clipboard access was denied'; }
      finally { field.remove(); }
      OR.toast(copied ? 'Link copied to clipboard.' : copyError ? 'Could not copy the link: ' + copyError + '.' : 'Copy is unavailable here; use the browser address bar to share this post.', { tone: copied ? 'ok' : 'error' });
    }
    function answerQuiz(postId, choice) {
      var post = OR.brainrotPosts.filter(function (item) { return item.id === postId; })[0];
      if (!post || !post.quiz || (state().quizAnswers || {})[postId] !== undefined) return;
      update(function (b) { b.quizAnswers[postId] = choice; });
      var cardEl = root.querySelector('[data-post-id="' + postId.replace(/"/g, '\\"') + '"]');
      if (!cardEl) return;
      var quiz = cardEl.querySelector('.br-quiz');
      quiz.outerHTML = quizHTML(post);
    }
    function choosePath(postId, choice) {
      var post = OR.brainrotPosts.filter(function (item) { return item.id === postId; })[0];
      if (!post || !post.choices || !post.choices[choice]) return;
      update(function (b) { b.choices[postId] = choice; });
      var cardEl = root.querySelector('[data-post-id="' + postId.replace(/"/g, '\\"') + '"]');
      if (cardEl) {
        var panel = cardEl.querySelector('.br-adventure');
        panel.outerHTML = choiceHTML(post);
      }
    }
    function selectGraphicStep(button, index) {
      var figure = button.closest('[data-br-graphic]');
      var post = figure && OR.brainrotPosts.filter(function (item) { return item.id === figure.dataset.post; })[0];
      if (!post || !post.graphic.nodes[index]) return;
      var nodes = figure.querySelectorAll('.br-graphic-node');
      nodes.forEach(function (node, nodeIndex) {
        var active = nodeIndex === index;
        node.classList.toggle('is-active', active);
        node.setAttribute('aria-pressed', active);
      });
      figure.querySelector('[data-br-graphic-detail]').textContent = post.graphic.nodes[index].note;
      figure.querySelector('[data-br-graphic-progress]').textContent = 'Step ' + (index + 1) + ' / ' + nodes.length;
      var next = figure.querySelector('.br-graphic-next');
      var nextIndex = index + 1 < nodes.length ? index + 1 : 0;
      next.textContent = (index + 1 < nodes.length ? 'Next: ' + post.graphic.nodes[nextIndex].label : 'Start again') + ' →';
      next.setAttribute('aria-label', index + 1 < nodes.length ? 'Go to diagram step ' + (nextIndex + 1) : 'Restart the diagram');
    }
    function act(button) {
      var action = button.dataset.brAction, postId = button.dataset.post;
      var post = postId && OR.brainrotPosts.filter(function (item) { return item.id === postId; })[0];
      if (action === 'like' && post) { update(function (b) { toggle(b.liked, postId); }); paintCardState(postId); }
      else if (action === 'save' && post) { update(function (b) { toggle(b.saved, postId); }); paintCardState(postId); OR.toast(contains(state().saved, postId) ? 'Added to your saved shelf.' : 'Removed from your saved shelf.'); }
      else if (action === 'learn' && post) learn(postId);
      else if (action === 'share' && post) share(post);
      else if (action === 'quiz' && post) answerQuiz(postId, Number(button.dataset.choice));
      else if (action === 'path' && post) choosePath(postId, Number(button.dataset.choice));
      else if (action === 'graphic-step' && post) selectGraphicStep(button, Number(button.dataset.step));
      else if (action === 'graphic-next' && post) {
        var figure = button.closest('[data-br-graphic]');
        var active = figure && figure.querySelector('.br-graphic-node.is-active');
        var nodes = figure && figure.querySelectorAll('.br-graphic-node');
        if (nodes && nodes.length) selectGraphicStep(button, (Number(active && active.dataset.step) + 1) % nodes.length);
      }
      else if (action === 'follow') {
        var category = button.dataset.category;
        update(function (b) {
          toggle(b.followed, category);
          if (b.followed.length >= 5 && !contains(b.achievements, 'five-topics')) b.achievements.push('five-topics');
        });
        paintCardState(postId || currentId);
        OR.toast(contains(state().followed, category) ? 'Following ' + category + '.' : 'Unfollowed ' + category + '.');
      } else if (action === 'more' || action === 'less') {
        var topic = button.dataset.category;
        update(function (b) {
          if (action === 'more') { if (!contains(b.moreTopics, topic)) b.moreTopics.push(topic); b.lessTopics = b.lessTopics.filter(function (item) { return item !== topic; }); }
          else { if (!contains(b.lessTopics, topic)) b.lessTopics.push(topic); b.moreTopics = b.moreTopics.filter(function (item) { return item !== topic; }); }
        });
        OR.toast(action === 'more' ? 'You will see more ' + topic + ' in For you.' : 'You will see less ' + topic + ' in For you.');
      } else if (action === 'hide' && post) {
        update(function (b) { if (!contains(b.hidden, postId)) b.hidden.push(postId); });
        var cardEl = root.querySelector('[data-post-id="' + postId.replace(/"/g, '\\"') + '"]');
        var next = cardEl && cardEl.nextElementSibling;
        if (cardEl) cardEl.remove();
        if (next && next.matches('[data-br-card]')) next.scrollIntoView({ block: 'start', behavior: OR.reducedMotion() ? 'auto' : 'smooth' });
        OR.toast('Hidden from your feed.');
      } else if (action === 'speak' && post && canSpeak()) {
        if (window.speechSynthesis.speaking) { window.speechSynthesis.cancel(); button.querySelector('span').textContent = 'Listen'; }
        else {
          var utterance = new SpeechSynthesisUtterance(post.hook + '. ' + post.body + ' Takeaway: ' + post.takeaway);
          utterance.onend = function () { if (button.isConnected) button.querySelector('span').textContent = 'Listen'; };
          utterance.onerror = function () { if (button.isConnected) button.querySelector('span').textContent = 'Listen'; OR.toast('Narration stopped unexpectedly.', { tone: 'error' }); };
          window.speechSynthesis.speak(utterance); button.querySelector('span').textContent = 'Stop';
        }
      }
    }
    function canSpeak() { return !!(window.speechSynthesis && window.SpeechSynthesisUtterance); }
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting && entry.intersectionRatio >= 0.55; })) markClosest();
      }, { root: feed, threshold: [0.55, 0.75] });
      sentinelObserver = new IntersectionObserver(function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting; })) fillBatch();
      }, { root: feed, rootMargin: '1200px 0px' });
      sentinelObserver.observe(root.querySelector('[data-br-sentinel]'));
    }
    startFeed(ctx.query.post || '', !ctx.query.post);
    root.addEventListener('click', function (event) {
      var button = event.target.closest('[data-br-action], [data-br-tab], [data-br-interest], [data-br-reset]');
      if (!button || !root.contains(button)) return;
      if (button.dataset.brAction) { act(button); return; }
      if (button.dataset.brTab) { setFilter('tab', button.dataset.brTab); return; }
      if (button.dataset.brInterest) {
        update(function (b) {
          toggle(b.interests, button.dataset.brInterest);
          if (!contains(b.followed, button.dataset.brInterest)) b.followed.push(button.dataset.brInterest);
          if (b.followed.length >= 5 && !contains(b.achievements, 'five-topics')) b.achievements.push('five-topics');
        });
        syncInterests(); drawStats(root);
        OR.toast('Interest saved: ' + button.dataset.brInterest + '.');
        return;
      }
      if (button.hasAttribute('data-br-reset')) {
        update(function (b) { b.filters = defaults().filters; b.position = { id: '', index: 0, at: Date.now() }; });
        root.querySelectorAll('[data-br-filter]').forEach(function (select) { select.value = 'all'; });
        drawStats(root);
        startFeed('', false);
      }
    });
    root.addEventListener('change', function (event) {
      var select = event.target.closest('[data-br-filter], [data-br-goal]');
      if (!select) return;
      if (select.dataset.brFilter) setFilter(select.dataset.brFilter, select.value);
      else {
        update(function (b) { b.goal = Number(select.value); });
        drawStats(root);
      }
    });
    var scrollTimer = null;
    function fallbackScroll() {
      if (scrollTimer) return;
      scrollTimer = setTimeout(function () {
        scrollTimer = null;
        markClosest();
        if (!observer && feed.scrollTop + feed.clientHeight > feed.scrollHeight - 1000) fillBatch();
      }, 100);
    }
    feed.addEventListener('scroll', fallbackScroll, { passive: true });
    window.addEventListener('resize', fitCards);
    function onKey(event) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
      if (!root.contains(event.target) && event.target !== document.body) return;
      if (event.target.closest && event.target.closest('button, a, input, select, textarea, summary, [contenteditable="true"]')) return;
      var next = event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ' && root.contains(event.target);
      var prev = event.key === 'ArrowUp' || event.key === 'PageUp';
      if (!next && !prev) return;
      event.preventDefault();
      var current = root.querySelector('[data-index="' + currentIndex + '"]');
      var target = next ? current && current.nextElementSibling : current && current.previousElementSibling;
      if (target && target.matches('[data-br-card]')) target.scrollIntoView({ block: 'start', behavior: OR.reducedMotion() ? 'auto' : 'smooth' });
      else if (next) fillBatch();
    }
    document.addEventListener('keydown', onKey);
    cleanupFns.push(function () { document.removeEventListener('keydown', onKey); });
    cleanupFns.push(function () { feed.removeEventListener('scroll', fallbackScroll); clearTimeout(scrollTimer); });
    cleanupFns.push(function () { window.removeEventListener('resize', fitCards); });
    cleanupFns.push(function () { if (observer) observer.disconnect(); if (sentinelObserver) sentinelObserver.disconnect(); if (feedSizer) feedSizer.disconnect(); });
    cleanupFns.push(function () { if (window.speechSynthesis) window.speechSynthesis.cancel(); });
    cleanupFns.push(function () { update(function (b) { b.position.at = Date.now(); }); OR.store.flush(); });
    return function () {
      live = false;
      cleanupFns.forEach(function (fn) { fn(); });
    };
  }
  OR.views.brainrot = { title: function () { return 'Brainrot'; }, scrollsItself: function () { return true; }, render: render };
  OR.addSearch(function () {
    return [{ group: 'Learn', title: 'Brainrot', sub: 'Casual short-form learning feed', icon: 'zap', href: '#/brainrot', keywords: 'infinite learn feed short videos discover brainrot' }];
  });
})();
