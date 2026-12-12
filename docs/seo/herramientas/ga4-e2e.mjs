// Real-browser check of consent + GA4 (D-076). Nothing reaches Google and no e-mail is sent:
// - e2e-server.ts serves dist/ and runs the REAL /api/enviar handler with a MOCK Resend sender;
// - Chrome resolves fiarilorthopedics.com.mx to that local server, so the production-only code path runs;
// - every request to googletagmanager.com / google-analytics.com is intercepted, recorded and answered with an
//   empty stub (the real gtag.js is never downloaded; its own cookie handling is verified later in DebugView).
// Run: npm run build && node docs/seo/herramientas/e2e-server.ts "$PWD" /tmp/cap.json &
//      PW=/path/to/node_modules/playwright-core node docs/seo/herramientas/ga4-e2e.mjs
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PW ? `${process.env.PW}/index.mjs` : 'playwright-core');
const PROD = 'http://fiarilorthopedics.com.mx', LOCAL = 'http://127.0.0.1:4399', ID = 'G-BFECWFP7KC';
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--host-resolver-rules=MAP fiarilorthopedics.com.mx 127.0.0.1:4399', '--disable-features=HttpsUpgrades',
    // production is HTTPS; over the local http mapping forms.ts needs a secure context for crypto.randomUUID
    '--unsafely-treat-insecure-origin-as-secure=http://fiarilorthopedics.com.mx'],
});
const results = [];
const run = async (name, fn) => { try { await fn(); results.push('PASS ' + name); } catch (e) { results.push('FAIL ' + name + ': ' + e.message.split('\n')[0]); } };

async function session() {
  const ctx = await browser.newContext();
  const google = [];
  await ctx.route(/googletagmanager\.com|google-analytics\.com/, (r) => { google.push(r.request().url()); r.fulfill({ status: 200, contentType: 'text/javascript', body: '/* stub */' }); });
  const page = await ctx.newPage();
  const dl = () => page.evaluate(() => JSON.stringify((window.dataLayer || []).map((a) => [...a])));
  const events = async () => JSON.parse(await dl()).filter((a) => a[0] === 'event');
  const cookies = async () => Object.fromEntries((await ctx.cookies()).map((c) => [c.name, c.value]));
  return { ctx, page, google, dl, events, cookies };
}
const grant = (s) => s.ctx.addCookies([{ name: 'fiaril_consent', value: 'v1.granted', url: PROD }]);
async function fill(page, sel, fields) {
  for (const [n, v] of Object.entries(fields)) {
    const el = page.locator(`${sel} [name="${n}"]`).first(); const t = await el.getAttribute('type');
    if (t === 'radio') await page.check(`${sel} input[name="${n}"][value="${v}"]`, { force: true });
    else if (t === 'checkbox') await page.check(`${sel} [name="${n}"]`, { force: true });
    else await el.fill(v);
  }
}
async function send(page, sel) {
  await page.waitForTimeout(3300); // the forms reject sends faster than 3 s
  await page.click(`${sel} button[type=submit]`);
  await page.waitForSelector('[data-sent]:not([hidden]), [data-status][data-state="error"], [data-status][data-state="invalid"]', { timeout: 15000 });
  await page.waitForTimeout(200);
}
const contacto = { nombre: 'Ana Prueba', email: 'ana.prueba@example.com', motivo: 'informacion', mensaje: 'Mensaje con dato clínico ficticio: fractura de fémur', privacidad: 'si' };

await fetch(LOCAL + '/__mode?fail=0');

await run('1. sin decisión: banner visible, GA4 no carga, sin cookies', async () => {
  const s = await session(); await s.page.goto(PROD + '/');
  assert.ok(await s.page.isVisible('[data-consent-banner]'));
  await s.page.waitForTimeout(500);
  assert.deepEqual(s.google, []); assert.equal(await s.dl(), '[]'); assert.deepEqual(await s.cookies(), {});
  await s.ctx.close();
});

await run('1b. el banner no tapa el campo enfocado con teclado (WCAG 2.4.11)', async () => {
  const s = await session(); await s.page.goto(PROD + '/contacto/');
  const banner = await s.page.locator('[data-consent-banner]').boundingBox();
  const hidden = [];
  for (let i = 0; i < 40; i++) {
    await s.page.keyboard.press('Tab');
    const r = await s.page.evaluate(() => { const e = document.activeElement; if (e.closest('[data-consent-banner]') || !e.offsetParent) return null; const b = e.getBoundingClientRect(); return { n: e.name || e.textContent.trim().slice(0, 25), bottom: b.bottom }; });
    if (r && r.top >= banner.y) hidden.push(r.n); // entirely hidden (WCAG 2.4.11 AA); partly visible is allowed
  }
  assert.deepEqual(hidden, [], 'focused element entirely under the banner');
  // the banner comes first in the tab order, right after the skip link
  await s.page.goto(PROD + '/contacto/'); await s.page.keyboard.press('Tab'); await s.page.keyboard.press('Tab');
  assert.ok(await s.page.evaluate(() => !!document.activeElement.closest('[data-consent-banner]')));
  await s.ctx.close();
});

