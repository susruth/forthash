// FortHash v3 "Cobalt" landing page. Self-contained document: own header, footer, CSS and JS.
const esc = v => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const arrow = '<span class="arr" aria-hidden="true">→</span>';

const engraving = { 'smart-contract-audits': 'pantheon', 'protocol-security': 'colosseum', 'web3-infrastructure': 'portunus', 'cryptographic-review': 'jove' };
const guideArt = ['colosseum', 'portunus'];

export function renderHome({ origin, services, guides, process, socialProfiles, sampleReport }) {
  const title = 'Protocol Security — FORTHASH';
  const description = 'Independent Web3 security for smart contracts, protocols, and the infrastructure behind them.';

  const btn = (label, href, cls = '') => `<a class="btn ${cls}" href="${href}"><span>${label}</span><i aria-hidden="true">→</i></a>`;
  const link = (label, href) => `<a class="tlink" href="${href}">${label}${arrow}</a>`;

  const nav = [['Services', '/services/'], ['Work', '/work/'], ['Research', '/research/'], ['About', '/about/']]
    .map(([l, h]) => `<a href="${h}">${l}</a>`).join('');

  const header = `<a class="skip" href="#main">Skip to content</a>
<header class="hdr" id="hdr"><div class="hdr-in">
  <a class="brand" href="/" aria-label="FORTHASH home"><img class="b-paper" src="/brand/Logo/Wordmark_Paper.svg" alt="FORTHASH" width="170" height="30"><img class="b-cobalt" src="/brand/Logo/Wordmark_Cobalt.svg" alt="" width="170" height="30" aria-hidden="true"></a>
  <nav class="dnav" aria-label="Main navigation">${nav}</nav>
  <a class="btn btn-sm" href="/contact/"><span>Request an audit</span><i aria-hidden="true">→</i></a>
  <button class="menu" id="menu" aria-controls="mnav" aria-expanded="false" aria-label="Open menu"><span></span><span></span></button>
</div>
<nav class="mnav" id="mnav" aria-label="Mobile navigation">${nav}<a class="btn" href="/contact/"><span>Request an audit</span><i aria-hidden="true">→</i></a></nav></header>`;

  const hero = `<section class="hero" id="top">
  <canvas class="hero-sky" data-fh-sky data-descend data-live data-pointer data-scroll data-rest=".52" data-par="hero-bg" aria-hidden="true"></canvas>
  <div class="hero-copy wrap">
    <h1 class="rv" data-par="-.14" data-hero>Built to <em>hold.</em></h1>
    <div class="hero-row rv">
      <p class="hero-lede" data-par="-.08" data-hero>We review smart contracts, protocols and the infrastructure behind them, and prove every finding with evidence your engineers can reproduce.</p>
      <div class="hero-cta" data-par="-.04" data-hero>${btn('Request an audit', '/contact/')}${link('See an example assessment', '/work/assessment-example/')}</div>
    </div>
  </div>
</section>`;

  const methods = services[0].methods;
  const facts = `<section class="facts" aria-label="How we work"><div class="wrap facts-in">${[...methods, 'Reproducible findings'].slice(0, 4).map((m, i) => `<div class="fact rv"><span class="mono">0${i + 1}</span><b>${esc(m)}</b></div>`).join('')}</div></section>`;

  const review = `<section class="sec" id="review"><div class="wrap">
  <div class="sec-head rv"><h2 data-par="-.05">Four ways we test <em>what you build.</em></h2></div>
  <div class="cards4">${services.map(s => `<a class="post rv" href="/services/${s.slug}/">
    <div class="thumb"><img data-par=".07" src="/brand/Imagery/engravings/${engraving[s.slug]}-cobalt.jpg" alt="" width="1200" height="860"></div>
    <div class="body"><div class="meta mono"><span>${s.number}</span><span>${esc(s.short)}</span></div><h3>${esc(s.name)}</h3><div class="rev"><div><p>${esc(s.summary)}</p><div class="tagrow">${s.tags.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div></div></div></div>
  </a>`).join('')}</div>
  <p class="more rv">${link('Help me define my scope', '/contact/?service=Help%20defining%20the%20scope')}</p>
</div></section>`;

  const principles = [['Think like an adversary.', 'Follow the unexpected paths and question the assumptions.'], ['Prove every finding.', 'Connect the vulnerability, evidence, and practical impact.'], ['Stay close to the code.', 'Work with your engineers through review and remediation.']];
  const creed = `<section class="creed" id="creed"><div class="wrap creed-in">
  <div class="creed-art rv" aria-hidden="true"><canvas data-fh-dither data-src="scene:colonnade" data-glyph="hash" data-cell="7" data-ink="#C9D2FA" data-animate></canvas></div>
  <div class="creed-copy">
    
    <h2 class="rv" data-par="-.07">Break.<br>Verify.<br><em>Harden.</em></h2>
    <div class="princ">${principles.map(([h, p]) => `<div class="rv"><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
  </div>
</div></section>`;

  const proc = `<section class="sec" id="process"><div class="wrap proc-in">
  <div class="proc-head rv"><h2 data-par="-.05">Four steps, <em>no surprises.</em></h2><p class="lede">You always know what is in scope, what we found, and whether the fix worked.</p></div>
  <ol class="steps">${process.map(([n, c], i) => `<li class="rv"><span class="mono">Step 0${i + 1}</span><h3>${esc(n)}</h3><p>${esc(c)}</p></li>`).join('')}</ol>
</div></section>`;

  const sample = `<section class="sec sample"><div class="wrap">
  <div class="feature rv">
    <div class="f-art"><img data-par=".08" src="/brand/Imagery/engravings/jove-cobalt.jpg" alt="" width="1200" height="940"></div>
    <div class="f-copy">
      
      <h2 data-par="-.05">Evidence, impact, <em>remediation.</em></h2>
      <p>Every finding connects the code, the proof and the fix. Read an illustrative assessment of a fictional vault, then open the full sample report.</p>
      <div class="f-cta">${btn('Explore the assessment', '/work/assessment-example/', 'btn-paper')}<a class="tlink light" href="${esc(sampleReport.pdf)}" target="_blank" rel="noopener">Open the PDF report ${arrow}</a></div>
    </div>
  </div>
</div></section>`;

  const research = `<section class="sec" id="research"><div class="wrap">
  <div class="sec-head row rv"><div><h2 data-par="-.05">Field notes, <em>in plain language.</em></h2></div>${link('All research', '/research/')}</div>
  <div class="cards2">${guides.map((g, i) => `<a class="post wide rv" href="/research/${g.slug}/">
    <div class="thumb">${i === 0
      ? `<img src="/brand/Imagery/engravings/${guideArt[i]}-cobalt.jpg" alt="" width="1200" height="860">`
      : `<img src="/brand/Imagery/engravings/${guideArt[i]}-cobalt.jpg" alt="" width="1200" height="860"><canvas class="mix" data-fh-dither data-src="/brand/Imagery/engravings/${guideArt[i]}-gray.jpg" data-glyph="hash" data-cell="8" data-bg="#F6F4EE" aria-hidden="true"></canvas>`}</div>
    <div class="body"><div class="meta mono"><span>${esc(g.category)}</span><span>${esc(g.time)} read</span></div><h3>${esc(g.title)}</h3><p>${esc(g.summary)}</p></div>
  </a>`).join('')}</div>
</div></section>`;

  const cta = `<section class="close" id="contact-cta">
  <div class="close-band"><canvas data-fh-sky data-live data-flip data-fit data-pointer data-scroll data-amp=".8" aria-hidden="true"></canvas></div>
  <div class="close-body"><div class="wrap">
    <h2 class="rv" data-par="-.06">Tell us what <em>needs reviewing.</em></h2>
    <p class="rv">Share the code or system in scope. We’ll start with the right questions.</p>
    <div class="rv close-cta">${btn('Request an audit', '/contact/', 'btn-paper')}<a class="mail" href="mailto:inquire@forthash.com">inquire@forthash.com</a></div>
  </div></div>
</section>`;

  const social = socialProfiles.map(({ label, href, svg }) => `<a href="${href}" target="_blank" rel="noopener noreferrer" aria-label="FortHash on ${label} (opens in a new tab)" title="${label}">${svg}</a>`).join('');
  const footer = `<footer class="foot"><div class="wrap">
  <div class="foot-top">
    <img src="/brand/Logo/Stacked_Paper.svg" alt="FORTHASH" width="150" height="132">
    <nav class="foot-nav" aria-label="Footer navigation"><a href="/services/">Services</a><a href="/work/">Work</a><a href="/research/">Research</a><a href="/about/">About</a><a href="/contact/">Request an audit</a><a href="/privacy/">Privacy policy</a></nav>
    <p class="foot-about">Independent security research for Web3 teams. We review smart contracts, protocols, and cryptographic infrastructure, with documented findings and practical recommendations for your engineers.</p>
  </div>
  <div class="foot-bot"><span class="mono">© 2026 FORTHASH</span><span class="social">${social}</span><span class="mono">Proven by hash.</span></div>
</div></footer>`;

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#02030F">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${origin}/">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website"><meta property="og:url" content="${origin}/">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="any">
<link rel="preload" href="/brand/Fonts/InstrumentSerif-Regular.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="/brand/Tokens/forthash.css"><link rel="stylesheet" href="/v3.css?v=41">
<script>document.documentElement.classList.add('js');try{if(sessionStorage.getItem('fh-pt')){document.documentElement.classList.add('pt-in');sessionStorage.removeItem('fh-pt')}}catch(e){}if(!document.documentElement.classList.contains('pt-in'))document.documentElement.classList.add('intro')</script></head>
<body class="v3"><div id="pt" aria-hidden="true"><canvas></canvas></div>${header}<main id="main">${hero}${review}${creed}${proc}${sample}${research}${cta}</main>${footer}
<script src="/vendor/lenis/lenis.min.js"></script><script src="/brand/Imagery/hash-sky.js?v=15"></script><script src="/brand/Imagery/hash-dither.js?v=8"></script><script src="/transition.js?v=41"></script><script src="/v3.js?v=41"></script></body></html>`;
}
