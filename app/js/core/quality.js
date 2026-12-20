// Garde-fous appliqués aux fiches et aux questions.
export const SIGLES = {
  GN: 'groupe nominal', GV: 'groupe verbal', GP: 'groupe prépositionnel', COD: 'complément d’objet direct', COI: 'complément d’objet indirect',
  CDV: 'complément direct du verbe', CIV: 'complément indirect du verbe', CDN: 'complément du nom', CC: 'complément circonstanciel',
};
const reSigle = /(?<![\p{L}\d])(\p{Lu}{2,5})(?![\p{L}\d])/gu;

/** Crée un filtre pour UNE fiche : un sigle connu n'apparaît qu'une fois, puis il est écrit en toutes lettres. */
export function sigleFilter() {
  const seen = new Set();
  return text => text
    // « groupe nominal (GN) » déjà vu plus haut : on garde seulement les mots complets.
    .replace(/([\p{L}’' ]+?)\s*\((\p{Lu}{2,5})\)/gu, (m, before, s) => SIGLES[s] && seen.has(s) && before.toLowerCase().endsWith(SIGLES[s]) ? before : m)
    .replace(reSigle, s => {
      if (SIGLES[s] && seen.has(s)) return SIGLES[s];
      seen.add(s);
      return s;
    });
}

/** Sigles inconnus répétés : l'application ne devine pas leur sens, un adulte doit les remplacer. */
export function lintText(text) {
  // Un titre écrit en majuscules n'est pas un sigle.
  const body = text.split('\n').filter(l => l !== l.toUpperCase()).join('\n'), count = {};
  for (const [, s] of body.matchAll(reSigle)) if (!SIGLES[s]) count[s] = (count[s] ?? 0) + 1;
  return Object.entries(count).filter(([, n]) => n > 1)
    .map(([s, n]) => `Le sigle « ${s} » apparaît ${n} fois. Écris les mots complets après la première fois.`);
}

/** Vérifie qu'une question respecte les règles pédagogiques. Renvoie la liste des problèmes. */
export function lintItem(it) {
  const p = [], q = (it.q ?? '').trim();
  if (q.split(/\s+/).length < 5) p.push('consigne trop courte');
  if (!/[.?!]$/.test(q)) p.push('consigne sans ponctuation finale');
  if (/(^|\s)(ne\s|n[’'])/i.test(q.replace(/«[^»]*»/g, ''))) p.push('tournure négative');
  if (it.type !== 'free' && !it.why) p.push('explication absente');
  if (it.type === 'qcm') {
    if (it.choices.length < 2 || it.choices.length > 3) p.push('il faut 2 ou 3 choix');
    if (it.choices.filter(c => c === it.answer).length !== 1) p.push('la bonne réponse doit figurer une seule fois');
    if (new Set(it.choices.map(c => c.toLowerCase())).size !== it.choices.length) p.push('choix en double');
  }
  if (it.type === 'match' && it.pairs.length > 4) p.push('trop de paires');
  return p;
}

const channel = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
export function contrast(a, b) {
  const L = h => { const n = parseInt(h.slice(1), 16); return 0.2126 * channel(n >> 16) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255); };
  const [x, y] = [L(a), L(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
