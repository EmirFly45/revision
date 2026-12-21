// Formats d'exercices. Chaque format appelle done(correct) une seule fois ; l'explication s'affiche toujours ensuite.
import { h, btn, bar } from '../core/ui.js';
import { listen, speak, stop } from './voice.js';
import { shuffle } from './generator.js';
import { inEnglish, frenchHelp, meaningOf } from './english.js';
import { foodOf } from '../core/foxes.js';
import { gainLine } from '../views/foxes.js';

const voice = it => it.lang === 'en' ? 'en-GB' : 'fr-FR';
/** Le texte entre guillemets est dans la langue du cours : il a son propre bouton d'écoute. */
const quoted = q => /«\s*(.+?)\s*»/.exec(q)?.[1];

const FORMATS = {
  qcm(it, done) {
    const buttons = it.choices.map(c => btn(c, () => {
      const ok = c === it.answer;
      buttons.forEach((b, i) => {
        b.disabled = true;
        if (it.choices[i] === it.answer) mark(b, 'good', '✅ Bonne réponse');
        else if (!ok) mark(b, it.choices[i] === c ? 'mine' : 'other', it.choices[i] === c ? '❌ Ta réponse' : '❌ Mauvaise réponse');
      });
      done(ok, { mine: [c], good: [it.answer] });
    }, 'choice'));
    return h('div', { class: 'choices' }, buttons);
  },

  order(it, done) {
    const words = it.answer.split(/\s+/);
    let bank = shuffle(words.map((w, i) => ({ w, i })), it.id);
    if (bank.every((t, i) => t.w === words[i])) bank = [...bank.slice(1), bank[0]];
    return arrange({ bank, total: words.length, lang: it.lang === 'en' ? 'en' : null, label: 'Ta phrase', checkLabel: 'Vérifier ma phrase',
      hint: 'Glisse les mots avec ton doigt dans les cases, dans le bon ordre. Tu peux aussi toucher un mot pour le placer.',
      check: got => {
        const ok = got.join(' ') === words.join(' ');
        done(ok, { mine: [got.join(' ')], good: [it.answer] });
        return { ok, places: got.map((w, i) => w === words[i]) };
      } });
  },

  // Écrire un mot anglais avec ses lettres ou ses syllabes : pas de clavier, donc pas de faute de frappe.
  spell(it, done) {
    let bank = shuffle(it.parts.map(w => ({ w })), it.id);
    if (bank.every((p, i) => p.w === it.parts[i])) bank = [...bank.slice(1), bank[0]];
    return arrange({ bank, total: it.parts.length, lang: 'en', label: 'Ton mot', checkLabel: 'Vérifier mon mot', lead: it.prefix && h('strong', {}, it.prefix.trim()),
      hint: 'Glisse les morceaux avec ton doigt dans les cases, dans le bon ordre. Tu peux aussi toucher un morceau.',
      check: got => {
        const ok = got.join(it.glue) === it.parts.join(it.glue);
        done(ok, { mine: [it.prefix + got.join(it.glue)], good: [it.answer] });
        return { ok, places: got.map((w, i) => w === it.parts[i]) };
      } });
  },

  match(it, done) {
    const right = shuffle(it.pairs.map((p, i) => ({ t: p[1], i })), it.id + 'd');
    let sel = null, left = it.pairs.length, errors = 0;
    const log = { mine: [], good: [] };
    const note = h('p', { class: 'hint', 'aria-live': 'polite' }, 'Appuie sur un élément à gauche, puis sur celui qui va avec à droite.');
    const calm = () => [...L, ...R].forEach(b => b.classList.remove('bad'));
    const L = it.pairs.map((p, i) => btn(p[0], () => { calm(); L.forEach(b => b.classList.remove('sel')); sel = i; L[i].classList.add('sel'); if (it.lang) speak(p[0], voice(it)); }, 'tile'));
    const R = right.map((r, k) => btn(r.t, () => {
      calm();
      if (sel == null) { note.textContent = 'Choisis d’abord un élément à gauche.'; return; }
      if (it.pairs[sel][1] === r.t) {
        const n = it.pairs.length - left + 1;
        for (const b of [L[sel], R[k]]) { b.classList.remove('sel'); b.disabled = true; mark(b, 'good', `Paire ${n}`); }
        note.textContent = 'Oui, ces deux éléments vont ensemble.'; sel = null;
        if (!--left) done(errors === 0, log);
      } else { errors++; const [a, b] = it.pairs[sel]; L[sel].classList.add('bad'); R[k].classList.add('bad'); note1(log.mine, `« ${a} » avec « ${r.t} »`); note1(log.good, `« ${a} » avec « ${b} »`); note.textContent = '❌ Ces deux éléments ne vont pas ensemble. Essaie une autre association.'; }
    }, 'tile'));
    return h('div', {}, note, h('div', { class: 'match' }, h('div', {}, L), h('div', {}, R)));
  },

  sort(it, done) {
    const cards = shuffle(it.cards.map((c, i) => ({ t: c[0], bin: c[1], i })), it.id);
    let k = 0, errors = 0;
    const log = { mine: [], good: [] };
    const cur = h('div', { class: 'sortcard' }, cards[0].t), note = h('p', { class: 'hint', 'aria-live': 'polite' }, 'Lis les mots, puis choisis un panier.');
    const bins = it.bins.map((b, j) => {
      const content = h('div', { class: 'bin-in' });
      const node = h('button', { type: 'button', class: 'bin', onclick: () => {
        const c = cards[k];
        bins.forEach(x => x.classList.remove('bad'));
        if (c.bin !== j) { errors++; node.classList.add('bad'); note1(log.mine, `« ${c.t} » dans « ${b} »`); note1(log.good, `« ${c.t} » dans « ${it.bins[c.bin]} »`); note.textContent = '❌ Ce n’est pas le bon panier. Essaie l’autre panier.'; return; }
        content.append(h('span', {}, c.t)); note.textContent = 'Oui, c’est le bon panier.';
        if (++k < cards.length) { cur.textContent = cards[k].t; cur.classList.remove('pop'); void cur.offsetWidth; cur.classList.add('pop'); }
        else { cur.textContent = 'Tous les mots sont rangés.'; bins.forEach(x => { x.disabled = true; }); done(errors === 0, log); }
      } }, h('strong', {}, b), content);
      return node;
    });
    return h('div', {}, cur, note, h('div', { class: 'bins' }, bins));
  },

  // Feuille à venir dont la réponse n'est pas connue : on s'entraîne, rien n'est jugé.
  free(it, done) {
    const input = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, 'aria-label': 'Ta réponse', lang: it.lang });
    const add = w => { input.value = it.tiles ? `${input.value} ${w}`.trim() : w; };
    const tools = (it.tiles ?? it.options ?? []).map(w => btn(w, () => add(w), 'tile'));
    const ok = btn('Garder ma réponse', () => { if (!input.value.trim()) return input.focus(); root.querySelectorAll('button,input').forEach(b => { b.disabled = true; }); done(null, input.value.trim()); });
    const root = h('div', {}, it.sentence && h('p', { class: 'model', lang: it.lang }, it.sentence), h('div', { class: 'tiles' }, tools), input, h('div', { class: 'row' }, it.tiles && btn('Effacer', () => { input.value = ''; }, 'soft'), ok));
    return root;
  },
};

