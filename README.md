# Chinese Histories

Companion site to Webster's 1828 Dictionary: the Chinese histories
(the Twenty-Four Histories and related records) in the original Chinese
with labeled English translations, free for everyone.

Built in short sections through the year from free sources
(the Chinese Text Project, ctext.org — the Chinese text and the English
translations are both free there). Each section is proofread before it
goes on the site. Nothing is left out.

## Layout

- `index.html` — shell (masthead, search, navigation, footer).
- `app.js` — routing and rendering. Routes: `#/` home (the histories),
  `#/history/<slug>` (one history, its chapters and sections),
  `#/section/<id>` (one section in full), `#/about`.
- `styles.css` — the shared companion-site look.
- `data/chinese-histories/sections.json` — every finished section in
  full text (Chinese + English + plain-words notes). New sections are
  added by appending to this file; the home and history pages pick them
  up automatically.
- `files/` — the sections as downloadable PDFs.

## Deploy

`~/workspace/custom-connectors/custom.github/bin/deploy-chinese-histories.py`
(repo llkwildcatt/chinese-histories, GitHub Pages).

## Sources

- Chinese text and English translations: Chinese Text Project,
  https://ctext.org (the translations note AI was used in making them;
  each section's plain-words notes flag any wording problem found).
- The Tatars chapter: History of Ming, Biographies 215,
  https://ctext.org/wiki.pl?if=gb&chapter=46618
