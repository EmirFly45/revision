// Écrans de l'univers des renards : la tanière de l'élève, le petit rappel de l'accueil et le suivi du parent.
import { h, s, add, btn, bar, accordion, plural, toast } from '../core/ui.js';
import { nickOf, injuryOf, chapters, GOAL, TODAY } from '../content/fox-life.js';
import { list, get, save, device } from '../core/store.js';
import { speak, isMuted, hasVoice, listen, listenMini } from '../learn/voice.js';
import { recording } from '../learn/recorded.js';
import { STAGE_EN, SICK_EN, YUM, SOFT, GO, AR_WORDS, L, GUIDE_EN, spoken, rowLine, curedLine } from '../content/fox-lines.js';
export { STAGE_EN, AR_WORDS };
import { frenchToggle } from '../learn/exercises.js';
import { refugeCard, nextGame } from './games.js';
import { FOODS, STAGES, GROWN, SPECIES, harvest, basket, fedTotal, village, changes, toHeal, sickLevel, HEALTH, healed } from '../core/foxes.js';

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
export function foxSvg(fox, { locked = false, sick = 0, awake = false } = {}) {
  const st = locked ? 2 : fox.stage, ink = '#14263a', line = { stroke: ink, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  const fur = locked ? '#c3d0dc' : fox.fur, light = locked ? '#c3d0dc' : fox.light, paw = locked ? '#c3d0dc' : fox.paw ?? '#3b2a24';
  const k = [.66, .76, .86, .94, 1][st], head = [1.2, 1.12, 1.04, 1, 1][st], e = fox.ears ?? 1, asleep = !locked && st === 0 && !awake && !sick;
  const tip = 30 - 24 * e;
  const ear = dir => `${60 - 30 * dir},34 ${60 - 14 * dir},24 ${60 - 32 * dir},${tip}`;
  const inner = dir => `${60 - 27 * dir},31 ${60 - 18 * dir},25.5 ${60 - 30.5 * dir},${tip + 9 * e}`;
  // malade : les yeux sont à moitié fermés
  const eye = x => asleep ? s('path', { d: `M${x - 5} 45 q5 4.5 10 0`, fill: 'none', ...line })
    : sick === 2 ? [s('ellipse', { cx: x, cy: 45.5, rx: 4.4, ry: 3.6, fill: ink }), s('path', { d: `M${x - 6} 43 q6 -3 12 0`, fill: 'none', ...line })]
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
          asleep || sick === 2 ? null : s('path', { class: 'smile', d: 'M55.5 60.5 q4.5 3.5 9 0', fill: 'none', ...line, 'stroke-width': 2 }),
          // bouche ouverte : visible seulement quand le renard parle (classe « talking » autour du dessin)
          asleep ? null : s('ellipse', { class: 'mouth-open', cx: 60, cy: 62.5, rx: 3.6, ry: 3.4, fill: '#7a2e2e', stroke: ink, 'stroke-width': 1.5 }),
          // petit bobo : un pansement sur la joue ; blessé : un pansement et une poche de glace sur la tête
          sick ? s('g', { transform: 'rotate(-28 40 50)' }, s('rect', { x: 31, y: 46.5, width: 18, height: 7, rx: 3.5, fill: '#f6cf9f', stroke: ink, 'stroke-width': 1.4 }), s('rect', { x: 37.5, y: 47.5, width: 5, height: 5, rx: 1, fill: '#e9b47c' })) : null,
          ...(sick === 2 ? [
            s('rect', { x: 44, y: 14, width: 30, height: 12, rx: 6, fill: '#9fd3f5', ...line, 'stroke-width': 2, transform: 'rotate(-8 59 20)' })] : [])]),
      asleep ? s('text', { x: 98, y: 8, 'font-size': 15, 'font-weight': 700, fill: ink, 'aria-hidden': 'true' }, 'z', s('tspan', { dx: 3, dy: -8, 'font-size': 11 }, 'z')) : null),
    !locked && st === 4 ? [star(18, 10, 12), star(104, 8, 6), star(112, 30, 4)] : null);
}

const growBar = fox => fox.next
  ? h('div', { class: 'progress' }, h('div', { class: 'track', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(fox.next.need), 'aria-valuenow': String(fox.food), 'aria-label': `Nourriture de ${fox.name}` }, h('div', { class: 'fill', style: `width:${100 * fox.food / fox.next.need}%` })),
    h('span', {}, `Encore ${plural(fox.toNext, 'aliment', 'aliments')} pour devenir ${fox.next.name}.`))
  : h('p', { class: 'feedback yes' }, `🌟 ${fox.name} est un Renard étoilé. Il a fini de grandir !`);


/** Le chemin du renard : les 5 stades, celui d'aujourd'hui en avant, avec la nourriture qu'il faut pour chacun. */
export function journey(fox) {
  return h('ol', { class: 'journey', 'aria-label': 'Les 5 stades du renard' }, STAGES.map((st, i) => h('li', { class: i < fox.stage ? 'done' : i === fox.stage ? 'now' : 'later' },
    h('span', { class: 'j-fox' }, foxSvg({ ...fox, stage: i, stageName: st.name }, { awake: true })),
    h('small', {}, i < fox.stage ? '✅' : i === fox.stage ? '⭐ ' + (fox.food ?? 0) : `🍽️ ${st.need}`), h('span', { class: 'sr' }, st.name))));
}

/** Petite phrase après une bonne réponse. */
export const gainLine = food => h('p', { class: 'gain' }, `+1 ${food.emoji} ${food.one} pour tes renards`);

