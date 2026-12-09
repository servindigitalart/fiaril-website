# 03 — Integridad de formularios y correo

Fecha: 2026-12-09 · Commit auditado: `6588a4d` (producción) · Solo lectura: no se modificó lógica, destinatarios, plantillas, variables ni DNS.

Este documento es la línea base que **cada fase SEO** debe conservar. Cualquier cambio en páginas, layouts, scripts, funciones o configuración de Netlify debe repetir las pruebas de la sección «Pruebas».

## Arquitectura verificada en el código

```
/cotizacion/ /contacto/ /bolsa-de-trabajo/ /privacidad/derechos/
  └─ Formulario.astro + Campo.astro  (campos generados desde src/forms/definiciones.ts)
       └─ src/scripts/forms.ts  → fetch POST /api/enviar (multipart, Accept: application/json, timeout 45 s)
            └─ netlify/functions/enviar.ts  (config.path = '/api/enviar', rateLimit Netlify 6/min por IP+dominio)
                 ├─ valida con las mismas definiciones (definiciones.ts)
                 ├─ honeypot `sitio-web` · tiempo mínimo 3 s · límite propio 8/10 min por IP · clave de idempotencia
                 └─ Resend SDK 6.41.0 → un correo: To + Cc + Reply-To del solicitante; plantillas en lib/correo.ts
```

Producción: `GET https://fiarilorthopedics.com.mx/api/enviar` → **405** con la página HTML del propio manejador. Confirma que la función está desplegada y enrutada en el dominio oficial (con el domain gate eliminado, ya no se reescribe a `/maintenance/`).

## Los cuatro formularios

| Formulario | Página | Obligatorios | Opcionales | Ocultos / técnicos |
|---|---|---|---|---|
| `cotizacion` | `/cotizacion/` | `interes` (implantes, equipamiento, consumibles, acompanamiento, otra), `mensaje` ≤2000, `nombre` ≤120, `institucion` ≤160, `perfil` (compras, cirugia, quirofano, otro), `email` ≤254, `privacidad` | `telefono` ≤30 `[0-9+()\-.\s]{7,30}` | `producto` ≤160, `producto_slug` ≤80 `[a-z0-9-]+` |
| `candidatura` | `/bolsa-de-trabajo/` | `nombre`, `email`, `area` ≤120, `mensaje` ≤600, `cv` (PDF ≤4 MB), `privacidad` | `telefono` | — |
| `contacto` | `/contacto/` | `nombre`, `email`, `motivo` (informacion, productos, acompanamiento, otro), `mensaje` ≤2000, `privacidad` | `institucion` ≤160 | — |
| `privacidad` | `/privacidad/derechos/` | `nombre`, `email`, `derecho` (6 opciones ARCO+), `mensaje` ≤3000, `privacidad` | `relacion`, `representante` | — |

Todos llevan además `formulario`, `sitio-web` (honeypot), y el script añade `tiempo` y `clave`.

## Destinatarios, asuntos y folios (fuente: `netlify/functions/enviar.ts:10-16`, `lib/correo.ts`)

| Formulario | To | Cc | Reply-To | Asunto | Folio |
|---|---|---|---|---|---|
| cotizacion | ecolunga@ | emedrano@, iperez@ | correo del solicitante | `[FIARIL] Nueva solicitud de cotización — {nombre}` | `COT-AAMMDD-XXXXXX` |
| candidatura | emedrano@ | iperez@ | solicitante | `[FIARIL] Nueva solicitud de empleo — {nombre}` | `EMP-…` |
| contacto | emedrano@ | iperez@ | solicitante | `[FIARIL] Nuevo mensaje de contacto — {nombre}` | `CON-…` |
| privacidad | ecolunga@ | — | solicitante | `[FIARIL] Solicitud de privacidad — {derecho}` | `ARCO-…` |

Dominio de todos los buzones: `@fiarilorthopedics.com.mx`. Coincide con `docs/17-correo-resend.md`. Sin Bcc. El remitente es `MAIL_FROM`, nunca el correo del usuario.

## Controles verificados en el código

