// Traitement d'image du scanner. Fonctions pures sur { data, width, height } (RGBA), testables sans navigateur.

const lum = (d, i) => (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;

function grayOf({ data, width, height }) {
  const g = new Uint8Array(width * height);
  for (let i = 0; i < g.length; i++) g[i] = lum(data, i * 4);
  return g;
}

function boxBlur(g, w, h) {
  const out = new Uint8Array(g.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const X = x + dx, Y = y + dy;
      if (X >= 0 && Y >= 0 && X < w && Y < h) { s += g[Y * w + X]; n++; }
    }
    out[y * w + x] = s / n;
  }
  return out;
}

function otsu(g) {
  const hist = new Float64Array(256);
  for (const v of g) hist[v]++;
  let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sB = 0, wB = 0, best = -1, lo = 127, hi = 127;
  for (let t = 0; t < 256; t++) {
    wB += hist[t]; if (!wB) continue;
    const wF = g.length - wB; if (!wF) break;
    sB += t * hist[t];
    const v = wB * wF * (sB / wB - (sum - sB) / wF) ** 2;
    if (v > best) { best = v; lo = hi = t; } else if (v === best) hi = t;
  }
  return (lo + hi) / 2;
}

export const quadArea = q => Math.abs(q.reduce((s, p, i) => { const n = q[(i + 1) % 4]; return s + p.x * n.y - n.x * p.y; }, 0)) / 2;

/** Les 4 coins doivent former un quadrilatère convexe, dans le bon ordre, assez grand. */
export function validQuad(q, w, h) {
  for (let i = 0; i < 4; i++) {
    const a = q[i], b = q[(i + 1) % 4], c = q[(i + 2) % 4];
    if ((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x) <= 0) return false;
  }
  return quadArea(q) > w * h * 0.02;
}

/** Cherche la page claire dans une petite image (~320 px). Renvoie toujours 4 coins ; « found » dit s'ils sont fiables. */
/** Feuille qui touche les bords de la photo : on garde les lignes et colonnes où la feuille domine. */
function crop(seen, best, w, h) {
  if (best.area < w * h * 0.35) return null;
  const cols = new Uint32Array(w), rows = new Uint32Array(h);
  for (let p = 0; p < seen.length; p++) if (seen[p] === best.label) { cols[p % w]++; rows[(p / w) | 0]++; }
  const span = (a, n) => { let lo = 0, hi = a.length - 1; while (lo < hi && a[lo] < n * 0.5) lo++; while (hi > lo && a[hi] < n * 0.5) hi--; return [lo, hi]; };
  const [x0, x1] = span(cols, h), [y0, y1] = span(rows, w);
  if ((x1 - x0) * (y1 - y0) < w * h * 0.3) return null;
  let inside = 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (seen[y * w + x] === best.label) inside++;
  const ok = inside / ((x1 - x0 + 1) * (y1 - y0 + 1)) > 0.85;
  return { found: ok, corners: [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }] };
}

