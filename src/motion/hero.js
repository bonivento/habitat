// El hero: el globo de pensamiento con el cielo y el avión de papel dentro.
// Quieta, la nube se posa en la caja .hero__nuvem. Con el scroll crece (un zoom alrededor de un punto fijo, la escala
// avanzando en progresión geométrica) hasta que la pantalla entera cabe dentro del contorno; la película solo se desliza al centro, sin
// escalar (en la pantalla vertical también crece: ahí el cuadro horizontal sería más grande que la nube). Con la película en pantalla completa, "Nada se queda en el papel" sube acostada en perspectiva y desaparece arriba; el
// párrafo entra por hito y sube junto con la sección de color, que cubre la película.
// El recorte es un clip-path: path() rehecho en cada cuadro (curvas cúbicas de forma.js llevadas a la pantalla): queda
// nítido en cualquier escala y no depende de una máscara rasterizada.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { forma, caminho, amostra, caixa, dentro } from './forma.js';
import { clamp, faixa, lerp, CELULAR } from './ease.js';

let PARTES = forma();
let BBS = PARTES.map((p) => caixa(amostra(p, 4))); // caja de cada parte, en coordenadas de dibujo
const POLI = amostra(PARTES[0], 6);
const BB = caixa(POLI); // la nube sin las bolitas, en coordenadas de dibujo

// tramos del scroll del hero, en pantallas (la sección tiene 400svh: 3 pantallas de scroll con el escenario fijo)
const T = {
  cresce: [0, 0.85], // la nube crece hasta cubrir la pantalla
  veu: [0.55, 0.95], // el velo oscurece el cielo para la frase blanca
  frase: [0.8, 1.9], // "Nada se queda en el papel" sube acostada (solo con la pantalla cubierta)
  paragrafo: 1.86, // hito: entra el párrafo
  sobe: 2, // la sección de color empieza a subir (cubre todo en 3)
};
const ANGULO = 34; // inclinación de la frase (grados)
const DESLIZE = gsap.parseEase('power2.inOut');

