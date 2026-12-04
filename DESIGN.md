---
name: FIARIL Orthopedics
description: Precisión en movimiento. Anatomía de puntos, plano técnico y una superficie nocturna puntual.
colors:
  orbital-navy: "#07253f"
  signal-red: "#b1282f"
  energy-yellow: "#f3b234"
  titanium-grey: "#72767f"
  graphite: "#222222"
  mineral: "#f7f7f7"
  white: "#ffffff"
  ink-muted: "#5b5f67"
  night-muted: "#afb8c0"
  mist: "#e7e8e9"
typography:
  display:
    fontFamily: "Manrope Variable, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 1.4rem + 5vw, 6rem)"
    fontWeight: 300
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Manrope Variable, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 1.9rem + 3.5vw, 5.25rem)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Manrope Variable, system-ui, sans-serif"
    fontSize: "clamp(2.1rem, 1.7rem + 2vw, 3.5rem)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Manrope Variable, system-ui, sans-serif"
    fontSize: "clamp(1rem, 0.96rem + 0.2vw, 1.125rem)"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "'ss01'"
  label:
    fontFamily: "Manrope Variable, system-ui, sans-serif"
    fontSize: "clamp(0.8rem, 0.78rem + 0.1vw, 0.875rem)"
    fontWeight: 600
    letterSpacing: "0.12em"
    fontFeature: "'tnum'"
rounded:
  technical: "2px"
  pill: "999px"
spacing:
  2xs: "0.25rem"
  xs: "0.5rem"
  s: "1rem"
  m: "1.5rem"
  l: "clamp(2rem, 1.5rem + 2.5vw, 3.5rem)"
  xl: "clamp(4rem, 3rem + 5vw, 8rem)"
  2xl: "clamp(6rem, 4rem + 8vw, 12rem)"
  gutter: "clamp(1rem, 0.5rem + 2.5vw, 2.5rem)"
  section-tight: "clamp(3rem, 2.25rem + 3.5vw, 5.5rem)"
components:
  button-primary:
    backgroundColor: "{colors.orbital-navy}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    padding: "0.85em 1.4em"
    height: "44px"
  button-primary-hover:
    backgroundColor: "transparent"
    textColor: "{colors.orbital-navy}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.orbital-navy}"
    rounded: "{rounded.pill}"
    padding: "0.85em 1.4em"
    height: "44px"
  button-ghost-hover:
    backgroundColor: "{colors.orbital-navy}"
    textColor: "{colors.white}"
  button-primary-inverse:
    backgroundColor: "{colors.mineral}"
    textColor: "{colors.orbital-navy}"
    rounded: "{rounded.pill}"
    padding: "0.85em 1.4em"
    height: "44px"
  chip-family:
    backgroundColor: "transparent"
    textColor: "{colors.orbital-navy}"
    rounded: "{rounded.pill}"
    padding: "0 1em"
    height: "44px"
  chip-family-pressed:
    backgroundColor: "{colors.orbital-navy}"
    textColor: "{colors.white}"
  chip-material:
    backgroundColor: "{colors.white}"
    textColor: "{colors.orbital-navy}"
    rounded: "{rounded.technical}"
    padding: "0 1em 0 0.8em"
    height: "44px"
---

# Design System: FIARIL Orthopedics

Fuente normativa de los valores: el frontmatter de este archivo y `src/styles/global.css`, que deben coincidir. Contexto de producto, voz y reglas de contenido: `PRODUCT.md`. Historial de decisiones: `docs/DECISIONS.md`.

## Overview

**Creative North Star: "Precisión en movimiento"**

FIARIL se construye con puntos, no se decora con ellos. La identidad combina tres vocabularios con papeles fijos:

- **A · Raster Anatomy, el mundo base.** Superficie mineral clara, tinta navy y halftone como único material gráfico. Las imágenes se forman con partículas cuyo tamaño codifica volumen y luz, igual que una trama de imprenta.
- **C · Plano técnico, el vocabulario.** Cotas, coordenadas, cortes y referencias medidas. Aparece donde el contenido es técnico (Especialidades, Acompañamiento técnico) y siempre transmite datos reales.
- **B · Quirófano nocturno, el momento.** Una superficie navy profunda en la que las partículas se comportan como luz. Es puntual y cinematográfica; nunca es el ambiente general.

La metáfora rectora es la **resolución**: lo disperso converge en estructura. Las partículas nacen en las órbitas del isotipo y se ordenan en anatomía; una onda atraviesa la estructura y la devuelve al equilibrio. El contraste entre elementos quietos y elementos vivos es la esencia del sistema. La mayor parte de la página está en reposo, y por eso se nota lo que se mueve.

