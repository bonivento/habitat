# Guía del proyecto — Nubo

(Guárdala como `CLAUDE.md` en la raíz del proyecto si usas Claude Code, o como `AGENTS.md` si usas Codex, Cursor u otro agente. El contenido es el mismo.)

Landing page de Nubo, un estudio de software inventado ("sitios, sistemas y apps a la medida, del boceto al producto en línea"). Vite sin framework, GSAP con ScrollTrigger, Lenis, y dos fuentes libres: Lilita One en los títulos y Bricolage Grotesque en los textos. **El símbolo de la marca, un globo de pensamiento, es una ventana: se abre con el cielo y un avión de papel dentro y, con el scroll, crece hasta llenar la pantalla.** El código ya viene listo en `arquivos/src/`, la página en `arquivos/index.html`, y las fotos y el video en `arquivos/public/`: el trabajo es montar, comprobar y, después, personalizar. La vara es un sitio de premiación: si algo parece "ok", todavía no está listo.

## Arquitectura
- **Una sección por archivo.** El `index.html` solo tiene el `<head>` y el orden de las secciones (`<!-- @secao hero -->` etc.); el plugin `secoes` del `vite.config.js` cambia cada marca por `src/sections/<nombre>.html` en el dev y en el build. Los textos (títulos, servicios, valores, formulario, pie de página) están en esos HTML; cada sección tiene su CSS al lado (`src/sections/<nombre>.css`).
- **El CSS es una sola hoja**, `src/styles/site.css` (por `@import`: las fuentes, `tokens.css`, `base.css` y las secciones en el orden de la página), enlazada por `<link>` en el `<head>`. Antes de ella, inline: el script que activa la apertura (o abre listo), el color de fondo y el "nada tiene transición hasta asentarse". Nunca importes CSS desde el JS: en el dev de Vite llega después de los módulos y la página se pinta cruda por un instante en cada recarga.
- **Módulos**:

  | archivo | qué hace |
  |---|---|
  | `src/main.js` | activa el scroll (Lenis + freno), la barra, el menú y los enlaces internos; con la fuente de título cargada, arma los bloques justificados, el hero, las secciones y la apertura |
  | `src/motion/forma.js` | la forma de la marca: burbujas (círculos) cuyo contorno exterior se vuelve curvas, más las dos bolitas. `caminho()` lleva todo a la pantalla con escala y posición |
  | `src/motion/hero.js` | el recorte (`clip-path: path()` rehecho en cada cuadro en una capa con la película), el crecimiento hasta cubrir la pantalla, la película que acompaña a la nube, la frase acostada y el párrafo. Los tramos del scroll están en `T`, arriba |
  | `src/motion/abertura.js` | la apertura por tiempo (~3 s): las líneas suben, el bloque se desliza, las bolitas y la nube se abren, sello, subtítulo y nav |
  | `src/motion/justifica.js` | bloques justificados: cada línea de un `[data-justifica]` recibe el tamaño que la hace ocupar el ancho del bloque (`data-justifica="0.3"` pone un tope) |
  | `src/motion/servicos.js` | las cuatro cards que suben pegadas al scroll y se apilan (`POSE`: dónde y en qué ángulo se asienta cada una; `JANELA`: cuándo sube) |
  | `src/motion/jeito.js` | la sección que se fija y se mueve de lado: sostiene el título, después `fator` (scroll vertical por px de franja) y las entradas de cada panel. En `criaVoo`, el avioncito: entra por tiempo, el camino pegado a la franja (deriva y una onda y media), el resorte de la velocidad, el giro, la flotación y la salida por la derecha cuando entra el último panel |
  | `src/motion/estudio.js`, `contato.js`, `rodape.js` | la fila de fotos con flechas; el formulario (validación, envío simulado en `ENVIA`, el servicio marcado por la card en la que se hizo clic); la entrada del cierre del pie de página |
  | `src/motion/cursor.js` | el cursor de la marca (solo con mouse): la flecha con el escalón de los botones, el estado sobre lo clicable, el clic y la etiqueta de `[data-cursor]` |
  | `src/motion/smooth.js`, `guia.js`, `rolando.js`, `scrollbar.js`, `ancoras.js`, `menu.js`, `ease.js` | Lenis + ScrollTrigger en un solo reloj; el tope de velocidad de la rueda (`AVANCO`); hover apagado durante el scroll; barra de scroll propia; enlaces internos; el menú; curvas y utilidades |
- **Parámetros de URL**: `?pronto` abre sin la apertura (útil para trabajar en las secciones de abajo).