export function criarHero() {
  const secao = document.querySelector('.hero');
  const palco = secao.querySelector('.hero__palco');
  const midia = palco.querySelector('.hero__midia');
  const filme = palco.querySelector('.hero__filme');
  const veu = palco.querySelector('.hero__veu');
  const caixaNuvem = palco.querySelector('.hero__nuvem');
  const texto = palco.querySelector('.hero__texto');
  const crawl = palco.querySelector('.crawl');
  const frase = palco.querySelector('.hero__frase');
  const fraseLinhas = frase.querySelectorAll('.linha__t');
  const video = palco.querySelector('.hero__video');

  let vw = 1, vh = 1, s0 = 1, s1 = 1, t0 = [0, 0], A = [0, 0], F = [0, 0];
  // la película: tamaño que cubre la pantalla (fw × fh, en la proporción del cuadro), posición final centrada y el estado del hero
  let fw = 1, fh = 1, fim = [0, 0], ini = { x: 0, y: 0, z: 1 };
  const foco = (filme.dataset.foco || '0.5 0.5').split(' ').map(Number);
  const still = filme.querySelector('.hero__still');
  let y = 0; // scroll del hero, en pantallas
  let ultimo = '';
  let vivo = false; // los hitos solo valen después de la apertura
  // la apertura hace nacer la nube y las bolitas (1 = en su lugar)
  const nasce = { nuvem: 1, b1: 1, b2: 1 };

  // La menor escala en la que la pantalla entera cabe dentro del contorno, con el punto A de la nube en el centro de la pantalla. Solo depende
  // de la proporción de la pantalla: en coordenadas de dibujo, busca el mayor rectángulo de esa proporción centrado en A que cabe
  // en la nube (media altura hh) y la escala es (altura de la pantalla / 2) / hh. Prueba anclas en una cuadrícula y guarda por proporción
  // (la cuenta anterior, en píxeles y en cada refresh, trababa la página 0.6 s en la laptop y 4 s en el celular).
  const cache = new Map();
  function cobre() {
    const ar = vw / vh;
    const chave = ar.toFixed(3);
    let r = cache.get(chave);
    if (!r) {
      const pts = [];
      const N = 12;
      for (let i = 0; i <= N; i++) {
        const f = i / N - 0.5;
        pts.push([f, -0.5], [f, 0.5], [-0.5, f], [0.5, f]);
      }
      r = { hh: 0, A: [(BB.x0 + BB.x1) / 2, (BB.y0 + BB.y1) / 2] };
      for (let gx = 0.3; gx <= 0.701; gx += 0.067) {
        for (let gy = 0.3; gy <= 0.701; gy += 0.067) {
          const a = [BB.x0 + BB.w * gx, BB.y0 + BB.h * gy];
          if (!dentro(POLI, a[0], a[1])) continue;
          // media altura en coordenadas de dibujo: el rectángulo mide (2·ar·hh) × (2·hh)
          const cabe = (hh) => pts.every(([fx, fy]) => dentro(POLI, a[0] + fx * 2 * ar * hh, a[1] + fy * 2 * hh));
          let lo = 0, hi = BB.h / 2;
          if (!cabe(1)) continue;
          for (let k = 0; k < 18; k++) {
            const m = (lo + hi) / 2;
            if (cabe(m)) lo = m; else hi = m;
          }
          if (lo > r.hh) r = { hh: lo, A: a };
        }
      }
      cache.set(chave, r);
    }
    return { s: vh / 2 / r.hh, A: r.A };
  }

  let medida = '';
  function medir() {
    const tam = `${palco.clientWidth}x${palco.clientHeight}`;
    if (tam === medida) return;
    medida = tam;
    PARTES = forma({ acima: CELULAR() });
    BBS = PARTES.map((p) => caixa(amostra(p, 4)));
    vw = palco.clientWidth;
    vh = palco.clientHeight;
    const pr = palco.getBoundingClientRect();
    const r = caixaNuvem.getBoundingClientRect();
    const bx = r.left - pr.left, by = r.top - pr.top;
    s0 = Math.min(r.width / BB.w, r.height / BB.h);
    t0 = [bx + r.width / 2 - (s0 * (BB.x0 + BB.x1)) / 2, by + r.height / 2 - (s0 * (BB.y0 + BB.y1)) / 2];
    // la película en el hero: el avión (foco) se posa en el centro de la nube. En la pantalla vertical, el cuadro horizontal ampliado para cubrir
    // sería más grande que la nube; ahí la película se encoge en el hero (z < 1) y vuelve a cubrir la pantalla al crecer
    const W = still.naturalWidth || 1536, H = still.naturalHeight || 1024, ar = W / H;
    fw = Math.max(vw, vh * ar);
    fh = fw / ar;
    filme.style.width = `${fw}px`;
    filme.style.height = `${fh}px`;
    // al final la película cubre la pantalla; en la pantalla vertical (sobra cuadro a los lados) el avión queda a la vista, al 40% del ancho
    fim = [clamp(vw * 0.4 - foco[0] * fw, vw - fw, 0), (vh - fh) / 2];
    const bb = caixa(PARTES.flatMap((p) => amostra(p, 4)).map(([x, y]) => [t0[0] + s0 * x, t0[1] + s0 * y]));
    const z = clamp(Math.max((r.width * 1.75) / fw, bb.w / fw, bb.h / fh), 0, 1);
    ini = {
      z,
      x: clamp(bx + r.width * 0.4 - foco[0] * fw * z, bb.x1 - fw * z, bb.x0),
      y: clamp(by + r.height * 0.42 - foco[1] * fh * z, bb.y1 - fh * z, bb.y0),
    };
    const c = cobre();
    s1 = c.s * 1.05;
    A = c.A;
    const t1 = [vw / 2 - s1 * A[0], vh / 2 - s1 * A[1]];
    const k = s1 / s0;
    // punto fijo del zoom: lo que no se mueve mientras la nube va de (s0, t0) a (s1, t1)
    F = [(t1[0] - k * t0[0]) / (1 - k), (t1[1] - k * t0[1]) / (1 - k)];
    ultimo = '';
  }

  // el seguro de la película: la escala y la posición más cercanas a las pedidas que dejan la caja de las partes visibles (cada una en
  // su escala, recortada por la pantalla) entera dentro de la película
  function trava(z, x, yv, s, tx, ty, escalas) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    PARTES.forEach((p, i) => {
      if (escalas[i] <= 0.001) return;
      const c = BBS[i];
      const cx = p.cx ?? 0, cy = p.cy ?? 0;
      x0 = Math.min(x0, tx + s * (cx + (c.x0 - cx) * escalas[i])); x1 = Math.max(x1, tx + s * (cx + (c.x1 - cx) * escalas[i]));
      y0 = Math.min(y0, ty + s * (cy + (c.y0 - cy) * escalas[i])); y1 = Math.max(y1, ty + s * (cy + (c.y1 - cy) * escalas[i]));
    });
    x0 = Math.max(x0, 0); y0 = Math.max(y0, 0); x1 = Math.min(x1, vw); y1 = Math.min(y1, vh);
    if (!(x1 > x0 && y1 > y0)) return { z, x, y: yv };
    const zz = Math.min(1, Math.max(z, (x1 - x0) / fw, (y1 - y0) / fh));
    return { z: zz, x: clamp(x, x1 - fw * zz, x0), y: clamp(yv, y1 - fh * zz, y0) };
  }

  function desenha() {
    const g = faixa(y, ...T.cresce);
    const some = 1 - faixa(g, 0.02, 0.3); // las bolitas revientan mientras la nube empieza a crecer
    const e = g ** 1.35; // despacio mientras sale el título, después la zambullida
    const s = s0 * Math.pow(s1 / s0, e);
    const k = s / s0;
    const tx = F[0] + k * (t0[0] - F[0]);
    const ty = F[1] + k * (t0[1] - F[1]);
    const d = g >= 1 ? 'none' : `path('${caminho(PARTES, s, tx, ty, [nasce.nuvem, nasce.b1 * some, nasce.b2 * some])}')`;
    if (d !== ultimo) {
      midia.style.clipPath = d;
      midia.style.webkitClipPath = d;
      ultimo = d;
    }
    // la película acompaña a la nube: en el hero el avión queda en el centro de ella; al final, cubre la pantalla centrada. En desktop solo
    // se desliza (z = 1); en la pantalla vertical también crece. En cada cuadro, un seguro garantiza que el borde de la película nunca
    // aparezca dentro del recorte (la caja de la nube recortada por la pantalla)
    const dd = DESLIZE(g);
    let z = ini.z * Math.pow(1 / ini.z, dd);
    let x = lerp(ini.x, fim[0], dd), yv = lerp(ini.y, fim[1], dd);
    if (g < 1) {
      // dos seguros, solo la nube y la nube con las bolitas. Mientras las bolitas aparecen, vale el que tiene las bolitas
      // enteras (nada de bolita cortada por el borde de la película); después de que revientan, sale poco a poco (g de 0.3 a
      // 0.6), con cada bolita valiendo como un punto en su centro. Sacar las bolitas del seguro de golpe hacía que la
      // película diera un salto de ~40 px al inicio de la zambullida. Los dos seguros cubren la nube y la mezcla es lineal en x, y y
      // z: la nube sigue cubierta
      const so = trava(z, x, yv, s, tx, ty, [nasce.nuvem, 0, 0]);
      const t = faixa(g, 0.3, 0.6);
      const w = 1 - t * t * (3 - 2 * t);
      if (w > 0) {
        const ponto = (n) => (n > 0.001 ? Math.max(n * some, 0.002) : 0);
        const com = trava(z, x, yv, s, tx, ty, [nasce.nuvem, ponto(nasce.b1), ponto(nasce.b2)]);
        z = lerp(so.z, com.z, w); x = lerp(so.x, com.x, w); yv = lerp(so.y, com.y, w);
      } else ({ z, x, y: yv } = so);
    }
    filme.style.transform = `translate3d(${x.toFixed(1)}px,${yv.toFixed(1)}px,0) scale(${z.toFixed(4)})`;
    veu.style.opacity = faixa(y, ...T.veu).toFixed(3);

    // la frase acostada: avanza a lo largo de su propio plano (desaparece al fondo mientras sube)
    const c = faixa(y, ...T.frase);
    const ativa = c > 0 && c < 1;
    crawl.style.visibility = ativa ? 'visible' : 'hidden';
    if (ativa) {
      const yy = lerp(vh * 0.95, -vh * 1.05, c);
      crawl.style.transform = `rotateX(${ANGULO}deg) translate3d(0,${yy.toFixed(1)}px,0)`;
      crawl.style.opacity = Math.min(faixa(c, 0, 0.12), 1 - faixa(c, 0.7, 0.96)).toFixed(3);
    }

    // el párrafo sube 1:1 con la sección de color
    frase.style.transform = `translate3d(0,${(-Math.max(0, y - T.sobe) * vh).toFixed(1)}px,0)`;

    // película cubierta por la sección de color: pausa
    if (video.currentSrc && !filme.classList.contains('sem-video')) {
      const coberto = y >= T.sobe + 0.99;
      if (coberto && !video.paused) video.pause();
      else if (!coberto && video.paused && vivo) video.play().catch(() => {});
    }
  }

  // hitos de texto (por tiempo, nunca pegados al scroll): el título sale cuando empieza el scroll; el párrafo entra
  let tituloFora = false, paragrafoDentro = false;
  function marcos() {
    if (!vivo) return;
    const fora = y > 0.02;
    if (fora !== tituloFora) {
      tituloFora = fora;
      gsap.to(texto, fora
        ? { autoAlpha: 0, y: -0.035 * vh, scale: 0.96, duration: 0.5, ease: 'power2.in', overwrite: true }
        : { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, ease: 'nb-out', overwrite: true });
    }
    const dentroP = y >= T.paragrafo && y < T.sobe + 1.2;
    if (dentroP !== paragrafoDentro) {
      paragrafoDentro = dentroP;
      if (dentroP) {
        gsap.set(frase, { visibility: 'visible' });
        gsap.fromTo(fraseLinhas, { yPercent: 160 }, { yPercent: 0, duration: 0.95, ease: 'nb-out', stagger: 0.08, overwrite: true });
      } else {
        gsap.to(fraseLinhas, { yPercent: 160, duration: 0.35, ease: 'power2.in', stagger: 0.03, overwrite: true,
          onComplete: () => { if (!paragrafoDentro) gsap.set(frase, { visibility: 'hidden' }); } });
      }
    }
  }

  gsap.set(texto, { transformOrigin: '0% 30%' });
  gsap.set(crawl, { transformOrigin: '50% 100%' });
  medir();
  desenha();

  const st = ScrollTrigger.create({
    trigger: secao,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      y = (self.scroll() - self.start) / vh;
      desenha();
      marcos();
    },
    onRefresh: (self) => {
      medir();
      y = clamp((self.scroll() - self.start) / vh, 0, 9);
      desenha();
    },
  });

  // el video del globo: solo se descarga cuando empieza la apertura (la primera carga se queda con la foto). Hasta reproducirse, muestra el
  // póster, que es la misma foto y el 1.er cuadro del video: el cielo empieza a moverse desde donde está la foto, sin cambio ni fundido
  // (el fundido sobre la foto fija hacía que el cielo diera un salto). Cae a la foto con zoom lento si no hay video o el
  // navegador rechaza el autoplay (MP4 para Chrome y Safari, WebM de reserva: el navegador se queda con la primera fuente
  // que logra reproducir)
  const fontes = [...video.querySelectorAll('source[data-src]')];
  let carregado = false;
  const semVideo = () => filme.classList.add('sem-video');
  if (!fontes.length || matchMedia('(prefers-reduced-motion: reduce)').matches) semVideo();
  fontes.at(-1)?.addEventListener('error', semVideo); // ninguna fuente sirvió
  function tocaVideo() {
    if (filme.classList.contains('sem-video')) return;
    if (!carregado) {
      carregado = true;
      fontes.forEach((f) => { f.src = f.dataset.src; });
      video.preload = 'auto';
      video.load();
    }
    video.play().catch(semVideo);
  }

  return {
    nasce,
    midia,
    video,
    pecas: { texto, titulo: texto.querySelector('.hero__titulo'), selo: texto.querySelector('.selo'), sub: texto.querySelector('.hero__sub') },
    redesenha: desenha,
    tocaVideo,
    liga() {
      vivo = true;
      y = (st.scroll() - st.start) / vh;
      marcos();
      tocaVideo();
    },
  };
}
