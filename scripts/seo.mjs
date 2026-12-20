// Post-build SEO step: writes a unique, crawlable index.html for every route
// (title, description, canonical, Open Graph, JSON-LD), plus sitemap.xml and robots.txt.
// Usage: SITE_URL=https://yourdomain.com node scripts/seo.mjs   (run after `vite build`)
import { createServer } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

const CF_TOKEN = process.env.CF_BEACON_TOKEN || 'bb304f3024214575aed9efffb7a0ac18'; // Cloudflare Web Analytics token (optional)
const OG_IMAGE = `${(process.env.SITE_URL || 'https://kitforge.nirmaansolutions.in').replace(/\/$/, '')}/og-image.png`;

const SITE = (process.env.SITE_URL || 'https://kitforge.nirmaansolutions.in').replace(/\/$/, '');
const dist = path.resolve('dist');
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const mod = await server.ssrLoadModule('/src/registry/tools.ts');
const { HOWTO } = await server.ssrLoadModule('/src/content/howto.ts');
const { TOOL_SEO, CATEGORY_SEO } = await server.ssrLoadModule('/src/content/seo.ts');
const { GUIDES, GUIDES_UPDATED } = await server.ssrLoadModule('/src/content/guides.ts');
const { TOOLS_REGISTRY: tools, TOOL_CATEGORIES: cats } = mod;
await server.close();

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const link = (href, text) => `<a href="${href}">${esc(text)}</a>`;
const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const catName = Object.fromEntries(cats.map((c) => [c.id, c.name]));

const crumbs = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + p })) });

