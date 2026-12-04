# 06 — Assets & Licensing

| Asset | Origen | Licencia | Publicado | Notas |
|---|---|---|---|---|
| `src/assets/logo-fiaril.jpeg` | FIARIL (`logo/`) | Propiedad de FIARIL | Sí (WebP 120 px) | Copia sin modificar. Pedir SVG |
| Manrope Variable | Fontsource / Google Fonts | SIL OFL 1.1 | Sí (woff2 local) | |
| Geometría F03 (rodilla) | Procedural, propia | — | Sí (generada en cliente) | Abstracción, no clínica |
| `references/pinterest images/*` | Pinterest (terceros) | Desconocida / derechos reservados | **No** | Solo estudio. Ignorado por Git |
| `references/sites/enovis-surgical.com/*` | Captura de Enovis | © Enovis | **No** | Solo análisis. Ignorado por Git |

## Creative Direction V2 (2026-11-24)

| Asset | Origen | Licencia | Publicado | Notas |
|---|---|---|---|---|
| `src/assets/renders/{hip,instrument,consumables}.png` | Propio: render de `src/three/models.ts` | Propiedad del proyecto | Sí (AVIF/WebP) | «Visualización conceptual». Geometría genérica, sin dimensiones reales |
| `src/assets/imaging/knee-lateral.jpg` | [Wikimedia Commons: Postoperative X-ray of normal knee prosthesis, lateral view](https://commons.wikimedia.org/w/index.php?curid=79909105), Mikael Häggström, M.D. | **CC0** (verificado en la API de Commons) | Sí (WebP) | Recortada. Consentimiento informado del paciente documentado por el autor. «Imagen ilustrativa» |
| `src/assets/imaging/hip-ap.jpg` | [Wikimedia Commons: X-ray of pelvis with total arthroplasty](https://commons.wikimedia.org/w/index.php?curid=80622115), Mikael Häggström, M.D. | **CC0** (verificado en la API de Commons) | Sí (WebP) | Recortada al lado de la prótesis, sin la zona central. Consentimiento documentado. «Imagen ilustrativa» |
| Three.js 0.187.0 | npm `three` | MIT | Sí (chunk diferido) | Dependencia de runtime |

**Descartadas:** «Tweezers made of martensitic stainless steel» y «Medical instrument Scalpel 01» (CC0) llevan marcas de fabricante grabadas. «Postoperative X-ray of normal knee prosthesis, AP view» (CC0): al quitar la regla y las marcas el recorte partía el implante. Unsplash y Pexels requieren credenciales de API y no se usaron.

## Candidatos evaluables (no incorporados)

| Fuente | Licencia típica | Implicación |
|---|---|---|
| BodyParts3D (DBCLS) | CC BY-SA 2.1 JP | Atribución visible + el modelo derivado hereda BY-SA |
| NIH 3D | Varía por modelo (muchos CC BY / CC0) | Verificar modelo a modelo |
| Z-Anatomy | CC BY-SA 4.0 | Igual que BodyParts3D (deriva de él) |
| Sketchfab | Varía; muchas NC | Descartar NC (uso comercial) |

## Catálogo 2026 (2026-12-02, D-056)

| Asset | Origen | Licencia | Publicado | Notas |
|---|---|---|---|---|
| `src/assets/catalogo/<producto>/*.webp` (105 archivos, 21 carpetas) | Fotografías originales incrustadas en el Catálogo FIARIL 2026 (`Archivo PDF.pdf`) | Propiedad de FIARIL / GLOBAL TRAUMA SOLUTIONS | Sí: AVIF/WebP responsive generados por Astro (sharp) | Versiones maestras para web: máximo 1800 px (1400 px las variantes «Tipo n»), WebP calidad 86. Solo **rotación** en múltiplos de 90° para enderezarlas según su colocación en el PDF; **nunca espejadas** (el PDF voltea algunas, y una placa espejada parecería de otra lateralidad). Sin recolorear ni retocar. Perfil sRGB IEC61966-2.1 (el del PDF). Las 22 «Tipo n» de placas LCP llevan un recorte 4:3 alrededor de la pieza, calculado sobre el original y sin cortar ninguna parte |
| `public/catalogo/fiaril-catalogo-2026.pdf` | Copia optimizada del mismo PDF | Propiedad de FIARIL | Sí (descarga) | Imágenes remuestreadas a unos 170 ppp de su tamaño de impresión y JPEG calidad 74; 20.7 MB. Texto y maquetación sin cambios. Ver `docs/catalog-research.md` §7 |

**Originales intactos, fuera del repositorio y de Git (D-006):** `../fiaril-catalogo-originales/`, junto a la carpeta del repo.
- Contiene 105 archivos de 418 MB en total.
- Los JPEG se extrajeron byte a byte, sin recompresión.
- Las 9 imágenes con transparencia están en PNG RGBA, sin pérdida.
- `manifest.json` registra, para cada archivo, la página, el xref del PDF, la matriz de colocación, la rotación aplicada y el recorte.
- Los scripts de extracción no forman parte del sitio.

**Baja resolución en origen:** siete recortes llegan del PDF con 1024–1536 px de lado mayor y no admiten usos a sangre completa en pantallas grandes. Conviene pedir los originales a FIARIL:
- estuche de equipos de poder;
- bandeja doble de cerclaje;
- bandeja del clavo femoral;
- bandeja de extracción de tornillos;
- bandejas LCP/DCP de grandes y de pequeños fragmentos en titanio;
- caja de clavos elásticos.

**Descartadas:**
- textura de fondo de página;
- sombras y marcos de tarjeta;
- red de nodos de la portada;
- logotipo horizontal del PDF (se usan solo los logos de `logo/`);
- foto de fondo del índice (bandeja sin producto identificable).

Regla: ningún asset entra en `src/` sin una fila en esta tabla.

### Evolución diciembre 2026

- Los renders `src/assets/renders/{hip,instrument,consumables}.png` ya no se publican: la home usa fotografías del catálogo y la cotización, la fotografía del producto. Los archivos se conservan en el repo.
- Modelos 3D (`src/three/models.ts`): procedurales y propios, inspirados en el PFNA, la placa LCP y la hemiartroplastia Thompson del catálogo. Se rotulan como conceptuales (D-061).
- ISO y COFEPRIS: sin logotipos (D-062).


## Acompañamiento técnico (2026-12-03, D-067)

| Asset | Origen | Licencia | Publicado | Notas |
|---|---|---|---|---|
| `src/assets/acompanamiento/equipo-quirurgico.jpg` | [Wikimedia Commons: USAF medical team provides healthcare to Peruvian patients (8467768)](https://commons.wikimedia.org/wiki/File:USAF_medical_team_provides_healthcare_to_Peruvian_patients_(8467768).jpg). Original: https://upload.wikimedia.org/wikipedia/commons/8/8f/USAF_medical_team_provides_healthcare_to_Peruvian_patients_%288467768%29.jpg (7629 × 5086). Fuente primaria: [DVIDS 8467768](https://www.dvidshub.net/image/8467768), VIRIN 240610-F-EQ901-1332. Autor: **U.S. Air Force photo by Tech. Sgt. Devin Boyer**, 10 jun 2024, Hospital Nacional Dos de Mayo, Lima | **Dominio público**: obra del gobierno federal de EE. UU. (`{{PD-USGov-Military-Air Force}}`). Verificado en la API de Commons (`LicenseShortName: Public domain`, `AttributionRequired: false`) y en el wikitexto del archivo el **2026-12-03** | Sí: AVIF/WebP responsive generados por Astro (copia de 3840 × 2560 del nivel de miniaturas de Commons) | Atribución no obligatoria; se da por cortesía en el pie («Fotografía ilustrativa… U.S. Air Force, Tech. Sgt. Devin Boyer (dominio público)»). **No implica respaldo** de la Fuerza Aérea ni del Departamento de Defensa de EE. UU. (condición de uso de imágenes DoD). Las personas son identificables aunque lleven cubrebocas: Commons no marca `{{Personality rights}}`, pero el uso comercial de la imagen de una persona puede requerir su consentimiento según la jurisdicción. Se rotula como **ilustrativa**: no muestra personal de FIARIL. Sin sangre, incisión ni tejido visible. Sin recolorear; sí se recorta (`cover`) y se funde con una trama halftone en el borde |

## Ronda de formularios y páginas legales (2026-12-03)

| Asset | Origen | Licencia | Publicado | Notas |
|---|---|---|---|---|
| `resend@6.41.0` | npm (SDK oficial de Resend) | MIT | No en el cliente: solo en la Netlify Function | Dependencia autorizada en el brief del 2026-12-03 |
| Foto de Acompañamiento (D-067) | Ver la tabla «Acompañamiento técnico» | Dominio público | Sí | Por decisión de FIARIL se retira la leyenda de la portada. El crédito de cortesía y la nota de «no implica respaldo» se trasladan a «Propiedad intelectual» en `/terminos/` |
