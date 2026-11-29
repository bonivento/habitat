# Recetas de las imágenes y del video de Nubo

Todo lo que muestra el sitio se generó a partir de estos prompts. Úsalos para rehacer las imágenes con el producto, el
equipo y la oficina de tu empresa. Sirve cualquier generador de imágenes con buen fotorrealismo (ChatGPT/GPT Image,
Midjourney, Ideogram, Flux); para el video, cualquier generador de video a partir de imagen que acepte **primer y último
cuadro** (Kling, Runway, Luma, Higgsfield).

## El orden

1. **El cuadro del globo** (`prompts/quadro-aviao.txt`): la foto que aparece dentro de la nube de arriba. Horizontal,
   con el sujeto un poco a la izquierda del centro y color vivo (cielo, color de marca); evita una imagen oscura: se
   vuelve una mancha dentro del recorte. En la demo: un avión de papel con el boceto de una app en las alas, en un
   cielo azul.
2. **El video del globo** (`prompts/video-aviao.txt`): en la demo salió de la propia foto, hecho en código: el cielo,
   sin el avión y con los bordes empalmados, pasa de derecha a izquierda (como una cámara que acompaña al avión), y el
   avión, recortado, sube y baja un poco. Es un loop de 10 s sin corte. Para el tuyo, el camino más simple es un
   generador de video a partir de la foto, de 5 a 10 s, sin sonido, con la cámara acompañando al sujeto y el fondo
   pasando (el prompt es un punto de partida). **No uses el mismo cuadro al principio y al final** para cerrar el
   loop: el video sale casi quieto. Cierra el loop empalmando el final con el principio con un fundido corto (la IA lo
   hace con ffmpeg) o usa un video que ya nace en loop (los bancos de video tienen cielos, mares y ciudades así). El
   video generado suele salir un poco más cálido y más suave que la foto: si te molesta, ajusta el color hasta que
   quede igual a la foto.
   Exporta en H.264 (MP4) sin audio, en la proporción en que salió (3:2 o 16:9; la demo mide 1536 × 1024), hasta
   ~4 MB, y guárdalo como `public/video/aviao.mp4`. El 1.er cuadro del video se vuelve `public/img/aviao.webp`: es el
   póster, y el video empieza desde él. Si no es exactamente el 1.er cuadro, la imagen da un salto cuando empieza el
   video.
3. **Retratos** (`prompts/retrato-1.txt` a `retrato-4.txt`): medio cuerpo, sonriendo, en **fondo gris liso** (el
   fondo liso es lo que permite recortar a la persona sola). Mantén los colores de la ropa en la paleta de la marca: es
   lo que hace que los paneles parezcan un conjunto.
4. **El equipo** (`prompts/time.txt`) y **la oficina** (`prompts/estudio-1.txt` a `estudio-6.txt`): fotos del día a
   día, con luz natural y los colores de la marca presentes en la decoración. Las fotos reales de tu oficina funcionan
   mejor que las generadas.
5. **Convertir**: guarda los PNG en `arquivos/fonte/bruto/` con los mismos nombres (`retrato-1.png`, `time.png`,
   `estudio-1.png`, `aviao.png`...) y ejecuta, desde la raíz del proyecto, `npm install -D sharp` y después
   `node arquivos/fonte/imagens.mjs`: recorta los retratos (en macOS, con Vision) y graba los WebP en `public/img/`.

## Sin video

Solo la foto ya funciona: borra la etiqueta `<video>` de `src/sections/hero.html` y el globo se queda con la foto y un
zoom lento (el recorte, el crecimiento y la frase acostada siguen iguales).

## Adaptar a tu negocio

- Cambia el avión de papel por lo que cuente tu idea: el producto en uso, el equipo trabajando, el lugar. Tiene que
  leerse bien pequeño (dentro de la nube) y grande (en pantalla completa, con la frase encima).
- En los retratos y en las fotos, indica la ropa y los colores de la decoración en la paleta de tu marca.
- Nada de texto legible, logos o marcas de terceros en las imágenes.
