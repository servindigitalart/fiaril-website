// Catalogue helpers shared by /catalogo/ routes and /cotizacion/.
import { statSync } from 'node:fs';
import { getCollection, type CollectionEntry } from 'astro:content';
import { familias } from './familias';

export type Producto = CollectionEntry<'productos'>;

const posicion = (slug: string) => familias.findIndex((f) => f.slug === slug);

/** All systems in catalogue order: family order, then each product's `orden`. */
export async function productos(): Promise<Producto[]> {
  return (await getCollection('productos')).sort((a, b) => posicion(a.data.familia) - posicion(b.data.familia) || a.data.orden - b.data.orden);
}

export const productoUrl = (p: Producto) => `/catalogo/${p.data.familia}/${p.id}/`;
export const cotizarUrl = (p: Producto) => `/cotizacion/?producto=${p.id}`;

export const materialNombre: Record<string, string> = {
  titanio: 'Titanio',
  acero: 'Acero inoxidable',
  mixto: 'Materiales mixtos',
};

/** Optimised download of the 2026 catalogue (docs/catalog-research.md › PDF). */
// size read from the file at build time, so the label never drifts from the download
const pdfBytes = statSync('public/catalogo/fiaril-catalogo-2026.pdf').size;
export const PDF = { href: '/catalogo/fiaril-catalogo-2026.pdf', paginas: 32, mb: (pdfBytes / 1e6).toFixed(1) };
/** Printed page n lives on PDF page n + 1 (cover is unnumbered). */
export const pdfPagina = (impresa: number) => `${PDF.href}#page=${impresa + 1}`;

export const MARCAS =
  'LCP, DCP, DHS, DCS, PFNA, PHILOS, TEN y Expert son denominaciones de sus respectivos titulares; se utilizan con fines descriptivos para identificar el tipo de sistema.';