function page({ route, title, description, ld, h1, body, extra = '', faqLd = null }) {
  const url = SITE + route;
  const meta = `
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="KitForge" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:image" content="${OG_IMAGE}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${OG_IMAGE}" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    ${(Array.isArray(ld) ? ld : [ld]).map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n    ')}${faqLd ? `\n    <script type="application/ld+json">${JSON.stringify(faqLd)}</script>` : ''}`;
  let html = template
    .replace(/<title>.*?<\/title>/s, '')
    .replace(/<meta name="description"[^>]*>\s*/s, '')
    .replace(/<meta property="og:title"[^>]*>\s*/s, '')
    .replace(/<meta property="og:description"[^>]*>\s*/s, '')
    .replace(/<meta property="og:type"[^>]*>\s*/s, '')
    .replace(/<meta name="twitter:(card|title|description)"[^>]*>\s*/gs, '')
    .replace('</head>', `${meta}\n  </head>`);
  if (CF_TOKEN) html = html.replace('</body>', `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${CF_TOKEN}"}'></script></body>`);
  // Crawlable fallback content; React replaces it on mount.
  html = html.replace('<div id="root"></div>', `<div id="root"><main><h1>${esc(h1)}</h1><p>${esc(body)}</p>${extra}</main></div>`);
  const dir = route === '/' ? dist : path.join(dist, route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

const urls = [{ loc: '/', pri: '1.0' }, { loc: '/directory', pri: '0.7' }, ...['about', 'privacy', 'terms', 'contact'].map((p) => ({ loc: '/' + p, pri: '0.3' }))];

page({
  route: '/',
  title: 'KitForge — 320 Free Online Tools That Run in Your Browser (No Uploads)',
  description:
    'Free PDF, image, developer, text, data and design tools. 320 utilities that run 100% in your browser — your files never leave your device. No signup.',
  ld: { '@context': 'https://schema.org', '@type': 'WebSite', name: 'KitForge', url: SITE, description: 'Free privacy-first browser tools.' },
  h1: 'KitForge — free online tools that run in your browser',
  body: 'Compress images, merge PDFs, format JSON, generate QR codes and more. Nothing is uploaded.',
  extra:
    `<h2>Tool categories</h2>${list(cats.map((c) => link('/category/' + c.id, c.name + ' tools') + ' — ' + esc(c.description)))}` +
    `<h2>Guides</h2><p>${link('/guides', 'How-to guides for PDFs, images, JSON and more')}</p>` +
    `<h2>Popular tools</h2>${list(tools.filter((t) => t.popular).map((t) => link(t.route, (TOOL_SEO[t.id]?.title.split(' — ')[0]) || t.name)))}`,
});

page({
  route: '/directory',
  title: 'All Tools — KitForge Free Online Tool Directory',
  description: `Browse all ${tools.length} free KitForge tools by category: images, PDF, developer, data, text, design and more. Private, in-browser, no signup.`,
  ld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'KitForge tool directory', url: SITE + '/directory' },
  h1: 'All KitForge tools',
  body: 'Every KitForge tool, grouped by category.',
  extra: cats.map((c) => `<h2>${esc(c.name)}</h2>${list(tools.filter((t) => t.category === c.id).map((t) => link(t.route, t.name)))}`).join(''),
});

for (const c of cats) {
  const route = `/category/${c.id}`;
  const inCat = tools.filter((t) => t.category === c.id);
  urls.push({ loc: route, pri: '0.8' });
  page({
    route,
    title: (CATEGORY_SEO[c.id]?.title || `Free Online ${c.name} Tools`) + ' | KitForge',
    description: CATEGORY_SEO[c.id]?.desc || `${c.description} ${inCat.length} free ${c.name.toLowerCase()} tools that run in your browser — private, no uploads, no signup.`,
    ld: [
      { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${c.name} tools`, url: SITE + route },
      crumbs([['Home', '/'], ['All tools', '/directory'], [c.name, route]]),
    ],
    h1: `${c.name} tools`,
    body: CATEGORY_SEO[c.id]?.intro || c.description,
    extra: `<h2>All ${esc(c.name)} tools</h2>${list(inCat.map((t) => link(t.route, t.name) + ' — ' + esc(t.description)))}`,
  });
}

for (const t of tools) {
  urls.push({ loc: t.route, pri: t.popular || t.featured ? '0.9' : '0.6' });
  const desc = t.description.replace(/\s+/g, ' ').trim();
  const h = HOWTO[t.id];
  const rel = tools.filter((x) => x.category === t.category && x.id !== t.id).slice(0, 6);
  const relHtml = `<h2>Related tools</h2>${list(rel.map((x) => link(x.route, x.name)))}<p>${link('/category/' + t.category, 'All ' + catName[t.category] + ' tools')}</p>`;
  const seo = TOOL_SEO[t.id];
  const extra0 = h
    ? `<h2>How to use ${esc(t.name)}</h2><ol>${h.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><h2>FAQ</h2>${h.faq.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}`
    : '';
  const gd = GUIDES.find((g) => g.toolIds[0] === t.id) || GUIDES.find((g) => g.toolIds.includes(t.id));
  const guideHtml = gd ? `<p>Read the guide: ${link('/guides/' + gd.slug, gd.h1)}</p>` : '';
  const extra = extra0 + guideHtml + relHtml;
  const faqLd = h ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: h.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } : null;
  page({
    route: t.route,
    title: (seo ? seo.title : `${t.name} Online — Free, No Upload`) + ' | KitForge',
    description: seo ? seo.desc : `${desc} Free, runs in your browser, files never uploaded.`.slice(0, 300),
    ld: [{
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: t.name,
      description: desc,
      url: SITE + t.route,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any (web browser)',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    }, crumbs([['Home', '/'], [catName[t.category], '/category/' + t.category], [t.name, t.route]])],
    h1: t.name,
    body: `${desc} Runs locally in your browser.`,
    extra,
    faqLd,
  });
}

const toolName = (id) => tools.find((t) => t.id === id);
urls.push({ loc: '/guides', pri: '0.8' });
page({
  route: '/guides',
  title: 'Guides: How to Merge PDFs, Compress Images, Format JSON & More | KitForge',
  description: 'Practical how-to guides for PDFs, images, JSON, QR codes and more, each with a free private tool you can use right away.',
  ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'KitForge guides', url: SITE + '/guides' }, crumbs([['Home', '/'], ['Guides', '/guides']])],
  h1: 'Guides',
  body: 'Short, practical how-tos with a free private tool for each.',
  extra: list(GUIDES.map((g) => link('/guides/' + g.slug, g.h1) + ' — ' + esc(g.description))),
});
for (const g of GUIDES) {
  const route = '/guides/' + g.slug;
  urls.push({ loc: route, pri: '0.8' });
  const gt = g.toolIds.map(toolName).filter(Boolean);
  const html =
    `<p>${esc(g.intro)}</p>` +
    `<p>${gt.map((t) => link(t.route, 'Open ' + t.name)).join(' · ')}</p>` +
    g.sections.map((x) => `<h2>${esc(x.h2)}</h2>${x.body.map((b) => `<p>${esc(b)}</p>`).join('')}${x.list ? list(x.list.map(esc)) : ''}`).join('') +
    `<h2>Frequently asked questions</h2>${g.faq.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}` +
    `<h2>More guides</h2>${list(GUIDES.filter((o) => o.slug !== g.slug).slice(0, 4).map((o) => link('/guides/' + o.slug, o.h1)))}`;
  page({
    route,
    title: g.title + ' | KitForge',
    description: g.description,
    ld: [
      { '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.description, dateModified: GUIDES_UPDATED, datePublished: GUIDES_UPDATED, mainEntityOfPage: SITE + route, image: OG_IMAGE, author: { '@type': 'Organization', name: 'KitForge' }, publisher: { '@type': 'Organization', name: 'KitForge' } },
      crumbs([['Home', '/'], ['Guides', '/guides'], [g.h1, route]]),
    ],
    h1: g.h1,
    body: '',
    extra: html,
    faqLd: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: g.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  });
}

const INFO = {
  about: ['About KitForge — Free Private Browser Tools', 'KitForge is a free collection of 320 browser tools that process your files locally. Learn who we are and why nothing is uploaded.', 'About KitForge'],
  privacy: ['Privacy Policy | KitForge', 'How KitForge handles your data: files are processed in your browser and never uploaded.', 'Privacy Policy'],
  terms: ['Terms of Use | KitForge', 'Terms of use for the free KitForge online tools.', 'Terms of Use'],
  contact: ['Contact KitForge', 'Contact the team behind KitForge via Nirmaan Solutions.', 'Contact'],
};
for (const [k, [title, description, h1]] of Object.entries(INFO)) {
  page({ route: '/' + k, title, description, ld: { '@context': 'https://schema.org', '@type': 'WebPage', name: h1, url: SITE + '/' + k }, h1, body: description });
}

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${SITE}${u.loc}</loc><lastmod>${today}</lastmod><priority>${u.pri}</priority></url>`).join('\n') +
    `\n</urlset>\n`,
);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`SEO: ${urls.length} pages + sitemap.xml written for ${SITE}`);
