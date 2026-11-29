// Prepara las fotos del sitio a partir de PNG en arquivos/fonte/bruto/ (ejecútalo desde la raíz del proyecto, con `npm install -D sharp`):
//   node arquivos/fonte/imagens.mjs
// Nombres esperados (solo se convierten los que existan):
//   retrato-1.png … retrato-4.png  personas en fondo liso; sin fondo transparente, en macOS se recortan con
//                                  recorta.swift (Vision); en otro sistema, envíalas ya recortadas (PNG con transparencia)
//   time.png                       la foto del equipo (horizontal 3:2), recortada por la nube en el panel tomate
//   estudio-1.png … estudio-6.png  la oficina: 1, 3, 5 y 6 horizontales (3:2); 2 y 4 verticales (2:3)
//   aviao.png                      el cuadro fijo del globo del hero (el 1.er cuadro del video, si hay video)
//   aviaozinho.png                 el objeto del globo solo (en la demo, el avión de papel), en fondo liso o ya
//                                  recortado: vuela en la franja de Nuestro estilo; se recorta como los retratos
// Salida: public/img/*.webp en los tamaños que usa el sitio.
import { existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';

const bruto = 'arquivos/fonte/bruto', recortes = 'arquivos/fonte/recortes', saida = 'public/img';
mkdirSync(recortes, { recursive: true });
mkdirSync(saida, { recursive: true });

const RECORTADOS = { 'retrato-1': { height: 1100 }, 'retrato-2': { height: 1100 }, 'retrato-3': { height: 1100 }, 'retrato-4': { height: 1100 }, aviaozinho: { width: 420 } };
for (const [n, tamanho] of Object.entries(RECORTADOS)) {
  const png = `${bruto}/${n}.png`;
  if (!existsSync(png)) continue;
  let fonte = png;
  const { hasAlpha } = await sharp(png).metadata();
  if (!hasAlpha && process.platform === 'darwin') {
    fonte = `${recortes}/${n}.png`;
    execFileSync('swift', ['arquivos/fonte/recorta.swift', png, fonte], { stdio: 'inherit' });
  } else if (!hasAlpha) {
    console.log(`${n}: sin fondo transparente y fuera de macOS; recórtalo antes (removedor de fondo) y vuelve a ejecutar`);
    continue;
  }
  await sharp(fonte).trim({ threshold: 1 }).resize({ ...tamanho, withoutEnlargement: true }).webp({ quality: 82, alphaQuality: 90 }).toFile(`${saida}/${n}.webp`);
  console.log(`ok ${saida}/${n}.webp`);
}
for (const [n, largura] of [['time', 1400], ['estudio-1', 1200], ['estudio-2', 760], ['estudio-3', 1200], ['estudio-4', 760], ['estudio-5', 1200], ['estudio-6', 1200], ['aviao', 1920]]) {
  const png = `${bruto}/${n}.png`;
  if (!existsSync(png)) continue;
  await sharp(png).resize({ width: largura, withoutEnlargement: true }).webp({ quality: n === 'aviao' ? 86 : 80 }).toFile(`${saida}/${n}.webp`);
  console.log(`ok ${saida}/${n}.webp`);
}
