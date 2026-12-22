/* Code Ready: compact authoring for lesson tracks. OR.mk('cs' | 'theory', { id, order, tag, title, minutes, blurb,
   s: [[id, title, markdownBody]], q: [[question, [choices], answerIndex, explanation]], c: [[id, front, back]] }).
   In bodies, write ~ where you want a backtick (so code spans need no escaping); write {~} for a literal tilde. Same shape as data/cs/*.js tracks. */
(function () {
  'use strict';
  var OR = window.OR; OR.cs = OR.cs || []; OR.theory = OR.theory || [];
  OR.mk = function (ns, o) {
    function bt(v) { return typeof v === 'string' ? v.replace(/\{~\}/g, '\u0001').replace(/~/g, '`').replace(/\u0001/g, '~') : v; }
    var t = { id: o.id, order: o.order, tag: o.tag, title: o.title, minutes: o.minutes, blurb: o.blurb };
    t.sections = o.s.map(function (x) { return { id: x[0], title: x[1], body: bt(x[2]) }; });
    t.quiz = o.q.map(function (x) { return { q: bt(x[0]), choices: x[1].map(bt), answer: x[2], explain: bt(x[3]) }; });
    t.cards = o.c.map(function (x) { return { id: x[0], front: bt(x[1]), back: bt(x[2]) }; });
    OR[ns].push(t);
  };
})();
