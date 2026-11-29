// Pie de página: cuando llega, las líneas del cierre suben una a una y la persona sube desde detrás de las letras.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function rodape() {
  const el = document.querySelector('.rodape');
  if (!el) return;
  const linhas = el.querySelectorAll('.rodape__nome .linha__t');
  const pessoa = el.querySelector('.rodape__pessoa');
  gsap.set(linhas, { yPercent: 160 });
  gsap.set(pessoa, { yPercent: 40, opacity: 0 });
  ScrollTrigger.create({
    trigger: el.querySelector('.rodape__fecho'),
    start: 'top 94%', // en el celular, al final de la página el cierre queda al pie de la pantalla: se dispara en cuanto aparece
    onEnter: () => {
      gsap.to(linhas, { yPercent: 0, duration: 1, ease: 'nb-out', stagger: 0.1, overwrite: true });
      gsap.to(pessoa, { yPercent: 0, opacity: 1, duration: 1.2, ease: 'nb-out', delay: 0.25, overwrite: true });
    },
    onLeaveBack: () => {
      gsap.to(linhas, { yPercent: 160, duration: 0.4, ease: 'power2.in', overwrite: true });
      gsap.to(pessoa, { yPercent: 40, opacity: 0, duration: 0.4, ease: 'power2.in', overwrite: true });
    },
  });
}
