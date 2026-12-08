// Research posts written in Markdown.
// Each post is a folder: content/research/<slug>/index.md plus any images it uses.
// The authoring guide is content/research/README.md; keep the two in step.
import { readdir, readFile } from 'node:fs/promises';
import { resolve, join, posix } from 'node:path';
import { Marked } from 'marked';
import { parse as parseYaml } from 'yaml';

export const ENGRAVINGS = ['colosseum', 'portunus', 'pantheon', 'jove'];
const REQUIRED = ['title', 'summary', 'category', 'date'];
const OPTIONAL = ['intro', 'author', 'cover', 'takeaway', 'references', 'readTime', 'draft'];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const IMAGE = /\.(png|jpe?g|webp|gif|svg|avif)$/i;
const WORDS_PER_MINUTE = 220;

const esc = v => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const slugify = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
const plain = s => s.replace(/<[^>]+>/g, '').replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'");
const isExternal = href => /^https?:\/\//i.test(href);
const isRelative = href => !/^([a-z]+:|\/|#)/i.test(href);

class PostError extends Error {
  constructor(file, message) { super(`${file}: ${message}`); }
}

/** Split "---\nyaml\n---\nbody" into its two halves. */
function splitFrontMatter(file, source) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!m) throw new PostError(file, 'must start with front matter between two "---" lines.');
  let data;
  try { data = parseYaml(m[1]) ?? {}; } catch (e) { throw new PostError(file, `front matter is not valid YAML (${e.message.split('\n')[0].replace(/:$/, '')}). If a value contains a colon, wrap it in quotes: title: "Audits: a primer".`); }
  if (typeof data !== 'object' || Array.isArray(data)) throw new PostError(file, 'front matter must be a set of "key: value" lines.');
  return { data, body: m[2] };
}

function checkFrontMatter(file, data) {
  for (const key of REQUIRED) if (data[key] === undefined || data[key] === '') throw new PostError(file, `"${key}" is required in the front matter.`);
  for (const key of Object.keys(data)) if (!REQUIRED.includes(key) && !OPTIONAL.includes(key)) throw new PostError(file, `unknown front matter key "${key}". Allowed: ${[...REQUIRED, ...OPTIONAL].join(', ')}.`);
  for (const key of ['title', 'summary', 'category', 'intro', 'author', 'takeaway', 'cover']) {
    if (data[key] !== undefined && typeof data[key] !== 'string') throw new PostError(file, `"${key}" must be text. Wrap it in quotes if it contains a colon.`);
  }
  const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) throw new PostError(file, `"date" must look like 2026-12-08 (got "${data.date}").`);
  data.date = date;
  if (data.readTime !== undefined && !(Number.isInteger(data.readTime) && data.readTime > 0)) throw new PostError(file, '"readTime" must be a whole number of minutes, e.g. 6.');
  if (data.draft !== undefined && typeof data.draft !== 'boolean') throw new PostError(file, '"draft" must be true or false.');
  if (data.references !== undefined) {
    if (!Array.isArray(data.references)) throw new PostError(file, '"references" must be a list of items with "title" and "url".');
    data.references.forEach((r, i) => {
      if (!r || typeof r.title !== 'string' || typeof r.url !== 'string' || !isExternal(r.url)) throw new PostError(file, `references item ${i + 1} needs a "title" and a full "url" starting with https://.`);
    });
  }
}

