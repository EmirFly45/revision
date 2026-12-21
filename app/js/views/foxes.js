// Écrans de l'univers des renards : la tanière de l'élève, le petit rappel de l'accueil et le suivi du parent.
import { h, s, add, btn, plural, toast } from '../core/ui.js';
import { list, get, save, device } from '../core/store.js';
import { frenchToggle } from '../learn/exercises.js';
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
          asleep || sick === 2 ? null : s('path', { d: 'M55.5 60.5 q4.5 3.5 9 0', fill: 'none', ...line, 'stroke-width': 2 }),
          // petit rhume : une goutte au nez ; malade : un thermomètre et une poche de glace
          sick === 1 ? s('path', { d: 'M65 58 q3 5 0 8 q-3 -3 0 -8 Z', fill: '#7cc4f2', stroke: '#2a6f9e', 'stroke-width': 1.2 }) : null,
          ...(sick === 2 ? [s('path', { d: 'M61 62 L82 70', stroke: ink, 'stroke-width': 5.5, 'stroke-linecap': 'round' }), s('path', { d: 'M61 62 L82 70', stroke: '#ffffff', 'stroke-width': 3, 'stroke-linecap': 'round' }), s('circle', { cx: 83, cy: 70.5, r: 3.2, fill: '#e2463c', stroke: ink, 'stroke-width': 1.5 }),
            s('rect', { x: 44, y: 14, width: 30, height: 12, rx: 6, fill: '#9fd3f5', ...line, 'stroke-width': 2, transform: 'rotate(-8 59 20)' })] : [])]),
      asleep ? s('text', { x: 98, y: 8, 'font-size': 15, 'font-weight': 700, fill: ink, 'aria-hidden': 'true' }, 'z', s('tspan', { dx: 3, dy: -8, 'font-size': 11 }, 'z')) : null),
    !locked && st === 4 ? [star(18, 10, 12), star(104, 8, 6), star(112, 30, 4)] : null);
}

const growBar = fox => fox.next
  ? h('div', { class: 'progress' }, h('div', { class: 'track', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(fox.next.need), 'aria-valuenow': String(fox.food), 'aria-label': `Nourriture de ${fox.name}` }, h('div', { class: 'fill', style: `width:${100 * fox.food / fox.next.need}%` })),
    h('span', {}, `Encore ${plural(fox.toNext, 'aliment', 'aliments')} pour devenir ${fox.next.name}.`))
  : h('p', { class: 'feedback yes' }, `🌟 ${fox.name} est un Renard étoilé. Il a fini de grandir !`);

/** Petite phrase après une bonne réponse. */
export const gainLine = food => h('p', { class: 'gain' }, `+1 ${food.emoji} ${food.one} pour tes renards`);

/** Ce qui est encore à soigner, d'après les réponses enregistrées. */
export const health = () => { const n = toHeal(list('attempt')).length; return { n, level: sickLevel(n) }; };
const current = () => village(fedTotal(fedOf())).at(-1);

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
    cured ? (() => { const b = englishBubble(); b.say([`🩺 You made me better ${cured} ${cured > 1 ? 'times' : 'time'}. Thank you, doctor!`], [`Tu m’as soigné : ${plural(cured, 'question réussie', 'questions réussies')} après une erreur. Merci, docteur !`]); return b.node; })() : null);
  if (isParent() || !basket(harvest(list('attempt')), fedOf()).total) return add(box, h('a', { class: 'btn soft small', href: '#/renards' }, '🦊 Voir mes renards'));
  const give = btn(`🍽️ Donner à manger à ${fox.name}`, async () => {
    give.disabled = true;
    const news = await feed(), after = current(), grew = news.length > 0;
    pic.replaceChildren(foxSvg(after, { sick: hl.level, awake: true }));
    pic.classList.remove('happy', 'evolve'); void pic.offsetWidth; pic.classList.add(grew ? 'evolve' : 'happy');
    give.replaceWith(h('div', { 'aria-live': 'polite' }, h('p', { class: grew ? 'big-news' : '' }, grew ? news.map(newsLine).join(' ') : ''), grew ? null : (() => { const b = englishBubble(); b.say(['😋 Yum! That was delicious. Thank you!'], [`Miam ! ${fox.name} a bien mangé. Merci !`]); return b.node; })(),
      after.next ? h('p', { class: 'hint' }, `Encore ${plural(after.toNext, 'aliment', 'aliments')} pour devenir ${after.next.name}.`) : null,
      h('a', { class: 'btn soft small', href: '#/renards' }, '🦊 Voir ma tanière')));
  }, 'big-btn');
  return add(box, give);
}

