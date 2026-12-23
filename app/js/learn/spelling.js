// Orthographe des mots anglais : « je regarde, j'écoute, je cache, j'écris, je vérifie ».
// Pas de clavier : le mot se reconstruit avec des syllabes, puis avec des lettres. Pas de lettre piège, pas de chrono.
// Aucun écran ici : ce module choisit les mots et prépare les questions.
import { autoSyll } from './syllables.js';
import { shuffle } from './generator.js';
import { dayKey } from './plan.js';
import { DAY } from '../core/score.js';

export const ID = 'ortho:', SERIES = 5;
const WAIT = [0, 1, 3, 7, 14, 30];
const PREFIX = /^((?:an?|the|to|my)\s+)/i;

/** Un seul mot (après l'article), seulement des lettres : c'est ce qu'on peut écrire avec des étiquettes. */
export function spellable(v) {
  const base = v.word.replace(PREFIX, '');
  return /^[A-Za-z]{3,14}$/.test(base);
}

/** Niveau d'orthographe de chaque mot : il monte d'un palier quand le mot est réussi du premier coup un autre jour. */
export function spellLevels(attempts) {
  const map = new Map();
  for (const a of attempts.filter(a => a.itemId?.startsWith(ID) && !a.retry).sort((x, y) => x.at - y.at)) {
    const key = a.itemId.slice(ID.length), p = map.get(key) ?? { box: 0, next: 0, good: 0 };
    if (!a.correct) map.set(key, { ...p, box: Math.max(0, p.box - 1), next: a.at, missed: true, wrote: a.wrote ?? p.wrote });
    else if (a.at >= p.next) { const box = Math.min(WAIT.length - 1, p.box + 1); map.set(key, { ...p, box, good: p.good + 1, next: a.at + WAIT[box] * DAY - DAY / 4, missed: false }); }
  }
  return map;
}

/** Mots à écrire : d'abord ceux à revoir, puis des mots dont l'enfant connaît déjà le sens. */
export function spellingWords(words, attempts, now = Date.now(), n = SERIES) {
  const ok = words.filter(spellable), lv = spellLevels(attempts), known = new Set(attempts.filter(a => a.itemId?.startsWith('mot:') && a.correct).map(a => a.itemId.slice(4)));
  const due = ok.filter(v => lv.get(v.key)?.next <= now).sort((a, b) => lv.get(a.key).box - lv.get(b.key).box);
  const fresh = shuffle(ok.filter(v => !lv.has(v.key)), dayKey(now)).sort((a, b) => known.has(b.key) - known.has(a.key));
  return [...due, ...fresh].slice(0, n);
}

/** Palier 1 : syllabes. Palier 2 (le mot a déjà été réussi) : lettres. Un mot de 3 ou 4 lettres se fait toujours en lettres. */
export function pieces(v, box = 0) {
  const prefix = PREFIX.exec(v.word)?.[1] ?? '', base = v.word.slice(prefix.length);
  const syll = autoSyll(base, 'en').split('·');
  const letters = box >= 1 || base.length <= 4 || syll.length < 2;
  return { prefix, base, parts: letters ? [...base] : syll, glue: '', syllables: syll };
}

export function spellingItem(v, attempts, seed = dayKey()) {
  const box = spellLevels(attempts).get(v.key)?.box ?? 0, p = pieces(v, box);
  // Erreurs de suite sur ce mot (les plus récentes) : plus il y en a, plus les pistes arrivent toutes seules.
  let misses = 0;
  for (const a of attempts.filter(a => a.itemId === ID + v.key && !a.retry).sort((x, y) => y.at - x.at)) { if (a.correct) break; misses++; }
  return {
    misses: Math.min(3, misses),
    id: ID + v.key, type: 'spell', ortho: true, lang: 'en', notion: 'Orthographe des mots', hear: v.word,
    q: `Écris « ${v.fr} » en anglais, morceau par morceau.`, showPic: true, pic: v.emoji,
    prefix: p.prefix, parts: p.parts, glue: '', syllables: p.syllables, level: p.parts.length === p.base.length ? 2 : 1,
    answer: v.word, sentence: v.word, why: `« ${v.word} » s’écrit ${[...p.base.toUpperCase()].join('-')}. Il veut dire « ${v.fr} ».`,
    lessonId: v.lessonId, lessonTitle: v.lessonTitle, seed,
  };
}

/** Résumé pour le parent. */
export function spellingSummary(words, attempts) {
  const lv = spellLevels(attempts), of = f => words.filter(v => lv.has(v.key) && f(lv.get(v.key)));
  const mine = attempts.filter(a => a.itemId?.startsWith(ID) && !a.retry);
  return { sure: of(p => p.box >= 2), learning: of(p => p.box < 2 && !p.missed), missed: of(p => p.missed).map(v => ({ ...v, wrote: lv.get(v.key).wrote })),
    hints: mine.filter(a => a.hinted).length, rare: attempts.filter(a => a.rare).length, total: mine.length };
}
