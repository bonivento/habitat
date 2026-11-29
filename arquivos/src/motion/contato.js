// Contacto: el título sube por hito; el formulario valida al enviar (nombre, correo y mensaje), muestra el error en el campo y,
// sin servidor, simula el envío y muestra el "¡Gracias!". La card de servicio en la que se hizo clic ya marca la píldora correcta.
// Para recibir de verdad, cambia el envío simulado (ENVIA) por un fetch al servicio de formularios (ver la guía).
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const ENVIA = (dados) => new Promise((r) => setTimeout(() => r(dados), 900));

export function contato() {
  const secao = document.querySelector('.contato');
  if (!secao) return;
  const titulo = secao.querySelectorAll('.contato__titulo .linha__t');
  const form = secao.querySelector('.form');
  const ok = form.querySelector('.form__ok');
  const enviar = form.querySelector('.form__enviar');

  gsap.set(titulo, { yPercent: 160 });
  ScrollTrigger.create({
    trigger: secao,
    start: 'top 70%',
    onEnter: () => gsap.to(titulo, { yPercent: 0, duration: 1, ease: 'nb-out', stagger: 0.08, overwrite: true }),
    onLeaveBack: () => gsap.to(titulo, { yPercent: 160, duration: 0.4, ease: 'power2.in', overwrite: true }),
  });

  // la card en la que se hizo clic en Servicios marca el servicio en el formulario
  document.addEventListener('click', (e) => {
    const card = e.target.closest('[data-servico]');
    if (!card) return;
    const r = form.querySelector(`input[name="servico"][value="${card.dataset.servico}"]`);
    if (r) r.checked = true;
  });

  const regras = {
    nome: (v) => (v.trim() ? '' : 'Dinos tu nombre.'),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Ese correo no parece completo.'),
    mensagem: (v) => (v.trim().length >= 10 ? '' : 'Escribe un poco más sobre la idea.'),
  };
  function confere(campo) {
    const regra = regras[campo.name];
    if (!regra) return true;
    const erro = regra(campo.value);
    const caixa = campo.closest('.campo');
    caixa.classList.toggle('tem-erro', !!erro);
    campo.setAttribute('aria-invalid', erro ? 'true' : 'false');
    caixa.querySelector('.campo__erro').textContent = erro;
    return !erro;
  }
  // después del primer error, el campo se revisa mientras la persona escribe
  form.addEventListener('input', (e) => { if (e.target.closest('.tem-erro')) confere(e.target); });
  form.addEventListener('focusout', (e) => { if (e.target.value && regras[e.target.name]) confere(e.target); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const campos = ['nome', 'email', 'mensagem'].map((n) => form.elements[n]);
    const validos = campos.map(confere);
    const primeiro = campos[validos.indexOf(false)];
    if (primeiro) { primeiro.focus(); return; }
    enviar.classList.add('is-enviando');
    enviar.querySelector('.botao__txt').textContent = 'Enviando…';
    await ENVIA(Object.fromEntries(new FormData(form)));
    enviar.classList.remove('is-enviando');
    enviar.querySelector('.botao__txt').textContent = 'Enviar';
    ok.hidden = false;
    gsap.fromTo(ok.children, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'nb-out', stagger: 0.08 });
    ok.querySelector('.form__denovo').focus({ preventScroll: true });
  });
  ok.querySelector('.form__denovo').addEventListener('click', () => {
    form.reset();
    ok.hidden = true;
    form.elements.nome.focus({ preventScroll: true });
  });
}
