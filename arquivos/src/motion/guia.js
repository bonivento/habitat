// La guía: el freno del scroll con la rueda del mouse y el trackpad. La página siempre se desplaza pegada al gesto y nunca se detiene
// sola, pero el destino del scroll nunca queda más de AVANCO pantallas delante de donde está la página: por más fuerte
// que sea el gesto, la página avanza como máximo ~2 pantallas por segundo y cada escena tiene tiempo de reproducirse.
// Táctil: el scroll es el nativo del dispositivo, sin freno y sin nada cancelado. (Lenis llama este filtro también en los
// eventos táctiles; cancelar el touchend aquí mataría el clic de todos los botones en el celular.)

const AVANCO = 0.32; // pantallas de margen entre el destino y la página (con el lerp 0.12 de Lenis: ~2 pantallas/s como máximo)

export function criarGuia({ lenis }) {
  if (!lenis) return null;

  function roda(data) {
    const { deltaY, event } = data;
    if (event.ctrlKey || !deltaY) return true;
    const alvo = lenis.targetScroll;
    const dir = Math.sign(deltaY);
    const lim = lenis.animatedScroll + dir * AVANCO * innerHeight;
    const novo = dir > 0 ? Math.max(alvo, Math.min(alvo + deltaY, lim)) : Math.min(alvo, Math.max(alvo + deltaY, lim));
    data.deltaY = novo - alvo;
    if (Math.abs(data.deltaY) < 0.5) { if (event.cancelable) event.preventDefault(); return false; }
    return true;
  }

  lenis.options.virtualScroll = (data) => (data.event.type.includes('touch') ? true : roda(data));
  return {};
}