/**
 * Remettre des étiquettes dans l'ordre, au doigt : on glisse une étiquette dans une case de la ligne,
 * on la déplace dans la ligne, ou on la renvoie en bas. Toucher une étiquette marche aussi.
 * Les cases vides sont numérotées : l'enfant voit où poser et combien il en reste.
 */
function arrange({ bank, total, lang, label, hint, checkLabel, lead, check }) {
  const built = [];
  const line = h('div', { class: 'line drop', role: 'group', 'aria-label': label, lang }), pool = h('div', { class: 'tiles pool', lang });
  const caret = h('span', { class: 'caret', 'aria-hidden': 'true' }), legend = h('p', { class: 'hint', hidden: true }, '🟩 En vert : à la bonne place. 🟥 En rouge : pas à la bonne place.');
  const near = (el, e, m = 14) => { const r = el.getBoundingClientRect(); return e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m; };
  const lineTiles = except => [...line.querySelectorAll('.tile')].filter(x => x !== except);
  /** Place d'arrivée dans la ligne, d'après la position du doigt. */
  const spot = (e, except) => {
    const tiles = lineTiles(except);
    const k = tiles.findIndex(x => { const r = x.getBoundingClientRect(); return e.clientY < r.top || (e.clientY <= r.bottom && e.clientX < r.left + r.width / 2); });
    return k < 0 ? tiles.length : k;
  };

  function grab(e, t, b) {
    if (e.button > 0 || b.disabled) return;
    const x0 = e.clientX, y0 = e.clientY, r = b.getBoundingClientRect();
    let ghost = null;
    const move = ev => {
      if (ev.pointerId !== e.pointerId) return;
      if (!ghost) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return; // petit mouvement : c'est un simple appui
        ghost = b.cloneNode(true);
        ghost.className = 'btn tile ghost'; ghost.setAttribute('aria-hidden', 'true'); ghost.removeAttribute('aria-label');
        Object.assign(ghost.style, { width: `${r.width}px`, height: `${r.height}px`, left: `${r.left}px`, top: `${r.top}px` });
        document.body.append(ghost); b.classList.add('lifted'); line.classList.add('target');
      }
      ev.preventDefault();
      ghost.style.transform = `translate(${ev.clientX - x0}px, ${ev.clientY - y0}px) scale(1.08)`;
      const over = near(line, ev);
      line.classList.toggle('over', over);
      if (over) line.insertBefore(caret, lineTiles(b)[spot(ev, b)] ?? line.querySelector('.slot')); else caret.remove();
    };
    const end = ev => {
      if (ev.pointerId !== e.pointerId) return;
      removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
      if (!ghost) return;
      // L'étiquette est redessinée : l'appui qui finit le glissement ne la reprend pas.
      ghost.remove(); caret.remove(); b.classList.remove('lifted'); line.classList.remove('target', 'over');
      if (ev.type === 'pointercancel') return;
      const at = spot(ev, b), i = built.indexOf(t);
      if (near(line, ev)) { if (i >= 0) built.splice(i, 1); built.splice(at, 0, t); }
      else if (i >= 0) built.splice(i, 1); // lâché hors de la ligne : l'étiquette retourne en bas
      draw();
    };
    addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  }

  const tile = (t, placed) => {
    const b = btn(t.w, () => {
      if (placed) built.splice(built.indexOf(t), 1); else built.push(t);
      draw();
    }, 'tile drag');
    b.addEventListener('pointerdown', e => grab(e, t, b));
    return b;
  };
  const verify = btn(checkLabel, () => {
    root.querySelectorAll('button').forEach(b => { b.disabled = true; });
    const { ok, places } = check(built.map(t => t.w));
    line.classList.add(ok ? 'right' : 'bad'); pool.replaceChildren();
    if (!ok) { lineTiles().forEach((x, i) => x.classList.add(places[i] ? 'good' : 'mine')); legend.hidden = false; }
  });
  function draw() {
    line.replaceChildren(...[lead, ...built.map(t => tile(t, true)), ...Array.from({ length: total - built.length }, (_, k) => h('span', { class: 'slot', 'aria-hidden': 'true' }, String(built.length + k + 1)))].filter(Boolean));
    const left = bank.filter(t => !built.includes(t));
    pool.replaceChildren(...(left.length ? left.map(t => tile(t, false)) : [h('p', { class: 'hint' }, `Tout est placé. Relis, puis appuie sur « ${checkLabel} ».`)]));
    verify.disabled = built.length < total;
  }
  const root = h('div', { class: 'arrange' }, h('p', { class: 'hint' }, hint), line, legend, pool, verify);
  draw();
  return root;
}

