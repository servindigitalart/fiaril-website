# 02 — Auditoría técnica SEO

Fecha: 2026-12-09 · Commit auditado: `6588a4d` (producción) · Solo lectura: no se modificó código, configuración ni DNS.

Severidad: **P0** riesgo de pérdida de leads o de indexabilidad · **P1** problema técnico importante · **P2** mejora de posicionamiento · **P3** optimización futura.

## Estado de partida

El lanzamiento se hizo en cuatro commits en `origin/main` (`0762f94` → `6588a4d`): `site` = `https://fiarilorthopedics.com.mx`, `INDEXABLE = true` en `Base.astro`, domain gate y página de mantenimiento eliminados. Producción coincide con ese commit (comprobado con `curl`: canonical, `og:url` y ausencia de `noindex` en la home).

Lo que funciona y no hay que tocar:

| Área | Estado | Evidencia |
|---|---|---|
| Dominio canónico | ✔ apex `https`, `www` → apex 301, `http` → `https` 301 | `curl -sI` |
| Canonical | ✔ absoluto al dominio oficial, con barra final, sin query | `heads.mjs` sobre `dist/` |
| `trailingSlash: 'always'` | ✔ las URLs sin barra redirigen 301; los enlaces internos llevan barra | `links.mjs`: 0 enlaces sin barra |
| Enlaces internos | ✔ 0 rotos | `links.mjs` |
| H1 | ✔ exactamente uno por página; ninguna página salta niveles | `outline.mjs` |
| `alt` | ✔ todas las imágenes de contenido tienen `alt` descriptivo; las decorativas llevan `alt=""` | `heads.mjs` + revisión manual |
| Open Graph | ✔ `og:title`, `og:description`, `og:image` 1200×630 (por ficha en el catálogo), `og:locale es_MX`, `og:url` | `Base.astro` |
| JSON-LD del catálogo | ✔ `BreadcrumbList` + `CollectionPage`/`WebPage`; JSON válido en las 28 páginas | `heads.mjs` |
| `lang="es"` | ✔ | `Base.astro:43` |
| HTTPS | ✔ Let's Encrypt hasta 22/02/2027, HSTS 1 año | `openssl s_client` |

## Hallazgos

### T-01 · P1 (revisado en la fase 1; era P0) · Rama obsoleta con el domain gate

- **Evidencia:** la rama remota `seo/production-domain-indexing` (`209f18d`) parte de `0734ed9`, anterior al lanzamiento, y su árbol **conserva** `netlify/edge-functions/domain-gate.ts` y `src/pages/maintenance.astro`. Su único commit cambia `site` al dominio oficial, cambio que ya está en `main` idéntico. Revisión completa: `06-fase-1-infraestructura.md`.
- **Corrección respecto al baseline:** fusionarla **no** reintroduciría el gate. Git conserva el borrado de `main` porque la rama no modifica esos archivos. El riesgo real es **desplegar esa rama tal cual como producción** (o resetear `main` a ella): el dominio oficial volvería a la página de mantenimiento y `/api/enviar` quedaría reescrito. Lo mismo ocurre con cualquier copia local anterior a `0762f94`.
- **Recomendación:** considerarla obsoleta; borrarla requiere autorización. Desplegar solo desde `origin/main`. Desde la fase 1, `tests/domain-gate.test.ts` falla si el gate o la página de mantenimiento reaparecen.
- **Riesgo de implementación:** nulo.
- **Verificación:** `git diff 6588a4d origin/seo/production-domain-indexing -- astro.config.mjs` (vacío) y `node tests/domain-gate.test.ts`.

### T-02 · P0 · `/lab/` es indexable en producción

