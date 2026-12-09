# 05 — Backlog priorizado

Fecha: 2026-12-09. Cada ítem remite a la evidencia del documento indicado. **Nada de esto está implementado**: espera autorización.

Columnas: **Fase** = prompt del plan en que se ejecutaría · **Autoriza** = quién tiene que aprobarlo.

## P0: riesgo de pérdida de leads o de indexabilidad

| ID | Qué | Por qué | Fase | Esfuerzo | Riesgo | Autoriza | Ref. |
|---|---|---|---|---|---|---|---|
| F-01 | Confirmar que `notificaciones.fiarilorthopedics.com.mx` está **verificado en Resend** y revisar si ha habido `provider-error` desde el lanzamiento | Si no lo está, ningún formulario entrega correo: cero leads | Inmediato (solo lectura) | 15 min | Ninguno | Titular de Resend/Netlify | 03 |
| F-02 | Petición inválida a `/api/enviar` en producción (422 esperado, sin correo) | Primera prueba de parseo y empaquetado en Netlify | Inmediato | 1 min | Ninguno: no llega a Resend | Usted (la política de permisos lo bloqueó) | 03 |
| T-02 | `noindex` en `/lab/*` (prop en `Base.astro` y `X-Robots-Tag`), sin bloquear en robots | Incumple la restricción «/lab/ fuera del índice» | 1 | 30 min | Bajo, cubierto por prueba | Usted | 02 |
| T-01 | Cerrar la rama `seo/production-domain-indexing` y desplegar solo desde `origin/main` | Contiene el domain gate: desplegarla como producción apagaría el sitio (revisado: P1, ver 06) | 1 | 5 min | Nulo | Usted (GitHub) | 02 |

## P1: problemas técnicos importantes

| ID | Qué | Fase | Esfuerzo | Riesgo | Ref. |
|---|---|---|---|---|---|
| T-03 | `@astrojs/sitemap` con filtro (35 URLs, sin `/lab/` ni 404) | 1 | 30 min | Bajo | 02 |
| T-04 | `public/robots.txt` con `Allow: /` y la línea `Sitemap:` | 1 | 5 min | Muy bajo | 02 |
| T-05 | 404 con `noindex` y sin canonical | 1 | 5 min | Nulo | 02 |
| T-06 | Reemplazar `tests/domain-gate.test.ts` por una prueba de «sin gate, sin `noindex` en la home» | 1 | 15 min | Nulo | 02 |
| — | Prueba de build que valide sobre `dist/`: `noindex` solo en `/lab/*` y 404; canonical = URL propia en el dominio oficial; sitemap = conjunto de canonicals indexables | 1 | 1 h | Nulo | 02 |
| F-02b | E2E con Resend simulado en el repositorio (el arnés de esta auditoría, movido a `tests/e2e/`) | 1 o 6 | 1 h | Nulo: nunca sale a la red | 03 |
| GSC | Acceso de FIARIL a Search Console (propiedad de dominio), envío del sitemap e inspección de URLs clave | 2 | — | Nulo | 00 |
| F-07 | Definir cómo medir solicitudes de cotización sin analítica (folios `COT-` en logs/Resend) | 2/6 | — | — | 03 |
| — | Actualizar PRODUCT.md, DECISIONS (D-008/D-036 superadas) y docs/17 al estado real | 1 | 30 min | Nulo | 02 (T-15) |

## P2: mejoras de posicionamiento

| ID | Qué | Fase | Requiere aprobación de contenido |
|---|---|---|---|
| T-07 | JSON-LD `Organization` + `WebSite` en la home, solo con datos confirmados | 1 | Sí (qué datos publicar) |
| T-08 | Descripciones específicas para `/` y `/contacto/` | 3 | Sí |
| T-09 | Títulos de ficha `{Sistema} · FIARIL Orthopedics` (sin la familia) | 3/4 | Sí |
| T-10 | Valorar una página propia de acompañamiento técnico **solo** con contenido real confirmado | 3/5 | Sí, y datos [P] |
| F-03 | Confirmar `MAIL_FROM`; decidir DMARC | — | FIARIL |
| F-04 | Comprobar el reintento con la misma clave de idempotencia tras un error | Prueba real | — |
| — | Enlazado entre fichas de familias distintas cuando haya una relación real (p. ej. extracción ↔ sistema que extrae) | 4 | Sí |
| — | Investigación de consultas reales (Search Console tras 4–8 semanas de datos) | 3 | — |

## P3: optimizaciones futuras

| ID | Qué |
|---|---|
| T-11 | Reducir saltos en `www`/`http` (configuración de dominios: requiere autorización) |
| T-12 | `/index.html` 200: dejarlo, el canonical lo resuelve |
| T-13 | PDF de 20.7 MB: valorar una versión comprimida |
| T-14 | Imagen social específica para páginas institucionales |
| F-05 | Contrastar `producto` con el catálogo en el servidor (fuera de fases SEO) |
| F-06 | Envío sin JavaScript |

## Orden propuesto

1. **Hoy, sin tocar código:** F-01 y F-02. Si F-01 falla, nada de lo demás importa hasta que el correo funcione.
2. **Fase 1 (una rama, un PR):** T-02, T-05, T-04, T-03, T-06, prueba de build, T-07 (si se aprueban los datos), documentación. Prueba E2E de formularios antes y después.
3. **Fase 2:** Search Console con la cuenta de FIARIL.
4. **Fases 3–4:** títulos, descripciones y enlazado, siempre como propuesta previa.

## Rendimiento

Sin acción correctiva: todas las páginas medidas tienen Performance 96–100 y LCP de laboratorio ≤ 1.7 s en móvil (04). Pendiente: datos de campo (R-02, P1 de medición) y confirmar el posible falso positivo de contraste (R-01, P3).
