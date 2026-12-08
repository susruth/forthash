# Agent notes for this repository

FortHash's marketing website (`site/`) and internal audit workspace (`dashboard/`). See `README.md` for
the full overview.

## Research posts (the blog)

Research posts are Markdown files in `site/content/research/<slug>/index.md`, with their images in the
same folder. **Before adding, editing or reviewing a post, read
[`site/content/research/README.md`](site/content/research/README.md).** It lists the front matter fields,
every supported Markdown element, image rules, build errors and a checklist.

- Publishing a post never requires editing templates, CSS or `site/src/content.mjs`.
- After writing a post, run `npm --prefix site run build` and fix any error it reports.
- Never commit `site/dist/` or `node_modules/`.

## Marketing site

- Static site, built by `site/src/build.mjs` with Node.js 22.13+. Install dependencies once with
  `npm --prefix site ci`.
- The current design ("Cobalt") lives in `site/src/v3/`: `shell.mjs` (shared head, header, footer),
  `home.mjs`, `pages.mjs` (all other pages), `v3.css`, `v3.js`.
- Copy for services and the process steps is in `site/src/content.mjs`. Research posts are not; they
  are Markdown in `site/content/research/`.
- `site/public/` is copied into the output unchanged (brand assets, fonts, sample report).
- After changing `v3.css`, bump the `?v=` number on its `<link>` in `shell.mjs` and `home.mjs` so
  browsers fetch the new file.