/** Ce qui est encore à soigner, d'après les réponses enregistrées. */
export const health = () => { const sick = toHeal(list('attempt')), n = sick.length; return { n, level: sickLevel(n), seed: n ? Math.min(...sick.map(a => a.at)) : 0 }; };
export const current = () => village(fedTotal(fedOf())).at(-1);

/** Donne tout le panier au renard du moment. Renvoie ce qui a changé (renard qui grandit, renard qui arrive). */
export async function feed() {
  const h0 = harvest(list('attempt')), before = fedTotal(fedOf()), now = { ...h0.by };
  await save('renards', ID, { fed: now, at: Date.now() });
  return changes(before, fedTotal(now));
}
const newsLine = n => n.kind === 'grow' ? `🎉 ${n.fox.name} a grandi : c’est maintenant un ${n.fox.stageName} !` : `🎁 Un nouveau renardeau arrive dans ta tanière : ${n.fox.name} !`;

/**
 * Bilan de la série : la récolte, les renards soignés, et le repas donné tout de suite au renard.
 * Quand il grandit, l'ancien et le nouveau dessin s'affichent l'un après l'autre.
 */
export function harvestNote(gained, cured = 0) {
  if (!gained?.length && !cured) return null;
  const by = {}; for (const f of gained ?? []) by[f.skill] = (by[f.skill] ?? 0) + 1;
  const fox = current(), hl = health(), pic = h('div', { class: 'fox-stage small' }, foxSvg(fox, { sick: hl.level, awake: true }));
  const box = h('div', { class: 'harvest' }, pic,
    gained?.length ? h('p', {}, `🧺 Tu as récolté : ${foods(by)}.`) : null,
    cured ? (() => { const b = englishBubble(pic); b.say([curedLine(cured, arabicOn())], [`Tu m’as soigné : ${plural(cured, 'question réussie', 'questions réussies')} après une erreur. Merci, docteur !`, thanksFr()], { auto: true }); return b.node; })() : null);
  if (isParent() || !basket(harvest(list('attempt')), fedOf()).total) return add(box, h('a', { class: 'btn soft small', href: '#/renards' }, '🦊 Voir mes renards'));
  const give = btn(`🍽️ Donner à manger à ${fox.name}`, async () => {
    give.disabled = true;
    const news = await feed(), after = current(), grew = news.length > 0;
    pic.replaceChildren(foxSvg(after, { sick: hl.level, awake: true }));
    pic.classList.remove('happy', 'evolve'); void pic.offsetWidth; pic.classList.add(grew ? 'evolve' : 'happy');
    give.replaceWith(h('div', { 'aria-live': 'polite' }, h('p', { class: grew ? 'big-news' : '' }, grew ? news.map(newsLine).join(' ') : ''), (() => { const b = englishBubble(pic); grew ? (news.some(n => n.kind !== 'grow') ? b.say([L.newFox(after.en, nickOf(after))], [`Un nouveau renardeau est arrivé : ${nickOf(after)}, ${after.name.toLowerCase()} !`], { auto: true })
        : b.say([L.grew(after.stage)], [`Regarde ! J’ai grandi. Je suis maintenant un ${after.stageName} !`], { auto: true })) : meal(b, [L.delicious(arabicOn())], [`Miam ! ${fox.name} a bien mangé. Merci !`]); return b.node; })(),
      after.next ? h('p', { class: 'hint' }, `Encore ${plural(after.toNext, 'aliment', 'aliments')} pour devenir ${after.next.name}.`) : null,
      h('a', { class: 'btn soft small', href: '#/renards' }, '🦊 Voir ma tanière')));
  }, 'big-btn');
  return add(box, give);
}

/** Bilan du jour sur l'accueil : l'état de chaque renard et ce qu'il faut faire pour lui aujourd'hui. Anglais d'abord. */
export function foxReport() {
  if (isParent()) return null;
  const box = h('section', { class: 'card fox-report foxcard', 'aria-label': 'Mes renards aujourd’hui' });
  const draw = (news = []) => {
    const fed = fedOf(), foxes = village(fedTotal(fed)), cur = foxes.at(-1), hl = health(), b = basket(harvest(list('attempt')), fed), nick = nickOf(cur);
    const lines = [hl.level ? TODAY.hurt(nick) : null, b.total ? TODAY.hungry(nick) : null].filter(Boolean);
    if (!lines.length) lines.push(nextGame() ? TODAY.wants(nick) : TODAY.happy(nick));
    const pic = h('div', { class: 'buddy-fox' }, foxSvg(cur, { sick: hl.level, awake: true })), bubble = englishBubble(pic);
    bubble.say(lines.slice(0, 2).map(l => l[0]), lines.slice(0, 2).map(l => l[1]));
    const g = nextGame();
    const actions = [
      hl.level ? h('a', { class: 'btn big-btn', href: '#/soigner' }, `🩹 Heal ${nick}`, h('small', {}, ' · Soigner')) : null,
      b.total ? btn(`🍽️ Feed ${nick} · Donner à manger`, async () => { const n = await feed(); draw(n); }, hl.level ? 'soft' : 'big-btn') : null,
      !hl.level && !b.total && g ? h('a', { class: 'btn soft', href: `#/epreuve/${g.id}` }, `🎮 Play ${g.en}`, h('small', {}, ' · Jouer')) : null,
    ].filter(Boolean);
    const older = foxes.slice(0, -1).reverse().slice(0, 4);
    const state = hl.level && b.total ? '🩹🍽️' : hl.level ? '🩹' : b.total ? '🍽️' : '💚';
    box.replaceChildren();
    add(box, h('h2', { lang: 'en' }, '🦊 My foxes today', h('small', {}, ' · Mes renards aujourd’hui')),
      news.length ? h('p', { class: 'big-news', 'aria-live': 'polite' }, news.map(newsLine).join(' ')) : null,
      h('div', { class: 'buddy' }, pic, bubble.node),
      h('ul', { class: 'fox-rows' },
        h('li', {}, h('span', { class: 'mini-fox', 'aria-hidden': 'true' }, foxSvg(cur, { sick: hl.level })), h('span', {}, h('strong', {}, nick), h('small', {}, ` ${cur.name.toLowerCase()}, ${cur.stageName.toLowerCase()}`)), h('span', { class: 'fox-state', 'aria-label': lines.map(l => l[1]).join(' ') }, state)),
        older.map(f => h('li', {}, h('span', { class: 'mini-fox', 'aria-hidden': 'true' }, foxSvg(f)), h('span', {}, h('strong', {}, nickOf(f)), h('small', {}, ` ${f.name.toLowerCase()}`)), h('span', { class: 'fox-state', lang: 'en' }, '⭐ Star Fox'))),
        foxes.length > 5 ? h('li', { class: 'hint' }, `+ ${foxes.length - 5} renards étoilés dans ta tanière`) : null),
      h('div', { class: 'fox-actions' }, actions),
      guideSeen() ? null : h('a', { class: 'btn soft', href: '#/renards' }, '🎓 How to play', h('small', {}, ' · Touche ici pour découvrir comment jouer avec ton renard')),
      h('a', { class: 'linkish', href: '#/renards' }, 'See all my foxes · Voir tous mes renards'));
  };
  draw();
  return box;
}

