// Animations pilotées par des données : morph (une terminaison change), swap (les mots échangent leur place), build (la phrase se construit).
import { h, btn } from '../core/ui.js';
import { listen, speak } from './voice.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ROLE = { s: 'r-sujet', v: 'r-verbe', e: 'r-fin' };

const TYPES = {
  morph(a) {
    const stage = h('div', { class: 'stage', lang: a.lang }), note = h('p', { class: 'note', 'aria-live': 'polite' }), tools = h('div', {});
    const join = f => f.parts.map(([t, r], i) => (i && r !== 'e' ? ' ' : '') + t).join('');
    const tabs = a.frames.map((f, i) => btn(f.label, () => show(i), 'tile'));
    function show(i) {
      const f = a.frames[i];
      tabs.forEach((b, k) => { b.classList.toggle('sel', k === i); b.setAttribute('aria-pressed', String(k === i)); });
      const nodes = [];
      // La terminaison reste collée à son mot.
      for (const [t, r] of f.parts) {
        const part = h('span', { class: ROLE[r] ?? '' }, t);
        if (r === 'e' && nodes.length) nodes.at(-1).append(part); else nodes.push(h('span', { class: 'word' }, part));
      }
      stage.replaceChildren(...nodes);
      if (!calm()) stage.querySelectorAll('.r-fin').forEach(n => n.animate([{ transform: 'translateY(-28px)', opacity: 0 }, { transform: 'translateY(4px)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 650, easing: 'ease-out' }));
      note.textContent = f.note;
      tools.replaceChildren(listen(join(f), a.lang === 'en' ? 'en-GB' : 'fr-FR', 'Écouter'));
    }
    show(0);
    return h('div', {}, h('div', { class: 'tiles' }, tabs), stage, note, tools);
  },

  swap(a) {
    let k = 0, turned = false;
    const stage = h('div', { class: 'stage', lang: 'en' }), tools = h('div', {}), count = h('p', { class: 'hint' });
    const go = btn('', () => { turned = !turned; move(); }), next = btn('Voir une autre phrase', () => { k = (k + 1) % a.pairs.length; turned = false; draw(); }, 'soft');
    let nodes = [], end;
    const cap = (t, up) => up ? t[0].toUpperCase() + t.slice(1) : t === 'I' ? t : t[0].toLowerCase() + t.slice(1);
    function arrange() {
      const p = a.pairs[k], order = turned ? p.to : p.from.map((_, i) => i);
      order.forEach((n, pos) => { nodes[n].firstChild.textContent = cap(p.from[n][0], pos === 0); });
      end.textContent = turned ? '?' : '.';
      stage.replaceChildren(...order.map(n => nodes[n]), end);
      go.textContent = turned ? 'Revenir à la phrase de départ' : 'Transformer en question';
      count.textContent = `Phrase ${k + 1} sur ${a.pairs.length}`;
      tools.replaceChildren(listen(turned ? p.b : p.a, 'en-GB', 'Écouter'));
    }
    function draw() { nodes = a.pairs[k].from.map(([t, r]) => h('span', { class: 'word' }, h('span', { class: ROLE[r] ?? '' }, t))); end = h('span', { class: 'word stop' }, '.'); arrange(); }
    function move() { // on mesure avant et après, puis on anime la différence : l'œil suit chaque mot
      const before = nodes.map(n => n.getBoundingClientRect());
      arrange();
      if (!calm()) nodes.forEach((n, i) => {
        const r = n.getBoundingClientRect(), dx = before[i].left - r.left, dy = before[i].top - r.top, lift = dx ? (i === 1 ? -34 : 34) : 0;
        n.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx / 2}px,${dy / 2 + lift}px)` }, { transform: 'none' }], { duration: 1100, easing: 'ease-in-out' });
      });
    }
    draw();
    return h('div', {}, count, stage, h('p', { class: 'legend' }, h('span', { class: 'r-sujet' }, 'sujet'), ' ', h('span', { class: 'r-verbe' }, 'verbe')), tools, h('div', { class: 'row' }, go, next));
  },

  build(a) {
    let k = 0, run = 0;
    const stage = h('div', { class: 'stage', lang: a.lang }), tools = h('div', {}), count = h('p', { class: 'hint' });
    async function play() {
      const me = ++run, words = a.sentences[k].split(/\s+/);
      count.textContent = `Phrase ${k + 1} sur ${a.sentences.length}`;
      stage.replaceChildren();
      tools.replaceChildren(listen(a.sentences[k], a.lang === 'en' ? 'en-GB' : 'fr-FR', 'Écouter la phrase'));
      for (const w of words) {
        if (me !== run || (!stage.isConnected && stage.childElementCount > 1)) return;
        const n = h('span', { class: 'word' }, w); stage.append(n);
        if (!calm()) { n.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 350 }); await new Promise(r => setTimeout(r, 480)); }
      }
    }
    play();
    return h('div', {}, count, stage, tools, h('div', { class: 'row' }, btn('Revoir cette phrase', play, 'soft'), a.sentences.length > 1 && btn('Voir une autre phrase', () => { k = (k + 1) % a.sentences.length; play(); }, 'soft')));
  },
};

export const animation = a => h('section', { class: 'card' }, h('h2', {}, a.title), h('p', { class: 'rule' }, a.rule), TYPES[a.type](a));
export { speak };
