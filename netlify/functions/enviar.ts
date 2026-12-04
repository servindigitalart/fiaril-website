// POST /api/enviar: the one server endpoint for the four site forms (D-072). Validates against the shared form
// definitions, filters bots, then sends ONE e-mail through Resend: To the lead, Cc the rest of the team,
// Reply-To the person who wrote. Success is reported only when Resend accepts the message.
// Secrets: RESEND_API_KEY and MAIL_FROM live only in Netlify's environment variables (docs/17-correo-resend.md).
// Logs never contain personal data: form type, folio and outcome only.
import { FORMULARIOS, TIPOS, EMAIL, MIN_SECONDS, type Tipo } from '../../src/forms/definiciones.ts';
import { correo } from './lib/correo.ts';

/** Recipients (confirmed by FIARIL, brief of 2026-12-03). Server side only: never shipped to the browser. */
export const DESTINOS: Record<Tipo, { to: string; cc: string[] }> = {
  cotizacion: { to: 'ecolunga@fiarilorthopedics.com.mx', cc: ['emedrano@fiarilorthopedics.com.mx', 'iperez@fiarilorthopedics.com.mx'] },
  candidatura: { to: 'emedrano@fiarilorthopedics.com.mx', cc: ['iperez@fiarilorthopedics.com.mx'] },
  contacto: { to: 'emedrano@fiarilorthopedics.com.mx', cc: ['iperez@fiarilorthopedics.com.mx'] },
  privacidad: { to: 'ecolunga@fiarilorthopedics.com.mx', cc: [] },
};
const PREFIJO: Record<Tipo, string> = { cotizacion: 'COT', candidatura: 'EMP', contacto: 'CON', privacidad: 'ARCO' };
const MAX_BODY = 6 * 1048576; // Netlify's buffered request limit
// PDF features that can run code or carry other files: such a CV is refused (heuristic, see docs/17)
const PDF_RIESGO = /\/(JavaScript|JS|Launch|EmbeddedFile|RichMedia|XFA)\b/;

export interface Envio {
  from: string; to: string[]; cc?: string[]; replyTo: string; subject: string; html: string; text: string;
  attachments?: { filename: string; content: Buffer }[]; tags?: { name: string; value: string }[];
}
export type Sender = (e: Envio, idempotencyKey: string) => Promise<{ id?: string; error?: { name: string; statusCode?: number | null } }>;
export interface Deps { send?: Sender; env: Record<string, string | undefined>; now?: () => Date; ip?: string }

type Codigo = 'ok' | 'invalid' | 'too-fast' | 'too-large' | 'rate' | 'busy' | 'unavailable' | 'provider' | 'method';

// a per-instance backstop for Netlify's own rate limit (config below): 8 requests per IP in 10 minutes
const hits = new Map<string, number[]>();
function throttled(ip: string, now: number) {
  const a = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
  a.push(now); hits.set(ip, a);
  if (hits.size > 5000) hits.clear(); // ponytail: crude bound on memory; instances are short-lived anyway
  return a.length > 8;
}

