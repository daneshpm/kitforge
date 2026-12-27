// Tell Bing/Yahoo/DuckDuckGo (via IndexNow) about every URL in the live sitemap.
// Run AFTER a deploy:  npm run indexnow     (override with SITE_URL=...)
const SITE = (process.env.SITE_URL || 'https://kitforge.nirmaansolutions.in').replace(/\/$/, '');
const KEY = 'a0e063db2e1b03fbb770c67d6632c77a';
const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urlList.length) throw new Error('No URLs found in sitemap');
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: submitted ${urlList.length} URLs -> HTTP ${res.status}`);
