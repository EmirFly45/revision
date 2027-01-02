// Écrans du vocabulaire : « Mes mots du jour », l'entraînement dans une leçon et le résumé pour le parent.
import { h, add, btn, accordion, plural } from '../core/ui.js';
import { list, save, uid, device, get, child } from '../core/store.js';
import { runSeries } from '../learn/exercises.js';
import { endNote } from './notes.js';
import { harvestNote } from './foxes.js';
import { fromBook, VOCAB_BOOK } from '../learn/plan.js';
import { upcoming } from './evaluations.js';
import { wordsOf, todayWords, moreWords, summary, wordSeries } from '../learn/words.js';
import { spellingWords, spellingItem, spellingSummary, spellLevels, spellable, ID as ORTHO } from '../learn/spelling.js';
import { dayKey, stepId } from '../learn/plan.js';
import { listenMini, isMuted, hasVoice } from '../learn/voice.js';
import { lessons, stat, PARENT_NOTE } from './student.js';

const bookWords = () => wordsOf(lessons().filter(fromBook));
/** L'évaluation de vocabulaire qui arrive : jusqu'à son jour, les mots du jour viennent seulement de ses leçons. */
export const vocabEval = () => upcoming().find(e => e.vocab) ?? null;
const lessonsOf = ids => ids.map(id => lessons().find(l => l.id === id)).filter(Boolean);
const evalWords = e => wordsOf(lessonsOf(e.lessons));
const dailyWords = () => { const e = vocabEval(), w = e && evalWords(e); return w?.length >= 3 ? w : bookWords(); };
/** Les groupes de mots à choisir : les unités du livre, puis les fiches du cours, puis les autres leçons. */
const groupOf = l => /^en1-u\d+-/.test(l.id) ? `📗 Unit ${/^en1-u(\d+)-/.exec(l.id)[1]}` : l.book === VOCAB_BOOK ? '📄 Les fiches du cours' : '📘 Mes autres leçons';
const wordGroups = () => {
  const groups = new Map();
  for (const l of lessons().filter(l => fromBook(l) && l.subject === 'en')) { const n = wordsOf([l]).length; if (n) { const g = groupOf(l); groups.set(g, [...(groups.get(g) ?? []), { l, n }]); } }
  return [...groups].sort(([a], [b]) => (a.startsWith('📗') ? 0 : a.startsWith('📄') ? 1 : 2) - (b.startsWith('📗') ? 0 : b.startsWith('📄') ? 1 : 2) || a.localeCompare(b, 'fr', { numeric: true }));
};
const wordList = words => h('ul', { class: 'words' }, words.map(v => h('li', {}, listenMini(v.word, 'en-GB'), v.emoji && h('span', { 'aria-hidden': 'true' }, v.emoji), h('span', {}, h('strong', { lang: 'en' }, v.word), h('small', {}, v.fr)))));

/** « Mes mots du jour » est validé dès qu'une série complète est finie aujourd'hui : on ne la refait pas une deuxième fois. */
const DAILY = () => `pas:${dayKey()}:mots-du-jour:mots`;
export const dailyDone = () => !!get(DAILY());
const markDaily = () => save('step', DAILY(), { lessonId: 'mots-du-jour', step: 'mots', day: dayKey() });

/** Lance une série sur les mots choisis, puis montre les mots travaillés. onDone est appelé dès la fin de la série. */
export function trainWords(root, picked, pool, endButtons, onDone = null, keep = null) {
  const trying = device.get('role') === 'parent', box = h('div', {});
  let sessionId = uid();
  if (trying) add(root, h('p', { class: 'info' }, PARENT_NOTE));
  add(root, box);
  runSeries(box, wordSeries(picked, pool, list('attempt'), { audio: !isMuted() && hasVoice('en-GB') }), {
    english: true, vocab: pool, reward: !trying,
    keep: trying ? null : keep, meta: { sessionId }, onResume: m => { if (m?.sessionId) sessionId = m.sessionId; }, // sortie en cours de série : on reprend à la même question
    onAnswer: ({ item, correct, retry }) => trying || save('attempt', uid(), { at: Date.now(), subject: 'en', lessonId: item.lessonId, lessonTitle: item.lessonTitle, notion: item.notion, itemId: item.id, format: item.audio ? 'ecoute' : item.type, correct, retry, mode: 'revision', sessionId }),
    onEnd: end => { if (!trying) onDone?.(); box.replaceChildren(h('section', { class: 'card end' }, h('span', { class: 'pic', 'aria-hidden': 'true' }, '🌟'), h('h2', {}, 'Bravo, tu as travaillé tes mots !'), endNote(end, sessionId), harvestNote(end.gained, end.cured),
      h('p', {}, 'Voici les mots de cette série. Tu peux les réécouter.'), wordList(picked), endButtons())); },
  });
}

