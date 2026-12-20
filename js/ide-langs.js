/* Code Ready: syntax colors and autocomplete for the Playground languages (data/ide-langs.js). Monaco's own tokenizers are loaded
   from vendor/monaco/vs/basic-languages and registered under "or-<id>" (the built-in ids would pull in worker-backed services,
   which can't start from file://). Suggestions: keywords, snippets, a common-library list and the names used in the file. */
(function () {
  'use strict';
  var OR = window.OR, ready = null;

  function provider(monaco, id, l) {
    var K = monaco.languages.CompletionItemKind, SN = monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet;
    monaco.languages.registerCompletionItemProvider(id, {
      triggerCharacters: ['.', ':', '<', '$'],
      provideCompletionItems: function (model, pos) {
        var w = model.getWordUntilPosition(pos), line = model.getLineContent(pos.lineNumber).slice(0, pos.column - 1);
        var chain = (/[\w.:$]*$/.exec(line) || [''])[0], lower = chain.toLowerCase();
        var wordRange = { startLineNumber: pos.lineNumber, endLineNumber: pos.lineNumber, startColumn: w.startColumn, endColumn: w.endColumn };
        var chainRange = { startLineNumber: pos.lineNumber, endLineNumber: pos.lineNumber, startColumn: pos.column - chain.length, endColumn: pos.column };
        var afterDot = line.charAt(w.startColumn - 2) === '.', out = [], known = {};
        function add(s) { if (!known[s.label]) { known[s.label] = 1; out.push(s); } }
        (l.api || []).forEach(function (a) {
          var lab = a[0], isMember = lab.charAt(0) === '.';
          if (isMember) { if (afterDot) add({ label: lab.slice(1), kind: K.Method, insertText: lab.slice(1), detail: a[1], range: wordRange, sortText: '0' + lab }); return; }
          if (/[.:]/.test(lab) && lab.toLowerCase().indexOf(lower) === 0) add({ label: lab, kind: K.Function, insertText: lab, detail: a[1], range: chainRange, filterText: lab, sortText: '0' + lab });
          else if (!/[.:]/.test(chain) || !/[.:]/.test(lab)) add({ label: lab, kind: K.Function, insertText: lab, detail: a[1], range: wordRange, sortText: '1' + lab });
        });
        (l.snips || []).forEach(function (s) { add({ label: s[0], kind: K.Snippet, insertText: s[1], insertTextRules: SN, detail: s[2], documentation: 'Snippet', range: wordRange, sortText: '2' + s[0] }); });
        if (!afterDot) (l.kw || []).forEach(function (k) { add({ label: k, kind: K.Keyword, insertText: k, range: wordRange, sortText: '3' + k }); });
        var names = model.getValue().match(/[A-Za-z_$][\w$]{2,}/g) || [];
        names.forEach(function (n) { if (n !== w.word) add({ label: n, kind: K.Variable, insertText: n, detail: 'in this file', range: wordRange, sortText: '1' + n }); });
        return { suggestions: out };
      }
    });
  }

  /* Resolves with monaco once every language is registered; OR.ide.langId maps a playground id to its editor language. */
  OR.ide.registerLangs = function () {
    if (ready) return ready;
    ready = OR.ide.load().then(function (monaco) {
      var jobs = OR.ideLangs.filter(function (l) { return l.mon; }).map(function (l) {
        return new Promise(function (res) {
          window.require(['vs/basic-languages/' + l.mon + '/' + l.mon], function (m) {
            var id = 'or-' + l.id;
            monaco.languages.register({ id: id });
            monaco.languages.setMonarchTokensProvider(id, m.language);
            monaco.languages.setLanguageConfiguration(id, m.conf);
            OR.ide.langId[l.id] = id; provider(monaco, id, l); res();
          }, function () { res(); });   // a language that fails to load stays plain text
        });
      });
      return Promise.all(jobs).then(function () { return monaco; });
    });
    ready.catch(function () { ready = null; });
    return ready;
  };
})();
