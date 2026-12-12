// node tests/consent.test.ts (after `npm run build` for the dist/ part)
// Consent + GA4 (D-076), without a browser: src/scripts/consent.ts takes window/document as arguments, so a fake
// cookie jar, <head> and MutationObserver are enough. The real-browser run is docs/seo/herramientas/ga4-e2e.mjs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { GA_ID, COOKIE, VERSION, readChoice, apply, start, watchForms, cleanUrl, cleanReferrer, eventFor } from '../src/scripts/consent.ts';

const PROD = 'https://fiarilorthopedics.com.mx';

// ---------- fakes ----------
function env(href: string, cookies: Record<string, string> = {}) {
  const jar = new Map(Object.entries(cookies));
  const scripts: { src: string; async: boolean }[] = [];
  const u = new URL(href);
  const doc = {
    referrer: '',
    get cookie() { return [...jar].map(([k, v]) => `${k}=${v}`).join('; '); },
    set cookie(s: string) {
      const [pair, ...attrs] = s.split(/;\s*/);
      const i = pair.indexOf('=');
      if (attrs.includes('max-age=0')) jar.delete(pair.slice(0, i)); else jar.set(pair.slice(0, i), pair.slice(i + 1));
    },
    createElement: () => ({ src: '', async: false }),
    head: { appendChild: (s: { src: string; async: boolean }) => scripts.push(s) },
  };
  const win: any = { location: { href: u.href, hostname: u.hostname, pathname: u.pathname, protocol: u.protocol } };
  return { win, doc: doc as unknown as Document, jar, scripts, events: () => (win.dataLayer ?? []).map((a: IArguments) => [...a]).filter((a: unknown[]) => a[0] === 'event') };
}
const granted = { [COOKIE]: `v${VERSION}.granted` };
const denied = { [COOKIE]: `v${VERSION}.denied` };

class FakeObserver {
  static all: FakeObserver[] = [];
  cb: () => void;
  constructor(cb: () => void) { this.cb = cb; FakeObserver.all.push(this); }
  observe() {}
  fire() { this.cb(); }
}
function page(tipo: string) {
  const sent = { hidden: true };
  const box = { querySelector: (sel: string) => (sel === '[data-sent]' ? sent : { dataset: { form: tipo } }) };
  FakeObserver.all = [];
  return { root: { querySelectorAll: () => [box] } as unknown as ParentNode, sent, obs: () => FakeObserver.all[0] };
}
const watch = (e: ReturnType<typeof env>, root: ParentNode) => watchForms(root, e.win, FakeObserver as unknown as typeof MutationObserver);

