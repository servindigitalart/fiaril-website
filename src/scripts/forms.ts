// One behaviour for every site form (D-072): [data-xform] wraps a form rendered from src/forms/definiciones.ts.
// - Errors show next to their field, after a submit attempt, and clear as soon as the field becomes valid.
// - Sending posts to /api/enviar (Netlify Function → Resend). The button is locked while sending; success is
//   shown ONLY when the server answers ok, i.e. Resend accepted the message. Never a simulated success.
// - Each attempt carries an idempotency key: retrying the same content can never produce a second e-mail; any
//   edit after an attempt starts a new key.
// - On any failure the person's data stays in the form and they can retry.
type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type Code = 'required' | 'format' | 'too-long' | 'type' | 'size' | 'unsafe';

const ENDPOINT = '/api/enviar';
const mb = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 1 });
const FAIL: Record<string, string> = {
  'too-fast': 'El formulario se envió demasiado rápido. Espere unos segundos y vuelva a intentarlo.',
  rate: 'Recibimos varios envíos seguidos desde su conexión. Espere un par de minutos y vuelva a intentarlo.',
  busy: 'Su envío anterior todavía se está procesando. Espere unos segundos y vuelva a intentarlo.',
  unavailable: 'El envío en línea no está disponible en este momento. No se envió nada; intente de nuevo más tarde.',
  provider: 'El servicio de correo no aceptó el envío. No se envió nada; puede intentarlo de nuevo.',
  'too-large': 'El envío supera el tamaño permitido. Revise el archivo adjunto.',
  invalid: 'Algunos datos no son válidos. Revise los campos marcados.',
  network: 'No hay conexión con el servidor. Compruebe su conexión y vuelva a intentarlo.',
  timeout: 'El servidor tardó demasiado en responder. Vuelva a intentarlo.',
  unknown: 'No se pudo enviar. Vuelva a intentarlo en unos minutos.',
};

const errorFor = (el: Element) => {
  const host = el.closest('fieldset.choices') ?? el;
  const ids = (host.getAttribute('aria-describedby') ?? '').split(/\s+/);
  return ids.map((id) => document.getElementById(id)).find((n) => n?.classList.contains('error')) ?? null;
};
const msgKey = (c: Code) => ({ required: 'msg', format: 'msgFormat', 'too-long': 'msgTooLong', type: 'msgType', size: 'msgSize', unsafe: 'msgUnsafe' })[c];

function show(el: Control, code: Code | '') {
  const group = el instanceof HTMLInputElement && el.type === 'radio' ? [...(el.form?.querySelectorAll<HTMLInputElement>(`input[name="${el.name}"]`) ?? [])] : [el];
  group.forEach((g) => g.toggleAttribute('aria-invalid', !!code));
  const err = errorFor(el);
  if (err) err.textContent = code ? (err.dataset[msgKey(code)] ?? err.dataset.msg ?? '') : '';
  return !code;
}

