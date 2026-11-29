// Curvas de la marca y lo que la página sabe del dispositivo.
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);

// las mismas de tokens.css: salida larga y suave, entrada seca, ida y vuelta para los deslizamientos
CustomEase.create('nb-out', '0.22, 1, 0.36, 1');
CustomEase.create('nb-in', '0.64, 0, 0.78, 0');
CustomEase.create('nb-io', '0.76, 0, 0.24, 1');

export const REDUZIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const TOQUE = matchMedia('(hover: none)').matches;
export const CELULAR = () => innerWidth <= 760;

// la altura de las escenas fijas es 100svh (la pantalla con las barras del navegador abiertas). El innerHeight crece cuando la barra
// de Safari desaparece a mitad del scroll: medir con él cambiaría el tamaño de las piezas en pleno movimiento.
const regua = document.createElement('div');
regua.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100svh;visibility:hidden;pointer-events:none';
document.body.append(regua);
export const alturaTela = () => regua.offsetHeight || innerHeight;

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** dónde está v entre a y b, de 0 a 1 */
export const faixa = (v, a, b) => clamp((v - a) / (b - a));
export const suave = (t) => t * t * (3 - 2 * t);