/** Mots à travailler aujourd'hui (0 quand c'est fait). null s'il n'y a pas assez de mots. */
export function wordsToDo() {
  const words = dailyWords();
  if (words.length < 3) return null;
  if (dailyDone()) return 0;
  const { due, fresh } = todayWords(words, list('attempt'));
  return due.length + fresh.length;
}

/** Carte de l'accueil. */
export function wordsCard() {
  const words = dailyWords(), e = vocabEval(), attempts = list('attempt');
  if (words.length < 3) return null;
  const { due, fresh } = dailyDone() ? { due: [], fresh: [] } : todayWords(words, attempts), known = summary(words, attempts).known.length;
  const todo = [due.length && `${plural(due.length, 'mot', 'mots')} à revoir`, fresh.length && plural(fresh.length, 'nouveau mot', 'nouveaux mots')].filter(Boolean).join(' et ');
  return h('article', { class: 'card lesson' }, h('h2', {}, '🧠 Mes mots d’anglais du jour'),
    h('p', {}, todo ? `Aujourd’hui : ${todo}.` : 'Tous tes mots du jour sont faits. Bravo !', e ? ` Ce sont des mots de ton évaluation du ${e.date}.` : ''),
    known ? h('p', {}, `Tu connais déjà bien ${plural(known, 'mot', 'mots')}.`) : null,
    btn(todo ? 'Travailler mes mots' : 'Encore quelques mots', () => { location.hash = '#/mots'; }, todo ? '' : 'soft'),
    btn('📚 Choisir d’autres mots', () => { location.hash = '#/mots/choisir'; }, 'soft'));
}

/** « Choisir d'autres mots » : l'évaluation qui arrive d'abord, puis un thème à la fois. Ces séries ne remplacent pas les mots du jour. */
function chooseView(root) {
  const attempts = list('attempt'), e = vocabEval(), ew = e ? evalWords(e) : [], groups = wordGroups(), mine = new Set(e?.lessons ?? []);
  const known = words => summary(words, attempts).known.length;
  const theme = ({ l, n }) => { const k = known(wordsOf([l])); return h('a', { class: 'theme', href: `#/mots/${l.id}` }, h('span', {}, l.icon ? `${l.icon} ` : '', l.title), h('small', {}, k === n ? `✅ ${k} sur ${n}` : k ? `${k} sur ${n} connus` : plural(n, 'mot', 'mots'))); };
  add(root, h('h1', {}, '📚 Quels mots veux-tu travailler ?'),
    ew.length >= 3 ? h('div', { class: 'goal' }, h('strong', {}, `🎯 Pour l’évaluation du ${e.date}`), h('span', {}, e.text),
      btn(`Les mots de l’évaluation (${plural(ew.length, 'mot', 'mots')})`, () => { location.hash = '#/mots/evaluation'; }),
      known(ew) ? h('small', {}, `Tu en connais déjà ${known(ew)}.`) : null) : null,
    ...groups.map(([g, items]) => items.some(x => mine.has(x.l.id))
      ? h('section', { class: 'card' }, h('h2', {}, `${g} : un thème à la fois`), items.map(theme))
      : accordion(`${g} (${plural(items.length, 'thème', 'thèmes')})`, h('div', { class: 'themes' }, items.map(theme)))));
}

/** Une série en plus, sur les mots choisis : elle ne compte pas comme les mots du jour. */
function extraView(root, which) {
  const e = vocabEval(), l = lessons().find(x => x.id === which);
  const words = which === 'evaluation' && e ? evalWords(e) : l ? wordsOf([l]) : [];
  if (words.length < 1) return chooseView(root);
  const group = l ? wordGroups().find(([, items]) => items.some(x => x.l.id === l.id))?.[1].map(x => x.l) ?? [l] : [];
  const pool = words.length >= 8 ? words : wordsOf([l, ...group]); // assez de mots pour les choix de réponse
  add(root, h('p', { class: 'crumb' }, '📚 Mots choisis'), h('h1', {}, which === 'evaluation' ? `Les mots de l’évaluation du ${e.date}` : l.title));
  trainWords(root, moreWords(words, list('attempt')), pool, () => h('div', { class: 'row' }, btn('Encore ces mots', () => { root.replaceChildren(); extraView(root, which); }), btn('Choisir d’autres mots', () => { location.hash = '#/mots/choisir'; }, 'soft')), null, `choix:${which}`);
}

export function wordsView(root, which = null) {
  if (which === 'choisir') return chooseView(root);
  if (which) return extraView(root, which);
  const words = dailyWords(), attempts = list('attempt'), { due, fresh } = dailyDone() ? { due: [], fresh: [] } : todayWords(words, attempts);
  const picked = due.length + fresh.length ? [...due, ...fresh] : moreWords(words, attempts);
  add(root, h('h1', {}, 'Mes mots d’anglais'));
  if (words.length < 3) return add(root, h('p', { class: 'info' }, 'Ajoute d’abord une leçon d’anglais avec du vocabulaire.'));
  trainWords(root, picked, words, () => btn('Retour à l’accueil', () => { location.hash = '#/'; }), markDaily, 'mots-du-jour');
}

