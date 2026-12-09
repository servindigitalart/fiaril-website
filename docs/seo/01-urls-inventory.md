# 01 — Inventario de URLs

Fecha: 2026-12-09 · Commit auditado: `6588a4d` (`origin/main`, en producción) · Rama de trabajo: `seo/00-baseline`.

## Cómo reproducirlo

```sh
git switch seo/00-baseline && npm run build          # 42 páginas en dist/
# rutas generadas
find dist -name '*.html' | sort
# estado HTTP en producción de cada ruta generada
for f in $(find dist -name '*.html'); do u=/${f#dist/}; u=${u%index.html}; \
  echo "$(curl -s -o /dev/null -w '%{http_code}' https://fiarilorthopedics.com.mx$u) $u"; done | sort
```

Los scripts de extracción usados (`heads.mjs`, `links.mjs`, `outline.mjs`) leen el HTML de `dist/` sin modificar nada. Se pueden mover a `scripts/seo/` en la fase 1 si se aprueba.

## Resumen

| Dato | Valor |
|---|---|
| Páginas HTML generadas | 42 (incluye `404.html`) |
| Devuelven 200 en producción | 42 / 42 |
| Indexables hoy (sin `noindex`, canonical propio) | **42 / 42**: ninguna lleva `noindex`; también `/lab/` (6) y la 404 emiten canonical |
| Deberían ser indexables | 35 (42 − 6 de `/lab/` − la 404) |
| `robots.txt` | **404** (no existe) |
| `sitemap.xml` / `sitemap-index.xml` | **404** (no existen) |
| URLs con parámetros enlazadas internamente | 27 distintas (`?producto=` 21, `?interes=` 4, `?material=` 2) |
| Enlaces internos rotos | 0 |
| Enlaces internos sin barra final | 0 |
| Enlaces externos | solo `mailto:ecolunga@fiarilorthopedics.com.mx` (6 veces) |

## Rutas públicas

Leyenda de «Debería indexarse»: **Sí** = página comercial o institucional canónica · **No** = prueba, utilidad o error.

### Institucionales y de conversión

| URL | 200 | Enlaces entrantes (páginas) | Debería indexarse | Nota |
|---|---|---|---|---|
| `/` | ✔ | 41 | Sí | Incluye las secciones `#nosotros`, `#especialidades`, `#tecnologia` y `#acompanamiento`: **no son páginas propias** |
| `/catalogo/` | ✔ | 41 | Sí | Hub del catálogo |
| `/cotizacion/` | ✔ | 41 | Sí | Conversión principal |
| `/contacto/` | ✔ | 41 | Sí | |
| `/bolsa-de-trabajo/` | ✔ | 41 | Sí | |
| `/privacidad/` | ✔ | 41 | Sí | Legal; indexable sin prioridad |
| `/privacidad/derechos/` | ✔ | 2 | Sí | Formulario ARCO |
| `/terminos/` | ✔ | 41 | Sí | Legal |

### Catálogo: 6 familias, 21 sistemas

| Familia (URL) | Entrantes | Sistemas (entrantes) |
|---|---|---|
| `/catalogo/osteosintesis/` | 16 | `placas-lcp-titanio` (11), `lcp-dcp-grandes-fragmentos` (10), `lcp-dcp-grandes-fragmentos-titanio` (10), `lcp-dcp-pequenos-fragmentos-acero` (10), `lcp-dcp-pequenos-fragmentos-titanio` (6), `anatomico-bloqueado-multisegmento-titanio` (2), `dhs-dcs-acero` (2), `micro-osteosintesis-titanio` (2), `tornillos-canulados-6-5-acero` (2) |
| `/catalogo/intramedulares/` | 13 | `pfna-femur-titanio` (8), `clavo-femur-anterogrado-titanio` (7), `clavo-tibia-expert-titanio` (7), `clavo-transcalcaneo-artrodesis-tobillo` (7), `clavos-elasticos-ten-titanio` (6), `hemiartroplastia-cadera-thompson-lazcano` (3) |
| `/catalogo/extraccion-revision/` | 10 | `extraccion-cadera` (4), `extraccion-clavo-centromedular` (4), `extraccion-tornillos-pernos` (4) |
| `/catalogo/fijacion-externa/` | 8 | `fijacion-externa-ao` (2) |
| `/catalogo/equipos-quirurgicos/` | 8 | `equipos-de-poder-corte-quirurgico` (2) |
| `/catalogo/complementarios/` | 8 | `cerclaje-oseo` (2) |

