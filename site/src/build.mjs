import { mkdir, readFile, writeFile, copyFile, cp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { services, guides, process as stages, redirects } from './content.mjs';
import { renderPage, redirectPage } from './v3/pages.mjs';
import { sitemapXml, robotsTxt, llmsTxt } from './v3/seo.mjs';
import { execFileSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
// Canonical URLs, sitemap, OG and JSON-LD all derive from this. Set SITE_ORIGIN to the production domain when building for release.
const origin = (process.env.SITE_ORIGIN || 'https://forthash-protocol-security.susruth650207.chatgpt.site').replace(/\/$/, '');
const today = new Date().toISOString().slice(0, 10);
// Real last-modified dates from git (YYYY-MM-DD); uncommitted edits count as today.
const git = (...args) => { try { return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim(); } catch { return ''; } };
const lastModified = file => git('status', '--porcelain', '--', file) ? today : (git('log', '-1', '--format=%cs', '--', file) || today);
const firstCommitted = file => git('log', '--diff-filter=A', '--format=%cs', '--', file).split('\n').pop() || today;
const srcDates = { home: lastModified('src/v3/pages.mjs'), pages: lastModified('src/v3/pages.mjs'), content: lastModified('src/content.mjs') };
const newest = (...d) => d.sort().pop();
const sampleReportData = JSON.parse(await readFile(resolve(root,'public/reports/forthash-sample-audit-report.json'),'utf8'));
const reportAssetVersion = encodeURIComponent(sampleReportData.sha256.slice(0,12));
const sampleReport = {...sampleReportData,pdf:`${sampleReportData.pdf}?v=${reportAssetVersion}`,cover:`${sampleReportData.cover}?v=${reportAssetVersion}`};
const socialProfiles = await Promise.all([
  ['GitHub', 'https://github.com/forthash', 'github'],
  ['X', 'https://x.com/forthash', 'x'],
  ['LinkedIn', 'https://www.linkedin.com/company/forthash/', 'linkedin']
].map(async ([label, href, asset]) => ({
  label, href,
  svg: (await readFile(resolve(root, `public/icons/social/${asset}.svg`), 'utf8'))
    .replace('<svg ', '<svg aria-hidden="true" focusable="false" ')
})));
// Visible F-to-H bounds, excluding the source SVG's horizontal side bearings.
const footerWordmarkBounds = {x:12.5920896, y:-4, width:785.2805696, height:108};
const serviceSeo = {
  'post-quantum-readiness': ['Post-Quantum Readiness Assessment for Banks | FortHash', 'Find every place RSA and ECC protect your data, rank the exposure and plan the migration to NIST’s post-quantum standards.'],
  'cryptographic-review': ['Cryptographic Review | Signing, Keys and Encryption | FortHash', 'Check that signing, key management and encryption deliver the guarantees they claim. Specification, implementation and integration review.'],
  'penetration-testing': ['Penetration Testing for Banks and Fintech | FortHash', 'Manual testing of web and mobile banking, partner APIs and cloud, including the OWASP API Security Top 10. Every finding retested.'],
  'security-architecture-review': ['Security Architecture Review and Threat Modelling | FortHash', 'Find design flaws before they become code. Threat models and design reviews for new platforms, migrations and major releases.'],
  'smart-contract-audits': ['Smart Contract and Protocol Audits | FortHash', 'Contracts, custody and settlement systems for digital asset programmes. Manual review, fuzzing, invariant testing and fix verification.']
};
const pages = [
  ['/', 'FortHash | Cybersecurity for Banks, Fintech and Web3', 'Post-quantum readiness, cryptographic review and penetration testing for banks and financial institutions, fintech and Web3.'],
  ['/industries/', 'Industries | Banks, Fintech and Web3 Security | FortHash', 'Security for banks and financial institutions, fintech and payments, and Web3. What we test in each, and what you get.'],
  ['/services/', 'Security Services | Post-Quantum, Pentesting, Audits | FortHash', 'Post-quantum readiness, cryptographic review, penetration testing, architecture review and smart contract audits for financial institutions.'],
  ...services.map(s => [`/services/${s.slug}/`, ...serviceSeo[s.slug]]),
  ['/approach/', 'Our Approach | Security Reviews That End in Fixes | FortHash', 'How FortHash works and what you get at each step. Fixed scope, reproducible findings, verified fixes and a report you can share.'],
  ['/work/', 'Work | Systems We’ve Built and Secured | FortHash', '$13B+ transacted on products our team built and secured. Case studies across cross-chain settlement, Bitcoin swaps and enterprise data.'],
  ['/work/assessment-example/', 'Example Security Assessment', 'A clearly labelled fictional example showing scope, a finding and a remediation plan.'],
  ['/research/', 'Security Research | Post-Quantum, Cryptography, AppSec | FortHash', 'Technical guides and analysis on post-quantum migration, cryptography, API security and Web3, written for engineers at financial institutions.'],
  ...guides.map(g => [`/research/${g.slug}/`, g.title, `${g.summary} ${g.intro}`]),
  ['/about/', 'About FortHash | Security Built by Engineers Who Ship', 'FortHash secures systems for banks, fintech and Web3. 75+ engineers and strategists across San Francisco, Melbourne and Hyderabad.'],
  ['/contact/', 'Request a Security Review', 'Share the system in scope. Prepare a security review enquiry to inquire@forthash.com.'],
  ['/privacy/', 'Website Privacy', 'How the FortHash enquiry form and website work.']
];
const lastmodFor = path => path === '/' ? srcDates.home
  : path.startsWith('/services/') || path.startsWith('/research/') ? newest(srcDates.content, srcDates.pages)
  : srcDates.pages;
const guideDates = { published: firstCommitted('src/content.mjs'), modified: srcDates.content };
for (const [path,title,description] of pages) {
  const folder = resolve(dist, `.${path}`);
  await mkdir(folder, {recursive:true});
  await writeFile(resolve(folder, 'index.html'), renderPage({path,title,description,origin,services,guides,stages,socialProfiles,sampleReport,dates:guideDates}));
}
for (const [from,to] of redirects) {
  const folder = resolve(dist, `.${from}`);
  await mkdir(folder, {recursive:true});
  await writeFile(resolve(folder, 'index.html'), redirectPage(origin, to));
}
await cp(resolve(root,'public'),dist,{recursive:true});
// Fit the visible letters to the container while preserving the brand-pack paths.
const wordmark = await readFile(resolve(root,'public/brand/Logo/Wordmark_Bone.svg'),'utf8');
await writeFile(resolve(dist,'wordmark-bone-full.svg'),wordmark.replace('width="810.465" height="100" viewBox="0 0 810.465 100"',`width="${footerWordmarkBounds.width}" height="${footerWordmarkBounds.height}" viewBox="${footerWordmarkBounds.x} ${footerWordmarkBounds.y} ${footerWordmarkBounds.width} ${footerWordmarkBounds.height}"`));
await copyFile(resolve(root,'src/styles.css'),resolve(dist,'styles.css'));
await copyFile(resolve(root,'src/layout-grid.css'),resolve(dist,'layout-grid.css'));
await copyFile(resolve(root,'src/theme.css'),resolve(dist,'theme.css'));
await copyFile(resolve(root,'src/editorial.css'),resolve(dist,'editorial.css'));
await copyFile(resolve(root,'src/app.js'),resolve(dist,'app.js'));
await copyFile(resolve(root,'src/v3/v3.css'),resolve(dist,'v3.css'));
await copyFile(resolve(root,'src/v3/v3.js'),resolve(dist,'v3.js'));
await copyFile(resolve(root,'src/v3/transition.js'),resolve(dist,'transition.js'));
await writeFile(resolve(dist,'_redirects'),redirects.map(([f,t])=>`${f} ${t} 301\n${f.slice(0,-1)} ${t} 301`).join('\n')+'\n');
await writeFile(resolve(dist,'example-assessment.txt'),`FORTHASH / FH-SAMPLE-001\nILLUSTRATIVE ASSESSMENT — FICTIONAL CODE AND FINDINGS\n\nSCOPE\nGuardian assignment in a fictional vault.\n\nFH-001: Unrestricted guardian updates\nIllustrative severity: High\nThe example setter accepts a new guardian without authorization. An unprivileged account can assign itself the pause role.\n\nREMEDIATION PLAN\nRestrict assignment to an administrator role. Test authorized updates and unauthorized reverts. Review role administration and revocation.\n\nThis example demonstrates assessment structure and a verification plan. It is not a report on a deployed protocol.\nReference: https://docs.openzeppelin.com/contracts/5.x/access-control\n`);
await writeFile(resolve(dist,'sitemap.xml'),sitemapXml(origin,pages.map(([path])=>({path,lastmod:lastmodFor(path)}))));
await writeFile(resolve(dist,'robots.txt'),robotsTxt(origin));
await writeFile(resolve(dist,'llms.txt'),llmsTxt({origin,services,guides}));
console.log(`Built ${pages.length} FortHash pages.`);
