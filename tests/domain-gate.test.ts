// Run: node tests/domain-gate.test.ts
// The temporary domain gate (D-023) was removed at launch (commit f629d06). This guards the official domain
// against it coming back: a gate or a maintenance page would rewrite every page AND /api/enviar on
// fiarilorthopedics.com.mx, so no quote request could arrive. See docs/seo/02-technical-audit.md (T-01).
import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const exists = (p: string) => fs.existsSync(new URL(p, root));
const read = (p: string) => fs.readFileSync(new URL(p, root), 'utf8');

assert.ok(!exists('netlify/edge-functions/domain-gate.ts'), 'the domain gate must not come back');
assert.ok(!exists('src/pages/maintenance.astro'), 'no maintenance page'); // public/maintenance/ assets are inert leftovers
if (exists('netlify/edge-functions')) {
  for (const f of fs.readdirSync(new URL('netlify/edge-functions/', root))) {
    assert.ok(!/maintenance|rewrite\(/.test(read(`netlify/edge-functions/${f}`)), `edge function ${f} must not rewrite to a maintenance page`);
  }
}
assert.ok(!/maintenance/.test(read('netlify.toml')), 'netlify.toml must not redirect to a maintenance page');
assert.match(read('astro.config.mjs'), /site:\s*'https:\/\/fiarilorthopedics\.com\.mx'/, 'site is the official domain');
assert.match(read('src/layouts/Base.astro'), /const INDEXABLE = true;/, 'the site is indexable');
// the form endpoint stays where the pages post to
assert.match(read('netlify/functions/enviar.ts'), /path: '\/api\/enviar'/);
assert.match(read('src/scripts/forms.ts'), /const ENDPOINT = '\/api\/enviar';/);

console.log('domain-gate: all checks passed (no gate, official domain, indexable)');
