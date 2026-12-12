// Analytics consent and GA4 (D-076). Nothing from Google loads until the visitor accepts analytics cookies, and
// only on the production host, never in /lab/. The choice lives in one first-party cookie (no personal data).
// Form events are read from the existing success panel ([data-sent] losing `hidden`, which forms.ts only does when
// the server returned a folio): forms.ts is untouched and no field value, folio or e-mail is ever read.
// Everything takes its window/document as arguments so tests/consent.test.ts can run it without a browser.
import { INTERES } from '../forms/definiciones.ts';

export const GA_ID = 'G-BFECWFP7KC';
export const PROD_HOST = 'fiarilorthopedics.com.mx';
export const COOKIE = 'fiaril_consent';
/** Bump when the analytics notice changes in a way that needs asking again. */
export const VERSION = 1;
export const MAX_AGE = 60 * 60 * 24 * 180; // the choice is asked again after 6 months
export type Choice = 'granted' | 'denied';

/** The visitor's valid choice, or null (no decision, malformed or older version). */
export function readChoice(cookies: string): Choice | null {
  const m = cookies.match(new RegExp(`(?:^|;\\s*)${COOKIE}=v(\\d+)\\.(granted|denied)(?:;|$)`));
  return m && Number(m[1]) === VERSION ? (m[2] as Choice) : null;
}

export function writeChoice(doc: Document, choice: Choice, secure: boolean) {
  doc.cookie = `${COOKIE}=v${VERSION}.${choice}; max-age=${MAX_AGE}; path=/; samesite=lax${secure ? '; secure' : ''}`;
}

/** Only the production site measures: not Deploy Previews (*.netlify.app), not localhost, not the Lab. */
export const canMeasure = (loc: { hostname: string; pathname: string }) =>
  loc.hostname === PROD_HOST && !loc.pathname.startsWith('/lab/');

// URL parameters allowed to reach Analytics, each with the values it may take. Everything else (?producto=,
// any parameter a third party could add, e-mails, free text) and the #fragment are dropped.
const SLUG = /^[a-z0-9][a-z0-9_.-]{0,49}$/;
const KEEP: Record<string, (v: string) => boolean> = {
  interes: (v) => INTERES.some((o) => o.value === v),
  material: (v) => v === 'titanio' || v === 'acero',
  utm_source: (v) => SLUG.test(v),
  utm_medium: (v) => SLUG.test(v),
  utm_campaign: (v) => SLUG.test(v),
};

/** page_location sent to GA4: origin + path + allowed parameters. */
export function cleanUrl(href: string): string {
  const u = new URL(href);
  const out = new URLSearchParams();
  for (const [k, v] of u.searchParams) if (KEEP[k]?.(v)) out.append(k, v);
  const q = out.toString();
  return u.origin + u.pathname + (q ? `?${q}` : '');
}

/** page_referrer sent to GA4: our own pages as origin + path; any other site as its origin only. */
export function cleanReferrer(ref: string, host: string): string {
  if (!ref) return '';
  try {
    const u = new URL(ref);
    return u.hostname === host ? u.origin + u.pathname : `${u.origin}/`;
  } catch { return ''; }
}

type Win = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; [k: string]: unknown };
const DISABLE = `ga-disable-${GA_ID}`;

/** Loads gtag.js once per page. Returns false when it was already loaded (then it only resumes measuring). */
export function loadGA(win: Win, doc: Document): boolean {
  win[DISABLE] = false;
  if (win.gtag) { win.gtag('consent', 'update', { analytics_storage: 'granted' }); return false; }
  win.dataLayer = win.dataLayer || [];
  // gtag.js reads the `arguments` objects themselves, not arrays
  win.gtag = function gtag() { win.dataLayer!.push(arguments); }; // eslint-disable-line prefer-rest-params
  win.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  win.gtag('js', new Date());
  win.gtag('config', GA_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: cleanUrl(win.location.href),
    page_referrer: cleanReferrer(doc.referrer, win.location.hostname),
  });
  const s = doc.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  doc.head.appendChild(s);
  return true;
}

/** Withdrawal: gtag stops sending at once (its official opt-out flag) and our own _ga cookies are deleted. */
export function stopGA(win: Win, doc: Document) {
  win[DISABLE] = true;
  win.gtag?.('consent', 'update', { analytics_storage: 'denied' });
  const host = win.location.hostname;
  for (const name of doc.cookie.split(/;\s*/).map((c) => c.split('=')[0]).filter((n) => /^_ga(_|$)/.test(n)))
    for (const domain of ['', `; domain=${host}`, `; domain=.${host}`]) doc.cookie = `${name}=; max-age=0; path=/${domain}`;
}

const isMeasuring = (win: Win) => !!win.gtag && win[DISABLE] === false;

/** The one event each form sends on a confirmed send. Only the form type: no product, folio or field. */
export function eventFor(tipo: string | undefined): [string, { form_type: string }] | null {
  if (tipo === 'cotizacion' || tipo === 'contacto') return ['generate_lead', { form_type: tipo }];
  if (tipo === 'candidatura' || tipo === 'privacidad') return ['form_success', { form_type: tipo }];
  return null;
}

/** Sends one event each time a form's success panel goes from hidden to shown. */
export function watchForms(root: ParentNode, win: Win, Observer: typeof MutationObserver) {
  root.querySelectorAll<HTMLElement>('[data-xform]').forEach((box) => {
    const ev = eventFor(box.querySelector<HTMLFormElement>('form[data-form]')?.dataset.form);
    const sent = box.querySelector<HTMLElement>('[data-sent]');
    if (!ev || !sent) return;
    let shown = !sent.hidden;
    new Observer(() => {
      const now = !sent.hidden;
      if (now && !shown && isMeasuring(win)) win.gtag!('event', ev[0], { ...ev[1] });
      shown = now;
    }).observe(sent, { attributes: true, attributeFilter: ['hidden'] });
  });
}

/** Applies a choice: saves it, then loads or stops GA4 where measuring is allowed. */
export function apply(win: Win, doc: Document, choice: Choice) {
  writeChoice(doc, choice, win.location.protocol === 'https:');
  if (choice === 'granted' && canMeasure(win.location)) loadGA(win, doc);
  if (choice === 'denied') stopGA(win, doc);
}

/** Page start: an earlier "granted" on production loads GA4; no decision shows the banner. */
export function start(win: Win, doc: Document): Choice | null {
  const choice = readChoice(doc.cookie);
  if (choice === 'granted' && canMeasure(win.location)) loadGA(win, doc);
  return choice;
}
