// E-mail bodies for the site forms (D-072): one HTML template in the FIARIL palette (table layout, inline styles,
// system fonts: e-mail clients don't load web fonts) plus a plain-text twin. Every user value is escaped.
import { FORMULARIOS, etiqueta, type Tipo } from '../../../src/forms/definiciones.ts';

const TITULO: Record<Tipo, string> = {
  cotizacion: 'Nueva solicitud de cotización',
  candidatura: 'Nueva solicitud de empleo',
  contacto: 'Nuevo mensaje de contacto',
  privacidad: 'Solicitud de privacidad (derechos ARCO)',
};
const ORIGEN: Record<Tipo, string> = {
  cotizacion: 'el formulario de cotización (/cotizacion/)',
  candidatura: 'la bolsa de trabajo (/bolsa-de-trabajo/)',
  contacto: 'la página de contacto (/contacto/)',
  privacidad: 'la página de derechos ARCO (/privacidad/derechos/)',
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export interface Meta { folio: string; fecha: string; archivo?: string; replyTo: string; cc: string[] }

export function asunto(tipo: Tipo, v: Record<string, string>) {
  const quien = tipo === 'privacidad' ? etiqueta(FORMULARIOS.privacidad.find((c) => c.name === 'derecho')!, v.derecho) : v.nombre;
  return `[FIARIL] ${TITULO[tipo].replace(' (derechos ARCO)', '')} — ${quien}`;
}

/** Label/value rows in form order; hidden technical fields fold into the product row. */
function filas(tipo: Tipo, v: Record<string, string>, archivo?: string) {
  const rows: [string, string][] = [];
  for (const c of FORMULARIOS[tipo]) {
    if (c.name === 'producto_slug' || c.name === 'privacidad') continue;
    if (c.kind === 'file') { rows.push([c.label, archivo ? `${archivo} (adjunto)` : '—']); continue; }
    if (c.name === 'producto') { if (v.producto) rows.push(['Producto del catálogo', v.producto_slug ? `${v.producto} · ref. ${v.producto_slug}` : v.producto]); continue; }
    const val = v[c.name];
    if (!val) { if (c.kind !== 'check') rows.push([c.label, '—']); continue; }
    if (c.kind === 'check' && val === 'No') continue;
    rows.push([c.label, c.kind === 'check' ? 'Sí' : etiqueta(c, val)]);
  }
  rows.push(['Aviso de privacidad', 'Leído y aceptado al enviar']);
  return rows;
}

export function correo(tipo: Tipo, v: Record<string, string>, m: Meta) {
  const rows = filas(tipo, v, m.archivo);
  const responder = `Use «Responder a todos»: la respuesta llega a ${m.replyTo}${m.cc.length ? ' y a ' + m.cc.join(', ') : ''}.`;
  const plazo = tipo === 'privacidad'
    ? 'Plazo legal: respuesta en un máximo de 20 días hábiles desde la recepción (LFPDPPP, art. 31). Antes de entregar o modificar datos, verifique la identidad del titular o de su representante.'
    : '';

  const text = [
    `${TITULO[tipo]} · FIARIL Orthopedics`,
    `Folio: ${m.folio}`,
    `Fecha: ${m.fecha}`,
    '',
    ...rows.map(([k, val]) => `${k}:\n${val}\n`),
    responder,
    plazo,
    '',
    `Enviado desde ${ORIGEN[tipo]} del sitio de FIARIL Orthopedics.`,
  ].filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n');

  const row = ([k, val]: [string, string]) => `
        <tr><td style="padding:14px 0;border-top:1px solid #e3e6ea;">
          <div style="font-size:12px;line-height:16px;letter-spacing:.04em;color:#5d6670;font-weight:600;">${esc(k)}</div>
          <div style="font-size:15px;line-height:22px;color:#07253f;white-space:pre-wrap;">${esc(val)}</div>
        </td></tr>`;

  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(TITULO[tipo])}</title></head>
<body style="margin:0;padding:0;background:#f7f7f7;font-family:Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f7f7;"><tr><td align="center" style="padding:24px 12px;">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid #e3e6ea;">
      <tr><td style="background:#07253f;padding:28px 32px;">
        <div style="font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#f3b234;font-weight:600;">FIARIL Orthopedics</div>
        <div style="margin-top:10px;font-size:24px;line-height:30px;color:#f7f7f7;">${esc(TITULO[tipo])}</div>
        <div style="margin-top:14px;font-size:13px;color:#afb8c0;">Folio <span style="color:#f7f7f7;font-weight:600;">${esc(m.folio)}</span> · ${esc(m.fecha)}</div>
      </td></tr>
      <tr><td style="height:3px;background:#b1282f;font-size:0;line-height:0;">&nbsp;</td></tr>
      <tr><td style="padding:8px 32px 8px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows.map(row).join('')}
        </table>
      </td></tr>
      <tr><td style="padding:20px 32px 28px;border-top:1px solid #e3e6ea;">
        <p style="margin:0 0 8px;font-size:14px;line-height:21px;color:#07253f;"><strong>Para responder.</strong> ${esc(responder)}</p>
        ${plazo ? `<p style="margin:0 0 8px;font-size:14px;line-height:21px;color:#07253f;">${esc(plazo)}</p>` : ''}
        <p style="margin:0;font-size:12px;line-height:18px;color:#5d6670;">Enviado desde ${esc(ORIGEN[tipo])} del sitio de FIARIL Orthopedics. Contiene datos personales: trátelos conforme al aviso de privacidad y no los reenvíe fuera del equipo responsable.</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;

  return { subject: asunto(tipo, v), html, text };
}