/** Étape « Je m'entraîne sur les mots » d'une leçon. */
export function lessonWords(root, l, nextBtn) {
  const mine = wordsOf([{ ...l, example: false }]);
  trainWords(root, moreWords(mine, list('attempt')), mine, () => nextBtn, () => { save('step', stepId(l.id, 'mots'), { lessonId: l.id, step: 'mots', day: dayKey() }); markDaily(); }, 'mots:' + l.id);
}

// ---------- Orthographe : « Spell it! » ----------
/** Mots différents réussis aujourd'hui (du premier coup ou après une piste). Écrire faux ne compte pas. */
const today = attempts => attempts.filter(a => a.itemId?.startsWith(ORTHO) && dayKey(a.at) === dayKey());
const spelledToday = attempts => new Set(today(attempts).filter(a => a.correct).map(a => a.itemId)).size;
const GOAL = 5;
/** « Spell it! » du jour : fait quand 5 mots différents sont bien écrits aujourd'hui. null s'il n'y a pas assez de mots. */
export function spellToDo() {
  if (bookWords().filter(spellable).length < 3) return null;
  return Math.max(0, GOAL - spelledToday(list('attempt')));
}

/** Carte de l'accueil : 5 mots à écrire par jour, sans chrono. */
export function spellingCard() {
  const words = bookWords().filter(spellable), attempts = list('attempt');
  if (words.length < 3) return null;
  const done = spelledToday(attempts), rare = attempts.filter(a => a.rare).length;
  return h('article', { class: 'card lesson' }, h('h2', {}, '✍️ Spell it! J’écris mes mots'),
    h('p', {}, done >= 5 ? 'Tes 5 mots du jour sont écrits. Bravo !' : `Aujourd’hui : ${5 - done} mot${5 - done > 1 ? 's' : ''} à écrire, sans chrono.`),
    child() !== 'lina' && h('p', { class: 'hint' }, '🍯 Un mot écrit du premier coup, sans aide, donne un pot de miel : il compte double pour ton renard.' + (rare ? ` Tu en as déjà gagné ${rare}.` : '')),
    btn(done >= 5 ? 'Encore quelques mots' : 'Écrire mes mots', () => { location.hash = '#/orthographe'; }, done >= 5 ? 'soft' : ''));
}

export function spellingView(root) {
  const trying = device.get('role') === 'parent', words = bookWords(), attempts = list('attempt');
  let sessionId = uid();
  add(root, h('h1', {}, '✍️ Spell it!'));
  let picked = spellingWords(words, attempts);
  if (!picked.length) return add(root, h('p', { class: 'info' }, 'Il n’y a pas encore de mots à écrire.'));
  if (trying) add(root, h('p', { class: 'info' }, PARENT_NOTE));
  add(root, h('p', { class: 'lead', lang: 'en' }, 'Look, listen, then spell the word. There is no timer.'));
  const box = h('div', {}); add(root, box);
  // Un mot raté revient (jusqu'à 3 fois) avec des pistes de plus en plus fortes. La tâche du jour n'est faite
  // que quand 5 mots sont vraiment bien écrits : sinon, un petit tour de plus avec seulement les mots manqués.
  const right = new Set();
  const run = (list_, round) => runSeries(box, list_.map(v => spellingItem(v, list('attempt'))), {
    english: true, vocab: words, reward: !trying, untilRight: true,
    // Sortie en cours de série : on reprend au même mot, et les mots déjà bien écrits aujourd'hui restent comptés.
    keep: trying ? null : 'orthographe', meta: { sessionId, round, keys: picked.map(v => v.key) },
    onResume: m => {
      if (m?.sessionId) sessionId = m.sessionId; if (m?.round) round = m.round;
      const back = m?.keys && words.filter(v => m.keys.includes(v.key)); if (back?.length) picked = back; // les mots de la série commencée
      const ids = new Set(picked.map(v => ORTHO + v.key)); for (const a of today(list('attempt'))) if (a.correct && ids.has(a.itemId)) right.add(a.itemId);
    },
    onAnswer: ({ item, correct, retry, hinted, wrote, rare }) => { if (correct) right.add(item.id); if (!trying) save('attempt', uid(), { at: Date.now(), subject: 'en', lessonId: item.lessonId, lessonTitle: item.lessonTitle, notion: item.notion, itemId: item.id, format: 'spell', correct, retry, hinted, wrote, rare, level: item.level, mode: 'revision', sessionId }); },
    onEnd: end => {
      const missed = picked.filter(v => !right.has(ORTHO + v.key)), left = trying ? 0 : spellToDo() ?? 0;
      const again = missed.length && left && round < 3;
      box.replaceChildren(h('section', { class: 'card end' }, h('span', { class: 'pic', 'aria-hidden': 'true' }, '✍️'),
        h('h2', {}, again ? `Bien travaillé ! Tu as réussi ${right.size} mot${right.size > 1 ? 's' : ''} sur ${picked.length}.` : 'Bravo, tu as écrit tes mots !'),
        again ? h('p', {}, `Encore un petit tour pour ${missed.length > 1 ? `les ${missed.length} autres mots` : 'le dernier mot'}. Tu as des pistes pour t’aider. Tu peux aussi faire une pause et revenir plus tard.`) : null,
        endNote(end, sessionId), harvestNote(end.gained, end.cured),
        h('p', {}, 'Voici les mots de cette série. Tu peux les réécouter.'), wordList(picked),
        again ? btn(`Réessayer ${missed.length > 1 ? 'ces mots' : 'ce mot'}`, () => run(missed, round + 1)) : null,
        btn('Retour à l’accueil', () => { location.hash = '#/'; }, again ? 'soft' : '')));
    },
  });
  run(picked, 1);
}