- **Evidencia:** `curl -s https://fiarilorthopedics.com.mx/lab/` devuelve 200 con `<link rel="canonical" href="https://fiarilorthopedics.com.mx/lab/">` y sin `meta robots` ni `X-Robots-Tag`. Igual en los 5 experimentos. `Base.astro` aplica `INDEXABLE = true` a todas las páginas sin excepción.
- **Afecta:** `/lab/`, `/lab/f01-dot-field/` … `/lab/f05-precision-field/`; `src/layouts/Base.astro:12,49`; `src/pages/lab/*.astro`.
- **Impacto:** incumple una restricción innegociable del proyecto. Seis páginas de 42–72 palabras, con títulos en inglés y sin valor comercial, compiten con las fichas por presupuesto de rastreo y diluyen la calidad percibida del sitio.
- **Recomendación:** añadir a `Base.astro` una prop `noindex` que emita `<meta name="robots" content="noindex">` y omita canonical/`og:url`/JSON-LD; usarla en `src/pages/lab/*`. Reforzar con `X-Robots-Tag: noindex` para `/lab/*` en `netlify.toml`. **No** bloquear `/lab/` en `robots.txt`: Google no podría leer el `noindex`. Excluir `/lab/` del sitemap.
- **Riesgo:** bajo. Un error en la condición podría propagar `noindex` a todo el sitio; se cubre con una prueba sobre `dist/` que exija `noindex` solo en `/lab/*` y la 404.
- **Verificación:** `curl -s https://fiarilorthopedics.com.mx/lab/ | grep -c 'name="robots" content="noindex"'` = 1 y `curl -sI …/lab/ | grep -i x-robots-tag`; la home debe seguir sin `noindex`. Después, inspección de URL en Search Console.

### T-03 · P1 · No hay sitemap

- **Evidencia:** `/sitemap.xml` y `/sitemap-index.xml` → 404 en producción. `astro.config.mjs` no tiene integraciones; `package.json` no incluye `@astrojs/sitemap`. D-036 los posponía hasta el lanzamiento, que ya ocurrió.
- **Afecta:** `astro.config.mjs`, `package.json`.
- **Impacto:** el sitio es pequeño y está bien enlazado, así que Google puede descubrirlo igual, pero sin sitemap no se puede enviar en Search Console ni usar su informe de cobertura por sitemap, y las 21 fichas se descubren más despacio.
- **Recomendación:** `@astrojs/sitemap` (3.7.7, oficial; validar con Astro 7.4.13 en el build) con `filter` que deje fuera `/lab/*` y `/404*`. Resultado esperado: 35 URLs (7 institucionales + hub del catálogo + 6 familias + 21 fichas), todas canónicas, con barra final y en `https://fiarilorthopedics.com.mx`. Sin `priority`/`changefreq` (Google los ignora). `lastmod` solo si refleja cambios reales.
- **Riesgo:** bajo. Que el sitemap incluya URLs no canónicas o del dominio Netlify: se cubre con una prueba que compare el sitemap con los canonicals de `dist/`.
- **Verificación:** `curl -s https://fiarilorthopedics.com.mx/sitemap-index.xml`; contar `<loc>` y comprobar que cada uno devuelve 200 sin redirección y que su canonical es él mismo.

### T-04 · P1 · No hay `robots.txt`

- **Evidencia:** `/robots.txt` → 404 (sirve la página 404 HTML).
- **Afecta:** `public/robots.txt` (no existe).
- **Impacto:** un 404 en `robots.txt` equivale a «permitir todo», así que **no bloquea** a Googlebot. Falta la declaración del sitemap y cada rastreador recibe una página HTML de 11 KB en lugar de un texto.
- **Recomendación:** `public/robots.txt` mínimo: `User-agent: *`, `Allow: /` y `Sitemap: https://fiarilorthopedics.com.mx/sitemap-index.xml`. No poner `Disallow: /lab/` (ver T-02). No bloquear `/_astro/`: Google necesita CSS y JS para renderizar.
- **Riesgo:** muy bajo; el error típico (`Disallow: /`) se evita con una prueba.
- **Verificación:** `curl -s -w '%{http_code} %{content_type}' …/robots.txt` → `200 text/plain`; informe de robots.txt en Search Console.

### T-05 · P1 · La página 404 es indexable y su canonical apunta a una redirección

- **Evidencia:** `curl -s …/no-existe/` → 404 con `<link rel="canonical" href="https://fiarilorthopedics.com.mx/404/">`; `/404/` → 301 → `/404` → 200. `/404.html` → 200.
- **Afecta:** `src/pages/404.astro`, `src/layouts/Base.astro:40`.
- **Impacto:** Google ignora el HTML de las respuestas 404, pero `/404` y `/404.html` responden **200** con contenido de error indexable (soft 404) y un canonical que encadena una redirección.
- **Recomendación:** la 404 usa la misma prop `noindex` de T-02 (sin canonical ni `og:url`). Mantener el código 404 real que Netlify ya devuelve.
- **Riesgo:** nulo.
- **Verificación:** `curl -s …/no-existe/ | grep -E 'canonical|robots'` → solo `noindex`; `curl -o /dev/null -w '%{http_code}' …/no-existe/` → 404.

