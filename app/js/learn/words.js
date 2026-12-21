// Entraînement au vocabulaire : chaque mot revient au bon moment, avec une question de plus en plus exigeante.
// Aucun écran ici : ce module choisit les mots et prépare les questions à partir des mots des leçons.
import { fullLesson, shuffle, ENGLISH } from './generator.js';
import { dayKey } from './plan.js';
import { DAY } from '../core/score.js';
import { twins } from '../content/vocab-cours.js';

export const SERIES = 8, FRESH = 4, KNOWN = 3; // mots par série, nouveaux mots par jour, niveau à partir duquel un mot est bien connu
const WAIT = [0, 1, 3, 7, 14, 30]; // jours avant le rappel suivant, selon le niveau
const ID = 'mot:';
const keyOf = word => word.trim().toLowerCase();

/** Mots anglais des leçons, sans doublon. Les leçons d'exemple et les feuilles à préparer n'en font pas partie. */
export function wordsOf(lessons) {
  const all = new Map();
  for (const raw of lessons) {
    if (raw.subject !== 'en' || raw.mode === 'preparation' || raw.example) continue;
    for (const v of fullLesson(raw).vocab ?? []) {
      const key = keyOf(v.word);
      if (v.fr && !ENGLISH.test(v.fr) && !all.has(key)) // une définition en anglais n'est pas une traduction
        all.set(key, { ...v, key, lessonId: raw.id, lessonTitle: raw.title });
    }
  }
  return [...all.values()];
}

/** Niveau de chaque mot. Il monte seulement si le mot était à revoir : répondre dix fois le même jour ne compte pas dix fois. */
export function levels(attempts) {
  const map = new Map();
  for (const a of attempts.filter(a => a.itemId?.startsWith(ID) && !a.retry).sort((x, y) => x.at - y.at)) {
    const key = a.itemId.slice(ID.length), p = map.get(key) ?? { box: 0, next: 0, first: a.at };
    if (!a.correct) map.set(key, { ...p, box: Math.max(0, p.box - 1), next: a.at, missed: true });
    else if (a.at >= p.next) {
      const box = Math.min(WAIT.length - 1, p.box + 1);
      map.set(key, { ...p, box, next: a.at + WAIT[box] * DAY - DAY / 4, missed: false }); // un quart de jour de marge : 18 h puis 16 h le lendemain
    }
  }
  return map;
}

/** Mots à travailler maintenant : d'abord les rappels, puis quelques nouveaux mots. */
export function todayWords(words, attempts, now = Date.now()) {
  const lv = levels(attempts), seen = words.filter(w => lv.has(w.key));
  const due = seen.filter(w => lv.get(w.key).next <= now).sort((a, b) => lv.get(a.key).box - lv.get(b.key).box || lv.get(a.key).next - lv.get(b.key).next).slice(0, SERIES);
  const already = seen.filter(w => dayKey(lv.get(w.key).first) === dayKey(now)).length;
  const fresh = words.filter(w => !lv.has(w.key)).slice(0, Math.max(0, Math.min(FRESH - already, SERIES - due.length)));
  return { due, fresh };
}

/** Dans une leçon, ou quand tout est fait : on complète avec les mots les moins bien connus. */
export function moreWords(words, attempts, now = Date.now()) {
  const lv = levels(attempts), rank = w => lv.get(w.key);
  const due = words.filter(w => rank(w)?.next <= now).slice(0, SERIES), fresh = words.filter(w => !rank(w)).slice(0, Math.min(FRESH, SERIES - due.length));
  const rest = words.filter(w => rank(w)?.next > now).sort((a, b) => rank(a).box - rank(b).box || rank(a).next - rank(b).next);
  return [...due, ...fresh, ...(due.length + fresh.length < FRESH ? rest.slice(0, SERIES - due.length - fresh.length) : [])];
}

export function summary(words, attempts) {
  const lv = levels(attempts), of = f => words.filter(w => f(lv.get(w.key)));
  return { known: of(p => p?.box >= KNOWN), learning: of(p => p && p.box < KNOWN), unseen: of(p => !p), missed: of(p => p?.missed) };
}

/** Morceaux à remettre dans l'ordre : des lettres pour un mot court, des syllabes pour un mot long, des mots pour un groupe. */
export function spellParts(v) {
  const [, prefix = '', base] = /^((?:an?|to|the)\s+)?(.+)$/i.exec(v.word);
  if (/\s/.test(base)) return { prefix, parts: base.split(/\s+/), glue: ' ' };
  if (base.includes('-')) return { prefix, parts: base.split('-'), glue: '-' };
  const syll = (v.syll ?? '').split(/\s+/).find(x => x.includes('·'))?.split('·') ?? [];
  if (base.length > 7 && syll.join('').toLowerCase() === base.toLowerCase()) {
    let i = 0;
    return { prefix, parts: syll.map(x => base.slice(i, i += x.length)), glue: '' };
  }
  return { prefix, parts: [...base], glue: '' };
}

export function question(v, kind, pool, seed) {
  const why = `« ${v.word} » veut dire « ${v.fr} ».`;
  const ok = x => x.key !== v.key && !twins(x, v); // ni le même sens, ni le même mot avec un autre article
  const near = shuffle(pool.filter(x => ok(x) && x.lessonId === v.lessonId), v.key + seed), far = shuffle(pool.filter(x => ok(x) && x.lessonId !== v.lessonId), v.key + seed);
  const choices = f => shuffle([v, ...[...near, ...far].slice(0, 2)].map(f), v.key + kind + seed);
  const base = { id: ID + v.key, lang: 'en', notion: 'Vocabulaire de la leçon', why, sentence: v.word, pic: v.emoji, lessonId: v.lessonId, lessonTitle: v.lessonTitle };
  if (kind === 'sens') return { ...base, type: 'qcm', q: `Que veut dire « ${v.word} » en français ?`, choices: choices(x => x.fr), answer: v.fr };
  if (kind === 'ecoute') return { ...base, type: 'qcm', q: 'Écoute le mot anglais, puis choisis sa traduction.', audio: v.word, choices: choices(x => x.fr), answer: v.fr };
  if (kind === 'ecrire') return { ...base, type: 'spell', q: `Écris « ${v.fr} » en anglais, morceau par morceau.`, showPic: true, lang: 'en', ...spellParts(v), answer: v.word };
  return { ...base, type: 'qcm', q: `Comment dit-on « ${v.fr} » en anglais ?`, quiet: true, showPic: true, choices: choices(x => x.word), answer: v.word };
}

/** Prépare la série. Un mot nouveau ou oublié est d'abord montré ; un mot nouveau est demandé une deuxième fois à la fin. */
export function wordSeries(picked, pool, attempts, { audio = false, seed = dayKey() } = {}) {
  const lv = levels(attempts), first = [], again = [];
  for (const v of picked) {
    const p = lv.get(v.key), box = p?.box ?? 0;
    if (!p || box === 0) first.push({ ...question(v, 'sens', pool, seed), intro: v });
    else first.push(question(v, box === 1 ? (audio ? 'ecoute' : 'mot') : box === 2 || box % 2 ? 'ecrire' : 'mot', pool, seed));
    if (!p) again.push(question(v, 'mot', pool, seed));
  }
  return [...first, ...again];
}