## Design system
- **Los colores son funciones, no nombres de color** (`src/styles/tokens.css`), en la paleta "cobalto": `--fundo` crema `#faf3e3`; `--claro` `#fffaf0` (píldora, menú, card clara); `--titulo-cor` cobalto `#2340e0` (título del hero, logo, fondo de Servicios); `--apoio` y `--cta` tomate `#ff5a26` (subtítulo, botones, enlaces del menú); `--selo-fundo` girasol `#ffd23d` (sello "¡EY!", "SERVICIOS"); `--c4-fundo` rosa `#ffc4dd` (card, panel, pie de página); `--escuro` azul marino `#101a4a` (bordes, escalón, texto, Contacto). Las cuatro cards tienen `--c1…c4-fundo/titulo/texto`. Cambiar el color de la marca es tocar solo ahí.
- **Tipos**: Lilita One (títulos en mayúsculas, botones, etiquetas, menú), gruesa y de esquinas redondas, interlineado 0.76; Bricolage Grotesque condensada (ancho 75%, peso 500–600) en los textos y en el subtítulo.
- **Bloques justificados**: el título del hero ("HACEMOS / TU / SOFTWARE"), la frase acostada, "SERVICIOS", "NUESTRO / ESTILO", "ESTUDIO", los títulos de las cards y el cierre del pie de página tienen las líneas del mismo largo, cada una en su tamaño. En el hero, los espacios entre líneas se ajustan con `translate` en cada línea (a la Lilita le sobra más arriba de las mayúsculas que abajo).
- **Piezas "calcomanía"**: la nav en píldora, los botones y las flechas tienen borde o fondo plano y un escalón oscuro debajo (`--degrau`), sin sombra difuminada: suben en el hover, se hunden al hacer clic. El **cursor** sigue el mismo estilo: flecha cobalto con contorno claro y escalón azul marino, tomate e inclinada sobre lo clicable, con la etiqueta en píldora tomate donde el elemento tiene `data-cursor` ("Lo quiero" en las cards, "Arrastra" en las fotos del estudio). En un campo de texto vuelve el cursor del sistema; en pantallas táctiles no existe.
- **Escala**: el hero y las escenas fijas usan `--u` (1 px en una pantalla de 1440 × 900, se encoge por el lado que apriete); las secciones comunes, `--su` (nunca pasa de 1 px). Título de sección hasta 64 px (80 en Contacto), cuerpo 16–18. Cada sección común cabe en una pantalla de 1440 × 900.

## Reglas de movimiento
- **La apertura es por tiempo** (~3 s), y es la carga: no hay pantalla de loading. Cualquier gesto (rueda, toque, tecla) lleva directo al final y suelta el scroll de inmediato. Nada pesado puede correr al principio: una tarea larga en la carga hace que GSAP se salte la animación (por eso la escala de cobertura de la nube queda en caché por proporción de pantalla, en `cobre()`).
- **El recorte** es un `clip-path: path()` recalculado en cada cuadro a partir de las curvas de `forma.js`: queda nítido en cualquier tamaño. No lo cambies por `mask-image` con SVG (se difumina con el zoom) ni por un video con fondo transparente.
- **El crecimiento** es un zoom alrededor de un punto fijo, con la escala en progresión geométrica, hasta que la pantalla entera cabe dentro del contorno; las bolitas revientan al principio. La película no escala en desktop, solo se desliza al centro; en la pantalla vertical se encoge en el hero (el cuadro horizontal sería más grande que la nube) y crece junto. Un seguro en cada cuadro impide que el borde de la película aparezca dentro del recorte.
- **El texto entra por hito** (por tiempo, con máscara), nunca pegado al scroll: pasar rápido nunca deja media palabra. Lo que avanza con el scroll son las piezas: la nube, la frase acostada (es un plano en perspectiva, no una máscara), las cards, la franja lateral.
- **El scroll nunca se detiene solo**: el freno (`guia.js`) solo limita la velocidad de la rueda (~2 pantallas/s); en pantallas táctiles, el scroll es el nativo del dispositivo. Nada de "paradas" que se traguen el gesto.
- **Primera pintura**: el `<head>` trae el color de fondo y `html:not(.assentou) *` sin transición; `main.js` marca `assentou` después de dos cuadros.
- `prefers-reduced-motion` y `?pronto`: sin apertura; con movimiento reducido, las entradas por hito se vuelven un cambio seco.