/** Carte de l'accueil. */
export function foxCard() {
  const h0 = harvest(list('attempt')), fed = fedOf(), b = basket(h0, fed), fox = village(fedTotal(fed)).at(-1), hl = health();
  return h('a', { class: 'card foxcard', href: '#/renards' }, foxSvg(fox, { sick: hl.level }),
    h('span', {}, h('strong', {}, '🦊 Mes renards'),
      h('small', {}, hl.level ? `${fox.name} a ${hl.level === 1 ? 'un petit rhume 🤧' : 'besoin de soins 🤒'}. Réussis les questions à revoir pour le soigner.`
        : b.total ? `Tu as ${plural(b.total, 'aliment', 'aliments')} à donner à ${fox.name}.` : `${fox.name} : ${fox.stageName}. Chaque bonne réponse rapporte à manger.`)));
}

// ---------- Le renard qui accompagne chaque série ----------
// Le renard parle anglais, en phrases courtes. Le français reste à un toucher (bouton 🇫🇷 dans la bulle).
const pick = (list, n) => list[n % list.length];
const YUM = [['Yum, thank you! 😋', 'Miam, merci !'], ['Delicious! One more?', 'Délicieux ! Encore une ?'], ['Well done! Now I can grow.', 'Bien joué ! Je peux grandir.'], ['Great answer!', 'Super réponse !'], ['I love it, thank you!', 'Je me régale, merci !']];
const SOFT = [['That’s OK. We learn from mistakes.', 'Ce n’est pas grave. On apprend en se trompant.'], ['No problem. Read the correction with me.', 'Pas de souci. Lis la correction avec moi.'], ['Everybody makes mistakes. You can do it!', 'Tout le monde se trompe. Tu vas y arriver !']];
const GO = [['Your turn! Take your time.', 'À toi ! Prends ton temps.'], ['I’m here with you.', 'Je suis avec toi.'], ['Read the question carefully. There is no hurry.', 'Lis bien la question. Rien ne presse.'], ['Let’s keep going together!', 'On continue ensemble !']];
const SICK_EN = ['I feel great', 'I have a little cold', 'I am sick, I need help'];
const foxEn = fox => `your ${fox.en ?? 'fox'}`;

