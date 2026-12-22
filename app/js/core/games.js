// Les épreuves du jour : niveaux, objectifs, étoiles, énergie et accessoires du refuge.
// Tout se recalcule à partir de ce qui est déjà enregistré : les réponses (« attempt ») et les séances d'oral (« oral »).
// Les points ne font que monter : une erreur ne retire jamais un niveau, une étoile ou un accessoire.
// Aucun chrono, aucune comparaison avec d'autres joueurs.
import { counted } from './score.js';
import { dayKey } from './foxes.js';

/** Les épreuves, dans l'ordre de l'entraînement du jour. */
export const GAMES = [
  { id: 'unit1', en: 'Unit 1', fr: 'Finir l’Unit 1', icon: '📘', play: 'epreuve/unit1/jouer',
    rules: ['Answer the questions of Unit 1, lesson after lesson.', 'Each day has a small amount of questions, so you finish Unit 1 in 10 days. There is no timer.'],
    rulesFr: ['Réponds aux questions de l’Unit 1, leçon après leçon.', 'Chaque jour a sa petite dose de questions, pour finir l’Unit 1 en 10 jours. Il n’y a pas de chrono.'] },
  { id: 'mots', en: 'Vocabulary', fr: 'Vocabulaire', icon: '🧠', play: 'mots',
    rules: ['Look at the word and listen to it. Then choose the right answer.', 'Words you miss come back another day. There is no timer.'],
    rulesFr: ['Regarde le mot et écoute-le. Puis choisis la bonne réponse.', 'Les mots ratés reviennent un autre jour. Il n’y a pas de chrono.'] },
  { id: 'ortho', en: 'Spell it!', fr: 'Orthographe', icon: '✍️', play: 'orthographe',
    rules: ['Listen to the word. Put the pieces in the right order.', 'Hints are free. Spell a word right the first time, with no hint, and you get a honey jar.'],
    rulesFr: ['Écoute le mot. Mets les morceaux dans le bon ordre.', 'Les aides sont gratuites. Un mot écrit juste du premier coup, sans aide, donne un pot de miel.'] },
  { id: 'phrases', en: 'Word Order', fr: 'Remettre les mots dans l’ordre', icon: '🧩', play: 'epreuve/phrases/jouer',
    rules: ['Drag the words into the boxes to build the sentence. You can also tap a word.', 'Read your sentence again, then check it. There is no timer.'],
    rulesFr: ['Glisse les mots dans les cases pour construire la phrase. Tu peux aussi toucher un mot.', 'Relis ta phrase, puis vérifie-la. Il n’y a pas de chrono.'] },
  { id: 'parler', en: 'Speak', fr: 'Je parle', icon: '🎤', play: 'epreuve/parler/jouer',
    rules: ['Listen to the sentence. Then say it out loud.', 'Green words are understood. There is no mark.'],
    rulesFr: ['Écoute la phrase. Puis dis-la à voix haute.', 'Les mots en vert sont compris. Il n’y a pas de note.'] },
  { id: 'prepa', en: 'Get ready', fr: 'Préparer le prochain cours', icon: '🧭', play: null,
    rules: ['Discover the words and the instructions of your next class.', 'It is practice. It does not change your results.'],
    rulesFr: ['Découvre les mots et les consignes de ton prochain cours.', 'C’est un entraînement. Il ne change pas tes résultats.'] },
];
export const gameById = id => GAMES.find(g => g.id === id) ?? null;

/** Les réponses qui appartiennent à chaque épreuve (premier essai seulement pour les points). */
const MINE = {
  unit1: a => a.lessonId?.startsWith('en1-u1-') && a.mode !== 'preparation',
  mots: a => a.itemId?.startsWith('mot:'),
  ortho: a => a.itemId?.startsWith('ortho:'),
  phrases: a => a.format === 'order',
  prepa: a => a.mode === 'preparation',
};
export const ofGame = (id, attempts) => MINE[id] ? attempts.filter(MINE[id]) : [];

/** Niveaux : des noms de renard, du renardeau à l'étoile. Seuil = points nécessaires. */
export const LEVELS = [
  { need: 0, en: 'Cub', fr: 'Renardeau' }, { need: 8, en: 'Scout', fr: 'Éclaireur' }, { need: 20, en: 'Ranger', fr: 'Pisteur' },
  { need: 40, en: 'Explorer', fr: 'Explorateur' }, { need: 70, en: 'Expert', fr: 'Expert' }, { need: 110, en: 'Master', fr: 'Maître' },
  { need: 160, en: 'Champion', fr: 'Champion' }, { need: 230, en: 'Star', fr: 'Étoile' },
];
export function levelOf(points) {
  const i = LEVELS.findLastIndex(l => points >= l.need), next = LEVELS[i + 1] ?? null;
  return { n: i + 1, ...LEVELS[i], next, toNext: next ? next.need - points : 0, from: LEVELS[i].need };
}

