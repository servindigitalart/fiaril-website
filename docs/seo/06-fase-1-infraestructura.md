# 06 — Fase 1: infraestructura SEO

Fecha: 2026-12-09 · Rama: `seo/01-infraestructura`, creada desde `origin/main` = `6588a4d` (producción) · Autorización: 2026-12-09.

## Cambios implementados

| # | Cambio | Archivos |
|---|---|---|
| 1 | Prop `noindex` en el layout: emite `<meta name="robots" content="noindex">` y omite canonical, `og:url` y JSON-LD | `src/layouts/Base.astro` |
| 1 | `noindex` en `/lab/` y en sus cinco experimentos | `src/pages/lab/index.astro`, `src/pages/lab/[slug].astro` |
| 2 | `noindex` en la 404 (ya no emite canonical a `/404/`) | `src/pages/404.astro` |
| 3 | `robots.txt`: `User-agent: *`, `Allow: /`, `Sitemap:` | `public/robots.txt` |
| 4 | Sitemap con `@astrojs/sitemap` 3.7.7 (versión fija), filtrado: sin `/lab/*` ni 404 | `astro.config.mjs`, `package.json`, `package-lock.json` |
| 5 | `tests/domain-gate.test.ts` reescrita: falla si vuelven el gate o la página de mantenimiento, si `site` deja de ser el dominio oficial, si `INDEXABLE` deja de ser `true` o si se mueve `/api/enviar` | `tests/domain-gate.test.ts` |
| 6 | Pruebas de regresión sobre `dist/` | `tests/seo.test.ts` (nueva), script `npm test` |
| — | JSON-LD `Organization` en la home: solo `name`, `url` y `logo` (el recorte oficial `src/assets/logo-fiaril-full.png` que ya usa la cabecera; ningún archivo nuevo) | `src/pages/index.astro` |
| 7 | Revisión de la rama `seo/production-domain-indexing` (abajo) | este documento; T-01 corregido en 00, 02 y 05 |
| — | Documentación: D-075 en DECISIONS; PRODUCT.md deja de decir «`noindex` global» | `docs/DECISIONS.md`, `PRODUCT.md`, `docs/seo/` |

Sin `X-Robots-Tag` para `/lab/*`: requeriría tocar `netlify.toml` (configuración de Netlify, no autorizada). El `meta robots` basta para Google.

**No se tocó:** diseño, CSS, copy visible, formularios, `netlify/functions/`, `netlify.toml`, variables, DNS ni Resend. Los cambios en páginas son una prop del layout y el JSON-LD del `<head>`; el `<body>` generado no cambia.

## Pruebas ejecutadas

| Prueba | Resultado |
|---|---|
| `npm run build` | ✔ 42 páginas; `[@astrojs/sitemap] sitemap-index.xml created` |
| `node tests/enviar.test.ts` | ✔ `enviar: all checks passed` |
| `node tests/domain-gate.test.ts` | ✔ `no gate, official domain, indexable` (antes: ✘ `ERR_MODULE_NOT_FOUND`) |
| `node tests/seo.test.ts` | ✔ `42 pages, 35 indexable, sitemap 35 URLs` |
| `npm test` (las tres) | ✔ exit 0 |
| Prueba de mutación de `seo.test.ts` | ✔ falla al inyectar `noindex` en la home (`/: must NOT be noindex`) y al poner una URL `netlify.app` en el sitemap (`sitemap = indexable canonicals`) |
| E2E de formularios con Resend simulado (`docs/seo/herramientas/e2e-*`) | ✔ 8/8: cotización con `?producto=` (producto y referencia en el correo), slug manipulado, contacto, candidatura con PDF, ARCO, error del proveedor, doble clic, envío demasiado rápido |
| `git diff --stat 6588a4d -- src/forms src/scripts/forms.ts src/components/forms netlify/functions netlify.toml` y páginas de formularios | ✔ vacío |

## Validaciones

**Sitemap** (`dist/sitemap-index.xml` → `dist/sitemap-0.xml`): 35 `<loc>`, sin duplicados, todos en `https://fiarilorthopedics.com.mx/…/` con barra final, idénticos al conjunto de canonicals de las páginas indexables (lo exige `seo.test.ts`). No incluye `/lab/*` ni la 404. Sin `priority`, `changefreq` ni `lastmod`.

