# Writing and publishing research posts

Research posts are Markdown files. You write one file, run the build, and the site gets a new page at
`/research/<slug>/`, a card on `/research/`, and (if it is one of the two newest) a card on the home page.
No template or code changes are needed to publish a post.

This guide is for people and for AI agents. If you are an agent asked to "add a blog post", "publish a
research post", or "write a guide", follow it exactly.

- [Quick start](#quick-start)
- [Folder layout](#folder-layout)
- [Front matter](#front-matter)
- [How the body becomes a page](#how-the-body-becomes-a-page)
- [Elements you can use](#elements-you-can-use)
- [What is not supported](#what-is-not-supported)
- [Images](#images)
- [Preview, drafts and publishing](#preview-drafts-and-publishing)
- [Build errors and how to fix them](#build-errors-and-how-to-fix-them)
- [Checklist before opening a pull request](#checklist-before-opening-a-pull-request)
- [Notes for agents](#notes-for-agents)

## Quick start

1. Create a folder in `site/content/research/` named after the URL you want, in lowercase words joined
   by hyphens: `site/content/research/reviewing-upgradeable-contracts/`.
2. Add `index.md` to that folder:

   ```md
   ---
   title: Reviewing upgradeable contracts
   summary: What changes when the code behind an address can change.
   category: Upgrade safety
   date: 2026-12-08
   ---

   One or two opening paragraphs.

   ## First section

   Text for the first section.

   ## Second section

   Text for the second section.
   ```

3. Put any images the post uses in the same folder.
4. Preview it (see [Preview, drafts and publishing](#preview-drafts-and-publishing)), then open a pull
   request.

Every element below is optional. A post can be three paragraphs, or it can use lists, code, tables,
images and callouts. Using an element in one post has no effect on any other post.

Two complete examples live next to this file:

| Example | Shows |
| --- | --- |
| `reviewing-upgradeable-contracts/` | Every element: lists, nested lists, numbered lists, a checklist, a quote, Note and Warning callouts, code blocks with file names and a diff, a table, an image with a caption, a divider, author, cover, summary and further reading |
| `how-to-read-an-audit-report/` | Only some elements: paragraphs, bullet lists and one quote. No code, images, tables, author, cover or references |

Both are placeholders and must be deleted before the site is published.

## Folder layout

```
site/
├── content/research/                     posts live here
│   ├── README.md                         this guide (not a post)
│   └── <slug>/                           one folder per post; the folder name is the URL
│       ├── index.md                      the post: front matter, then the body
│       └── diagram.svg, photo.jpg, ...   images used by the post (optional)
├── src/posts.mjs                         reads the folders above and turns Markdown into HTML
├── src/v3/pages.mjs                      page templates (Research list, article, cards)
├── src/v3/home.mjs                       home page, including the two newest research cards
├── src/v3/v3.css                         styles; Markdown styles are at the end of the file
├── src/build.mjs                         the build; writes everything to dist/
└── dist/                                 build output, not committed
```

- The folder name becomes the URL: `content/research/think-in-invariants/` is served at
  `/research/think-in-invariants/`. Use lowercase letters, numbers and single hyphens only.
- Renaming a folder changes the URL. Avoid it once a post is public.
- Folders whose names start with `_` or `.` are ignored. Use `_notes/` or similar for scratch work.
- The two original guides ("How to prepare for a security audit" and "Writing invariants for protocol
  tests") are still defined in `src/content.mjs` and keep their original layout. New posts must not reuse
  their slugs: `prepare-for-a-security-review`, `think-in-invariants`.

## Front matter

The front matter is the block between the two `---` lines at the very top of `index.md`. It is YAML:
one `key: value` per line.

| Key | Required | Example | What it does |
| --- | --- | --- | --- |
| `title` | yes | `Reviewing upgradeable contracts` | Page heading, card heading, browser tab. Keep it under 40 characters so it stays within two lines on a phone. |
| `summary` | yes | `What changes when the code behind an address can change.` | One sentence under the card title, and the page's search and social description. |
| `category` | yes | `Upgrade safety` | Small label on the card and in the breadcrumb. Reuse existing categories where they fit: `Audit readiness`, `Protocol testing`, `Upgrade safety`. |
| `date` | yes | `2026-12-08` | Publication date, `YYYY-MM-DD`. Posts are listed newest first, and it is shown as "8 Dec 2026". |
| `intro` | no | `An upgradeable contract separates ...` | Larger text under the title. If left out, the `summary` is used. |
| `author` | no | `FortHash Research` | Shown in the breadcrumb as "By FortHash Research". |
| `cover` | no | `pantheon` or `cover.jpg` | Card image. Use one of the brand engravings, `colosseum`, `portunus`, `pantheon` or `jove`, or the name of an image file in the post folder. If left out, an engraving is chosen so neighbouring cards differ. |
| `takeaway` | no | `Trace who can upgrade. Compare storage slot by slot.` | Shown in the cobalt "Summary" box after the last section. One or two short sentences. |
| `references` | no | see below | "Further reading" links after the Summary box. Each needs a `title` and a full `url`. |
| `readTime` | no | `6` | Minutes to read. Normally calculated from the text; set it only to override. |
| `draft` | no | `true` | Leaves the post out of the build. See [drafts](#preview-drafts-and-publishing). |

Any other key is a build error, which catches typos such as `tittle` or `tags`.

References look like this:

```yaml
references:
  - title: "OpenZeppelin: proxy upgrade pattern"
    url: https://docs.openzeppelin.com/upgrades-plugins/proxies
  - title: "EIP-1967: proxy storage slots"
    url: https://eips.ethereum.org/EIPS/eip-1967
```

**Quoting:** if a value contains a colon followed by a space (`: `), wrap it in double quotes, as in the
titles above. Otherwise YAML reads it as a new key and the build stops. Quoting any text value is always
safe.

A full front matter block:

```yaml
---
title: Reviewing upgradeable contracts
summary: What changes when the code behind an address can change.
category: Upgrade safety
date: 2026-12-08
author: FortHash Research
intro: An upgradeable contract separates the address users trust from the code that runs behind it.
cover: pantheon
takeaway: Trace who can upgrade. Compare storage slot by slot. Test the upgrade as it will run.
references:
  - title: "EIP-1967: proxy storage slots"
    url: https://eips.ethereum.org/EIPS/eip-1967
---
```

## How the body becomes a page

Everything after the front matter is the body.

- **Opening text.** Anything before the first `##` heading appears at the top of the article, before
  section 01, with the first paragraph slightly larger. It is optional.
- **Sections.** Each `## Heading` starts a numbered section (01, 02, ...). The heading text also becomes
  an entry in the "In this post" list beside the article, and the section gets a link anchor made from
  the heading, e.g. `#compare-storage-layouts`.
- **Contents list.** It appears only when the post has two or more `##` sections. With one section, or
  none, the article uses the full width without it.
- **After the last section** come the Summary box (`takeaway`), then Further reading (`references`),
  then cards for the two most recent other posts, then the site's closing call to action. Each appears
  only when it has content.

Do not use a single `#` heading in the body: the title comes from the front matter, and the build stops
with an error if it finds one.

Keep `##` headings under 45 characters and `###` headings under 60. Longer ones run to three lines on
phones.

## Elements you can use

All of these are standard Markdown (GitHub style). Use any combination, or none.

### Paragraphs

Separate paragraphs with a blank line. A single line break inside a paragraph is ignored, so you can
wrap long lines in the file.

### Emphasis

```md
**bold**, *italic*, and ***both***
```

Use bold for a term being defined or the key word in a sentence. Use italics sparingly.

### Links

```md
[EIP-1967](https://eips.ethereum.org/EIPS/eip-1967)
[how to prepare for an audit](/research/prepare-for-a-security-review/)
[contact us](/contact/)
```

Links to other sites open in a new tab. Links within the site (starting with `/`) open in the same tab.
Use full `https://` URLs for other sites.

### Inline code

```md
Call `upgradeToAndCall` with the new implementation.
```

Use it for function names, variables, contract names, commands and file names. It is shown in mono type on
a pale blue background.

### Sub-headings

```md
### The three common patterns
#### A smaller label
```

`###` is a smaller serif heading inside a section. `####` is a bold sans-serif label. Neither appears in
the contents list. Use them only to break up a long section.

### Bulleted lists

```md
- **Who signs.** A single key, a multisig, or a governance vote.
- **What executes.** A `ProxyAdmin`, a timelock, or the implementation itself.
- **What delay applies**, and who can cancel during it.
  - Can the delay be shortened by the same party it constrains?
  - Is the cancel role held by someone independent?
```

Shown with cobalt square bullets. Indent a line by two spaces to nest it; nested items get an outlined
square. Keep nesting to one level.

### Numbered lists

```md
1. Fork the current deployment.
2. Perform the upgrade exactly as it will happen in production.
3. Run the existing tests against the upgraded state.
```

Shown as 01, 02, 03 in cobalt mono. Use them when order matters.

### Checklists

```md
- [x] Deployed bytecode matches the reviewed source
- [ ] The system cannot be left half-configured
```

`[x]` is ticked, `[ ]` is not. Readers cannot change them; they are for showing a list of checks.

### Quotes

```md
> An upgrade is a release. Review it like one.
```

Shown as a large cobalt serif line with a rule on the left. Use it for one short line you want to stand
out, not for long passages. Do not attribute quotes to real people unless they said them and you can cite
the source.

### Note and Warning callouts

```md
> [!NOTE]
> Reserved storage gaps and ERC-7201 namespaced storage both make layouts safer to extend.

> [!WARNING]
> Check the implementation contract as well as the proxy.
```

`[!NOTE]` makes a pale blue box labelled "Note"; use it for helpful context. `[!WARNING]` makes a warm
box labelled "Warning"; use it for a risk the reader should not miss. Write `[!NOTE]` or `[!WARNING]` in
capitals, on the first line of the quote. Other GitHub callout types such as `[!TIP]` are not supported
and will show as plain text.

### Code blocks

````md
```solidity VaultV1.sol
function initialize(address owner) external initializer {
    __Ownable_init(owner);
}
```
````

- Put the language after the opening three backticks. It is shown in the bar above the code.
- Optionally add a file name after the language, separated by a space: `solidity VaultV1.sol` shows
  "SOLIDITY · VAULTV1.SOL".
- With no language, the bar says "Code".
- Long lines scroll sideways rather than wrapping, so the code stays exact. Keep lines under about 80
  characters where you can.
- Code is shown exactly as typed. `=>` and `!=` are not merged into single symbols.
- There is no syntax colouring, except in `diff` blocks: lines starting with `+` are green and lines
  starting with `-` are red. Use a diff to show a fix or a dangerous change:

  ````md
  ```diff VaultV2.sol
  -    uint256 public totalAssets;
  +    address public feeRecipient;
  +    uint256 public totalAssets;
  ```
  ````

Common language labels: `solidity`, `vyper`, `rust`, `go`, `typescript`, `javascript`, `python`, `bash`,
`json`, `yaml`, `toml`, `diff`, `text`.

### Tables

```md
| Pattern | Where the upgrade logic lives | What to check first |
| --- | --- | --- |
| Transparent | In the proxy | Who owns the `ProxyAdmin` |
| UUPS | In the implementation | That `_authorizeUpgrade` is restricted |
```

The first row is the header, shown in small mono capitals. The second row of dashes is required. Keep
tables to four columns or fewer; on phones a wide table scrolls sideways. Inline code, links and bold
work inside cells. Lists and code blocks do not.

### Images

```md
![Diagram of a proxy delegating to its implementation](proxy-layout.svg "The proxy keeps the storage.")
```

An image on a line of its own is shown at the full width of the article with a thin border. The quoted
text at the end becomes a caption under it. See [Images](#images) for files, sizes and alt text.

### Divider

```md
---
```

A thin horizontal rule. In the body (not the front matter), a line of three dashes needs a blank line
above it, or Markdown treats the line above as a heading.

## What is not supported

- **Raw HTML.** Tags such as `<div>`, `<br>` or `<script>` are shown as literal text, not run. HTML
  comments (`<!-- ... -->`) on their own lines are removed, so you can use them for notes to editors.
- **A `#` heading** in the body (use the `title` front matter).
- **Footnotes**, embedded video, tweets, iframes and maths notation.
- **Syntax colouring** in code blocks, apart from `diff`.
- **Callout types** other than `[!NOTE]` and `[!WARNING]`.
- **Per-post styles or scripts.** If a post seems to need one, that is a change to the templates and
  should be its own pull request.

## Images

- Put image files in the post's folder and refer to them by file name: `![alt](diagram.svg)`. The build
  publishes them at `/research/<slug>/diagram.svg`. A missing file stops the build.
- Sub-folders work: `![alt](images/step-1.png)`.
- Paths that leave the folder (`../`) are not allowed. Links to images on other sites (`https://...`)
  work but are discouraged: they can disappear or change.
- Supported types: `.svg`, `.png`, `.jpg`/`.jpeg`, `.webp`, `.avif`, `.gif`.
- Size: the article column is about 900 px wide on desktop, so export images 1800 px wide (2x) or use
  SVG. Keep each file under 500 KB.
- Diagrams should use the brand palette: Paper `#F6F4EE` background, Cobalt `#2335D8` for lines and
  emphasis, Ink `#0A0B2E` for text, Mist `#5F648F` for labels, Rule `#CBD0EE` for hairlines. Square
  corners. See `reviewing-upgradeable-contracts/proxy-layout.svg`.
- **Alt text** (the words in `![...]`) is required in practice: describe what the image shows for someone
  who cannot see it. The caption (the quoted text) is optional and is shown to everyone.
- For a **card image** other than the engravings, add a landscape image to the folder (it is cropped to
  16:10) and set `cover: cover.jpg`.

## Preview, drafts and publishing

The site needs Node.js 22.13 or newer. Install the two build dependencies once, from the repository root:

```sh
npm --prefix site ci
```

Build and serve:

```sh
npm --prefix site run build
python3 -m http.server 4173 --bind 127.0.0.1 --directory site/dist
```

Then open `http://127.0.0.1:4173/research/<slug>/`. Rebuild after each change; the build takes about a
second and starts from an empty `dist/`, so deleted posts disappear too.

**Drafts:** add `draft: true` to keep a post out of the normal build while it is being written. To preview
drafts locally, build with:

```sh
DRAFTS=1 npm --prefix site run build
```

Never deploy a build made with `DRAFTS=1`.

**Publishing:** merge the pull request, then build and deploy `site/dist` as for any other site change.
The repository does not deploy automatically.

**Removing a post:** delete its folder and rebuild.

## Build errors and how to fix them

The build checks every post and stops with a message naming the file. Common ones:

| Message contains | Fix |
| --- | --- |
| `"date" is required` (or title, summary, category) | Add the missing key to the front matter. |
| `unknown front matter key` | Check the spelling against the [front matter table](#front-matter). |
| `front matter is not valid YAML` | Usually an unquoted colon. Wrap the value in double quotes. |
| `"date" must look like 2026-12-08` | Use `YYYY-MM-DD`. |
| `image "..." was not found` | Check the file name and that the image is inside the post folder. File names are case-sensitive. |
| `use "##" for sections` | Change the `#` heading in the body to `##`, or remove it if it repeats the title. |
| `"##" headings must start a line of their own` | A `##` heading is inside a quote or list. Move it out. |
| `folder name ... must be lowercase words joined by hyphens` | Rename the folder, e.g. `My_Post` to `my-post`. |
| `is already used by an existing guide` | Choose another folder name. |
| `"cover" must be one of ...` | Use an engraving name or the exact file name of an image in the folder. |
| `must start with front matter` | The file must begin with a `---` line, with nothing before it. |

## Checklist before opening a pull request

- [ ] The folder name is the URL you want, in lowercase with hyphens.
- [ ] `title`, `summary`, `category` and `date` are set; the title is under 40 characters.
- [ ] The build passes, and the post looks right at desktop and phone widths.
- [ ] Every image has alt text and is under 500 KB.
- [ ] Every external link works.
- [ ] No invented numbers or statistics. Claims about incidents or tools have a source in the text or in
      `references`.
- [ ] Code examples compile, or are clearly labelled as simplified.
- [ ] No placeholder or dummy posts remain (search for `DUMMY POST`).
- [ ] `site/dist/` is not committed.

## Notes for agents

- To publish a post, add a folder under `site/content/research/`. Do not edit `src/content.mjs`,
  `src/posts.mjs`, the templates or the CSS to publish content. If the Markdown cannot express what is
  needed, stop and ask the person you are working for.
- Run `npm --prefix site run build` after writing the post and fix any error it reports before finishing.
- Keep the house style of the existing posts: short sections, plain language, headings that state the
  point, and no marketing claims or invented metrics.
- Do not set `draft: false` on someone else's draft, delete posts, or rename folders unless asked.
- Commit only the post folder (and its images) unless the task says otherwise. Never commit `site/dist/`
  or `node_modules/`.
- If you change what the Markdown supports (in `src/posts.mjs` or the Markdown styles at the end of
  `src/v3/v3.css`), update this guide in the same change.
