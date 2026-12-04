// Content Collections (PRODUCT.md: "el catálogo crece desde Astro Content Collections").
// One Markdown file per system in src/content/catalogo/productos/. Families live in
// src/content/catalogo/familias.ts. Adding a product = adding one file; pages are generated.
// Every field except the core ones is optional: a product shows only what the source documents.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { familias } from './content/catalogo/familias';

const slugs = familias.map((f) => f.slug) as [string, ...string[]];
const lista = z.array(z.string()).min(1).optional();

const productos = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/catalogo/productos' }),
  schema: ({ image }) =>
    z.object({
      nombre: z.string(),
      familia: z.enum(slugs),
      orden: z.number(),
      /** One sentence for cards, search results and the meta description. */
      resumen: z.string().max(170),
      /** Technical description, corrected from the 2026 catalogue (docs/catalog-research.md). */
      descripcion: z.string(),
      /** Materials, shown and used by the search filter. */
      materiales: z.array(z.enum(['titanio', 'acero', 'mixto'])).default([]),
      /** Acronyms and technical terms people search for (LCP, PFNA, TEN…). */
      terminos: z.array(z.string()).default([]),
      destacado: z.boolean().default(false),
      /** Printed page numbers in the 2026 catalogue (PDF page = printed + 1). */
      paginas: z.array(z.number()).min(1),
      imagenes: z.array(z.object({ src: image(), alt: z.string() })).min(1),
      variantes: z.object({ titulo: z.string(), nota: z.string().optional(), items: z.array(z.object({ src: image(), etiqueta: z.string(), alt: z.string() })) }).optional(),
      beneficios: lista,
      indicaciones: z.object({ titulo: z.string(), items: z.array(z.string()).min(1) }).optional(),
      componentes: lista,
      especificaciones: z.array(z.object({ dato: z.string(), valor: z.string() })).optional(),
    }),
});

export const collections = { productos };
