// Rolando: el hover descansa mientras la página se desplaza y solo vuelve cuando el mouse se mueve. Con el cursor quieto en medio de la
// pantalla, el scroll pasa cards y botones por debajo, y el hover se encendería solo. La clase .is-scrolling entra en el
// <html> con el primer evento de scroll (Lenis también dispara el scroll nativo) y sale con el primer movimiento del
// mouse después de que el scroll se detiene; el CSS solo aplica el hover sin ella. El clic, el foco y el toque siguen valiendo.
const html = document.documentElement;
const subs = new Set();
let on = false, still = true, timer = 0, px = NaN, py = NaN;

function set(v) {
  if (v === on) return;
  on = v;
  html.classList.toggle('is-scrolling', v);
  subs.forEach((f) => f(v));
}

addEventListener('scroll', () => {
  set(true);
  still = false;
  clearTimeout(timer);
  timer = setTimeout(() => { still = true; }, 160);
}, { passive: true });

// el mouse se movió de verdad: la posición en la pantalla cambió (Safari deja movementX/Y en cero fuera del pointer lock)
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  const moved = e.clientX !== px || e.clientY !== py;
  px = e.clientX; py = e.clientY;
  if (on && still && moved) set(false);
}, { passive: true });

export const rolando = {
  get on() { return on; },
  /** f(true) cuando empieza el scroll, f(false) cuando el mouse vuelve a moverse después */
  sub(f) { subs.add(f); },
};
