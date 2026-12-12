# 18 — Páginas legales: fuentes y puntos por confirmar (D-074)

`/privacidad/` (aviso de privacidad integral) y `/terminos/` (términos y condiciones) son textos completos, **preparados para revisión por un abogado**. No son un dictamen jurídico. Los puntos sin confirmar se marcan en la página con `.pending` (contorno rojo discontinuo) y se listan aquí.

## Fuentes verificadas (2026-12-03)

- **Ley Federal de Protección de Datos Personales en Posesión de los Particulares.** DOF del 20 de marzo de 2025, en vigor desde el 21 de marzo de 2025. Abrogó la ley de 2010. Última reforma: DOF del 14 de noviembre de 2025 (solo el art. 4). Texto vigente: https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf
- **Reglamento de 2011.** No se encontró un reglamento nuevo; el de 2011 sigue listado como vigente: https://www.diputados.gob.mx/LeyesBiblio/regley/Reg_LFPDPPP.pdf
- **Autoridad:** Secretaría Anticorrupción y Buen Gobierno (arts. 2-XV, 38–41).
- **Artículos usados:**

  | Artículo | Contenido |
  |---|---|
  | 15 | Contenido del aviso integral |
  | 16-II | Aviso simplificado en la recolección en línea |
  | 7 | Revocación del consentimiento y consentimiento tácito |
  | 8 | Datos sensibles: consentimiento expreso y por escrito |
  | 28 | Requisitos de la solicitud ARCO |
  | 31 | 20 días hábiles para responder y 15 para hacer efectivo; cada plazo es prorrogable una vez |
  | 34 | Gratuidad |
  | 35–36 | Transferencias y sus excepciones |
  | 40–41 | Procedimiento ante la Secretaría |
  | Reg. 14 | Cookies (aviso sobre tecnologías de rastreo y cómo deshabilitarlas) |
  | Reg. 53 | Remisiones a encargados sin consentimiento |

- **Publicidad de dispositivos médicos:** Reglamento de la LGS en Materia de Publicidad.
  - Arts. 79-V y 86-IV: al público en general hace falta un permiso; a profesionales, un aviso.
  - Por eso los términos no afirman que el sitio esté exento: dicen que se dirige a profesionales e instituciones y que la información de cada producto se sujeta a su registro sanitario.

## Coherencia verificada con el sitio

- Los campos descritos en el aviso coinciden con `src/forms/definiciones.ts`.
- Flujo real: Netlify (alojamiento y función) → Resend (envío) → Google Workspace (buzones; MX verificado en `docs/11`).
- Cookies y analítica: ver «Google Analytics 4 y consentimiento de cookies» más abajo (desde el 2026-12-11; antes, el sitio no tenía cookies, almacenamiento local, analítica ni scripts de terceros). No se usa almacenamiento local.
- El CV se envía como adjunto. El sitio no lo almacena ni crea una URL pública.
- El formulario ARCO no pide identificaciones: la identidad se acredita después, por correo.
- Cada consentimiento lleva el aviso simplificado: responsable, finalidad, ausencia de transferencias y enlace al aviso integral.

## Puntos que requieren confirmación de FIARIL o de su abogado

1. **Domicilio:** «Monterrosso 285, interior 104…» se conserva literal hasta contrastarlo con la constancia de situación fiscal.
2. **Relación entre FIARIL Orthopedics y GLOBAL TRAUMA SOLUTIONS, S. de R.L. de C.V.:** el texto presenta a la sociedad como responsable y operadora del sitio con el nombre comercial FIARIL Orthopedics. Hay que confirmar la titularidad de la marca.
3. **Plazos de conservación**, propuestos y marcados como pendientes: cotizaciones y contacto, hasta 2 años desde la última comunicación; CV, 12 meses; solicitudes ARCO, hasta 2 años.
4. **Persona o área designada para privacidad (art. 29):** se usa ecolunga@fiarilorthopedics.com.mx. Confirmar si debe figurar un nombre o un cargo.
5. **Jurisdicción:** tribunales de Celaya, Guanajuato. Está marcada como pendiente.
6. **Contratos con encargados (Reg. arts. 50–51):**
   - Resend tiene un DPA pre-firmado.
   - Confirmar los términos de procesamiento de datos aceptados con Netlify y Google Workspace.
