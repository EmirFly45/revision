// Arabe, avec les mains et les oreilles : tracer chaque lettre au doigt, voir ses formes dans un mot,
// puis fabriquer des syllabes (une lettre + a, i ou ou) et les écouter. Jamais de note ni de chrono.
import { h, btn, bar, icon, toTop } from '../core/ui.js';
import { speak, stop } from './voice.js';
import { arabicColor, arabicStyle } from './arabic.js';
import { LETTRES } from '../content/arabe-islam.js';

const AR = 'ar-SA';
const say = (text, done) => speak(text, AR, false, done);
const hearBtn = (text, label) => h('button', { type: 'button', class: 'chip hear', 'aria-label': label, onclick: () => say(text) }, icon('sound'));

// Ces lettres ne s'attachent jamais à la lettre qui suit : elles n'ont que deux formes.
const NOLEFT = 'اأإآدذرزو';
const TAT = 'ـ'; // le petit trait qui montre où la lettre s'attache
export const formsOf = c => NOLEFT.includes(c) ? [['seule', c], ['à la fin', TAT + c]]
  : [['seule', c], ['au début', c + TAT], ['au milieu', TAT + c + TAT], ['à la fin', TAT + c]];

function formsCard(x) {
  const forms = formsOf(x.c);
  return h('section', { class: 'card ar-forms' },
    h('h3', {}, `Les formes de ${x.c} dans un mot`),
    h('p', { class: 'hint' }, forms.length === 2 ? 'Cette lettre ne s’attache jamais à la lettre qui suit : elle a seulement 2 formes.' : 'Dans un mot, les lettres s’attachent : leur forme change un peu. Le petit trait montre où elle s’attache.'),
    h('div', { class: 'forms' }, forms.map(([label, f]) => h('button', { type: 'button', class: 'form', onclick: () => say(x.say), 'aria-label': `${x.c} ${label}` },
      h('span', { lang: 'ar', style: arabicStyle(x.c) }, f), h('small', {}, label)))));
}

/** Une zone où l'on repasse la lettre grise au doigt. Le téléphone regarde si le trait couvre la lettre sans trop en sortir. */
export function tracer(c, color = arabicColor(c) ?? '#185fa5') {
  const S = 260, dpr = Math.min(3, globalThis.devicePixelRatio || 1), font = `${Math.round(S * 0.78)}px "Geeza Pro", "Noto Naskh Arabic", "Damascus", "Arial", sans-serif`;
  const make = () => { const cv = document.createElement('canvas'); cv.width = cv.height = S * dpr; const g = cv.getContext('2d', { willReadFrequently: true }); g.scale(dpr, dpr); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; return [cv, g]; };
  const [guide, gg] = make(), [ink, ig] = make(), [mask, mg] = make(), [near, ng] = make();
  const Y = S * 0.5;
  // La lettre à suivre : pâle, bordée de pointillés de sa couleur.
  gg.fillStyle = '#e8eef4'; gg.fillText(c, S / 2, Y);
  gg.setLineDash([5, 5]); gg.lineWidth = 2; gg.strokeStyle = color; gg.strokeText(c, S / 2, Y);
  mg.fillText(c, S / 2, Y);
  ng.lineWidth = 34; ng.lineJoin = 'round'; ng.strokeText(c, S / 2, Y); ng.fillText(c, S / 2, Y);
  ig.lineWidth = 18; ig.lineCap = ig.lineJoin = 'round'; ig.strokeStyle = color;
  let last = null, drawn = false;
  const at = e => { const r = ink.getBoundingClientRect(); return [(e.clientX - r.left) * S / r.width, (e.clientY - r.top) * S / r.height]; };
  ink.addEventListener('pointerdown', e => { ink.setPointerCapture?.(e.pointerId); last = at(e); ig.beginPath(); ig.arc(last[0], last[1], 0.5, 0, 7); ig.stroke(); drawn = true; e.preventDefault(); });
  ink.addEventListener('pointermove', e => { if (!last) return; const p = at(e); ig.beginPath(); ig.moveTo(...last); ig.lineTo(...p); ig.stroke(); last = p; e.preventDefault(); });
  const up = () => { last = null; };
  ink.addEventListener('pointerup', up); ink.addEventListener('pointercancel', up); ink.addEventListener('pointerleave', up);
  ink.setAttribute('role', 'img'); ink.setAttribute('aria-label', `Zone pour tracer la lettre ${c} avec le doigt`);
  const box = h('div', { class: 'trace' }, guide, ink);
  return {
    box,
    clear() { ig.clearRect(0, 0, S, S); drawn = false; },
    /** good : la lettre est bien couverte ; sinon, ce qui manque. */
    check() {
      if (!drawn) return { good: false, why: 'empty' };
      const n = S * dpr, a = ig.getImageData(0, 0, n, n).data, m = mg.getImageData(0, 0, n, n).data, z = ng.getImageData(0, 0, n, n).data;
      let glyph = 0, covered = 0, inked = 0, inside = 0;
      for (let i = 3; i < a.length; i += 4 * 3) { // un point sur trois suffit
        const g = m[i] > 128, k = a[i] > 128;
        if (g) { glyph++; if (k) covered++; }
        if (k) { inked++; if (z[i] > 128) inside++; }
      }
      const cover = covered / Math.max(1, glyph), keep = inside / Math.max(1, inked);
      return { good: cover >= 0.5 && keep >= 0.7, why: cover < 0.5 ? 'more' : keep < 0.7 ? 'outside' : '', cover, keep };
    },
  };
}

