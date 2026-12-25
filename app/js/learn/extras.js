// Questions « En plus » : elles viennent du programme de 5e primaire, pas des fiches de la classe.
// Elles sont mises de côté quand l'enfant a du mal (sur ces questions ou sur la leçon), ou quand le parent les retire.
import { get, list } from '../core/store.js';

export const EXTRA_TAG = '⭐ En plus : programme de 5e primaire';
export const extrasWanted = () => get('reglages')?.extras !== false;

const rate = a => a.length ? a.filter(x => x.correct).length / a.length : 1;
const recent = (attempts, keep, n) => attempts.filter(a => !a.retry && keep(a)).sort((a, b) => a.at - b.at).slice(-n);

/** Vrai quand la leçon est difficile pour l'enfant : les questions « En plus » attendent. */
export function struggling(lessonId, attempts = list('attempt')) {
  const mine = attempts.filter(a => a.lessonId === lessonId);
  const extra = recent(mine, a => a.extra, 6), base = recent(mine, a => !a.extra, 8);
  return (extra.length >= 4 && rate(extra) < 0.5) || (base.length >= 6 && rate(base) < 0.5);
}

/** La leçon telle que l'enfant la voit aujourd'hui. */
export function withExtras(l, attempts = list('attempt')) {
  if (!l.items?.some(i => i.extra)) return l;
  const off = !extrasWanted() ? 'parent' : struggling(l.id, attempts) ? 'difficile' : null;
  return off ? { ...l, items: l.items.filter(i => !i.extra), extrasOff: off } : l;
}
