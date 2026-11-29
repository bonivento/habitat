// Rehace el símbolo de la marca (el globo de pensamiento) después de cambiar la forma en src/motion/forma.js (NUVEM y BOLINHAS).
// Ejecútalo desde la raíz del proyecto: node arquivos/fonte/marca.mjs
// Graba public/favicon.svg e imprime el trazado (d="...") para pegarlo en el <svg class="marca"> de la nav, del menú y del pie de página.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const { forma, caminho, amostra, caixa } = await import(pathToFileURL(resolve('src/motion/forma.js')).href);
const partes = forma();
const bb = caixa(partes.flatMap((p) => amostra(p)));
const L = 100; // el símbolo cabe en un cuadrado de 100
const s = L / Math.max(bb.w, bb.h);
const tx = (L - bb.w * s) / 2 - bb.x0 * s, ty = (L - bb.h * s) / 2 - bb.y0 * s;
const d = caminho(partes, s, tx, ty);
// los colores del favicon: el círculo en el color del título (--titulo-cor) y el globo en el claro (--claro) de tokens.css
const [circulo, balao] = ['#2340e0', '#fffaf0'];
writeFileSync('public/favicon.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-18 -18 136 136"><circle cx="50" cy="50" r="68" fill="${circulo}"/><path fill="${balao}" d="${d}"/></svg>\n`);
console.log(`public/favicon.svg refeito. Caminho para o <svg class="marca" viewBox="0 0 100 100">:\n${d}`);