Composición editorial asimétrica, alineada a la izquierda, con mucho aire entre capítulos y densidad alta solo dentro de la imagen generativa.

**Rechazos confirmados:** la plantilla de distribuidor médico, la web SaaS genérica, la estética de hospital y la paleta medtech de azules fríos.

**Key Characteristics:**
- Superficie mineral, tinta navy, rojo como señal, amarillo como energía.
- Manrope en todos los niveles; la voz tipográfica es el display ligero a gran tamaño.
- Plano por defecto: líneas finas en lugar de sombras.
- Un solo campo generativo vivo en pantalla a la vez.
- Todo movimiento tiene un equivalente estático.

## Colors

Seis colores de marca extraídos del logo, sin colores ajenos a la identidad. El significado de cada uno se mantiene en interfaz y en arte generativo.

### Primary
- **Orbital Navy** (`orbital-navy`): estructura. Texto, tinta de las partículas asentadas, acciones principales y superficie inversa. Es el color dominante en cualquier pantalla.

### Secondary
- **Signal Red** (`signal-red`): actividad y estado sobre superficie clara. Foco, partícula en tránsito, cresta de onda, sección activa en la navegación. Sobre mineral da 6.1:1, apto para texto.

### Tertiary
- **Energy Yellow** (`energy-yellow`): energía e interacción. Sobre mineral es solo gráfico (1.75:1, nunca texto ni borde funcional). **Sobre navy es el acento** (8.35:1): foco, enlaces y estado activo en superficie inversa.

### Neutral
- **Mineral** (`mineral`): superficie por defecto.
- **White** (`white`): superficie elevada y texto sobre botones navy.
- **Ink Muted** (`ink-muted`): texto secundario sobre mineral (5.98:1). Es titanium oscurecido para tamaños de lectura.
- **Night Muted** (`night-muted`): texto secundario sobre navy (7.76:1); se obtiene como mezcla de mineral al 70 % con navy.
- **Titanium Grey** (`titanium-grey`): nodos, metadatos grandes (≥ 24 px, o 18.66 px en negrita; 4.25:1) y bordes de controles de formulario (≥ 3:1, WCAG 1.4.11).
- **Graphite** (`graphite`): punto negro del isotipo y, desde V2, **superficie cinematográfica** de la sección Tecnología (mineral 14.9:1, amarillo 8.5:1; rojo 2.4:1, así que no se usa para texto). Sobre navy da 1.02:1.
- **Mist** (`mist`): superficie intermedia (mineral al 88 % + titanio). Navy 12.7:1, Ink Muted 5.2:1.
- **Hairline:** navy al 14 % sobre claro y mineral al 18 % sobre navy. Solo para divisores decorativos.

### Contraste verificado (WCAG 2.x)

| Primer plano / fondo | Ratio | Uso permitido |
|---|---|---|
| Navy / mineral | 14.57 | Todo texto |
| Red / mineral | 6.10 | Texto, foco |
| Ink Muted / mineral | 5.98 | Texto secundario |
| Titanium / mineral | 4.25 | Texto grande, bordes de control |
| Yellow / mineral | 1.75 | Solo gráfico |
| Mineral / navy | 14.57 | Todo texto |
| Yellow / navy | 8.35 | Texto, foco, acento |
| Night Muted / navy | 7.76 | Texto secundario |
| Titanium / navy | 3.43 | Solo texto grande |
| Red / navy | 2.39 | Solo gráfico |
| White / red | 6.53 | Texto sobre rojo |

### Superficies (V2, docs/14 §4)
Cuatro superficies con intención narrativa: **mineral** (luz), **mist** (intermedia), **navy** (quirófano) y **grafito** (cinematográfica). Cada sección declara `data-surface` y una clase `.surface-*` que reasigna los tokens semánticos. Las transiciones entre superficies son bandas halftone (claro ↔ oscuro), degradados (oscuro ↔ oscuro) y una regla técnica (claro ↔ mist).

### Named Rules

**The Surface Swap Rule.** El acento depende de la superficie: rojo sobre mineral, amarillo sobre navy. Los componentes nunca eligen el color directamente: usan `--color-accent` y `--color-focus`, que `.surface-inverse` reasigna.

**The Signal Rule.** Rojo significa que algo está ocurriendo (foco, tránsito, cresta, «estás aquí»). No se usa como decoración ni para errores genéricos de marca.

**The Two Inks Rule.** En un mismo componente de interfaz no conviven rojo y amarillo. Solo coinciden en el arte generativo, donde la interferencia es el tema.