export function detectCorners(img) {
  const { width: w, height: h } = img, m = 0.06;
  const fallback = { found: false, corners: [{ x: w * m, y: h * m }, { x: w * (1 - m), y: h * m }, { x: w * (1 - m), y: h * (1 - m) }, { x: w * m, y: h * (1 - m) }] };
  const g = boxBlur(boxBlur(grayOf(img), w, h), w, h), t = otsu(g);
  const seen = new Int32Array(w * h), stack = new Int32Array(w * h);
  let best = null, label = 0;
  for (let s = 0; s < g.length; s++) {
    if (seen[s] || g[s] <= t) continue;
    let top = 0, area = 0; stack[top++] = s; seen[s] = ++label;
    const e = { a: Infinity, b: -Infinity, c: Infinity, d: -Infinity, tl: 0, br: 0, bl: 0, tr: 0 };
    while (top) {
      const p = stack[--top], x = p % w, y = (p / w) | 0; area++;
      if (x + y < e.a) { e.a = x + y; e.tl = p; } if (x + y > e.b) { e.b = x + y; e.br = p; }
      if (x - y < e.c) { e.c = x - y; e.bl = p; } if (x - y > e.d) { e.d = x - y; e.tr = p; }
      if (x > 0 && !seen[p - 1] && g[p - 1] > t) { seen[p - 1] = label; stack[top++] = p - 1; }
      if (x < w - 1 && !seen[p + 1] && g[p + 1] > t) { seen[p + 1] = label; stack[top++] = p + 1; }
      if (y > 0 && !seen[p - w] && g[p - w] > t) { seen[p - w] = label; stack[top++] = p - w; }
      if (y < h - 1 && !seen[p + w] && g[p + w] > t) { seen[p + w] = label; stack[top++] = p + w; }
    }
    if (!best || area > best.area) best = { area, label, ...e };
  }
  if (!best || best.area < w * h * 0.15) return fallback;
  const pt = p => ({ x: p % w, y: (p / w) | 0 });
  const corners = [pt(best.tl), pt(best.tr), pt(best.br), pt(best.bl)], qa = quadArea(corners);
  // Une vraie page remplit presque tout son quadrilatère ; sinon la forme trouvée n'en est pas une.
  const fill = best.area / qa;
  if (!validQuad(corners, w, h) || fill < 0.8 || fill > 1.12 || qa > w * h * 0.985) return crop(seen, best, w, h) ?? fallback;
  return { found: true, corners };
}

/** Transformation projective : carré unité -> quadrilatère (haut-gauche, haut-droite, bas-droite, bas-gauche). */
export function homography([p0, p1, p2, p3]) {
  const dx1 = p1.x - p2.x, dx2 = p3.x - p2.x, dy1 = p1.y - p2.y, dy2 = p3.y - p2.y;
  const sx = p0.x - p1.x + p2.x - p3.x, sy = p0.y - p1.y + p2.y - p3.y, den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den;
  const a = p1.x - p0.x + g * p1.x, b = p3.x - p0.x + h * p3.x, d = p1.y - p0.y + g * p1.y, e = p3.y - p0.y + h * p3.y;
  return (u, v) => { const k = g * u + h * v + 1; return { x: (a * u + b * v + p0.x) / k, y: (d * u + e * v + p0.y) / k }; };
}

export function rectify(img, q, maxSide = 2200) {
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  let W = Math.max(dist(q[0], q[1]), dist(q[3], q[2])), H = Math.max(dist(q[0], q[3]), dist(q[1], q[2]));
  const k = Math.min(1, maxSide / Math.max(W, H));
  W = Math.max(1, Math.round(W * k)); H = Math.max(1, Math.round(H * k));
  const map = homography(q), s = img.data, sw = img.width, sh = img.height, out = new Uint8ClampedArray(W * H * 4);
  for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o += 4) {
    const p = map((x + 0.5) / W, (y + 0.5) / H);
    const X = Math.min(sw - 1.001, Math.max(0, p.x)), Y = Math.min(sh - 1.001, Math.max(0, p.y));
    const x0 = X | 0, y0 = Y | 0, fx = X - x0, fy = Y - y0, i = (y0 * sw + x0) * 4, j = i + sw * 4;
    for (let c = 0; c < 3; c++)
      out[o + c] = (s[i + c] * (1 - fx) + s[i + 4 + c] * fx) * (1 - fy) + (s[j + c] * (1 - fx) + s[j + 4 + c] * fx) * fy;
    out[o + 3] = 255;
  }
  return { data: out, width: W, height: H };
}

