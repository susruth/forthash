// SEO helpers shared by the home page and the inner-page shell: head meta, JSON-LD builders, sitemap, robots, llms.txt.
const esc = v => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export const SITE_NAME = 'FortHash';
export const CONTACT_EMAIL = 'inquire@forthash.com';
export const OG_IMAGE = '/og-image.png';

const ld = obj => `<script type="application/ld+json">${JSON.stringify(obj).replaceAll('<', '\\u003c')}</script>`;

/** Everything SEO-related that belongs in <head> (title/description/canonical/social/robots/JSON-LD). */
export function seoHead({ origin, path, fullTitle, description, type = 'website', jsonld = [], published, modified }) {
  const url = `${origin}${path}`;
  const image = `${origin}${OG_IMAGE}`;
  return `<title>${esc(fullTitle)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${url}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<meta property="og:site_name" content="${SITE_NAME}"><meta property="og:locale" content="en_US"><meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="${type}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="FortHash: cybersecurity for banks, fintech and Web3">
${type === 'article' && published ? `<meta property="article:published_time" content="${published}"><meta property="article:modified_time" content="${modified || published}">` : ''}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@forthash"><meta name="twitter:title" content="${esc(fullTitle)}"><meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="${image}">
${jsonld.map(ld).join('\n')}`;
}

/* ---------- JSON-LD builders ---------- */
export const orgLd = (origin, socialProfiles) => ({
  '@context': 'https://schema.org', '@type': 'Organization', '@id': `${origin}/#organization`,
  name: 'FortHash', legalName: 'FORTHASH', url: `${origin}/`,
  logo: { '@type': 'ImageObject', url: `${origin}/logo.png`, width: 800, height: 800 },
  image: `${origin}${OG_IMAGE}`,
  description: 'Independent security for banks, fintech and Web3. Post-quantum readiness, cryptographic review and penetration testing.',
  email: CONTACT_EMAIL,
  sameAs: socialProfiles.map(p => p.href),
  contactPoint: [{ '@type': 'ContactPoint', contactType: 'sales', email: CONTACT_EMAIL, availableLanguage: 'English' }],
  knowsAbout: ['Post-quantum cryptography', 'Post-quantum readiness', 'Cryptographic review', 'Penetration testing', 'API security', 'Security architecture review', 'Smart contract audits']
});

export const websiteLd = origin => ({
  '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${origin}/#website`,
  url: `${origin}/`, name: 'FortHash', inLanguage: 'en', publisher: { '@id': `${origin}/#organization` }
});

export const breadcrumbLd = (origin, trail) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${origin}${p}` }))
});

export const faqLd = entries => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: entries.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
});

export const serviceLd = (origin, s) => ({
  '@context': 'https://schema.org', '@type': 'Service', '@id': `${origin}/services/${s.slug}/#service`,
  name: s.name, serviceType: s.name, description: `${s.description} ${s.summary}`,
  url: `${origin}/services/${s.slug}/`, provider: { '@id': `${origin}/#organization` },
  areaServed: 'Worldwide', audience: { '@type': 'Audience', audienceType: 'Banks, fintech and Web3 teams' }
});

export const articleLd = (origin, g, { published, modified }) => ({
  '@context': 'https://schema.org', '@type': 'Article', mainEntityOfPage: `${origin}/research/${g.slug}/`,
  headline: g.title, description: g.summary, articleSection: g.category,
  image: [`${origin}${OG_IMAGE}`], datePublished: published, dateModified: modified || published,
  author: { '@id': `${origin}/#organization` }, publisher: { '@id': `${origin}/#organization` }
});

/* ---------- root files ---------- */
export function sitemapXml(origin, pages) {
  const rows = pages.map(({ path, lastmod }) => `<url><loc>${origin}${path}</loc><lastmod>${lastmod}</lastmod></url>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${rows}</urlset>\n`;
}

export const robotsTxt = origin => `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;

export function llmsTxt({ origin, services, guides }) {
  return `# FortHash

> FortHash is an independent cybersecurity firm for systems that move money: banks and financial institutions, fintech and payments, and Web3. It focuses on post-quantum cryptography, cryptographic review and penetration testing, documents every finding with evidence and impact, and can stay to help engineers fix and verify what it finds.

Contact: ${CONTACT_EMAIL}

## Services
${services.map(s => `- [${s.name}](${origin}/services/${s.slug}/): ${s.description}`).join('\n')}

## Industries
- [Industries](${origin}/industries/): Banks and financial institutions, fintech and payments, Web3 and digital assets.

## How we work
- [Approach](${origin}/approach/): Outcomes, the five-step engagement, ways to engage and severity ratings.
- [Example security assessment](${origin}/work/assessment-example/): A clearly labelled fictional assessment showing scope, a reproducible finding and a remediation plan.
- [Sample audit report (PDF)](${origin}/reports/forthash-sample-audit-report.pdf): Fictional engagement and findings that show the report format.

## Research
${guides.map(g => `- [${g.title}](${origin}/research/${g.slug}/): ${g.summary}`).join('\n')}

## Company
- [About FortHash](${origin}/about/): Story, principles, leadership and offices.
- [Work](${origin}/work/): Systems the team built and secured ($13B+ transacted).
- [Request a review](${origin}/contact/): Share the system in scope to start an enquiry.
`;
}
