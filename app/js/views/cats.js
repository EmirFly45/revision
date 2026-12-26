// Le monde de Lina : Calinette qui l'accompagne, ses chats et son écurie.
// Même place que les renards de Mehdi (accueil, séries, bilan, suivi du parent), mais en français et sans maladie.
import { h, s, add, btn, plural } from '../core/ui.js';
import { list, device } from '../core/store.js';
import { speak, isMuted } from '../learn/voice.js';
import { COLLECTION, CALINETTE, TREAT, treats, collection, adoptedBetween } from '../core/cats.js';
import { C, GO, YES, SOFT, PURR, welcome, rowLine } from '../content/cat-lines.js';
import { DAY } from '../core/score.js';

const INK = '#12304a', line = { stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
const isParent = () => device.get('role') === 'parent';
const pick = (l, n) => l[n % l.length];

/** Chat assis, vu de face. Rayures, taches, masque du siamois ou poils longs selon la race. */
export function catSvg(c, { locked = false, label = null } = {}) {
  const grey = '#c9e3f4', fur = locked ? grey : c.fur, light = locked ? grey : c.light ?? c.fur, dark = c.points ? c.patch : c.stripe;
  const ear = dir => `${60 - 27 * dir},34 ${60 - (c.bare ? 24 : 21) * dir},${c.bare ? 4 : 10} ${60 - 9 * dir},24`;
  const innerEar = dir => `${60 - 24 * dir},30 ${60 - 21 * dir},${c.bare ? 10 : 15} ${60 - 13 * dir},25`;
  const eye = x => [s('ellipse', { cx: x, cy: 44, rx: 5.4, ry: 5.8, fill: c.eyes, stroke: INK, 'stroke-width': 1.6 }), s('ellipse', { cx: x, cy: 44, rx: 1.7, ry: 4.6, fill: INK }), s('circle', { cx: x + 1.8, cy: 41.8, r: 1.4, fill: '#fff' })];
  const fluff = c.fluffy && !locked ? s('path', { d: 'M31 50 l-7 3 l6 3 l-5 5 l8 0 M89 50 l7 3 l-6 3 l5 5 l-8 0', fill: 'none', ...line, 'stroke-width': 2 }) : null;
  return s('svg', { viewBox: '0 -14 120 134', class: `fox pet ${locked ? 'locked' : ''}`, role: 'img', 'aria-label': label ?? (locked ? 'Animal encore caché' : c.name) },
    s('ellipse', { cx: 62, cy: 115, rx: 32, ry: 4, fill: INK, opacity: .12 }),
    // queue qui s'enroule
    s('path', { d: 'M78 108 C100 108 108 92 104 78 C101 70 94 72 96 80 C99 92 92 100 76 100 Z', fill: c.points && !locked ? dark : fur, ...line }),
    // corps, ventre clair, pattes
    s('path', { d: `M60 56 C${c.fluffy ? 84 : 79} 56 ${c.fluffy ? 88 : 84} 80 82 98 C81 108 72 113 60 113 C48 113 39 108 38 98 C${c.fluffy ? 32 : 36} 80 ${c.fluffy ? 36 : 41} 56 60 56 Z`, fill: fur, ...line }),
    locked ? null : s('path', { d: 'M60 64 C70 66 72 86 66 102 L60 108 L54 102 C48 86 50 66 60 64 Z', fill: light }),
    !locked && c.stripe ? s('path', { d: 'M42 74 q6 2 8 0 M40 84 q7 2 9 0 M78 74 q-6 2 -8 0 M80 84 q-7 2 -9 0', fill: 'none', stroke: dark, 'stroke-width': 3, 'stroke-linecap': 'round' }) : null,
    !locked && c.patch && !c.points ? s('path', { d: 'M70 62 C82 64 84 80 80 90 C74 84 70 74 70 62 Z', fill: c.patch }) : null,
    s('ellipse', { cx: 49, cy: 110, rx: 8, ry: 5, fill: c.points && !locked ? dark : light, ...line }),
    s('ellipse', { cx: 71, cy: 110, rx: 8, ry: 5, fill: c.points && !locked ? dark : light, ...line }),
    // tête
    s('polygon', { points: ear(1), fill: c.points && !locked ? dark : fur, ...line }), s('polygon', { points: ear(-1), fill: c.points && !locked ? dark : fur, ...line }),
    locked ? null : [s('polygon', { points: innerEar(1), fill: '#f2a7c3' }), s('polygon', { points: innerEar(-1), fill: '#f2a7c3' })],
    s('ellipse', { cx: 60, cy: 45, rx: 31, ry: 25, fill: fur, ...line }),
    fluff,
    locked ? s('text', { x: 60, y: 54, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: INK }, '?') : [
      c.stripe ? s('path', { d: 'M54 24 l2 8 M60 22 l0 9 M66 24 l-2 8', fill: 'none', stroke: dark, 'stroke-width': 3, 'stroke-linecap': 'round' }) : null,
      c.patch && !c.points ? s('path', { d: 'M33 36 C36 24 50 21 54 24 C50 32 42 40 33 42 Z', fill: c.patch }) : null,
      c.points ? s('ellipse', { cx: 60, cy: 53, rx: 14, ry: 11, fill: dark, opacity: .85 }) : null,
      s('ellipse', { cx: 60, cy: 55, rx: 12, ry: 8.5, fill: light, opacity: c.points ? 0 : 1 }),
      ...eye(48), ...eye(72),
      s('circle', { cx: 39, cy: 53, r: 4, fill: '#f08aa8', opacity: .5 }), s('circle', { cx: 81, cy: 53, r: 4, fill: '#f08aa8', opacity: .5 }),
      s('path', { d: 'M56.5 51.5 h7 l-3.5 4 Z', fill: '#e2748f', stroke: INK, 'stroke-width': 1.4, 'stroke-linejoin': 'round' }),
      s('path', { class: 'smile', d: 'M60 55.5 q-2.5 3.5 -5 1 M60 55.5 q2.5 3.5 5 1', fill: 'none', ...line, 'stroke-width': 1.8 }),
      s('ellipse', { class: 'mouth-open', cx: 60, cy: 59, rx: 3.2, ry: 3, fill: '#a23d5a', stroke: INK, 'stroke-width': 1.4 }),
      s('path', { d: 'M44 55 l-14 -2 M44 58 l-14 3 M76 55 l14 -2 M76 58 l14 3', stroke: INK, 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: .7 }),
    ]);
}

/** Cheval debout, de profil, la tête à gauche. Liste blanche, taches de l'appaloosa ou crinière longue du frison. */
export function horseSvg(c, { locked = false, label = null } = {}) {
  const grey = '#c9e3f4', coat = locked ? grey : c.coat, mane = locked ? grey : c.mane, hoof = locked ? grey : '#3b2a24';
  const k = c.small ? .86 : 1;
  return s('svg', { viewBox: '0 -14 120 134', class: `fox pet horse ${locked ? 'locked' : ''}`, role: 'img', 'aria-label': label ?? (locked ? 'Animal encore caché' : c.name) },
    s('ellipse', { cx: 64, cy: 115, rx: 40 * k, ry: 4, fill: INK, opacity: .12 }),
    s('g', { transform: `translate(64 114) scale(${k}) translate(-64 -114)` },
      // queue
      s('path', { d: c.long ? 'M94 66 C108 70 112 92 106 110 C100 100 96 86 92 72 Z' : 'M94 66 C106 70 108 88 104 102 C98 94 95 82 91 72 Z', fill: mane, ...line }),
      // pattes
      ...[44, 54, 78, 88].map(x => [s('rect', { x, y: 84, width: 8, height: 26, rx: 3, fill: coat, ...line }), s('rect', { x: x - .5, y: 106, width: 9, height: 6, rx: 2, fill: hoof, stroke: INK, 'stroke-width': 2 })]),
      // corps et cou
      s('ellipse', { cx: 68, cy: 74, rx: 30, ry: 17, fill: coat, ...line }),
      s('path', { d: 'M42 78 L28 42 L50 28 L66 64 Z', fill: coat, ...line }),
      !locked && c.spots ? [[78, 66], [86, 74], [72, 78], [90, 64], [80, 82]].map(([x, y]) => s('circle', { cx: x, cy: y, r: 2.8, fill: c.spots })) : null,
      // tête
      s('path', { d: 'M10 30 Q24 15 43 25 L51 36 Q43 53 17 57 Q3 55 4 44 Q5 34 10 30 Z', fill: coat, ...line }),
      s('polygon', { points: '35,24 39,8 46,26', fill: coat, ...line }),
      // crinière et toupet
      s('path', { d: c.long ? 'M41 20 Q62 24 70 68 L58 70 Q50 44 36 30 Z' : 'M41 21 Q58 26 66 62 L58 64 Q50 42 37 29 Z', fill: mane, ...line }),
      s('path', { d: 'M36 22 Q27 21 25 31 Q31 28 38 28 Z', fill: mane, ...line, 'stroke-width': 1.8 }),
      locked ? s('text', { x: 66, y: 82, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: INK }, '?') : [
        c.blaze ? s('path', { d: 'M22 30 Q17 40 10 46 Q14 49 19 45 Q24 38 26 30 Z', fill: '#ffffff' }) : null,
        /^#[0-3]/.test(c.coat) ? s('ellipse', { cx: 30, cy: 34, rx: 5, ry: 5.6, fill: '#fff' }) : null, // œil visible sur un cheval noir
        s('ellipse', { cx: 30, cy: 34, rx: 3.6, ry: 4.2, fill: INK }), s('circle', { cx: 31.3, cy: 32.5, r: 1.3, fill: '#fff' }),
        s('circle', { cx: 28, cy: 44, r: 4, fill: '#f08aa8', opacity: .45 }),
        s('ellipse', { cx: 9, cy: 45, rx: 1.8, ry: 1.3, fill: INK }),
        s('path', { class: 'smile', d: 'M8 51 q5 3.5 10 1', fill: 'none', ...line, 'stroke-width': 1.8 }),
        s('ellipse', { class: 'mouth-open', cx: 13, cy: 52, rx: 3, ry: 2.4, fill: '#a23d5a', stroke: INK, 'stroke-width': 1.3 }),
      ]));
}
export const petSvg = (a, o) => a.kind === 'cheval' ? horseSvg(a, o) : catSvg(a, o);

// ---------- Ce que Lina a gagné ----------
const totalNow = () => treats(list('attempt'));
/** Le chat que Lina a choisi pour l'accompagner (parmi ses chats adoptés) ; Calinette au début. */
const BUDDY = 'compagnon-lina';
export const buddyPet = () => { const a = COLLECTION.find(x => x.id === device.get(BUDDY) && x.kind === 'chat'); return a && totalNow() >= a.need ? a : CALINETTE; };
export const buddyName = () => buddyPet().name;
const treatOf = next => TREAT[next?.kind ?? 'chat'];
const goal = col => col.next ? `Encore ${plural(col.toNext, treatOf(col.next).one, treatOf(col.next).many)} ${treatOf(col.next).emoji} pour adopter ${col.next.name.replace(/^Le /, 'le ').replace(/^L’/, 'l’')}.` : C.all;

/** Petite phrase après une bonne réponse. */
export function linaGain() {
  const next = collection(totalNow()).next;
  return h('p', { class: 'gain' }, next ? `+1 ${treatOf(next).emoji} ${treatOf(next).one} pour ${next.name.replace(/^Le /, 'le ').replace(/^L’/, 'l’')}` : '+1 💗 pour ta collection');
}

// ---------- Calinette parle ----------
const voiceOn = () => device.get('foxVoice') !== false;
function talk(pic, text, { manual = false, slow = false, silent = false, after = null } = {}) {
  if (!pic) return after?.();
  pic.classList.remove('talking'); void pic.offsetWidth; pic.classList.add('talking');
  const guess = setTimeout(() => pic.classList.remove('talking'), Math.min(7000, 700 + text.split(' ').length * (slow ? 520 : 330)));
  if (!manual && (silent || !voiceOn() || isMuted())) return after?.();
  const me = (pic.talkTurn = (pic.talkTurn ?? 0) + 1);
  speak(text, 'fr-FR', slow, ok => { if (me === pic.talkTurn && ok) { clearTimeout(guess); pic.classList.remove('talking'); after?.(); } });
}
function bubble(pic) {
  const node = h('div', { class: 'bubble', 'aria-live': 'polite' });
  const say = (text, extra = null, { auto = false, after = null } = {}) => {
    const ear = h('button', { type: 'button', class: 'chip tiny', 'aria-label': 'Écouter Calinette', onclick: () => talk(pic, text, { manual: true }) }, '🔊');
    const slow = h('button', { type: 'button', class: 'chip tiny', 'aria-label': 'Écouter Calinette lentement', onclick: () => talk(pic, text, { manual: true, slow: true }) }, '🐢');
    node.replaceChildren(h('span', {}, text), extra ? h('span', { class: 'bubble-extra' }, extra) : '', h('span', { class: 'bubble-tools' }, ear, slow));
    talk(pic, text, { silent: !auto, after });
  };
  return { node, say };
}

/** Calinette se tient au-dessus de chaque question : elle encourage, saute de joie, et ne tombe jamais malade. */
export function linaCompanion(active = true) {
  const pic = h('div', { class: 'buddy-fox' }, catSvg(buddyPet())), b = bubble(pic), node = h('div', { class: 'buddy' }, pic, b.node);
  let row = 0, k = 0, auto = false, then = null;
  const play = cls => { pic.classList.remove('hop', 'tilt'); void pic.offsetWidth; pic.classList.add(cls); };
  const say = (text, extra = null) => { const after = then; then = null; b.say(text, extra, { auto, after }); };
  return {
    node, cured: 0,
    /** Calinette lit la question elle-même : même voix que ses encouragements, et sa bouche bouge. */
    read(text) { talk(pic, text); },
    start(i, n, retry, item = null, after = null) {
      k++; auto = !item?.audio; then = after;
      if (i === 0) return say(C.hello);
      if (i === n - 1) return say(C.last);
      if (i === Math.floor(n / 2)) return say(C.half);
      say(pick(GO, k));
    },
    answer(ok) {
      k++; auto = true;
      if (ok === null) { play('hop'); return say(C.saved); }
      if (!ok) { row = 0; play('tilt'); return say(pick(SOFT, k)); }
      row++; play('hop');
      if (active) { const t = treatOf(collection(totalNow()).next), f = h('span', { class: 'fly', 'aria-hidden': 'true' }, t.emoji); node.append(f); f.addEventListener('animationend', () => f.remove()); }
      say(rowLine(row) ?? pick(YES, k));
    },
  };
}

/** Bilan de la série : les friandises gagnées, et un nouvel animal quand il est adopté. */
export function linaHarvest(gained) {
  const n = gained?.length ?? 0;
  if (!n) return null;
  const after = totalNow(), news = isParent() ? [] : adoptedBetween(after - n, after), col = collection(after);
  const star = news.at(-1) ?? buddyPet(), pic = h('div', { class: `fox-stage small ${news.length ? 'evolve' : 'happy'}` }, petSvg(star));
  const b = bubble(pic);
  const box = h('div', { class: 'harvest' }, pic,
    h('p', {}, `Tu as gagné ${plural(n, 'friandise', 'friandises')} pour ta collection.`),
    news.length ? h('p', { class: 'big-news' }, news.map(a => `🎉 ${a.name} arrive dans ta collection !`).join(' ')) : null,
    news.length ? b.node : null,
    h('p', { class: 'hint' }, goal(col)),
    h('a', { class: 'btn soft small', href: '#/renards' }, '🐾 Voir mes animaux'));
  if (news.length) b.say(welcome(news.at(-1)), null, { auto: true });
  return box;
}

/** Carte de l'accueil. */
export function linaCard() {
  const col = collection(totalNow());
  return h('a', { class: 'card foxcard', href: '#/renards' }, catSvg(buddyPet()),
    h('span', {}, h('strong', {}, '🐾 Mes animaux'), h('small', {}, `${plural(col.owned.length, 'animal adopté', 'animaux adoptés')}. ${goal(col)}`)));
}

/** La page des animaux : Calinette à câliner, puis les chats et l'écurie. */
export function linaView(root) {
  const total = totalNow(), col = collection(total), me = buddyPet(), pic = h('div', { class: 'fox-stage' }, catSvg(me)), b = bubble(pic);
  let k = 0;
  b.say('Coucou Lina ! Tu me fais un câlin ?');
  const them = n => n.replace(/^(Le |L’)/, m => m === 'Le ' ? 'le ' : 'l’');
  add(root, h('h1', {}, '🐾 Mes animaux'),
    h('section', { class: 'card lina-home' }, pic, b.node, h('p', { class: 'hint' }, `${me.name} t’accompagne dans les exercices. Tu peux choisir un autre chat adopté plus bas.`), btn(`💗 Faire un câlin à ${them(me.name)}`, () => { pic.classList.remove('happy'); void pic.offsetWidth; pic.classList.add('happy'); b.say(pick(PURR, k++), null, { auto: true }); }, 'soft')),
    h('section', { class: 'card' }, h('h2', {}, col.next ? `Prochain animal : ${col.next.name}` : 'Toute la collection est là !'),
      col.next ? h('div', { class: 'progress' }, h('div', { class: 'track', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(col.next.need - col.from), 'aria-valuenow': String(total - col.from), 'aria-label': `Friandises pour ${col.next.name}` }, h('div', { class: 'fill', style: `width:${100 * (total - col.from) / (col.next.need - col.from)}%` })), h('span', {}, goal(col))) : h('p', {}, C.all),
      h('p', { class: 'hint' }, 'Chaque bonne réponse rapporte une friandise, même au deuxième essai. Il n’y a pas de chrono, et tes animaux ne perdent jamais rien.')));
  const grid = (title, kind) => h('section', { class: 'card' }, h('h2', {}, title), h('ul', { class: 'zoo' }, COLLECTION.filter(a => a.kind === kind).map(a => {
    const own = total >= a.need;
    const chosen = a.id === me.id, choose = own && a.kind === 'chat' && !chosen
      ? h('button', { type: 'button', class: 'chip tiny', onclick: () => { device.set(BUDDY, a.id); root.replaceChildren(); linaView(root); scrollTo(0, 0); } }, '🐾 Choisir') : null;
    return h('li', { class: own ? 'own' : 'later' }, petSvg(a, { locked: !own, label: own ? a.name : `${a.name}, pas encore adopté` }), h('strong', {}, a.name),
      h('small', {}, chosen ? '⭐ Avec toi dans les exercices' : own ? (a.id === 'calinette' ? 'Ta chatte' : 'Adopté') : `${a.need} ${TREAT[a.kind].emoji}`), choose);
  })));
  add(root, grid('😺 Mes chats', 'chat'), grid('🐴 Mon écurie', 'cheval'));
}

/** Pour le parent : ce que la collection apporte, sans compter les essais faits sur son téléphone. */
export function linaParent() {
  const a = list('attempt').filter(x => x.correct), now = Date.now(), midnight = new Date(); midnight.setHours(0, 0, 0, 0);
  const col = collection(a.length);
  return h('section', { class: 'card' }, h('h2', {}, '🐾 Univers de Calinette (motivation)'),
    h('p', {}, 'Chaque bonne réponse rapporte une friandise, même au deuxième essai. Les friandises font adopter des chats et des chevaux. Il n’y a ni minuteur ni punition, et aucun animal ne tombe malade.'),
    h('div', { class: 'tiles-stat' }, ...[['Friandises depuis le début', a.length], ['Ces 7 derniers jours', a.filter(x => x.at > now - 7 * DAY).length], ['Aujourd’hui', a.filter(x => x.at >= midnight.getTime()).length], ['Animaux adoptés', col.owned.length]]
      .map(([l, v]) => h('div', { class: 'stat' }, h('span', {}, l), h('strong', {}, String(v))))),
    h('p', {}, `Adoptés : ${col.owned.map(x => x.name).join(', ')}.`), h('p', {}, goal(col)));
}