await run('2. rechazo: GA4 no carga, ni al recargar ni al navegar', async () => {
  const s = await session(); await s.page.goto(PROD + '/');
  await s.page.click('[data-consent="denied"]');
  assert.ok(!(await s.page.isVisible('[data-consent-banner]')));
  assert.equal((await s.cookies()).fiaril_consent, 'v1.denied');
  await s.page.reload(); await s.page.goto(PROD + '/catalogo/'); await s.page.waitForTimeout(500);
  assert.ok(!(await s.page.isVisible('[data-consent-banner]')), 'banner not shown again');
  assert.deepEqual(s.google, []);
  await s.ctx.close();
});

await run('3. aceptación: GA4 carga una sola vez por página', async () => {
  const s = await session(); await s.page.goto(PROD + '/catalogo/?material=titanio&producto=x&email=a%40b.mx');
  await s.page.click('[data-consent="granted"]');
  await s.page.waitForTimeout(300);
  assert.equal(s.google.length, 1); assert.match(s.google[0], new RegExp(`gtag/js\\?id=${ID}$`));
  assert.equal(await s.page.locator('script[src*="googletagmanager"]').count(), 1);
  const cfg = JSON.parse(await s.dl()).find((a) => a[0] === 'config');
  assert.equal(cfg[2].page_location, PROD + '/catalogo/?material=titanio');
  assert.equal(cfg[2].allow_google_signals, false);
  await s.page.goto(PROD + '/contacto/'); await s.page.waitForTimeout(300);
  assert.equal(s.google.length, 2, 'one load on the next page');
  assert.equal(await s.page.locator('script[src*="googletagmanager"]').count(), 1);
  assert.ok(!(await s.page.isVisible('[data-consent-banner]')));
  await s.ctx.close();
});

await run('4–5. centro de preferencias: teclado, Esc no guarda, retirar detiene y borra _ga', async () => {
  const s = await session(); await grant(s);
  await s.ctx.addCookies([{ name: '_ga', value: 'GA1.1.1.1', url: PROD }, { name: '_ga_BFECWFP7KC', value: 'GS1.1.x', url: PROD }]);
  await s.page.goto(PROD + '/contacto/'); await s.page.waitForTimeout(300);
  assert.equal(s.google.length, 1);
  const open = s.page.locator('footer [data-consent-open]');
  await open.focus(); await s.page.keyboard.press('Enter');
  assert.ok(await s.page.isVisible('[data-consent-dialog]'));
  assert.ok(await s.page.isChecked('[data-consent-analytics]'), 'switch reflects the saved choice');
  assert.ok(await s.page.evaluate(() => document.querySelector('[data-consent-dialog]').contains(document.activeElement)), 'focus moves into the dialog');
  await s.page.uncheck('[data-consent-analytics]'); await s.page.keyboard.press('Escape');
  assert.equal((await s.cookies()).fiaril_consent, 'v1.granted', 'Esc does not save');
  await open.click(); await s.page.uncheck('[data-consent-analytics]');
  await Promise.all([s.page.waitForEvent('load'), s.page.click('button[value="save"]')]); // clean form: the page reloads
  const c = await s.cookies();
  assert.equal(c.fiaril_consent, 'v1.denied'); assert.equal(c._ga, undefined); assert.equal(c._ga_BFECWFP7KC, undefined);
  assert.equal(await s.page.evaluate(() => typeof window.gtag), 'undefined', 'after the reload gtag.js is gone');
  assert.equal(s.google.length, 1);
  await fill(s.page, 'form[data-form=contacto]', contacto); await send(s.page, 'form[data-form=contacto]');
  assert.ok(await s.page.isVisible('[data-sent]'), 'the form still works');
  assert.deepEqual(await s.events(), [], 'no event after withdrawal');
  await s.page.reload(); await s.page.waitForTimeout(300);
  assert.equal(s.google.length, 1, 'no load after withdrawal');
  // and back on
  await open.click(); await s.page.check('[data-consent-analytics]'); await s.page.click('button[value="save"]'); await s.page.waitForTimeout(300);
  assert.equal(s.google.length, 2); assert.equal((await s.cookies()).fiaril_consent, 'v1.granted');
  await s.ctx.close();
});

await run('3b. 404: la ruta tecleada no llega a Analytics; referrer solo origen', async () => {
  const s = await session(); await grant(s);
  await s.page.goto(PROD + '/contacto/ana.prueba@example.com/5512345678/?utm_source=5512345678'); await s.page.waitForTimeout(300);
  assert.match(await s.page.title(), /no encontrada/);
  const cfg = JSON.parse(await s.dl()).find((a) => a[0] === 'config');
  assert.equal(cfg[2].page_location, PROD + '/404/');
  await s.page.click('main a[href="/"]'); await s.page.waitForLoadState(); await s.page.waitForTimeout(300);
  assert.equal(await s.page.evaluate(() => document.referrer), PROD + '/');
  const all = await s.dl();
  for (const bad of ['ana.prueba', 'example.com', '5512345678']) assert.ok(!all.includes(bad), `dataLayer contains "${bad}"`);
  await s.ctx.close();
});