7. **Datos sensibles en CV:** el aviso pide no incluirlos y declara que no se usarán. El abogado debe valorar si basta o si conviene un consentimiento expreso específico.
8. **Vulneraciones de seguridad:** el aviso promete informar «conforme a la Ley». Hay que definir el procedimiento interno.
9. **Lineamientos del Aviso de Privacidad (DOF 2013):** su vigencia bajo la ley nueva no está verificada.
10. **Publicidad COFEPRIS:** si el catálogo en línea cuenta como publicidad dirigida a profesionales (con aviso) o al público (con permiso), se debe decidir con asesoría (`PRODUCT.md`).

## Google Analytics 4 y consentimiento de cookies (D-076, 2026-12-11)

Implementado en la rama `ga4/consentimiento-analitica`. **No está desplegado.**

**Qué cambia en el aviso integral** (`src/pages/privacidad/index.astro`; fecha de versión en `src/content/legal.ts` = 2026-12-11):

| Sección | Cambio |
|---|---|
| 02 Datos que recabamos | Subsección «Datos de navegación, solo si acepta las cookies de analítica»: páginas, interacciones generales, fecha y hora, procedencia, dispositivo, navegador y SO, ubicación aproximada e identificadores en línea. Lo que no se envía: nombres, correos, teléfonos, mensajes, archivos, folios ni contenido de formularios |
| 04 Finalidades | Las finalidades secundarias de analítica (visitas y páginas, canales, interacción con el catálogo y mejora del sitio), opcionales y sin condicionar los formularios |
| 08 Proveedores | Título «…de alojamiento, correo y medición». Fila de Google LLC (Google Analytics 4), distinta de Google Workspace. Callout `.pending` sobre los términos de tratamiento de datos |
| 14 Revocación | Retiro de la aceptación de analítica desde «Configurar cookies», sin trámite |
| 16 Cookies | Sustituida: tabla de cookies necesarias (`fiaril_consent`) y de analítica (`_ga`, `_ga_BFECWFP7KC`); decisión, retiro, medidas configuradas sin afirmaciones absolutas, y cómo borrar cookies desde el navegador |

**Aviso simplificado de los formularios** (`Campo.astro`): **sin cambios**. Describe el tratamiento de los datos del formulario (responsable, finalidad y ausencia de transferencias), que sigue igual: los datos de los formularios no se usan para analítica ni llegan a Google Analytics. El consentimiento de cookies es independiente y tiene su propio aviso breve en el banner (qué, para qué y enlace al aviso integral). No se añadieron casillas de analítica a los formularios.

**Configuración del consentimiento:**
- Sin decisión o con rechazo, no se carga ningún script de Google.
- Aceptar y rechazar están en el primer nivel, con el mismo peso visual.
- La decisión dura 6 meses. Cambiar `VERSION` en `consent.ts` vuelve a preguntar.
- Fuera de producción, el banner funciona igual pero nunca carga GA4 (Deploy Previews, local, `/lab/`).

**Proveedores involucrados:** Google LLC (Google Analytics 4), además de los ya listados (Netlify, Resend y Google Workspace).

**Pendientes de revisión legal:**
1. El texto nuevo de las secciones 02, 04, 08, 14 y 16 en su conjunto.
2. Si Google actúa como encargado en Analytics: depende de los términos de tratamiento de datos aceptados en la cuenta (callout `.pending` en la sección 08). Y, si no lo es, si la comunicación sería una transferencia (arts. 35–36).
3. Si basta el consentimiento por banner (Reg. art. 14 y consentimiento expreso para finalidades secundarias) o hace falta algo adicional.
4. Plazo de conservación configurado en la cuenta de Google Analytics (el aviso lo menciona sin cifra).
5. Duración de 6 meses de la decisión.