## Typography

**Display Font:** Manrope Variable (con system-ui)
**Body Font:** Manrope Variable (con system-ui)

**Character:** una sola familia geométrica y técnica trabajada por contraste de peso y tamaño. El display a peso 300, enorme y con tracking cerrado, da la voz editorial. El texto a 400 aporta claridad. El 600 con cifras tabulares sirve para los datos.

### Roles (V2, D-040)
Seis roles y ningún tamaño por sección: `.t-display` (hero, 300), `.t-title` (h2, 2.25–4 rem, 400), `.t-subtitle` (elementos equivalentes como las tres especialidades, 1.75–3 rem, 400), `.t-lead` (frase de contexto, 1.125–1.375 rem), body y `.t-meta` (14 px, 600: etiquetas, pies de imagen, botones). El tamaño mínimo de cualquier texto es 14 px.

### Hierarchy (V1, referencia)
- **Display** (300, `--step-5`, 0.98, −0.04em; máximo 6 rem): una sola frase por página, la del hero («La precisión lo cambia todo.»). Clase `.display`.
- **Headline** (600, `--step-4`, 1.08, −0.035em): `h1` de páginas interiores.
- **Title** (600, `--step-3` / `--step-2`): `h2` de capítulo y `h3` de bloque.
- **Body** (400, `--step-0`, 1.6): medida máxima de 62ch; `text-wrap: pretty`.
- **UI** (500, `--step--1`, +0.04em): botones y navegación.
- **Label** (600, `--step--1`, +0.12em, mayúsculas, cifras tabulares): **solo datos técnicos reales**, como referencias, códigos, medidas y coordenadas.

Escala fluida con `clamp()` y sin saltos por breakpoint. Pasos: −1 (0.8–0.875 rem) · 0 (1–1.125) · 1 (1.25–1.5) · 2 (1.6–2.25) · 3 (2.1–3.5) · 4 (2.6–5.25) · 5 (2.75–6). Tracking mínimo −0.04em (D-024).

### Named Rules

**The Data Label Rule.** Las mayúsculas espaciadas identifican datos, no secciones. No van como eyebrow sobre cada título, no se combinan con puntos medios (`A · B · C`) como metadato decorativo y la numeración `01/02` solo aparece si el contenido es una secuencia real (por ejemplo, el proceso de acompañamiento técnico).

**The One Statement Rule.** El peso 300 a escala display aparece una sola vez por página. Si todo es display, nada lo es.

**The Logo Is Not Type Rule.** El wordmark del logo nunca se compone en Manrope ni en ninguna otra fuente.

## Layout

- **Contenedor:** `.wrap`, máximo de 90 rem con gutter fluido de 1 a 2.5 rem (16 px en móvil).
- **Retícula:** `--grid-columns` vale 4 en móvil, 6 desde 40 em y 12 desde 64 em; el gap es igual al gutter.
- **Breakpoints:** 40 em (640 px), 64 em (1024 px) y 90 em (1440 px), elegidos por contenido. En componentes se prefieren las container queries.
- **Ritmo vertical:** de `--space-2xs` (0.25 rem) a `--space-2xl` (6–12 rem). `xl` separa secciones y `2xl` separa capítulos narrativos. Los saltos grandes son deliberados: el aire editorial compensa la densidad de las tramas.
- **Ritmo compacto (`section-tight`, 3–5.5 rem):** en las superficies de exploración (home y catálogo) las secciones se leen como un solo recorrido, no como páginas sueltas. Ahí sustituye a `xl` como padding de sección; la secuencia continúa con un Connector al final de cada sección.
- **Cabecera de sección:** título y una frase de contexto, siempre con el mismo ritmo (`--space-s` entre ellos, `--space-l` antes del contenido). Desde 64 em, 5/12 para el título y 7/12 para la frase, alineados por abajo.
- **Transiciones entre superficies:** banda halftone de claro a oscuro o de oscuro a claro (2.5–5 rem de alto, trama de 12 px que se cierra en sólido); degradado entre dos superficies oscuras (3–6 rem); regla técnica con marcas cada 16 y 80 px entre claro y mist (14 px, opacidad 0.6). Son elementos decorativos (`aria-hidden`) y no llevan números.
- **Alineación:** a la izquierda siempre. Las composiciones son asimétricas: ningún bloque de texto se centra sobre un campo generativo.
- **Móvil:** decisiones propias, no una reducción del escritorio. La imagen generativa se recorta y se coloca encima, el texto va debajo sobre fondo sólido y los objetivos táctiles miden al menos 44 px.

