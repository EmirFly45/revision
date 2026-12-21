// Écrans du vocabulaire : « Mes mots du jour », l'entraînement dans une leçon et le résumé pour le parent.
import { h, add, btn, accordion, plural } from '../core/ui.js';
import { list, save, uid, device } from '../core/store.js';
import { runSeries } from '../learn/exercises.js';
import { endNote } from './notes.js';
import { harvestNote } from './foxes.js';
import { fromBook } from '../learn/plan.js';
import { wordsOf, todayWords, moreWords, summary, wordSeries } from '../learn/words.js';
import { listenMini, isMuted, hasVoice } from '../learn/voice.js';
import { lessons, stat, PARENT_NOTE } from './student.js';

const bookWords = () => wordsOf(lessons().filter(fromBook));
const wordList = words => h('ul', { class: 'words' }, words.map(v => h('li', {}, listenMini(v.word, 'en-GB'), v.emoji && h('span', { 'aria-hidden': 'true' }, v.emoji), h('span', {}, h('strong', { lang: 'en' }, v.word), h('small', {}, v.fr)))));

/** Lance une série sur les mots choisis, puis montre les mots travaillés. */
export function trainWords(root, picked, pool, endButtons) {
  const trying = device.get('role') === 'parent', sessionId = uid(), box = h('div', {});
  if (trying) add(root, h('p', { class: 'info' }, PARENT_NOTE));
  add(root, box);
  runSeries(box, wordSeries(picked, pool, list('attempt'), { audio: !isMuted() && hasVoice('en-GB') }), {
    english: true, vocab: pool, reward: !trying,
    onAnswer: ({ item, correct, retry }) => trying || save('attempt', uid(), { at: Date.now(), subject: 'en', lessonId: item.lessonId, lessonTitle: item.lessonTitle, notion: item.notion, itemId: item.id, format: item.audio ? 'ecoute' : item.type, correct, retry, mode: 'revision', sessionId }),
    onEnd: end => box.replaceChildren(h('section', { class: 'card end' }, h('span', { class: 'pic', 'aria-hidden': 'true' }, '🌟'), h('h2', {}, 'Bravo, tu as travaillé tes mots !'), endNote(end, sessionId), harvestNote(end.gained, end.cured),
      h('p', {}, 'Voici les mots de cette série. Tu peux les réécouter.'), wordList(picked), endButtons())),
  });
}

/** Mots à travailler aujourd'hui (0 quand c'est fait). null s'il n'y a pas assez de mots. */
export function wordsToDo() {
  const words = bookWords();
  if (words.length < 3) return null;
  const { due, fresh } = todayWords(words, list('attempt'));
  return due.length + fresh.length;
}

/** Carte de l'accueil. */
export function wordsCard() {
  const words = bookWords(), attempts = list('attempt');
  if (words.length < 3) return null;
  const { due, fresh } = todayWords(words, attempts), known = summary(words, attempts).known.length;
  const todo = [due.length && `${plural(due.length, 'mot', 'mots')} à revoir`, fresh.length && plural(fresh.length, 'nouveau mot', 'nouveaux mots')].filter(Boolean).join(' et ');
  return h('article', { class: 'card lesson' }, h('h2', {}, '🧠 Mes mots d’anglais du jour'),
    h('p', {}, todo ? `Aujourd’hui : ${todo}.` : 'Tous tes mots du jour sont faits. Bravo !'),
    known ? h('p', {}, `Tu connais déjà bien ${plural(known, 'mot', 'mots')}.`) : null,
    btn(todo ? 'Travailler mes mots' : 'Encore quelques mots', () => { location.hash = '#/mots'; }, todo ? '' : 'soft'));
}

export function wordsView(root) {
  const words = bookWords(), attempts = list('attempt'), { due, fresh } = todayWords(words, attempts);
  const picked = due.length + fresh.length ? [...due, ...fresh] : moreWords(words, attempts);
  add(root, h('h1', {}, 'Mes mots d’anglais'));
  if (words.length < 3) return add(root, h('p', { class: 'info' }, 'Ajoute d’abord une leçon d’anglais avec du vocabulaire.'));
  trainWords(root, picked, words, () => btn('Retour à l’accueil', () => { location.hash = '#/'; }));
}

/** Étape « Je m'entraîne sur les mots » d'une leçon. */
export function lessonWords(root, l, nextBtn) {
  const mine = wordsOf([{ ...l, example: false }]);
  trainWords(root, moreWords(mine, list('attempt')), mine, () => nextBtn);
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
