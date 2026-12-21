// Responsive <picture> markup for the engravings. Variants come from scripts/optimize-images.py (public/img/eng/).
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../../public/img/eng');
const files = readdirSync(dir);

export const SIZES = {
  card: '(min-width:1100px) 30vw, (min-width:700px) 50vw, 100vw',
  art: '(min-width:900px) 45vw, 100vw'
};

function variants(name, tone, ext) {
  const re = new RegExp(`^${name}-${tone}-(\\d+)\\.${ext}$`);
  const list = files.map(f => f.match(re)).filter(Boolean).map(m => [+m[1], m[0]]).sort((a, b) => a[0] - b[0]);
  if (!list.length) throw new Error(`No ${ext} variants for ${name}-${tone}. Run: python3 scripts/optimize-images.py`);
  return list;
}
const srcset = list => list.map(([w, f]) => `/img/eng/${f} ${w}w`).join(', ');

/** name: 'pantheon' | ...; opts: {par, w, h, lazy, sizes} */
export function picture(name, tone = 'cobalt', { par, w = 1200, h = 860, lazy = true, sizes = SIZES.card } = {}) {
  const webp = variants(name, tone, 'webp'), jpg = variants(name, tone, 'jpg');
  const mid = jpg.find(([x]) => x >= 800) || jpg[jpg.length - 1];
  return `<picture><source type="image/webp" srcset="${srcset(webp)}" sizes="${sizes}"><img${par ? ` data-par="${par}"` : ''} src="/img/eng/${mid[1]}" srcset="${srcset(jpg)}" sizes="${sizes}" alt="" width="${w}" height="${h}"${lazy ? ' loading="lazy"' : ''} decoding="async"></picture>`;
}

/** Greyscale source for the dither canvas (loaded by hash-dither.js via data-src). */
export const grayUrl = name => {
  const f = files.filter(x => x.startsWith(`${name}-gray-`) && x.endsWith('.webp')).sort().pop();
  return `/img/eng/${f}`;
};