### Named Rules

**The Solid Ground Rule.** El texto nunca va sobre una trama activa; se apoya en un plano sólido de la superficie.

## Elevation & Depth

El sistema es **plano**. La profundidad la aportan la superficie inversa, las líneas finas y la propia imagen generativa (tamaño de punto y perspectiva), no las sombras.

### Shadow Vocabulary
- **Overlay** (`--shadow-overlay`: `0 24px 48px -24px` navy al 35 %): solo menús desplegables, hoja móvil y diálogos, es decir, elementos que flotan sobre el contenido.

### Capas (z-index)
`--z-canvas` 0 · `--z-content` 1 · `--z-header` 100 · `--z-overlay` 200 · `--z-toast` 300 · `--z-skip` 400. No se usan valores fuera de esta escala.

### Named Rules

**The Flat-By-Default Rule.** Una tarjeta en reposo no lleva sombra. Para separar se usa una línea fina o un cambio de superficie.

**The One Live Field Rule.** Como máximo un canvas animado visible a la vez. Divisores, fondos y estados hover usan halftone estático (CSS o SVG); se animan solo en respuesta a una acción.

## Shapes

Lenguaje técnico, casi recto. **Radio de 2 px** en controles, paneles y etiquetas; **pill** solo en botones y en los chips de filtro de familia (que también son botones), para que la acción se reconozca al instante, y en la etiqueta de propiedad de la tabla de materiales, que se apoya sobre la línea central; **0** en imágenes y campos generativos. Los bordes son de 1 px. La geometría característica viene del isotipo: elipses orbitales, nodos circulares y la columna de tres puntos. Se usa como **comportamiento** (trayectorias, indicadores, estados), nunca como redibujo del logo.

## Components

Los componentes consumen solo tokens semánticos (`--color-*`, `--space-*`, `--dur-*`). Si se colocan dentro de `.surface-inverse`, se adaptan sin variantes nuevas.

### Buttons
- **Shape:** pill (999 px), altura mínima de 44 px, padding de 0.85 × 1.4 em, texto UI a 500.
- **Primary:** relleno `--color-primary` y texto `--color-on-primary` (navy/blanco sobre claro, mineral/navy sobre inverso).
- **Hover** (solo con `hover: hover` y puntero fino): pasa a contorno en `--dur-hover` con `--ease-out`.
- **Active:** `scale(0.97)` en `--dur-press`.
- **Focus:** contorno de 2 px en `--color-focus` con offset de 3 px.
- **Ghost:** contorno que pasa a relleno en hover.
- **CTA de cierre (footer, D-066):** el botón «instrumento» del sistema; su versión de formulario es el botón de envío (ver Inputs / Fields). Pill mineral de 76 px con texto a `--step-1` y disco navy de 56 px con flecha. Al señalarlo o enfocarlo, una tinta en `--color-accent` se expande desde el disco (`scale`, 520 ms, `--ease-out`) y la flecha avanza 3 px. Lo rodean dos contornos de registro: uno en acento y otro mineral al 45 %, desplazados como planchas de imprenta; se acercan con el puntero y se bloquean en un solo anillo al señalar o enfocar. Detrás, tres trayectorias orbitales (SVG, `--color-border-control`) con un nodo cada una; el nodo de acento lidera. Foco: contorno de 2 px con offset de 10 px. Solo se usa en el cierre del footer y en el envío de los formularios.
- **Sin controles de pausa (D-068, D-071):** ninguna animación se mueve sola más de 5 s, salvo los nodos orbitales del hero (decisión de FIARIL, conflicto con WCAG 2.2.2 registrado en D-071). No hay botones de pausa.
- **Previsto:** botón con icono.

