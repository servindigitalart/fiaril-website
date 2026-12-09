// Run after `npm run build`: node tests/seo.test.ts
// Checks the built site (dist/) for the SEO rules of docs/seo/02-technical-audit.md:
// - only /lab/* and the 404 carry noindex; every other page has a self canonical on the official domain
// - the sitemap lists exactly the indexable canonicals, robots.txt allows crawling and points to it
// - nothing points to netlify.app; the home's Organization has only the authorised fields
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://fiarilorthopedics.com.mx';
const dist = path.join(import.meta.dirname, '..', 'dist');
assert.ok(fs.existsSync(dist), 'run `npm run build` first');

const pages: string[] = [];
const walk = (d: string) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
  const p = path.join(d, e.name);
  if (e.isDirectory()) walk(p); else if (p.endsWith('.html')) pages.push(p);
});
walk(dist);

const indexable = new Set<string>();
for (const f of pages) {
  const html = fs.readFileSync(f, 'utf8');
  const url = '/' + path.relative(dist, f).split(path.sep).join('/').replace(/index\.html$/, '');
  const noindex = /<meta name="robots" content="noindex"/.test(html);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const hidden = url.startsWith('/lab/') || url === '/404.html';
  assert.ok(!html.includes('netlify.app'), `${url}: mentions netlify.app`);
  if (hidden) {
    assert.ok(noindex, `${url}: must be noindex`);
    assert.equal(canonical, undefined, `${url}: noindex page must not have a canonical`);
    assert.ok(!/og:url|application\/ld\+json/.test(html), `${url}: noindex page must not have og:url or JSON-LD`);
  } else {
    assert.ok(!noindex, `${url}: must NOT be noindex`);
    assert.equal(canonical, SITE + url, `${url}: canonical must be itself on the official domain`);
    assert.match(html, /<title>[^<]+<\/title>/, `${url}: title`);
    assert.match(html, /<meta name="description" content="[^"]+"/, `${url}: description`);
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${url}: exactly one h1`);
    indexable.add(SITE + url);
  }
}
assert.equal(indexable.size, 35, 'indexable pages: 7 institutional + catalogue hub + 6 families + 21 systems');

// sitemap: an index pointing to one or more sitemaps whose <loc> set equals the indexable canonicals
const locs = (xml: string) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const index = fs.readFileSync(path.join(dist, 'sitemap-index.xml'), 'utf8');
const listed = locs(index).flatMap((u) => {
  assert.ok(u.startsWith(SITE + '/'), `sitemap index entry on the official domain: ${u}`);
  return locs(fs.readFileSync(path.join(dist, new URL(u).pathname), 'utf8'));
});
assert.equal(listed.length, new Set(listed).size, 'sitemap: no duplicates');
assert.deepEqual([...listed].sort(), [...indexable].sort(), 'sitemap = indexable canonicals');

// robots.txt: crawling allowed, nothing disallowed, sitemap declared
const robots = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
assert.match(robots, /^User-agent: \*$/m);
assert.ok(!/^Disallow:\s*\S/m.test(robots), 'robots.txt must not disallow anything (noindex must stay readable)');
assert.match(robots, new RegExp(`^Sitemap: ${SITE}/sitemap-index.xml$`, 'm'));

// home: Organization with exactly the authorised fields
const home = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const ld = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]);
assert.deepEqual(Object.keys(ld).sort(), ['@context', '@type', 'logo', 'name', 'url']);
assert.equal(ld['@type'], 'Organization');
assert.equal(ld.name, 'FIARIL Orthopedics');
assert.equal(ld.url, SITE + '/');
assert.ok(ld.logo.startsWith(SITE + '/_astro/logo-fiaril-full.') && fs.existsSync(path.join(dist, new URL(ld.logo).pathname)), 'logo is the official file, served');

console.log(`seo: all checks passed (${pages.length} pages, ${indexable.size} indexable, sitemap ${listed.length} URLs)`);
