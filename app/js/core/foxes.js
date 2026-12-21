// Univers des renards : chaque bonne réponse rapporte un aliment, qui fait grandir des renards.
// Tout est calculé à partir des réponses déjà synchronisées : rien ne se perd, rien ne se compte deux fois.
// Le jeu ne punit jamais : pas de minuteur, pas de faim, pas de renard qui rétrécit.
import { skillOf, DAY } from './score.js';

/** Un aliment par compétence. Mots complets, jamais d'abréviation. */
export const FOODS = [
  { skill: 'vocabulaire', emoji: '🫐', art: 'Une', one: 'myrtille', many: 'myrtilles', from: 'le vocabulaire' },
  { skill: 'ecoute', emoji: '🍎', art: 'Une', one: 'pomme', many: 'pommes', from: 'les mots écoutés' },
  { skill: 'ecrire', emoji: '🍓', art: 'Une', one: 'fraise', many: 'fraises', from: 'les mots écrits' },
  { skill: 'phrases', emoji: '🐟', art: 'Un', one: 'poisson', many: 'poissons', from: 'les phrases remises en ordre' },
  { skill: 'grammaire', emoji: '🍪', art: 'Un', one: 'biscuit', many: 'biscuits', from: 'la grammaire et les règles' },
];
export const foodOf = a => FOODS.find(f => f.skill === skillOf(a)) ?? FOODS[4];

/** Les stades d'un renard, avec la nourriture totale qu'il lui faut pour les atteindre. */
export const STAGES = [
  { need: 0, name: 'Renardeau endormi' },
  { need: 8, name: 'Renardeau' },
  { need: 20, name: 'Jeune renard' },
  { need: 38, name: 'Grand renard' },
  { need: 60, name: 'Renard étoilé' },
];
export const GROWN = STAGES.at(-1).need;

/** Les renards à découvrir, dans l'ordre. */
export const SPECIES = [
  { id: 'roux', name: 'Renard roux', fur: '#d9662b', light: '#ffffff', ears: 1 },
  { id: 'polaire', name: 'Renard polaire', fur: '#f4f7fa', light: '#ffffff', ears: .8, paw: '#c9d3dc' },
  { id: 'fennec', name: 'Fennec', fur: '#e9c27f', light: '#fff6e6', ears: 1.55, paw: '#c79a55' },
  { id: 'gris', name: 'Renard gris', fur: '#8b939c', light: '#f1f1f1', ears: 1, paw: '#4a4f57' },
  { id: 'argente', name: 'Renard argenté', fur: '#4a525e', light: '#dfe4ea', ears: 1, paw: '#1f242b' },
  { id: 'corsac', name: 'Renard corsac', fur: '#c7a06b', light: '#fbf1e1', ears: 1.1, paw: '#8a6a3f' },
];

/** Nourriture récoltée : une par bonne réponse (aussi quand on réussit une question au deuxième essai). */
export function harvest(attempts, now = Date.now()) {
  const by = Object.fromEntries(FOODS.map(f => [f.skill, 0]));
  let week = 0, today = 0;
  const midnight = new Date(now); midnight.setHours(0, 0, 0, 0);
  for (const a of attempts) {
    if (!a.correct) continue;
    by[foodOf(a).skill]++;
    if (a.at > now - 7 * DAY) week++;
    if (a.at >= midnight.getTime()) today++;
  }
  return { by, total: Object.values(by).reduce((x, y) => x + y, 0), week, today };
}

/** Ce qui reste dans le panier : récolté moins déjà donné (jamais négatif). */
export function basket(h, fed = {}) {
  const by = Object.fromEntries(FOODS.map(f => [f.skill, Math.max(0, h.by[f.skill] - (fed[f.skill] ?? 0))]));
  return { by, total: Object.values(by).reduce((x, y) => x + y, 0) };
}
export const fedTotal = fed => FOODS.reduce((n, f) => n + (fed?.[f.skill] ?? 0), 0);

export function stageOf(food) {
  let stage = 0;
  STAGES.forEach((s, i) => { if (food >= s.need) stage = i; });
  const next = STAGES[stage + 1];
  return { stage, stageName: STAGES[stage].name, next: next ?? null, toNext: next ? next.need - food : 0 };
}

/** Les renards : chacun reçoit la nourriture jusqu'à devenir étoilé, puis un nouveau renardeau arrive. */
export function village(total) {
  const n = Math.floor(total / GROWN) + 1;
  return Array.from({ length: n }, (_, i) => {
    const sp = SPECIES[i % SPECIES.length], round = Math.floor(i / SPECIES.length), food = Math.min(GROWN, total - i * GROWN);
    return { i, ...sp, name: round ? `${sp.name} numéro ${round + 1}` : sp.name, food, ...stageOf(food) };
  });
}

/** Ce qui change quand on donne le panier : les renards qui grandissent et ceux qui arrivent. */
export function changes(before, after) {
  const was = village(before), now = village(after), news = [];
  for (const f of now) {
    const old = was[f.i];
    if (!old) news.push({ kind: 'arrive', fox: f });
    else if (f.stage > old.stage) news.push({ kind: 'grow', fox: f });
  }
  return news;
}
