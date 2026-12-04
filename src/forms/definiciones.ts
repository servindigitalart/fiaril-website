// The four site forms, defined once (D-072). The pages render their fields from here and the Netlify Function
// (netlify/functions/enviar.ts) validates against the same rules, so client and server can never disagree.
// No recipients here: they live only in the function (server side).

export type Tipo = 'cotizacion' | 'candidatura' | 'contacto' | 'privacidad';
export type Kind = 'text' | 'email' | 'tel' | 'textarea' | 'choice' | 'check' | 'file' | 'hidden';
export interface Opcion { value: string; label: string }
export interface Campo {
  name: string;
  label: string;
  kind: Kind;
  required?: boolean;
  /** max characters (text) or bytes (file) */
  max?: number;
  options?: Opcion[];
  pattern?: RegExp;
}

export const CV_MAX_MB = 4; // Netlify Functions accept request bodies up to 6 MB; 4 MB leaves room for the rest
export const MIN_SECONDS = 3; // faster than a person can fill any of these forms: treated as a bot

const nombre: Campo = { name: 'nombre', label: 'Nombre y apellidos', kind: 'text', required: true, max: 120 };
const email: Campo = { name: 'email', label: 'Correo electrónico', kind: 'email', required: true, max: 254 };
const telefono: Campo = { name: 'telefono', label: 'Teléfono', kind: 'tel', max: 30, pattern: /^[0-9+()\-.\s]{7,30}$/ };
const privacidad: Campo = { name: 'privacidad', label: 'Aviso de privacidad', kind: 'check', required: true };

export const INTERES: Opcion[] = [
  { value: 'implantes', label: 'Implantes' },
  { value: 'equipamiento', label: 'Equipamiento' },
  { value: 'consumibles', label: 'Consumibles quirúrgicos' },
  { value: 'acompanamiento', label: 'Acompañamiento técnico' },
  { value: 'otra', label: 'Otra' },
];
export const PERFIL: Opcion[] = [
  { value: 'compras', label: 'Compras o abastecimiento' },
  { value: 'cirugia', label: 'Cirujano o cirujana' },
  { value: 'quirofano', label: 'Personal de quirófano' },
  { value: 'otro', label: 'Otro' },
];
export const MOTIVO: Opcion[] = [
  { value: 'informacion', label: 'Información general' },
  { value: 'productos', label: 'Productos del catálogo' },
  { value: 'acompanamiento', label: 'Acompañamiento técnico' },
  { value: 'otro', label: 'Otro motivo' },
];
export const DERECHO: Opcion[] = [
  { value: 'acceso', label: 'Acceso' },
  { value: 'rectificacion', label: 'Rectificación' },
  { value: 'cancelacion', label: 'Cancelación' },
  { value: 'oposicion', label: 'Oposición' },
  { value: 'revocacion', label: 'Revocación del consentimiento' },
  { value: 'limitacion', label: 'Limitación del uso o divulgación' },
];
export const RELACION: Opcion[] = [
  { value: 'cliente', label: 'Cliente o institución de salud' },
  { value: 'candidato', label: 'Candidato o candidata' },
  { value: 'contacto', label: 'Contacto por el sitio' },
  { value: 'otro', label: 'Otra' },
];

export const FORMULARIOS: Record<Tipo, Campo[]> = {
  cotizacion: [
    { name: 'interes', label: 'Línea de interés', kind: 'choice', required: true, options: INTERES },
    { name: 'mensaje', label: 'Qué necesita', kind: 'textarea', required: true, max: 2000 },
    { name: 'producto', label: 'Producto del catálogo', kind: 'hidden', max: 160 },
    { name: 'producto_slug', label: 'Referencia del producto', kind: 'hidden', max: 80, pattern: /^[a-z0-9-]+$/ },
    nombre,
    { name: 'institucion', label: 'Institución', kind: 'text', required: true, max: 160 },
    { name: 'perfil', label: 'Perfil', kind: 'choice', required: true, options: PERFIL },
    email,
    telefono,
    privacidad,
  ],
  candidatura: [
    nombre,
    email,
    telefono,
    { name: 'area', label: 'Área de interés', kind: 'text', required: true, max: 120 },
    { name: 'mensaje', label: 'Mensaje breve', kind: 'textarea', required: true, max: 600 },
    { name: 'cv', label: 'CV en PDF', kind: 'file', required: true, max: CV_MAX_MB * 1048576 },
    privacidad,
  ],
  contacto: [
    nombre,
    email,
    { name: 'institucion', label: 'Institución u organización', kind: 'text', max: 160 },
    { name: 'motivo', label: 'Motivo', kind: 'choice', required: true, options: MOTIVO },
    { name: 'mensaje', label: 'Mensaje', kind: 'textarea', required: true, max: 2000 },
    privacidad,
  ],
  privacidad: [
    nombre,
    email,
    { name: 'derecho', label: 'Derecho que desea ejercer', kind: 'choice', required: true, options: DERECHO },
    { name: 'relacion', label: 'Relación con FIARIL', kind: 'choice', options: RELACION },
    { name: 'mensaje', label: 'Descripción de la solicitud', kind: 'textarea', required: true, max: 3000 },
    { name: 'representante', label: 'Actúa en representación del titular', kind: 'check' },
    privacidad,
  ],
};

export const TIPOS = Object.keys(FORMULARIOS) as Tipo[];
export const campo = (tipo: Tipo, name: string) => FORMULARIOS[tipo].find((c) => c.name === name)!;
export const etiqueta = (c: Campo, value: string) => c.options?.find((o) => o.value === value)?.label ?? value;

// One plain rule for e-mail: something@something.tld, no spaces, no angle brackets or commas (no header tricks).
export const EMAIL = /^[^\s@<>,;"']+@[^\s@<>,;"']+\.[^\s@<>,;"']{2,}$/;
