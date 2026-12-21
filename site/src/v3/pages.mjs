import { picture, SIZES } from './img.mjs';
// FortHash v3 pages. Content positioning: security for systems that move money (banks, fintech, Web3), post-quantum first.
import { esc, arrow, btn, link, hero, closing, doc, CTA } from './shell.mjs';
import { orgLd, websiteLd, breadcrumbLd, faqLd, serviceLd, articleLd } from './seo.mjs';
import { numbers, industries, cryptoFindings, planningFaqs, principles } from '../content.mjs';

const guideArt = ['colosseum', 'portunus'];
const chips = a => a.map(t => `<span class="chip">${esc(t)}</span>`).join('');
const n2 = i => String(i + 1).padStart(2, '0');

/* ---------------- shared blocks ---------------- */
export const faq = (title, entries) => `<section class="sec"><div class="wrap faq-in">
  <div class="rv"><h2 data-par="-.05">${title}</h2></div>
  <div class="faq">${entries.map(([q, a]) => `<details class="rv"><summary>${esc(q)}<i aria-hidden="true"></i></summary><p>${esc(a)}</p></details>`).join('')}</div>
</div></section>`;

const head = (h2, more = '') => `<div class="sec-head${more ? ' row' : ''} rv"><div><h2 data-par="-.05">${h2}</h2></div>${more}</div>`;

export const numStrip = (items, more = '') => `<section class="nums" aria-label="In numbers"><div class="wrap">
  <div class="nums-in">${items.map(([v, l]) => `<div class="num rv"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div>
  ${more ? `<p class="nums-more rv">${more}</p>` : ''}
</div></section>`;

// Numbered tiles. items: [title, text, href?, meta?]
const tiles = (items, cls = '') => `<div class="tiles ${cls}">${items.map(([t, p, href, meta], i) => {
  const inner = `<span class="mono">${n2(i)}</span><h3>${esc(t)}</h3><p>${esc(p)}</p>${meta ? `<p class="mono tile-meta">${esc(meta)}</p>` : ''}${href ? `<span class="tile-go" aria-hidden="true">→</span>` : ''}`;
  return href ? `<a class="tile rv" href="${href}">${inner}</a>` : `<div class="tile rv">${inner}</div>`;
}).join('')}</div>`;

// Cobalt band with rows. rows: [key, title, text?]
const band = ({ eyebrow = '', h2, body = [], after = '', rows }) => `<section class="creed meth band"><div class="wrap meth-in">
  <div class="meth-head">${eyebrow ? `<p class="mono rv">${esc(eyebrow)}</p>` : ''}<h2 class="rv" data-par="-.06">${h2}</h2>${body.map(p => `<p class="band-p rv">${esc(p)}</p>`).join('')}${after ? `<div class="rv band-cta">${after}</div>` : ''}</div>
  <div class="mlist">${rows.map(([k, t, d]) => `<div class="mrow rv"><span class="mono">${esc(k)}</span><div><b>${esc(t)}</b>${d ? `<p>${esc(d)}</p>` : ''}</div></div>`).join('')}</div>
