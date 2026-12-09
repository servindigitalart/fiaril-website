# 00 — Baseline SEO de FIARIL Orthopedics

Fecha: 2026-12-09 · Auditoría forense (Prompt 0). **Solo lectura:** no se modificó código, configuración, variables, DNS ni contenido. Los únicos archivos nuevos están en `docs/seo/`.

## Qué se auditó

| Dato | Valor |
|---|---|
| Commit en producción | `6588a4d` (`origin/main`), «Remove obsolete FIARIL launch maintenance page» |
| Rama de la auditoría | `seo/00-baseline` (creada desde `origin/main`) |
| Astro / Node | 7.4.13 / 22.23.5 |
| Dominio | `https://fiarilorthopedics.com.mx` (apex canónico; `www` y `http` redirigen) |
| Estado de indexación declarado | **Indexable** desde el lanzamiento (`INDEXABLE = true`); el domain gate ya no existe |

> La copia local de `main` estaba 4 commits por detrás (antes del lanzamiento). Cualquier análisis o despliegue hecho desde ella describe un sitio que ya no existe (ver 02, T-01).

## Diagnóstico en una tabla

| Área | Estado | Peor hallazgo |
|---|---|---|
| Correo de los formularios | ⚠ **Sin confirmar en producción** | F-01 P0: el dominio remitente figuraba sin verificar en Resend el 04-12 |
| Lógica de formularios | ✔ | 8/8 E2E con Resend simulado; `enviar.test.ts` en verde |
| Indexabilidad | ⚠ | T-02 P0: `/lab/` indexable |
| Sitemap / robots | ✘ | T-03/T-04 P1: no existen |
| Canonical | ✔ salvo la 404 | T-05 P1 |
| Metadatos | ✔ con mejoras | T-08/T-09 P2: descripciones genéricas, títulos de ficha largos |
| Datos estructurados | ✔ catálogo / ✘ home | T-07 P2 |
| Enlazado interno | ✔ 0 rotos; 7 fichas con solo 2 enlaces entrantes | — |
| Encabezados y `alt` | ✔ | — |
| Rendimiento (laboratorio) | ✔ 96–100, LCP ≤ 1.7 s móvil | R-01 P3 |
| Datos reales (Search Console, CrUX) | ✘ sin acceso | GSC/R-02 P1 |
| Pruebas | ⚠ | T-06 P1: `domain-gate.test.ts` roto |

## Hallazgos P0

1. **F-01: ¿llegan los correos?** El 04-12 el dominio `notificaciones.fiarilorthopedics.com.mx` estaba en `not_started` en Resend. El sitio se lanzó después y no hay registro de que se haya verificado. Si sigue así, **todas las solicitudes de cotización fallan** (el usuario ve un error honesto, pero el lead se pierde). No pude comprobarlo: no tengo acceso a Resend y el sandbox bloqueó `dig`.
2. **F-02: el endpoint nunca se ha probado en Netlify.** Una petición inválida (422, sin correo) lo demostraría; la política de permisos la bloqueó y queda a su decisión.
3. **T-02: `/lab/` es indexable**, en contra de una restricción innegociable.
4. **T-01: la rama remota `seo/production-domain-indexing` conserva el domain gate.** Desplegarla tal cual (o una copia anterior al lanzamiento) como producción apagaría el sitio comercial. *Revisado en la fase 1: fusionarla no lo reintroduce; rebajado a P1.*

## Search Console (sección E del encargo)

- **No hay acceso autorizado** desde este entorno: sin credenciales de Google, sin `gcloud` y sin MCP de Search Console. No se usó ninguna cuenta personal.
- La producción **no tiene** `google-site-verification` en el `<head>` ni archivo `google*.html`. Si existe una propiedad, se verificó por DNS (no comprobable aquí) o aún no existe.
- El aviso de privacidad declara «sin analítica» (03, F-07).
- **Para la fase 2:** que el administrador de FIARIL cree o confirme la propiedad de **dominio** `fiarilorthopedics.com.mx` (verificación TXT en Cloudflare) y conceda acceso a una cuenta de servicio o de OAuth para la API, con permisos de solo lectura. Sin compartir contraseñas.

## Qué está bien y hay que preservar

Canonical absoluto con barra final, redirecciones a apex y `https`, un H1 por página, `alt` correcto, Open Graph por ficha, `BreadcrumbList` en el catálogo, enlazado sin roturas, rendimiento sobresaliente y un sistema de formularios con validación compartida, antispam, idempotencia y éxito solo con aceptación del proveedor.

## Limitaciones de esta auditoría

| No verificado | Por qué | Cómo cerrarlo |
|---|---|---|
| Estado del dominio en Resend y DNS (DKIM, SPF, MX, DMARC) | Sin acceso a Resend; `dig` bloqueado por el sandbox | Comandos en 03, F-01 |
| Variables de Netlify, regla de rate limit, logs de la función | Sin acceso a Netlify | Panel de Netlify (lectura) |
| `/api/enviar` en producción | Petición bloqueada por la política de permisos | 03, F-02 |
| Datos de campo (CrUX/INP) | PSI sin clave: 429 | API key de FIARIL |
| Search Console | Sin acceso autorizado | Fase 2 |
| CrawlSEO / Unlighthouse | No ejecutados: con 42 URLs, el análisis de `dist/` y `curl` cubre el inventario completo; se proponen para el monitoreo (fase 6) | Fase 6 |

## Índice

- [01 — Inventario de URLs](01-urls-inventory.md)
- [02 — Auditoría técnica](02-technical-audit.md)
- [03 — Formularios y correo](03-forms-email-integrity.md)
- [04 — Rendimiento](04-performance-baseline.md)
- [05 — Backlog priorizado](05-prioritized-backlog.md)
- [06 — Fase 1: infraestructura SEO](06-fase-1-infraestructura.md)
- `herramientas/`: scripts de extracción (`heads.mjs`, `links.mjs`, `outline.mjs`), Lighthouse (`run.sh`, `sum.mjs`, resultados) y arnés E2E con Resend simulado. No forman parte del build ni de las pruebas del sitio.