/** Carte de l'accueil. */
export function foxCard() {
  const h0 = harvest(list('attempt')), fed = fedOf(), b = basket(h0, fed), fox = village(fedTotal(fed)).at(-1), hl = health();
  return h('a', { class: 'card foxcard', href: '#/renards' }, foxSvg(fox, { sick: hl.level }),
    h('span', {}, h('strong', {}, '🦊 Mes renards'),
      h('small', {}, !guideSeen() && !isParent() ? 'Touche ici pour découvrir comment jouer avec ton renard 🎓' : hl.level ? `${nickOf(fox)} s’est fait mal ${hl.level === 1 ? '🩹' : '🤕'}. Réussis les questions à revoir pour le soigner.`
        : b.total ? `Tu as ${plural(b.total, 'aliment', 'aliments')} à donner à ${fox.name}.` : `${nickOf(fox)} (${fox.stageName.toLowerCase()}). Chaque bonne réponse rapporte à manger.`)));
}

// ---------- Le renard qui accompagne chaque série ----------
// Le renard parle anglais, en phrases courtes. Le français reste à un toucher (bouton 🇫🇷 dans la bulle).
const pick = (list, n) => list[n % list.length];

// ---------- Le renard qui parle anglais ----------
const VOICE = 'foxVoice';
export const foxVoiceOn = () => device.get(VOICE) !== false;
export const setFoxVoice = on => device.set(VOICE, !!on);
// ---------- Les mots arabes du renard (en plus de l'anglais) ----------
// Écrits comme on les dit à la maison ; la voix anglaise les lit avec l'orthographe la plus proche du son.
const ARABIC = 'foxArabic';
export const arabicOn = () => device.get(ARABIC) !== false;
const READQ = 'lireQuestion';
/** Réglage : la question en anglais est lue toute seule, juste après la phrase du renard. */
export const readQuestionOn = () => device.get(READQ) !== false;
export const setReadQuestion = on => device.set(READQ, !!on);
export const setArabic = on => device.set(ARABIC, !!on);
const thanksFr = () => arabicOn() ? '« Chokran » veut dire merci.' : '';

/**
 * Le repas : « Bismillah » avant de manger, puis « Alhamdoulillah » quand il a fini.
 * Sans les mots arabes, le renard dit seulement la phrase de fin.
 */
function meal(bubble, en, fr) {
  if (!arabicOn()) return bubble.say(en, fr, { auto: true });
  bubble.say([L.bismillah, L.letsEat], ['« Bismillah » : au nom de Dieu. On le dit avant de manger.', 'On mange !'], { auto: true });
  setTimeout(() => { if (bubble.node.isConnected) bubble.say([L.hamd, en[0]], ['« Alhamdoulillah » : louange à Dieu. On le dit quand on a fini de manger.', ...fr], { auto: true }); }, 2600);
}


/**
 * Le renard parle : sa bouche s'ouvre et se ferme, sa tête bouge, et la voix anglaise lit la phrase.
 * Lecture automatique seulement si la voix du renard est activée et le son ouvert ; sinon il « parle » en silence.
 * Un toucher sur 🔊 ou 🐢 lit toujours la phrase.
 */
