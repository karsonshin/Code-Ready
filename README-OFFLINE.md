# Code Ready: offline guide

Code Ready runs on your computer with no internet, no account, no install and no GitHub connection.

## Start it

1. Keep the whole `Code-Ready` folder together. Don't move `index.html` out of it.
2. Double-click `index.html`. It opens in your browser.
3. Answer the four setup questions the first time. You're done.

Chrome, Edge, Firefox and Safari all work. Use the same browser each time, because your progress is stored in that browser.

## What works with no internet

Everything you see in the sidebar: lessons, Quick Learn, Concept index, Compare, CS Master, learning paths, flashcards, problems with the coding box, mock interviews, system design, the Tutor (it answers from the built-in knowledge base), resume tools, and your progress.

Your progress saves on its own as you work. Nothing is sent anywhere.

## Two things that need internet once

- **Running C and C++.** A real Clang compiler (WebAssembly, `vendor/clang`, about 100 MB) is bundled and cached the first time the hosted app loads. `try`/`throw` isn't supported. Opened from disk (`file://`), browsers block it, so it uses the online compiler instead.
- **Running Python code.** Python is bundled in `vendor/pyodide`, so it works offline when the app is hosted (https) and cached. Opened straight from disk (`file://`) browsers block the bundled copy, so the first Run downloads about 10 MB from the internet. JavaScript runs offline from the start.
- **The optional on-device AI model** in Settings is off by default. You don't need it.

## Keep your progress safe

Browsers store your progress for this exact file location. It can be lost if you clear browser data, switch browsers, or move or rename the folder. To protect yourself:

- **Chrome or Edge:** Settings > Automatic backup, pick a file once. It rewrites that file whenever you make progress.
- **Any browser:** Settings > Export backup now and then. To restore, use Settings > Import backup.

## Optional, ignore if you want

Cloud sync (Settings > Cloud sync) can copy your progress to a private GitHub repo and catch up when you're online. The app works the same without it.

## Handy keys

`/` search, `?` all shortcuts, `F` focus mode, `N` notes for the page, `g` then a letter to jump (`g m` is CS Master).
