// Confirmed legal data of the website's owner and data controller (brief of 2026-12-03). One source for the legal
// pages, the contact page and the forms. "Monterrosso" is kept literally until checked against the tax certificate
// (constancia de situación fiscal): do not "correct" it.
export const EMPRESA = {
  razon: 'GLOBAL TRAUMA SOLUTIONS, S. de R.L. de C.V.',
  marca: 'FIARIL Orthopedics',
  domicilio: 'Monterrosso 285, interior 104, colonia Las Delicias, C.P. 38080, Celaya, Guanajuato, México',
  privacidad: 'ecolunga@fiarilorthopedics.com.mx',
  sitio: 'fiarilorthopedics.com.mx',
};

/** Date of the current version of both legal texts (ISO). Change it whenever either text changes. */
export const ACTUALIZACION = '2026-12-11';
export const fechaLarga = (iso: string) =>
  new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
