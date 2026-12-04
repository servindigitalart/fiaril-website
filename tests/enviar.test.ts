// Run: node tests/enviar.test.ts  (Node ≥ 22.18 strips TypeScript types natively)
// The form endpoint against a fake Resend: no network, no real e-mail.
import assert from 'node:assert/strict';
import { handle, DESTINOS, type Envio } from '../netlify/functions/enviar.ts';

const env = { RESEND_API_KEY: 're_test', MAIL_FROM: 'FIARIL Orthopedics <formularios@example.test>' };
let sent: { e: Envio; key: string }[] = [];
let fail: string | null = null;
const send = async (e: Envio, key: string) => { if (fail) return { error: { name: fail, statusCode: 500 } }; sent.push({ e, key }); return { id: 'email_1' }; };
let n = 0;
const clave = () => `${(++n).toString(16).padStart(8, '0')}-aaaa-4bbb-8ccc-dddddddddddd`;

function post(fields: Record<string, string | File>, opts: { accept?: string; ip?: string } = {}) {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ tiempo: '9000', clave: clave(), 'sitio-web': '', ...fields })) fd.append(k, v);
  const req = new Request('https://fiaril-orthopedics.netlify.app/api/enviar', { method: 'POST', body: fd, headers: { accept: opts.accept ?? 'application/json' } });
  return handle(req, { send, env, ip: opts.ip ?? `10.0.0.${n % 250}`, now: () => new Date('2026-12-03T18:30:00Z') });
}
const body = async (r: Response) => r.json() as Promise<{ ok: boolean; code: string; folio?: string; fields?: Record<string, string> }>;

const cot = { formulario: 'cotizacion', interes: 'implantes', mensaje: 'Placas LCP <script>alert(1)</script>', producto: 'Placas LCP de titanio', producto_slug: 'placas-lcp-titanio',
  nombre: 'Ana Ruiz', institucion: 'Hospital General', perfil: 'compras', email: 'ana@hospital.mx', telefono: '+52 461 000 0000', privacidad: 'si' };

// 1. a valid quote: one e-mail, To the lead, Cc the team, Reply-To the person, escaped HTML, success only after Resend
sent = [];
let r = await post(cot); let b = await body(r);
assert.equal(r.status, 200); assert.equal(b.ok, true); assert.match(b.folio!, /^COT-261203-[0-9A-F]{6}$/);
assert.equal(sent.length, 1);
assert.deepEqual(sent[0].e.to, [DESTINOS.cotizacion.to]); assert.deepEqual(sent[0].e.cc, DESTINOS.cotizacion.cc);
assert.equal(sent[0].e.to[0], 'ecolunga@fiarilorthopedics.com.mx');
assert.deepEqual(sent[0].e.cc, ['emedrano@fiarilorthopedics.com.mx', 'iperez@fiarilorthopedics.com.mx']);
assert.equal(sent[0].e.replyTo, 'ana@hospital.mx');
assert.equal(sent[0].e.subject, '[FIARIL] Nueva solicitud de cotización — Ana Ruiz');
assert.ok(!sent[0].e.html.includes('<script>alert')); assert.ok(sent[0].e.html.includes('&lt;script&gt;'));
assert.ok(sent[0].e.html.includes('Compras o abastecimiento') && sent[0].e.text.includes('Placas LCP de titanio · ref. placas-lcp-titanio'));
assert.ok(sent[0].e.text.includes(b.folio!)); assert.match(sent[0].key, /^cotizacion-/);
assert.equal(sent[0].e.from, env.MAIL_FROM); assert.equal(sent[0].e.attachments, undefined);

// 2. validation: required, e-mail format, unknown option, too long, phone format
r = await post({ ...cot, nombre: '', email: 'ana@', interes: 'gratis', mensaje: 'x'.repeat(2001), telefono: 'llámame' }); b = await body(r);
assert.equal(r.status, 422);
assert.deepEqual(b.fields, { nombre: 'required', email: 'format', interes: 'format', mensaje: 'too-long', telefono: 'format' });
r = await post({ ...cot, privacidad: '' }); assert.equal((await body(r)).fields!.privacidad, 'required');
// optional fields may be empty
sent = []; r = await post({ ...cot, telefono: '', producto: '', producto_slug: '' }); assert.equal(r.status, 200); assert.equal(sent.length, 1);
r = await post({ ...cot, producto_slug: '../../etc' }); assert.equal((await body(r)).fields!.producto_slug, 'format');

// 3. header safety: line breaks in a single-line field collapse to spaces (subject stays one line)
sent = []; r = await post({ ...cot, nombre: 'Ana\r\nBcc: x@y.z' }); assert.equal(r.status, 200);
assert.equal(sent[0].e.subject, '[FIARIL] Nueva solicitud de cotización — Ana Bcc: x@y.z'); assert.ok(!/[\r\n]/.test(sent[0].e.subject));
r = await post({ ...cot, email: 'ana@hospital.mx, otro@x.com' }); assert.equal((await body(r)).fields!.email, 'format');