| Control | Dónde | Estado |
|---|---|---|
| Validación compartida cliente/servidor | `definiciones.ts` → `Campo.astro` (atributos `required`, `maxlength`, `pattern`) y `enviar.ts:88-115` | ✔ mismas reglas; el regex de correo está duplicado literalmente en `forms.ts:57` (idéntico a `EMAIL`) |
| Inyección de cabeceras en el asunto | `enviar.ts:41,108`: elimina controles y colapsa saltos en campos de una línea | ✔ |
| Escapado HTML en el correo | `correo.ts:18` | ✔ |
| Honeypot | `Formulario.astro:20`, `enviar.ts:78`: 200 silencioso sin envío | ✔ |
| Tiempo mínimo | `enviar.ts:80-81`: <3 s → 400 `too-fast` | ✔ |
| Rate limit | Netlify `config.rateLimit` 6/60 s + mapa propio 8/10 min por instancia | ✔ (la regla de Netlify no es verificable sin el panel o el log de deploy) |
| Idempotencia | `forms.ts:77,135,165` clave UUID por intento, nueva tras cualquier edición; `enviar.ts:132` la pasa a Resend como `{tipo}-{clave}` | ✔ |
| Doble envío | botón bloqueado (`forms.ts:151`), 409 `busy` si Resend detecta concurrencia | ✔ |
| Adjunto PDF | `enviar.ts:90-98`: extensión `.pdf`, cabecera `%PDF-`, ≤4 MB, rechaza `/JavaScript`, `/JS`, `/Launch`, `/EmbeddedFile`, `/RichMedia`, `/XFA`; nombre `CV-{nombre}-{folio}.pdf` | ✔ |
| Éxito solo si Resend acepta | `enviar.ts:134-140`, `forms.ts:177` exige `res.ok && body.ok && body.folio` | ✔ nunca se simula |
| Falta de configuración | sin `MAIL_FROM` o `RESEND_API_KEY` → 503 `unavailable` | ✔ |
| Errores y reintentos | mensajes por código; los datos se conservan en el formulario | ✔ |
| Logs | solo `tipo`, `folio`, `result`, nombre y status del error de Resend | ✔ sin datos personales |
| Producto desde la ficha | `?producto={slug}` → solo slugs del mapa `#catalogo-productos` (`Object.hasOwn`), rellena `producto` y `producto_slug`; el correo muestra «Producto del catálogo: {nombre} · ref. {slug}» | ✔ |

## Variables de entorno (sin valores)

| Variable | Uso | Estado según docs/17 (2026-12-04) | Verificable desde aquí |
|---|---|---|---|
| `RESEND_API_KEY` | `enviar.ts:151` | definida en Production, Deploy Previews y Branch deploys | No: sin acceso a Netlify |
| `MAIL_FROM` | `enviar.ts:118` | definida; valor pendiente de confirmación por FIARIL | No |

En el `.env` local hay una variable (no se leyó su contenido). `.env*` está en `.gitignore`.

## Hallazgos

### F-01 · P0 · No se puede confirmar que el dominio remitente esté verificado en Resend

- **Evidencia:** `docs/17-correo-resend.md` (2026-12-04): dominio `notificaciones.fiarilorthopedics.com.mx` en estado **not_started**, «no operativo hasta verificar el DNS». Desde entonces el sitio se lanzó (commits `0762f94`–`6588a4d`) y no hay registro de que el DNS se haya completado. Las consultas DNS y el acceso a Resend no estuvieron disponibles en esta auditoría (el sandbox bloqueó `dig`).
- **Afecta:** los cuatro formularios en producción.
- **Impacto:** si el dominio sigue sin verificar, **cada envío real devuelve 502** («El servicio de correo no aceptó el envío») y FIARIL no recibe ninguna solicitud de cotización. El usuario ve el error (no hay falso éxito), pero el lead se pierde. Es el mayor riesgo comercial del sitio hoy.
- **Recomendación:** verificar hoy, en este orden: (1) Resend › Domains: estado del dominio; (2) DNS públicos con los comandos de abajo; (3) Resend › Emails/Logs: ¿hay envíos fallidos desde el lanzamiento? (4) logs de la función en Netlify: buscar `provider-error` (sin datos personales).
- **Riesgo de implementación:** ninguno en la verificación. Añadir DNS en Cloudflare requiere autorización de FIARIL.
- **Verificación:**

  ```sh
  for q in "TXT resend._domainkey.notificaciones" "MX send.notificaciones" "TXT send.notificaciones" "CNAME rsend.notificaciones" "TXT _dmarc"; do
    set -- $q; printf '%-40s ' "$2"; dig +short $1 $2.fiarilorthopedics.com.mx @1.1.1.1 | tr '\n' ' '; echo
  done
  ```
  Esperado: los valores de la tabla de docs/17. Luego Resend › Domains → `verified`.

