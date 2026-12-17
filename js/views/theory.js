/* Offer Ready: Theory & design (#/theory, #/theory/:id). Tracks come from data/theory/*.js (OR.theory) and reuse
   the CS track page (OR.renderTrack). A section may add `figure` (OR.figureHTML), `classes` (OR.classDiagram)
   or `sim` (OR.sims). */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;
  var GROUPS = ['Software design', 'Theory of computation', 'Logic and discrete math', 'Systems'];
  function tracks() { return (OR.theory || []).slice().sort(function (a, b) { return a.order - b.order; }); }
  OR.trackCards(tracks(), 'theory');

  tracks().forEach(function (t) {
    t.sections.forEach(function (s) {
      if (s.figure) s.mount = function (host) { host.innerHTML = OR.figureHTML(s.figure); };
      else if (s.classes) s.mount = function (host) { return OR.classDiagram(host, s.classes); };
      else if (s.sim) s.mount = OR.sims[s.sim];
    });
  });

  function renderIndex(main) {
    var all = tracks();
    main.innerHTML = '<div class="page csf"><div class="page-head"><div><h1 class="page-title display">Theory &amp; design</h1><p class="page-lede">UML and design principles, automata and Turing machines, logic and discrete math, and how code becomes something a machine runs. Each track is a lesson, mini-quiz and flashcards.</p></div>' +
      '<a class="btn" href="#/flashcards/theory">' + OR.icon('cards', 'icon-sm') + 'Study the cards</a></div>' +
      GROUPS.map(function (g) {
        return '<h2 class="section-title">' + esc(g) + '</h2><div class="csf-grid-cards">' + all.map(function (t, i) {
          if (t.tag !== g) return '';
          return '<a class="csf-card" href="#/theory/' + t.id + '"><span class="bib-tag">' + String(i + 1).padStart(2, '0') + '</span><span class="csf-card-body"><strong class="csf-card-title">' + esc(t.title) + '</strong><span class="csf-card-blurb">' + esc(t.blurb) + '</span><span class="csf-card-meta">' +
            t.sections.length + ' sections, ' + t.quiz.length + ' quiz questions, ' + t.cards.length + ' cards, about ' + t.minutes + ' min · ' + (OR.learningTools.done('theory:' + t.id) ? 'Completed' : 'Not completed') + '</span></span></a>';
        }).join('') + '</div>';
      }).join('') + '</div>';
  }

  OR.views.theory = {
    title: function (ctx) { var t = tracks().filter(function (x) { return x.id === ctx.params.id; })[0]; return t ? t.title : 'Theory & design'; },
    render: function (main, ctx) {
      var id = ctx.params.id, all = tracks(), t = all.filter(function (x) { return x.id === id; })[0];
      if (!id) return renderIndex(main);
      if (!t) { main.innerHTML = '<div class="page empty"><h1 class="empty-title display">No track called “' + esc(id) + '”</h1><a class="btn btn-primary" href="#/theory">All tracks</a></div>'; return; }
      var root = OR.renderTrack(main, t, { href: '#/theory/' + t.id, home: ['Theory & design', '#/theory'], n: all.indexOf(t) + 1, deck: ['theory', 'Theory & design'], quizKey: 'theory:' + t.id, completionKey: 'theory:' + t.id });
      return root._diagramCleanup;
    }
  };

  OR.addSearch(function () {
    var out = [{ group: 'Theory & design', title: 'Theory & design', sub: 'All tracks', icon: 'bulb', href: '#/theory' }];
    tracks().forEach(function (t) {
      out.push({ group: 'Theory & design', title: t.title, sub: 'Track', icon: 'bulb', href: '#/theory/' + t.id, keywords: t.blurb });
      t.sections.forEach(function (s) { out.push({ group: 'Theory & design', title: s.title, sub: t.title, icon: 'bulb', href: '#/theory/' + t.id }); });
    });
    return out;
  });
})();
