// Formats d'exercices. Chaque format appelle done(correct) une seule fois ; l'explication s'affiche toujours ensuite.
import { h, btn, bar, icon, toTop } from '../core/ui.js';
import { listen, speak, stop, isMuted } from './voice.js';
import { shuffle } from './generator.js';
import { inEnglish, frenchHelp, meaningOf } from './english.js';
import { foodOf } from '../core/foxes.js';
import { EXTRA_TAG } from './extras.js';
import { child, device } from '../core/store.js';
import { SCREEN } from '../content/cat-lines.js';
import { isArabic, arabicStyle } from './arabic.js';
import { PHRASES_FR } from '../content/phrases-fr.js';
import { gainLine, companion, readQuestionOn } from '../views/foxes.js';
import { buddyName } from '../views/cats.js';

const voice = it => it.lang === 'en' ? 'en-GB' : it.lang === 'ar' ? 'ar-SA' : 'fr-FR';

// Consignes des exercices : [français, anglais]. Dans une leçon d'anglais, l'élève lit l'anglais ;
// le français reste à un toucher, avec le bouton « Aide en français ».
export const TIPS = {
  order: ['Glisse les mots avec ton doigt dans les cases, dans le bon ordre. Tu peux aussi toucher un mot pour le placer.', 'Drag the words into the boxes, in the right order. You can also tap a word.'],
  spell: ['Glisse les morceaux avec ton doigt dans les cases, dans le bon ordre. Tu peux aussi toucher un morceau.', 'Drag the pieces into the boxes, in the right order. You can also tap a piece.'],
  match: ['Appuie sur un élément à gauche, puis sur celui qui va avec à droite.', 'Tap a word on the left. Then tap the word that goes with it on the right.'],
  sort: ['Lis les mots, puis choisis un panier.', 'Read the words. Then choose a basket.'],
  qcm: ['Touche la bonne réponse.', 'Tap the right answer.'],
  listen: ['Le mot anglais n’est pas écrit. Écoute-le. Puis touche sa traduction en français, juste en dessous.', 'The English word is not written. Listen to it. Then tap the French word below.'],
  look: ['Regarde et écoute ce mot.', 'Look at this word and listen to it.'],
  retry: ['On essaie cette question encore une fois, pour s’entraîner.', 'Let’s try this question again, to practise.'],
  oral: ['Écoute la phrase, puis répète-la à voix haute. Il n’y a pas de note.', 'Listen to the sentence. Then say it out loud. There is no mark.'],
};
const LABELS = {
  sentence: ['Ta phrase', 'Your sentence'], word: ['Ton mot', 'Your word'],
  checkSentence: ['Vérifier ma phrase', 'Check my sentence'], checkWord: ['Vérifier mon mot', 'Check my word'],
  allPlaced: [null, 'Everything is in place. Read it again, then tap “Check”.'],
};
const tip = (it, key) => (TIPS[key] ?? LABELS[key])[it.en ? 1 : 0];

/** Petit bouton discret : il montre (ou cache) la consigne en français, avec sa voix française. */
export function frenchToggle(texts) {
  const fr = texts.filter(Boolean), box = h('div', { class: 'info fr-help', hidden: true }, fr.map(t => h('p', {}, t)), listen(fr.join(' '), 'fr-FR', 'Écouter en français'));
  const toggle = h('button', { type: 'button', class: 'chip help', 'aria-expanded': 'false', onclick: () => {
    box.hidden = !box.hidden; toggle.setAttribute('aria-expanded', String(!box.hidden)); toggle.textContent = box.hidden ? '🇫🇷 Aide en français' : 'Cacher l’aide';
  } }, '🇫🇷 Aide en français');
  return { toggle, box };
}
/** Le texte entre guillemets est dans la langue du cours : il a son propre bouton d'écoute. */
const quoted = q => /«\s*(.+?)\s*»/.exec(q)?.[1];