### F-02 · P1 · El flujo en producción nunca se ha probado de extremo a extremo

- **Evidencia:** docs/17 lista como «no verificado» que `req.formData()` reciba el multipart en Netlify y que el empaquetador siga la importación de `src/forms/definiciones.ts`. Ningún envío real se ha hecho.
- **Impacto:** un fallo de empaquetado o de parseo rompería todos los formularios sin que nadie lo note.
- **Recomendación (sin enviar correo):** una petición deliberadamente inválida verifica parseo y empaquetado sin llegar a Resend:

  ```sh
  curl -s -H 'accept: application/json' --form-string formulario=contacto --form-string tiempo=5000 \
    --form-string clave=auditoria-seo-000000000001 --form-string motivo=otro \
    https://fiarilorthopedics.com.mx/api/enviar
  # esperado: 422 {"ok":false,"code":"invalid","fields":{"nombre":"required","email":"required","mensaje":"required","privacidad":"required"}}
  ```
  Se intentó en esta auditoría y la política de permisos lo bloqueó por ser una petición a producción: **requiere su autorización**. Después, el envío real controlado de la sección «Prueba real».
- **Verificación:** respuesta 422 con `fields`; un 500 o un 400 `invalid` sin `fields` indicaría un problema de parseo o empaquetado.

### F-03 · P2 · El remitente `MAIL_FROM` sigue pendiente de confirmación y no hay DMARC

- **Evidencia:** PRODUCT.md marca `MAIL_FROM` como [P]; docs/17 registra la ausencia de `_dmarc` en el dominio raíz.
- **Impacto:** sin DMARC, Gmail/Outlook pueden enviar a spam correos de dominios nuevos; afecta a la entrega interna (los destinatarios son buzones de Google Workspace del mismo dominio).
- **Recomendación:** que FIARIL confirme `MAIL_FROM`. DMARC `p=none` con reporte es decisión de FIARIL (afecta también a Workspace).
- **Riesgo:** DMARC mal configurado puede afectar al correo corporativo: no tocar sin autorización.

### F-04 · P2 · Reintento tras error del proveedor con la misma clave de idempotencia

- **Evidencia:** si Resend devuelve error y el usuario pulsa enviar otra vez **sin editar**, se reutiliza la misma clave (`forms.ts:135` solo la renueva al editar).
- **Impacto:** depende de cómo Resend trate una clave cuya primera petición falló. Si guarda la respuesta de error, el reintento repetiría el error durante 24 h aunque el problema ya se haya resuelto.
- **Documentación de Resend (consultada 2026-12-09, `resend.com/docs/dashboard/emails/idempotency-keys`):** las claves duran 24 h; reutilizar una clave con otro contenido da `409 invalid_idempotent_request`, y una petición concurrente da `409 concurrent_idempotent_requests`. **No documenta** qué ocurre al reintentar una clave cuya primera petición falló (4xx o 5xx). Hay que comprobarlo empíricamente.
- **Recomendación:** comprobarlo en la prueba real controlada antes de cambiar nada. Cambio candidato (no se aplica en fases SEO): renovar la clave cuando la respuesta sea un error distinto de `busy`.
- **Verificación:** prueba real con la clave revocada temporalmente (paso 5 de la checklist de docs/17), y reintento tras restaurarla.

### F-05 · P3 · El nombre del producto no se contrasta en el servidor

- **Evidencia:** `producto` (oculto, ≤160) se acepta tal cual; solo `producto_slug` tiene patrón. El navegador lo rellena desde el mapa del catálogo, pero una petición manual puede poner cualquier texto.
- **Impacto:** mínimo: el valor va escapado y el slug sigue siendo la referencia fiable.
- **Recomendación:** ninguna en fases SEO.

### F-06 · P3 · Sin JavaScript no se puede enviar

- **Evidencia:** el `<form>` no tiene `action`; `<noscript>` lo avisa. La rama HTML de `reply()` en el servidor no se usa.
- **Impacto:** marginal; documentado.

### F-07 · P1 (medición) · El aviso de privacidad declara «sin analítica»

- **Evidencia:** `src/pages/privacidad/index.astro:3` y el aviso publicado.
- **Impacto:** la fase 6 pide medir solicitudes de cotización. Instalar analítica o píxeles exigiría actualizar el aviso de privacidad.
- **Recomendación:** medir conversiones sin datos personales con lo que ya existe: conteo de folios `COT-` en los logs de la función o en Resend (por etiqueta `formulario=cotizacion`). Cualquier analítica nueva, solo con aviso actualizado y aprobado.