/** Paliers des objectifs : 1, 3, 5, 10… Le prochain palier est toujours au-dessus de ce qui est fait. */
export const MILESTONES = [1, 3, 5, 10, 15, 20, 30, 40, 50, 75, 100, 150, 200, 300, 500];
export function milestone(value) {
  const reached = MILESTONES.filter(m => value >= m).length, target = MILESTONES[reached] ?? MILESTONES.at(-1) * 2;
  return { value, target, reached, from: MILESTONES[reached - 1] ?? 0 };
}

/** Points, séances, jours et objectifs d'une épreuve. orals : les séances d'oral enregistrées. */
export function gameStats(id, attempts, orals = []) {
  let points, sessions, days, special = null;
  if (id === 'parler') {
    points = orals.reduce((n, o) => n + (o.n ?? 0), 0);
    sessions = orals.length;
    days = new Set(orals.map(o => dayKey(o.at))).size;
  } else {
    const mine = ofGame(id, attempts), first = id === 'prepa' ? mine.filter(a => !a.retry) : counted(mine);
    points = first.filter(a => a.correct).length;
    sessions = new Set(mine.map(a => a.sessionId).filter(Boolean)).size;
    days = new Set(mine.map(a => dayKey(a.at))).size;
    if (id === 'ortho') special = { en: 'Honey jars', fr: 'Pots de miel', icon: '🍯', ...milestone(mine.filter(a => a.rare).length) };
  }
  const goals = [
    { en: 'Games played', fr: 'Séances jouées', icon: '🎮', ...milestone(sessions) },
    { en: 'Days played', fr: 'Jours joués', icon: '🗓️', ...milestone(days) },
    special ?? { en: id === 'parler' ? 'Sentences said' : 'Right answers', fr: id === 'parler' ? 'Phrases dites' : 'Bonnes réponses', icon: '✅', ...milestone(points) },
  ];
  return { id, points, sessions, days, level: levelOf(points), goals, stars: goals.reduce((n, g) => n + g.reached, 0) };
}

/** Épreuve faite aujourd'hui : au moins une séance terminée ou commencée ce jour. */
export function playedToday(id, attempts, orals = [], now = Date.now()) {
  const today = dayKey(now);
  if (id === 'parler') return orals.some(o => dayKey(o.at) === today);
  return ofGame(id, attempts).some(a => dayKey(a.at) === today);
}

/** Étoiles gagnées : un objectif atteint = une étoile. Elles ne disparaissent jamais. */
export const totalStars = (attempts, orals = []) => GAMES.reduce((n, g) => n + gameStats(g.id, attempts, orals).stars, 0);

/** Énergie du renard aujourd'hui : chaque épreuve jouée remplit une case. Elle repart à zéro chaque matin, sans rien enlever d'autre. */
export const energy = (ids, attempts, orals = [], now = Date.now()) => ({ have: ids.filter(id => playedToday(id, attempts, orals, now)).length, max: ids.length });

/** Accessoires du refuge, débloqués par les étoiles. */
export const ACCESSORIES = [
  { id: 'bandana', emoji: '🧣', en: 'a scarf', fr: 'une écharpe', need: 2 },
  { id: 'ball', emoji: '⚽', en: 'a ball', fr: 'un ballon', need: 5 },
  { id: 'backpack', emoji: '🎒', en: 'a backpack', fr: 'un sac à dos', need: 9 },
  { id: 'cap', emoji: '🧢', en: 'a cap', fr: 'une casquette', need: 14 },
  { id: 'kite', emoji: '🪁', en: 'a kite', fr: 'un cerf-volant', need: 20 },
  { id: 'tent', emoji: '⛺', en: 'a tent', fr: 'une tente', need: 27 },
  { id: 'glasses', emoji: '🕶️', en: 'sunglasses', fr: 'des lunettes de soleil', need: 35 },
  { id: 'trophy', emoji: '🏆', en: 'a trophy', fr: 'un trophée', need: 45 },
];
export const unlocked = stars => ACCESSORIES.filter(a => stars >= a.need);
export const nextAccessory = stars => ACCESSORIES.find(a => stars < a.need) ?? null;

/** Courbe : une valeur par séance (pourcentage du premier essai), de la plus ancienne à la plus récente. */
export function curve(attempts, n = 10) {
  const by = new Map();
  for (const a of counted(attempts)) { if (!a.sessionId) continue; const g = by.get(a.sessionId) ?? { at: 0, good: 0, total: 0 }; g.at = Math.max(g.at, a.at); g.total++; if (a.correct) g.good++; by.set(a.sessionId, g); }
  return [...by.values()].filter(g => g.total >= 2).sort((a, b) => a.at - b.at).slice(-n).map(g => ({ ...g, rate: Math.round(100 * g.good / g.total) }));
}
