/* Offer Ready: General Education (#/general-education, #/general-education/:id). */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;
  function lessons() { return OR.gened || []; }
  function lesson(id) { return lessons().filter(function (x) { return x.id === id; })[0]; }
  function route(key) {
    var p = key.split(':');
    if (p[0] === 'topic') return '#/topic/' + p[1];
    if (p[0] === 'cs') return '#/cs/' + p[1];
    if (p[0] === 'cert') return '#/certs/' + p[1];
    if (p[0] === 'skill') return '#/skills/' + p[1];
    if (p[0] === 'gened') return '#/general-education/' + p[1];
    return '#/concept-map';
  }
  function label(key) {
    var p = key.split(':'), list = p[0] === 'topic' ? OR.curriculum : p[0] === 'cs' ? OR.cs : p[0] === 'cert' ? OR.certs : p[0] === 'skill' ? OR.skills : lessons();
    var item = (list || []).filter(function (x) { return x.id === p[1]; })[0];
    return item ? item.title : p[1];
  }
  function renderIndex(main) {
    var all = lessons(), state = { domain: '', status: 'all', query: '' };
    main.innerHTML = '<div class="page gened"><div class="page-head"><div><p class="eyebrow">Beyond the CS syllabus</p><h1 class="page-title display">General Education</h1>' +
      '<p class="page-lede">Useful foundations from math, statistics, hardware, human-computer interaction, physics, digital media, and economics. These are practical student-level overviews—not substitutes for specialist courses.</p></div>' +
      '<a class="btn" href="#/concept-map">' + OR.icon('grid', 'icon-sm') + 'See how topics connect</a></div>' +
      '<p class="banner">' + OR.icon('bulb') + '<span>Each lesson answers three questions: what is the idea, why does it matter, and where does it connect to computer science?</span></p>' +
      '<div class="learn-index-tools"><label class="al-search"><span class="sr-only">Search General Education</span>' + OR.icon('search', 'icon-sm') + '<input class="input" type="search" data-gened-search placeholder="Search: probability, memory, incentives…"></label>' +
      '<label class="field-label">Completion <select class="select select-sm" data-gened-status><option value="all">All</option><option value="todo">Not completed</option><option value="done">Completed</option></select></label></div>' +
      '<div class="al-cats gened-domains" data-gened-domains role="group" aria-label="Subject area"></div><p class="muted" data-gened-count aria-live="polite"></p><div class="gened-grid" data-gened-list></div></div>';
    var root = main.firstChild;
    function paintDomains() {
      var domains = [];
      all.forEach(function (x) { if (domains.indexOf(x.domain) < 0) domains.push(x.domain); });
      OR.$('[data-gened-domains]', root).innerHTML = '<button class="chip" type="button" data-domain="" aria-pressed="' + !state.domain + '">All subjects</button>' +
        domains.map(function (d) { return '<button class="chip" type="button" data-domain="' + esc(d) + '" aria-pressed="' + (state.domain === d) + '">' + esc(d) + '</button>'; }).join('');
    }
    function paint() {
      var words = state.query.toLowerCase().split(/\s+/).filter(Boolean);
      var shown = all.filter(function (x) {
        return (!state.domain || x.domain === state.domain) &&
          (state.status === 'all' || (state.status === 'done') === OR.learningTools.done('gened:' + x.id)) &&
          words.every(function (w) { return (x.title + ' ' + x.blurb + ' ' + x.domain + ' ' + x.why).toLowerCase().indexOf(w) >= 0; });
      });
      var done = all.filter(function (x) { return OR.learningTools.done('gened:' + x.id); }).length;
      OR.$('[data-gened-count]', root).textContent = done + ' completed · ' + (all.length - done) + ' not completed · showing ' + shown.length + ' of ' + all.length + '.';
      OR.$('[data-gened-list]', root).innerHTML = shown.length ? shown.map(function (x) {
        return '<a class="gened-card" href="#/general-education/' + encodeURIComponent(x.id) + '"><span class="chip">' + esc(x.domain) + '</span>' +
          '<span class="gened-card-state">' + (OR.learningTools.done('gened:' + x.id) ? OR.icon('check', 'icon-sm') + 'Completed' : 'Not completed') + '</span>' +
          '<strong>' + esc(x.title) + '</strong><span>' + esc(x.blurb) + '</span><small><b>Why it matters:</b> ' + esc(x.why) + '</small></a>';
      }).join('') : '<p class="muted">No lessons match those filters.</p>';
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-domain]'); if (!b) return;
      state.domain = b.dataset.domain; paintDomains(); paint();
    });
    OR.$('[data-gened-search]', root).addEventListener('input', OR.debounce(function (e) { state.query = e.target.value.trim(); paint(); }, 120));
    OR.$('[data-gened-status]', root).addEventListener('change', function (e) { state.status = e.target.value; paint(); });
    paintDomains(); paint();
  }
  function renderLesson(main, x) {
    var links = (x.connects || []).map(function (k) { return '<a class="chip" href="' + route(k) + '">' + esc(label(k)) + '</a>'; }).join(' ');
    main.innerHTML = '<div class="page gened gened-lesson"><header class="page-head"><div><p class="eyebrow"><a href="#/general-education">General Education</a> · ' + esc(x.domain) + '</p>' +
      '<h1 class="page-title display">' + esc(x.title) + '</h1><p class="page-lede">' + esc(x.blurb) + '</p>' + OR.tldrHTML(x.id) + '</div></header>' +
      '<div class="tp-reader">' + OR.learningTools.readingHTML() + '</div>' +
      '<aside class="gened-context"><div><h2>Why this matters</h2><p>' + esc(x.why) + '</p></div><div><h2>An analogy</h2><p>' + esc(x.analogy) + '</p></div></aside>' +
      (x.diagram ? '<figure class="gened-visual"><div class="gened-diagram"></div>' + (x.caption ? '<figcaption>' + OR.inline(x.caption) + '</figcaption>' : '') + '</figure>' : '') +
      '<div class="tp-body gened-sections">' + x.sections.map(function (s) {
        return '<section class="tp-sec" id="gened-' + esc(s.id) + '"><h2 class="tp-h">' + esc(s.title) + '</h2><div class="prose">' + OR.md(s.body) + '</div></section>';
      }).join('') + (x.questions && x.questions.length ? '<section class="tp-sec"><h2 class="tp-h">Check your understanding</h2><div class="tp-quiz"></div></section>' : '') +
      '<section class="tp-sec gened-connect"><h2 class="tp-h">How it connects to CS</h2><p class="muted">These topics use the same ideas in a technical setting:</p><div class="al-cats">' + (links || '<a class="chip" href="#/concept-map">Explore the concept map</a>') + '</div></section>' +
      OR.learningTools.explainHTML('gened:' + x.id, x.modelAnswer, x.title) + '</div></div>';
    var root = main.firstChild, unbind = OR.learningTools.bind(root), cleanups = [];
    if (typeof unbind === 'function') cleanups.push(unbind);
    if (x.diagram) {
      var host = OR.$('.gened-diagram', root);
      try {
        var diagram = OR.diagram(host, x.diagram);
        if (diagram && diagram.destroy) cleanups.push(diagram.destroy);
      } catch (e) {
        console.error(e);
        host.innerHTML = '<p class="muted">This diagram could not be displayed: ' + esc(e.message) + '</p>';
      }
    }
    if (x.questions && x.questions.length) OR.quiz(OR.$('.tp-quiz', root), { key: 'gened:' + x.id, questions: x.questions });
    return function () { cleanups.forEach(function (f) { f(); }); };
  }

  OR.views.gened = {
    title: function (ctx) { var x = ctx.params.id && lesson(ctx.params.id); return x ? x.title : 'General Education'; },
    render: function (main, ctx) {
      if (!ctx.params.id) return renderIndex(main);
      var x = lesson(ctx.params.id);
      if (!x) { main.innerHTML = '<div class="page empty"><h1 class="empty-title display">That lesson is not here</h1><a class="btn btn-primary" href="#/general-education">General Education</a></div>'; return; }
      return renderLesson(main, x);
    }
  };
  OR.addSearch(function () {
    return [{ group: 'General Education', title: 'General Education', sub: 'Foundations beyond the CS syllabus', icon: 'library', href: '#/general-education' }].concat(
      lessons().map(function (x) { return { group: 'General Education', title: x.title, sub: x.domain, icon: 'library', href: '#/general-education/' + x.id, keywords: x.blurb + ' ' + x.why }; }));
  });
})();