/** Lettres souvent mal placées : on compare chaque mot écrit faux avec le bon mot, lettre par lettre. */
export function hardLetters(attempts) {
  const count = new Map();
  for (const a of attempts.filter(a => a.itemId?.startsWith(ORTHO) && !a.correct && a.wrote)) {
    const good = a.itemId.slice(ORTHO.length).replace(/^(?:an?|the|to|my)\s+/, ''), got = a.wrote.toLowerCase().replace(/^(?:an?|the|to|my)\s+/, '');
    for (let i = 0; i < good.length; i++) if (got[i] !== good[i]) { const k = good.slice(Math.max(0, i - 1), i + 1); count.set(k, (count.get(k) ?? 0) + 1); break; }
  }
  return [...count].sort((x, y) => y[1] - x[1]).slice(0, 5).map(([k]) => k);
}

export function parentSpelling() {
  const words = bookWords(), attempts = list('attempt'), s = spellingSummary(words, attempts);
  if (!s.total) return null;
  const lv = spellLevels(attempts), themes = new Map();
  for (const v of words.filter(v => lv.has(v.key))) { const t = themes.get(v.lessonTitle) ?? { sure: 0, seen: 0 }; t.seen++; if (lv.get(v.key).box >= 2) t.sure++; themes.set(v.lessonTitle, t); }
  const hard = hardLetters(attempts);
  return h('section', { class: 'view' }, h('h2', {}, 'Orthographe anglaise'),
    h('div', { class: 'tiles-stat' }, stat('Mots bien écrits', s.sure.length), stat('Mots en cours', s.learning.length), stat('Mots à retravailler', s.missed.length), stat('Pots de miel', s.rare)),
    h('p', { class: 'hint' }, `${s.total} mots écrits en tout, dont ${s.hints} avec une aide. Un mot est bien écrit après deux réussites sur deux jours différents.`),
    hard.length ? h('p', {}, 'Lettres qui posent souvent problème : ', h('strong', { lang: 'en' }, hard.join(', ')), '.') : null,
    accordion('Voir par thème', h('ul', { class: 'list' }, [...themes].map(([t, x]) => h('li', {}, `${t} : ${x.sure} sur ${x.seen} mots bien écrits`))), { emoji: '📚' }),
    s.missed.length ? accordion('Voir les mots à retravailler', h('ul', { class: 'words' }, s.missed.map(v => h('li', {}, listenMini(v.word, 'en-GB'), h('span', {}, h('strong', { lang: 'en' }, v.word), h('small', {}, v.wrote ? `${v.fr} · écrit « ${v.wrote} »` : v.fr))))), { emoji: '🔁' }) : null);
}

/** Résumé du tableau de bord. */
export function parentWords() {
  const s = summary(bookWords(), list('attempt'));
  if (!s.known.length && !s.learning.length) return null;
  return h('section', { class: 'view' }, h('h2', {}, 'Vocabulaire anglais'),
    h('div', { class: 'tiles-stat' }, stat('Mots bien connus', s.known.length), stat('Mots en cours', s.learning.length), stat('Mots pas encore vus', s.unseen.length), stat('Mots à retravailler', s.missed.length)),
    h('p', { class: 'hint' }, 'Un mot est bien connu après trois bonnes réponses espacées sur plusieurs jours.'),
    s.missed.length ? accordion('Voir les mots à retravailler', wordList(s.missed), { emoji: '🔁' }) : null,
    s.known.length ? accordion('Voir les mots bien connus', wordList(s.known), { emoji: '🌟' }) : null);
}