## Pruebas

### Pruebas automatizadas existentes

| Prueba | Resultado (2026-12-09, Node 22.23.5) |
|---|---|
| `node tests/enviar.test.ts` | ✔ `enviar: all checks passed` (destinatarios y asuntos de los 4 formularios, escapado, inyección en asunto, validaciones, honeypot, tiempo mínimo, límite por IP, falta de configuración, error del proveedor, concurrencia, CV válido/falso/grande/con JS, respuesta sin JS) |
| `node tests/domain-gate.test.ts` | ✘ `ERR_MODULE_NOT_FOUND` (prueba obsoleta, ver T-06) |

### Prueba de extremo a extremo con Resend simulado (ejecutada)

Diseño: un servidor local (`docs/seo/herramientas/e2e-server.ts`) sirve `dist/` y conecta `POST /api/enviar` al **manejador real** (`handle()` de `enviar.ts`) con un remitente falso que guarda el correo en un JSON y **nunca sale a la red**. Las variables son ficticias (`MAIL_FROM` en `example.invalid`). Chrome headless (Playwright) rellena y envía los formularios reales (`e2e-run.mjs`). Los correos de los solicitantes son `@example.com`.

```sh
npm run build
node docs/seo/herramientas/e2e-server.ts "$PWD" /tmp/captured.json &   # puerto 4399
node docs/seo/herramientas/e2e-run.mjs /tmp/captured.json              # requiere playwright-core y Chrome
```

Resultado (2026-12-09, build de `6588a4d`): **8/8 PASS**

| Caso | Comprueba | Resultado |
|---|---|---|
| Cotización desde `?producto=pfna-femur-titanio` | campos ocultos rellenados, interés preseleccionado; folio `COT-AAMMDD-XXXXXX` en pantalla; To ecolunga@, Cc emedrano@ + iperez@, Reply-To = solicitante, asunto exacto, cuerpo con «ref. pfna-femur-titanio» y el folio | ✔ |
| `?producto=__proto__` | el slug manipulado se ignora | ✔ |
| Contacto | To emedrano@, Cc iperez@, Reply-To, asunto | ✔ |
| Candidatura con PDF | adjunto único `CV-Prueba-Candidata-EMP-….pdf` | ✔ |
| Privacidad ARCO | To ecolunga@, sin Cc, asunto «Solicitud de privacidad — Acceso» | ✔ |
| Error del proveedor (500 simulado) | sin confirmación, sin correo capturado, datos conservados | ✔ |
| Doble clic | un solo correo | ✔ |
| Envío en menos de 3 s | rechazado, sin correo | ✔ |

Los logs del servidor solo contienen `tipo`, `folio` y `result` (p. ej. `{"tipo":"cotizacion","folio":"COT-261209-E81EF2","result":"sent"}`).

**Lo que esta prueba no cubre:** el entorno de Netlify (parseo del multipart, empaquetado, regla de rate limit) y Resend real (dominio, entrega, Reply-To en el cliente de correo). Eso solo lo cubren F-02 y la prueba real.

### Prueba real (diseñada, NO ejecutada: requiere aprobación explícita)

Objetivo: comprobar la entrega real sin escribir a los buzones de FIARIL.

1. **Deploy Preview** de una rama (`*.netlify.app`) con una variable **solo para ese contexto**, p. ej. `MAIL_TEST_TO=<buzón de prueba autorizado>`, y un cambio temporal en la rama de prueba (nunca en `main`) que, si existe esa variable, sustituya To y Cc por ella. Alternativa sin cambiar código: una cuenta/API key de Resend de prueba restringida a un dominio de prueba. Cualquiera de las dos requiere su autorización, porque toca variables de Netlify o la lógica de destinatarios.
2. Enviar un formulario de cada tipo. Comprobar en el buzón de prueba: asunto, cuerpo, folio, Reply-To (responder y ver que va al solicitante), adjunto PDF; en Resend › Emails: `delivered`.
3. Revocar temporalmente la clave en el preview → «no disponible»; restaurarla y reintentar **sin editar** (resuelve F-04).
4. Borrar la rama y la variable de prueba. Ningún cambio llega a producción.

Si FIARIL prefiere validar directamente con sus buzones reales: un único envío de `contacto` en producción, avisando antes a emedrano@ e iperez@, con el asunto identificable «Prueba técnica».
