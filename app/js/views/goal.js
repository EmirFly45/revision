// Objectif fixé par le parent (vacances : terminer l'Unit 1). L'élève voit son avancement sur l'accueil,
// en anglais d'abord avec l'aide en français. Jamais de reproche si la date passe.
import { h, add, btn, bar, plural, toast } from '../core/ui.js';
import { list, get, save, remove, device } from '../core/store.js';
import { PRESETS, GOAL_ID, goalProgress, daysLeft, perDay } from '../core/goals.js';
import { fullLesson } from '../learn/generator.js';
import { frenchToggle } from '../learn/exercises.js';

const isParent = () => device.get('role') === 'parent';
export const currentGoal = () => get(GOAL_ID);
const progress = g => goalProgress(g, list('attempt'), fullLesson);
const fmt = d => new Date(`${d}T12:00`).toLocaleDateString('fr-BE', { weekday: 'long', day: 'numeric', month: 'long' });

/** Carte de l'accueil de l'élève. */
export function goalHome() {
  const g = currentGoal();
  if (!g || isParent()) return null;
  const p = progress(g);
  if (!p) return null;
  const days = daysLeft(g.until), left = p.total - p.done, each = perDay(left, days);
  const label = g.label || 'Objectif des vacances';
  if (p.complete) return h('section', { class: 'card goal-home done' }, h('h2', { lang: 'en' }, `🏆 ${p.en}: done!`, h('small', {}, ` · ${label} : réussi !`)),
    h('p', { lang: 'en' }, 'You finished all the lessons. Well done, I am so proud of you!'), h('p', { class: 'hint' }, 'Tu as terminé toutes les leçons. Bravo !'));
  const en = [`You have ${p.finishedLessons} of ${p.lessons.length} lessons finished.`,
    days ? `${days} ${days > 1 ? 'days' : 'day'} left. About ${each} right ${each > 1 ? 'answers' : 'answer'} a day.` : 'The date has passed. That’s OK: keep going at your own pace!'];
  const help = frenchToggle([`${label} : ${p.title.toLowerCase()}${g.until ? ` avant ${fmt(g.until)}` : ''}.`,
    `Tu as terminé ${p.finishedLessons} leçons sur ${p.lessons.length}. Une leçon est terminée quand tu as réussi chacune de ses questions au moins une fois.`,
    days ? `Il reste ${plural(days, 'jour', 'jours')}. Environ ${plural(each, 'bonne réponse', 'bonnes réponses')} par jour.` : 'La date est passée. Ce n’est pas grave : continue à ton rythme !']);
  return h('section', { class: 'card goal-home' },
    h('h2', { lang: 'en' }, `🎯 Holiday goal: ${p.en}`, h('small', {}, ` · ${label}`)),
    bar(p.done, p.total, `${p.done} / ${p.total} questions right · réussies`),
    h('div', { class: 'goal-meta', lang: 'en' }, h('span', {}, `📚 ${p.finishedLessons}/${p.lessons.length} lessons`), days ? h('span', {}, `📅 ${days} ${days > 1 ? 'days' : 'day'} left`) : null, days ? h('span', {}, `✏️ ~${each} a day`) : null),
    h('p', { lang: 'en' }, en.join(' ')),
    p.next ? h('a', { class: 'btn big-btn', href: `#/lecon/${p.next.id}/questions` }, `▶ Next lesson`, h('small', {}, ` · ${p.next.title}`)) : null,
    h('div', { class: 'row tight' }, help.toggle), help.box);
}

/** Vue parent : fixer, modifier ou retirer l'objectif, et voir l'avancement leçon par leçon. */
export function parentGoal() {
  const box = h('section', { class: 'card' });
  const draw = () => {
    const g = currentGoal(), p = g && progress(g);
    const label = h('input', { type: 'text', value: g?.label ?? 'Objectif des vacances', 'aria-label': 'Nom de l’objectif' });
    const preset = h('select', { 'aria-label': 'Ce qu’il doit faire' }, Object.entries(PRESETS).map(([id, x]) => h('option', { value: id, selected: (g?.preset ?? 'unit1') === id }, x.title)));
    const until = h('input', { type: 'date', value: g?.until ?? '2027-01-03', 'aria-label': 'À terminer pour le' });
    box.replaceChildren();
    add(box, h('h2', {}, '🎯 Objectif fixé à l’élève'),
      h('p', { class: 'hint' }, 'L’élève voit cet objectif sur son accueil, avec ce qu’il reste à faire chaque jour. Une leçon est terminée quand chacune de ses questions a été réussie au moins une fois. Si la date passe, rien ne lui est reproché.'),
      p ? [bar(p.done, p.total, `${p.done} questions réussies sur ${p.total} · ${p.finishedLessons} leçons terminées sur ${p.lessons.length}${g.until ? ` · jusqu’au ${fmt(g.until)} (${plural(daysLeft(g.until), 'jour', 'jours')})` : ''}`),
        h('ul', { class: 'goal-lessons' }, p.lessons.map(l => h('li', {}, `${l.finished ? '✅' : l.done ? '🟡' : '⬜'} ${l.title} : ${l.done}/${l.total}`)))] : h('p', {}, 'Aucun objectif pour le moment.'),
      h('label', { class: 'field' }, 'Nom', label),
      h('label', { class: 'field' }, 'À faire', preset),
      h('label', { class: 'field' }, 'Pour le', until),
      h('div', { class: 'row tight' },
        btn(g ? 'Enregistrer l’objectif' : 'Fixer cet objectif', async () => {
          await save('objectif', GOAL_ID, { label: label.value.trim() || 'Objectif des vacances', preset: preset.value, until: until.value || null, at: Date.now() });
          toast('Objectif enregistré. Il apparaît sur l’accueil de l’élève.'); draw();
        }),
        g ? btn('Retirer l’objectif', async () => { await remove(GOAL_ID); toast('Objectif retiré.'); draw(); }, 'soft') : null));
  };
  draw();
  return box;
}