const fecha = (d: Date) => new Intl.DateTimeFormat('es-MX', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Mexico_City' }).format(d) + ' (hora del centro de México)';
const ymd = (d: Date) => new Intl.DateTimeFormat('en-CA', { year: '2-digit', month: '2-digit', day: '2-digit', timeZone: 'America/Mexico_City' }).format(d).replace(/-/g, '');
const limpio = (s: string) => s.normalize('NFC').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'candidatura';

const MENSAJE: Record<Codigo, string> = {
  ok: 'Recibimos su solicitud.',
  invalid: 'Revise los campos marcados.',
  'too-fast': 'Espere unos segundos y vuelva a enviar.',
  'too-large': 'El envío supera el tamaño permitido.',
  rate: 'Recibimos demasiados envíos desde su conexión. Intente de nuevo en unos minutos.',
  busy: 'Su envío anterior todavía se está procesando. Intente de nuevo en unos segundos.',
  unavailable: 'El envío no está disponible en este momento. Sus datos no se enviaron.',
  provider: 'No pudimos enviar su solicitud. Sus datos no se enviaron; intente de nuevo.',
  method: 'Método no permitido.',
};

function reply(req: Request, status: number, body: { ok: boolean; code: Codigo; folio?: string | null; fields?: Record<string, string> }) {
  const headers = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
  if ((req.headers.get('accept') ?? '').includes('application/json')) {
    return new Response(JSON.stringify(body), { status, headers: { ...headers, 'content-type': 'application/json; charset=utf-8' } });
  }
  // without JavaScript the browser posts the form itself: answer with a plain page and a way back
  const back = (() => { try { const u = new URL(req.headers.get('referer') ?? '/', req.url); return u.origin === new URL(req.url).origin ? u.pathname : '/'; } catch { return '/'; } })();
  const html = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>FIARIL Orthopedics</title><body style="font-family:system-ui,sans-serif;max-width:36rem;margin:15vh auto;padding:0 1rem;color:#07253f"><h1 style="font-weight:400">${body.ok ? 'Solicitud enviada' : 'No se pudo enviar'}</h1><p>${MENSAJE[body.code]}${body.folio ? ` Folio: <strong>${body.folio}</strong>.` : ''}</p><p><a href="${back}">Volver</a></p></body></html>`;
  return new Response(html, { status, headers: { ...headers, 'content-type': 'text/html; charset=utf-8' } });
}

export async function handle(req: Request, deps: Deps): Promise<Response> {
  if (req.method !== 'POST') return reply(req, 405, { ok: false, code: 'method' });
  if (Number(req.headers.get('content-length') ?? 0) > MAX_BODY) return reply(req, 413, { ok: false, code: 'too-large' });
  if (!/^(multipart\/form-data|application\/x-www-form-urlencoded)/.test(req.headers.get('content-type') ?? '')) return reply(req, 415, { ok: false, code: 'invalid' });
  let data: FormData;
  try { data = await req.formData(); } catch { return reply(req, 400, { ok: false, code: 'invalid' }); }

  const now = deps.now?.() ?? new Date();
  const tipo = String(data.get('formulario') ?? '') as Tipo;
  if (!TIPOS.includes(tipo)) return reply(req, 400, { ok: false, code: 'invalid' });
  // honeypot: a person never sees this field; a bot that fills it gets a quiet 200 and nothing is sent
  if (String(data.get('sitio-web') ?? '') !== '') { console.info(JSON.stringify({ tipo, result: 'honeypot' })); return reply(req, 200, { ok: true, code: 'ok', folio: null }); }
  // time on the form, measured by the page (ms): faster than a person can type
  const elapsed = Number(data.get('tiempo') ?? 0);
  if (!Number.isFinite(elapsed) || elapsed < MIN_SECONDS * 1000) return reply(req, 400, { ok: false, code: 'too-fast' });
  if (deps.ip && throttled(deps.ip, now.getTime())) return reply(req, 429, { ok: false, code: 'rate' });
  const clave = String(data.get('clave') ?? '');
  if (!/^[A-Za-z0-9-]{16,64}$/.test(clave)) return reply(req, 400, { ok: false, code: 'invalid' });

  const fields: Record<string, string> = {}, v: Record<string, string> = {};
  let cv: { name: string; bytes: Uint8Array } | null = null;
  for (const c of FORMULARIOS[tipo]) {
    const raw = data.get(c.name);
    if (c.kind === 'file') {
      if (!(raw instanceof File) || raw.size === 0) { if (c.required) fields[c.name] = 'required'; continue; }
      if (raw.size > c.max!) { fields[c.name] = 'size'; continue; }
      if (!/\.pdf$/i.test(raw.name)) { fields[c.name] = 'type'; continue; }
      const bytes = new Uint8Array(await raw.arrayBuffer());
      const head = new TextDecoder('latin1').decode(bytes.subarray(0, 1024));
      if (!head.includes('%PDF-')) { fields[c.name] = 'type'; continue; } // the real format, not the extension or the browser's MIME
      if (PDF_RIESGO.test(new TextDecoder('latin1').decode(bytes))) { fields[c.name] = 'unsafe'; continue; }
      cv = { name: raw.name, bytes };
      continue;
    }
    if (c.kind === 'check') {
      const on = raw === 'si';
      if (c.required && !on) fields[c.name] = 'required';
      v[c.name] = on ? 'Sí' : 'No';
      continue;
    }
    let s = typeof raw === 'string' ? limpio(raw) : '';
    if (c.kind !== 'textarea') s = s.replace(/\s+/g, ' ');
    if (!s) { if (c.required) fields[c.name] = 'required'; continue; }
    if (c.max && s.length > c.max) fields[c.name] = 'too-long';
    else if (c.kind === 'email' && !EMAIL.test(s)) fields[c.name] = 'format';
    else if (c.pattern && !c.pattern.test(s)) fields[c.name] = 'format';
    else if (c.options && !c.options.some((o) => o.value === s)) fields[c.name] = 'format';
    else v[c.name] = s;
  }
  if (Object.keys(fields).length) return reply(req, 422, { ok: false, code: 'invalid', fields });

  const from = deps.env.MAIL_FROM, send = deps.env.RESEND_API_KEY ? deps.send : undefined;
  if (!from || !send) { console.error(JSON.stringify({ tipo, result: 'not-configured' })); return reply(req, 503, { ok: false, code: 'unavailable' }); }

  const folio = `${PREFIJO[tipo]}-${ymd(now)}-${clave.replace(/-/g, '').slice(0, 6).toUpperCase()}`;
  const dest = DESTINOS[tipo];
  const archivo = cv ? `CV-${slug(v.nombre)}-${folio}.pdf` : undefined; // never the uploaded file name: no paths, no tricks
  const mail = correo(tipo, v, { folio, fecha: fecha(now), archivo, replyTo: v.email, cc: dest.cc });
  let res: Awaited<ReturnType<Sender>>;
  try {
    res = await send({
      from, to: [dest.to], ...(dest.cc.length ? { cc: dest.cc } : {}), replyTo: v.email,
      subject: mail.subject, html: mail.html, text: mail.text,
      ...(cv ? { attachments: [{ filename: archivo!, content: Buffer.from(cv.bytes) }] } : {}),
      tags: [{ name: 'formulario', value: tipo }],
    }, `${tipo}-${clave}`);
  } catch { res = { error: { name: 'exception' } }; }
  if (res.error) {
    console.error(JSON.stringify({ tipo, folio, result: 'provider-error', error: res.error.name, status: res.error.statusCode ?? null }));
    if (res.error.name === 'concurrent_idempotent_requests') return reply(req, 409, { ok: false, code: 'busy' });
    return reply(req, 502, { ok: false, code: 'provider' });
  }
  console.info(JSON.stringify({ tipo, folio, result: 'sent' }));
  return reply(req, 200, { ok: true, code: 'ok', folio });
}

// the real sender: the official Resend SDK, loaded only when a key exists
const resendSender = (key: string): Sender => async (e, idempotencyKey) => {
  const { Resend } = await import('resend');
  const { data, error } = await new Resend(key).emails.send(e, { idempotencyKey });
  return error ? { error: { name: error.name, statusCode: (error as { statusCode?: number | null }).statusCode ?? null } } : { id: data?.id };
};

export default async (req: Request, context: { ip?: string }) => {
  const key = process.env.RESEND_API_KEY;
  return handle(req, { send: key ? resendSender(key) : undefined, env: process.env, ip: context?.ip });
};

// Netlify's code-based rate limit (all plans): 6 posts per minute per IP for this endpoint, answered with 429
export const config = { path: '/api/enviar', rateLimit: { windowLimit: 6, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