**robots.txt:**
```
User-agent: *
Allow: /

Sitemap: https://fiarilorthopedics.com.mx/sitemap-index.xml
```
Sin `Disallow`: Google tiene que poder rastrear `/lab/` para leer su `noindex`.

**noindex y canonical** (extraído de `dist/`):

| URL | robots | canonical | JSON-LD |
|---|---|---|---|
| `/` | — | `https://fiarilorthopedics.com.mx/` | `Organization` |
| `/catalogo/` y las 34 restantes | — | la propia URL | el de antes (catálogo) |
| `/lab/`, `/lab/f01…f05/` (6) | `noindex` | — | — |
| `/404.html` | `noindex` | — | — |

## Comparación con el baseline

| Hallazgo | Baseline | Ahora (en la rama, sin desplegar) |
|---|---|---|
| T-02 `/lab/` indexable | 6 páginas indexables | `noindex` ✔ |
| T-03 sitemap | 404 | 35 URLs ✔ |
| T-04 robots.txt | 404 | ✔ |
| T-05 404 con canonical | canonical → `/404/` (redirige) | `noindex`, sin canonical ✔ |
| T-06 prueba rota | ✘ | ✔ y ampliada |
| T-07 JSON-LD de la home | ninguno | `Organization` (3 campos autorizados) ✔ |
| T-01 rama obsoleta | P0 | P1, documentada; no borrada |
| Páginas indexables | 42 (incluidas lab y 404) | 35 |
| Formularios | 8/8 E2E | 8/8 E2E, código intacto |
| Rendimiento | 96–100 | Sin cambios de JS, CSS ni imágenes; un `<script type="application/ld+json">` de <300 bytes en la home. No se volvió a medir en producción porque no hay despliegue |

## Revisión de `seo/production-domain-indexing`

| Dato | Valor |
|---|---|
| Último commit | `209f18d` (2026-12-09) «SEO: set official FIARIL production domain» |
| Base | `0734ed9`, anterior al lanzamiento |
| Cambio | una línea de `astro.config.mjs`: `site` → `https://fiarilorthopedics.com.mx` |
| ¿Está en `main`? | Sí, idéntico: `git diff 6588a4d origin/seo/production-domain-indexing -- astro.config.mjs` → vacío |
| PR asociado | ninguno |
| Árbol de la rama | conserva `netlify/edge-functions/domain-gate.ts` y `src/pages/maintenance.astro` (los borró `main`) |

**Conclusión: obsoleta.** No aporta nada que no esté en `main`. Fusionarla no reintroduce el gate (git conserva el borrado de `main`), pero desplegarla tal cual como producción sí lo haría. Se recomienda borrarla; **no se ha borrado** porque requiere autorización adicional.

## Riesgos pendientes

- **Correo (F-01) sin verificar:** sigue siendo el riesgo principal y no depende de esta fase.
- Tras fusionar y desplegar: comprobar en producción `robots.txt`, `sitemap-index.xml`, `noindex` en `/lab/` y la 404, y el canonical de la home. Después, enviar el sitemap en Search Console (fase 2). Las páginas de `/lab/` que Google ya tenga indexadas saldrán del índice cuando las vuelva a rastrear, lo que puede tardar semanas.
- `public/maintenance/` (4 recursos) sigue publicado en `/maintenance/*`. Es inofensivo y no se borró por no estar autorizado.
- `docs/17-correo-resend.md` aún menciona el domain gate en la checklist. Se dejó intacto por pertenecer al área de correo.
- `@astrojs/sitemap` añade 5 paquetes en `node_modules`, solo en tiempo de build. Nada se envía al navegador.

## Verificación tras el despliegue (cuando se autorice)

```sh
B=https://fiarilorthopedics.com.mx
curl -s -w '%{http_code} %{content_type}\n' -o /dev/null $B/robots.txt                 # 200 text/plain
curl -s $B/sitemap-0.xml | grep -o '<loc>' | wc -l                                       # 35
for p in /lab/ /lab/f03-living-anatomy/ /no-existe/; do curl -s $B$p | grep -c 'content="noindex"'; done   # 1 1 1
curl -s $B/ | grep -oE '<link rel="canonical"[^>]*>|"@type":"Organization"'
```