/** Bulle en anglais, avec la traduction française cachée derrière un petit bouton. */
function englishBubble() {
  const node = h('div', { class: 'bubble', 'aria-live': 'polite' });
  const say = (en, fr) => {
    const frLine = h('span', { class: 'bubble-fr', hidden: true }, fr.filter(Boolean).join(' '));
    const flag = h('button', { type: 'button', class: 'chip tiny', 'aria-label': 'Traduire en français', 'aria-expanded': 'false', onclick: () => { frLine.hidden = !frLine.hidden; flag.setAttribute('aria-expanded', String(!frLine.hidden)); } }, '🇫🇷');
    node.replaceChildren(h('span', { lang: 'en' }, en[0]), en[1] ? h('span', { class: 'bubble-extra', lang: 'en' }, en[1]) : '', flag, frLine);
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
  const fox = current(), pic = h('div', { class: 'buddy-fox' }), bubble = englishBubble();
  const node = h('div', { class: 'buddy' }, pic, bubble.node);
  let row = 0, cured = 0, k = 0;
  const draw = () => pic.replaceChildren(foxSvg(fox, { sick: sickLevel(sick.size), awake: true }));
  const play = cls => { pic.classList.remove('hop', 'tilt', 'heal'); void pic.offsetWidth; pic.classList.add(cls); };
  const say = (a, b = null) => bubble.say([a[0], b?.[0]], [a[1], b?.[1]]);
  draw();
  return {
    node,
    get cured() { return cured; },
    /** Avant chaque question. */
    start(i, n, retry) {
      k++;
      const lvl = sickLevel(sick.size);
      if (i === 0) return say([`Hi! I’m ${foxEn(fox)}. Let’s do this together!`, `Salut ! Je suis ton renard (${fox.name}). On le fait ensemble !`],
        lvl ? [`${SICK_EN[lvl]}. Get a question right after a mistake to make me better.`, `${HEALTH[lvl]}. Réussis une question manquée pour me soigner.`] : null);
      if (retry && sick.size) return say(['Here is a question to try again. Get it right to make me better! 🩺', 'Voici une question à refaire. Réussis-la pour me soigner !']);
      if (i === n - 1) return say(['Last question! You’re nearly there.', 'Dernière question ! Tu y es presque.']);
      if (row >= 3) return say([`${row} right answers in a row. Well done! 🌟`, `${row} bonnes réponses de suite. Bravo !`]);
      if (i === Math.floor(n / 2)) return say(['Halfway there. Keep going!', 'Déjà la moitié. Continue comme ça !']);
      say(pick(GO, k));
    },
    /** Après chaque réponse corrigée (ok vaut null pour une réponse libre). */
    answer(ok, item, food) {
      k++;
      if (ok === null) { play('hop'); return say(['Thank you! Your answer is saved.', 'Merci ! Ta réponse est gardée.']); }
      if (ok) {
        row++;
        const wasSick = sick.delete(item.id);
        if (wasSick) { cured++; draw(); play('heal'); }
        else play('hop');
        if (food) { const f = h('span', { class: 'fly', 'aria-hidden': 'true' }, food.emoji); node.append(f); f.addEventListener('animationend', () => f.remove()); }
        if (wasSick) return say(sick.size ? ['✨ Thank you, doctor! I feel better.', 'Merci, docteur ! Je vais mieux.'] : ['✨ I’m all better! Thank you, doctor!', 'Je suis guéri ! Merci, docteur !']);
        return say(pick(YUM, k), food ? [`+1 ${food.emoji} ${food.en}`, `+1 ${food.one}`] : null);
      }
      row = 0;
      play('tilt');
      if (!active) return say(pick(SOFT, k));
      const first = !sick.has(item.id); sick.add(item.id); draw();
      say(pick(SOFT, k), first ? ['Atchoo! 🤧 I have a little cold. Get this question right later and I’ll feel better.', 'Atchoum ! J’ai un petit rhume. Réussis cette question plus tard et je guérirai.']
        : ['This question will come back. You can make me better then.', 'Cette question reviendra. Tu pourras me soigner à ce moment-là.']);
    },
  };
}

/** Santé du renard : jamais de punition, seulement des soins à donner. En anglais, avec l'aide en français. */
function healthCard(fox) {
  const hl = health(), title = ['💚 Health: great', '🤧 Health: a little cold', '🤒 Health: sick, needs care'][hl.level];
  const en = hl.level ? [`${fox.name} caught a cold: ${hl.n} ${hl.n > 1 ? 'questions' : 'question'} to try again. Your fox loses nothing. It still eats and grows.`, 'To make your fox better, get these questions right. Every right answer is medicine.']
    : [`${fox.name} feels great! When you make a mistake, your fox catches a little cold. Get the question right later and your fox gets better.`];
  const fr = hl.level ? [`${fox.name} a attrapé un rhume : ${plural(hl.n, 'question', 'questions')} à refaire. Il ne perd rien : il continue de manger et de grandir.`, 'Pour le soigner, réussis ces questions. Chaque bonne réponse est un remède.']
    : [`${fox.name} va très bien ! Quand tu te trompes, il attrape un petit rhume. Réussis la question plus tard et il guérit.`];
  const help = frenchToggle(fr);
  return h('section', { class: `card health h${hl.level}` }, h('h2', { lang: 'en' }, title), en.map(p => h('p', { lang: 'en' }, p)),
    h('div', { class: 'row tight' }, help.toggle), help.box,
    hl.level && !isParent() ? btn('🩺 Soigner mon renard', () => { location.hash = '#/soigner'; }, 'big-btn') : null);
}

/** Les règles du jeu, en anglais simple ; le français reste à un toucher. */
export function rulesCard() {
  const en = [...FOODS.map(f => f.rare ? `${f.emoji} Spell a word right the first time, with no hint: you get a ${f.en}. It counts double!` : `${f.emoji} You get one ${f.en} for each right answer in ${f.enFrom}.`),
    '🍽️ Give your basket to your fox. Your fox eats and grows.',
    `🌟 After ${GROWN} pieces of food, your fox becomes a Star Fox. Then a new baby fox arrives!`,
    '🤧 A mistake gives your fox a little cold. Get the question right later: your fox gets better.',
    '🩺 After 7 days, the cold goes away on its own.',
    '💛 Your foxes are never hungry and never lose their food. There is no timer. Take your time!'];
  const fr = [...FOODS.map(f => f.rare ? `${f.emoji} Un ${f.one} quand tu écris un mot juste du premier coup, sans aide. Il compte double !` : `${f.emoji} ${f.art} ${f.one} pour chaque bonne réponse dans ${f.from}.`),
    'Donne ton panier à ton renard : il mange et il grandit.',
    `Après ${GROWN} aliments, il devient un Renard étoilé. Puis un nouveau renardeau arrive !`,
    'Une erreur donne un petit rhume à ton renard. Réussis la question plus tard : il guérit.',
    'Après 7 jours, le rhume part tout seul.',
    'Tes renards n’ont jamais faim et ne perdent jamais leur nourriture. Il n’y a pas de minuteur : prends ton temps.'];
  const help = frenchToggle(fr);
  return h('section', { class: 'card' }, h('h2', { lang: 'en' }, '📖 How to play'),
    h('ul', { class: 'list', lang: 'en' }, en.map(x => h('li', {}, x))), h('div', { class: 'row tight' }, help.toggle), help.box);
}

/** La tanière : nourrir, voir grandir, découvrir les renards suivants. */
export function foxesView(root) {
  const draw = (news = []) => {
    const h0 = harvest(list('attempt')), fed = fedOf(), b = basket(h0, fed), foxes = village(fedTotal(fed)), cur = foxes.at(-1);
    const nextSp = SPECIES[foxes.length % SPECIES.length];
    root.replaceChildren();
    add(root,
      h('h1', {}, '🦊 Mes renards'),
      news.length ? h('section', { class: 'card end', 'aria-live': 'polite' }, news.map(n => h('p', { class: 'big-news' }, newsLine(n)))) : null,
      h('section', { class: 'card fox-now' },
        h('div', { class: 'fox-stage' }, foxSvg(cur, { sick: health().level })),
        h('h2', {}, cur.name), h('p', { class: 'tag' }, `Stade ${cur.stage + 1} sur ${STAGES.length} : ${cur.stageName}`),
        growBar(cur)),
      healthCard(cur),
      h('section', { class: 'card' }, h('h2', {}, '🧺 Mon panier'),
        h('p', {}, b.total ? foods(b.by) : 'Ton panier est vide. Réponds juste à des questions pour récolter de la nourriture.'),
        isParent() ? h('p', { class: 'info' }, 'Sur le téléphone du parent, on regarde seulement. C’est l’élève qui donne à manger aux renards.')
          : b.total ? btn(`🍽️ Donner le panier à ${cur.name}`, async () => {
            const n = await feed();
            draw(n);
            root.querySelector('.fox-stage')?.classList.add('happy');
            toast(n.length ? 'Bravo, ton renard a grandi !' : `${cur.name} a bien mangé. Merci !`);
          }, 'big-btn') : null),
      foxes.length > 1 ? h('section', { class: 'card' }, h('h2', {}, '🏡 Ma tanière'),
        h('div', { class: 'den' }, foxes.slice(0, -1).map(f => h('figure', {}, foxSvg(f), h('figcaption', {}, f.name))))) : null,
      h('section', { class: 'card' }, h('h2', {}, '🔒 Le prochain renard'),
        h('div', { class: 'den' }, h('figure', {}, foxSvg({ ...nextSp, stage: 0 }, { locked: true }), h('figcaption', {}, `Quand ${cur.name} sera un Renard étoilé, un nouveau renard arrivera : ${nextSp.name}.`)))),
      rulesCard());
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
      return [h('p', {}, `${['💚', '🤧', '🤒'][hl.level]} ${HEALTH[hl.level]}. Questions à soigner : ${sick.length}. Questions soignées ces 7 derniers jours : ${healed(all, Date.now() - 7 * 86_400_000)}.`),
        h('p', { class: 'hint' }, 'Une question manquée donne un rhume au renard ; il guérit quand l’élève la réussit plus tard. Après 7 jours, l’erreur ne compte plus pour la santé. Le renard ne perd jamais de nourriture.'),
        sick.length ? h('ul', { class: 'list' }, sick.map(a => h('li', {}, `${a.lessonTitle ?? 'Leçon'} : ${a.notion ?? 'question'}`))) : null];
    })(),
    h('h3', {}, 'Les renards'),
    h('ul', { class: 'list' }, foxes.map(f => h('li', {}, `${f.name} : ${f.stageName}, ${f.food} aliments sur ${GROWN}.`))));
}