// 4. bots: honeypot → quiet 200, nothing sent; too fast → refused
sent = []; r = await post({ ...cot, 'sitio-web': 'http://spam' }); assert.equal(r.status, 200); assert.equal(sent.length, 0);
r = await post({ ...cot, tiempo: '800' }); assert.equal(r.status, 400); assert.equal((await body(r)).code, 'too-fast');
r = await post({ ...cot, clave: 'x' }); assert.equal(r.status, 400);
r = await post({ ...cot, formulario: 'otro' }); assert.equal(r.status, 400);

// 5. rate limit: the 9th post from one IP within 10 minutes is refused
for (let i = 0; i < 8; i++) await post(cot, { ip: '203.0.113.9' });
r = await post(cot, { ip: '203.0.113.9' }); assert.equal(r.status, 429); assert.equal((await body(r)).code, 'rate');

// 6. not configured: no key or no sender → 503, nothing sent, never a fake success
{
  const fd = new FormData(); for (const [k, v] of Object.entries({ ...cot, tiempo: '9000', clave: clave() })) fd.append(k, v);
  const res = await handle(new Request('https://x/api/enviar', { method: 'POST', body: fd, headers: { accept: 'application/json' } }), { send, env: { MAIL_FROM: 'a@b.c' } });
  assert.equal(res.status, 503); assert.equal((await res.json()).code, 'unavailable');
}

// 7. provider errors: 502; an in-flight duplicate: 409 busy
fail = 'validation_error'; r = await post(cot); assert.equal(r.status, 502); assert.equal((await body(r)).code, 'provider');
fail = 'concurrent_idempotent_requests'; r = await post(cot); assert.equal(r.status, 409); fail = null;

// 8. careers: the PDF is checked by content, attached under a safe name; non-PDF, oversize and active PDFs refused
const pdf = (s: string, name = 'mi cv.pdf') => new File([s], name, { type: 'application/pdf' });
const cand = { formulario: 'candidatura', nombre: 'Luis Pérez Núñez', email: 'luis@correo.com', area: 'Ventas técnicas', mensaje: 'Hola', privacidad: 'si' };
sent = []; r = await post({ ...cand, cv: pdf('%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\n%%EOF', '../../etc/passwd.pdf') }); b = await body(r);
assert.equal(r.status, 200); assert.match(b.folio!, /^EMP-/);
assert.equal(sent[0].e.to[0], 'emedrano@fiarilorthopedics.com.mx'); assert.deepEqual(sent[0].e.cc, ['iperez@fiarilorthopedics.com.mx']);
assert.equal(sent[0].e.subject, '[FIARIL] Nueva solicitud de empleo — Luis Pérez Núñez');
assert.match(sent[0].e.attachments![0].filename, /^CV-Luis-Perez-Nunez-EMP-261203-[0-9A-F]{6}\.pdf$/);
r = await post({ ...cand, cv: pdf('MZ\x90\x00 not a pdf', 'cv.pdf') }); assert.equal((await body(r)).fields!.cv, 'type');
r = await post({ ...cand, cv: pdf('%PDF-1.4', 'cv.exe') }); assert.equal((await body(r)).fields!.cv, 'type');
r = await post({ ...cand, cv: pdf('%PDF-1.4 /OpenAction << /S /JavaScript /JS (app.alert(1)) >>') }); assert.equal((await body(r)).fields!.cv, 'unsafe');
r = await post({ ...cand, cv: pdf('%PDF-1.4' + ' '.repeat(4 * 1048576)) }); assert.equal((await body(r)).fields!.cv, 'size');
r = await post({ ...cand }); assert.equal((await body(r)).fields!.cv, 'required');

// 9. contact and privacy routing
sent = []; r = await post({ formulario: 'contacto', nombre: 'Eva', email: 'eva@x.mx', motivo: 'productos', mensaje: 'Hola', privacidad: 'si' });
assert.equal(r.status, 200); assert.equal(sent[0].e.to[0], 'emedrano@fiarilorthopedics.com.mx'); assert.deepEqual(sent[0].e.cc, ['iperez@fiarilorthopedics.com.mx']);
assert.equal(sent[0].e.subject, '[FIARIL] Nuevo mensaje de contacto — Eva');
sent = []; r = await post({ formulario: 'privacidad', nombre: 'Eva', email: 'eva@x.mx', derecho: 'cancelacion', mensaje: 'Borren mis datos', privacidad: 'si' }); b = await body(r);
assert.equal(r.status, 200); assert.match(b.folio!, /^ARCO-/);
assert.deepEqual(sent[0].e.to, ['ecolunga@fiarilorthopedics.com.mx']); assert.equal(sent[0].e.cc, undefined);
assert.equal(sent[0].e.subject, '[FIARIL] Solicitud de privacidad — Cancelación');
assert.ok(sent[0].e.text.includes('20 días hábiles'));

// 10. no-JavaScript posts get a page, not JSON; other methods are refused
r = await post(cot, { accept: 'text/html' }); assert.match(r.headers.get('content-type')!, /text\/html/); assert.ok((await r.text()).includes('Solicitud enviada'));
assert.equal((await handle(new Request('https://x/api/enviar'), { send, env })).status, 405);

console.log('enviar: all checks passed');
