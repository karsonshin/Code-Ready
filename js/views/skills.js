/* Code Ready: My stack (#/skills, #/skills/:id).
   One page per skill on the owner's resume (data/skills/*.js, OR.skills): the track format plus `group` and `mine`
   (how the skill shows up on the resume, how to talk about it, likely follow-up questions). */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;
  var GROUPS = ['Languages', 'Web & APIs', 'Data & ML', 'Cloud & DevOps', 'Practices'];
  var sourceSkills = (OR.resumeStack && OR.resumeStack.skills) || OR.skills || [];
  var extra = OR.skillExtra;   // data/skills/*.js: more sections for existing skills and new skill pages
  if (extra) {
    extra.add.forEach(function (n) { if (!sourceSkills.some(function (x) { return x.id === n.id; })) sourceSkills.push(n); });
    sourceSkills.forEach(function (x) { if (extra.more[x.id]) x.more = extra.more[x.id]; });
  }
  var projects = (OR.resumeStack && OR.resumeStack.projects) || OR.projects || [];
  function project(id) { return projects.filter(function (p) { return p.id === id; })[0]; }
  function adaptSkill(s, i) {
    if (s.sections && s.blurb) {   // already built (data/portfolio.js): still append the beginner extras
      if (!s.more) return s;
      return Object.assign({}, s, { sections: s.sections.concat(s.more.map(function (m) { return { id: m[0], title: m[1], body: m[2] }; })) });
    }
    var used = (s.usedIn || []).map(project).filter(Boolean);
    var related = (s.connects || []).map(function (id) { return sourceSkills.filter(function (x) { return x.id === id; })[0]; }).filter(Boolean);
    var questions = s.questions || [];
    var projectText = used.length ? '**Used in:** ' + used.map(function (p) { return p.title; }).join(', ') : '';
    var built = Object.assign({}, s, {
      order: i + 1,
      blurb: s.definition || s.title,
      mine: s.context || '',
      minutes: 15,
      sections: [
        { id: 'definition', title: 'What it is', body: '**Definition:** ' + (s.definition || '') + '\n\n**Mental model:** ' + (s.analogy || '') },
        { id: 'mechanics', title: 'How it works', body: s.mechanics || 'Review the core model and its runtime or system boundaries.' },
        { id: 'use', title: 'When to use it', body: s.when || '' },
        { id: 'evidence', title: 'Your resume and project evidence', body: (s.context || '') + (projectText ? '\n\n' + projectText : '') },
        { id: 'connections', title: 'How it connects', body: related.length ? 'Builds on or connects to: ' + related.map(function (x) { return '**' + x.title + '**'; }).join(', ') + '.' : 'Use the concept map to find related lessons and ideas.' }
      ],
      quiz: [],
      cards: [
        { id: 'definition', front: 'What is ' + s.title + '?', back: s.definition || s.title },
        { id: 'use', front: 'When is ' + s.title + ' useful?', back: s.when || s.definition || s.title }
      ].concat(questions.map(function (q, n) { return { id: 'interview-' + (n + 1), front: q[0], back: q[1] }; }))
    });
    if (s.more) built.sections = built.sections.concat(s.more.map(function (m) { return { id: m[0], title: m[1], body: m[2] }; }));
    return built;
  }
  var stack = sourceSkills.map(adaptSkill).map(addSkillDiagram);
  if (OR.resumeStack) OR.skills = stack;
  function skills() { return stack.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0) || a.title.localeCompare(b.title); }); }
  function skill(id) { return skills().filter(function (s) { return s.id === id; })[0]; }
  function skillDiagram(s) {
    var nodes = [{ id: 'skill', label: s.title, kind: 'service', detail: { why: s.definition || s.blurb } }], edges = [];
    (s.connects || []).forEach(function (id) {
      var related = sourceSkills.filter(function (x) { return x.id === id; })[0];
      if (!related) return;
      var nodeId = 'skill-' + related.id;
      nodes.push({ id: nodeId, label: related.title, kind: 'service', detail: { why: related.definition || related.blurb || related.title } });
      edges.push({ from: 'skill', to: nodeId, label: 'connected concept' });
    });
    (s.usedIn || []).map(project).filter(Boolean).forEach(function (p) {
      var nodeId = 'project-' + p.id;
      nodes.push({ id: nodeId, label: p.title, kind: 'client', detail: { why: p.what || 'A project listed in the resume.' } });
      edges.push({ from: 'skill', to: nodeId, label: 'project evidence' });
    });
    if (nodes.length < 2) return null;
    return { title: s.title + ' connections', nodes: nodes, edges: edges };
  }
  function addSkillDiagram(s) {
    var diagram = skillDiagram(s);
    if (!diagram || !s.sections) return s;
    var sections = s.sections.slice(), index = -1;
    for (var i = 0; i < sections.length; i++) if (sections[i].id === 'connections') { index = i; break; }
    if (index < 0) return s;
    sections[index] = Object.assign({}, sections[index], {
      caption: 'These links come from the resume’s listed skill relationships and documented project evidence; they are connections, not a required study order.',
      diagram: diagram
    });
    return Object.assign({}, s, { sections: sections });
  }
  OR.trackCards(skills(), 'skills');

  function renderIndex(main) {
    var all = skills(), html = '', filter = { status: 'all', query: '' };
    GROUPS.concat(['Other']).forEach(function (g) {
      var mine = all.filter(function (s) { return (GROUPS.indexOf(s.group) >= 0 ? s.group : 'Other') === g; });
      if (!mine.length) return;
      html += '<h2 class="section-title">' + esc(g) + '</h2><div class="csf-grid-cards">' + mine.map(function (s) {
        return '<a class="csf-card" href="#/skills/' + s.id + '"><span class="bib-tag">' + String(all.indexOf(s) + 1).padStart(2, '0') + '</span><span class="csf-card-body"><strong class="csf-card-title">' + esc(s.title) + '</strong>' +
          '<span class="csf-card-blurb">' + esc(s.blurb) + '</span><span class="csf-card-meta">' + s.sections.length + ' sections, about ' + s.minutes + ' min · ' + (OR.learningTools.done('skill:' + s.id) ? 'Completed' : 'Not completed') + '</span></span></a>';
      }).join('') + '</div>';
    });
    var projectCards = projects.map(function (p) {
      return '<a class="csf-card stack-project-card" href="#/projects/' + encodeURIComponent(p.id) + '"><span class="chip">' + esc(p.category) + '</span><span class="csf-card-body"><strong class="csf-card-title">' + esc(p.title) + '</strong>' +
        '<span class="csf-card-blurb">' + esc(p.what) + '</span><span class="csf-card-meta">' + (p.termIds || []).length + ' connected concepts · project walkthrough</span></span></a>';
    }).join('');
    main.innerHTML = '<div class="page csf"><div class="page-head"><div><h1 class="page-title display">My stack</h1>' +
      '<p class="page-lede">Every framework and skill on your resume: what it is, how it works, everything the name covers, and how it shows up in your own projects, with the questions an interviewer will ask about it.</p></div>' +
      '<a class="btn" href="#/flashcards/skills">' + OR.icon('cards', 'icon-sm') + 'Study the stack cards</a></div>' +
      '<section class="section stack-projects" aria-labelledby="stack-projects-title"><div class="ql-row-head"><div><h2 class="section-title" id="stack-projects-title">Projects behind the stack</h2><p class="muted">See how the tools fit together in work from your resume.</p></div></div><div class="csf-grid-cards">' + (projectCards || '<p class="muted">No project walkthroughs are loaded yet.</p>') + '</div></section>' +
      '<div class="learn-index-tools"><label class="al-search"><span class="sr-only">Search skills</span>' + OR.icon('search', 'icon-sm') + '<input class="input" type="search" data-skill-search placeholder="Search skills"></label><label class="field-label">Completion <select class="select select-sm" data-skill-status><option value="all">All</option><option value="todo">Not completed</option><option value="done">Completed</option></select></label></div><p class="muted" data-skill-count aria-live="polite"></p><div data-skill-list>' + (html || '<p class="empty">No skill pages are loaded yet.</p>') + '</div>' +
      '</div>';
    var root = main.firstChild;
    function paint() {
      var words = filter.query.toLowerCase().split(/\s+/).filter(Boolean), shown = all.filter(function (s) {
        return (filter.status === 'all' || (filter.status === 'done') === OR.learningTools.done('skill:' + s.id)) &&
          words.every(function (word) { return (s.title + ' ' + s.blurb + ' ' + (s.group || '')).toLowerCase().indexOf(word) >= 0; });
      }), groups = '';
      GROUPS.concat(['Other']).forEach(function (group) {
        var mine = shown.filter(function (s) { return (GROUPS.indexOf(s.group) >= 0 ? s.group : 'Other') === group; });
        if (!mine.length) return;
        groups += '<h2 class="section-title">' + esc(group) + '</h2><div class="csf-grid-cards">' + mine.map(function (s) {
          var i = all.indexOf(s);
          return '<a class="csf-card" href="#/skills/' + s.id + '"><span class="bib-tag">' + String(i + 1).padStart(2, '0') + '</span><span class="csf-card-body"><strong class="csf-card-title">' + esc(s.title) + '</strong>' +
            '<span class="csf-card-blurb">' + esc(s.blurb) + '</span><span class="csf-card-meta">' + s.sections.length + ' sections, about ' + s.minutes + ' min · ' + (OR.learningTools.done('skill:' + s.id) ? 'Completed' : 'Not completed') + '</span></span></a>';
        }).join('') + '</div>';
      });
      OR.$('[data-skill-count]', root).textContent = shown.length + ' of ' + all.length + ' skills.';
      OR.$('[data-skill-list]', root).innerHTML = groups || '<p class="muted">No skills match those filters.</p>';
    }
    OR.$('[data-skill-search]', root).addEventListener('input', OR.debounce(function (e) { filter.query = e.target.value.trim(); paint(); }, 120));
    OR.$('[data-skill-status]', root).addEventListener('change', function (e) { filter.status = e.target.value; paint(); });
    paint();
  }

  OR.views.skills = {
    title: function (ctx) { var s = skill(ctx.params.id); return s ? s.title : 'My stack'; },
    render: function (main, ctx) {
      var id = ctx.params.id; if (!id) return renderIndex(main);
      var s = skill(id);
      if (!s) { main.innerHTML = '<div class="page empty"><h1 class="empty-title display">No skill page called “' + esc(id) + '”</h1><a class="btn btn-primary" href="#/skills">My stack</a></div>'; return; }
      var used = (s.usedIn || []).map(project).filter(Boolean);
      var connections = (s.connects || []).map(function (key) {
        var target = stack.filter(function (x) { return x.id === key; })[0];
        return target ? '<a class="chip" href="#/skills/' + encodeURIComponent(target.id) + '">' + esc(target.title) + '</a>' : '';
      }).filter(Boolean);
      var interview = (s.questions || []).map(function (q) {
        return '<details class="tp-think"><summary>' + OR.inline(q[0]) + '</summary><div class="prose">' + OR.md(q[1]) + '</div></details>';
      }).join('');
      var projectLinks = used.map(function (p) { return '<a class="chip" href="#/projects/' + encodeURIComponent(p.id) + '">' + esc(p.title) + '</a>'; }).join(' ');
      OR.renderTrack(main, s, { href: '#/skills/' + s.id, home: ['My stack', '#/skills'], n: skills().indexOf(s) + 1, deck: ['skills', 'My stack'], quizKey: 'skill:' + s.id,
        completionKey: 'skill:' + s.id,
        extraToc: [['mine', 'On your resume', 'top'], ['links', 'Connections'], ['interview', 'Interview prompts']], meta: [['Group', esc(s.group || '')]],
        top: '<section class="tp-sec sk-mine" id="csf-mine" aria-labelledby="csf-h-mine"><h2 class="tp-h" id="csf-h-mine">On your resume</h2><div class="prose">' + OR.md(s.mine || '') + '</div>' +
          (projectLinks ? '<p><strong>Project evidence:</strong> ' + projectLinks + '</p>' : '') + '</section>',
        extra: '<section class="tp-sec" id="csf-links" aria-labelledby="csf-h-links"><h2 class="tp-h" id="csf-h-links">Connections</h2><div class="al-cats">' + (connections.length ? connections.join('') : '<a class="chip" href="#/concept-map">Explore the concept map</a>') + '</div>' +
          (used.length ? '<h3 class="sub-title">Project evidence</h3><div class="al-cats">' + projectLinks + '</div>' : '') + '</section>' +
          (interview ? '<section class="tp-sec" id="csf-interview" aria-labelledby="csf-h-interview"><h2 class="tp-h" id="csf-h-interview">Interview and self-check prompts</h2>' + interview + '</section>' : '') });
      var root = main.firstChild;
      return root && root._diagramCleanup;
    }
  };

  OR.addSearch(function () {
    var out = [{ group: 'My stack', title: 'My stack', sub: 'Skills on your resume', icon: 'layers', href: '#/skills' }];
    skills().forEach(function (s) {
      out.push({ group: 'My stack', title: s.title, sub: s.group, icon: 'layers', href: '#/skills/' + s.id, keywords: s.blurb + ' ' + s.definition + ' ' + s.context });
      s.sections.forEach(function (x) { out.push({ group: 'My stack', title: x.title, sub: s.title, icon: 'layers', href: '#/skills/' + s.id }); });
    });
    return out;
  });
})();
