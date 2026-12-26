// L'écriture arabe dans l'application : une couleur par famille de lettres (même forme, seuls les points changent),
// et une comparaison souple de la prononciation (la bonne lettre au début du mot entendu).

export const isArabic = t => /\p{Script=Arabic}/u.test(t ?? '');

// Couleurs foncées : lisibles sur fond blanc et bleu clair, en grand.
const FAMILIES = [
  ['بتثن', '#c92a2a'], ['جحخ', '#2b8a3e'], ['دذ', '#1864ab'], ['رز', '#862e9c'], ['سش', '#a61e4d'],
  ['صض', '#b35c00'], ['طظ', '#0b7285'], ['عغ', '#5f3dc4'], ['فق', '#5c7f0d'], ['اأإآ', '#495057'],
  ['ك', '#9c4221'], ['ل', '#1c7ed6'], ['م', '#c2255c'], ['ه', '#087f5b'], ['و', '#6741d9'], ['يى', '#d9480f'],
];
/** Couleur d'un texte arabe : celle de la famille de sa première lettre (un mot garde une seule couleur, ses lettres restent liées). */
export function arabicColor(text) {
  const first = [...(text ?? '')].find(c => /\p{Script=Arabic}/u.test(c) && !/\p{M}/u.test(c));
  return FAMILIES.find(([letters]) => first && letters.includes(first))?.[1] ?? null;
}
/** Style à poser sur un élément qui montre de l'arabe. */
export const arabicStyle = text => { const c = arabicColor(text); return c ? `color:${c}` : null; };

/** Clé de prononciation : la première lettre, sans les voyelles ni les variantes d'alif. */
export function arabicKey(word) {
  const bare = word.normalize('NFD').replace(/\p{M}/gu, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\p{Script=Arabic}]/gu, '');
  return bare.slice(0, 1);
}
