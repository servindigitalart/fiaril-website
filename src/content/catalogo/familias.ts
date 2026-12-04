// The six commercial families of the 2026 catalogue (navigation proposal approved by FIARIL's brief).
// Order is the catalogue's reading order. Copy: technical first sentence, plain-language second.
export interface Familia {
  slug: string;
  nombre: string;
  /** Short name for chips and breadcrumbs. */
  corto: string;
  intro: string;
  detalle: string;
}

export const familias: Familia[] = [
  {
    slug: 'equipos-quirurgicos',
    nombre: 'Equipos quirúrgicos y sistemas de corte',
    corto: 'Equipos y corte',
    intro: 'Sistemas motorizados para traumatología y reemplazo articular.',
    detalle: 'Equipos de poder con sierra oscilante, baterías recargables y hojas intercambiables, pensados para cortes óseos controlados en osteotomías y artroplastias.',
  },
  {
    slug: 'osteosintesis',
    nombre: 'Placas y osteosíntesis',
    corto: 'Osteosíntesis',
    intro: 'Placas de compresión y bloqueo, tornillería e instrumental para fijación interna.',
    detalle: 'Del micro al gran fragmento: sistemas LCP y DCP en titanio y en acero inoxidable, plataformas anatómicas bloqueadas, DHS/DCS y tornillos canulados, organizados por tamaño de fragmento y material.',
  },
  {
    slug: 'intramedulares',
    nombre: 'Intramedulares y reconstrucción',
    corto: 'Intramedulares',
    intro: 'Clavos intramedulares para fémur, tibia y retropié, y hemiartroplastia de cadera.',
    detalle: 'Fijación intramedular en titanio para fracturas de fémur proximal y diafisario, tibia y artrodesis de tobillo; clavos elásticos para pacientes pediátricos y prótesis parcial de cadera para fracturas del cuello femoral.',
  },
  {
    slug: 'extraccion-revision',
    nombre: 'Extracción y revisión',
    corto: 'Extracción',
    intro: 'Sets universales para retirar clavos, prótesis, tornillos y pernos.',
    detalle: 'Instrumental específico para cirugía de revisión: remoción controlada de clavos intramedulares, componentes protésicos de cadera y tornillos dañados o fracturados, compatible con múltiples sistemas.',
  },
  {
    slug: 'fijacion-externa',
    nombre: 'Fijación externa',
    corto: 'Fijación externa',
    intro: 'Sistema modular tipo AO para estabilización temporal o definitiva.',
    detalle: 'Barras, rótulas y pines para montar configuraciones a la medida de cada lesión, desde el control de daños hasta el tratamiento definitivo.',
  },
  {
    slug: 'complementarios',
    nombre: 'Complementarios',
    corto: 'Complementarios',
    intro: 'Fijación circunferencial que refuerza placas y clavos.',
    detalle: 'Cables, alambres e instrumental de tensado para estabilizar fracturas complejas, conminutas o periprotésicas junto con otros sistemas de fijación.',
  },
];

export const familia = (slug: string) => familias.find((f) => f.slug === slug)!;
