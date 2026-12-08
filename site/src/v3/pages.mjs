// FortHash v3 "Cobalt" inner pages. Same language as the landing page: gradient hero, serif/italic headings,
// hairline rules, square corners, engraving art, cobalt reveal blocks.
import { esc, arrow, btn, link, hero, closing, doc } from './shell.mjs';
import { formatDate } from '../posts.mjs';

const engraving = { 'smart-contract-audits': 'pantheon', 'protocol-security': 'colosseum', 'web3-infrastructure': 'portunus', 'cryptographic-review': 'jove' };
const chips = a => a.map(t => `<span class="chip">${esc(t)}</span>`).join('');

const serviceCards = services => `<div class="cards4">${services.map(s => `<a class="post rv" href="/services/${s.slug}/">
    <div class="thumb"><img data-par=".07" src="/brand/Imagery/engravings/${engraving[s.slug]}-cobalt.jpg" alt="" width="1200" height="860"></div>
    <div class="body"><div class="meta mono"><span>${s.number}</span><span>${esc(s.short)}</span></div><h3>${esc(s.name)}</h3><div class="rev"><div><p>${esc(s.summary)}</p><div class="tagrow">${chips(s.tags)}</div></div></div></div>
  </a>`).join('')}</div>`;


const serviceDetail = services => services.map(s => `<article class="svc rv" id="${s.slug}">
  <a class="svc-art" href="/services/${s.slug}/" tabindex="-1" aria-hidden="true"><img data-par=".05" src="/brand/Imagery/engravings/${engraving[s.slug]}-cobalt.jpg" alt="" width="1200" height="860"></a>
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

const faq = (title, entries, kicker = 'Questions') => `<section class="sec"><div class="wrap faq-in">
  <div class="rv"><h2 data-par="-.05">${title}</h2></div>
  <div class="faq">${entries.map(([q, a]) => `<details class="rv"><summary>${esc(q)}<i aria-hidden="true"></i></summary><p>${esc(a)}</p></details>`).join('')}</div>
</div></section>`;

const steps = stages => `<section class="sec" id="process"><div class="wrap proc-in">
  <div class="proc-head rv"><h2 data-par="-.05">Four steps, <em>no surprises.</em></h2><p class="lede">You always know what is in scope, what we found, and whether the fix worked.</p></div>
  <ol class="steps">${stages.map(([n, c], i) => `<li class="rv"><span class="mono">Step 0${i + 1}</span><h3>${esc(n)}</h3><p>${esc(c)}</p></li>`).join('')}</ol>
</div></section>`;

const nodes = labels => `<div class="nodes" role="list">${labels.map(l => `<div class="node" role="listitem">${esc(l)}</div>`).join('')}</div>`;

/* ---------------- /services/ ---------------- */
function services_(c) {
  return hero({ h1: 'Security reviews<br><em>for Web3 teams.</em>', lede: 'Choose the review that fits your code, architecture, and release.', actions: btn('Request an audit', '/contact/') + link('Help me define my scope', '/contact/?service=Help%20defining%20the%20scope') })
    + `<section class="sec" id="review"><div class="wrap"><div class="sec-head rv"><h2 data-par="-.05">Four ways we test <em>what you build.</em></h2></div>${serviceDetail(c.services)}</div></section>`
    + steps(c.stages)
    + faq('Planning <em>your audit.</em>', [
      ['When should we start?', 'Start the conversation during release planning. A code review works best with a stable snapshot and time reserved for remediation.'],
      ['What should we share?', 'Your repository or code snapshot, architecture, components in scope, and target timeline. Describe private code first so we can agree access.'],
      ['How is the engagement priced?', 'Scope and timing determine the proposal. Share your project details so we can agree the review boundaries before estimating.']])
    + closing();
}

/* ---------------- /services/:slug/ ---------------- */
function exampleDetail(ex) {
  if (ex.kind === 'trace') return `<ol class="trace">${ex.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>`;
  if (ex.kind === 'delivery') return `<table class="deliv"><caption class="mono">Expected behavior</caption><thead><tr><th scope="col">Delivery attempt</th><th scope="col">Asset transfer</th></tr></thead><tbody>${ex.deliveries.map(([a, o]) => `<tr><td>${esc(a)}</td><td>${esc(o)}</td></tr>`).join('')}</tbody></table>`;
  return `<dl class="facts-dl">${ex.facts.map(([l, v, code]) => `<div><dt class="mono">${esc(l)}</dt><dd>${code ? `<code>${esc(v)}</code>` : esc(v)}</dd></div>`).join('')}</dl>`;
}
function service_(c, s) {
  const ex = s.example;
  const scopeName = s.name === 'Smart contract audits' ? 'Smart contract audit' : s.name;
  return hero({
    size: 'sm', crumb: `<a href="/services/">Services</a><span aria-hidden="true">/</span><span>${esc(s.name)}</span>`,
    h1: esc(s.headline), lede: s.description,
    actions: btn('Scope this review', `/contact/?service=${encodeURIComponent(scopeName)}`) + link('See an example assessment', '/work/assessment-example/'),
    extra: `<div class="hero-tags">${chips(s.tags)}</div>`
  })
    + `<section class="sec ex"><div class="wrap ex-in">
  <div class="rv"><h2 data-par="-.05">${esc(ex.title)}</h2><p class="lede">${esc(ex.intro)}</p><div class="check"><b class="mono">Review check</b><p>${esc(ex.check)}</p></div></div>
  <div class="ex-card rv">${exampleDetail(ex)}<div class="ex-ref"><span class="mono">Illustrative</span><a href="${esc(ex.reference[1])}" target="_blank" rel="noopener noreferrer">${esc(ex.reference[0])} ↗</a></div></div>
</div></section>`
    + `<section class="sec scope"><div class="wrap"><div class="sec-head rv"><h2 data-par="-.05">What we <em>look at.</em></h2></div>
  <div class="scopes">${s.scope.map(([n, d], i) => `<div class="rv"><span class="mono">0${i + 1}</span><h3>${esc(n)}</h3><p>${esc(d)}</p></div>`).join('')}</div></div></section>`
    + `<section class="creed meth"><div class="wrap meth-in">
  <div class="meth-head"><h2 class="rv" data-par="-.06">Review <em>methods.</em></h2><div class="tags-l rv">${chips(s.suitable)}</div></div>
  <div class="mlist">${s.methods.map((m, i) => `<div class="mrow rv"><span class="mono">0${i + 1}</span><b>${esc(m)}</b></div>`).join('')}</div>
</div></section>`
    + `<section class="sec"><div class="wrap"><div class="sec-head row rv"><div><h2 data-par="-.05">What your report <em>includes.</em></h2></div>${link('See an example assessment', '/work/assessment-example/')}</div>
  <div class="incl">${['Scope & assumptions', 'Evidence & impact', 'Remediation guidance', 'Verification notes'].map((x, i) => `<div class="rv"><span class="mono">0${i + 1}</span><b>${esc(x)}</b></div>`).join('')}</div></div></section>`
    + faq('Questions about <em>the review.</em>', s.faqs)
    + `<section class="sec next"><div class="wrap"><div class="sec-head row rv"><div><h2 data-par="-.05">Also <em>available.</em></h2></div>${link('All services', '/services/')}</div>${serviceCards(c.services.filter(x => x !== s))}</div></section>`
    + closing();
}

/* ---------------- /work/ ---------------- */
function work_(c) {
  const sr = c.sampleReport;
  return hero({ h1: 'Example security<br><em>assessment.</em>', lede: 'Explore the structure of an assessment, from review boundaries to a reproducible finding.', actions: btn('Explore the assessment', '/work/assessment-example/') + `<a class="tlink" href="${esc(sr.pdf)}" target="_blank" rel="noopener">Open the PDF report ${arrow}</a>` })
    + `<section class="sec sample"><div class="wrap"><div class="feature rv">
    <div class="f-art"><img data-par=".08" src="/brand/Imagery/engravings/jove-cobalt.jpg" alt="" width="1200" height="940"></div>
    <div class="f-copy"><h2 data-par="-.05">Vault authorization <em>review.</em></h2>
    <p>A fictional example showing how scope, evidence, and remediation connect.</p><div class="tags-l">${chips(['Example only', 'Access control', 'Contract review'])}</div>
    <div class="f-cta">${btn('Explore the assessment', '/work/assessment-example/', 'btn-paper')}</div></div></div></div></section>`
    + `<section class="sec"><div class="wrap"><div class="sec-head rv"><h2 data-par="-.05">What an assessment <em>records.</em></h2></div>
  <div class="scopes">${[['Boundaries', 'The exact components, assumptions, and code snapshot under review.'], ['Evidence', 'A reproducible path connecting the finding to its impact.'], ['Remediation', 'A proposed fix and a record of the verification pass.']].map(([h, p], i) => `<div class="rv"><span class="mono">0${i + 1}</span><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></div></section>`
    + closing();
}

/* ---------------- /work/assessment-example/ ---------------- */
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
      <div class="scopes rsteps">${[['Restrict assignment', 'Require a dedicated administrator role before guardian updates.'], ['Test both paths', 'Check that authorized changes work and unauthorized calls revert.'], ['Review the design', 'Confirm role administration, revocation, and handover match the intended trust model.']].map(([h, p], i) => `<div><span class="mono">0${i + 1}</span><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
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
  return hero({ h1: 'Security research<br><em>and guides.</em>', lede: 'Practical guides to review readiness and protocol testing.' })
    + `<section class="sec"><div class="wrap"><div class="cards2">${c.research.map(postCard).join('')}</div></div></section>`
    + closing();
}

function guide_(c, g) {
  const next = c.research.filter(x => x.slug !== g.slug).slice(0, 2);
  return hero({ size: 'xs', crumb: `<a href="/research/">Research</a><span aria-hidden="true">/</span><span>${esc(g.category)}</span><span class="dot">·</span><span>${esc(g.time)} read</span>`, h1: esc(g.title), lede: g.intro })
    + `<section class="sec"><div class="wrap art">
  <aside class="art-idx"><p class="mono">In this guide</p>${g.sections.map(([t], i) => `<a href="#step-${i + 1}"><span class="mono">0${i + 1}</span>${esc(t)}</a>`).join('')}</aside>
  <article class="art-body">
    ${g.sections.map(([t, p], i) => `<section id="step-${i + 1}" class="rv"><span class="mono">0${i + 1}</span><h2>${esc(t)}</h2><p>${esc(p)}</p></section>`).join('')}
    <div class="take rv"><b class="mono">Summary</b><p>${esc(g.takeaway)}</p></div>
    <div class="refs rv"><b class="mono">Further reading</b>${g.references.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)} <i>↗</i></a>`).join('')}</div>
  </article>
</div></section>`
    + `<section class="sec next"><div class="wrap"><div class="sec-head row rv"><div><h2 data-par="-.05">Next <em>guide.</em></h2></div>${link('All research', '/research/')}</div><div class="cards2">${next.map(x => postCard(x).replaceAll('\n    ', '')).join('')}</div></div></section>`
    + closing();
}

/** Card used on /research/, "Next guide" and (with its own markup) the home page. */
function postCard(g) {
  return `<a class="post wide rv" href="/research/${g.slug}/">
    <div class="thumb"><img data-par=".06" src="${g.cover.src}" alt="" width="1200" height="860"></div>
    <div class="body"><div class="meta mono"><span>${esc(g.category)}</span><span>${esc(g.time)} read</span></div><h3>${esc(g.title)}</h3><p>${esc(g.summary)}</p></div></a>`;
}

/* ---------------- /research/<slug>/ from Markdown (content/research/<slug>/index.md) ---------------- */
function post_(c, p) {
  const num = i => String(i + 1).padStart(2, '0');
  const meta = [`<time datetime="${p.date}">${formatDate(p.date)}</time>`, p.author ? `By ${esc(p.author)}` : '', `${esc(p.time)} read`].filter(Boolean).join('<span class="dot">·</span>');
  const toc = p.sections.length > 1;
  const next = c.research.filter(x => x.slug !== p.slug).slice(0, 2);
  return hero({ size: 'xs', crumb: `<a href="/research/">Research</a><span aria-hidden="true">/</span><span>${esc(p.category)}</span><span class="dot">·</span>${meta}`, h1: esc(p.title), lede: p.intro })
    + `<section class="sec"><div class="wrap art${toc ? '' : ' art-solo'}">
  ${toc ? `<aside class="art-idx"><p class="mono">In this post</p>${p.sections.map((s, i) => `<a href="#${s.id}"><span class="mono">${num(i)}</span>${esc(s.title)}</a>`).join('')}</aside>` : ''}
  <article class="art-body md">
    ${p.lead ? `<div class="md-flow md-lead rv">${p.lead}</div>` : ''}
    ${p.sections.map((s, i) => `<section id="${s.id}" class="rv"><span class="mono">${num(i)}</span><h2>${s.titleHtml}</h2><div class="md-flow">${s.html}</div></section>`).join('')}
    ${p.takeaway ? `<div class="take rv"><b class="mono">Summary</b><p>${esc(p.takeaway)}</p></div>` : ''}
    ${p.references.length ? `<div class="refs rv"><b class="mono">Further reading</b>${p.references.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)} <i>↗</i></a>`).join('')}</div>` : ''}
  </article>
</div></section>`
    + (next.length ? `<section class="sec next"><div class="wrap"><div class="sec-head row rv"><div><h2 data-par="-.05">More <em>research.</em></h2></div>${link('All research', '/research/')}</div><div class="cards2">${next.map(postCard).join('')}</div></div></section>` : '')
    + closing();
}

/* ---------------- /about/ ---------------- */
function about_(c) {
  const principles = [['Think like an adversary.', 'Follow the unexpected paths and question the assumptions.'], ['Prove every finding.', 'Connect the vulnerability, evidence, and practical impact.'], ['Stay close to the code.', 'Work with your engineers through review and remediation.']];
  return hero({ h1: 'About <em>FortHash.</em>', lede: 'A security partner for teams building the onchain world.', actions: btn('Request an audit', '/contact/') })
    + `<section class="creed" id="creed"><div class="wrap creed-in">
  <div class="creed-art rv" aria-hidden="true"><canvas data-fh-dither data-src="scene:colonnade" data-glyph="hash" data-cell="7" data-ink="#C9D2FA" data-animate></canvas></div>
  <div class="creed-copy"><h2 class="rv" data-par="-.07">Break.<br>Verify.<br><em>Harden.</em></h2>
  <div class="princ">${principles.map(([h, p]) => `<div class="rv"><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></div>
</div></section>`
    + `<section class="sec"><div class="wrap"><div class="sec-head row rv"><div><h2 data-par="-.05">Systems <em>we review.</em></h2></div>${link('Explore our services', '/services/')}</div>
  <div class="rv">${nodes(['Contracts & permissions', 'Protocol interactions', 'Supporting infrastructure'])}</div></div></section>`
    + closing();
}

/* ---------------- /contact/ ---------------- */
function contact_() {
  const inp = (label, name, ph, extra = '') => `<label><span class="mono">${label}</span><input name="${name}" placeholder="${ph}" ${extra}></label>`;
  return hero({ size: 'xs', h1: 'Request <em>an audit.</em>', lede: 'Share the essentials. We’ll start with the right questions.' })
    + `<section class="sec"><div class="wrap contact-in">
  <div class="contact-side rv"><p class="mono">Email</p><a class="big-mail" href="mailto:inquire@forthash.com">inquire@forthash.com</a>
    <p class="mono" style="margin-top:44px">Bring along</p>
    <ul class="clist">${['The code or system in scope', 'Architecture & dependencies', 'Your chain & target timeline'].map(x => `<li>${x}</li>`).join('')}</ul>
    <p class="note">Private repository? Describe the scope first.</p></div>
  <div class="fshell rv">
    <form id="audit-form">
      <div class="frow">${inp('Project name', 'project', 'Your protocol or company', 'autocomplete="organization" required maxlength="140"')}${inp('Work email', 'email', 'you@company.com', 'type="email" autocomplete="email" required maxlength="254"')}</div>
      <label><span class="mono">Review type</span><select name="service"><option>Smart contract audit</option><option>Protocol security</option><option>Web3 infrastructure</option><option>Cryptographic review</option><option>Help defining the scope</option></select></label>
      <div class="frow">${inp('Chain (optional)', 'chain', 'Ethereum, Solana, or other', 'maxlength="140"')}${inp('Target timeline (optional)', 'timeline', 'Your intended review window', 'maxlength="140"')}</div>
      ${inp('Repository or website (optional)', 'repository', 'https://', 'type="url" maxlength="500"')}
      <label><span class="mono">What are you building?</span><textarea name="details" rows="4" placeholder="A brief description and the components to review…" maxlength="4000"></textarea></label>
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

/* ---------------- /privacy/ ---------------- */
function privacy_() {
  const blocks = [['Enquiry details', 'The form prepares a draft in your browser. It does not submit the contents to a FortHash server. “Open email app” passes the draft to your chosen email application; you decide when to send it.'], ['Local preferences', 'This site does not store enquiry details in browser storage. The copy button uses your browser’s clipboard capability only when you select it.'], ['External services', 'Typefaces are served directly by this website. Following an external link or sending an email involves the policies of the service you choose. Hosted access is managed by ChatGPT Sites.'], ['Questions', 'For questions about an enquiry or this website, email <a href="mailto:inquire@forthash.com">inquire@forthash.com</a>.']];
  return hero({ size: 'xs', h1: 'Website <em>privacy.</em>', lede: 'How the enquiry form on this website works.' })
    + `<section class="sec"><div class="wrap prose">${blocks.map(([h, p]) => `<div class="rv"><h2>${h}</h2><p>${p}</p></div>`).join('')}</div></section>`;
}

export function renderInner(ctx) {
  const { path, services, guides, posts } = ctx;
  let body;
  if (path === '/services/') body = services_(ctx);
  else if (path.startsWith('/services/')) body = service_(ctx, services.find(s => path === `/services/${s.slug}/`));
  else if (path === '/work/') body = work_(ctx);
  else if (path === '/work/assessment-example/') body = report_(ctx);
  else if (path === '/research/') body = research_(ctx);
  else if (posts.some(p => path === `/research/${p.slug}/`)) body = post_(ctx, posts.find(p => path === `/research/${p.slug}/`));
  else if (path.startsWith('/research/')) body = guide_(ctx, guides.find(g => path === `/research/${g.slug}/`));
  else if (path === '/about/') body = about_(ctx);
  else if (path === '/contact/') body = contact_(ctx);
  else if (path === '/privacy/') body = privacy_(ctx);
  else return null;
  return doc({ path, title: ctx.title, description: ctx.description, origin: ctx.origin, body, socialProfiles: ctx.socialProfiles });
}