</div></section>`;

// Light list rows. rows: [title, text]
const lrows = rows => `<div class="lrows">${rows.map(([t, d], i) => `<div class="lrow rv"><span class="mono">${n2(i)}</span><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div>`;

const table = (headRow, rows, caption = '') => `<div class="tbl-wrap rv"><table class="tbl">${caption ? `<caption class="mono">${esc(caption)}</caption>` : ''}<thead><tr>${headRow.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const steps = (stages, h2 = 'Four steps, <em>no surprises.</em>', lede = 'You always know what is in scope, what we found and whether the fix worked.') => `<section class="sec" id="process"><div class="wrap proc-in">
  <div class="proc-head rv"><h2 data-par="-.05">${h2}</h2>${lede ? `<p class="lede">${esc(lede)}</p>` : ''}</div>
  <ol class="steps">${stages.map(([n, c], i) => `<li class="rv"><span class="mono">Step ${n2(i)}</span><h3>${esc(n)}</h3><p>${esc(c)}</p></li>`).join('')}</ol>
</div></section>`;

const creed = (items, h2 = 'Break.<br>Verify.<br><em>Harden.</em>') => `<section class="creed" id="creed"><div class="wrap creed-in">
  <div class="creed-art rv" aria-hidden="true"><canvas data-fh-dither data-src="scene:colonnade" data-glyph="hash" data-cell="7" data-ink="#C9D2FA" data-animate></canvas></div>
  <div class="creed-copy"><h2 class="rv" data-par="-.07">${h2}</h2>
  <div class="princ">${items.map(([h, p]) => `<div class="rv"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div></div>
</div></section>`;

const nodes = labels => `<div class="nodes" role="list">${labels.map(l => `<div class="node" role="listitem">${esc(l)}</div>`).join('')}</div>`;

export const serviceCards = (services, cls = '') => `<div class="cards4 ${cls}">${services.map(s => `<a class="post rv" href="/services/${s.slug}/">
    <div class="thumb">${picture(s.art, 'cobalt', { par: '.07', w: 1200, h: 860 })}</div>
    <div class="body"><div class="meta mono"><span>${s.number}</span><span>${esc(s.short)}</span></div><h3>${esc(s.name)}</h3><div class="rev"><div><p>${esc(s.summary)}</p><div class="tagrow">${chips(s.tags)}</div></div></div></div>
  </a>`).join('')}</div>`;

function exampleDetail(ex) {
  if (ex.kind === 'trace') return `<ol class="trace">${ex.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>`;
  if (ex.kind === 'table') return `<div class="fx"><div class="fx-head mono"><span>${esc(ex.caption)}</span><span>${ex.head.map(esc).join(' / ')}</span></div><ol class="fx-list">${ex.rows.map(([a, o], i) => `<li><span class="mono fx-n">${n2(i)}</span><div><span class="mono fx-where">${esc(a)}</span><p class="fx-what">${esc(o)}</p></div></li>`).join('')}</ol></div>`;
  return `<dl class="facts-dl">${ex.facts.map(([l, v, code]) => `<div><dt class="mono">${esc(l)}</dt><dd>${code ? `<code>${esc(v)}</code>` : esc(v)}</dd></div>`).join('')}</dl>`;
}
export const exampleSection = (ex, { titleHtml, caption = 'Illustrative' } = {}) => `<section class="sec ex"><div class="wrap ex-in">
  <div class="rv"><h2 data-par="-.05">${titleHtml || esc(ex.title)}</h2><p class="lede">${esc(ex.intro)}</p><div class="check"><b class="mono">Review check</b><p>${esc(ex.check)}</p></div></div>
  <div class="ex-card rv${ex.kind === 'table' ? ' ex-card-fx' : ''}">${exampleDetail(ex)}<div class="ex-ref"><span class="mono">${esc(caption)}</span><a href="${esc(ex.reference[1])}" target="_blank" rel="noopener noreferrer">${esc(ex.reference[0])} ↗</a></div></div>
</div></section>`;

const researchCards = guides => `<div class="cards2">${guides.map((g, i) => `<a class="post wide rv" href="/research/${g.slug}/">
    <div class="thumb">${picture(guideArt[i % 2], 'cobalt', { par: '.06', w: 1200, h: 860 })}</div>
    <div class="body"><div class="meta mono"><span>${esc(g.category)}</span><span>${esc(g.time)} read</span></div><h3>${esc(g.title)}</h3><p>${esc(g.summary)}</p></div></a>`).join('')}</div>`;

const sampleFeature = (sr, h2 = 'Evidence, impact, <em>remediation.</em>', p = 'Every finding connects the system, the proof and the fix. Read an illustrative assessment, then open the full sample report.') => `<section class="sec sample"><div class="wrap">
  <div class="feature rv">
    <div class="f-art">${picture('jove', 'cobalt', { par: '.08', w: 1200, h: 940, sizes: SIZES.art })}</div>
    <div class="f-copy"><h2 data-par="-.05">${h2}</h2><p>${esc(p)}</p>
      <div class="f-cta">${btn('Explore the assessment', '/work/assessment-example/', 'btn-paper')}<a class="tlink light" href="${esc(sr.pdf)}" target="_blank" rel="noopener">Open the PDF report ${arrow}</a></div>
    </div>
  </div>
</div></section>`;

/* ---------------- / ---------------- */
export const homeFaqs = [
  ['What does FortHash do?', 'We secure the systems that move money. Banks, fintech and Web3, with a focus on post-quantum cryptography. We find what’s broken, and if you want, we stay and help your engineers fix it.'],
  ...planningFaqs
];

function home_(c) {
  const heroHtml = `<section class="hero" id="top">
  <canvas class="hero-sky" data-fh-sky data-live data-pointer data-scroll data-rest=".52" data-par="hero-bg" aria-hidden="true"></canvas>
  <div class="hero-copy wrap">
    <p class="kicker mono rv" data-hero>Cybersecurity for financial institutions</p>
    <h1 class="rv" data-par="-.14" data-hero>Built to <em>hold.</em><span class="sr"> Cybersecurity for banks, fintech and Web3.</span></h1>
    <div class="hero-row rv">
      <p class="hero-lede" data-par="-.08" data-hero>We secure the systems that move money. Banks, fintech and Web3, with a focus on post-quantum cryptography. We find what’s broken, and if you want, we stay and help your engineers fix it.</p>
      <div class="hero-cta" data-par="-.04" data-hero>${btn(CTA, '/contact/')}${link('Check your post-quantum exposure', '/services/post-quantum-readiness/')}</div>
    </div>
  </div>
</section>`;

  const who = `<section class="sec" id="industries"><div class="wrap">
  ${head('Three kinds of institutions. <em>One standard of proof.</em>', link('Explore industries', '/industries/'))}
  ${tiles(industries.map(x => [x.name, x.card, `/industries/#${x.slug}`]), 'tiles-3')}
</div></section>`;

  const pq = band({
    eyebrow: 'Post-quantum readiness', h2: 'The deadline for RSA and ECC <em>is set.</em>',
    body: ['NIST published its first post-quantum standards in August 2024. Its final transition plan deprecates RSA and elliptic-curve cryptography after 2030 and disallows them after 2035. Almost every bank runs on both.',
      'Encrypted traffic recorded today can be decrypted later. If your data has to stay private past 2035, the exposure has already started.'],
    after: link('How a readiness assessment works', '/services/post-quantum-readiness/', 'light'),
    rows: [['2024', 'Post-quantum standards published'], ['2030', 'RSA and ECC deprecated'], ['2035', 'Disallowed under NIST standards']]
  });

  const check = exampleSection(cryptoFindings, { titleHtml: 'Where a bank’s cryptography <em>actually lives.</em>' });

  const review = `<section class="sec" id="review"><div class="wrap">
  ${head('Five ways we test <em>what you run.</em>')}
  ${serviceCards(c.services, 'cards5')}
  <p class="more rv">${link('Not sure which fits? Help me define my scope', '/contact/?service=Help%20defining%20the%20scope')}</p>
</div></section>`;

  const fix = `<section class="sec fix"><div class="wrap ex-in">
  <div class="rv"><h2 data-par="-.05">We don’t stop <em>at the report.</em></h2><p class="lede">A list of vulnerabilities doesn’t make a system safer. Fixes do. Every review can include remediation support, with our engineers working next to yours until each issue is closed.</p><p class="fix-cta">${link('See ways to engage', '/approach/#engage')}</p></div>
  ${lrows([['Fix design', 'We agree the right fix with your team, not just the quickest patch.'], ['Build alongside', 'Our engineers pair with yours on the changes, or write them where you want us to.'], ['Verify', 'We retest each fix and record it closed.']])}
</div></section>`;

  const research = `<section class="sec" id="research"><div class="wrap">
  ${head('Field notes, <em>in plain language.</em>', link('All research', '/research/'))}
  ${researchCards(c.guides)}
</div></section>`;

  return heroHtml + numStrip(numbers, link('See our work', '/work/')) + who + pq + check + review + fix
    + creed(principles) + steps(c.stages) + sampleFeature(c.sampleReport) + research
    + faq('Common <em>questions.</em>', homeFaqs) + closing();
}

/* ---------------- /industries/ ---------------- */
const ul = items => `<ul class="svc-list">${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
function industries_() {
  return hero({ h1: 'Security for institutions <em>that move money.</em>', lede: 'The threats differ by industry. The standard of proof doesn’t.', actions: btn(CTA, '/contact/') })
    + `<section class="sec"><div class="wrap">${industries.map(x => `<article class="svc rv" id="${x.slug}">
  <div class="svc-art" aria-hidden="true">${picture(x.art, 'cobalt', { par: '.05', w: 1200, h: 860, sizes: SIZES.art })}</div>
  <div class="svc-copy">
    <span class="svc-n">${x.number}</span>
    <h3>${esc(x.name)}</h3>
    <p class="lede">${esc(x.line)}</p>
    <div class="svc-cols c3">
      <div><h4>What’s at stake</h4>${ul(x.stakes)}</div>
      <div><h4>What we test</h4>${ul(x.tests)}</div>
      <div><h4>How we help fix it</h4>${ul(x.fixes)}</div>
    </div>
  </div>
</article>`).join('')}</div></section>`
    + band({ h2: 'What every engagement <em>has in common.</em>', rows: [['01', 'Fixed scope', 'Systems, access and timeline agreed before work starts.'], ['02', 'Reproducible findings', 'Every issue ships with steps, evidence and impact.'], ['03', 'Help with fixes', 'If you need it, our engineers work with yours to fix what we found. Then we retest each fix and record the result.']] })
    + closing();
}

/* ---------------- /services/ ---------------- */
const serviceDetail = services => services.map(s => `<article class="svc rv" id="${s.slug}">
  <a class="svc-art" href="/services/${s.slug}/" tabindex="-1" aria-hidden="true">${picture(s.art, 'cobalt', { par: '.05', w: 1200, h: 860, sizes: SIZES.art })}</a>
  <div class="svc-copy">
    <span class="svc-n">${s.number}</span>
    <h3>${esc(s.name)}</h3>
    <p class="lede">${esc(s.description)}</p>
    <div class="svc-cols">
      <div><h4>What we look at</h4><ul class="svc-scope">${s.scope.map(([n, d]) => `<li><b>${esc(n)}</b><span>${esc(d)}</span></li>`).join('')}</ul></div>
      <div><h4>How we test</h4><ul class="svc-meth">${s.methods.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>
    </div>
    <div class="svc-cta">${btn('Explore this review', `/services/${s.slug}/`)}</div>
  </div>
</article>`).join('');

const remediation = band({
  h2: 'Finding it is <em>half the job.</em>',
  body: ['Any review can include remediation support. Our engineers work with yours to design, build and verify the fixes, so issues get closed and not just reported.'],
  after: link('See ways to engage', '/approach/#engage', 'light'),
  rows: [['01', 'Fix planning', 'Agree the right fix for each finding, in order of risk, with the people who own the code.'], ['02', 'Paired engineering', 'Our engineers pair with your team on the changes, or write them where you want us to.'], ['03', 'Migration support', 'For post-quantum work, help through each step of the migration, including vendor and HSM changes.'], ['04', 'Retest and close', 'Every fix retested against the original finding and marked closed in the final report.']]
});

function services_(c) {
  return hero({ h1: 'Security reviews <em>for financial systems.</em>', lede: 'Choose the review that fits your systems, your risk and your release.', actions: btn(CTA, '/contact/') + link('Help me define my scope', '/contact/?service=Help%20defining%20the%20scope') })
    + `<section class="sec" id="review"><div class="wrap">${head('Five ways we test <em>what you run.</em>')}${serviceDetail(c.services)}</div></section>`
    + remediation + steps(c.stages)
    + faq('Planning <em>your review.</em>', planningFaqs)
    + closing({ body: '' });
}

/* ---------------- /services/:slug/ ---------------- */
function service_(c, s) {
  return hero({
    size: 'sm', crumb: `<a href="/services/">Services</a><span aria-hidden="true">/</span><span>${esc(s.name)}</span>`,
    h1: esc(s.headline), lede: s.description,
    actions: btn('Scope this review', `/contact/?service=${encodeURIComponent(s.name)}`) + link('See an example assessment', '/work/assessment-example/'),
    extra: `<div class="hero-tags">${chips(s.tags)}</div>`
  })
    + (s.example ? exampleSection(s.example) : '')
    + `<section class="sec scope"><div class="wrap">${head('What we <em>look at.</em>')}
  <div class="scopes">${s.scope.map(([n, d], i) => `<div class="rv"><span class="mono">${n2(i)}</span><h3>${esc(n)}</h3><p>${esc(d)}</p></div>`).join('')}</div></div></section>`
    + `<section class="creed meth"><div class="wrap meth-in">
  <div class="meth-head"><h2 class="rv" data-par="-.06">How we <em>test.</em></h2>${s.suitable ? `<div class="tags-l rv">${chips(s.suitable)}</div>` : ''}</div>
  <div class="mlist">${s.methods.map((m, i) => `<div class="mrow rv"><span class="mono">${n2(i)}</span><b>${esc(m)}</b></div>`).join('')}</div>
</div></section>`
    + `<section class="sec"><div class="wrap">${head('What your report <em>includes.</em>', link('See an example assessment', '/work/assessment-example/'))}
  <div class="incl">${['Scope & assumptions', 'Evidence & impact', 'Remediation guidance', 'Verification notes'].map((x, i) => `<div class="rv"><span class="mono">${n2(i)}</span><b>${esc(x)}</b></div>`).join('')}</div></div></section>`
    + faq('Questions about <em>the review.</em>', s.faqs || planningFaqs)
    + `<section class="sec next"><div class="wrap">${head('Also <em>available.</em>', link('All services', '/services/'))}${serviceCards(c.services.filter(x => x !== s))}</div></section>`
    + closing();
}

/* ---------------- /approach/ ---------------- */
const approachSteps = [
  ['Scope', 'What has to hold, and what would it cost if it didn’t?', 'A written scope, a threat model and a fixed quote.'],
  ['Examine', 'How would someone actually break this?', 'Updates as we go. Critical issues flagged the same day.'],
  ['Report', 'What does each finding mean for the business?', 'A draft report and a walkthrough with your engineers.'],
  ['Fix', 'What’s the right fix, and who builds it?', 'A fix plan in order of risk. If you want it, our engineers work with yours on the changes.'],
  ['Verify', 'Did the fix close the issue, or move it?', 'A final report with the verified status of every finding.']
];
function approach_() {
  return hero({ h1: 'A review is only useful <em>if things get fixed.</em>', lede: 'We plan every engagement around what you’ll be able to do at the end of it.', actions: btn(CTA, '/contact/') })
    + `<section class="sec"><div class="wrap">${head('What you <em>walk away with.</em>')}${tiles([
      ['A clear picture of your risk', 'Every system in scope, what could go wrong and how much it would cost you. Ranked, not just listed.'],
      ['Findings your engineers can act on', 'Each issue comes with steps to reproduce it, the impact and a fix at code or config level. No follow-up call needed.'],
      ['Fixes, not just findings', 'If you need it, our engineers work with yours to design and build the fixes. Issues get closed, not passed around.'],
      ['Proof the fixes worked', 'We retest every fix against the original finding. The final report shows the status of each one.'],
      ['A report you can share', 'An executive summary for leadership, full detail for engineers, and a scope and method section for partners and auditors.']
    ], 'tiles-5')}</div></section>`
    + `<section class="sec" id="process"><div class="wrap proc-in">
  <div class="proc-head rv"><h2 data-par="-.05">How we <em>get there.</em></h2></div>
  <ol class="steps asks">${approachSteps.map(([n, ask, get], i) => `<li class="rv"><span class="mono">Step ${n2(i)}</span><h3>${esc(n)}</h3><dl class="ask"><div><dt class="mono">We ask</dt><dd>${esc(ask)}</dd></div><div><dt class="mono">You get</dt><dd>${esc(get)}</dd></div></dl></li>`).join('')}</ol>
</div></section>`
    + creed(principles)
    + `<section class="sec" id="engage"><div class="wrap">${head('Ways to <em>engage.</em>')}${table(['Engagement', 'Best for', 'You get'], [
      ['Single review', 'One system before a launch or a release', 'A verified report on that system'],
      ['Review and fix', 'Teams that want issues closed, not just listed', 'A review, then our engineers working with yours until each finding is fixed and retested'],
      ['Post-quantum readiness', 'Institutions planning their migration', 'An inventory, an exposure ranking and a roadmap'],
      ['Post-quantum migration support', 'Institutions moving to the new standards', 'Engineers working with your teams and vendors through each step, with retests along the way'],
      ['Release reviews', 'Teams shipping often', 'A review before each major release, scoped as the system changes'],
      ['Ongoing programme', 'Institutions with many systems', 'A rolling plan of reviews and retests across the year']
    ])}</div></section>`
    + `<section class="sec sev" id="severity"><div class="wrap">${head('How we rate <em>what we find.</em>')}${table(['Severity', 'Meaning'], [
      ['Critical', 'Direct loss of funds, keys or data with no special access'],
      ['High', 'Loss is possible under realistic conditions'],
      ['Medium', 'Weakens a control or needs an unlikely precondition'],
      ['Low', 'Hardening and defence in depth']
    ], '')}</div></section>`
    + closing({ body: '' });
}

/* ---------------- /work/ ---------------- */
function work_(c) {
  return hero({ h1: 'Systems <em>that held.</em>', lede: 'Before we reviewed anyone else’s systems, we built and secured our own. Real money, real data, real attackers.', actions: btn(CTA, '/contact/') })
    + numStrip([['$13B+', 'Transacted on products we’ve built and secured'], ['13+', 'Chains our systems have run on'], ['100,000+', 'Transactions settled through one product alone']])
    + `<section class="sec"><div class="wrap">${head('What we’ve had <em>to protect.</em>')}${tiles([
      ['Keys no single party could hold', 'A network that held assets across 10+ chains with no single node ever holding the full key. $13B+ in cumulative volume.', '', 'Ren · Threshold key management · Cross-chain settlement'],
      ['Settlement with no middleman', 'Swaps where neither side can keep both legs. $1B in the first year, across 13+ chains.', '', 'Garden · Atomic swaps · Timelock design · Monitoring'],
      ['Sensitive data from broad integrations', 'An enterprise platform reading calendars and chat for performance data. Tenant isolation, least-privilege access and AI data handling.', '', 'PossibleWorks · Multi-tenant SaaS · OAuth · Data protection']
    ], 'tiles-3 tiles-lg')}<p class="caption rv">These are products our own team built and ran. They are not client engagements.</p></div></section>`
    + band({ h2: 'What building these <em>taught us.</em>', rows: [
      ['01', 'Key management under pressure', 'How threshold and HSM-backed keys fail in practice, and what it takes to rotate them without downtime.'],
      ['02', 'Settlement logic', 'How payments get replayed, raced or reversed when systems disagree about state.'],
      ['03', 'Data at the edges', 'How integrations and third parties widen what an attacker can reach.']] })
    + sampleFeature(c.sampleReport, 'Example security <em>assessment.</em>', 'A fictional example showing how scope, evidence and remediation connect. Read the illustrative assessment, then open the full sample report.')
    + closing();
}

/* ---------------- /work/assessment-example/ (kept) ---------------- */
function report_(c) {
  const sr = c.sampleReport;
  const tab = (id, label, sel) => `<button id="${id}-tab" role="tab" aria-selected="${sel}" aria-controls="${id}-panel" tabindex="${sel ? 0 : -1}">${label}</button>`;
  return hero({ size: 'xs', crumb: `<a href="/work/">Work</a><span aria-hidden="true">/</span><span>Example assessment</span>`, h1: 'Vault authorization <em>review.</em>', lede: 'Fictional code and findings. A walkthrough of an assessment’s structure.' })
    + `<section class="sec"><div class="wrap rep">
  <div class="rep-main" data-tabs>
    <div class="rep-top mono"><span>FH / SAMPLE / 001</span><a href="${esc(sr.pdf)}" target="_blank" rel="noopener">Open sample PDF ↗</a></div>
    <div class="tabs-bar" role="tablist" aria-label="Assessment sections">${tab('scope', 'Scope', true)}${tab('finding', 'Finding', false)}${tab('fix', 'Remediation', false)}</div>
    <div id="scope-panel" class="tpanel" role="tabpanel" aria-labelledby="scope-tab" tabindex="0">
      <h2>Who can change <em>the guardian?</em></h2>
      <p class="lede">An example vault uses a guardian role to pause operations. The review asks who can change that role.</p>
      <dl class="facts-dl">${[['System', 'Fictional vault'], ['Component', 'Guardian assignment'], ['Focus', 'Authorization'], ['Status', 'Illustrative example']].map(([l, v]) => `<div><dt class="mono">${l}</dt><dd>${v}</dd></div>`).join('')}</dl>
      ${nodes(['Role assignment', 'Guardian privileges', 'Vault operations'])}
    </div>
    <div id="finding-panel" class="tpanel" role="tabpanel" aria-labelledby="finding-tab" tabindex="0" hidden>
      <p class="lab"><span class="sev mono">High (illustrative)</span> <span class="mono">FH-001</span></p><h2>Unrestricted <em>guardian updates.</em></h2>
      <p class="lede">The fictional setter accepts a new guardian without checking the caller’s authority. An unprivileged account can assign itself the pause role.</p>
      <div class="code"><span class="mono">Simplified Solidity example</span><pre><code>function setGuardian(address next) external {
    guardian = next;
}</code></pre></div>
      <div class="two"><div><h3>Impact</h3><p>Unauthorized control of the pause role could interrupt the vault’s operations.</p></div><div><h3>Evidence</h3><p>Call the setter from an unprivileged address, then attempt a guardian-only operation.</p></div></div>
    </div>
    <div id="fix-panel" class="tpanel" role="tabpanel" aria-labelledby="fix-tab" tabindex="0" hidden>
      <h2>Make the <em>permission explicit.</em></h2>
      <div class="scopes rsteps">${[['Restrict assignment', 'Require a dedicated administrator role before guardian updates.'], ['Test both paths', 'Check that authorized changes work and unauthorized calls revert.'], ['Review the design', 'Confirm role administration, revocation, and handover match the intended trust model.']].map(([h, p], i) => `<div><span class="mono">${n2(i)}</span><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
      <div class="check"><b class="mono">Note</b><p>This example demonstrates a verification plan. It is not a report on a deployed protocol.</p></div>
    </div>
    <div class="ex-ref"><span class="mono">Reference: access-control patterns</span><a href="https://docs.openzeppelin.com/contracts/5.x/access-control" target="_blank" rel="noopener noreferrer">OpenZeppelin documentation ↗</a></div>
  </div>
  <aside class="rep-side rv"><a class="cover" href="${esc(sr.pdf)}" target="_blank" rel="noopener"><img src="${esc(sr.cover)}" alt="FortHash sample audit report cover, fictional engagement" width="${sr.coverWidth}" height="${sr.coverHeight}"></a>
    <p class="mono">${sr.pageCount} pages · Fictional engagement</p>${link('Open the PDF report', esc(sr.pdf))}</aside>
</div></section>`
    + closing();
}

/* ---------------- /research/ ---------------- */
function research_(c) {
  return hero({ h1: 'Security research <em>and guides.</em>', lede: 'Technical work for engineers and security leads at banks, fintech and Web3 teams. Methods you can use, not opinions.' })
    + `<section class="sec"><div class="wrap">${head('Topics.')}${tiles([
      ['Post-quantum', 'Inventories, migration plans, hybrid key exchange and the standards behind them.'],
      ['Cryptography', 'Signatures, key management, threshold schemes and the bugs between spec and code.'],
      ['Application security', 'APIs, mobile apps, payment logic and cloud.'],
      ['Web3 and digital assets', 'Contracts, custody, bridges and quantum exposure onchain.']
    ], 'tiles-4')}</div></section>`
    + `<section class="sec"><div class="wrap">${head('Latest <em>research.</em>')}${researchCards(c.guides)}</div></section>`
    + `<section class="sec advis"><div class="wrap ex-in">
  <div class="rv"><h2 data-par="-.05">Advisories.</h2><p class="lede">Vulnerabilities we’ve found and disclosed, published once fixes are out and the affected parties agree.</p></div>
  <div class="empty rv"><p class="mono">No public advisories yet</p><p>Our disclosure policy explains how we report what we find.</p></div>
</div></section>`
    + `<section class="sec"><div class="wrap">${head('How we <em>write.</em>')}<div class="scopes">${[['Reproducible', 'Every claim comes with a source, a test or a way to check it.'], ['Dated', 'Each piece shows when it was written and when it was last checked. Standards move.'], ['Reviewed', 'Every piece is reviewed by a second engineer before it’s published.']].map(([h, p], i) => `<div class="rv"><span class="mono">${n2(i)}</span><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></div></section>`
    + closing({ h2: 'Want us to look <em>at your system?</em>', body: '' });
}

function guide_(c, g) {
  const next = c.guides.filter(x => x !== g);
  return hero({ size: 'xs', crumb: `<a href="/research/">Research</a><span aria-hidden="true">/</span><span>${esc(g.category)}</span><span class="dot">·</span><span>${esc(g.time)} read</span>`, h1: esc(g.title), lede: g.intro })
    + `<section class="sec"><div class="wrap art">
  <aside class="art-idx"><p class="mono">In this guide</p>${g.sections.map(([t], i) => `<a href="#step-${i + 1}"><span class="mono">${n2(i)}</span>${esc(t)}</a>`).join('')}</aside>
  <article class="art-body">
    ${g.sections.map(([t, p], i) => `<section id="step-${i + 1}" class="rv"><span class="mono">${n2(i)}</span><h2>${esc(t)}</h2><p>${esc(p)}</p></section>`).join('')}
    <div class="take rv"><b class="mono">Summary</b><p>${esc(g.takeaway)}</p></div>
    <div class="refs rv"><b class="mono">Further reading</b>${g.references.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)} <i>↗</i></a>`).join('')}</div>
  </article>
</div></section>`
    + `<section class="sec next"><div class="wrap">${head('Next <em>guide.</em>', link('All research', '/research/'))}${researchCards(next)}</div></section>`
    + closing();
}

/* ---------------- /about/ ---------------- */
function about_() {
  const people = [['Susruth Nadimpalli', 'SN'], ['Jaz Gulati', 'JG']];
  return hero({ h1: 'About <em>FortHash.</em>', lede: 'A security partner for institutions that move money. We review systems the way people who’ve built them would.', actions: btn(CTA, '/contact/') })
    + `<section class="sec"><div class="wrap"><div class="scopes">${[
      ['We built first', 'Our founders built financial infrastructure that handled billions in volume, in public and under constant attack.'],
      ['We secured what we built', 'Key management, payments logic, cross-chain settlement and enterprise data. Securing our own products taught us where systems actually fail.'],
      ['Now we do it for others', 'FortHash brings that work to banks, fintech and Web3 teams, starting with the shift to post-quantum cryptography.']
    ].map(([h, p], i) => `<div class="rv"><span class="mono">${n2(i)}</span><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></div></section>`
    + numStrip([['$13B+', 'Transacted on products we’ve built and secured'], ['75+', 'Strategists and engineers'], ['3', 'Offices']], link('Read the case studies', '/work/'))
    + creed([
      ['Builders make better reviewers', 'If you’ve had to run a system in production, you know which findings matter.'],
      ['Evidence over opinion', 'A finding we can’t reproduce goes in the report as a concern, not a vulnerability.'],
      ['Small and senior', 'The people who scope your review are the people who do it.'],
      ['We stay for the fix', 'A report is the middle of the job. When you need it, we work with your engineers until the issues are closed.']
    ])
    + `<section class="sec" id="team"><div class="wrap">${head('Leadership.')}<div class="people">${people.map(([name, ini]) => `<div class="person rv"><div class="person-pic" aria-hidden="true"><span>${ini}</span></div><div><h3>${name}</h3><p>Founding engineer on cross-chain protocols that processed over $13B in volume.</p></div></div>`).join('')}</div></div></section>`
    + `<section class="sec staff"><div class="wrap ex-in"><div class="rv"><h2 data-par="-.05">How we <em>staff reviews.</em></h2></div>${lrows([
      ['A lead reviewer', 'Owns scope, findings and the report from start to end.'],
      ['A second reviewer', 'Checks every finding and covers what the lead didn’t.'],
      ['Leadership sign-off', 'Critical and high findings are reviewed by Susruth or Jaz before the report goes out.']])}</div></section>`
    + `<section class="sec"><div class="wrap">${head('Global <em>team.</em>')}<div class="tiles tiles-3 offices">${['San Francisco', 'Melbourne', 'Hyderabad'].map(x => `<div class="tile rv"><span class="mono">Office</span><h3>${x}</h3></div>`).join('')}</div><p class="caption rv">One team across time zones, so a review can keep moving while you sleep.</p></div></section>`
    + `<section class="sec"><div class="wrap">${head('What <em>we cover.</em>', link('Explore our services', '/services/'))}<div class="rv">${nodes(industries.map(x => x.name))}</div></div></section>`
    + closing();
}

/* ---------------- /contact/ ---------------- */
function contact_(c) {
  const inp = (label, name, ph, extra = '') => `<label><span class="mono">${label}</span><input name="${name}" placeholder="${ph}" ${extra}></label>`;
  const opts = [...c.services.map(s => s.name), 'Remediation support', 'Help defining the scope'];
  return hero({ size: 'xs', h1: 'Request <em>a review.</em>', lede: 'Share the system in scope. We’ll start with the right questions.' })
    + `<section class="sec"><div class="wrap contact-in">
  <div class="contact-side rv"><p class="mono">Email</p><a class="big-mail" href="mailto:inquire@forthash.com">inquire@forthash.com</a>
    <p class="mono" style="margin-top:44px">Bring along</p>
    <ul class="clist">${['The systems or code in scope', 'Architecture & environments', 'Your industry & target timeline'].map(x => `<li>${x}</li>`).join('')}</ul>
    <p class="note">Private systems? Describe the scope first so we can agree access.</p></div>
  <div class="fshell rv">
    <form id="audit-form">
      <div class="frow">${inp('Organisation', 'project', 'Your bank, fintech or protocol', 'autocomplete="organization" required maxlength="140"')}${inp('Work email', 'email', 'you@company.com', 'type="email" autocomplete="email" required maxlength="254"')}</div>
      <label><span class="mono">Review type</span><select name="service">${opts.map(o => `<option>${esc(o)}</option>`).join('')}</select></label>
      <div class="frow"><label><span class="mono">Industry</span><select name="industry">${[...industries.map(x => x.name), 'Other'].map(o => `<option>${esc(o)}</option>`).join('')}</select></label>${inp('Target timeline (optional)', 'timeline', 'Your intended review window', 'maxlength="140"')}</div>
      ${inp('Website or repository (optional)', 'repository', 'https://', 'type="url" maxlength="500"')}
      <label><span class="mono">What needs reviewing?</span><textarea name="details" rows="4" placeholder="A brief description of the systems in scope…" maxlength="4000"></textarea></label>
      <button class="btn" type="submit"><span>Prepare email enquiry</span><i aria-hidden="true">→</i></button>
      <p class="note">Review your draft, then send it from your email app.</p>
    </form>
    <section id="enquiry-result" aria-labelledby="enquiry-title" hidden>
      <h2 id="enquiry-title" tabindex="-1">Your enquiry <em>draft.</em></h2><p class="note">Send this to inquire@forthash.com from your email app.</p>
      <label><span class="mono">Your enquiry</span><textarea id="enquiry-draft" readonly rows="10"></textarea></label>
      <div class="result-actions"><a id="open-enquiry" class="btn" href="mailto:inquire@forthash.com"><span>Open email app</span><i aria-hidden="true">→</i></a><button id="copy-enquiry" class="tlink" type="button">Copy enquiry</button><button id="edit-enquiry" class="tlink" type="button">Edit details</button></div>
      <p class="copy-status note" role="status" aria-live="polite"></p>
    </section>
  </div>
</div></section>`;
}

/* ---------------- /privacy/ (unchanged) ---------------- */
function privacy_() {
  const blocks = [['Enquiry details', 'The form prepares a draft in your browser. It does not submit the contents to a FortHash server. “Open email app” passes the draft to your chosen email application; you decide when to send it.'], ['Local preferences', 'This site does not store enquiry details in browser storage. The copy button uses your browser’s clipboard capability only when you select it.'], ['External services', 'Typefaces are served directly by this website. Following an external link or sending an email involves the policies of the service you choose. Hosted access is managed by ChatGPT Sites.'], ['Questions', 'For questions about an enquiry or this website, email <a href="mailto:inquire@forthash.com">inquire@forthash.com</a>.']];
  return hero({ size: 'xs', h1: 'Website <em>privacy.</em>', lede: 'How the enquiry form on this website works.' })
    + `<section class="sec"><div class="wrap prose">${blocks.map(([h, p]) => `<div class="rv"><h2>${h}</h2><p>${p}</p></div>`).join('')}</div></section>`;
}

/* ---------------- router ---------------- */
export function renderPage(ctx) {
  const { path, services, guides, origin } = ctx;
  let body, jsonld = [], type = 'website';
  const crumbs = trail => breadcrumbLd(origin, [['Home', '/'], ...trail]);
  if (path === '/') { body = home_(ctx); jsonld = [orgLd(origin, ctx.socialProfiles), websiteLd(origin), faqLd(homeFaqs)]; }
  else if (path === '/industries/') { body = industries_(ctx); jsonld = [crumbs([['Industries', path]])]; }
  else if (path === '/services/') { body = services_(ctx); jsonld = [crumbs([['Services', path]]), faqLd(planningFaqs)]; }
  else if (path.startsWith('/services/')) {
    const s = services.find(x => path === `/services/${x.slug}/`);
    body = service_(ctx, s);
    jsonld = [crumbs([['Services', '/services/'], [s.name, path]]), serviceLd(origin, s), faqLd(s.faqs || planningFaqs)];
  }
  else if (path === '/approach/') { body = approach_(ctx); jsonld = [crumbs([['Approach', path]])]; }
  else if (path === '/work/') { body = work_(ctx); jsonld = [crumbs([['Work', path]])]; }
  else if (path === '/work/assessment-example/') { body = report_(ctx); jsonld = [crumbs([['Work', '/work/'], ['Example assessment', path]])]; }
  else if (path === '/research/') { body = research_(ctx); jsonld = [crumbs([['Research', path]])]; }
  else if (path.startsWith('/research/')) {
    const g = guides.find(x => path === `/research/${x.slug}/`);
    body = guide_(ctx, g); type = 'article';
    jsonld = [crumbs([['Research', '/research/'], [g.title, path]]), articleLd(origin, g, ctx.dates)];
  }
  else if (path === '/about/') { body = about_(ctx); jsonld = [crumbs([['About', path]]), orgLd(origin, ctx.socialProfiles)]; }
  else if (path === '/contact/') { body = contact_(ctx); jsonld = [crumbs([['Request a review', path]])]; }
  else if (path === '/privacy/') { body = privacy_(ctx); jsonld = [crumbs([['Privacy', path]])]; }
  else throw new Error(`No template for ${path}`);
  return doc({ path, title: ctx.title, description: ctx.description, origin, body, socialProfiles: ctx.socialProfiles, jsonld, type, published: ctx.dates?.published, modified: ctx.dates?.modified });
}

/** Static redirect stub for a retired URL. */
export const redirectPage = (origin, to) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved | FortHash</title><meta name="robots" content="noindex"><link rel="canonical" href="${origin}${to}"><meta http-equiv="refresh" content="0; url=${to}"></head><body><p>This page has moved to <a href="${to}">${to}</a>.</p></body></html>`;