/** Markdown renderer bound to one post, so relative image paths resolve to that post's folder. */
function createMarked({ file, slug, dir, assets }) {
  const resolveAsset = href => {
    if (!isRelative(href)) return href;
    const name = posix.normalize(href.replace(/^\.\//, ''));
    if (name.startsWith('..')) throw new PostError(file, `"${href}" points outside the post folder. Keep images next to index.md.`);
    if (!assets.has(name)) throw new PostError(file, `image "${href}" was not found in ${dir}.`);
    return `/research/${slug}/${name}`;
  };
  const figure = ({ href, title, text }) => {
    const src = resolveAsset(href);
    return `<figure class="md-fig"><img src="${esc(src)}" alt="${esc(text)}" loading="lazy" decoding="async">${title ? `<figcaption>${esc(title)}</figcaption>` : ''}</figure>`;
  };

  const renderer = {
    heading({ tokens, depth }) {
      const html = this.parser.parseInline(tokens);
      if (depth === 1) throw new PostError(file, 'use "##" for sections. The single "#" title comes from the front matter.');
      if (depth === 2) throw new PostError(file, '"##" headings must start a line of their own, not sit inside a quote or list.');
      const tag = depth === 3 ? 'h3' : 'h4';
      return `<${tag} id="${slugify(html)}">${html}</${tag}>\n`;
    },
    paragraph({ tokens }) {
      // An image on its own line becomes a full-width figure; inside text it stays inline.
      const visible = tokens.filter(t => !(t.type === 'text' && !t.raw.trim()) && t.type !== 'br');
      if (visible.length === 1 && visible[0].type === 'image') return figure(visible[0]);
      return `<p>${this.parser.parseInline(tokens)}</p>\n`;
    },
    image(token) {
      return `<img class="md-inline-img" src="${esc(resolveAsset(token.href))}" alt="${esc(token.text)}" loading="lazy" decoding="async">`;
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const ext = isExternal(href) ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a href="${esc(href)}"${title ? ` title="${esc(title)}"` : ''}${ext}>${text}</a>`;
    },
    code({ text, lang }) {
      const [language = '', ...rest] = (lang || '').trim().split(/\s+/);
      const label = [language, rest.join(' ')].filter(Boolean).join(' · ') || 'Code';
      const body = language === 'diff'
        ? text.split('\n').map(line => {
            const cls = line.startsWith('+') ? 'add' : line.startsWith('-') ? 'del' : '';
            return cls ? `<span class="${cls}">${esc(line)}</span>` : esc(line);
          }).join('\n')
        : esc(text);
      return `<figure class="code md-code"><figcaption class="mono">${esc(label)}</figcaption><pre><code${language ? ` class="language-${esc(language)}"` : ''}>${body}</code></pre></figure>\n`;
    },
    blockquote({ tokens }) {
      const html = this.parser.parse(tokens);
      const alert = /^<p>\[!(NOTE|WARNING)\]\s*/.exec(html);
      if (alert) {
        const kind = alert[1].toLowerCase();
        const rest = `<p>${html.slice(alert[0].length)}`.replace(/^<p><\/p>\s*/, '');
        return `<aside class="md-alert md-${kind}" role="note"><p class="mono">${kind === 'note' ? 'Note' : 'Warning'}</p>${rest}</aside>\n`;
      }
      return `<blockquote>${html}</blockquote>\n`;
    },
    hr() { return '<hr>\n'; },
    // Raw HTML is not part of the format: comments are dropped, anything else is shown as text.
    html({ text }) { return /^\s*<!--[\s\S]*?-->\s*$/.test(text) ? '' : esc(text); }
  };

  const md = new Marked({ gfm: true, breaks: false, renderer });
  const wrapTables = html => html.replaceAll('<table>', '<div class="md-table" role="region" aria-label="Table" tabindex="0"><table>').replaceAll('</table>', '</table></div>');
  return {
    lexer: src => md.lexer(src),
    render: (tokens, links) => wrapTables(md.parser(Object.assign(tokens, { links }))),
    inline: text => md.parseInline(text)
  };
}

/** Group the body into an unnumbered lead, then one section per "##" heading. */
function toSections(file, marked, body) {
  const tokens = marked.lexer(body);
  const links = tokens.links;
  const lead = [], sections = [];
  for (const t of tokens) {
    if (t.type === 'heading' && t.depth === 2) sections.push({ heading: t, tokens: [] });
    else (sections.length ? sections[sections.length - 1].tokens : lead).push(t);
  }
  const used = new Set();
  return {
    lead: lead.some(t => t.type !== 'space') ? marked.render(lead, links) : '',
    sections: sections.map(s => {
      const titleHtml = marked.inline(s.heading.text), title = plain(titleHtml);
      let id = slugify(title), n = 2;
      while (used.has(id)) id = `${slugify(title)}-${n++}`;
      used.add(id);
      return { id, title, titleHtml, html: marked.render(s.tokens, links) };
    })
  };
}

function readMinutes(body) {
  const prose = body.replace(/^```[\s\S]*?^```/gm, ' ').replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/[#>*_`|\-[\]()]/g, ' ');
  const words = prose.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

async function listAssets(dir) {
  const out = new Set();
  async function walk(sub) {
    for (const entry of await readdir(join(dir, sub), { withFileTypes: true })) {
      const rel = sub ? `${sub}/${entry.name}` : entry.name;
      if (entry.isDirectory()) await walk(rel);
      else if (rel !== 'index.md' && !entry.name.startsWith('.')) out.add(rel);
    }
  }
  await walk('');
  return out;
}

/**
 * Load every published post under content/research.
 * Folders starting with "_" or "." are ignored. Posts with "draft: true" are skipped unless includeDrafts is set.
 */
export async function loadPosts(siteRoot, { reservedSlugs = [], includeDrafts = false } = {}) {
  const base = resolve(siteRoot, 'content/research');
  let entries;
  try { entries = await readdir(base, { withFileTypes: true }); } catch { return []; }
  const posts = [];
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('_') || entry.name.startsWith('.')) continue;
    const slug = entry.name, dir = join(base, slug), file = `content/research/${slug}/index.md`;
    if (!SLUG.test(slug)) throw new PostError(file, `folder name "${slug}" must be lowercase words joined by hyphens, e.g. reviewing-upgradeable-contracts.`);
    if (reservedSlugs.includes(slug)) throw new PostError(file, `"${slug}" is already used by an existing guide. Pick another folder name.`);
    let source;
    try { source = await readFile(join(dir, 'index.md'), 'utf8'); } catch { throw new PostError(file, 'missing. Each post folder needs an index.md.'); }
    const { data, body } = splitFrontMatter(file, source);
    checkFrontMatter(file, data);
    if (data.draft && !includeDrafts) continue;

    const assets = await listAssets(dir);
    let cover;
    const coverName = data.cover ?? null;
    if (coverName === null) cover = null;
    else if (ENGRAVINGS.includes(coverName)) cover = { src: `/brand/Imagery/engravings/${coverName}-cobalt.jpg`, gray: `/brand/Imagery/engravings/${coverName}-gray.jpg` };
    else if (IMAGE.test(coverName) && assets.has(coverName.replace(/^\.\//, ''))) cover = { src: `/research/${slug}/${coverName.replace(/^\.\//, '')}`, gray: null };
    else throw new PostError(file, `"cover" must be one of ${ENGRAVINGS.join(', ')}, or an image file in the post folder (got "${coverName}").`);

    const marked = createMarked({ file, slug, dir: `content/research/${slug}/`, assets });
    const { lead, sections } = toSections(file, marked, body);
    if (!lead && !sections.length) throw new PostError(file, 'has no body text below the front matter.');

    posts.push({
      kind: 'post', slug, dir, assets: [...assets],
      title: data.title, summary: data.summary, category: data.category, date: data.date,
      intro: data.intro ?? data.summary, author: data.author ?? null,
      time: `${data.readTime ?? readMinutes(body)} min`,
      takeaway: data.takeaway ?? null, references: (data.references ?? []).map(r => [r.title, r.url]),
      cover, lead, sections
    });
  }
  posts.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
  // Posts without a cover take an engraving in turn, so neighbouring cards differ.
  posts.forEach((p, i) => { if (!p.cover) { const e = ENGRAVINGS[(i + 2) % ENGRAVINGS.length]; p.cover = { src: `/brand/Imagery/engravings/${e}-cobalt.jpg`, gray: `/brand/Imagery/engravings/${e}-gray.jpg` }; } });
  return posts;
}

export const formatDate = iso => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