### Logo y favicon
- **Logo principal:** `logo/new-logo.png` (4096², RGBA, lockup vertical: isotipo + wordmark + línea «Orthopedi i rörelse»). **Favicon:** `logo/favicon.png` (512², RGBA, isotipo). `logo/logo-fiaril.jpeg` es solo referencia histórica.
- **Permitido:** reescalar, recortar el margen transparente sobrante y exportar a WebP, AVIF o PNG en distintos tamaños. Los originales en `logo/` nunca se modifican.
- **Prohibido:** redibujar, vectorizar, retrazar, recolorear (incluidos los filtros CSS `invert`, `brightness` o `hue-rotate`), separar el wordmark para recomponerlo y componer el nombre en tipografía.
- **Superficie:** solo **claras** (mineral o blanco). No existe versión negativa: sobre navy desaparecen las órbitas y el wordmark navy, y el punto negro (1.02:1). En secciones inversas el logo no aparece, o se coloca sobre una placa mineral con aire suficiente.
- **Tamaño mínimo del logo completo:** el contenido opaco mide 3809 × 3284 px dentro de un lienzo de 4096², con unos 330 px transparentes arriba y unos 480 px abajo. La altura de mayúsculas del wordmark es el 8.8 % del alto del contenido y la de la línea inferior el 4.5 %. Para que esa línea siga siendo legible (≈ 6 px de altura de mayúsculas), el contenido debe medir **al menos unos 136 px de alto**. Por debajo se usa el isotipo (`favicon.png`).
- **Zona de respeto:** como mínimo la altura de mayúsculas del wordmark en todos los lados.
- **Favicon:** a 16 px el isotipo pierde legibilidad y en pestañas oscuras las órbitas navy desaparecen. Son limitaciones del activo aprobado y se documentan, no se corrigen redibujando.
- **Calidad del activo:** el canal alpha de `new-logo.png` tiene píxeles casi transparentes dispersos por el lienzo (polvo de recorte). Es invisible sobre fondos claros, pero cualquier tratamiento que amplifique el alpha lo haría visible.

### Navigation (`src/components/SiteHeader.astro`, V2.1: D-047)
**Una sola geometría**: barra de ancho completo de 64 px en todos los estados, nunca una pastilla. Arriba (home): transparente, con el logo completo colgando de la barra. Con scroll: el logo se funde con el isotipo (disco mineral) y la barra toma navy sobre superficies claras y mineral sobre oscuras. Bolsa de trabajo vive en el menú móvil y en el footer; el CTA principal lleva a `/cotizacion/`.

Barra fija de `--header-h` (4 rem) con el isotipo. En la home y en escritorio arranca en estado **top**: transparente sobre el hero y con el logo completo a 136 px. A partir de 48 px de scroll pasa a **compact**: superficie sólida, línea fina e isotipo. La sección activa se marca con un punto en `--color-accent` («estás aquí»). Por debajo de 64 em, botón «Menú» que abre un `<dialog>` modal (Esc y clic en el fondo cierran; el foco vuelve al botón) con enlaces a peso 300. El CTA «Solicitar cotización» está siempre visible, salvo por debajo de 376 px.

### Precision Field (signature, `src/lab/f05-precision-field.ts`)
El campo F05 del hero: la anatomía de F03 se ensambla desde las órbitas y la ecuación de onda de F04 la atraviesa. Las partículas se refractan con la pendiente, crecen en las crestas y pasan a rojo al paso de la onda. Una retícula tenue hace visible el campo y se aclara alrededor del texto (`holes`). La posición de la anatomía la decide CSS con `.hero-stage`. **Movimiento autónomo** (D-068, D-071): todo el campo se mueve solo mientras la anatomía se ensambla (≈ 4.5 s). Después solo los **tres nodos orbitales** siguen recorriendo sus órbitas, sin detenerse, frenados a un tercio de la velocidad de entrada y con velocidades incommensurables, de modo que el conjunto no repite. Llevan las tintas de marca (rojo señal, amarillo energía y navy, con anillo mineral) y nunca son grises. El resto responde solo al cursor o al toque. En reposo, el campo terminado se cachea y cada frame (a 30 fps) copia la imagen y dibuja los nodos. Sin botón de pausa, frame final estático con reduced-motion y canvas `aria-hidden`: la imagen no transmite nada que no esté en el texto. Implementado en Canvas 2D (D-025).