function validate(el: Control): Code | '' {
  if (el instanceof HTMLInputElement && el.type === 'file') {
    const f = el.files?.[0];
    if (!f) return el.required ? 'required' : '';
    if (!(f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'))) return 'type';
    return f.size > Number(el.dataset.maxBytes ?? Infinity) ? 'size' : '';
  }
  if (el instanceof HTMLInputElement && el.type === 'checkbox') return el.required && !el.checked ? 'required' : '';
  if (el instanceof HTMLInputElement && el.type === 'radio') {
    const set = el.form!.querySelectorAll<HTMLInputElement>(`input[name="${el.name}"]`);
    const req = [...set].some((r) => r.required);
    return req && ![...set].some((r) => r.checked) ? 'required' : '';
  }
  const v = el.value.trim();
  if (!v) return el.required ? 'required' : '';
  if (el.validity.typeMismatch || el.validity.patternMismatch) return 'format';
  if (el instanceof HTMLInputElement && el.type === 'email' && !/^[^\s@<>,;"']+@[^\s@<>,;"']+\.[^\s@<>,;"']{2,}$/.test(v)) return 'format';
  if ('maxLength' in el && el.maxLength > 0 && v.length > el.maxLength) return 'too-long';
  return '';
}

/** one representative control per field (the first radio of a group) */
const fieldsOf = (form: HTMLFormElement) => {
  const seen = new Set<string>();
  return [...form.querySelectorAll<Control>('input:not([type="hidden"]):not([name="sitio-web"]), select, textarea')].filter((el) => {
    if (el instanceof HTMLInputElement && el.type === 'radio') { if (seen.has(el.name)) return false; seen.add(el.name); }
    return true;
  });
};

function setup(root: HTMLElement) {
  const form = root.querySelector<HTMLFormElement>('form')!;
  const status = root.querySelector<HTMLElement>('[data-status]')!;
  const send = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const label = send.querySelector<HTMLElement>('.send-label')!;
  const sent = root.querySelector<HTMLElement>('[data-sent]')!;
  let t0 = performance.now(), key = crypto.randomUUID(), attempted = false, busy = false;

  // ---- context for the quote: ?interes= preselects the line, ?producto= (known slugs only) names the system ----
  const params = new URLSearchParams(location.search);
  const pick = (name: string, value: string | null) => {
    const r = value ? form.querySelector<HTMLInputElement>(`input[type="radio"][name="${name}"][value="${CSS.escape(value)}"]`) : null;
    if (r) r.checked = true;
    return !!r;
  };
  const wanted = pick('interes', params.get('interes'));
  const map = document.getElementById('catalogo-productos');
  const slug = params.get('producto');
  if (map && slug && form.querySelector('[data-hidden="producto"]')) {
    const all = JSON.parse(map.textContent || '{}') as Record<string, { nombre: string; familia: string; url: string; interes: string }>;
    const item = Object.hasOwn(all, slug) ? all[slug] : undefined; // own keys only: "__proto__" and friends never match
    if (item) {
      form.querySelector<HTMLInputElement>('[data-hidden="producto"]')!.value = item.nombre;
      form.querySelector<HTMLInputElement>('[data-hidden="producto_slug"]')!.value = slug;
      if (!wanted) pick('interes', item.interes);
      const message = form.querySelector<HTMLTextAreaElement>('textarea[name="mensaje"]');
      if (message && !message.value.trim()) message.value = `Me interesa una cotización de: ${item.nombre}.\n`;
      const ctx = document.querySelector<HTMLElement>('[data-product-context]');
      if (ctx) {
        const link = ctx.querySelector<HTMLAnchorElement>('[data-product-link]')!;
        link.textContent = item.nombre; link.href = item.url;
        ctx.querySelector('[data-product-family]')!.textContent = item.familia;
        ctx.hidden = false;
      }
    }
  }

  // ---- character counters ----
  const counters = [...form.querySelectorAll<HTMLTextAreaElement>('textarea')].map((ta) => {
    const c = document.getElementById(`${ta.id}-c`);
    const update = () => { if (c) { c.textContent = `${ta.value.length} / ${ta.maxLength}`; c.toggleAttribute('data-near', ta.value.length > ta.maxLength * 0.9); } };
    ta.addEventListener('input', update); update();
    return update;
  });

  // ---- file zone: names the file, can be cleared, accepts a drop ----
  form.querySelectorAll<HTMLInputElement>('input[type="file"]').forEach((input) => {
    const field = input.closest('.field')!, zone = field.querySelector<HTMLElement>('.file-zone')!;
    const name = field.querySelector<HTMLElement>('.file-name')!, remove = field.querySelector<HTMLButtonElement>('.file-remove');
    remove?.addEventListener('click', () => { input.value = ''; input.dispatchEvent(new Event('change')); input.focus(); });
    input.addEventListener('change', () => {
      const f = input.files?.[0];
      if (remove) remove.hidden = !f;
      field.toggleAttribute('data-has-file', !!f);
      name.textContent = f ? `${f.name} · ${f.size < 1048576 ? `${Math.max(1, Math.round(f.size / 1024))} KB` : `${mb.format(f.size / 1048576)} MB`}` : name.dataset.empty ?? '';
      if (f || input.hasAttribute('aria-invalid')) show(input, validate(input));
    });
    ['dragenter', 'dragover'].forEach((t) => input.addEventListener(t, () => zone.setAttribute('data-drag', '')));
    ['dragleave', 'drop'].forEach((t) => input.addEventListener(t, () => zone.removeAttribute('data-drag')));
  });

  // ---- live correction: once flagged, a field clears its error as soon as it is valid ----
  form.addEventListener('input', (e) => {
    const el = e.target as Control;
    if (attempted) key = crypto.randomUUID(); // edited after an attempt: this is a new request
    if (el.hasAttribute?.('aria-invalid')) show(el, validate(el));
  });
  form.addEventListener('change', (e) => { const el = e.target as Control; if (el.hasAttribute?.('aria-invalid')) show(el, validate(el)); });

  const say = (state: string, text: string, focus = false) => {
    status.dataset.state = state; status.textContent = text;
    if (focus) status.focus();
  };
  const lock = (on: boolean) => {
    busy = on; send.disabled = on; form.toggleAttribute('aria-busy', on); root.toggleAttribute('data-sending', on);
    label.textContent = on ? 'Enviando…' : label.dataset.label!;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return; // a second click while sending does nothing
    attempted = true;
    say('', '');
    const invalid = fieldsOf(form).filter((el) => !show(el, validate(el)));
    if (invalid.length) {
      say('invalid', invalid.length === 1 ? 'Revise el campo marcado.' : `Revise los ${invalid.length} campos marcados.`);
      invalid[0].focus();
      return;
    }

    lock(true);
    say('sending', 'Enviando su solicitud…');
    const data = new FormData(form);
    data.set('tiempo', String(Math.round(performance.now() - t0)));
    data.set('clave', key);
    let res: Response | null = null, body: { ok?: boolean; code?: string; folio?: string; fields?: Record<string, Code> } = {};
    try {
      res = await fetch(ENDPOINT, { method: 'POST', body: data, headers: { accept: 'application/json' }, signal: AbortSignal.timeout(45000) });
      body = await res.json().catch(() => ({}));
    } catch (err) {
      lock(false);
      say('error', `${FAIL[(err as Error).name === 'TimeoutError' ? 'timeout' : 'network']} Sus datos siguen en el formulario.`, true);
      return;
    }
    lock(false);

    if (res.ok && body.ok && body.folio) {
      sent.querySelector('[data-sent-folio]')!.textContent = body.folio;
      sent.querySelector('[data-sent-email]')!.textContent = (form.elements.namedItem('email') as HTMLInputElement | null)?.value ?? '';
      form.hidden = true; sent.hidden = false;
      sent.querySelector<HTMLElement>('h2')!.focus();
      sent.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      return;
    }
    if (body.code === 'invalid' && body.fields) {
      const bad = Object.entries(body.fields).map(([name, code]) => {
        const el = form.querySelector<Control>(`[name="${CSS.escape(name)}"]`);
        if (el) show(el, code);
        return el;
      }).filter(Boolean) as Control[];
      say('invalid', FAIL.invalid);
      bad[0]?.focus();
      return;
    }
    say('error', `${FAIL[body.code ?? ''] ?? FAIL.unknown} Sus datos siguen en el formulario.`, true);
  });

  // ---- after a confirmed send: start again on a clean form ----
  sent.querySelector('[data-again]')?.addEventListener('click', () => {
    form.reset();
    form.querySelectorAll('[aria-invalid]').forEach((n) => n.removeAttribute('aria-invalid'));
    form.querySelectorAll('.error').forEach((n) => (n.textContent = ''));
    form.querySelectorAll<HTMLInputElement>('input[type="file"]').forEach((i) => i.dispatchEvent(new Event('change')));
    counters.forEach((u) => u());
    say('', '');
    key = crypto.randomUUID(); t0 = performance.now(); attempted = false;
    sent.hidden = true; form.hidden = false;
    fieldsOf(form)[0]?.focus();
  });
}

export function initForms() {
  document.querySelectorAll<HTMLElement>('[data-xform]').forEach(setup);
}