export function talk(pic, text, { slow = false, manual = false, silent = false, after = null } = {}) {
  if (!pic) return after?.();
  // Une bulle peut avoir deux phrases : chacune a son enregistrement, lues l'une après l'autre.
  const parts = [text].flat().map(spoken).filter(x => /\p{L}/u.test(x)), n = parts.join(' ').split(' ').length;
  pic.classList.remove('talking'); void pic.offsetWidth; pic.classList.add('talking');
  let guess = setTimeout(() => pic.classList.remove('talking'), Math.min(9000, 600 + n * (slow ? 560 : 340)));
  const natural = parts.every(p => recording(p, 'en-GB')); // voix naturelle enregistrée à l'avance
  if (!parts.length || (!manual && (silent || !foxVoiceOn() || isMuted() || (!natural && !hasVoice('en-GB'))))) return after?.();
  const me = (pic.talkTurn = (pic.talkTurn ?? 0) + 1);
  const next = i => speak(parts[i], 'en-GB', slow, ok => {
    if (me !== pic.talkTurn) return;
    if (ok && i + 1 < parts.length) return next(i + 1);
    // Voix lue jusqu'au bout : la bouche s'arrête avec elle. Voix interrompue ou absente : la bouche finit son temps prévu.
    if (ok) { clearTimeout(guess); pic.classList.remove('talking'); after?.(); }
  });
  next(0);
}

/** L'écriture arabe, de droite à gauche, entre parenthèses : Mehdi voit que c'est un mot arabe. */
const arabicScript = ar => h('span', { class: 'arabic', lang: 'ar', dir: 'rtl' }, `(${ar})`);
/** Ajoute l'écriture arabe après chaque mot arabe d'une phrase (affichage seulement : la voix lit la phrase sans elle). */
export function withArabic(text) {
  if (!arabicOn() || !text) return text;
  const re = new RegExp(`(${AR_WORDS.map(w => w.word).join('|')})`, 'g');
  return text.split(re).map((p, i) => i % 2 ? [p, ' ', arabicScript(AR_WORDS.find(w => w.word === p).ar)] : p);
}

/** Bulle en anglais : 🔊 réécouter, 🐢 lentement, 🇫🇷 traduction cachée. pic : le dessin qui « parle ». */
export function englishBubble(pic = null) {
  const node = h('div', { class: 'bubble', 'aria-live': 'polite' });
  const say = (en, fr, { auto = false, after = null } = {}) => {
    const text = [en[0], en[1] && !/^\+1 /.test(en[1]) ? en[1] : null].filter(Boolean);
    const frLine = h('span', { class: 'bubble-fr', hidden: true }, withArabic(fr.filter(Boolean).join(' ')));
    const flag = h('button', { type: 'button', class: 'chip tiny', 'aria-label': 'Traduire en français', 'aria-expanded': 'false', onclick: () => { frLine.hidden = !frLine.hidden; flag.setAttribute('aria-expanded', String(!frLine.hidden)); } }, '🇫🇷');
    const ear = h('button', { type: 'button', class: 'chip tiny', 'aria-label': 'Écouter le renard', onclick: () => talk(pic, text, { manual: true }) }, '🔊');
    const slow = h('button', { type: 'button', class: 'chip tiny', 'aria-label': 'Écouter le renard lentement', onclick: () => talk(pic, text, { manual: true, slow: true }) }, '🐢');
    node.replaceChildren(h('span', { lang: 'en' }, withArabic(en[0])), en[1] ? h('span', { class: 'bubble-extra', lang: 'en' }, withArabic(en[1])) : '', h('span', { class: 'bubble-tools' }, ear, slow, flag), frLine);
    if (pic) talk(pic, text, { silent: !auto, after }); // la bouche bouge aussi quand le renard parle en silence
    else after?.();
  };
  return { node, say };
}

/**
 * Le renard du moment se tient au-dessus de chaque question. Il saute de joie et mange après une bonne réponse,
 * penche doucement la tête après une erreur, et encourage tout au long de la série.
 * active = false sur le téléphone du parent : le renard réagit, mais rien n'est compté.
 */
export function companion(active = true) {
  const sick = new Set(active ? toHeal(list('attempt')).map(a => a.itemId) : []);
  const fox = current(), pic = h('div', { class: 'buddy-fox' }), bubble = englishBubble(pic);
  const node = h('div', { class: 'buddy' }, pic, bubble.node);
  let row = 0, cured = 0, k = 0;
  const draw = () => pic.replaceChildren(foxSvg(fox, { sick: sickLevel(sick.size), awake: true }));
  const play = cls => { pic.classList.remove('hop', 'tilt', 'heal'); void pic.offsetWidth; pic.classList.add(cls); };
  let auto = false; // le renard parle à voix haute, sauf avant une question où il faut écouter un mot
  let then = null; // ce qui suit la phrase du renard : la lecture de la question
  const say = (a, b = null) => { const after = then; then = null; bubble.say([a[0], b?.[0]], [a[1], b?.[1]], { auto, after }); };
  draw();
  return {
    node,
    get cured() { return cured; },
    /** Avant chaque question. */
    start(i, n, retry, item = null, after = null) {
      k++; auto = !item?.audio; then = after; // à chaque nouvelle question, le renard parle anglais ; il se tait seulement si la question fait écouter un mot
      const lvl = sickLevel(sick.size);
      if (i === 0) return say([L.hello(fox.en ?? 'fox', nickOf(fox)), `Salut ! Je suis ${nickOf(fox)}, ton ${fox.name.toLowerCase()}. On le fait ensemble !`],
        lvl ? [L.sickHint(lvl), `${HEALTH[lvl]}. Réussis une question manquée pour me soigner.`] : null);
      if (retry && sick.size) return say([L.retry, 'Voici une question à refaire. Réussis-la pour me soigner !']);
      if (i === n - 1) return say([L.last, 'Dernière question ! Tu y es presque.']);
      if (row >= 3) return say([rowLine(row), `${row} bonnes réponses de suite. Bravo !`]);
      if (i === Math.floor(n / 2)) return say([L.half, 'Déjà la moitié. Continue comme ça !']);
      say(pick(GO, k));
    },
    /** Après chaque réponse corrigée (ok vaut null pour une réponse libre). */
    answer(ok, item, food) {
      k++; auto = true;
      if (ok === null) { play('hop'); return say([L.saved, 'Merci ! Ta réponse est gardée.']); }
      if (ok) {
        row++;
        const wasSick = sick.delete(item.id);
        if (wasSick) { cured++; draw(); play('heal'); }
        else play('hop');
        if (food) { const f = h('span', { class: 'fly', 'aria-hidden': 'true' }, food.emoji); node.append(f); f.addEventListener('animationend', () => f.remove()); }
        if (wasSick) return say(sick.size ? [L.better(arabicOn()), `Merci, docteur ! Je vais mieux. ${thanksFr()}`] : [L.allBetter(arabicOn()), arabicOn() ? 'Louange à Dieu, je suis guéri ! Merci, docteur !' : 'Je suis guéri ! Merci, docteur !']);
        return say(arabicOn() && k % 3 === 0 ? [L.chokranYum, 'Merci ! (« Chokran » veut dire merci.) C’était bon.'] : pick(YUM, k), food ? [`+1 ${food.emoji} ${food.en}`, `+1 ${food.one}`] : null);
      }
      row = 0;
      play('tilt');
      if (!active) return say(pick(SOFT, k));
      const first = !sick.has(item.id); sick.add(item.id); draw();
      say(pick(SOFT, k), first ? [L.cold, 'Aïe ! Je me suis fait un peu mal. Réussis cette question plus tard et je guérirai.']
        : [L.comeBack, 'Cette question reviendra. Tu pourras me soigner à ce moment-là.']);
    },
  };
}