const note1 = (l, t) => { if (!l.includes(t)) l.push(t); };

/** Correction d'une erreur, toujours dans le même ordre : ta réponse, la bonne réponse, l'explication. */
function correction(item, { mine, good }, vocab) {
  const part = (title, texts, cls = '') => h('div', { class: `corr ${cls}` }, h('strong', {}, title), texts.map(t => h('p', {}, t)));
  const chosen = item.type === 'qcm' && meaningOf(mine[0], vocab);
  return [part(mine.length > 1 ? '❌ Tes erreurs' : '❌ Ta réponse', mine, 'faux'), part(good.length > 1 ? '✅ Les bonnes réponses' : '✅ La bonne réponse', good), part('💡 Explication', [item.why, chosen].filter(Boolean))];
}

function mark(b, cls, text) { b.classList.add(cls); b.append(h('small', {}, text)); }

/** Un mot nouveau est montré avant d'être demandé. */
function introCard(v, go) {
  return h('section', { class: 'card vocab' }, h('p', { class: 'tag' }, 'Regarde et écoute ce mot.'), v.emoji && h('div', { class: 'picture' }, h('span', { class: 'pic', 'aria-hidden': 'true' }, v.emoji)),
    h('h2', { lang: 'en' }, v.word), h('p', { class: 'trad' }, v.fr), listen(v.word, 'en-GB', 'Écouter le mot'),
    v.ex && h('div', { class: 'exemple' }, h('p', { lang: 'en' }, v.ex), v.exFr && h('p', { class: 'trad' }, v.exFr), listen(v.ex, 'en-GB', 'Écouter la phrase')), btn('J’ai bien regardé', go));
}