## Celular: reglas que no se rompen
- **Nunca desplazarse de lado.** `overflow-x: clip` en `html` y en `body` es solo la red de seguridad (`clip`, no `hidden`, que rompe el `sticky`); si algo se sale, arregla el origen.
- **Alturas en `svh`**, nunca `100vh` ni `dvh` (la barra de Safari desaparece y vuelve y cambiaría el tamaño de las escenas a mitad del scroll). Comprobar en 390 × 844, 393 × 659 y 375 × 553 (iPhone con las barras de Safari).
- Hero en columna: el texto arriba, la nube abajo y las bolitas saliendo de la parte de arriba de la nube hacia el texto (`forma({ acima: true })`). Servicios: título y texto arriba, la pila de cards abajo. Nuestro estilo: la franja lateral sigue, con la frase arriba de cada panel, la persona abajo y el avioncito cerca del pie de la pantalla, pasando por la ropa.
- Hover solo dentro de `@media (hover: hover)`; áreas táctiles de 40 px como mínimo; campos con fuente de 18 px (el iPhone hace zoom por debajo de 16).

## Cómo comprobar
- `npm run build` sin aviso de archivo faltante.
- `npx vite preview`: consola limpia; la apertura corre entera en tiempo real (las líneas suben, el bloque se desliza, las bolitas y la nube se abren con el cielo, sello, subtítulo y nav); recargar nunca muestra la página cruda; `?pronto` abre directo.
- Con scroll de arriba abajo, despacio y rápido: la nube crece hasta llenar la pantalla sin borde crema al final, la frase acostada sube y desaparece, la sección cobalto cubre el cielo, las cards se apilan en el centro de "SERVICIOS" (el "OS" queda a la derecha), la franja de Nuestro estilo se mueve de lado y cada frase entra entera, el avioncito entra por la izquierda, vuela junto y sale por la derecha cuando entra el último panel (con scroll hacia atrás, gira y vuelve), entran las fotos del estudio, el cierre del pie de página sube con la persona detrás.
- Haz clic en una card de servicio (lleva a Contacto con el servicio marcado), envía el formulario vacío (errores en los campos) y lleno ("¡GRACIAS!"), usa las flechas del estudio y el menú (abre, se cierra con Esc y lleva a las secciones).
- Celular (390 px) y el `dist/` en una subcarpeta, con un servidor estático de verdad (el prompt dice cómo): sin 404 y sin desplazamiento lateral.

## Personalizar

Vale para cualquier cambio, ahora o después.

### Las tres preguntas
1. ¿Es la demo, la empresa de la persona (estudio de software, agencia digital, estudio, consultoría) o piezas sueltas?
2. ¿Qué material ya tiene (logo, fotos del equipo y de la oficina, un video o una foto para el globo del hero, servicios, contactos) y qué falta?
3. ¿Qué quiere mantener de la demo (el globo que crece con la frase acostada, las cards apiladas, la franja lateral de valores, el carrusel, el formulario)?

### Qué cambia y dónde

| qué | dónde | ¿necesita material nuevo? |
|---|---|---|
| Nombre de la marca | `nav.html` (`.nav__nome`, `aria-label`), `rodape.html` (el cierre "con Nubo" y los créditos), `contato.html` (el aviso), `<title>`, `description` y las etiquetas `og:` en `index.html` (al publicar, agrega `og:image` y `og:url` con la dirección completa del sitio) | no |
| Título y subtítulo del hero | `hero.html` (las tres `.linha` del `h1` y el `.hero__sub`); el bloque se justifica solo. Una palabra corta en el medio queda grande: es el efecto | no |
| Frase acostada y párrafo | `hero.html` (`.crawl` y `.hero__frase`) | no |
| Servicios | las cuatro `.card` en `servicos.html` (título en dos líneas de largo parecido, texto, `data-servico`) y las píldoras del formulario en `contato.html` (los `value` tienen que coincidir con `data-servico`) | no |
| Valores (Nuestro estilo) | los cuatro `.painel` en `jeito.html` (frase en pares de líneas) y la frase de apertura | retratos y la foto del equipo, si se cambian las personas |
| Estudio | las seis `.foto` en `estudio.html` (horizontales 3:2 y verticales 2:3, `alt` de cada una) | fotos de la oficina |
| Contacto | `contato.html` (textos, campos); el envío en `ENVIA`, arriba de `src/motion/contato.js` | conectar a un servicio de formularios, correo o WhatsApp |
| Pie de página | `rodape.html` (enlaces, créditos, redes, el cierre) | el retrato que se asoma, si se cambia |
| Símbolo | la forma es la lista de burbujas `NUVEM` y `BOLINHAS` en `src/motion/forma.js` (vale para el recorte y el logo); después ejecuta, desde la raíz del proyecto, `node arquivos/fonte/marca.mjs`: rehace `public/favicon.svg` e imprime el trazado para pegar en el `<svg class="marca">` de la nav, del menú y del pie de página | solo si la persona quiere otra forma |
| Etiquetas del cursor | el atributo `data-cursor="texto"` en cualquier elemento (las cards en `servicos.html`, la fila en `estudio.html`); el estilo está al final de `base.css` | no |
| Colores y fuentes | `src/styles/tokens.css` (funciones) y el `@import` de las fuentes en `site.css` | no |