/** Santé du renard : une petite histoire de blessure, jamais de punition. En anglais d'abord, l'aide en français ensuite. */
function healthCard(fox) {
  const hl = health(), inj = injuryOf(hl.level, hl.seed), nick = nickOf(fox);
  if (!inj) {
    const help = frenchToggle([`${nick} est en pleine forme ! Quand tu te trompes, ton renard se fait un petit bobo. Réussis la question plus tard : il guérit. Il ne perd jamais rien.`]);
    return h('section', { class: 'card health h0' }, h('h2', { lang: 'en' }, `💚 ${nick} feels great!`),
      h('p', { lang: 'en' }, 'When you make a mistake, your fox gets a little injury. Get the question right later and your fox gets better.'), h('div', { class: 'row tight' }, help.toggle), help.box);
  }
  const pic = h('div', { class: 'buddy-fox' }, foxSvg(fox, { sick: hl.level, awake: true })), b = englishBubble(pic);
  b.say([inj.en], [inj.fr]);
  const day = new Date(); day.setHours(0, 0, 0, 0);
  const today = healed(list('attempt'), day.getTime());
  const help = frenchToggle([`${nick} ${hl.level === 1 ? 's’est fait un petit bobo' : 'est blessé'}. ${plural(hl.n, 'question', 'questions')} à réussir pour le soigner. Chaque bonne réponse est un pansement.`,
    `${nick} ne perd rien : il mange et grandit quand même. Après 7 jours, la blessure guérit toute seule.`]);
  return h('section', { class: `card health h${hl.level}` }, h('h2', { lang: 'en' }, `${inj.icon} ${nick} ${hl.level === 1 ? 'got a little hurt' : 'is hurt'}`),
    h('div', { class: 'buddy' }, pic, b.node),
    h('p', { lang: 'en' }, `Get ${hl.n} ${hl.n > 1 ? 'questions' : 'question'} right to heal ${nick}. Every right answer is a bandage 🩹.`),
    today ? bar(today, today + hl.n, `${today} 🩹 today · ${plural(today, 'pansement posé', 'pansements posés')} aujourd’hui`) : null,
    h('p', { lang: 'en', class: 'hint' }, `${nick} loses nothing. ${nick} still eats and grows. After 7 days, the injury heals on its own.`),
    h('div', { class: 'row tight' }, help.toggle), help.box);
}

/** Le journal du renard : un chapitre par stade, en anglais d'abord, la traduction ensuite. */
function lifeCard(fox) {
  const ch = chapters(fox), nick = nickOf(fox);
  return h('section', { class: 'card life' }, h('h2', { lang: 'en' }, `📖 ${nick}’s life story`),
    h('p', { class: 'hint', lang: 'en' }, `Chapter ${fox.stage + 1} of ${ch.length}. A new chapter opens when ${nick} grows.`),
    ch.map((c, i) => {
      if (i > fox.stage) return h('p', { class: 'locked-ch', lang: 'en' }, `🔒 ${i + 1}. ${c.titleEn}`);
      const help = frenchToggle([`${i + 1}. ${c.title} : ${c.fr}`]);
      return accordion(`${i + 1}. ${c.titleEn}`, [h('p', { lang: 'en' }, c.en), listen(c.en, 'en-GB', 'Listen'), h('div', { class: 'row tight' }, help.toggle), help.box], { emoji: c.icon, open: i === fox.stage });
    }));
}