/**
 * Question d'écoute : le mot anglais n'est pas écrit. Un seul gros bouton pour l'entendre,
 * une phrase qui le dit clairement, et le mot écrit à un clic si l'enfant n'entend pas.
 */
export function wordToHear(word) {
  const show = btn('👀 Je n’entends pas : montrer le mot', () => show.replaceWith(h('p', { class: 'shown', lang: 'en' }, word)), 'soft small');
  return h('div', { class: 'ecoute-mot' },
    h('p', { class: 'tag' }, '👂 Le mot anglais n’est pas écrit. Écoute-le.'),
    h('div', { class: 'row tight' },
      h('button', { type: 'button', class: 'btn hear', onclick: () => speak(word, 'en-GB'), 'aria-label': 'Écouter le mot anglais' }, '🔊 Écouter le mot'),
      h('button', { type: 'button', class: 'chip', onclick: () => speak(word, 'en-GB', true), 'aria-label': 'Écouter le mot lentement' }, '🐢 Lentement')),
    show,
    h('p', { class: 'hint' }, 'Puis touche sa traduction en français, juste en dessous ⬇️'));
}

/** Question d'une leçon d'anglais : écrite en anglais, avec le français à un clic. */
function englishHead(item, en) {
  const fr = frenchHelp(item), help = h('div', { class: 'info', hidden: true }, h('p', {}, fr), listen(fr, 'fr-FR', 'Écouter en français'));
  const toggle = btn('Voir en français', () => { help.hidden = !help.hidden; toggle.setAttribute('aria-expanded', String(!help.hidden)); toggle.textContent = help.hidden ? 'Voir en français' : 'Cacher le français'; }, 'soft small', { 'aria-expanded': 'false' });
  if (item.audio) return [h('h2', { lang: 'en' }, en.q), wordToHear(item.audio), h('div', { class: 'row tight' }, toggle), help];
  return [h('h2', { lang: 'en' }, en.q), h('div', { class: 'row tight' }, listen(en.say, 'en-GB', 'Écouter la question'),
    en.french ? h('button', { type: 'button', class: 'chip', onclick: () => speak(en.french, 'fr-FR') }, 'Écouter le mot français') : null, toggle), help];
}