Todas las fichas cuelgan de `/catalogo/{familia}/{sistema}/`. Relaciones: catálogo → familia → sistema; cada ficha enlaza a su familia (migas), a `/cotizacion/?producto={slug}` y a sistemas relacionados de la misma familia. Siete sistemas solo reciben 2 enlaces (el hub y su familia): no son huérfanos, pero son los más débiles del grafo.

### No comerciales

| URL | 200 | Entrantes | Debería indexarse | Estado actual |
|---|---|---|---|---|
| `/lab/` | ✔ | 5 (solo sus subpáginas) | **No** | Indexable, canonical propio. **Huérfana** desde el sitio comercial |
| `/lab/f01-dot-field/` … `/lab/f05-precision-field/` (5) | ✔ | 1 (`/lab/`) | **No** | Indexables, 42–72 palabras, títulos en inglés |
| `/404.html` y `/404` | ✔ 200 | 0 | **No** | Emite `canonical` a `/404/`, que redirige 301 a `/404` |
| `/maintenance/` | 404 | — | — | Eliminada en `6588a4d` |
| `/api/enviar` | 405 en GET | — | — | Endpoint de la Netlify Function |

### Recursos binarios públicos

| URL | Tamaño | Nota |
|---|---|---|
| `/catalogo/fiaril-catalogo-2026.pdf` | 20.7 MB | 200, indexable por defecto, sin `X-Robots-Tag` |
| `/og.png`, `/favicon.ico`, `/favicon-32.png`, `/apple-touch-icon.png` | — | 200 |

## Parámetros

| Patrón | Dónde se genera | Canonical resultante | Riesgo |
|---|---|---|---|
| `/cotizacion/?producto={slug}` (21) | Botón de cotizar en cada ficha y en el hub | `/cotizacion/` (estático: el canonical ignora la query) | Bajo. Funcional: rellena producto y referencia |
| `/cotizacion/?interes={implantes,equipamiento,acompanamiento,otra}` | Home y footer | `/cotizacion/` | Bajo |
| `/catalogo/?material={titanio,acero}` | Hub del catálogo | `/catalogo/` | Bajo |
| `?utm_*` y cualquier otro | Externos | El de la ruta | Bajo |

Netlify sirve cualquier query con 200 sobre la misma página; el canonical estático evita duplicados. No hace falta bloquear parámetros en `robots.txt` (bloquearlos impediría que Google vea el canonical).

## Normalización y redirecciones (medido en producción)

| Petición | Resultado | Saltos |
|---|---|---|
| `https://fiarilorthopedics.com.mx/catalogo` | 301 → `/catalogo/` | 1 |
| `/Catalogo/`, `/CATALOGO/OSTEOSINTESIS/` | 301 → minúsculas | 1 |
| `/index.html`, `/catalogo/index.html` | **200** (no redirige) | 0 · canonical apunta a la URL limpia |
| `https://www.…/` | 301 → apex | 1 |
| `https://www.…/contacto` | → apex `/contacto` → `/contacto/` | **2** |
| `http://www.…/catalogo` | → `https://www` → apex → `/catalogo/` | **3** |
| `http://…/` | 301 → `https://…/` | 1 |
| `/404/` | 301 → `/404` (200) | 1 |

HSTS: `max-age=31536000` (sin `includeSubDomains` ni `preload`). Certificado Let's Encrypt válido hasta el 22/02/2027.

## Páginas huérfanas

- `/lab/` y sus 5 experimentos: nadie del sitio comercial los enlaza (PRODUCT.md decía «se enlaza desde el footer»; ya no es así). Son descubribles porque estuvieron públicos en `netlify.app` y en el dominio oficial.
- Ninguna página comercial es huérfana.