### T-06 · P1 · `tests/domain-gate.test.ts` falla

- **Evidencia:** `node tests/domain-gate.test.ts` → `ERR_MODULE_NOT_FOUND: …/netlify/edge-functions/domain-gate.ts`. El commit `f629d06` borró la función y dejó la prueba.
- **Afecta:** `tests/domain-gate.test.ts`.
- **Impacto:** una suite en rojo impide montar CI con pruebas obligatorias (fase 6) y enmascara fallos reales.
- **Recomendación:** eliminar la prueba o sustituirla por la inversa: comprobar que **no** existe ningún gate y que la home no lleva `noindex` (cubre T-01).
- **Riesgo:** nulo.
- **Verificación:** `for t in tests/*.test.ts; do node $t || exit 1; done`.

### T-07 · P2 · La home y las páginas institucionales no tienen JSON-LD

- **Evidencia:** `heads.mjs`: `—` en `/`, `/contacto/`, `/cotizacion/`, `/bolsa-de-trabajo/`.
- **Afecta:** `src/pages/index.astro` (no pasa `jsonLd`).
- **Impacto:** Google no recibe una entidad `Organization` explícita (nombre, logo, URL, contacto) para el panel de marca y la consolidación de la entidad FIARIL.
- **Recomendación:** `Organization` + `WebSite` en la home **solo con datos confirmados**: nombre «FIARIL Orthopedics», `url`, `logo` (archivo existente) y, si FIARIL lo autoriza, `email`. Sin `address`, `telephone`, `sameAs`, `areaServed` ni certificaciones mientras sigan [P]. No usar `MedicalOrganization` ni `LocalBusiness` (FIARIL no es clínica ni tiene sede pública confirmada). `Product` sigue descartado (D-058).
- **Riesgo:** bajo. Publicar un dato no confirmado: se revisa campo a campo con PRODUCT.md.
- **Verificación:** Rich Results Test y validator.schema.org sobre la home.

### T-08 · P2 · Descripciones genéricas o ausentes

- **Evidencia:** `/`, `/contacto/`, `/404` y `/lab/f0*` usan la descripción por defecto de `Base.astro` (85 caracteres, el lema). En la home coincide con el texto del hero; en `/contacto/` no describe la página.
- **Afecta:** `src/pages/index.astro`, `src/pages/contacto.astro`.
- **Impacto:** snippets poco informativos para quien busca un proveedor; Google probablemente reescribirá el snippet.
- **Recomendación:** proponer en la fase 3 descripciones específicas (≈120–155 caracteres) para la home y `/contacto/`, con aprobación de FIARIL: es copy.
- **Riesgo:** bajo; cambio de contenido aprobado.
- **Verificación:** `heads.mjs`: ninguna página indexable con la descripción por defecto.

### T-09 · P2 · Títulos largos en las fichas del catálogo

- **Evidencia:** 17 de 21 fichas superan 60 caracteres (58–102). Patrón: `{Sistema} · {Familia} · FIARIL`, p. ej. «Sistema de clavos elásticos intramedulares de titanio (TEN) · Intramedulares y reconstrucción · FIARIL» (102).
- **Afecta:** `src/pages/catalogo/[familia]/[producto].astro`.
- **Impacto:** Google trunca hacia ~600 px; la familia ocupa el espacio y la marca casi nunca se ve.
- **Recomendación:** quitar la familia del `<title>` (ya está en migas y JSON-LD): `{Sistema} · FIARIL Orthopedics`. No toca el H1 ni el copy visible. Proponer en la fase 3/4 con la matriz de títulos.
- **Riesgo:** bajo.
- **Verificación:** longitud de `<title>` en `dist/`.

### T-10 · P2 · Especialidades, Nosotros y Acompañamiento técnico son secciones de la home, no páginas