const YES = ['Oui, c’est la bonne réponse !', 'Bravo, tu as trouvé !', 'C’est juste, bien joué !'];

/**
 * Lance une série. onAnswer({ item, correct, retry }) est appelé à chaque réponse corrigée.
 * Une question manquée revient une seule fois à la fin, pour s'entraîner : elle n'est pas recomptée.
 */
export function runSeries(root, items, { onAnswer, onFree, onEnd, english = false, vocab = [], reward = false }) {
  const queue = items.map(item => ({ item, retry: false }));
  let i = 0, good = 0, first = 0;
  const gained = []; // nourriture des renards gagnée pendant la série

  function show() {
    stop();
    if (i >= queue.length) return onEnd({ good, total: first, gained });
    const { item, retry } = queue[i], lang = voice(item), inside = item.quiet || item.type === 'spell' ? null : quoted(item.q), built = item.type === 'order' || item.type === 'spell';
    if (item.intro && !queue[i].seen) {
      queue[i].seen = true;
      root.replaceChildren(bar(i, queue.length, `Question ${i + 1} sur ${queue.length}`), introCard(item.intro, show));
      return scrollTo(0, 0);
    }
    const en = english ? inEnglish(item) : null;
    const feedback = h('div', { 'aria-live': 'polite' });
    const body = FORMATS[item.type](en?.bins ? { ...item, bins: en.bins } : item, (ok, answer) => {
      if (ok === null) onFree?.({ item, answer });
      else {
        if (!retry) { first++; if (ok) good++; else queue.push({ item, retry: true }); }
        onAnswer({ item, correct: ok, retry });
      }
      const next = btn(i + 1 < queue.length ? 'Continuer' : 'Terminer', () => { i++; show(); });
      const food = reward && ok ? foodOf({ format: item.audio ? 'ecoute' : item.type, itemId: item.id, notion: item.notion }) : null;
      if (food) gained.push(food);
      feedback.replaceChildren(h('div', { class: `feedback ${ok === false ? 'learn' : 'yes'}` },
        h('strong', {}, ok === null ? 'Merci, ta réponse est gardée.' : ok ? YES[i % YES.length] : 'Pas encore. Voici la correction.'), food && gainLine(food),
        ok === false ? correction(item, answer, vocab) : h('p', {}, ok === null ? `Tu as répondu : « ${answer} ». Tu pourras la vérifier en classe ou avec un adulte.` : item.why),
        item.pic && h('span', { class: 'smallpic', 'aria-hidden': 'true' }, item.pic),
        built || item.sentence ? listen(item.answer && built ? item.answer : item.sentence, lang, item.id.startsWith('mot:') ? 'Écouter le mot' : 'Écouter la phrase') : null, next));
      feedback.scrollIntoView({ block: 'nearest' });
      next.focus({ preventScroll: true });
    });
    root.replaceChildren(bar(i, queue.length, `Question ${i + 1} sur ${queue.length}`),
      h('section', { class: 'card question' },
        retry && h('p', { class: 'tag' }, 'On essaie cette question encore une fois, pour s’entraîner.'),
        item.showPic && item.pic && h('span', { class: 'smallpic', 'aria-hidden': 'true' }, item.pic),
        en ? englishHead(item, en) : item.audio ? [h('h2', {}, item.q), wordToHear(item.audio)] : [h('h2', {}, item.q), h('div', { class: 'row tight' }, listen(item.q, 'fr-FR', (item.lang === 'en' && inside) || built ? 'Écouter la consigne' : 'Écouter la question'),
          item.lang === 'en' && inside ? listen(item.listen ?? inside, 'en-GB', 'Écouter l’anglais') : null)],
        body, feedback));
    scrollTo(0, 0);
    if (item.audio) speak(item.audio, 'en-GB');
  }
  show();
}
