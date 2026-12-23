// Univers des renards : chaque bonne réponse rapporte un aliment, qui fait grandir des renards.
// Tout est calculé à partir des réponses déjà synchronisées : rien ne se perd, rien ne se compte deux fois.
// Le jeu ne punit jamais : pas de minuteur, pas de faim, pas de renard qui rétrécit.
import { skillOf, DAY } from './score.js';

/** Un aliment par compétence. Mots complets, jamais d'abréviation. */
export const FOODS = [
  { skill: 'vocabulaire', emoji: '🫐', art: 'Une', one: 'myrtille', many: 'myrtilles', from: 'le vocabulaire', en: 'blueberry', enFrom: 'vocabulary' },
  { skill: 'ecoute', emoji: '🍎', art: 'Une', one: 'pomme', many: 'pommes', from: 'les mots écoutés', en: 'apple', enFrom: 'listening' },
  { skill: 'ecrire', emoji: '🍓', art: 'Une', one: 'fraise', many: 'fraises', from: 'les mots écrits', en: 'strawberry', enFrom: 'spelling' },
  { skill: 'phrases', emoji: '🐟', art: 'Un', one: 'poisson', many: 'poissons', from: 'les phrases remises en ordre', en: 'fish', enFrom: 'putting sentences in order' },
  // Friandise rare : un mot écrit du premier coup, sans aide. Elle compte double pour grandir.
  { skill: 'miel', emoji: '🍯', art: 'Un', one: 'pot de miel', many: 'pots de miel', from: 'l’orthographe réussie du premier coup, sans aide', en: 'honey jar', enFrom: 'spelling with no hint', worth: 2, rare: true },
  { skill: 'grammaire', emoji: '🍪', art: 'Un', one: 'biscuit', many: 'biscuits', from: 'la grammaire et les règles', en: 'cookie', enFrom: 'grammar and rules' },
];
export const foodOf = a => a.rare ? FOODS.find(f => f.rare) : FOODS.find(f => f.skill === skillOf(a)) ?? FOODS.find(f => f.skill === 'grammaire');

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
  { id: 'roux', name: 'Renard roux', en: 'red fox', fur: '#d9662b', light: '#ffffff', ears: 1 },
  { id: 'polaire', name: 'Renard polaire', en: 'arctic fox', fur: '#f4f7fa', light: '#ffffff', ears: .8, paw: '#c9d3dc' },
  { id: 'fennec', name: 'Fennec', en: 'fennec fox', fur: '#e9c27f', light: '#fff6e6', ears: 1.55, paw: '#c79a55' },
  { id: 'gris', name: 'Renard gris', en: 'grey fox', fur: '#8b939c', light: '#f1f1f1', ears: 1, paw: '#4a4f57' },
  { id: 'argente', name: 'Renard argenté', en: 'silver fox', fur: '#4a525e', light: '#dfe4ea', ears: 1, paw: '#1f242b' },
  { id: 'corsac', name: 'Renard corsac', en: 'corsac fox', fur: '#c7a06b', light: '#fbf1e1', ears: 1.1, paw: '#8a6a3f' },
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
export const fedTotal = fed => FOODS.reduce((n, f) => n + (fed?.[f.skill] ?? 0) * (f.worth ?? 1), 0);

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

// ---------- Renards malades ----------
// Une question manquée donne un petit rhume au renard. Il guérit dès que l'élève réussit cette question,
// pendant la même série (la question revient à la fin) ou plus tard. Rien n'est perdu : un renard malade
// garde sa nourriture et continue de grandir. Une erreur de plus de 7 jours ne compte plus.
export const SICK_DAYS = 7;

/** Les questions à soigner : la dernière réponse est fausse et date de moins de 7 jours. */
export function toHeal(attempts, now = Date.now()) {
  const last = new Map();
  for (const a of [...attempts].sort((x, y) => x.at - y.at)) if (a.itemId) last.set(a.itemId, a);
  return [...last.values()].filter(a => !a.correct && a.at > now - SICK_DAYS * DAY);
}

/** Seuils larges pour ne pas décourager : quelques erreurs, c'est normal quand on apprend. */
export const COLD_AT = 3, SICK_AT = 5;
/** 0 : en forme (0 à 2 questions) ; 1 : petit rhume (3 ou 4) ; 2 : malade (5 ou plus). */
export const sickLevel = n => n < COLD_AT ? 0 : n < SICK_AT ? 1 : 2;
export const HEALTH = ['En pleine forme', 'Un petit rhume', 'Malade, il a besoin de soins'];

/** Questions guéries : manquées puis réussies plus tard, sur la période. */
export function healed(attempts, since = 0) {
  const missed = new Set(), done = new Set();
  for (const a of [...attempts].sort((x, y) => x.at - y.at)) {
    if (!a.itemId) continue;
    if (!a.correct) { missed.add(a.itemId); done.delete(a.itemId); }
    else if (missed.has(a.itemId)) { missed.delete(a.itemId); if (a.at >= since) done.add(a.itemId); }
  }
  return done.size;
}

// ---------- Séries jour par jour ----------
/** Date du jour sur le téléphone, sous la forme 2026-12-21. */
export const dayKey = at => { const d = new Date(at); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const prevDay = key => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d - 1, 12).getTime()); };

/** Les séries de chaque jour : une série = une session de questions. */
export function days(attempts) {
  const out = new Map();
  for (const a of attempts) {
    const k = dayKey(a.at);
    if (!out.has(k)) out.set(k, new Map());
    const day = out.get(k), id = a.sessionId ?? `seule-${a.at}`;
    if (!day.has(id)) day.set(id, { id, title: a.lessonTitle ?? 'Série', subject: a.subject, start: a.at, questions: 0, good: 0, total: 0 });
    const s = day.get(id);
    s.start = Math.min(s.start, a.at); s.questions++;
    if (!a.retry && a.mode !== 'preparation') { s.total++; if (a.correct) s.good++; }
  }
  return new Map([...out].map(([k, m]) => [k, [...m.values()].sort((x, y) => x.start - y.start)]));
}

/**
 * Jours de suite, comme une application d'entraînement : la suite continue tant qu'un jour n'est pas sauté.
 * Si rien n'est encore fait aujourd'hui, la suite d'hier n'est pas perdue : il reste la journée.
 */
export function streak(attempts, now = Date.now()) {
  const d = days(attempts), today = dayKey(now);
  let k = d.has(today) ? today : prevDay(today), current = 0;
  while (d.has(k)) { current++; k = prevDay(k); }
  let best = 0, run = 0, last = null;
  for (const key of [...d.keys()].sort()) { run = last && prevDay(key) === last ? run + 1 : 1; best = Math.max(best, run); last = key; }
  return { current, best, total: d.size, today: d.get(today)?.length ?? 0, waiting: !d.has(today) && current > 0 };
}
