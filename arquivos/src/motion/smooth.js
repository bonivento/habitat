// Lenis + ScrollTrigger en un solo reloj (el de GSAP). Sin Lenis con movimiento reducido.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { REDUZIDO } from './ease.js';

gsap.registerPlugin(ScrollTrigger);

export function criarScroll() {
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (REDUZIDO) return null;
  // en pantallas táctiles el scroll es el nativo (sin syncTouch): el script nunca pelea con el dedo ni con la inercia de iOS.
  // El tope de velocidad de la guía (motion/guia.js) vale solo para la rueda.
  const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}