/** Réglage : le renard lit ses phrases à voix haute (sur ce téléphone). */
export function voiceToggle() {
  const box = h('input', { type: 'checkbox', checked: foxVoiceOn(), onchange: () => { setFoxVoice(box.checked); toast(box.checked ? 'Le renard parle à voix haute.' : 'Le renard parle seulement dans sa bulle.'); } });
  return h('label', { class: 'pick' }, box, h('span', {}, '🦊 Voix du renard', h('small', {}, 'Le renard lit ses phrases en anglais après chaque réponse. Le bouton haut-parleur en haut coupe tous les sons.')));
}
/** Réglage : lire la question en anglais toute seule. */
export function readToggle() {
  const box = h('input', { type: 'checkbox', checked: readQuestionOn(), onchange: () => { setReadQuestion(box.checked); toast(box.checked ? 'La question sera lue toute seule.' : 'Touche « Écouter la question » pour l’entendre.'); } });
  return h('label', { class: 'pick' }, box, h('span', {}, '📖 Lire la question en anglais', h('small', {}, 'Juste après le renard, la question est lue une fois. Les réponses ne sont jamais lues.')));
}

/** Les mots arabes du renard : ce qu'ils veulent dire, avec un bouton pour les entendre, et le réglage. */
export function arabicCard() {
  const box = h('input', { type: 'checkbox', checked: arabicOn(), onchange: () => { setArabic(box.checked); toast(box.checked ? 'Le renard dit ses mots arabes.' : 'Le renard parle seulement anglais.'); } });
  return h('section', { class: 'card' }, h('h2', {}, '🌙 Les mots arabes du renard'),
    h('p', { class: 'hint' }, 'En plus de l’anglais, le renard dit quelques mots en arabe.'),
    h('ul', { class: 'words' }, AR_WORDS.map(w => h('li', {}, h('button', { type: 'button', class: 'chip mini', 'aria-label': `Écouter : ${w.word}`, onclick: () => speak(w.say, 'en-GB') }, '🔊'),
      h('span', {}, h('strong', {}, w.word, ' ', arabicScript(w.ar)), h('small', {}, `${w.fr}. ${w.when}`))))),
    h('label', { class: 'pick' }, box, h('span', {}, 'Le renard dit ses mots arabes')));
}

/** Les règles du jeu, en anglais simple ; le français reste à un toucher. */
/** Le but du jeu, tout en haut de la tanière : en anglais, avec l'écoute, puis l'aide en français. */
export function goalCard() {
  const help = frenchToggle(GOAL.map(g => `${g[0]} ${g[2]}`));
  return h('section', { class: 'card goal-card' }, h('h2', { lang: 'en' }, '🎯 The goal of the game'),
    h('ol', { class: 'goal-steps', lang: 'en' }, GOAL.map(([icon, en]) => h('li', {}, h('span', { 'aria-hidden': 'true' }, icon), h('span', {}, en), listenMini(en, 'en-GB')))),
    h('div', { class: 'row tight' }, help.toggle), help.box);
}

export function rulesCard() {
  const en = [...FOODS.map(f => f.rare ? `${f.emoji} Spell a word right the first time, with no hint: you get a ${f.en}. It counts double!` : `${f.emoji} You get one ${f.en} for each right answer in ${f.enFrom}.`),
    '🍽️ Give your basket to your fox. Your fox eats and grows.',
    `🌟 After ${GROWN} pieces of food, your fox becomes a Star Fox. Then a new baby fox arrives!`,
    '🩹 A mistake gives your fox a little injury. Get the question right later: your fox gets better.',
    '🩺 After 7 days, the injury heals on its own.',
    '💛 Your foxes are never hungry and never lose their food. There is no timer. Take your time!'];
  const fr = [...FOODS.map(f => f.rare ? `${f.emoji} Un ${f.one} quand tu écris un mot juste du premier coup, sans aide. Il compte double !` : `${f.emoji} ${f.art} ${f.one} pour chaque bonne réponse dans ${f.from}.`),
    'Donne ton panier à ton renard : il mange et il grandit.',
    `Après ${GROWN} aliments, il devient un Renard étoilé. Puis un nouveau renardeau arrive !`,
    'Une erreur fait un petit bobo à ton renard. Réussis la question plus tard : il guérit.',
    'Après 7 jours, la blessure guérit toute seule.',
    'Tes renards n’ont jamais faim et ne perdent jamais leur nourriture. Il n’y a pas de minuteur : prends ton temps.'];
  const help = frenchToggle(fr);
  return h('section', { class: 'card' }, h('h2', { lang: 'en' }, '📖 All the rules'),
    h('ul', { class: 'list', lang: 'en' }, en.map(x => h('li', {}, x))), h('div', { class: 'row tight' }, help.toggle), help.box);
}

