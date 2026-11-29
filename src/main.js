// El CSS no entra por aquí: viene en un <link> en index.html (importado por el JS, la página aparecía cruda al recargar).
window.__nubo = true; // avisa al seguro de index.html que el JS cargó (si no, la apertura se cae en 4 s)
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { REDUZIDO } from './motion/ease.js';
import { criarScroll } from './motion/smooth.js';
import { criarGuia } from './motion/guia.js';
import { scrollbar } from './motion/scrollbar.js';
import './motion/rolando.js';
import { justifica } from './motion/justifica.js';
import { criarHero } from './motion/hero.js';
import { abertura } from './motion/abertura.js';
import { servicos } from './motion/servicos.js';
import { jeito } from './motion/jeito.js';
import { estudio } from './motion/estudio.js';
import { contato } from './motion/contato.js';
import { rodape } from './motion/rodape.js';
import { menu } from './motion/menu.js';
import { ancoras } from './motion/ancoras.js';
import { cursor } from './motion/cursor.js';

// nada tiene transición desde el estilo de antes del CSS: las transiciones vuelven después del primer cuadro pintado
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('assentou')));
if (location.hash === '') scrollTo(0, 0);

// botones: la etiqueta se vuelve un span, que se inclina en el hover
for (const b of document.querySelectorAll('.botao')) {
  if (!b.querySelector('.botao__txt')) b.innerHTML = `<span class="botao__txt">${b.innerHTML}</span>`;
}

const lenis = criarScroll();
if (import.meta.env.DEV) {
  window.__lenis = lenis; // auditoría headless
  if (window.__lento) gsap.globalTimeline.timeScale(window.__lento); // cuadros de la apertura en cámara lenta
}
criarGuia({ lenis });
scrollbar({ lenis });
menu({ lenis });
ancoras({ lenis });
cursor();

// los bloques justificados y el hero necesitan la fuente real para medir (con un tope de 1.5 s)
const titulo = getComputedStyle(document.documentElement);
const familia = titulo.getPropertyValue('--titulo').split(',')[0].trim();
const fonte = Promise.race([
  Promise.all([
    document.fonts.load(`${titulo.getPropertyValue('--titulo-peso').trim() || 400} 100px ${familia}`),
    document.fonts.load('600 20px "Bricolage Grotesque Variable"'),
  ]),
  new Promise((r) => setTimeout(r, 1500)),
]);
fonte.then(() => {
  justifica();
  const hero = criarHero();
  servicos();
  jeito();
  estudio();
  contato();
  rodape();
  abertura({ lenis, hero });
  ScrollTrigger.refresh();
  lenis?.resize();
  // movimiento reducido: sin apertura (index.html), y las entradas por hito se vuelven un cambio seco; lo que sigue el scroll
  // sigue acompañando el gesto de la persona
  if (REDUZIDO) gsap.globalTimeline.timeScale(1000);
});
