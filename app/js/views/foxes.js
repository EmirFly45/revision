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

/**
 * Dessin d'un renard assis, vu de face. Il grandit à chaque stade :
 * le renardeau a une grosse tête et dort au début, le grand renard porte un foulard,
 * le renard étoilé a un foulard doré, une étoile et des étincelles.
 */
export function foxSvg(fox, { locked = false } = {}) {
  const st = locked ? 2 : fox.stage, ink = '#14263a', line = { stroke: ink, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  const fur = locked ? '#c3d0dc' : fox.fur, light = locked ? '#c3d0dc' : fox.light, paw = locked ? '#c3d0dc' : fox.paw ?? '#3b2a24';
  const k = [.66, .76, .86, .94, 1][st], head = [1.2, 1.12, 1.04, 1, 1][st], e = fox.ears ?? 1, asleep = !locked && st === 0;
  const tip = 30 - 24 * e;
  const ear = dir => `${60 - 30 * dir},34 ${60 - 14 * dir},24 ${60 - 32 * dir},${tip}`;
  const inner = dir => `${60 - 27 * dir},31 ${60 - 18 * dir},25.5 ${60 - 30.5 * dir},${tip + 9 * e}`;
  const eye = x => asleep ? s('path', { d: `M${x - 5} 45 q5 4.5 10 0`, fill: 'none', ...line })
    : [s('ellipse', { cx: x, cy: 44, rx: 4.6, ry: 5.6, fill: ink }), s('circle', { cx: x + 1.6, cy: 41.8, r: 1.7, fill: '#fff' })];
  const scarf = st >= 3 && !locked ? [
    s('path', { d: 'M42 62 Q60 72 78 62 L79 69 Q60 79 41 69 Z', fill: st === 4 ? '#ffd04d' : '#2f8f5b', ...line }),
    s('path', { d: 'M68 70 L73 84 L64 82 Z', fill: st === 4 ? '#ffd04d' : '#2f8f5b', ...line })] : null;
  const star = (x, y, r) => s('polygon', { points: [...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; return `${(x + q * Math.cos(a)).toFixed(1)},${(y + q * Math.sin(a)).toFixed(1)}`; }).join(' '), fill: '#ffd04d', ...line, 'stroke-width': 2 });
  return s('svg', { viewBox: '0 -14 120 134', class: `fox ${locked ? 'locked' : ''}`, role: 'img', 'aria-label': locked ? 'Renard encore caché' : `${fox.name}, ${fox.stageName}` },
    s('ellipse', { cx: 62, cy: 115, rx: 34 * k, ry: 4, fill: '#14263a', opacity: .12 }),
    s('g', { transform: `translate(60 114) scale(${k}) translate(-60 -114)` },
      // queue touffue, avec le bout clair
      s('path', { d: 'M74 106 C98 110 114 92 108 70 C104 56 92 58 92 68 C92 82 88 94 72 96 Z', fill: fur, ...line }),
      s('path', { d: 'M108 70 C104 56 92 58 92 68 C97 71 103 72 108 70 Z', fill: locked ? fur : '#ffffff', ...line }),
      // corps, plastron et pattes
      s('path', { d: 'M60 56 C80 56 85 78 83 98 C82 108 73 113 60 113 C47 113 38 108 37 98 C35 78 40 56 60 56 Z', fill: fur, ...line }),
      locked ? null : s('path', { d: 'M60 62 C71 64 73 84 67 100 L60 107 L53 100 C47 84 49 64 60 62 Z', fill: light }),
      s('ellipse', { cx: 49, cy: 110, rx: 8, ry: 5, fill: paw, ...line }),
      s('ellipse', { cx: 71, cy: 110, rx: 8, ry: 5, fill: paw, ...line }),
      scarf,
      // tête : plus grosse pour un bébé
      s('g', { transform: `translate(60 62) scale(${head}) translate(-60 -62)` },
        s('polygon', { points: ear(1), fill: fur, ...line }), s('polygon', { points: ear(-1), fill: fur, ...line }),
        locked ? null : [s('polygon', { points: inner(1), fill: '#3b2a24' }), s('polygon', { points: inner(-1), fill: '#3b2a24' })],
        s('path', { d: 'M29 40 Q33 21 60 19 Q87 21 91 40 Q96 50 85 54 Q74 66 60 68 Q46 66 35 54 Q24 50 29 40 Z', fill: fur, ...line }),
        locked ? s('text', { x: 60, y: 54, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: ink }, '?') : [
          s('path', { d: 'M35 50 Q47 49 54 57 L60 66 L66 57 Q73 49 85 50 Q80 62 60 68 Q40 62 35 50 Z', fill: light }),
          ...[eye(47), eye(73)].flat(),
          s('circle', { cx: 39, cy: 52, r: 4, fill: '#f08a8a', opacity: .55 }), s('circle', { cx: 81, cy: 52, r: 4, fill: '#f08a8a', opacity: .55 }),
          s('ellipse', { cx: 60, cy: 56, rx: 4.2, ry: 3.2, fill: ink }),
          asleep ? null : s('path', { d: 'M55.5 60.5 q4.5 3.5 9 0', fill: 'none', ...line, 'stroke-width': 2 })]),
      asleep ? s('text', { x: 98, y: 8, 'font-size': 15, 'font-weight': 700, fill: ink, 'aria-hidden': 'true' }, 'z', s('tspan', { dx: 3, dy: -8, 'font-size': 11 }, 'z')) : null),
    !locked && st === 4 ? [star(18, 10, 12), star(104, 8, 6), star(112, 30, 4)] : null);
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