### Material de la persona

Para cada pieza visual, de lo más simple a lo más trabajoso:

- **El globo del hero** (`public/video/aviao.mp4`, la reserva `aviao.webm` para navegadores sin H.264, y el póster `public/img/aviao.webp`): (1) mantener el de la demo (un loop de 10 s hecho en código a partir de la foto: el cielo pasa detrás del avión, que se balancea); (2) un video suyo en horizontal (3:2 o 16:9: el código usa la proporción del cuadro), de 5 a 10 s, con movimiento continuo (la cámara acompañando al sujeto, el fondo pasando) y el sujeto un poco a la izquierda del centro, en H.264 sin sonido (y, si quiere, la reserva en WebM VP9), cerrando en loop (el final empalmado con el principio con un fundido corto en ffmpeg; generado con el mismo cuadro al principio y al final, sale casi quieto). El primer cuadro del video, exactamente ese, se vuelve `aviao.webp`: el video está siempre visible y empieza desde el póster, así que cualquier diferencia se vuelve un salto. Ajusta `data-foco` en `hero.html` (dónde está el sujeto, en fracción del ancho y del alto) para que se pose en el centro de la nube; (3) solo una foto, sin video: borra el `<video>` de `hero.html` y el hero queda con la foto y un zoom lento (el código ya lo sabe hacer); (4) generar con las recetas de `arquivos/receitas/` (el cuadro en el generador de imágenes, el video en un generador de video a partir de él). El video y la foto de la demo muestran el avión de papel de Nubo: no se editan con un prompt.
- **El avioncito** (`public/img/aviaozinho.webp`, ~420 px de ancho, fondo transparente): el objeto del globo de arriba, recortado, que vuela en la franja de Nuestro estilo. Con otra foto en el globo, recorta su objeto (`arquivos/fonte/bruto/aviaozinho.png` y el `imagens.mjs` de abajo, o cualquier removedor de fondo) y mantén el nombre; el vuelo pide un objeto que tenga sentido volando (un avión, un pájaro de papel, un globo). Sin uno, borra el `<img class="jeito__aviao">` de `jeito.html`: el código funciona sin él.
- **Retratos** (`public/img/retrato-1…4.webp`, PNG/WebP con fondo transparente): fotos de medio cuerpo, de frente o de tres cuartos, sonriendo, en fondo liso; recórtalas con `arquivos/fonte/recorta.swift` (macOS: `swift recorta.swift foto.png recorte.png`) o con cualquier removedor de fondo, y expórtalas en WebP con ~1100 px de alto. El 1 y el 3 van dentro de una cápsula (la cara en el centro); el 2 sobrepasa el borde del círculo (cabeza y hombros con espacio arriba); el 4 se asoma por detrás del cierre del pie de página (la mano cerca de la barbilla funciona bien).
- **Foto del equipo** (`public/img/time.webp`, horizontal 3:2, ~1400 px): el grupo en el centro, recortado por la nube del panel tomate.
- **Estudio** (`public/img/estudio-1…6.webp`): 3:2 horizontales (1200 px) y 2:3 verticales (760 px), en el orden de `estudio.html`. Sirven fotos reales de la oficina; todas con la misma luz dejan la fila coherente.
- Desde la raíz del proyecto, `npm install -D sharp` y después `node arquivos/fonte/imagens.mjs`: convierte las fotos PNG de `arquivos/fonte/bruto/` (con los nombres de la lista al principio del script) a los WebP de `public/img/` en los tamaños correctos y recorta los retratos en macOS.

### Reglas al cambiar
- Nada de datos inventados como si fueran de la persona: teléfono, correo, dirección, datos fiscales, plazos y números que no envió quedan `[completar]` (nunca en el título del hero ni en el cierre del pie de página).
- Mantén lo que da el efecto: el globo con algo vivo dentro (video o foto con color y contraste, nunca una imagen oscura o un logo), el bloque justificado con una palabra corta en el medio, las cards de colores planos, las frases cortas en escalera en los paneles.
- El formulario es una demostración: no envía nada. Para que funcione, cambia `ENVIA` en `src/motion/contato.js` por un `fetch` al servicio de formularios de la persona (Formspree, Getform, su correo a través de un servicio así) o por un enlace `wa.me` con el mensaje armado, y díselo.
- Nada de ciudades reales en la demo; en el sitio de la persona, usa su dirección.
- Termina con la lista de lo que todavía es de la demo: video del globo, retratos, foto del equipo, fotos del estudio, textos, contactos.
