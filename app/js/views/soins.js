// « Soigner mon renard » : une petite série faite des questions manquées ces 7 derniers jours.
// Chaque question réussie guérit un peu le renard. Les réponses comptent comme une révision normale.
import { h, add, btn } from '../core/ui.js';
import { list, save, uid, device } from '../core/store.js';
import { toHeal } from '../core/foxes.js';
import { fullLesson } from '../learn/generator.js';
import { fromBook } from '../learn/plan.js';
import { runSeries } from '../learn/exercises.js';
import { wordsOf, wordSeries } from '../learn/words.js';
import { spellingItem, ID as ORTHO } from '../learn/spelling.js';
import { isMuted, hasVoice } from '../learn/voice.js';
import { lessons, PARENT_NOTE } from './student.js';
import { endNote } from './notes.js';
import { harvestNote } from './foxes.js';

const MAX = 6;

/**
 * Les questions à soigner que l'on peut vraiment refaire : celles des leçons, des mots et de l'orthographe.
 * Une erreur dont la question n'existe plus (par exemple une ancienne épreuve) ne rend jamais le renard malade :
 * sinon l'élève ne pourrait pas le soigner.
 */
export function healable(attempts = list('attempt')) {
  const sick = toHeal(attempts.filter(a => a.subject !== 'ar')); // en arabe, une erreur ne rend jamais le renard malade
  if (!sick.length) return [];
  const ids = new Set(sick.map(a => a.itemId)), ok = new Set();
  for (const raw of lessons().filter(l => !l.example)) for (const it of fullLesson(raw).items ?? []) if (ids.has(it.id)) ok.add(it.id);
  for (const v of wordsOf(lessons().filter(fromBook))) for (const id of ['mot:' + v.key, ORTHO + v.key]) if (ids.has(id)) ok.add(id);
  return sick.filter(a => ok.has(a.itemId));
}

/** Retrouve les questions à soigner dans les leçons et les mots d'anglais (les plus récentes d'abord). */
export function healItems(attempts = list('attempt')) {
  const sick = healable(attempts).sort((a, b) => b.at - a.at).slice(0, MAX), ids = new Set(sick.map(a => a.itemId));
  const found = new Map();
  for (const raw of lessons()) {
    const l = fullLesson(raw);
    for (const it of l.items ?? []) if (ids.has(it.id) && !found.has(it.id)) found.set(it.id, { item: it, lesson: l });
  }
  const words = wordsOf(lessons().filter(fromBook)), missedWords = words.filter(v => ids.has('mot:' + v.key));
  if (missedWords.length) for (const it of wordSeries(missedWords, words, attempts, { audio: !isMuted() && hasVoice('en-GB') })) if (!found.has(it.id)) found.set(it.id, { item: { ...it, intro: null }, lesson: null, words });
  for (const v of words.filter(v => ids.has(ORTHO + v.key))) found.set(ORTHO + v.key, { item: { ...spellingItem(v, attempts), noRare: true }, lesson: null, words });
  return sick.map(a => found.get(a.itemId)).filter(Boolean);
}

export function healView(root) {
  const trying = device.get('role') === 'parent', picked = healItems(), sessionId = uid();
  add(root, h('h1', {}, '🩺 Soigner mon renard'));
  if (!picked.length) return add(root, h('section', { class: 'card end' }, h('span', { class: 'pic', 'aria-hidden': 'true' }, '💚'), h('h2', {}, 'Ton renard est en pleine forme !'),
    h('p', {}, 'Il n’y a rien à soigner. Continue ton programme du jour.'), btn('Retour à l’accueil', () => { location.hash = '#/'; })));
  if (trying) add(root, h('p', { class: 'info' }, PARENT_NOTE));
  add(root, h('p', { class: 'lead' }, 'Voici les questions que tu as manquées. Prends ton temps : chaque bonne réponse est un remède pour ton renard. Si tu te trompes, regarde bien la correction : la question revient.'));
  const box = h('div', {}), meta = new Map(picked.map(p => [p.item.id, p])), vocab = picked.flatMap(p => p.words ?? (p.lesson?.subject === 'en' ? p.lesson.vocab ?? [] : []));
  add(root, box);
  runSeries(box, picked.map(p => p.item), {
    english: item => item.id.startsWith('mot:') || item.id.startsWith(ORTHO) || meta.get(item.id)?.lesson?.subject === 'en', vocab, reward: !trying, untilRight: true,
    onAnswer: ({ item, correct, retry, hinted, wrote }) => {
      if (trying) return;
      const l = meta.get(item.id)?.lesson;
      save('attempt', uid(), { at: Date.now(), subject: l?.subject ?? 'en', lessonId: l?.id ?? item.lessonId, lessonTitle: l?.title ?? item.lessonTitle, notion: item.notion, itemId: item.id, format: item.audio ? 'ecoute' : item.type, correct, retry, ...(item.ortho && { hinted, wrote }), mode: 'revision', sessionId });
    },
    onEnd: end => box.replaceChildren(h('section', { class: 'card end' }, h('span', { class: 'pic', 'aria-hidden': 'true' }, '🩺'), h('h2', {}, 'Les soins sont terminés !'),
      endNote(end, sessionId), harvestNote(end.gained, end.cured), btn('Retour à l’accueil', () => { location.hash = '#/'; }))),
  });
}