### Acompañamiento técnico: fotografía real (home, D-067)
Una fotografía real de quirófano, de dominio público, sobre una superficie nocturna tomada de los bordes de la propia imagen (`--care-night`: mediana del borde #090b12 mezclada con navy al 30 %): la foto nunca parece una caja.
- **Desde 64 em:** la foto ocupa a sangre todo lo que queda a la derecha de la columna de texto y la altura completa de la sección. El texto va sobre fondo sólido (The Solid Ground Rule).
- **Estrecho:** foto 4:3 arriba, texto debajo.
- **Borde de la foto:** se disuelve en una trama halftone de la superficie (puntos de 10 px y fundido), como en Raster Anatomy.
- **Marcas de corte** de imprenta en dos esquinas.
- **Revelado ligado al scroll** (`animation-timeline: view()`): el recorte se abre desde el borde disuelto y la foto pasa de escala 1.14 a 1.02. Sin soporte o con movimiento reducido, estático.
- **Sin pie en la portada** (decisión de FIARIL, D-074). El crédito de cortesía está en `/terminos/` › Propiedad intelectual. Nunca se presenta como personal de FIARIL.

### Halftone estático
**Implementado** como bandas de transición entre superficies (ver Layout), como entrada del footer (banda navy superpuesta al final de la sección anterior) y como disolución del borde de la foto de Acompañamiento: tramas CSS de puntos, sin canvas. Existe además una utilidad de trama con densidad en degradado. **Previsto:** divisores y hover de tarjetas con esa misma trama.

### Connector (`src/components/Connector.astro`)
Enlace de continuidad que cierra una sección y nombra la siguiente; lo comparten la home y el catálogo. Un raíl de 1 px en `--color-border-control` con una cuenta en `--color-accent` que lo recorre de arriba abajo **tres veces y se detiene** (1800 ms, `--ease-in-out`; nunca en bucle, WCAG 2.2.2). A su derecha, la etiqueta (peso 600), un detalle opcional en `t-meta` atenuado y una flecha hacia abajo de 20 px. Altura mínima de 44 px. Hover: la flecha baja 4 px y toma el acento; la etiqueta se subraya. El ancla se desplaza con scroll suave solo sin reduced motion.

### Family Explorer (`src/components/catalog/FamilyExplorer.astro`)
Las seis familias como un cajón de instrumental; mismo componente en la home y en el catálogo. Cada fila es un enlace normal a su familia.
- **Desde 64 em:** índice compacto a la izquierda (5/12: nombre, número de sistemas en `label` y en acento, flecha) y caja de luz fija a la derecha (7/12, `sticky`) con la fotografía real de la familia, su intro y hasta cinco sistemas. Al señalar con el ratón o enfocar con teclado una fila, la foto y el texto se funden (420 ms; la foto pasa de escala 1.025 a 1). La fila activa se marca con una **línea de 2 px en acento que se dibuja a todo el ancho** bajo ella, nunca con una barra lateral; las demás filas bajan a texto atenuado. Es solo una vista previa (`data-on`, no `aria-current`): no cambia la navegación.
- **Estrecho:** filas con miniatura, número de sistemas e intro; sin caja de luz.
- Sin JS se muestra la primera familia y todos los enlaces funcionan. Con reduced motion, sin transiciones.

### Stage (`src/components/catalog/Stage.astro`)
Caja de luz para fotografía real de producto. El instrumento se ve siempre entero: `contain` por defecto; `cover` solo para recortes editoriales en los que el sujeto queda completo, como una bandeja centrada. La placa **continúa los colores de borde de la propia foto** (`src/assets/catalogo/fondos.json`: color mediano de cada franja de borde), así la foto nunca parece una caja dentro de otra; sin datos de borde, placa neutra (mineral al 86 % con titanio) o blanca donde el contexto lo pide. Radio de 2 px. Nada de halftone, filtros ni recoloreado sobre producto real.

### Chips de filtro (catálogo)
Dos clases de filtro, con forma distinta para que se lean como cosas distintas:
- **Familia:** chips pill de 44 px, contorno en `--color-border-control`, texto UI a 500; pulsado (`aria-pressed`), relleno `--color-primary` con texto `--color-on-primary`. Selección única.
- **Material:** chip cuadrado (2 px) sobre blanco con una muestra redonda de 18 px del propio metal, que se ve siempre. Pulsado: borde en acento más anillo interior de 1 px en acento, y una marca de verificación dibujada sobre la muestra. Selección múltiple.
- **Enlaces profundos:** `?q=` y `?material=` (lista separada por comas) se leen al cargar; la selección de material se escribe en la URL con `history.replaceState`, sin crear entradas de historial.

### Tabla de materiales («spine»)
Titanio y acero inoxidable comparados sobre una **línea central** continua de fila en fila. Desde 64 em: titanio (alineado a la derecha) · propiedad en una etiqueta pill sobre la línea · acero. En estrecho, la propiedad va encima en acento y las dos columnas conservan su nombre en una cabecera fija visible (Titanio · Acero inoxidable). Al revelarse, cada fila se abre desde la línea hacia fuera. El lado que la propiedad favorece va en peso 600 y color de texto pleno; el otro, atenuado.

### Cintillo de referencias (ISO 13485 / COFEPRIS)
Banda tipográfica entre líneas finas (`aria-hidden`; el contenido real está en una lista accesible debajo): el código en tamaño subtítulo, el nombre en `t-meta` y un punto de acento entre elementos. Se desplaza solo con la posición de lectura (`animation-timeline: view()`), nunca de forma autónoma; sin soporte o con reduced motion queda quieto. **Nunca logotipos** de normas o autoridades (política: `docs/catalog-research.md` §8).

### Escenario 3D guiado por el scroll (home, Tecnología; `src/three/scroll-stage.ts`)
Tres modelos procedurales **conceptuales** de sistemas reales del catálogo (PFNA, placa LCP, Thompson), cada uno junto a la fotografía real del producto y con una nota que los declara conceptuales. **La posición de lectura es el único reloj**: el modelo gira y se desplaza mientras se lee su paso y se relevan con un breve cambio de escala; nada se mueve solo, por eso no lleva control de pausa. El render se detiene en cuanto la pose se asienta.
- **Arranque:** three.js se carga cuando la sección está a 1.5 pantallas y el scroll lleva 150 ms quieto; el resto del arranque va por etapas en ranuras ociosas. El canvas es transparente hasta que existe el primer frame. `powerPreference: 'default'`.
- **Disposición:** en estrecho, visor fijo de 42svh sobre grafito encima de los pasos; desde 64 em el objeto vive en el fondo de toda la historia, en la parte derecha del encuadre, y el texto ocupa las columnas izquierdas.
- **Salida (D-069):** el último modelo sigue girando, al ritmo del scroll, mientras la historia lo saca de la vista; el valor está acotado a una pantalla y el render se detiene en cuanto la pose se asienta o el objeto sale.
- **Alternativas:** sin WebGL, con `saveData` o con menos de 4 núcleos, solo fotografías (`.no-3d`). Con reduced motion, una pose fija por paso.

### Formularios (D-072: `src/styles/forms.css`, `src/components/forms/`)
Un sistema para cotización, bolsa de trabajo, contacto y derechos ARCO. Los campos se generan desde `src/forms/definiciones.ts`, la misma fuente que valida el servidor.
- **Pasos numerados** (`01`, `02`: una secuencia real) sobre una regla técnica vertical; título a `--step-1` y una línea de ayuda. Por debajo de 30 rem (container query), el número va en línea y sin regla.
- **Campos:** etiqueta visible a 600. Los obligatorios llevan un punto de acento de 6 px, que la leyenda «Campo obligatorio» explica; los opcionales, el texto «Opcional» a la derecha. Control de 56 px sobre `--field-bg`, borde de 1 px en `--color-border-control` y radio de 2 px. **Foco:** el borde pasa a color de texto, con un anillo de foco al 24 %, y una **línea de acento de 2 px se dibuja a todo el ancho** bajo el campo (`scaleX`, `--dur-panel`). **Error:** la línea queda dibujada, el borde pasa a acento y el mensaje aparece debajo con un punto. Los textos largos llevan un contador `n / máx`.
- **Opciones:** chips pill de 44 px (radios nativos, navegables con flechas) con un **nodo orbital** de 10 px que se rellena al elegir. La opción elegida toma `--color-primary`.
- **Consentimiento:** tarjeta propia con casilla de 24 px y el **aviso simplificado** (responsable, finalidad, sin transferencias), con enlace al aviso integral.
- **Archivo:** zona de soltar con un icono de documento cuya marca de verificación se dibuja al elegir el archivo, el nombre y el tamaño, y «Quitar archivo».
- **Cierre:** regla técnica con marcas, una frase sobre qué pasa al enviar y el **botón de envío «instrumento»**: pastilla `--color-primary` de 68 px, texto a `--step-1`, disco de 52 px con flecha y tinta de acento que se expande desde el disco al señalar o enfocar. **Mientras envía**, la flecha cede su lugar a una órbita con su nodo girando alrededor del disco (estática con movimiento reducido) y el botón queda bloqueado.
- **Estados:** una línea de estado (`role=status`) para «Enviando…», el resumen de errores y los errores del servidor, estos últimos con foco. **Confirmación:** sustituye al formulario con una marca que se dibuja, el título con foco, el folio, el correo de respuesta, «Enviar otra» y un enlace de salida. Nunca hay éxito sin la aceptación del servidor.
- **Superficie:** los tokens deciden, de modo que el mismo marcado funciona sobre mineral, mist y navy. En navy, los campos van un paso por debajo del panel (`--field-bg`).

### Páginas legales (`src/components/legal/LegalPage.astro`, D-074)
Hero discreto (título, entradilla, fecha de última actualización y documento relacionado), regla técnica, índice (fijo en 4/12 desde 64 em; desplegable en estrecho) que marca la cláusula en lectura con el punto de acento de «estás aquí», cláusulas numeradas a `--step-1` con anclas, cuerpo a 17 px y 1.7 de interlineado (66ch), tablas de datos que se apilan en estrecho y un cierre con el documento complementario y una tarjeta navy de contacto.

### Pending
Contorno rojo discontinuo (`.pending`) en todo contenido provisional. Es visible a propósito y no se publica en producción.

### Motion
- **Curvas:** `--ease-out` (0.23, 1, 0.32, 1) para entrar y responder, que es la curva por defecto; `--ease-in-out` (0.77, 0, 0.175, 1) para elementos que se desplazan en pantalla; `--ease-drawer` (0.32, 0.72, 0, 1) para hojas y menús. Nunca `ease-in` en interfaz.
- **Duraciones:** press 120 ms · hover 160 ms · UI 200 ms · panel 320 ms · reveal 600 ms. La interfaz se mantiene por debajo de 300 ms salvo paneles. La salida es más rápida que la entrada.
- **Qué se anima:** solo `transform` y `opacity` en interfaz. Transiciones CSS interrumpibles; WAAPI para lo programático; `@starting-style` para entradas.
- **Narrativa:** un único momento orquestado por página (el ensamblaje del hero). Las **entradas** son una capa secundaria: elementos marcados con `data-reveal`, un `IntersectionObserver` por página (margen inferior −10 %) y una sola vez por elemento. El texto aparece con opacidad y 14 px de desplazamiento (`--dur-reveal`); las imágenes se desenmascaran (`clip-path` de 14 % a 0 y escala de 1.06 a 1, 1000–1200 ms). Escalonado de 70 ms por `--i`.
- **Movimiento ligado al scroll:** solo a partir de la posición nativa de lectura (`animation-timeline: view()` dentro de `@supports`, o el escenario 3D). Nunca secuestro del scroll, nunca snapping obligatorio, sin parallax excesivo.
- **Reduced motion:** las transiciones se anulan; las entradas y las animaciones ligadas al scroll se desactivan y se muestra el estado final; los canvas muestran su estado final estático.

## Do's and Don'ts

### Do:
- **Do** usar `--color-accent` y `--color-focus` en lugar de rojo o amarillo directos, para que la superficie decida (The Surface Swap Rule).
- **Do** reservar `.display` para una sola frase por página.
- **Do** apoyar todo texto sobre un plano sólido de la superficie.
- **Do** limitar el movimiento autónomo a menos de 5 s (presupuesto de `stage()`) y ligar el resto al scroll o al puntero, siempre con estado estático para reduced motion. Única excepción, por decisión de FIARIL: los tres nodos orbitales del hero, lentos y continuos (D-071).
- **Do** apoyar el texto sobre plano sólido también junto a fotografías a sangre: en Acompañamiento la foto empieza donde termina la columna de texto, y en estrecho va encima.
- **Do** ligar el movimiento de scroll solo a la posición nativa de lectura, con un estado final estático para reduced motion.
- **Do** cerrar cada sección de un recorrido con un Connector y limitar su animación a tres pasadas.
- **Do** marcar con `.pending` todo dato no confirmado por FIARIL.
- **Do** mostrar el logo solo sobre superficies claras y a una altura de contenido de al menos unos 136 px; por debajo, el isotipo.

### Don't:
- **Don't** usar amarillo como texto o borde funcional sobre superficies claras (1.75:1).
- **Don't** usar rojo como texto sobre navy (2.39:1).
- **Don't** poner sombras en tarjetas en reposo ni inventar valores de z-index fuera de la escala.
- **Don't** usar mayúsculas espaciadas como eyebrow decorativo ni numerar lo que no es una secuencia.
- **Don't** tener más de un campo generativo animado visible a la vez.
- **Don't** poner botones de pausa flotantes; si algo se mueve solo más de 5 s, se le pone presupuesto o se liga al scroll.
- **Don't** redibujar, vectorizar, recolorear ni invertir el logo.
- **Don't** usar la paleta medtech genérica de azules fríos ni gradientes decorativos.
- **Don't** usar `transition: all` ni animar propiedades de layout.
- **Don't** poner una etiqueta kicker o eyebrow sobre títulos de sección o de paso (familia, número, categoría): el título y su frase de contexto bastan.
- **Don't** secuestrar el scroll, forzar snapping obligatorio ni usar parallax excesivo.
- **Don't** marcar la fila o el elemento activo con una barra lateral de color; se usa la línea de acento a todo el ancho.
- **Don't** usar logotipos de normas o autoridades (ISO, COFEPRIS); las referencias son tipográficas.
- **Don't** recortar con `cover`, filtrar ni recolorear fotografías reales de producto salvo bandejas centradas que quedan enteras.