/** Étape « Je trace les lettres » : une lettre à la fois, son nom à écouter, ses formes, puis la tracer. */
export function writeStep(root, l, nextBtn) {
  const list = l.letters?.length ? l.letters : (l.digits ?? []).map((c, i) => ({ c, name: String(i), say: i ? l.speak?.[i - 1] ?? c : 'صِفْر', digit: true }));
  let i = 0;
  const show = () => {
    stop();
    const x = list[i], last = i === list.length - 1, tr = tracer(x.c);
    const out = h('div', { 'aria-live': 'polite' });
    const next = last ? nextBtn : btn(x.digit ? 'Chiffre suivant' : 'Lettre suivante', () => { i++; show(); }, 'soft');
    const done = () => {
      const r = tr.check();
      const text = r.good ? `✅ Bravo ! Tu as bien tracé ${x.c}.`
        : r.why === 'empty' ? 'Pose ton doigt sur la lettre grise et repasse dessus.'
        : r.why === 'more' ? 'Continue : repasse sur toute la lettre grise, sans oublier les points.'
        : 'Ton trait sort de la lettre. Appuie sur « Effacer », puis repasse doucement dessus.';
      out.replaceChildren(h('div', { class: `feedback ${r.good ? 'yes' : 'learn'}` }, h('strong', {}, text)));
      if (r.good) say(x.say);
    };
    root.replaceChildren(
      h('p', { class: 'lead' }, x.digit ? 'Écoute le chiffre, puis repasse sur le chiffre gris avec ton doigt.' : 'Écoute la lettre, regarde ses formes, puis repasse sur la lettre grise avec ton doigt. Commence par le haut, sans oublier les points.'),
      bar(i, list.length, `${x.digit ? 'Chiffre' : 'Lettre'} ${i + 1} sur ${list.length}`),
      h('section', { class: 'card ar-letter' },
        h('div', { class: 'ar-head' }, h('span', { class: 'big', lang: 'ar', style: arabicStyle(x.c) }, x.c), h('span', { class: 'name' }, x.digit ? `= ${x.name}` : `On dit « ${x.name} »`), hearBtn(x.say, `Écouter ${x.c}`)),
        tr.box,
        h('div', { class: 'row tight' }, btn('✔️ J’ai fini', done, 'small'), btn('Effacer', () => { tr.clear(); out.replaceChildren(); }, 'soft small')),
        out),
      x.digit ? '' : formsCard(x),
      next);
    toTop(root);
  };
  if (list.length) show(); else root.replaceChildren(nextBtn);
}

