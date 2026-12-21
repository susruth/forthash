import { seoHead } from './seo.mjs';
// FortHash v3 "Cobalt" shared shell: header, footer, closing CTA, document wrapper. Used by every inner page.
export const esc = v => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const arrow = '<span class="arr" aria-hidden="true">→</span>';
export const btn = (label, href, cls = '') => `<a class="btn ${cls}" href="${href}"><span>${label}</span><i aria-hidden="true">→</i></a>`;
export const link = (label, href, cls = '') => `<a class="tlink ${cls}" href="${href}">${label}${arrow}</a>`;

export function header(path) {
  const nav = [['Services', '/services/'], ['Work', '/work/'], ['Research', '/research/'], ['About', '/about/']]
    .map(([l, h]) => `<a href="${h}"${path.startsWith(h) ? ' class="cur" aria-current="page"' : ''}>${l}</a>`).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="hdr" id="hdr"><div class="hdr-in">
  <a class="brand" href="/" aria-label="FORTHASH home"><img class="b-paper" src="/brand/Logo/Horizontal_Paper.svg" alt="FORTHASH" width="163" height="30"><img class="b-cobalt" src="/brand/Logo/Horizontal_Cobalt.svg" alt="" width="163" height="30" aria-hidden="true"></a>
  <nav class="dnav" aria-label="Main navigation">${nav}</nav>
  <a class="btn btn-sm" href="/contact/"><span>Request an audit</span><i aria-hidden="true">→</i></a>
  <button class="menu" id="menu" aria-controls="mnav" aria-expanded="false" aria-label="Open menu"><span></span><span></span></button>
</div>
<nav class="mnav" id="mnav" aria-label="Mobile navigation">${nav}<a class="btn" href="/contact/"><span>Request an audit</span><i aria-hidden="true">→</i></a></nav></header>`;
}

export function closing() {
  return `<section class="close" id="contact-cta">
  <div class="close-band"><canvas data-fh-sky data-live data-flip data-fit data-pointer data-scroll data-amp=".8" aria-hidden="true"></canvas></div>
  <div class="close-body"><div class="wrap">
    <h2 class="rv" data-par="-.06">Tell us what <em>needs reviewing.</em></h2>
    <p class="rv">Share the code or system in scope. We’ll start with the right questions.</p>
    <div class="rv close-cta">${btn('Request an audit', '/contact/', 'btn-paper')}<a class="mail" href="mailto:inquire@forthash.com">inquire@forthash.com</a></div>
  </div></div>
</section>`;
}

export function footer(socialProfiles) {
  const social = socialProfiles.map(({ label, href, svg }) => `<a href="${href}" target="_blank" rel="noopener noreferrer" aria-label="FortHash on ${label} (opens in a new tab)" title="${label}">${svg}</a>`).join('');
  return `<footer class="foot"><div class="wrap">
  <div class="foot-top">
    <img src="/brand/Logo/Stacked_Paper.svg" alt="FORTHASH" width="214" height="112">
    <nav class="foot-nav" aria-label="Footer navigation"><a href="/services/">Services</a><a href="/work/">Work</a><a href="/research/">Research</a><a href="/about/">About</a><a href="/contact/">Request an audit</a><a href="/privacy/">Privacy policy</a></nav>
    <p class="foot-about">Independent security research for Web3 teams. We review smart contracts, protocols, and cryptographic infrastructure, with documented findings and practical recommendations for your engineers.</p>
  </div>
  <div class="foot-bot"><span class="mono">© 2026 FORTHASH</span><span class="social">${social}</span><span class="mono">Proven by hash.</span></div>
</div></footer>`;
}

/** Hero used on every inner page: the same gradient descent as the landing page, shorter. */
export function hero({ size = 'sm', crumb = '', h1, lede = '', actions = '', extra = '' }) {
  return `<section class="hero hero-${size}" id="top">
  <canvas class="hero-sky" data-fh-sky data-live data-pointer data-scroll data-rest=".68" data-tight="2" data-y0="64" data-ext=".32" data-par="hero-bg" aria-hidden="true"></canvas>
  <div class="hero-copy wrap">
    ${crumb ? `<nav class="crumb mono rv" aria-label="Breadcrumb">${crumb}</nav>` : ''}
    <h1 class="rv" data-par="-.14" data-hero>${h1}</h1>
    ${lede || actions ? `<div class="hero-row rv"><div>${lede ? `<p class="hero-lede" data-par="-.08" data-hero>${esc(lede)}</p>` : ''}${extra}</div>${actions ? `<div class="hero-cta" data-par="-.04" data-hero>${actions}</div>` : ''}</div>` : ''}
  </div>
</section>`;
}

export function doc({ path, title, description, origin, body, socialProfiles, jsonld = [], type = 'website', published, modified }) {
  const full = `${title} — FORTHASH`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#02030F">
${seoHead({ origin, path, fullTitle: full, description, type, jsonld, published, modified })}
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="any">
<link rel="preload" href="/fonts/InstrumentSans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/brand/Tokens/forthash.css"><link rel="stylesheet" href="/v3.css?v=47">
<script>document.documentElement.classList.add('js');try{if(sessionStorage.getItem('fh-pt')){document.documentElement.classList.add('pt-in');sessionStorage.removeItem('fh-pt')}}catch(e){}if(!document.documentElement.classList.contains('pt-in'))document.documentElement.classList.add('intro')</script></head>
<body class="v3"><div id="pt" aria-hidden="true"><canvas></canvas></div>${header(path)}<main id="main">${body}</main>${footer(socialProfiles)}
<script src="/vendor/lenis/lenis.min.js"></script><script src="/brand/Imagery/hash-sky.js?v=16"></script><script src="/brand/Imagery/hash-dither.js?v=8"></script><script src="/transition.js?v=43"></script><script src="/v3.js?v=43"></script></body></html>`;
}
