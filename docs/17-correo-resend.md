# 17 — Formularios por correo: Resend + Netlify Functions (D-072)

Estado (2026-12-04): **implementado, desplegado y configurado en Netlify; no operativo hasta verificar el DNS.**
- `RESEND_API_KEY` (secreta) y `MAIL_FROM` están definidas en Netlify para Production, Deploy Previews y Branch deploys.
- El dominio `notificaciones.fiarilorthopedics.com.mx` está dado de alta en Resend (us-east-1) con estado **not_started**: faltan los registros DNS de abajo en Cloudflare.
- Mientras el dominio no esté verificado, Resend rechaza los envíos y el formulario muestra el error del proveedor sin confirmar nada. **Ningún correo real se ha enviado.**

Sustituye a la propuesta con Netlify Forms de `docs/16-formularios.md`.

## Arquitectura

```
navegador (src/scripts/forms.ts)
  └─ POST /api/enviar  multipart/form-data, Accept: application/json
       └─ Netlify Function  netlify/functions/enviar.ts
            ├─ valida con src/forms/definiciones.ts (las mismas reglas que pintan los formularios)
            ├─ filtra bots: honeypot, tiempo mínimo, límite por IP
            └─ Resend (SDK oficial `resend` 6.41.0) → UN correo: To responsable, Cc equipo, Reply-To solicitante
```

| Archivo | Papel |
|---|---|
| `src/forms/definiciones.ts` | Campos de los cuatro formularios: nombre, tipo, obligatoriedad, longitud máxima, opciones y patrones. Lo usan las páginas y el servidor |
| `netlify/functions/enviar.ts` | Endpoint `/api/enviar`: validación, antispam, destinatarios (`DESTINOS`), folio, llamada a Resend y respuesta JSON |
| `netlify/functions/lib/correo.ts` | Plantillas HTML (tablas, estilos en línea, paleta FIARIL) y de texto plano. Todos los valores del usuario se escapan |
| `src/components/forms/{Formulario,Paso,Campo}.astro` | Marco, pasos y campos de los formularios |
| `src/scripts/forms.ts` | Validación en el cliente, envío, estados, confirmación |
| `tests/enviar.test.ts` | Pruebas del endpoint con un Resend simulado: `node tests/enviar.test.ts` |

## Destinatarios (confirmados por FIARIL)

Viven solo en el servidor (`DESTINOS` en `netlify/functions/enviar.ts`), nunca en el frontend.

| Formulario | Página | To | Cc |
|---|---|---|---|
| `cotizacion` | `/cotizacion/` | ecolunga@fiarilorthopedics.com.mx | emedrano@…, iperez@… |
| `candidatura` | `/bolsa-de-trabajo/` | emedrano@fiarilorthopedics.com.mx | iperez@… |
| `contacto` | `/contacto/` | emedrano@fiarilorthopedics.com.mx | iperez@… |
| `privacidad` | `/privacidad/derechos/` | ecolunga@fiarilorthopedics.com.mx | — |

- Cada envío produce **un solo correo**, sin copia oculta (Bcc).
- **Reply-To** es el correo del solicitante, ya validado. Con «Responder a todos», la respuesta llega al solicitante y a todo el equipo en copia.
- El **remitente** nunca es el correo del usuario: es `MAIL_FROM`.
- **Asuntos:**
  - `[FIARIL] Nueva solicitud de cotización — {nombre}`
  - `[FIARIL] Nueva solicitud de empleo — {nombre}`
  - `[FIARIL] Nuevo mensaje de contacto — {nombre}`
  - `[FIARIL] Solicitud de privacidad — {derecho}`
- **Cuerpo:**
  - tipo de solicitud;
  - folio, con el formato `COT|EMP|CON|ARCO-AAMMDD-XXXXXX`;
  - fecha y hora del centro de México;
  - todos los campos en orden;
  - el producto y su referencia, cuando la solicitud viene de una ficha;
  - instrucciones de respuesta;
  - en las solicitudes ARCO, el plazo legal de 20 días hábiles.