// ---------- 1–3: loading ----------
{ const e = env(PROD + '/'); assert.equal(start(e.win, e.doc), null); assert.equal(e.scripts.length, 0); assert.equal(e.win.gtag, undefined); }
{ const e = env(PROD + '/', denied); assert.equal(start(e.win, e.doc), 'denied'); assert.equal(e.scripts.length, 0); assert.equal(e.win.gtag, undefined); }
{
  const e = env(PROD + '/catalogo/', granted);
  assert.equal(start(e.win, e.doc), 'granted');
  apply(e.win, e.doc, 'granted'); start(e.win, e.doc); // accepting again on the same page must not add a second tag
  assert.equal(e.scripts.length, 1);
  assert.equal(e.scripts[0].src, `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`);
  assert.ok(e.scripts[0].async);
  const config = e.win.dataLayer.map((a: IArguments) => [...a]).filter((a: unknown[]) => a[0] === 'config');
  assert.equal(config.length, 1);
  assert.deepEqual(config[0][2], { allow_google_signals: false, allow_ad_personalization_signals: false, page_location: PROD + '/catalogo/', page_referrer: '' });
  const consent = e.win.dataLayer.map((a: IArguments) => [...a]).find((a: unknown[]) => a[0] === 'consent');
  assert.deepEqual(consent[2], { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
}
// malformed or older-version cookies are no decision
assert.equal(readChoice(`${COOKIE}=v0.granted`), null);
assert.equal(readChoice(`${COOKIE}=granted`), null);
assert.equal(readChoice(`x${COOKIE}=v${VERSION}.granted`), null);
assert.equal(readChoice(`a=1; ${COOKIE}=v${VERSION}.denied; b=2`), 'denied');

// ---------- 4–5: withdrawing and changing ----------
{
  const e = env(PROD + '/contacto/');
  apply(e.win, e.doc, 'granted');
  assert.equal(e.jar.get(COOKIE), `v${VERSION}.granted`);
  assert.equal(e.scripts.length, 1);
  e.jar.set('_ga', 'GA1.1.123.456'); e.jar.set(`_ga_${GA_ID.slice(2)}`, 'GS1.1.x'); e.jar.set('otra', '1'); // as gtag.js would
  const p = page('contacto'); watch(e, p.root);
  apply(e.win, e.doc, 'denied');
  assert.equal(e.jar.get(COOKIE), `v${VERSION}.denied`);
  assert.equal(e.win[`ga-disable-${GA_ID}`], true, 'gtag opt-out flag set');
  assert.deepEqual([...e.jar.keys()].sort(), [COOKIE, 'otra'], 'only our _ga cookies are deleted');
  p.sent.hidden = false; p.obs().fire();
  assert.equal(e.events().length, 0, 'no event after withdrawal');
  // accepting again resumes without a second tag
  apply(e.win, e.doc, 'granted');
  assert.equal(e.win[`ga-disable-${GA_ID}`], false);
  assert.equal(e.scripts.length, 1);
  p.sent.hidden = true; p.obs().fire(); p.sent.hidden = false; p.obs().fire();
  assert.equal(e.events().length, 1);
}

// ---------- 6–7: never outside production ----------
for (const href of [PROD + '/lab/', PROD + '/lab/f03-living-anatomy/', 'https://deploy-preview-2--fiaril.netlify.app/', 'https://main--fiaril.netlify.app/', 'http://localhost:4321/', 'http://127.0.0.1:4321/', 'https://www.fiarilorthopedics.com.mx/']) {
  const e = env(href, granted);
  start(e.win, e.doc); apply(e.win, e.doc, 'granted');
  assert.equal(e.scripts.length, 0, href); assert.equal(e.win.gtag, undefined, href);
  assert.equal(e.jar.get(COOKIE), `v${VERSION}.granted`, 'the choice is still saved'); // banner behaves the same in staging
}

// ---------- 8–9: events only on a confirmed send, once ----------
{
  const e = env(PROD + '/cotizacion/', granted); start(e.win, e.doc);
  const p = page('cotizacion'); watch(e, p.root);
  p.obs().fire(); // e.g. failed validation / server error: the panel stays hidden
  assert.equal(e.events().length, 0, 'failed send: no conversion');
  p.sent.hidden = false; p.obs().fire(); p.obs().fire(); // shown, plus a repeated notification
  assert.deepEqual(e.events(), [['event', 'generate_lead', { form_type: 'cotizacion' }]]);
  p.sent.hidden = true; p.obs().fire(); p.sent.hidden = false; p.obs().fire(); // "send another" + a second real send
  assert.equal(e.events().length, 2);
}
{ // no consent: the panel shows, nothing is sent
  const e = env(PROD + '/contacto/'); start(e.win, e.doc);
  const p = page('contacto'); watch(e, p.root); p.sent.hidden = false; p.obs().fire();
  assert.equal(e.events().length, 0); assert.equal(e.win.dataLayer, undefined);
}
assert.deepEqual(eventFor('contacto'), ['generate_lead', { form_type: 'contacto' }]);
assert.deepEqual(eventFor('candidatura'), ['form_success', { form_type: 'candidatura' }]);
assert.deepEqual(eventFor('privacidad'), ['form_success', { form_type: 'privacidad' }]);
assert.equal(eventFor('otro'), null); assert.equal(eventFor(undefined), null);

// ---------- 10: nothing personal leaves in URLs or events ----------
assert.equal(cleanUrl(PROD + '/cotizacion/?producto=pfna-femur-titanio&interes=implantes#form'), PROD + '/cotizacion/?interes=implantes');
assert.equal(cleanUrl(PROD + '/contacto/?email=ana%40example.com&tel=5555555555&nombre=Ana&q=dolor+de+rodilla'), PROD + '/contacto/');
assert.equal(cleanUrl(PROD + '/catalogo/?material=titanio&material=oro'), PROD + '/catalogo/?material=titanio');
assert.equal(cleanUrl(PROD + '/?utm_source=newsletter&utm_medium=email&utm_campaign=lanzamiento-2027&gclid=abc'), PROD + '/?utm_source=newsletter&utm_medium=email&utm_campaign=lanzamiento-2027');
assert.equal(cleanUrl(PROD + '/?utm_source=ana%40example.com&utm_campaign=hola%20mundo&interes=__proto__'), PROD + '/');
assert.equal(cleanReferrer(PROD + '/catalogo/x/?producto=y#z', 'fiarilorthopedics.com.mx'), PROD + '/catalogo/x/');
assert.equal(cleanReferrer('https://mail.example.com/inbox/ana@example.com?id=9', 'fiarilorthopedics.com.mx'), 'https://mail.example.com/');
assert.equal(cleanReferrer('', 'fiarilorthopedics.com.mx'), '');
assert.equal(cleanReferrer('not a url', 'fiarilorthopedics.com.mx'), '');
{ // every value pushed to the dataLayer through a full session with personal data in the URL and on the page
  const e = env(PROD + '/contacto/?email=ana%40example.com&telefono=5512345678&folio=CON-123456-ABCDEF', granted);
  e.doc.referrer = 'https://mail.example.com/u/ana@example.com';
  start(e.win, e.doc);
  for (const t of ['cotizacion', 'contacto', 'candidatura', 'privacidad']) { const p = page(t); watch(e, p.root); p.sent.hidden = false; p.obs().fire(); }
  const all = JSON.stringify(e.win.dataLayer.map((a: IArguments) => [...a]));
  assert.doesNotMatch(all, /@|example\.com\/u|5512345678|CON-|folio|telefono|email=/i);
  for (const [, , params] of e.events()) assert.deepEqual(Object.keys(params), ['form_type']);
}

// ---------- built site ----------
const dist = path.join(import.meta.dirname, '..', 'dist');
if (fs.existsSync(dist)) {
  const pages: string[] = [];
  const walk = (d: string) => fs.readdirSync(d, { withFileTypes: true }).forEach((x) => {
    const p = path.join(d, x.name); if (x.isDirectory()) walk(p); else if (p.endsWith('.html')) pages.push(p);
  });
  walk(dist);
  for (const p of pages) {
    const h = fs.readFileSync(p, 'utf8'), rel = path.relative(dist, p);
    // the loader code (with the gtag.js URL as a string) ships inline; a <script src> to Google never does
    assert.doesNotMatch(h, /<script[^>]*\ssrc="[^"]*(googletagmanager|google-analytics)/, `${rel}: no static Google tag`);
    const banners = (h.match(/<section[^>]*data-consent-banner hidden/g) || []).length;
    if (rel.startsWith('lab/')) {
      assert.equal(banners, 0, `${rel}: no banner in the Lab`);
      assert.ok(!h.includes(GA_ID), `${rel}: no Measurement ID in the Lab`);
    } else {
      assert.equal(banners, 1, `${rel}: exactly one banner, hidden until the script decides`);
      assert.equal(h.split(GA_ID).length - 1 <= 2, true, `${rel}: the ID appears only in the consent code`);
      assert.match(h, /data-consent-open hidden[^>]*>Configurar cookies</, `${rel}: footer link`);
    }
  }
  console.log(`consent: ${pages.length} built pages checked`);
}
console.log('consent.test: ok');
