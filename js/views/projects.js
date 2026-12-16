/* Offer Ready: resume project walkthroughs. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;
  function projects() { return (OR.projects || []).slice(); }
  function project(id) { return projects().filter(function (p) { return p.id === id; })[0]; }
  function linkFor(key) {
    var parts = String(key || '').split(':');
    if (parts.length > 1) {
      var routes = { cs: '/cs/', gened: '/general-education/', cert: '/certs/', topic: '/topic/', skill: '/skills/' };
      return routes[parts[0]] ? '#' + routes[parts[0]] + encodeURIComponent(parts.slice(1).join(':')) : '#/concept-map';
    }
    return (OR.skills || []).some(function (s) { return s.id === key; }) ? '#/skills/' + encodeURIComponent(key) : '#/concept-map';
  }
  function termLinks(ids) {
    return (ids || []).map(function (id) {
      var skill = (OR.skills || []).filter(function (s) { return s.id === id; })[0];
      var label = skill ? skill.title : id.replace(/-/g, ' ');
      return '<a class="chip" href="' + linkFor(id) + '">' + esc(label) + '</a>';
    }).join('');
  }
  function renderIndex(main) {
    main.innerHTML = '<div class="page portfolio"><div class="page-head"><div><p class="eyebrow"><a href="#/skills">My stack</a></p><h1 class="page-title display">Project walkthroughs</h1>' +
      '<p class="page-lede">Follow the architecture, data flow, trade-offs, and interview story for each project on your resume. Resume facts are separated from details you should verify before describing them.</p></div>' +
      '<a class="btn" href="#/concept-map">' + OR.icon('grid', 'icon-sm') + 'See project connections</a></div>' +
      '<div class="portfolio-project-grid">' + projects().map(function (p) {
        return '<a class="portfolio-project-card" href="#/projects/' + encodeURIComponent(p.id) + '"><span class="chip">' + esc(p.category) + '</span><h2>' + esc(p.title) + '</h2><p>' + esc(p.what) + '</p><span class="portfolio-project-meta">' + (p.termIds || []).length + ' connected concepts · ' + (p.flow || []).length + ' flow steps</span></a>';
      }).join('') + '</div></div>';
  }
  function renderProject(main, p) {
    var flow = (p.flow || []).map(function (step, i) {
      return '<li><span class="portfolio-flow-n num">' + (i + 1) + '</span><div><h3>' + esc(step.title) + '</h3><div class="prose">' + OR.md(step.body) + '</div>' +
        '<div class="al-cats">' + termLinks(step.terms) + '</div></div></li>';
    }).join('');
    var choices = (p.choices || []).map(function (x) {
      return '<article class="portfolio-choice"><h3>' + esc(x.title) + '</h3><div class="prose">' + OR.md(x.body) + '</div></article>';
    }).join('');
    var questions = (p.questions || []).map(function (x) {
      return '<details class="tp-think"><summary>' + OR.inline(x.q) + '</summary><div class="prose">' + OR.md(x.answer) + '</div></details>';
    }).join('');
    main.innerHTML = '<div class="page portfolio"><header class="page-head"><div><p class="eyebrow"><a href="#/projects">Projects</a> · ' + esc(p.category) + '</p>' +
      '<h1 class="page-title display">' + esc(p.title) + '</h1><p class="page-lede">' + esc(p.what) + '</p></div><a class="btn" href="#/skills">My stack</a></header>' +
      '<section class="portfolio-fact"><h2>Project at a glance</h2><p>' + OR.md(p.audience || '') + '</p><h3>Architecture</h3><div class="prose">' + OR.md(p.architecture || '') + '</div></section>' +
      '<section class="portfolio-section"><h2 class="section-title">How the system flows</h2><ol class="portfolio-flow">' + flow + '</ol></section>' +
      (choices ? '<section class="portfolio-section"><h2 class="section-title">Design decisions and trade-offs</h2><div class="portfolio-choice-grid">' + choices + '</div></section>' : '') +
      '<section class="portfolio-section"><h2 class="section-title">Tell the project story</h2><blockquote class="portfolio-story">' + OR.md(p.story || '') + '</blockquote></section>' +
      (questions ? '<section class="portfolio-section"><h2 class="section-title">Interview questions</h2>' + questions + '</section>' : '') +
      '<section class="portfolio-section"><h2 class="section-title">Connected skills and lessons</h2><div class="al-cats">' + termLinks(p.termIds) + termLinks(p.connects) + '</div></section>' +
      OR.learningTools.explainHTML('project:' + p.id, p.story, p.title) + '</div>';
    return OR.learningTools.bind(main.firstChild);
  }
  OR.views.projects = {
    title: function (ctx) { var p = ctx.params.id && project(ctx.params.id); return p ? p.title : 'Project walkthroughs'; },
    render: function (main, ctx) {
      if (!ctx.params.id) return renderIndex(main);
      var p = project(ctx.params.id);
      if (!p) { main.innerHTML = '<div class="page empty"><h1 class="empty-title display">That project is not here</h1><a class="btn btn-primary" href="#/projects">Project walkthroughs</a></div>'; return; }
      return renderProject(main, p);
    }
  };
  OR.addSearch(function () {
    return [{ group: 'My stack', title: 'Project walkthroughs', sub: 'Architecture and interview explainers', icon: 'layers', href: '#/projects' }].concat(
      projects().map(function (p) { return { group: 'Projects', title: p.title, sub: p.category, icon: 'layers', href: '#/projects/' + p.id, keywords: p.what + ' ' + p.architecture }; }));
  });
})();