## Variables de entorno (configuradas el 2026-12-04)

Se configuran en Netlify: **Project configuration › Environment variables › Add a variable**.

| Variable | Valor | Notas |
|---|---|---|
| `RESEND_API_KEY` | La clave de API de Resend (`re_…`) | Marcar **Contains secret values**. Scope: Functions, o All si el plan no permite elegir; restringir el scope a Functions exige Pro. Contextos: Production y Deploy Previews. Nunca se guarda en el repositorio |
| `MAIL_FROM` | Remitente verificado, p. ej. `FIARIL Orthopedics <formularios@notificaciones.fiarilorthopedics.com.mx>` | Configurada con este valor. Pendiente de que FIARIL la confirme y de que el dominio quede verificado |

Las variables definidas en `netlify.toml` **no** llegan a las funciones, así que no se tocó `netlify.toml`. Tras crear o cambiar una variable hace falta un deploy nuevo.

## Dominio remitente en Resend: DNS pendiente

Dominio dado de alta en Resend el 2026-12-04: `notificaciones.fiarilorthopedics.com.mx` (id `38707c9f-e242-4469-864c-1fa609075ff2`, región us-east-1). Es un subdominio dedicado: no toca el SPF ni el MX de Google Workspace del dominio raíz.

Registros exactos que muestra Resend. Se añaden en Cloudflare (zona `fiarilorthopedics.com.mx`), en modo **DNS only** (nube gris), TTL Auto. Cloudflare completa el nombre con la zona.

| Tipo | Nombre (en Cloudflare) | Valor | Prioridad |
|---|---|---|---|
| TXT | `resend._domainkey.notificaciones` | `p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDEjmY7Nh7bVSvPlvmsmxbzPxVTHQ5bQynM9NCEcosw8ArzxSnZtPd4CQ1J3QbXv8Bw4z/YD3Zos5jbNJuC/RRw8wBKvCrI8vTJSOGMNgnElbGo8NUU4+S9ZQs3dzjWYbBEuFr5XN4gMBBBgnSK9+3q2uNuGyQLpV38zdCH+hJkxQIDAQAB` | — |
| MX | `send.notificaciones` | `feedback-smtp.us-east-1.amazonses.com` | 10 |
| TXT | `send.notificaciones` | `v=spf1 include:amazonses.com ~all` | — |
| CNAME | `rsend.notificaciones` | `send.forge.rmta.net` | — |

Estado actual del dominio raíz (consultado con `dig`): NS de Cloudflare; SPF `v=spf1 include:_spf.google.com ~all`; MX `smtp.google.com`; **sin registro DMARC**. Un DMARC (`_dmarc`, p. ej. `v=DMARC1; p=none;`) es recomendable pero lo decide FIARIL: afecta también al correo de Google Workspace.

Después de añadir los registros: en Resend › Domains › Verify (o `POST /domains/{id}/verify`). La propagación puede tardar hasta 72 horas. Si los registros de la tabla cambian en el panel, manda el panel.

No se modificó ningún registro DNS ni la configuración de Cloudflare o Google Workspace.

## Protección y límites

