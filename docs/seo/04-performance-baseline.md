# 04 — Baseline de rendimiento

Fecha: 2026-12-09 07:56 UTC · Producción (`https://fiarilorthopedics.com.mx`, commit `6588a4d`).

## Tipo de datos

| Fuente | Tipo | Disponible |
|---|---|---|
| Lighthouse 12.8.2 local (Chrome headless, macOS) | **Laboratorio** | ✔ |
| PageSpeed Insights API | Laboratorio + campo (CrUX) | ✘ La API sin clave respondió `429 Quota exceeded` (cuota anónima compartida). Hace falta una API key de un proyecto de Google Cloud de FIARIL |
| CrUX / Core Web Vitals de Search Console | **Campo (usuarios reales)** | ✘ Sin acceso. El sitio es nuevo: es probable que CrUX aún no tenga tráfico suficiente |

**Todos los números de abajo son de laboratorio.** No describen la experiencia real de los usuarios. **INP** es una métrica de campo: no existe en laboratorio; TBT se usa solo como indicador aproximado.

Configuración: móvil = preset por defecto (Moto G Power emulado, 4× CPU, red simulada lenta 4G, `throttlingMethod: simulate`); escritorio = `--preset=desktop`. Una ejecución por URL, salvo la home móvil (3). Reproducir: `docs/seo/herramientas/run.sh` y `sum.mjs`; salida completa en `herramientas/lighthouse-2026-12-09.txt`.

## Resultados (móvil)

| URL | Perf | A11y | BP | SEO | LCP | FCP | TBT | CLS | Transferido |
|---|---|---|---|---|---|---|---|---|---|
| `/` (3 ejecuciones) | 100 / 96 / 100 | 100 | 100 | 100 | 1.3 s | 1.0–1.1 s | 0 / 221 / 0 ms | 0 | 109 KB |
| `/catalogo/` | 100 | **97** | 100 | 100 | 1.6 s | 1.1 s | 0 | 0 | 157 KB |
| `/contacto/` | 100 | 100 | 100 | 100 | 1.2 s | 1.1 s | 0 | 0 | 47 KB |
| `/cotizacion/` | 100 | 100 | 100 | 100 | 1.7 s | 1.1 s | 0 | 0 | 155 KB |
| `/bolsa-de-trabajo/` | 100 | 100 | 100 | 100 | 1.2 s | 1.0 s | 8 ms | 0 | 50 KB |
| `/catalogo/osteosintesis/` | 100 | 100 | 100 | 100 | 1.2 s | 1.0 s | 0 | 0 | 81 KB |
| `/catalogo/osteosintesis/placas-lcp-titanio/` | 100 | 100 | 100 | 100 | 1.2 s | 1.1 s | 0 | 0 | 73 KB |
| `/catalogo/intramedulares/pfna-femur-titanio/` | 100 | 100 | 100 | 100 | 1.5 s | 1.0 s | 0 | 0 | 183 KB |
| `/catalogo/extraccion-revision/extraccion-clavo-centromedular/` | 99 | 100 | 100 | 100 | 1.7 s | 1.3 s | 0 | 0 | 192 KB |

Escritorio: `/` 100/100/100/100, LCP 0.4 s, 316 KB · `/catalogo/` 100/97/100/100, LCP 0.5 s, 319 KB.

«Especialidades», «Nosotros» y «Acompañamiento técnico» no son páginas, son secciones de `/` (ver 02, T-10). Quedan cubiertas por la medición de la home.

## Lectura

- Todas las páginas cumplen con holgura los umbrales «bueno» de laboratorio (LCP < 2.5 s, CLS < 0.1). **El rendimiento no es un cuello de botella para el SEO.** Prioridad: no degradarlo.
- El bundle de three.js (`scroll-stage`, 583 KB) se carga con `import()` diferido y no forma parte de la carga inicial. Está bien así y no debe pasar a importarse de forma estática.
- La única variación (TBT 221 ms en una ejecución de la home) es ruido normal entre ejecuciones; para vigilar regresiones hacen falta medianas de 3–5 ejecuciones.
- La categoría SEO de Lighthouse (100) **no** comprueba sitemap, `noindex` en `/lab/` ni la calidad de los canonicals: no sustituye a la auditoría 02.

## Hallazgos

### R-01 · P3 · Contraste en el ticker de referencias de `/catalogo/`

- **Evidencia:** `color-contrast` falla en 5 `span.ticker-item`: `#afb8c0` sobre `#f7f7f7`, 1.87:1 (`src/pages/catalogo/index.astro:121-123,400`).
- **Contexto:** el ticker es decorativo (`aria-hidden="true"`) y está en la sección navy, donde `#afb8c0` sobre navy da 7.8:1. Probablemente axe calculó mal el fondo; hay que confirmarlo visualmente antes de tocar nada.
- **Impacto:** nulo en SEO; posible falso positivo de accesibilidad.
- **Verificación:** captura de la sección y medición del color de fondo real.

### R-02 · P1 (medición) · Sin datos de campo

- **Recomendación:** clave de PageSpeed Insights (proyecto de Google Cloud de FIARIL) y el informe Core Web Vitals de Search Console en la fase 2. Lighthouse CI con medianas de 3 ejecuciones en la fase 6.