- **Evidencia:** solo existen como anclas (`/#especialidades`, `/#nosotros`, `/#acompanamiento`); no hay rutas propias.
- **Afecta:** arquitectura de información; `src/pages/index.astro`.
- **Impacto:** la propuesta diferencial —acompañamiento técnico en el procedimiento— no tiene una URL que pueda posicionar para búsquedas como «acompañamiento técnico quirúrgico» o «proveedor de implantes con soporte en quirófano». «Especialidades» lo cubren las familias del catálogo, que sí tienen páginas.
- **Recomendación:** no crear páginas ahora. Una página de acompañamiento técnico solo tiene sentido con contenido real que FIARIL aún no ha confirmado (alcance, cobertura, perfil del personal: [P] en PRODUCT.md). Si se crea con el mismo texto de la home sería una página delgada. Decisión de contenido para la fase 3.
- **Riesgo:** medio (contenido no validado). Por eso queda como recomendación.
- **Verificación:** no aplica hasta que haya contenido aprobado.

### T-11 · P3 · Cadenas de redirección en `www` y `http`

- **Evidencia:** `http://www.…/catalogo` → 3 saltos; `https://www.…/contacto` → 2 saltos.
- **Afecta:** configuración de dominios en Netlify (fuera del repositorio).
- **Impacto:** menor: Googlebot sigue hasta 10 saltos y casi nadie enlaza esas variantes.
- **Recomendación:** no tocar sin autorización. Si se quiere, una regla `https://www.fiarilorthopedics.com.mx/* https://fiarilorthopedics.com.mx/:splat 301!` en `netlify.toml` ahorra un salto, pero no elimina el `http`→`https` previo.
- **Riesgo:** bajo-medio (redirecciones de dominio).
- **Verificación:** `curl -sL -o /dev/null -w '%{num_redirects}'`.

### T-12 · P3 · `/index.html` responde 200

- **Evidencia:** `/index.html` y `/catalogo/index.html` → 200 sin redirección.
- **Impacto:** mínimo: el canonical apunta a la URL limpia y nadie las enlaza.
- **Recomendación:** dejarlo. El canonical lo resuelve.
- **Verificación:** canonical de `/catalogo/index.html` = `/catalogo/`.

### T-13 · P3 · PDF del catálogo de 20.7 MB

- **Evidencia:** `/catalogo/fiaril-catalogo-2026.pdf`, `content-length: 20742539`, sin `X-Robots-Tag`.
- **Impacto:** indexable (puede ser bueno: el PDF contiene el catálogo completo) pero pesado para móviles; puede competir con las fichas HTML por las mismas consultas.
- **Recomendación:** mantenerlo indexable salvo que FIARIL prefiera lo contrario; valorar una versión comprimida en la fase 4. Vigilar en Search Console si el PDF se posiciona por encima de las fichas.
- **Verificación:** Search Console › Páginas, filtrado por `.pdf`.

### T-14 · P3 · Imagen social y Twitter Card genéricas fuera del catálogo

- **Evidencia:** `/og.png` en home, contacto, cotización, legal; solo `twitter:card`; no hay `twitter:title`/`description`/`image` (X usa Open Graph como respaldo).
- **Impacto:** cosmético.
- **Recomendación:** ninguna acción ahora.

### T-15 · P2 · Documentación desactualizada respecto a producción

- **Evidencia:** PRODUCT.md dice «`noindex` global hasta el lanzamiento» y «el Lab se enlaza desde el footer»; DECISIONS D-008/D-036 siguen como vigentes; `docs/17-correo-resend.md` describe el domain gate como si siguiera activo (paso 3 de la checklist).
- **Impacto:** decisiones futuras tomadas sobre premisas falsas (p. ej. creer que el sitio no se indexa).
- **Recomendación:** registrar el lanzamiento en DECISIONS y actualizar PRODUCT.md y docs/17 al cerrar la fase 1.
- **Riesgo:** nulo.

## Comprobaciones sin hallazgo

- No hay canonicals hacia `netlify.app` en el build actual (`grep -rl netlify.app dist` → vacío).
- No hay `noindex` accidental en páginas comerciales.
- Las 27 URLs con parámetros conservan el canonical sin query.
- `hreflang`: no aplica (un solo idioma).
- Mayúsculas en rutas: Netlify redirige a minúsculas.

## Riesgo regulatorio fuera del alcance SEO

PRODUCT.md marca como [P] decidir con asesoría legal si la publicidad de dispositivos médicos (COFEPRIS) exige avisos o restringir las fichas a profesionales de la salud. Las fichas ya son públicas e indexables. No es un problema técnico de SEO, pero indexarlas amplifica su alcance: conviene que FIARIL lo confirme antes de promoverlas activamente.
