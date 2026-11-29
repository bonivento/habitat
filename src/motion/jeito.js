// Nuestro estilo: la sección se fija arriba y el scroll vertical mueve la franja de lado, continua y pegada al gesto (scroll
// lateral común, sin paradas). El título entra por hito cuando sube la sección; la frase de apertura y el texto de cada
// panel entran por hito cuando pasan la mitad de la pantalla y salen si la persona regresa. Cada forma avanza un poco más despacio
// que el panel (profundidad leve).
// El avioncito (el mismo avión de papel del globo de arriba) entra por la izquierda cuando la franja empieza a moverse, vuela junto
// y, cuando entra el último panel, acelera, sube y sale por la derecha. En el camino, deriva despacio hacia adelante y sube y
// baja un poco, pegado al scroll. Encima de eso, un resorte
// lleva la velocidad: cuanto más rápido el scroll, más avanza y baja la nariz, y vuelve cuando se detiene; con scroll
// hacia atrás, gira y vuela hacia el otro lado; quieto, flota. Con movimiento reducido, queda solo el camino.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CELULAR, REDUZIDO, clamp, faixa, lerp } from './ease.js';

export function jeito() {
  const secao = document.querySelector('.jeito');
  if (!secao) return;
  const trilho = secao.querySelector('.jeito__trilho');
  const titulo = secao.querySelectorAll('.jeito__titulo .linha__t');
  const blocos = [secao.querySelector('.jeito__entrada'), ...secao.querySelectorAll('.painel')].map((el) => ({
    el,
    linhas: el.querySelectorAll('.linha__t'),
    formas: el.querySelectorAll('.painel__capsula, .painel__nuvem, .painel__circulo, .painel__recorte'),
    dentro: false,
  }));
  const aviao = secao.querySelector('.jeito__aviao');
  const voo = aviao ? criaVoo(aviao) : null;
  let percurso = 0;
  const medir = () => { percurso = Math.max(0, trilho.scrollWidth - innerWidth); };
  // cuánto scroll vertical por px de franja: en el celular la pantalla es angosta, cada panel pide más scroll
  const fator = () => (CELULAR() ? 1.5 : 0.62);

  gsap.set(titulo, { yPercent: 160 });
  blocos.forEach((b) => gsap.set(b.linhas, { yPercent: 160 }));

  ScrollTrigger.create({
    trigger: secao,
    start: 'top 62%',
    onEnter: () => gsap.to(titulo, { yPercent: 0, duration: 1, ease: 'nb-out', stagger: 0.08, overwrite: true }),
    onLeaveBack: () => gsap.to(titulo, { yPercent: 160, duration: 0.4, ease: 'power2.in', overwrite: true }),
  });

  function marcos(p) {
    const vw = innerWidth;
    for (const b of blocos) {
      const x = b.el.offsetLeft - p * percurso;
      // forma con profundidad: se atrasa hasta el 7% de la pantalla mientras el panel cruza
      if (b.formas.length) {
        const atraso = gsap.utils.clamp(-1, 1, x / vw) * vw * 0.07;
        b.formas.forEach((f) => { f.style.transform = `translate3d(${atraso.toFixed(1)}px,0,0)`; });
      }
      const dentro = b.dentro ? x < vw * 0.85 : x < vw * 0.55;
      if (dentro === b.dentro) continue;
      b.dentro = dentro;
      gsap.to(b.linhas, dentro
        ? { yPercent: 0, duration: 0.9, ease: 'nb-out', stagger: 0.07, overwrite: true }
        : { yPercent: 160, duration: 0.35, ease: 'power2.in', stagger: 0.02, overwrite: true });
    }
  }

  // el título se sostiene un poco en el centro antes de que la franja se mueva; después, 1 px de scroll mueve
  // 1/fator px de franja
  const segura = () => innerHeight * 0.3;
  let p = 0;
  function desenha(self) {
    const d = self.scroll() - self.start;
    p = gsap.utils.clamp(0, 1, (d - segura()) / Math.max(1, percurso * fator()));
    trilho.style.transform = `translate3d(${(-p * percurso).toFixed(1)}px,0,0)`;
    marcos(p);
    voo?.posiciona(p, percurso);
  }
  medir();
  ScrollTrigger.create({
    trigger: secao,
    start: 'top top',
    end: () => { medir(); return `+=${percurso * fator() + segura()}`; },
    pin: true,
    invalidateOnRefresh: true,
    onUpdate: desenha,
    onRefresh: (self) => { voo?.medir(); desenha(self); },
    onToggle: (self) => voo?.liga(self.isActive),
  });
  marcos(0);
}

