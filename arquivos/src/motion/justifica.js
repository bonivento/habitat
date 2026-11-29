// Bloque justificado (el título del hero, la frase en perspectiva, el nombre del pie de página): cada .linha de un [data-justifica]
// recibe el font-size que hace que la palabra ocupe el ancho entero del bloque, como un letrero armado a mano. El CSS ya
// nace con los tamaños del texto de la demo; aquí se miden de nuevo con la fuente cargada (y en cada cambio de
// ancho), así que cambiar el texto sigue dando un bloque recto.
export function justifica(raiz = document) {
  const blocos = [...raiz.querySelectorAll('[data-justifica]')];
  const ajusta = () => {
    for (const b of blocos) {
      const largura = b.clientWidth;
      if (!largura) continue;
      const teto = parseFloat(b.dataset.justifica) * largura || Infinity; // palabra corta no se vuelve letrero
      for (const l of b.querySelectorAll(':scope > .linha')) {
        const t = l.querySelector('.linha__t');
        const w = t?.offsetWidth; // ancho de layout: ignora el transform de la entrada y la perspectiva
        if (!w) continue;
        const fs = parseFloat(getComputedStyle(l).fontSize);
        l.style.setProperty('--fs', `${Math.min(teto, (fs * largura) / w).toFixed(2)}px`);
      }
    }
  };
  ajusta();
  const ro = new ResizeObserver(() => ajusta());
  blocos.forEach((b) => ro.observe(b));
  return ajusta;
}
