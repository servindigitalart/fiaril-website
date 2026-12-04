> **Sustituido el 2026-12-03 por `docs/17-correo-resend.md` (D-072): Resend + Netlify Functions.** Se conserva como historial.

# 16 — Formularios y distribución por correo (D-070)

Estado: **preparado, no activo.** `RECEPCION_ACTIVA = false` (`src/scripts/reception.ts`) hasta que FIARIL confirme los destinatarios y se pruebe el flujo en una vista previa de Netlify. Mientras sea `false`, ningún formulario se registra en Netlify ni envía datos.

## Formularios

| Formulario (`form-name`) | Página | Campos | Adjuntos | Grupo de destinatarios |
|---|---|---|---|---|
| `cotizacion` | `/cotizacion/` | interés, mensaje, producto (oculto, desde `?producto=`), nombre, institución, perfil, `email`, teléfono (opcional), privacidad | No | Cotizaciones |
| `candidatura` | `/bolsa-de-trabajo/` | nombre, `email`, teléfono (opcional), área, mensaje, CV, privacidad | CV en PDF, máximo 5 MB (Netlify limita la petición a 8 MB y corta las subidas a 30 s) | Reclutamiento |
| `contacto` | **No existe** | — | — | Contacto general |

**Contacto general:** el sitio no tiene hoy un formulario de contacto general. Hay dos opciones: crear `/contacto/` con el mismo sistema de formularios (nombre, `email`, institución opcional, mensaje, privacidad), o canalizar las consultas generales por la opción «Otra» de cotización. Queda pendiente de decisión. No se ha construido.

## Enrutamiento: Netlify Forms con notificaciones por formulario

No hace falta otro proveedor ni ninguna dependencia nueva. Netlify Forms permite notificaciones por correo **por formulario**, con una notificación por destinatario. Las direcciones viven solo en el panel de Netlify, nunca en el código ni en el frontend.

- **Remitente:** `formresponses@netlify.com`. El correo de la persona nunca se usa como remitente.
- **Reply-To:** Netlify lo toma del campo llamado `email`. Por eso el campo de correo de los dos formularios se llama `email` (antes `correo`), y responder al aviso le contesta directamente a quien escribió.
- **Asunto:** campo oculto `subject` en cada formulario: «Solicitud de cotización · sitio web FIARIL» y «Candidatura · bolsa de trabajo FIARIL». Lleva `data-remove-prefix`.
- **Adjuntos:** el CV llega como **enlace** en el aviso, no como archivo adjunto. Cotización no admite archivos.
- **Antispam:** honeypot `sitio-web` (`netlify-honeypot`), oculto a lectores de pantalla y fuera del orden de tabulación, más el filtro Akismet de Netlify, que está siempre activo. Lo que detecta el honeypot se descarta sin aviso. reCAPTCHA (`data-netlify-recaptcha`) queda como opción si llega spam real; hoy no se añade para no penalizar a quien rellena el formulario.
- **Estados en el cliente** (`src/scripts/forms.ts`):
  - validación en línea y foco en el primer error;
  - «Enviando…» con el botón deshabilitado;
  - éxito **solo** si el servidor responde 2xx;
  - si no, un error que distingue el código del servidor, la falta de conexión o el tiempo agotado (45 s). Los datos se conservan en el formulario.
- **Domain gate:** la Edge Function atiende `/*`. En `*.netlify.app` deja pasar todo, así que los formularios funcionan ahí. En el dominio oficial reescribe cualquier petición, envíos incluidos, a `/maintenance/`. Los envíos reales solo funcionarán en el dominio oficial cuando se retire el gate (`docs/11-domain-gate.md`).

## Configuración pendiente en Netlify (no hecha)

1. **Forms › Enable form detection.** Es por sitio y se aplica desde el siguiente deploy.
2. Con los destinatarios confirmados, poner `RECEPCION_ACTIVA = true` en una rama y abrir una **vista previa de deploy**, nunca directo a producción. El build registra `cotizacion` y `candidatura`.
3. **Forms › Submission notifications › Add notification › Email notification.** Por cada destinatario: elegir el formulario (`cotizacion` o `candidatura`, no «Any form») y escribir la dirección. Cada dirección recibe un correo de verificación que debe confirmar.
   - Alternativa recomendada: crear en el correo de FIARIL alias o listas de distribución (por ejemplo, uno para cotizaciones y otro para reclutamiento) y dar de alta en Netlify solo el alias. Así los cambios de personal no tocan Netlify, y FIARIL puede decidir quién recibe en directo y quién en copia. Netlify por sí solo no distingue entre destinatario principal y copia: cada notificación es un correo independiente.
4. Plan: con precios por créditos, Forms es gratuito y sin límite. En los planes heredados Free y Starter, el límite es de 100 envíos al mes por sitio.

## Pruebas pendientes (requieren la vista previa del paso 2)

Por cada formulario:
- envío válido: aparece en Netlify › Forms y llega el aviso a cada destinatario, con todos los campos;
- Reply-To igual al correo de la persona; asunto correcto;
- el CV llega como enlace y se abre;
- un envío con el honeypot relleno no genera aviso;
- campos obligatorios vacíos y correo inválido: el cliente los bloquea.

**Ninguna entrega de correo se ha verificado todavía.** Las pruebas locales solo cubren el comportamiento del cliente (validación, estados, respuesta 2xx, 4xx/5xx, sin red y tiempo agotado) con respuestas simuladas.