const FORMATS = {
  qcm(it, done) {
    const buttons = it.choices.map(c => btn(arabic(c) ? h('span', { lang: 'ar', style: arabicStyle(c) }, c) : c, () => {
      const ok = c === it.answer;
      buttons.forEach((b, i) => {
        b.disabled = true;
        if (it.choices[i] === it.answer) mark(b, 'good', '✅ Bonne réponse');
        else if (!ok) mark(b, it.choices[i] === c ? 'mine' : 'other', it.choices[i] === c ? '❌ Ta réponse' : '❌ Mauvaise réponse');
      });
      done(ok, { mine: [c], good: [it.answer] });
    }, 'choice'));
    // Reconnaître à l'écoute : chaque réponse a son haut-parleur, qui n'y répond pas.
    const hear = (c, i) => h('div', { class: 'choice-row' }, buttons[i], h('button', { type: 'button', class: 'chip hear', 'aria-label': `Écouter : ${c}`, onclick: () => speak(it.hear[c], 'ar-SA') }, icon('sound')));
    return h('div', { class: 'choices' }, it.hear ? it.choices.map(hear) : buttons);
  },

  order(it, done) {
    const words = it.answer.split(/\s+/);
    let bank = shuffle(words.map((w, i) => ({ w, i })), it.id);
    if (bank.every((t, i) => t.w === words[i])) bank = [...bank.slice(1), bank[0]];
    return arrange({ bank, total: words.length, lang: it.lang === 'en' ? 'en' : null, label: tip(it, 'sentence'), checkLabel: tip(it, 'checkSentence'), allPlaced: it.en ? LABELS.allPlaced[1] : null,
      hint: tip(it, 'order'),
      check: got => {
        const ok = got.join(' ') === words.join(' ');
        done(ok, { mine: [got.join(' ')], good: [it.answer] });
        return { ok, places: got.map((w, i) => w === words[i]) };
      } });
  },

  // Écrire un mot anglais avec ses lettres ou ses syllabes : pas de clavier, donc pas de faute de frappe.
  spell(it, done) {
    let bank = shuffle(it.parts.map(w => ({ w })), it.id + (it.seed ?? ''));
    if (bank.every((p, i) => p.w === it.parts[i])) bank = [...bank.slice(1), bank[0]];
    let hinted = false;
    const board = arrange({ bank, total: it.parts.length, lang: 'en', label: tip(it, 'word'), checkLabel: tip(it, 'checkWord'), allPlaced: it.en ? LABELS.allPlaced[1] : null, lead: it.prefix && h('strong', {}, it.prefix.trim()),
      hint: tip(it, 'spell'),
      check: got => {
        const ok = got.join(it.glue) === it.parts.join(it.glue), almost = !ok && !!it.ortho && swapped(got, it.parts);
        // Tolérance : deux morceaux inversés, c'est presque parfait. Compté comme juste, avec la bonne orthographe montrée doucement.
        done(ok || almost, { mine: [it.prefix + got.join(it.glue)], good: [it.answer], hinted, almost });
        if (almost) queueMicrotask(() => { // après l'affichage du résultat : en jaune doux, jamais en rouge
          const line = board.querySelector('.line'), legend = line?.nextElementSibling;
          line?.classList.replace('bad', 'almost'); line?.querySelectorAll('.tile.mine').forEach(t => t.classList.replace('mine', 'swap'));
          if (legend) legend.textContent = it.en ? '🟨 Swap these two pieces and the word is perfect.' : '🟨 Échange ces deux morceaux et le mot est parfait.';
        });
        return { ok, places: got.map((w, i) => w === it.parts[i]) }; // presque juste : les deux morceaux inversés restent montrés, pour qu'il voie où ils vont
      } });
    return it.ortho ? h('div', {}, spellHelp(it, () => { hinted = true; }), board) : board;
  },

  match(it, done) {
    const right = shuffle(it.pairs.map((p, i) => ({ t: p[1], i })), it.id + 'd');
    let sel = null, left = it.pairs.length, errors = 0;
    const log = { mine: [], good: [] };
    const note = h('p', { class: 'hint', 'aria-live': 'polite' }, tip(it, 'match'));
    const calm = () => [...L, ...R].forEach(b => b.classList.remove('bad'));
    const L = it.pairs.map((p, i) => btn(arabic(p[0]) ? h('span', { lang: 'ar', style: arabicStyle(p[0]) }, p[0]) : p[0], () => { calm(); L.forEach(b => b.classList.remove('sel')); sel = i; L[i].classList.add('sel'); if (it.lang) speak(p[0], voice(it)); }, 'tile'));
    const R = right.map((r, k) => btn(r.t, () => {
      calm();
      if (sel == null) { note.textContent = it.en ? 'First, tap a word on the left.' : 'Choisis d’abord un élément à gauche.'; return; }
      if (it.pairs[sel][1] === r.t) {
        const n = it.pairs.length - left + 1;
        for (const b of [L[sel], R[k]]) { b.classList.remove('sel'); b.disabled = true; mark(b, 'good', `Paire ${n}`); }
        note.textContent = it.en ? 'Yes, they go together!' : 'Oui, ces deux éléments vont ensemble.'; sel = null;
        if (!--left) done(errors === 0, log);
      } else { errors++; const [a, b] = it.pairs[sel]; L[sel].classList.add('bad'); R[k].classList.add('bad'); note1(log.mine, `« ${a} » avec « ${r.t} »`); note1(log.good, `« ${a} » avec « ${b} »`); note.textContent = it.en ? '❌ They don’t go together. Try another one.' : '❌ Ces deux éléments ne vont pas ensemble. Essaie une autre association.'; }
    }, 'tile'));
    return h('div', {}, note, h('div', { class: 'match' }, h('div', {}, L), h('div', {}, R)));
  },

  sort(it, done) {
    const cards = shuffle(it.cards.map((c, i) => ({ t: c[0], bin: c[1], i })), it.id);
    let k = 0, errors = 0;
    const log = { mine: [], good: [] };
    const cur = h('div', { class: 'sortcard', lang: arabic(cards[0].t) ? 'ar' : null, style: arabicStyle(cards[0].t) }, cards[0].t), note = h('p', { class: 'hint', 'aria-live': 'polite' }, tip(it, 'sort'));
    const bins = it.bins.map((b, j) => {
      const content = h('div', { class: 'bin-in' });
      const node = h('button', { type: 'button', class: 'bin', onclick: () => {
        const c = cards[k];
        bins.forEach(x => x.classList.remove('bad'));
        if (c.bin !== j) { errors++; node.classList.add('bad'); note1(log.mine, `« ${c.t} » dans « ${b} »`); note1(log.good, `« ${c.t} » dans « ${it.bins[c.bin]} »`); note.textContent = it.en ? '❌ Not this basket. Try the other basket.' : '❌ Ce n’est pas le bon panier. Essaie l’autre panier.'; return; }
        content.append(h('span', {}, c.t)); note.textContent = it.en ? 'Yes, that’s the right basket!' : 'Oui, c’est le bon panier.';
        if (++k < cards.length) { cur.textContent = cards[k].t; cur.lang = arabic(cards[k].t) ? 'ar' : ''; cur.style.color = arabicStyle(cards[k].t)?.slice(6) ?? ''; cur.classList.remove('pop'); void cur.offsetWidth; cur.classList.add('pop'); }
        else { cur.textContent = it.en ? 'All the words are in a basket.' : 'Tous les mots sont rangés.'; bins.forEach(x => { x.disabled = true; }); done(errors === 0, log); }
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

/** Vrai si la réponse devient juste en échangeant seulement deux morceaux voisins. */
function swapped(got, parts) {
  const diff = got.map((w, i) => w === parts[i] ? -1 : i).filter(i => i >= 0);
  return diff.length === 2 && diff[1] === diff[0] + 1 && got[diff[0]] === parts[diff[1]] && got[diff[1]] === parts[diff[0]]; // deux morceaux voisins inversés
}

/**
 * Aides de l'orthographe : écouter le mot (normal ou lent), puis, à la demande, le nombre de syllabes,
 * la première lettre, ou le mot montré 3 secondes (« je regarde, je cache, j'écris »). Une aide ne retire rien ;
 * elle change seulement la récompense : la friandise rare est pour un mot écrit sans aide.
 */
function spellHelp(it, used) {
  const en = !!it.en, out = h('p', { class: 'hint spell-hint', 'aria-live': 'polite' });
  const base = it.answer.slice(it.prefix.length);
  const give = (b, text) => { used(); b.disabled = true; out.textContent = text; };
  const n = it.syllables.length, dots = it.syllables.map(() => '●').join(' ');
  const syl = h('button', { type: 'button', class: 'chip', onclick: () => give(syl, en ? `🎵 ${n} ${n > 1 ? 'syllables' : 'syllable'}: ${dots}` : `🎵 ${n} syllabe${n > 1 ? 's' : ''} : ${dots}`) }, en ? '🎵 Syllables' : '🎵 Syllabes');
  const first = h('button', { type: 'button', class: 'chip', onclick: () => give(first, en ? `🔤 It starts with “${base[0]}”.` : `🔤 Il commence par « ${base[0]} ».`) }, en ? '🔤 First letter' : '🔤 Première lettre');
  const look = h('button', { type: 'button', class: 'chip', onclick: () => {
    give(look, ''); const w = h('strong', { class: 'peek', lang: 'en' }, it.answer); out.replaceChildren(w);
    setTimeout(() => { w.textContent = en ? '🙈 Now spell it!' : '🙈 À toi de l’écrire !'; }, 3000);
  } }, en ? '👀 Look (3 s)' : '👀 Regarder (3 s)');
  return h('div', { class: 'spell-help' },
    h('div', { class: 'row tight' },
      h('button', { type: 'button', class: 'btn hear', onclick: () => speak(it.hear, 'en-GB'), 'aria-label': 'Écouter le mot anglais' }, en ? '🔊 Listen' : '🔊 Écouter le mot'),
      h('button', { type: 'button', class: 'chip', onclick: () => speak(it.hear, 'en-GB', true), 'aria-label': 'Écouter le mot lentement' }, en ? '🐢 Slow' : '🐢 Lentement')),
    h('p', { class: 'hint', lang: en ? 'en' : null }, en ? 'Need help? Hints are free. No hint = a rare treat 🍯' : 'Besoin d’aide ? Les aides sont gratuites. Sans aide = une friandise rare 🍯'),
    h('div', { class: 'row tight' }, syl, first, look), out, clues(it, en));
}

/**
 * Pistes qui arrivent toutes seules quand un mot est difficile (déjà manqué, ou question qui revient) :
 * d'abord la première lettre, puis les syllabes, puis le mot à regarder 3 secondes. Jamais de reproche.
 */
function clues(it, en) {
  const lvl = (it.misses ?? 0) + (it.again ?? 0);
  if (!lvl || !it.syllables) return null;
  const base = it.answer.slice(it.prefix.length);
  // Toujours en anglais d'abord, puis l'aide en français juste en dessous.
  const pair = (e, f) => en ? [h('p', { lang: 'en' }, e), h('p', { class: 'hint' }, f)] : [h('p', {}, f)];
  const box = h('div', { class: 'clues', 'aria-live': 'polite' }, ...pair('This word is tricky. Here is some help.', 'Ce mot est difficile. Voici de l’aide.'),
    ...pair(`💡 A little clue: it starts with “${base[0]}”.`, `💡 Petite piste : il commence par « ${base[0]} ».`));
  if (lvl >= 2) box.append(...pair(`🎵 Say it slowly: ${it.syllables.join(' · ')}`, `🎵 Dis-le lentement : ${it.syllables.join(' · ')}`));
  if (lvl >= 3) {
    const w = h('strong', { class: 'peek', lang: 'en' }, it.answer);
    box.append(...pair('👀 Look at the word:', '👀 Regarde le mot :'), w);
    setTimeout(() => { w.textContent = en ? '🙈 Now spell it!' : '🙈 À toi de l’écrire !'; }, 4000);
  }
  return box;
}

/**
 * Remettre des étiquettes dans l'ordre, au doigt : on glisse une étiquette dans une case de la ligne,
 * on la déplace dans la ligne, ou on la renvoie en bas. Toucher une étiquette marche aussi.
 * Les cases vides sont numérotées : l'enfant voit où poser et combien il en reste.
 */
function arrange({ bank, total, lang, label, hint, checkLabel, allPlaced, lead, check }) {
  // Une case par place : une étiquette posée dans la case 3 reste dans la case 3, même si la 1 et la 2 sont encore vides.
  const built = Array(total).fill(null);
  const line = h('div', { class: 'line drop', role: 'group', 'aria-label': label, lang }), pool = h('div', { class: 'tiles pool', lang });
  const legend = h('p', { class: 'hint', hidden: true }, '🟩 En vert : à la bonne place. 🟥 En rouge : pas à la bonne place.');
  const near = (el, e, m = 14) => { const r = el.getBoundingClientRect(); return e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m; };
  const boxes = () => [...line.querySelectorAll('[data-box]')];
  /** La case la plus proche du doigt. */
  const spot = e => {
    let best = -1, d0 = Infinity;
    boxes().forEach(x => { const r = x.getBoundingClientRect(), d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)); if (d < d0) { d0 = d; best = +x.dataset.box; } });
    return best;
  };
  /** Poser t dans la case k : la lettre qui y était va à l'ancienne place de t (ou retourne en bas). */
  const put = (t, k) => {
    const from = built.indexOf(t), was = built[k];
    if (from >= 0) built[from] = null;
    built[k] = t;
    if (was && was !== t && from >= 0) built[from] = was;
  };
  let dragged = 0; // l'appui qui finit un glissement ne compte pas aussi comme un toucher

  function grab(e, t, b, tap) {
    if (e.button > 0 || b.disabled) return;
    const x0 = e.clientX, y0 = e.clientY, r = b.getBoundingClientRect();
    let ghost = null;
    const aim = k => boxes().forEach(x => x.classList.toggle('aim', +x.dataset.box === k));
    const move = ev => {
      if (ev.pointerId !== e.pointerId) return;
      if (!ghost) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 12) return; // petit mouvement : c'est un simple appui
        ghost = b.cloneNode(true);
        ghost.className = 'btn tile ghost'; ghost.setAttribute('aria-hidden', 'true'); ghost.removeAttribute('aria-label');
        Object.assign(ghost.style, { width: `${r.width}px`, height: `${r.height}px`, left: `${r.left}px`, top: `${r.top}px` });
        document.body.append(ghost); b.classList.add('lifted'); line.classList.add('target');
      }
      ev.preventDefault();
      ghost.style.transform = `translate(${ev.clientX - x0}px, ${ev.clientY - y0}px) scale(1.08)`;
      const over = near(line, ev);
      line.classList.toggle('over', over);
      aim(over ? spot(ev) : -1);
    };
    const end = ev => {
      if (ev.pointerId !== e.pointerId) return;
      removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
      if (!ghost) return;
      ghost.remove(); aim(-1); b.classList.remove('lifted'); line.classList.remove('target', 'over');
      if (ev.type === 'pointercancel') return;
      dragged = Date.now();
      if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 24) tap(); // le doigt a à peine bougé : c'était un toucher
      else if (near(line, ev)) put(t, spot(ev));
      else if (built.includes(t)) built[built.indexOf(t)] = null; // lâchée hors de la ligne : l'étiquette retourne en bas
      draw();
    };
    addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  }

  const tile = (t, k) => {
    const tap = () => { if (k >= 0) built[k] = null; else built[built.indexOf(null)] = t; }; // toucher : dans la première case vide, ou retour en bas
    const b = btn(t.w, () => { if (Date.now() - dragged > 500) { tap(); draw(); } }, 'tile drag');
    if (k >= 0) b.dataset.box = k;
    b.addEventListener('pointerdown', e => grab(e, t, b, tap));
    return b;
  };
  const verify = btn(checkLabel, () => {
    root.querySelectorAll('button').forEach(b => { b.disabled = true; });
    const { ok, places } = check(built.map(t => t.w));
    line.classList.add(ok ? 'right' : 'bad'); pool.replaceChildren();
    if (!ok) { line.querySelectorAll('.tile').forEach((x, i) => x.classList.add(places[i] ? 'good' : 'mine')); legend.hidden = false; }
  });
  function draw() {
    line.replaceChildren(...[lead, ...built.map((t, k) => t ? tile(t, k) : h('span', { class: 'slot', 'aria-hidden': 'true', 'data-box': k }, String(k + 1)))].filter(Boolean));
    const left = bank.filter(t => !built.includes(t));
    pool.replaceChildren(...(left.length ? left.map(t => tile(t, -1)) : [h('p', { class: 'hint' }, allPlaced ?? `Tout est placé. Relis, puis appuie sur « ${checkLabel} ».`)]));
    verify.disabled = built.includes(null);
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
  const nope = item.type === 'qcm' && item.nope?.[mine[0]]; // pourquoi le choix fait n'est pas le bon
  return [part(mine.length > 1 ? '❌ Tes erreurs' : '❌ Ta réponse', mine, 'faux'), nope && part(`🤔 Pourquoi pas « ${mine[0]} » ?`, [nope]), part(good.length > 1 ? '✅ Les bonnes réponses' : '✅ La bonne réponse', good), part('💡 Explication', [item.why, chosen].filter(Boolean))];
}

/** Un texte en écriture arabe : affiché plus grand, de droite à gauche. */
const arabic = isArabic;
function mark(b, cls, text) { b.classList.add(cls); b.append(h('small', {}, text)); }

/** Un mot nouveau est montré avant d'être demandé. */
function introCard(v, go, en = false) {
  return h('section', { class: 'card vocab' }, h('p', { class: 'tag' }, TIPS.look[en ? 1 : 0]), v.emoji && h('div', { class: 'picture' }, h('span', { class: 'pic', 'aria-hidden': 'true' }, v.emoji)),
    h('h2', { lang: 'en' }, v.word), h('p', { class: 'trad' }, v.fr), listen(v.word, 'en-GB', 'Écouter le mot'),
    v.ex && h('div', { class: 'exemple' }, h('p', { lang: 'en' }, v.ex), v.exFr && h('p', { class: 'trad' }, v.exFr), listen(v.ex, 'en-GB', 'Écouter la phrase')), btn('J’ai bien regardé', go));
}

/**
 * Question d'écoute : le mot anglais n'est pas écrit. Un seul gros bouton pour l'entendre,
 * une phrase qui le dit clairement, et le mot écrit à un clic si l'enfant n'entend pas.
 */
export function wordToHear(word, en = false) {
  const show = btn(en ? '👀 I can’t hear it: show the word' : '👀 Je n’entends pas : montrer le mot', () => show.replaceWith(h('p', { class: 'shown', lang: 'en' }, word)), 'soft small');
  return h('div', { class: 'ecoute-mot' },
    h('p', { class: 'tag', lang: en ? 'en' : null }, en ? '👂 The English word is not written. Listen to it.' : '👂 Le mot anglais n’est pas écrit. Écoute-le.'),
    h('div', { class: 'row tight' },
      h('button', { type: 'button', class: 'btn hear', onclick: () => speak(word, 'en-GB'), 'aria-label': 'Écouter le mot anglais' }, '🔊 Écouter le mot'),
      h('button', { type: 'button', class: 'chip', onclick: () => speak(word, 'en-GB', true), 'aria-label': 'Écouter le mot lentement' }, '🐢 Lentement')),
    show,
    h('p', { class: 'hint', lang: en ? 'en' : null }, en ? 'Then tap the French word below ⬇️' : 'Puis touche sa traduction en français, juste en dessous ⬇️'));
}

/** Question d'une leçon d'anglais : la question et la consigne sont écrites en anglais, le français reste à un toucher. */
function englishHead(item, en, retry) {
  const kind = item.audio ? 'listen' : item.type;
  const { toggle, box } = frenchToggle([retry && TIPS.retry[0], frenchHelp(item), TIPS[kind]?.[0]]);
  if (item.audio) return [h('h2', { lang: 'en' }, en.q), wordToHear(item.audio, true), h('div', { class: 'row tight' }, toggle), box];
  return [h('h2', { lang: 'en' }, en.q), TIPS[kind] && kind !== 'order' && kind !== 'spell' && kind !== 'match' && kind !== 'sort' ? h('p', { class: 'hint', lang: 'en' }, TIPS[kind][1]) : null,
    h('div', { class: 'row tight' }, listen(en.say, 'en-GB', 'Écouter la question'),
    en.french ? h('button', { type: 'button', class: 'chip', onclick: () => speak(en.french, 'fr-FR') }, 'Écouter le mot français') : null, toggle), box];
}

/** Après la réponse, la phrase anglaise en français : même trouvée par chance, l'enfant repart avec le sens et les mots. */
function frenchOf(item) {
  const fr = item.type === 'order' && item.lang === 'en' && (item.fr ?? PHRASES_FR[item.answer]);
  return fr ? h('div', { class: 'info' }, h('p', {}, h('strong', {}, '🇫🇷 En français : '), fr), listen(fr, 'fr-FR', 'Écouter en français')) : null;
}

const YES = ['Oui, c’est la bonne réponse !', 'Bravo, tu as trouvé !', 'C’est juste, bien joué !'];

/**
 * Lance une série. onAnswer({ item, correct, retry }) est appelé à chaque réponse corrigée.
 * Une question manquée revient une seule fois à la fin, pour s'entraîner : elle n'est pas recomptée.
 * untilRight (les soins du renard) : elle revient jusqu'à trois fois, pour que l'élève puisse toujours finir de soigner.
 */
/** Série en cours gardée sur le téléphone : l'enfant qui sort peut revenir et continuer (pendant 3 jours). */
const KEEP_DAYS = 3;
const keptKey = key => `serie:${child()}:${key}`;
export const keptSeries = key => { const s = key && device.get(keptKey(key)); return s && Date.now() - s.at < KEEP_DAYS * 864e5 && s.i <= s.queue.length ? s : null; }; // i = longueur : tout est répondu, il ne manquait que la fin

export function runSeries(root, items, { onAnswer, onFree, onEnd, onResume, english = false, vocab = [], reward = false, untilRight = false, keep = null, meta = null }) {
  const queue = items.map(item => ({ item, retry: false }));
  let i = 0, good = 0, first = 0, shown = 0;
  const gained = []; // nourriture des renards gagnée pendant la série
  const buddy = companion(reward); // le renard qui accompagne la série
  const cat = child() === 'lina' && !english; // avec Lina, l'application parle comme Calinette
  const remember = (at = i) => { if (keep) try { device.set(keptKey(keep), { at: Date.now(), i: at, good, first, gained, meta, queue }); } catch { /* téléphone plein : la série continue sans être gardée */ } };

  function show() {
    stop();
    if (i >= queue.length) { if (keep) device.set(keptKey(keep), null); return onEnd({ good, total: first, gained, cured: buddy.cured }); }
    remember();
    const { item, retry, tries = 0, other } = queue[i], lang = voice(item), inside = item.quiet || item.type === 'spell' ? null : quoted(item.q), built = item.type === 'order' || item.type === 'spell';
    if (item.intro && !queue[i].seen) {
      queue[i].seen = true;
      root.replaceChildren(bar(i, queue.length, english ? `Question ${i + 1} of ${queue.length}` : `Question ${i + 1} sur ${queue.length}`), introCard(item.intro, show, english));
      return toTop(root);
    }
    const en = (typeof english === 'function' ? english(item) : english) ? inEnglish(item) : null;
    const feedback = h('div', { 'aria-live': 'polite' });
    const shownItem = item.ortho && retry ? { ...item, again: tries || 1 } : item; // en orthographe, une question qui revient arrive avec des pistes
    const body = FORMATS[item.type](en ? { ...shownItem, en: true, bins: en.bins ?? item.bins } : shownItem, (ok, answer) => {
      if (ok === null) onFree?.({ item, answer });
      else {
        if (!retry) { first++; if (ok) good++; else queue.push({ item: item.alt ?? item, retry: true, tries: 1, other: !!item.alt }); } // la question revient, posée autrement si possible
        else if (!ok && untilRight && tries < 3) queue.push({ item, retry: true, tries: tries + 1 });
        onAnswer({ item, correct: ok, retry, hinted: !!answer?.hinted, wrote: answer?.mine?.[0], rare: !!(item.ortho && !item.noRare && ok && !retry && !answer?.hinted && !answer?.almost) });
      }
      remember(i + 1); // la réponse est donnée : en revenant, on passe à la question suivante
      const next = btn(i + 1 < queue.length ? 'Continuer' : 'Terminer', () => { i++; show(); });
      const food = reward && ok ? foodOf({ format: item.audio ? 'ecoute' : item.type, itemId: item.id, notion: item.notion, rare: !!(item.ortho && !item.noRare && !retry && !answer?.hinted && !answer?.almost) }) : null;
      if (food) gained.push(food);
      buddy.answer(ok, item, food);
      feedback.replaceChildren(buddy.node, h('div', { class: `feedback ${ok === false ? 'learn' : 'yes'}` },
        h('strong', {}, ok === null ? 'Merci, ta réponse est gardée.' : answer?.almost ? (cat ? SCREEN.almost : 'Presque parfait ! 👍') : ok ? (cat ? SCREEN.right : YES)[i % (cat ? SCREEN.right : YES).length] : cat ? SCREEN.wrong(buddyName()) : 'Pas encore. Voici la correction.'), food && gainLine(food),
        answer?.almost ? [h('p', {}, 'Deux morceaux étaient inversés. C’est compté juste. Regarde bien le mot :'), h('p', { class: 'focus-word', lang: 'en' }, item.answer)] : null,
        ok === false ? correction(item, answer, vocab) : h('p', {}, ok === null ? `Tu as répondu : « ${answer} ». Tu pourras la vérifier en classe ou avec un adulte.` : item.why),
        item.pic && h('span', { class: 'smallpic', 'aria-hidden': 'true' }, item.pic),
        built || item.sentence ? listen(item.answer && built ? item.answer : item.sentence, lang, item.id.startsWith('mot:') ? 'Écouter le mot' : 'Écouter la phrase') : null,
        frenchOf(item), next));
      feedback.scrollIntoView({ block: 'nearest' });
      next.focus({ preventScroll: true });
    });
    const me = ++shown;
    // Question en anglais : lue une fois toute seule, juste après le renard (jamais les réponses, jamais quand il faut écouter un mot).
    // Avec Lina, c'est Calinette qui lit la question en français, juste après son encouragement.
    const readQ = (en || (cat && buddy.read)) && !item.audio && readQuestionOn() && !isMuted() ? () => setTimeout(() => { if (me === shown && root.isConnected && !feedback.childElementCount) en ? speak(en.say, 'en-GB') : buddy.read(item.q); }, 350) : null;
    buddy.start(i, queue.length, retry, item, readQ);
    root.replaceChildren(bar(i, queue.length, en ? `Question ${i + 1} of ${queue.length}` : `Question ${i + 1} sur ${queue.length}`), buddy.node,
      h('section', { class: 'card question' },
        retry && h('p', { class: 'tag', lang: en ? 'en' : null }, other ? 'On revoit la même notion, posée autrement.' : TIPS.retry[en ? 1 : 0]),
        item.extra && h('p', { class: 'tag' }, EXTRA_TAG),
        item.showPic && item.pic && h('span', { class: 'smallpic', 'aria-hidden': 'true' }, item.pic),
        en ? englishHead(item, en, retry) : item.audio ? [h('h2', {}, item.q), wordToHear(item.audio)] : [h('h2', {}, item.q), h('div', { class: 'row tight' }, listen(item.q, 'fr-FR', (item.lang === 'en' && inside) || built ? 'Écouter la consigne' : 'Écouter la question'),
          item.lang === 'en' && inside ? listen(item.listen ?? inside, 'en-GB', 'Écouter l’anglais') : null), item.show ? h('p', { class: 'ar-show', lang: 'ar', style: arabicStyle(item.show) }, item.show) : null],
        body, feedback));
    toTop(root);
    if (item.audio) speak(item.audio, 'en-GB');
  }
  // Une série laissée en route : l'enfant choisit de la continuer ou d'en commencer une nouvelle.
  const back = keptSeries(keep);
  if (!back) return show();
  const restore = () => { queue.splice(0, queue.length, ...back.queue); i = back.i; good = back.good; first = back.first; gained.push(...(back.gained ?? [])); onResume?.(back.meta); show(); };
  if (back.i >= back.queue.length) return restore(); // la dernière réponse était donnée : on montre directement la fin de la série
  const her = child() === 'lina';
  root.replaceChildren(h('section', { class: 'card end resume' },
    h('span', { class: 'pic', 'aria-hidden': 'true' }, her ? '😺' : '🦊'),
    h('h2', {}, her ? 'Miaou ! Tu avais commencé cette série.' : 'Tu avais commencé cette série.'),
    h('p', {}, `Tu ${her ? 't’étais arrêtée' : 't’étais arrêté'} à la question ${back.i + 1} sur ${back.queue.length}. Tes réponses déjà données sont gardées.`),
    btn('▶️ Continuer là où je me suis arrêté' + (her ? 'e' : ''), restore),
    btn('Commencer une nouvelle série', () => { device.set(keptKey(keep), null); show(); }, 'soft')));
  toTop(root);
}
