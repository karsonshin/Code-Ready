/* Shared lesson completion, explain-it-back prompts, and offline reading controls. */
(function () {
  'use strict';
  var OR = window.OR, esc = OR.esc;

  function record(key) { return OR.store.get().lessons[key] || {}; }
  function savedText(key) { return OR.store.get().drafts['explain:' + key] || ''; }
  function isReaderPage() {
    var c = OR.current(); if (!c) return false;
    return c.view === 'topic' ||
      (c.view === 'cs' && c.params.id && c.params.id !== 'sql' && c.params.id !== 'quick') ||
      (c.view === 'certs' && c.params.id && c.params.mode !== 'practice') ||
      (c.view === 'skills' && c.params.id) ||
      (c.view === 'projects' && c.params.id) ||
      (c.view === 'learn' && c.params.id) ||
      (c.view === 'gened' && c.params.id) || (c.view === 'theory' && c.params.id) || c.view === 'patterns';
  }

  OR.learningTools = {
    done: function (key) { return !!record(key).done; },
    doneCount: function (keys) { return keys.filter(function (key) { return OR.learningTools.done(key); }).length; },
    explainHTML: function (key, model, title, includeCompletion) {
      if (includeCompletion === undefined) includeCompletion = true;
      return '<section class="learn-tools" data-lesson-tools="' + esc(key) + '">' +
        (includeCompletion ? '<div class="learn-mark">' + (OR.learningTools.done(key)
          ? '<p class="learn-marked">' + OR.icon('check', 'icon-sm') + 'Lesson complete</p><button class="btn btn-sm btn-ghost" type="button" data-lesson-done="false">Mark not complete</button>'
          : '<button class="btn btn-primary" type="button" data-lesson-done="true">' + OR.icon('check', 'icon-sm') + 'Mark lesson complete</button><p class="faint">Mark it when you can explain the idea and use it without copying the example.</p>') +
        '</div>' : '') + '<div class="learn-explain"><h2 class="section-title">Explain it back</h2>' +
        '<p class="muted">In 2–3 sentences, explain ' + esc(title) + ' in your own words. Try to say what it does, when it helps, and how it connects to something you already know.</p>' +
        '<label class="sr-only" for="explain-' + esc(key) + '">Your explanation</label><textarea class="textarea" id="explain-' + esc(key) + '" rows="3" data-explain-text placeholder="Explain it as if you were teaching a classmate…">' + esc(savedText(key)) + '</textarea>' +
        '<p class="learn-saved" data-explain-status role="status">Saved on this device.</p>' +
        '<details class="tp-card learn-model"><summary>Compare with a model answer</summary><div class="prose">' + OR.md(model || '') + '</div></details></div>' +
        '</section>';
    },
    readingHTML: function () {
      var r = OR.store.get().settings.reading || { enabled: false, size: 100, spacing: 160 };
      return '<details class="reader-tools"><summary>' + OR.icon('library', 'icon-sm') + 'Reading view</summary><div class="reader-panel">' +
        '<label><input type="checkbox" data-reader-enabled' + (r.enabled ? ' checked' : '') + '> Distraction-free layout</label>' +
        '<label>Text size <span data-reader-size-label>' + r.size + '%</span><input type="range" min="100" max="140" step="5" value="' + r.size + '" data-reader-size></label>' +
        '<label>Line spacing <span data-reader-spacing-label>' + (r.spacing / 100).toFixed(2) + '</span><input type="range" min="140" max="210" step="5" value="' + r.spacing + '" data-reader-spacing></label>' +
        '</div></details>';
    },
    bind: function (root) {
      var timer = null;
      function settings() { return OR.store.get().settings.reading; }
      function apply() {
        var r = settings();
        document.body.classList.toggle('reading-mode', !!r.enabled && isReaderPage());
        document.documentElement.style.setProperty('--reading-scale', String(r.size / 100));
        document.documentElement.style.setProperty('--reading-leading', String(r.spacing / 100));
      }
      function scheduleExplanation(field) {
        var host = field.closest('[data-lesson-tools]');
        var key = host.dataset.lessonTools, value = field.value;
        OR.store.update(function (s) { s.drafts['explain:' + key] = value; });
        var status = OR.$('[data-explain-status]', host);
        if (status) status.textContent = 'Saving…';
        clearTimeout(timer);
        timer = setTimeout(function () { if (status) status.textContent = 'Saved on this device.'; }, 180);
      }
      function updateReading(patch) {
        OR.store.update(function (s) { s.settings.reading = Object.assign({}, s.settings.reading, patch); });
        apply();
      }
      root.addEventListener('input', function (e) {
        var t = e.target;
        if (t.matches('[data-explain-text]')) scheduleExplanation(t);
        else if (t.matches('[data-reader-size]')) {
          var v = +t.value;
          updateReading({ size: v });
          var label = OR.$('[data-reader-size-label]', root); if (label) label.textContent = v + '%';
        } else if (t.matches('[data-reader-spacing]')) {
          var n = +t.value;
          updateReading({ spacing: n });
          var spacingLabel = OR.$('[data-reader-spacing-label]', root); if (spacingLabel) spacingLabel.textContent = (n / 100).toFixed(2);
        }
      });
      root.addEventListener('change', function (e) {
        if (e.target.matches('[data-reader-enabled]')) updateReading({ enabled: e.target.checked });
      });
      root.addEventListener('focusout', function (e) {
        if (e.target.matches('[data-explain-text]')) {
          clearTimeout(timer);
          if (!OR.store.flush()) OR.toast('Your explanation is saved for this session, but browser storage could not save it. Export a backup before closing.', { tone: 'error' });
        }
      });
      root.addEventListener('click', function (e) {
        var b = e.target.closest('[data-lesson-done]'); if (!b) return;
        var host = b.closest('[data-lesson-tools]'), done = b.dataset.lessonDone === 'true';
        if (!OR.store.setLessonDone(host.dataset.lessonTools, done)) {
          OR.toast('The lesson is marked for this session, but browser storage could not save it. Export a backup before closing.', { tone: 'error' });
        }
        var marked = OR.$('.learn-mark', host);
        marked.innerHTML = done
          ? '<p class="learn-marked">' + OR.icon('check', 'icon-sm') + 'Lesson complete</p><button class="btn btn-sm btn-ghost" type="button" data-lesson-done="false">Mark not complete</button>'
          : '<button class="btn btn-primary" type="button" data-lesson-done="true">' + OR.icon('check', 'icon-sm') + 'Mark lesson complete</button><p class="faint">Mark it when you can explain the idea and use it without copying the example.</p>';
      });
      root.addEventListener('keydown', function (e) {
        if (e.target.matches('[data-explain-text]') && (e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          clearTimeout(timer);
          OR.store.flush();
        }
      });
      apply();
      return function () {
        clearTimeout(timer);
        if (!OR.store.flush()) OR.toast('Some recent progress could not be saved to browser storage. Export a backup before closing.', { tone: 'error' });
      };
    },
    activate: function () {
      var r = OR.store.get().settings.reading;
      document.body.classList.toggle('reading-mode', !!r.enabled && isReaderPage());
      document.documentElement.style.setProperty('--reading-scale', String(r.size / 100));
      document.documentElement.style.setProperty('--reading-leading', String(r.spacing / 100));
    }
  };
})();
