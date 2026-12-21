// Écrans de l'univers des renards : la tanière de l'élève, le petit rappel de l'accueil et le suivi du parent.
import { h, s, add, btn, plural, toast } from '../core/ui.js';
import { list, get, save, device } from '../core/store.js';
import { FOODS, STAGES, GROWN, SPECIES, harvest, basket, fedTotal, village, changes } from '../core/foxes.js';

const ID = 'renards';
const fedOf = () => get(ID)?.fed ?? {};
const isParent = () => device.get('role') === 'parent';
const foods = (by, empty = 'rien pour le moment') => {
  const parts = FOODS.filter(f => by[f.skill]).map(f => `${f.emoji} ${plural(by[f.skill], f.one, f.many)}`);
  return parts.length ? parts.join(' · ') : empty;
};

/** Dessin d'un renard : il grandit à chaque stade ; une étoile dorée quand il est étoilé. */
export function foxSvg(fox, { locked = false } = {}) {
  const k = locked ? .8 : [.6, .7, .8, .9, 1][fox.stage], fur = locked ? '#c3d0dc' : fox.fur, light = locked ? '#e6edf3' : fox.light, ink = '#14263a';
  const e = fox.ears ?? 1, ear = x => `${x - 14 * e},${52 - 6 * e} ${x},${52 - 40 * e} ${x + 14 * e},${50 - 4 * e}`, inner = x => `${x - 7 * e},${48 - 6 * e} ${x},${50 - 28 * e} ${x + 7 * e},${47 - 4 * e}`;
  const asleep = !locked && fox.stage === 0;
  const eye = x => asleep ? s('path', { d: `M${x - 6} 72 q6 5 12 0`, fill: 'none', stroke: ink, 'stroke-width': 3, 'stroke-linecap': 'round' }) : s('circle', { cx: x, cy: 71, r: 5.5, fill: ink });
  return s('svg', { viewBox: '0 0 120 120', class: `fox ${locked ? 'locked' : ''}`, role: 'img', 'aria-label': locked ? 'Renard encore caché' : `${fox.name}, ${fox.stageName}` },
    s('g', { transform: `translate(60 118) scale(${k}) translate(-60 -118)` },
      s('polygon', { points: ear(36), fill: fur, stroke: ink, 'stroke-width': 3, 'stroke-linejoin': 'round' }),
      s('polygon', { points: ear(84), fill: fur, stroke: ink, 'stroke-width': 3, 'stroke-linejoin': 'round' }),
      locked ? null : [s('polygon', { points: inner(36), fill: '#3b2a24' }), s('polygon', { points: inner(84), fill: '#3b2a24' })],
      s('path', { d: 'M18 62 Q22 40 60 38 Q98 40 102 62 Q100 86 60 110 Q20 86 18 62 Z', fill: fur, stroke: ink, 'stroke-width': 3, 'stroke-linejoin': 'round' }),
      locked ? s('text', { x: 60, y: 86, 'text-anchor': 'middle', 'font-size': 34, fill: ink }, '?') : [
        s('path', { d: 'M24 70 Q40 74 52 90 L60 110 L68 90 Q80 74 96 70 Q94 88 60 110 Q26 88 24 70 Z', fill: light }),
        eye(44), eye(76),
        s('ellipse', { cx: 60, cy: 93, rx: 6, ry: 4.5, fill: ink }),
        fox.stage >= 1 && !asleep ? s('path', { d: 'M54 100 q6 5 12 0', fill: 'none', stroke: ink, 'stroke-width': 2.5, 'stroke-linecap': 'round' }) : null,
        asleep ? s('text', { x: 96, y: 40, 'font-size': 18, fill: ink }, 'z z') : null],
      !locked && fox.stage === 4 ? s('polygon', { points: '60,8 66,24 83,24 69,34 74,50 60,40 46,50 51,34 37,24 54,24', fill: '#ffd04d', stroke: ink, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }) : null));
}

const growBar = fox => fox.next
  ? h('div', { class: 'progress' }, h('div', { class: 'track', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(fox.next.need), 'aria-valuenow': String(fox.food), 'aria-label': `Nourriture de ${fox.name}` }, h('div', { class: 'fill', style: `width:${100 * fox.food / fox.next.need}%` })),
    h('span', {}, `Encore ${plural(fox.toNext, 'aliment', 'aliments')} pour devenir ${fox.next.name}.`))
  : h('p', { class: 'feedback yes' }, `🌟 ${fox.name} est un Renard étoilé. Il a fini de grandir !`);

/** Petite phrase après une bonne réponse. */
export const gainLine = food => h('p', { class: 'gain' }, `+1 ${food.emoji} ${food.one} pour tes renards`);

/** Bilan de la récolte à la fin d'une série. */
export function harvestNote(gained) {
  if (!gained?.length) return null;
  const by = {}; for (const f of gained) by[f.skill] = (by[f.skill] ?? 0) + 1;
  return h('div', { class: 'harvest' }, h('p', {}, `🧺 Tu as récolté : ${foods(by)}.`), h('a', { class: 'btn soft small', href: '#/renards' }, '🦊 Nourrir mes renards'));
}

