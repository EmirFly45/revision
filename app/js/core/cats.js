// Le monde de Lina : Calinette, sa chatte, l'accompagne ; chaque bonne réponse rapporte une friandise
// qui fait adopter de nouveaux chats et chevaux. Tout est calculé à partir des réponses : rien ne se perd.
// Pas de minuteur, pas de punition, pas d'animal malade.

/** Calinette accompagne Lina : elle est là dès le début. Couleurs provisoires, à ajuster d'après la vraie Calinette. */
export const CALINETTE = { id: 'calinette', kind: 'chat', name: 'Calinette', need: 0, fur: '#9a7a52', stripe: '#2b2118', light: '#efe4d0', eyes: '#b9c63c' };

/** La collection, dans l'ordre d'adoption, avec le nombre total de friandises qu'il faut. */
export const COLLECTION = [
  CALINETTE,
  { id: 'lucie', kind: 'chat', name: 'Lucie', need: 10, fur: '#6b4f3a', stripe: '#2f2219', light: '#ffffff', eyes: '#c89a2a' },
  { id: 'alma', kind: 'cheval', name: 'Alma', need: 25, coat: '#24242a', mane: '#0e0e11' },
  { id: 'celeste', kind: 'cheval', name: 'Céleste', need: 45, coat: '#e9eef3', mane: '#b9c5d1' },
  { id: 'semmer', kind: 'cheval', name: 'Semmer', need: 70, coat: '#b5582a', mane: '#7d3412' },
  { id: 'siggy', kind: 'cheval', name: 'Siggy', need: 100, coat: '#3a3a44', mane: '#18181e', blaze: true },
  { id: 'isis', kind: 'cheval', name: 'Isis', need: 135, coat: '#e2b86b', mane: '#fbf1d8' },
  { id: 'siamois', kind: 'chat', name: 'Le siamois', need: 175, fur: '#f3e6cf', patch: '#5a4235', points: true, light: '#fbf5ea', eyes: '#3d7fd0' },
  { id: 'poney', kind: 'cheval', name: 'Le poney', need: 215, coat: '#c08a55', mane: '#f4ead8', small: true },
  { id: 'maine-coon', kind: 'chat', name: 'Le maine coon', need: 255, fur: '#9b6a44', stripe: '#5a3a22', light: '#f3e7d8', eyes: '#c89a2a', fluffy: true },
  { id: 'frison', kind: 'cheval', name: 'Le frison', need: 295, coat: '#22222a', mane: '#101014', long: true },
  { id: 'persan', kind: 'chat', name: 'Le persan', need: 335, fur: '#ffffff', light: '#ffffff', eyes: '#3d7fd0', fluffy: true },
  { id: 'appaloosa', kind: 'cheval', name: 'L’appaloosa', need: 375, coat: '#f4f1ec', mane: '#5d4a3c', spots: '#5d4a3c' },
  { id: 'chartreux', kind: 'chat', name: 'Le chartreux', need: 415, fur: '#8c97a6', light: '#a9b3c0', eyes: '#e08a1e' },
  { id: 'sphynx', kind: 'chat', name: 'Le sphynx', need: 455, fur: '#f1c8bd', light: '#f8ddd6', eyes: '#5aa04a', bare: true },
];

/** La friandise dépend de l'animal à adopter : un poisson pour un chat, une carotte pour un cheval. */
export const TREAT = {
  chat: { emoji: '🐟', one: 'poisson', many: 'poissons' },
  cheval: { emoji: '🥕', one: 'carotte', many: 'carottes' },
};

/** Friandises gagnées : une par bonne réponse, aussi au deuxième essai. */
export const treats = attempts => attempts.filter(a => a.correct).length;

/** Ce que Lina possède avec ce nombre de friandises, et le prochain animal. */
export function collection(total) {
  const owned = COLLECTION.filter(a => total >= a.need), next = COLLECTION.find(a => total < a.need) ?? null;
  return { owned, next, toNext: next ? next.need - total : 0, from: owned.at(-1).need };
}

/** Les animaux adoptés entre deux totaux (pour fêter l'arrivée à la fin d'une série). */
export const adoptedBetween = (before, after) => COLLECTION.filter(a => a.need > before && a.need <= after);