/** Efface les ombres (fond ramené au blanc zone par zone) puis renforce le contraste, en gardant les couleurs. */
export function enhance(img) {
  const { data, width: w, height: h } = img, n = 24, cw = w / n, rows = Math.max(1, Math.round(h / cw)), ch = h / rows;
  let bg = new Float32Array(n * rows);
  for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) {
    // Seul le papier (pixels peu colorés) dit où est l'ombre : une bulle verte ou rose n'est pas une ombre.
    const hist = new Uint32Array(256); let count = 0, all = 0;
    for (let y = (r * ch) | 0; y < (r + 1) * ch && y < h; y += 2) for (let x = (c * cw) | 0; x < (c + 1) * cw && x < w; x += 2) {
      const i = (y * w + x) * 4; all++;
      if (Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) < 45) { hist[lum(data, i)]++; count++; }
    }
    if (count < all * 0.12) { bg[r * n + c] = NaN; continue; }
    let acc = 0, v = 255; while (v > 0 && (acc += hist[v]) < count * 0.15) v--;
    bg[r * n + c] = Math.max(60, v);
  }
  // Zones sans papier visible : on reprend la valeur des zones de papier les plus proches.
  const known = [...bg].filter(v => !isNaN(v)).sort((p, q) => p - q), dflt = known.length ? known[known.length >> 1] : 220;
  for (let pass = 0; pass < 6 && bg.some(isNaN); pass++) {
    const next = bg.slice();
    for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) if (isNaN(bg[r * n + c])) {
      const v = [];
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = bg[(r + a) * n + c + b]; if (r + a >= 0 && r + a < rows && c + b >= 0 && c + b < n && !isNaN(q)) v.push(q); }
      if (v.length) next[r * n + c] = v.reduce((p, q) => p + q, 0) / v.length;
    }
    bg = next;
  }
  for (let i = 0; i < bg.length; i++) if (isNaN(bg[i])) bg[i] = dflt;
  // Une image sombre collée sur la page ne doit pas être blanchie : on lisse avec les zones voisines.
  const sm = new Float32Array(bg.length);
  for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) {
    const v = [];
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (r + a >= 0 && r + a < rows && c + b >= 0 && c + b < n) v.push(bg[(r + a) * n + c + b]);
    v.sort((p, q) => p - q); sm[r * n + c] = v[Math.floor(v.length * 0.7)];
  }
  bg = sm;
  const out = new Uint8ClampedArray(data.length);
  for (let y = 0; y < h; y++) {
    const ry = Math.min(rows - 1, Math.max(0, y / ch - 0.5)), r0 = ry | 0, r1 = Math.min(rows - 1, r0 + 1), fy = ry - r0;
    for (let x = 0; x < w; x++) {
      const rx = Math.min(n - 1, Math.max(0, x / cw - 0.5)), c0 = rx | 0, c1 = Math.min(n - 1, c0 + 1), fx = rx - c0;
      const b = (bg[r0 * n + c0] * (1 - fx) + bg[r0 * n + c1] * fx) * (1 - fy) + (bg[r1 * n + c0] * (1 - fx) + bg[r1 * n + c1] * fx) * fy;
      const i = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) out[i + c] = ((data[i + c] / b) * 255 - 45) * (255 / 185);
      out[i + 3] = 255;
    }
  }
  return { data: out, width: w, height: h };
}

/** Avis de lisibilité AVANT l'amélioration, sur la page redressée. C'est toujours l'utilisateur qui tranche. */
export function legibility(img, sourceWidth = img.width) {
  const { width: w, height: h } = img, g = grayOf(img), range = new Uint32Array(256), diff = new Uint32Array(256);
  let n = 0;
  for (let y = 0; y < h; y += 2) for (let x = 1; x < w - 1; x++) { const i = y * w + x; range[g[i]]++; diff[Math.abs(g[i + 1] - g[i - 1])]++; n++; }
  const pct = (hist, p) => { let a = 0; for (let v = 0; v < 256; v++) if ((a += hist[v]) >= n * p) return v; return 255; };
  const white = pct(range, 0.9), black = pct(range, 0.005), contrast = white - black, sharp = pct(diff, 0.995) / Math.max(1, contrast);
  const problems = [];
  if (white < 85) problems.push('La photo est trop sombre. Place la feuille près d’une lampe ou d’une fenêtre.');
  if (contrast < 35) problems.push('Le texte se voit à peine sur la feuille. Cherche un endroit plus lumineux.');
  else if (sharp < 0.42) problems.push('Le texte semble flou. Tiens le téléphone bien immobile au moment de la photo.');
  if (sourceWidth < 800) problems.push('La feuille est trop petite sur la photo. Rapproche le téléphone de la feuille.');
  return { ok: !problems.length, problems, sharp, contrast, white };
}