// ---------- Guide du jeu, pas à pas ----------
// Une idée par écran, une petite animation qui la montre, et le renard qui la dit en anglais.
const demoFox = (stage = 1, o = {}) => foxSvg({ ...SPECIES[0], name: SPECIES[0].name, stage, stageName: STAGES[stage].name }, { awake: true, ...o });
const GUIDE = [
  { en: GUIDE_EN[0], fr: 'Réponds aux questions. Chaque bonne réponse donne à manger à ton renard.',
    demo: () => h('div', { class: 'demo demo-food' }, h('div', { class: 'd-fox' }, demoFox(1)), h('div', { class: 'd-rain', 'aria-hidden': 'true' }, FOODS.filter(f => !f.rare).map((f, i) => h('span', { style: `animation-delay:${i * .35}s` }, f.emoji)))) },
  { en: GUIDE_EN[1], fr: 'Écris un mot juste du premier coup, sans aide : tu gagnes du miel. Le miel compte double !',
    demo: () => h('div', { class: 'demo' }, h('div', { class: 'd-fox' }, demoFox(1)), h('p', { class: 'd-big', 'aria-hidden': 'true' }, '🍯 = 🍓 + 🍓')) },
  { en: GUIDE_EN[2], fr: 'La nourriture va dans ton panier. Touche « Donner à manger » pour donner ton panier à ton renard.',
    demo: () => h('div', { class: 'demo demo-feed' }, h('span', { class: 'd-basket', 'aria-hidden': 'true' }, '🧺'), h('span', { class: 'd-arrow', 'aria-hidden': 'true' }, '➜'), h('div', { class: 'd-fox happy-loop' }, demoFox(1)), h('div', { class: 'd-bar' }, h('span', {}))) },
  { en: GUIDE_EN[3], fr: `Ton renard mange et grandit. Il y a 5 étapes. Après ${GROWN} aliments, c’est un Renard étoilé !`,
    demo: () => h('div', { class: 'demo demo-grow' }, journey({ ...SPECIES[0], stage: 4, food: GROWN })) },
  { en: GUIDE_EN[4], fr: 'Une erreur fait un petit bobo à ton renard. Pas d’inquiétude : il ne perd rien.',
    demo: () => h('div', { class: 'demo' }, h('div', { class: 'd-fox tilt-loop' }, demoFox(2, { sick: 1 })), h('p', { class: 'd-big', 'aria-hidden': 'true' }, '🩹')) },
  { en: GUIDE_EN[5], fr: 'Pour soigner ton renard, réussis la question manquée. Touche « Soigner mon renard » pour la refaire tout de suite.',
    demo: () => { const pic = h('div', { class: 'd-fox' }, demoFox(2, { sick: 2 })), tag = h('p', { class: 'd-big', 'aria-hidden': 'true' }, '🤒 ➜ ✅ ➜ ');
      const box = h('div', { class: 'demo' }, pic, tag);
      setTimeout(() => { if (!box.isConnected) return; pic.replaceChildren(demoFox(2)); pic.classList.add('heal'); tag.textContent = '✨ 💚'; }, 1800);
      return box; } },
  { en: GUIDE_EN[6], fr: 'Quand ton renard est un Renard étoilé, un nouveau renardeau arrive. Collectionne-les tous !',
    demo: () => h('div', { class: 'demo' }, h('div', { class: 'd-fox' }, demoFox(4)), h('span', { class: 'd-arrow', 'aria-hidden': 'true' }, '➜'), h('div', { class: 'd-fox d-pop' }, foxSvg({ ...SPECIES[1], stage: 0, stageName: STAGES[0].name }, { awake: true }))) },
];
export const guideSeen = () => !!device.get('foxGuide');

/** Le guide : étape après étape, avec « Back » et « Next ». onDone est appelé à la fin. */
export function foxGuide(onDone) {
  let i = 0;
  const card = h('section', { class: 'card guide', 'aria-live': 'polite' });
  const draw = speakNow => {
    const g = GUIDE[i], help = frenchToggle([g.fr]), demo = g.demo();
    const talker = demo.querySelector('.d-fox') ?? demo;
    const back = i ? h('button', { type: 'button', class: 'btn soft', onclick: () => { i--; draw(true); } }, '← Back') : null;
    const last = i === GUIDE.length - 1;
    const next = btn(last ? '✅ Let’s play!' : 'Next →', () => { if (last) { device.set('foxGuide', true); onDone?.(); } else { i++; draw(true); } }, last ? 'big-btn' : '');
    card.replaceChildren(
      h('h2', { lang: 'en' }, '🎓 How to play'),
      h('div', { class: 'progress' }, h('div', { class: 'track', role: 'progressbar', 'aria-valuemin': '1', 'aria-valuemax': String(GUIDE.length), 'aria-valuenow': String(i + 1) }, h('div', { class: 'fill', style: `width:${100 * (i + 1) / GUIDE.length}%` })), h('span', { lang: 'en' }, `Step ${i + 1} of ${GUIDE.length}`)),
      demo,
      h('p', { class: 'guide-text', lang: 'en' }, g.en),
      h('div', { class: 'row tight' },
        h('button', { type: 'button', class: 'chip', onclick: () => talk(talker, g.en, { manual: true }) }, '🔊 Listen'),
        h('button', { type: 'button', class: 'chip', onclick: () => talk(talker, g.en, { manual: true, slow: true }) }, '🐢 Slow'), help.toggle),
      help.box,
      h('div', { class: 'row' }, back, next));
    talk(talker, g.en, { silent: !speakNow });
  };
  draw(false);
  return card;
}

/** Ce qu'il faut faire maintenant, dit par le renard lui-même. */
function coach(cur, b, hl, pic, onFeed) {
  const bubble = englishBubble(pic);
  let action = null;
  if (hl.level && !isParent()) {
    bubble.say([L.coachCold(hl.n), L.medicine], [`Je me suis fait mal. Aide-moi ! Touche « Soigner mon renard » et réussis ${hl.n > 1 ? 'les questions' : 'la question'}.`, 'Chaque bonne réponse est un pansement.']);
    action = [btn('🩺 Soigner mon renard', () => { location.hash = '#/soigner'; }, 'big-btn'),
      b.total ? btn(`🍽️ Donner à manger à ${cur.name}`, onFeed, 'soft') : null]; // malade, il mange quand même : rien n'est jamais bloqué
  } else if (b.total && !isParent()) {
    bubble.say([L.hungry], ['J’ai faim ! Touche « Donner à manger » pour me donner ton panier. Comme ça, je grandis.']);
    action = btn(`🍽️ Donner à manger à ${cur.name}`, onFeed, 'big-btn');
  } else if (cur.next) {
    if (arabicOn()) return h('div', { class: 'coach' }, (bubble.say([L.great, L.more(cur.toNext, cur.stage + 1)], ['Louange à Dieu, je vais très bien !', `Réponds à des questions pour gagner à manger. Encore ${plural(cur.toNext, 'aliment', 'aliments')} et je deviens ${cur.next.name} !`]), bubble.node));
    bubble.say([L.more(cur.toNext, cur.stage + 1)], [`Réponds à des questions pour gagner à manger. Encore ${plural(cur.toNext, 'aliment', 'aliments')} et je deviens ${cur.next.name} !`]);
  } else bubble.say([L.star], ['Je suis un Renard étoilé ! Continue : un nouveau renardeau va arriver.']);
  return h('div', { class: 'coach' }, bubble.node, action);
}