| Medida | Detalle |
|---|---|
| Validación en el servidor | Campos obligatorios, longitud máxima, formato de correo (sin comas, `<>` ni comillas: no admite varias direcciones), teléfono, opciones válidas y slug de producto `[a-z0-9-]`. Elimina caracteres de control, y los campos de una línea colapsan los saltos de línea, de modo que el asunto no admite inyección de cabeceras |
| Honeypot | Campo `sitio-web`, invisible y fuera del tabulador. Si llega relleno, responde 200 sin enviar nada |
| Tiempo mínimo | El navegador envía `tiempo`, los milisegundos en el formulario; por debajo de 3 s, responde 400 `too-fast` |
| Límite por IP | Regla de Netlify en el código: 6 envíos por minuto e IP, que responde 429 y está disponible en todos los planes, con hasta 2 reglas en Free y Starter. Además hay un límite propio por instancia: 8 envíos cada 10 minutos por IP |
| Doble envío | El botón se bloquea mientras se envía. Cada intento lleva una **clave de idempotencia** (`clave`): reintentar el mismo contenido nunca genera un segundo correo, porque Resend la respeta durante 24 h. Cualquier edición posterior genera una clave nueva |
| Tamaño | La petición se rechaza por encima de 6 MB, el límite de Netlify. Los binarios viajan en base64 y el máximo útil de un archivo ronda los 4.5 MB |
| CV | Solo PDF, hasta **4 MB**. Se comprueba el formato real (cabecera `%PDF-`), no la extensión ni el MIME del navegador. Se rechazan los PDF con elementos activos (`/JavaScript`, `/JS`, `/Launch`, `/EmbeddedFile`, `/RichMedia`, `/XFA`); es una heurística, no un antivirus. Se adjunta al correo con un nombre seguro (`CV-<nombre>-<folio>.pdf`), sin almacenamiento intermedio ni URL pública. Resend admite hasta 40 MB por correo |
| Registros | Solo el tipo de formulario, el folio y el resultado o el código de error de Resend. Nunca datos personales |
| Errores | La interfaz muestra mensajes comprensibles sin detalles internos. Los datos del usuario se conservan y se puede reintentar |

Códigos de respuesta: `200 ok` con folio · `400 invalid / too-fast` · `409 busy` (envío duplicado en curso) · `413 too-large` · `415` · `422 invalid` con `fields` · `429 rate` · `502 provider` · `503 unavailable` (falta configuración).

**Éxito solo cuando Resend acepta el mensaje**, es decir, cuando la llamada no devuelve `error`. Eso no garantiza que el correo llegue al buzón; para eso existe el registro de Resend.

## Retención en Resend

Resend conserva el contenido y los registros de los correos enviados **30 días** en los planes Free, Pro y Scale. Los datos se almacenan en EE. UU. y su DPA está pre-firmado (https://resend.com/legal/dpa). No se verificó si los adjuntos siguen el mismo plazo. El aviso de privacidad lo refleja.

## Pruebas

- `node tests/enviar.test.ts` cubre:
  - destinatarios y asuntos de los cuatro formularios;
  - escapado de HTML e inyección en el asunto;
  - validaciones, honeypot, tiempo mínimo y límite por IP;
  - falta de configuración, error del proveedor y envío concurrente;
  - CV válido, falso, demasiado grande o con JavaScript;
  - respuesta sin JavaScript.
- **De extremo a extremo en local:** un servidor de pruebas sirve `dist/` y conecta `/api/enviar` con el manejador real y un Resend simulado. Se probaron en Chrome los cuatro formularios, el doble clic, el error del proveedor con reintento, la falta de configuración, el envío demasiado rápido, el slug manipulado y el PDF falso.
- **No verificado** (requiere un deploy de vista previa):
  - que `req.formData()` reciba correctamente el multipart en Netlify;
  - que el empaquetador de funciones siga la importación de `../../src/forms/definiciones.ts`. Debería: zip-it-and-ship-it empaqueta con esbuild las funciones TypeScript;
  - que la regla de rate limit aparezca en el log de deploy.

## Activación (checklist)

1. FIARIL confirma el remitente (`MAIL_FROM`) y verifica el dominio en Resend (DNS).
2. Crear `RESEND_API_KEY` (secreta) y `MAIL_FROM` en Netlify, primero solo para Deploy Previews.
3. Abrir un deploy de vista previa en `*.netlify.app`. En el dominio oficial, el domain gate reescribe también `/api/enviar` a `/maintenance/`.
4. Con autorización expresa, enviar un formulario de cada tipo. Comprobar en los buzones: To, Cc, Reply-To, asunto, cuerpo, adjunto y folio. Comprobar en Resend › Emails el estado *delivered*.
5. Probar el error: revocar temporalmente la clave y confirmar el mensaje «no disponible».
6. Solo entonces añadir las variables al contexto Production.