/** Moyenne locale (fenêtre carrée de rayon r) par image intégrale. */
function localMean(g, w, h, r) {
  const I = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += g[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + row; } }
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1);
      out[y * w + x] = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    }
  }
  return out;
}

/**
 * Image « encre » pour la lecture du texte : tout ce qui se détache de son fond devient noir sur blanc.
 * Le texte foncé sur papier blanc ou surligné reste noir ; le texte blanc dans une bulle rose ou verte devient noir aussi.
 */
export function inkMap(img, { colors = true } = {}) {
  const { width: w, height: h, data } = img, raw = grayOf(img), g = colors ? boxBlur(raw, w, h) : raw, sat = new Uint8Array(w * h);
  for (let i = 0; i < sat.length; i++) { const r = data[i * 4], v = data[i * 4 + 1], b = data[i * 4 + 2]; sat[i] = Math.max(r, v, b) - Math.min(r, v, b); }
  const R = Math.max(30, Math.round(w / 12));
  const mean = localMean(g, w, h, Math.max(12, Math.round(w / 45))), zone = localMean(g, w, h, R), color = colors ? localMean(sat, w, h, R) : null;
  const out = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < g.length; i++) {
    // Papier : l'encre est plus foncée que son entourage. Zone colorée (bulle, surligneur) : le texte peut être plus foncé
    // ou plus clair que la couleur. Zone sombre sans couleur : le texte est plus clair.
    const d = g[i] - mean[i];
    const ink = colors && color[i] > 38 ? Math.abs(d) - 8 : zone[i] > (colors ? 150 : 165) ? -d : d, v = 255 - Math.max(0, ink - 10) * 3.2;
    out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = v; out[i * 4 + 3] = 255;
  }
  return { data: out, width: w, height: h };
}

/** Petites taches d'encre (lettres) : boîtes { x0, y0, x1, y1 } des composantes connexes. */
function blobs(on, w, h) {
  const seen = new Uint8Array(w * h), stack = new Int32Array(w * h), out = [];
  for (let s = 0; s < on.length; s++) {
    if (!on[s] || seen[s]) continue;
    let top = 0, n = 0, x0 = w, y0 = h, x1 = 0, y1 = 0; stack[top++] = s; seen[s] = 1;
    while (top) {
      const p = stack[--top], x = p % w, y = (p / w) | 0; n++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1]) if (q >= 0 && on[q] && !seen[q]) { seen[q] = 1; stack[top++] = q; }
    }
    out.push({ x0, y0, x1, y1, n });
  }
  return out;
}

/**
 * Sens du texte sur une page redressée : le nombre de quarts de tour (0, 1, 2, 3) dans le sens des aiguilles d'une montre
 * pour la remettre droite. Les lettres voisines d'une même ligne sont plus proches que deux lignes : cela donne la direction.
 * Les lettres qui dépassent vers le haut (l, d, t, majuscules, accents) sont plus nombreuses que celles qui descendent
 * (g, p, q, y) : cela donne le sens.
 */
