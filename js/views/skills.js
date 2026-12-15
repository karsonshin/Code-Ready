/* Offer Ready: My stack (#/skills, #/skills/:id).
   One page per skill on the owner's resume (data/skills/*.js, OR.skills): the track format plus `group` and `mine`
   (how the skill shows up on the resume, how to talk about it, likely follow-up questions). */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;
  var GROUPS = ['Languages', 'Web & APIs', 'Data & ML', 'Cloud & DevOps', 'Practices'];
  function skills() { return (OR.skills || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0) || a.title.localeCompare(b.title); }); }
  function skill(id) { return skills().filter(function (s) { return s.id === id; })[0]; }
  OR.trackCards(skills(), 'skills');

  function renderIndex(main) {
    var all = skills(), html = '';
    GROUPS.concat(['Other']).forEach(function (g) {
      var mine = all.filter(function (s) { return (GROUPS.indexOf(s.group) >= 0 ? s.group : 'Other') === g; });
      if (!mine.length) return;
      html += '<h2 class="section-title">' + esc(g) + '</h2><div class="csf-grid-cards">' + mine.map(function (s) {
        return '<a class="csf-card" href="#/skills/' + s.id + '"><span class="bib-tag">' + String(all.indexOf(s) + 1).padStart(2, '0') + '</span><span class="csf-card-body"><strong class="csf-card-title">' + esc(s.title) + '</strong>' +
          '<span class="csf-card-blurb">' + esc(s.blurb) + '</span><span class="csf-card-meta">' + s.sections.length + ' sections, about ' + s.minutes + ' min</span></span></a>';
      }).join('') + '</div>';
    });
    main.innerHTML = '<div class="page csf"><div class="page-head"><div><h1 class="page-title display">My stack</h1>' +
      '<p class="page-lede">Every framework and skill on your resume: what it is, how it works, everything the name covers, and how it shows up in your own projects, with the questions an interviewer will ask about it.</p></div>' +
      '<a class="btn" href="#/flashcards/skills">' + OR.icon('cards', 'icon-sm') + 'Study the stack cards</a></div>' +
      (html || '<p class="empty">No skill pages are loaded yet.</p>') + '</div>';
  }

  OR.views.skills = {
    title: function (ctx) { var s = skill(ctx.params.id); return s ? s.title : 'My stack'; },
    render: function (main, ctx) {
      var id = ctx.params.id; if (!id) return renderIndex(main);
      var s = skill(id);
      if (!s) { main.innerHTML = '<div class="page empty"><h1 class="empty-title display">No skill page called “' + esc(id) + '”</h1><a class="btn btn-primary" href="#/skills">My stack</a></div>'; return; }
      OR.renderTrack(main, s, { href: '#/skills/' + s.id, home: ['My stack', '#/skills'], n: skills().indexOf(s) + 1, deck: ['skills', 'My stack'], quizKey: 'skill:' + s.id,
        extraToc: [['mine', 'On your resume', 'top']], meta: [['Group', esc(s.group || '')]],
        top: '<section class="tp-sec sk-mine" id="csf-mine" aria-labelledby="csf-h-mine"><h2 class="tp-h" id="csf-h-mine">On your resume</h2><div class="prose">' + OR.md(s.mine || '') + '</div></section>' });
    }
  };

  OR.addSearch(function () {
    var out = [{ group: 'My stack', title: 'My stack', sub: 'Skills on your resume', icon: 'layers', href: '#/skills' }];
    skills().forEach(function (s) {
      out.push({ group: 'My stack', title: s.title, sub: s.group, icon: 'layers', href: '#/skills/' + s.id, keywords: s.blurb });
      s.sections.forEach(function (x) { out.push({ group: 'My stack', title: x.title, sub: s.title, icon: 'layers', href: '#/skills/' + s.id }); });
    });
    return out;
  });
})();