// Les sons des lettres, écrits avec nos lettres, pour lire une syllabe fabriquée.
const SOUND = { ا: '', ب: 'b', ت: 't', ث: 'th', ج: 'dj', ح: 'H', خ: 'kh', د: 'd', ذ: 'dh', ر: 'r', ز: 'z', س: 's', ش: 'ch', ص: 'S', ض: 'D', ط: 'T', ظ: 'Dh', ع: '’', غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'w', ي: 'y' };
const VOWELS = [['a', '\u064E'], ['i', '\u0650'], ['ou', '\u064F']];
const written = (c, v) => (c === 'ا' ? (v === 1 ? 'إ' : 'أ') : c) + VOWELS[v][1]; // l'alif porte la hamza quand il a une voyelle
const latin = (c, v) => (SOUND[c] ?? '') + VOWELS[v][0];

/** Étape « Je fabrique des syllabes » : toucher une lettre (on entend son nom), choisir a, i ou ou, écouter le mot. */
export function workshop(root, l, nextBtn, { slots = 3 } = {}) {
  const letters = l.atelier;
  let cells = [];
  const word = h('p', { class: 'ar-word', lang: 'ar' }), sounds = h('p', { class: 'ar-sounds' }), grid = h('div', { class: 'slots' });
  const paint = (on = -1) => {
    grid.replaceChildren(...Array.from({ length: slots }, (_, k) => {
      const x = cells[k];
      if (!x) return h('div', { class: 'slot empty' }, h('span', {}, '+'));
      return h('div', { class: `slot${on === k ? ' on' : ''}`, style: `border-color:${arabicColor(x.c) ?? ''}` },
        h('span', { lang: 'ar', style: arabicStyle(x.c) }, written(x.c, x.v)),
        h('div', { class: 'vowels', role: 'group', 'aria-label': 'Voyelle' }, VOWELS.map(([n], v) => h('button', { type: 'button', class: `vw${x.v === v ? ' on' : ''}`, 'aria-pressed': String(x.v === v), onclick: () => { x.v = v; paint(); say(written(x.c, v)); } }, n))));
    }));
    word.replaceChildren(cells.map(x => written(x.c, x.v)).join(''));
    sounds.replaceChildren(cells.length ? cells.map(x => latin(x.c, x.v)).join(' · ') : 'Touche une lettre pour commencer.');
  };
  const put = c => { say(LETTRES[c]?.say ?? c); if (cells.length < slots) cells.push({ c, v: 0 }); paint(); };
  const readAll = () => { if (cells.length) say(cells.map(x => written(x.c, x.v)).join('')); };
  const bySyllable = () => { let k = 0; const step = () => { if (k >= cells.length) return paint(); paint(k); say(written(cells[k].c, cells[k].v), () => { k++; setTimeout(step, 250); }); }; step(); };
  const random = () => { cells = Array.from({ length: slots }, () => ({ c: letters[Math.floor(Math.random() * letters.length)], v: Math.floor(Math.random() * 3) })); paint(); readAll(); };
  root.replaceChildren(
    h('p', { class: 'lead' }, `1. Touche une lettre : tu entends son nom, et elle va dans une case. 2. Choisis sa voyelle : a, i ou ou. 3. Écoute ta syllabe ou ton mot.`),
    h('section', { class: 'card workshop' },
      h('div', { class: 'palette' }, letters.map(c => h('button', { type: 'button', class: 'tile', style: `color:${arabicColor(c) ?? ''};border-color:${arabicColor(c) ?? ''}`, 'aria-label': `${c}, ${LETTRES[c]?.name ?? ''}`, onclick: () => put(c) }, h('span', { lang: 'ar' }, c)))),
      grid, word, sounds,
      h('div', { class: 'tools' },
        btn('▶️ Lire le mot', readAll, 'small'), btn('Syllabe par syllabe', bySyllable, 'soft small'),
        btn('🎲 Au hasard', random, 'soft small'), btn('Effacer', () => { cells = []; paint(); }, 'soft small'))),
    nextBtn);
  paint();
}