/** Carte de l'accueil. */
export function foxCard() {
  const h0 = harvest(list('attempt')), fed = fedOf(), b = basket(h0, fed), fox = village(fedTotal(fed)).at(-1);
  return h('a', { class: 'card foxcard', href: '#/renards' }, foxSvg(fox),
    h('span', {}, h('strong', {}, '🦊 Mes renards'),
      h('small', {}, b.total ? `Tu as ${plural(b.total, 'aliment', 'aliments')} à donner à ${fox.name}.` : `${fox.name} : ${fox.stageName}. Chaque bonne réponse rapporte à manger.`)));
}

/** La tanière : nourrir, voir grandir, découvrir les renards suivants. */
export function foxesView(root) {
  const draw = (news = []) => {
    const h0 = harvest(list('attempt')), fed = fedOf(), b = basket(h0, fed), foxes = village(fedTotal(fed)), cur = foxes.at(-1);
    const nextSp = SPECIES[foxes.length % SPECIES.length];
    root.replaceChildren();
    add(root,
      h('h1', {}, '🦊 Mes renards'),
      news.length ? h('section', { class: 'card end', 'aria-live': 'polite' }, news.map(n => h('p', { class: 'big-news' }, n.kind === 'grow'
        ? `🎉 ${n.fox.name} a grandi : c’est maintenant un ${n.fox.stageName} !`
        : `🎁 Un nouveau renardeau arrive dans ta tanière : ${n.fox.name} !`))) : null,
      h('section', { class: 'card fox-now' },
        h('div', { class: 'fox-stage' }, foxSvg(cur)),
        h('h2', {}, cur.name), h('p', { class: 'tag' }, `Stade ${cur.stage + 1} sur ${STAGES.length} : ${cur.stageName}`),
        growBar(cur)),
      h('section', { class: 'card' }, h('h2', {}, '🧺 Mon panier'),
        h('p', {}, b.total ? foods(b.by) : 'Ton panier est vide. Réponds juste à des questions pour récolter de la nourriture.'),
        isParent() ? h('p', { class: 'info' }, 'Sur le téléphone du parent, on regarde seulement. C’est l’élève qui donne à manger aux renards.')
          : b.total ? btn(`🍽️ Donner le panier à ${cur.name}`, async () => {
            const before = fedTotal(fed), now = { ...h0.by };
            await save('renards', ID, { fed: now, at: Date.now() });
            const n = changes(before, fedTotal(now));
            draw(n);
            root.querySelector('.fox-stage')?.classList.add('happy');
            toast(n.length ? 'Bravo, ton renard a grandi !' : `${cur.name} a bien mangé. Merci !`);
          }, 'big-btn') : null),
      foxes.length > 1 ? h('section', { class: 'card' }, h('h2', {}, '🏡 Ma tanière'),
        h('div', { class: 'den' }, foxes.slice(0, -1).map(f => h('figure', {}, foxSvg(f), h('figcaption', {}, f.name))))) : null,
      h('section', { class: 'card' }, h('h2', {}, '🔒 Le prochain renard'),
        h('div', { class: 'den' }, h('figure', {}, foxSvg({ ...nextSp, stage: 0 }, { locked: true }), h('figcaption', {}, `Quand ${cur.name} sera un Renard étoilé, un nouveau renard arrivera : ${nextSp.name}.`)))),
      h('section', { class: 'card' }, h('h2', {}, 'Comment ça marche ?'),
        h('ul', { class: 'list' }, FOODS.map(f => h('li', {}, `${f.emoji} ${f.art} ${f.one} pour chaque bonne réponse dans ${f.from}.`))),
        h('p', {}, `Un renard a besoin de ${GROWN} aliments pour devenir un Renard étoilé. Tes renards n’ont jamais faim et ne perdent jamais ce qu’ils ont mangé : prends ton temps.`)));
    scrollTo(0, 0);
  };
  draw();
}

/** Suivi du parent : détail de la récolte, sans jugement. */
export function parentFoxes() {
  const h0 = harvest(list('attempt')), fed = fedOf(), b = basket(h0, fed), foxes = village(fedTotal(fed));
  return h('section', { class: 'card' }, h('h2', {}, '🦊 Univers des renards (motivation)'),
    h('p', { class: 'hint' }, 'Chaque bonne réponse rapporte un aliment, même au deuxième essai. Les renards grandissent quand l’élève leur donne le panier. Il n’y a ni minuteur ni punition.'),
    h('div', { class: 'tiles-stat' },
      h('div', { class: 'stat' }, h('span', {}, 'Aliments récoltés depuis le début'), h('strong', {}, String(h0.total))),
      h('div', { class: 'stat' }, h('span', {}, 'Aliments récoltés ces 7 derniers jours'), h('strong', {}, String(h0.week))),
      h('div', { class: 'stat' }, h('span', {}, 'Aliments récoltés aujourd’hui'), h('strong', {}, String(h0.today))),
      h('div', { class: 'stat' }, h('span', {}, 'Aliments pas encore donnés'), h('strong', {}, String(b.total)))),
    h('h3', {}, 'Récolte par compétence'),
    h('ul', { class: 'list' }, FOODS.map(f => h('li', {}, `${f.emoji} ${f.many.charAt(0).toUpperCase() + f.many.slice(1)} (${f.from}) : ${h0.by[f.skill]}`))),
    h('h3', {}, 'Les renards'),
    h('ul', { class: 'list' }, foxes.map(f => h('li', {}, `${f.name} : ${f.stageName}, ${f.food} aliments sur ${GROWN}.`))));
}