await run('5b. retirar con un formulario a medio llenar: no recarga ni pierde datos; deja de medir', async () => {
  const s = await session(); await grant(s); await s.page.goto(PROD + '/contacto/'); await s.page.waitForTimeout(300);
  await s.page.fill('form[data-form=contacto] [name=nombre]', 'Ana Prueba');
  let reloaded = false; s.page.on('load', () => { reloaded = true; });
  await s.page.click('footer [data-consent-open]'); await s.page.uncheck('[data-consent-analytics]'); await s.page.click('button[value="save"]');
  await s.page.waitForTimeout(800);
  assert.equal(reloaded, false); assert.equal(await s.page.inputValue('[name=nombre]'), 'Ana Prueba');
  assert.equal(await s.page.evaluate((id) => window[`ga-disable-${id}`], ID), true);
  await fill(s.page, 'form[data-form=contacto]', { ...contacto, nombre: 'Ana Prueba' }); await send(s.page, 'form[data-form=contacto]');
  assert.deepEqual(await s.events(), []);
  await s.ctx.close();
});

await run('6. /lab/ nunca carga GA4 ni muestra banner', async () => {
  const s = await session(); await grant(s);
  for (const p of ['/lab/', '/lab/f01-dot-field/']) { await s.page.goto(PROD + p); await s.page.waitForTimeout(400); }
  assert.deepEqual(s.google, []); assert.equal(await s.page.locator('[data-consent-banner]').count(), 0);
  assert.ok(!(await s.page.isVisible('footer [data-consent-open]')));
  await s.ctx.close();
});

await run('7. otro host (equivale a Deploy Preview / local): banner funciona, GA4 no carga', async () => {
  const s = await session(); await s.page.goto(LOCAL + '/');
  assert.ok(await s.page.isVisible('[data-consent-banner]'));
  await s.page.click('[data-consent="granted"]'); await s.page.goto(LOCAL + '/contacto/'); await s.page.waitForTimeout(400);
  assert.deepEqual(s.google, []); assert.equal(await s.dl(), '[]');
  await s.ctx.close();
});

await run('8. envíos fallidos (validación y error del servidor) no generan conversión', async () => {
  const s = await session(); await grant(s); await s.page.goto(PROD + '/contacto/');
  await s.page.click('form[data-form=contacto] button[type=submit]'); await s.page.waitForTimeout(300); // empty: invalid
  await fetch(LOCAL + '/__mode?fail=1');
  await fill(s.page, 'form[data-form=contacto]', contacto); await send(s.page, 'form[data-form=contacto]');
  await fetch(LOCAL + '/__mode?fail=0');
  assert.ok(!(await s.page.isVisible('[data-sent]')));
  assert.deepEqual(await s.events(), []);
  await s.ctx.close();
});

await run('9–10. éxito: un solo evento por envío, solo form_type, sin datos personales', async () => {
  const s = await session(); await grant(s);
  await s.page.goto(PROD + '/contacto/?email=ana.prueba%40example.com');
  await fill(s.page, 'form[data-form=contacto]', contacto); await send(s.page, 'form[data-form=contacto]');
  const folio = await s.page.textContent('[data-sent-folio]');
  assert.deepEqual(await s.events(), [['event', 'generate_lead', { form_type: 'contacto' }]]);
  await s.page.click('[data-again]'); await s.page.waitForTimeout(200);
  assert.equal((await s.events()).length, 1, '"send another" alone does not count');
  await s.page.goto(PROD + '/cotizacion/?producto=pfna-femur-titanio&interes=implantes');
  await fill(s.page, 'form[data-form=cotizacion]', { nombre: 'Ana Prueba', institucion: 'Hospital de prueba', perfil: 'compras', email: 'ana.prueba@example.com', telefono: '+52 55 1234 5678', privacidad: 'si' });
  await send(s.page, 'form[data-form=cotizacion]');
  assert.deepEqual(await s.events(), [['event', 'generate_lead', { form_type: 'cotizacion' }]]);
  const cfg = JSON.parse(await s.dl()).find((a) => a[0] === 'config');
  assert.equal(cfg[2].page_location, PROD + '/cotizacion/?interes=implantes');
  await s.page.goto(PROD + '/privacidad/derechos/');
  await fill(s.page, 'form[data-form=privacidad]', { nombre: 'Ana Prueba', email: 'ana.prueba@example.com', derecho: 'acceso', mensaje: 'Prueba', privacidad: 'si' });
  await send(s.page, 'form[data-form=privacidad]');
  assert.deepEqual(await s.events(), [['event', 'form_success', { form_type: 'privacidad' }]]);
  const all = await s.dl();
  for (const bad of ['ana.prueba', 'example.com', '1234 5678', 'Ana Prueba', 'Hospital', 'fémur', folio, 'pfna', 'ARCO-', 'COT-', 'CON-'])
    assert.ok(!all.includes(bad), `dataLayer contains "${bad}"`);
  await s.ctx.close();
});

console.log(results.join('\n')); await browser.close();
process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