/** La tanière : nourrir, voir grandir, découvrir les renards suivants. */
export function foxesView(root) {
  let showGuide = !isParent() && !guideSeen();
  const draw = (news = []) => {
    const h0 = harvest(list('attempt')), fed = fedOf(), b = basket(h0, fed), foxes = village(fedTotal(fed)), cur = foxes.at(-1);
    const nextSp = SPECIES[foxes.length % SPECIES.length];
    root.replaceChildren();
    add(root,
      h('h1', {}, '🦊 Mes renards'),
      goalCard(),
      news.length ? h('section', { class: 'card end', 'aria-live': 'polite' }, news.map(n => h('p', { class: 'big-news' }, newsLine(n)))) : null,
      showGuide ? foxGuide(() => { showGuide = false; draw(); }) : null,
      (() => {
        const pic = h('div', { class: 'fox-stage' }, foxSvg(cur, { sick: health().level, awake: true }));
        const feedNow = async () => { const n = await feed(); draw(n); const p = root.querySelector('.fox-stage'); p?.classList.add(n.length ? 'evolve' : 'happy');
          const b2 = englishBubble(p); root.querySelector('.coach')?.replaceChildren(b2.node);
          n.length ? b2.say([n.some(x => x.kind !== 'grow') ? L.newFox(current().en, nickOf(current())) : L.grew(current().stage)], [n.map(newsLine).join(' ')], { auto: true }) : meal(b2, [L.delicious(arabicOn())], ['Miam ! C’était délicieux. Merci !']); };
        return h('section', { class: 'card fox-now' }, pic,
          h('h2', {}, nickOf(cur)), h('p', { class: 'tag' }, `${cur.name} · stade ${cur.stage + 1} sur ${STAGES.length} : ${cur.stageName}`),
          coach(cur, b, health(), pic, feedNow),
          growBar(cur),
          h('h3', { lang: 'en' }, 'My fox’s journey'), journey(cur));
      })(),
      showGuide ? null : h('button', { type: 'button', class: 'btn soft', onclick: () => { showGuide = true; draw(); } }, '🎓 How to play, step by step'),
      healthCard(cur),
      lifeCard(cur),
      refugeCard(),
      h('section', { class: 'card' }, h('h2', {}, '🧺 Mon panier'),
        h('p', {}, b.total ? foods(b.by) : 'Ton panier est vide. Réponds juste à des questions pour récolter de la nourriture.'),
        isParent() ? h('p', { class: 'info' }, 'Sur le téléphone du parent, on regarde seulement. C’est l’élève qui donne à manger aux renards.')
          : b.total ? h('p', { class: 'hint' }, `Pour donner ton panier, touche « Donner à manger à ${cur.name} » sous ton renard.`) : null),
      foxes.length > 1 ? h('section', { class: 'card' }, h('h2', {}, '🏡 Ma tanière'),
        h('div', { class: 'den' }, foxes.slice(0, -1).map(f => h('figure', {}, foxSvg(f), h('figcaption', {}, `${nickOf(f)}, ${f.name.toLowerCase()}`))))) : null,
      h('section', { class: 'card' }, h('h2', {}, '🔒 Le prochain renard'),
        h('div', { class: 'den' }, h('figure', {}, foxSvg({ ...nextSp, stage: 0 }, { locked: true }), h('figcaption', {}, `Quand ${cur.name} sera un Renard étoilé, un nouveau renard arrivera : ${nextSp.name}.`)))),
      rulesCard(),
      arabicCard(),
      voiceToggle(), readToggle());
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
    h('h3', {}, 'Santé du renard'),
    (() => {
      const all = list('attempt'), sick = toHeal(all), hl = health();
      return [h('p', {}, `${['💚', '🩹', '🤕'][hl.level]} ${HEALTH[hl.level]}. Questions à soigner : ${sick.length}. Questions soignées ces 7 derniers jours : ${healed(all, Date.now() - 7 * 86_400_000)}.`),
        h('p', { class: 'hint' }, 'Une question manquée fait une petite blessure au renard (une histoire : une épine, une chute à la chasse…) ; il guérit quand l’élève la réussit plus tard. Après 7 jours, l’erreur ne compte plus pour la santé. Le renard ne perd jamais de nourriture.'),
        sick.length ? h('ul', { class: 'list' }, sick.map(a => h('li', {}, `${a.lessonTitle ?? 'Leçon'} : ${a.notion ?? 'question'}`))) : null];
    })(),
    h('h3', {}, 'Les renards'),
    h('ul', { class: 'list' }, foxes.map(f => h('li', {}, `${f.name} : ${f.stageName}, ${f.food} aliments sur ${GROWN}.`))));
}
