// Une photo (ou une capture d'écran) devient une page droite et nette, sans rien demander.
import { detectCorners, rectify, enhance, legibility, textTurn, rotateQuarter } from './scanner.js';
import { loadPhoto, pixels, toCanvas, resized } from './photo.js';

/** Bords de la feuille dans la photo (4 coins, en pixels de la photo). */
export function findPage(src, shot = false) {
  if (shot) { const W = src.width - 1, H = src.height - 1; return { found: true, q: [{ x: 0, y: 0 }, { x: W, y: 0 }, { x: W, y: H }, { x: 0, y: H }] }; }
  const small = resized(src, 320), k = src.width / small.width, det = detectCorners(pixels(small));
  return { found: det.found, q: det.corners.map(p => ({ x: p.x * k, y: p.y * k })) };
}

/** Redresse, remet à l'endroit (turn = quarts de tour ; null = deviné d'après le texte) et rend la page nette. */
export function makePage(src, q, shot = false, turn = null) {
  let flat = rectify(pixels(src), q);
  const t = turn ?? textTurn(flat);
  flat = rotateQuarter(flat, t);
  const verdict = legibility(flat);
  return { canvas: toCanvas(shot ? flat : enhance(flat)), verdict, turn: t };
}

export async function scanPage(file, shot = false) {
  const src = await loadPhoto(file), { found, q } = findPage(src, shot), { canvas, verdict, turn } = makePage(src, q, shot);
  return { page: canvas, found, q, turn, verdict, src };
}
