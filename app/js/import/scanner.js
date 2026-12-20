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
export function detectCorners(img) {
  const { width: w, height: h } = img, m = 0.06;
  const fallback = { found: false, corners: [{ x: w * m, y: h * m }, { x: w * (1 - m), y: h * m }, { x: w * (1 - m), y: h * (1 - m) }, { x: w * m, y: h * (1 - m) }] };
  const g = boxBlur(boxBlur(grayOf(img), w, h), w, h), t = otsu(g);
  const seen = new Uint8Array(w * h), stack = new Int32Array(w * h);
  let best = null;
  for (let s = 0; s < g.length; s++) {
    if (seen[s] || g[s] <= t) continue;
    let top = 0, area = 0; stack[top++] = s; seen[s] = 1;
    const e = { a: Infinity, b: -Infinity, c: Infinity, d: -Infinity, tl: 0, br: 0, bl: 0, tr: 0 };
    while (top) {
      const p = stack[--top], x = p % w, y = (p / w) | 0; area++;
      if (x + y < e.a) { e.a = x + y; e.tl = p; } if (x + y > e.b) { e.b = x + y; e.br = p; }
      if (x - y < e.c) { e.c = x - y; e.bl = p; } if (x - y > e.d) { e.d = x - y; e.tr = p; }
      if (x > 0 && !seen[p - 1] && g[p - 1] > t) { seen[p - 1] = 1; stack[top++] = p - 1; }
      if (x < w - 1 && !seen[p + 1] && g[p + 1] > t) { seen[p + 1] = 1; stack[top++] = p + 1; }
      if (y > 0 && !seen[p - w] && g[p - w] > t) { seen[p - w] = 1; stack[top++] = p - w; }
      if (y < h - 1 && !seen[p + w] && g[p + w] > t) { seen[p + w] = 1; stack[top++] = p + w; }
    }
    if (!best || area > best.area) best = { area, ...e };
  }
  if (!best || best.area < w * h * 0.15) return fallback;
  const pt = p => ({ x: p % w, y: (p / w) | 0 });
  const corners = [pt(best.tl), pt(best.tr), pt(best.br), pt(best.bl)], qa = quadArea(corners);
  // Une vraie page remplit presque tout son quadrilatère ; sinon la forme trouvée n'en est pas une.
  const fill = best.area / qa;
  if (!validQuad(corners, w, h) || fill < 0.8 || fill > 1.12 || qa > w * h * 0.985) return fallback;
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
    const hist = new Uint32Array(256); let count = 0;
    for (let y = (r * ch) | 0; y < (r + 1) * ch && y < h; y += 2) for (let x = (c * cw) | 0; x < (c + 1) * cw && x < w; x += 2) { hist[lum(data, (y * w + x) * 4)]++; count++; }
    let acc = 0, v = 255; while (v > 0 && (acc += hist[v]) < count * 0.15) v--;
    bg[r * n + c] = Math.max(60, v);
  }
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