// el vuelo del avioncito: el camino sale del progreso de la franja (p, de 0 a 1). La entrada es por tiempo, como los textos: cuando la
// franja empieza a moverse, entra volando por la izquierda en 1.2 s, a cualquier velocidad de scroll (pegado al scroll,
// en un scroll rápido cruzaba la pantalla en 0.2 s); de vuelta al inicio, sale por donde vino. El resorte, el giro y la
// flotación también van por tiempo, en un ticker que solo corre mientras la sección está fija (y hasta que todo se asiente)
function criaVoo(el) {
  let p = 0, pAnt = 0, total = 1, w = el.offsetWidth || 200;
  let vel = 0, lead = 0, vLead = 0, dir = 1, ativo = false, rodando = false, antes = 0, dentro = false, fora = false;
  const giro = { v: 0 }; // 0: nariz hacia la derecha; 1: girado hacia la izquierda
  const entrada = { v: 0 }; // 0: fuera de la pantalla, a la izquierda; 1: en el camino
  const saida = { v: 0 }; // 0: en el camino; 1: salió por la derecha, más alto y más lejos

  function entra() {
    const quer = p > 0.004;
    if (quer === dentro) return;
    dentro = quer;
    if (REDUZIDO) { entrada.v = quer ? 1 : 0; return; }
    gsap.to(entrada, quer
      ? { v: 1, duration: 1.2, ease: 'power3.out', overwrite: true }
      : { v: 0, duration: 0.6, ease: 'power2.in', overwrite: true });
    acorda();
  }

  // al final de la franja (el último panel entrando), acelera, sube y sale por la derecha; si la persona regresa, vuelve por
  // donde salió (ya girado, porque el scroll se invirtió). El margen entre 0.86 y 0.9 evita ir y volver en el límite
  function sai() {
    const quer = fora ? p > 0.86 : p > 0.9;
    if (quer === fora) return;
    fora = quer;
    if (REDUZIDO) { saida.v = quer ? 1 : 0; return; }
    gsap.to(saida, quer
      ? { v: 1, duration: 1.3, ease: 'power2.in', overwrite: true }
      : { v: 0, duration: 0.9, ease: 'power2.out', overwrite: true });
    acorda();
  }

  function acorda() {
    if (rodando || REDUZIDO) return;
    antes = performance.now() / 1000;
    pAnt = p;
    rodando = true;
    gsap.ticker.add(quadro);
  }

  function caminho() {
    const vw = innerWidth;
    const cel = CELULAR();
    const x0 = (cel ? 0.06 : 0.16) * vw, x1 = (cel ? 0.5 : 0.3) * vw;
    const entra = entrada.v;
    const x = lerp(-w * 1.3, x0, entra) + (x1 - x0) * p;
    // una onda y media a lo largo de la franja; entra un poco más abajo y sube a la línea
    const fase = Math.PI * 2 * 1.5 * p;
    const y = Math.sin(fase) * w * (cel ? 0.045 : 0.06) + (1 - entra) * w * 0.12;
    // la salida: del camino hasta más allá del borde derecho, subiendo (en el celular, poco: la cara del último panel queda arriba).
    // Por tiempo en un scroll tranquilo; en uno rápido, el scroll empuja el resto (la rampa del último 10% de la franja), para que
    // nunca se quede atrás ni suba junto con la sección cuando esta se suelta
    const s = Math.max(saida.v, faixa(p, 0.9, 1) ** 1.6);
    return { x: lerp(x, vw + w * 0.4, s), y: y - s * w * (cel ? 0.4 : 0.5), inclina: Math.cos(fase), sobe: s };
  }

  function pinta(t) {
    const { x, y, inclina, sobe } = caminho();
    const cel = CELULAR();
    const vivo = !REDUZIDO;
    // flota quieto y el resorte empuja en el sentido del vuelo
    const flut = vivo ? Math.sin((t * Math.PI * 2) / 3.4) : 0;
    const dx = vivo ? lead * w * 0.22 : 0;
    const dy = vivo ? flut * w * (cel ? 0.012 : 0.02) + Math.abs(lead) * w * 0.05 : 0;
    // nariz (en el marco del avión, negativo = hacia arriba): sigue la onda en el sentido del vuelo, baja cuando el scroll
    // empuja y se balancea un poco cuando está quieto
    const bico = 3.5 * inclina * dir + (vivo ? lead * dir * 4 + Math.cos((t * Math.PI * 2) / 3.4 + 1) * 0.8 : 0) - sobe * 7;
    el.style.transform = `translate3d(${(x + dx).toFixed(1)}px,${(y + dy).toFixed(1)}px,0) perspective(900px) rotateY(${(giro.v * 180).toFixed(1)}deg) rotate(${bico.toFixed(2)}deg) scale(${(1 - sobe * 0.15).toFixed(3)})`;
  }

  function quadro() {
    const agora = performance.now() / 1000;
    const dt = clamp(agora - antes, 0.001, 0.05);
    antes = agora;
    // velocidad de la franja en px/s, suavizada
    const v = ((p - pAnt) * total) / dt;
    pAnt = p;
    vel += (v - vel) * (1 - Math.exp(-dt * 8));
    // gira cuando el scroll cambia de sentido de verdad (con margen, para no parpadear)
    const quer = vel > 160 ? 1 : vel < -160 ? -1 : dir;
    if (quer !== dir) {
      dir = quer;
      gsap.to(giro, { v: dir < 0 ? 1 : 0, duration: 0.55, ease: 'power2.inOut', overwrite: true });
    }
    // resorte con un poco de inercia (se pasa un poquito y vuelve)
    const alvo = clamp(vel / 2200, -1, 1);
    vLead += ((alvo - lead) * 70 - vLead * 10) * dt;
    lead += vLead * dt;
    pinta(agora);
    const assentou = Math.abs(lead) < 0.002 && Math.abs(vLead) < 0.002 && Math.abs(vel) < 5;
    if (!ativo && assentou && !gsap.isTweening(entrada) && !gsap.isTweening(saida) && !gsap.isTweening(giro)) {
      gsap.ticker.remove(quadro);
      rodando = false;
    }
  }

  if (import.meta.env.DEV) window.__voo = () => ({ p, vel: Math.round(vel), lead: +lead.toFixed(3), dir, ativo, rodando, entrada: +entrada.v.toFixed(3) });
  return {
    medir() { w = el.offsetWidth || w; },
    posiciona(np, nt) {
      p = np;
      total = nt || 1;
      entra();
      sai();
      if (!rodando) pinta(performance.now() / 1000);
    },
    liga(on) {
      ativo = on;
      if (on) acorda();
    },
  };
}
