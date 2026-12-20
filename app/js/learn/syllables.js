// Découpe automatique en syllabes écrites, pour les mots sans découpe fournie (mots importés d'un scan ou d'un PDF).
// C'est une aide approximative : le parent peut la corriger sur la carte du mot.
const V = { fr: 'aeiouyàâäéèêëîïôöùûüœæ', en: 'aeiouy' };
const KEEP = { fr: ['bl', 'br', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr', 'pl', 'pr', 'tr', 'vr', 'ch', 'ph', 'gn', 'th'], en: ['bl', 'br', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr', 'pl', 'pr', 'tr', 'ch', 'sh', 'th', 'ph', 'wh', 'qu'] };

function splitOne(word, lang) {
  const w = word.toLowerCase(), vow = c => V[lang].includes(c);
  const isV = i => vow(w[i]) && !(w[i] === 'y' && (i === 0 || vow(w[i - 1]))) && !(w[i] === 'u' && w[i - 1] === 'q');
  // groupes de voyelles = noyaux des syllabes
  const nuclei = [];
  for (let i = 0; i < w.length; i++) if (isV(i)) { const s = i; while (i + 1 < w.length && isV(i + 1)) i++; nuclei.push([s, i]); }
  // anglais : un « e » final muet ne fait pas de syllabe (« name », mais pas « table »)
  if (lang === 'en' && nuclei.length > 1) { const [s, e] = nuclei.at(-1); if (s === e && e === w.length - 1 && w[e] === 'e' && !/[^aeiou]le$/.test(w)) nuclei.pop(); }
  if (lang === 'en' && nuclei.length > 1) { const [s, e] = nuclei.at(-1); if (s === e && w.endsWith('es') && e === w.length - 2 && !/(s|x|z|ch|sh|ge|ce)es$/.test(w) && !/[^aeiou]les$/.test(w)) nuclei.pop(); }
  if (nuclei.length < 2) return [word];
  const cuts = [];
  for (let k = 0; k + 1 < nuclei.length; k++) {
    const a = nuclei[k][1] + 1, b = nuclei[k + 1][0], cons = w.slice(a, b);
    let cut;
    if (cons.length === 0) cut = a;
    else if (cons.length === 1) cut = lang === 'en' && k === 0 && nuclei.length === 2 && /[^aeiou]/.test(cons) && w.length > 5 ? b : a; // « VC·V » fréquent en anglais : « lem·on »
    else if (KEEP[lang].includes(cons.slice(-2)) && !(cons.length === 2 && cons[0] === cons[1])) cut = b - 2;
    else if (cons === 'ck' || cons === 'ng' && lang === 'en') cut = b;
    else cut = b - 1;
    cuts.push(cut);
  }
  const parts = []; let p = 0; for (const c of cuts) { parts.push(word.slice(p, c)); p = c; } parts.push(word.slice(p));
  return parts.filter(Boolean);
}

/** « carte » → « car·te » ; les petits mots (a, an, the, to, le, la, un…) restent seuls. */
export function autoSyll(text, lang = 'fr') {
  const l = lang.startsWith('en') ? 'en' : 'fr';
  return text.trim().split(/\s+/).map(word => word.split('-').map(x => splitOne(x, l).join('·')).join('-')).join(' ');
}