export function textTurn(img) {
  const k = Math.min(1, 1100 / Math.max(img.width, img.height)), w = Math.max(1, Math.round(img.width * k)), h = Math.max(1, Math.round(img.height * k));
  const small = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = ((Math.min(img.height - 1, (y / k) | 0)) * img.width + Math.min(img.width - 1, (x / k) | 0)) * 4, o = (y * w + x) * 4;
    small[o] = img.data[i]; small[o + 1] = img.data[i + 1]; small[o + 2] = img.data[i + 2]; small[o + 3] = 255;
  }
  const ink = inkMap({ data: small, width: w, height: h }, { colors: false }).data, on = new Uint8Array(w * h);
  for (let i = 0; i < on.length; i++) on[i] = ink[i * 4] < 140 ? 1 : 0;
  // Lettres probables : ni poussière, ni grands dessins.
  let L = blobs(on, w, h).filter(b => { const bw = b.x1 - b.x0 + 1, bh = b.y1 - b.y0 + 1; return b.n >= 6 && bw <= 45 && bh <= 45 && bw * bh <= 1200 && b.n / (bw * bh) > 0.12; });
  if (L.length < 30) return 0; // trop peu de texte : on ne touche à rien
  for (const b of L) { b.cx = (b.x0 + b.x1) / 2; b.cy = (b.y0 + b.y1) / 2; }
  const cell = 40, grid = new Map(), key = (x, y) => ((x / cell) | 0) + ',' + ((y / cell) | 0);
  for (const b of L) { const g = key(b.cx, b.cy); grid.get(g)?.push(b) ?? grid.set(g, [b]); }
  const near = (b, r) => { const out = [], gx = (b.cx / cell) | 0, gy = (b.cy / cell) | 0, R = Math.ceil(r / cell);
    for (let a = -R; a <= R; a++) for (let c = -R; c <= R; c++) for (const o of grid.get((gx + a) + ',' + (gy + c)) ?? []) if (o !== b && Math.hypot(o.cx - b.cx, o.cy - b.cy) <= r) out.push(o);
    return out; };
  // Direction : vers où se trouve le plus proche voisin de chaque lettre.
  let horiz = 0, vert = 0;
  for (const b of L) {
    let best = null, d = Infinity;
    for (const o of near(b, 40)) { const e = Math.hypot(o.cx - b.cx, o.cy - b.cy); if (e < d) { d = e; best = o; } }
    if (!best) continue;
    const dx = Math.abs(best.cx - b.cx), dy = Math.abs(best.cy - b.cy);
    if (dx > dy * 1.5) horiz++; else if (dy > dx * 1.5) vert++;
  }
  const sideways = vert > horiz;
  // Sens : pour chaque lettre, ses voisines de ligne donnent la bande des petites lettres ; on compte ce qui dépasse de chaque côté.
  let up = 0, down = 0;
  for (const b of L) {
    const along = sideways ? o => Math.abs(o.cx - b.cx) < 6 : o => Math.abs(o.cy - b.cy) < 6;
    const line = near(b, 60).filter(along);
    if (line.length < 4) continue;
    const lo = sideways ? line.map(o => o.x0) : line.map(o => o.y0), hi = sideways ? line.map(o => o.x1) : line.map(o => o.y1);
    lo.sort((p, q) => p - q); hi.sort((p, q) => p - q);
    const mLo = lo[lo.length >> 1], mHi = hi[hi.length >> 1], xh = Math.max(3, mHi - mLo), m = xh * 0.35;
    const a = sideways ? b.x0 : b.y0, z = sideways ? b.x1 : b.y1;
    if (a < mLo - m && z <= mHi + m * 0.5) up++;        // dépasse côté « petit » (haut si la page est droite)
    else if (z > mHi + m && a >= mLo - m * 0.5) down++;  // dépasse côté « grand »
  }
  textTurn.debug = { lettres: L.length, horiz, vert, up, down };
  // Indices trop faibles : on garde le cas le plus courant (page droite, ou feuille couchée tournée d'un quart vers la droite).
  const sure = Math.abs(up - down) >= Math.max(4, (up + down) * 0.05), flip = sure && down > up;
  if (!sideways) return flip ? 2 : 0;
  return flip ? 3 : 1;
}

/** Fait tourner une image de q quarts de tour dans le sens des aiguilles d'une montre. */
export function rotateQuarter(img, q) {
  q = ((q % 4) + 4) % 4;
  if (!q) return img;
  const { data, width: w, height: h } = img, W = q % 2 ? h : w, H = q % 2 ? w : h, out = new Uint8ClampedArray(data.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [X, Y] = q === 1 ? [h - 1 - y, x] : q === 2 ? [w - 1 - x, h - 1 - y] : [y, w - 1 - x], i = (y * w + x) * 4, o = (Y * W + X) * 4;
    out[o] = data[i]; out[o + 1] = data[i + 1]; out[o + 2] = data[i + 2]; out[o + 3] = data[i + 3];
  }
  return { data: out, width: W, height: H };
}
