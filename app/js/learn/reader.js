// Lecteur de « Fais-moi la leçon » : une partie à la fois, la phrase lue est surlignée.
// La lecture s'arrête à la fin de chaque partie : l'élève décide quand continuer.
import { h, add, btn, bar } from '../core/ui.js';
import { device } from '../core/store.js';
import { speak, stop, isMuted, hasVoice } from './voice.js';

export function reader(parts, { onEnd }) {
  const node = h('div', {});
  let p = 0, i = 0, playing = false, timer = 0, rows = [], main, next;

  const update = () => {
    const lines = parts[p].lines, over = i >= lines.length;
    rows.forEach((r, k) => { r.classList.toggle('now', k === i && (playing || i > 0)); k === i && playing ? r.setAttribute('aria-current', 'true') : r.removeAttribute('aria-current'); });
    main.textContent = playing ? 'Pause' : over ? 'Relire cette partie' : i ? 'Continuer la lecture' : 'Lire cette partie';
    main.classList.toggle('soft', over); next.classList.toggle('soft', !over);
    if (playing) rows[i]?.scrollIntoView({ block: 'nearest' });
  };
  const pause = () => { clearTimeout(timer); playing = false; stop(); update(); };
  function play() {
    clearTimeout(timer);
    const lines = parts[p].lines;
    if (i >= lines.length) i = 0;
    const { say, lang } = lines[i];
    const ok = speak(say, lang, device.get('slow') === true, finished => {
      if (!node.isConnected) return;
      if (!finished) { playing = false; return update(); }
      i++;
      if (i < lines.length) timer = setTimeout(play, 350); else { playing = false; update(); }
    });
    playing = ok;
    // Sans voix pour cette langue, la lecture reprendra à la phrase suivante au lieu de rester bloquée.
    if (!ok && !isMuted() && !hasVoice(lang)) i++;
    update();
  }
  const show = k => { pause(); p = k; i = 0; draw(); scrollTo(0, 0); };

  function draw() {
    const part = parts[p], last = p + 1 === parts.length;
    rows = part.lines.map((x, k) => h('button', { type: 'button', class: `say ${x.kind}`, lang: x.lang.slice(0, 2), onclick: () => { pause(); i = k; play(); } }, x.text));
    main = btn('', () => playing ? pause() : play());
    next = btn(last ? 'Terminer la lecture' : 'Partie suivante', () => { if (last) { pause(); return onEnd(); } show(p + 1); play(); });
    const slow = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', onclick: () => { device.set('slow', device.get('slow') !== true); tone(); if (playing) { pause(); play(); } } }, '🐢 Lecture lente');
    const tone = () => { const on = device.get('slow') === true; slow.classList.toggle('sel', on); slow.setAttribute('aria-pressed', String(on)); };
    tone();
    node.replaceChildren();
    add(node, bar(p + 1, parts.length, `Partie ${p + 1} sur ${parts.length}`),
      h('section', { class: 'card' }, h('span', { class: 'emoji', 'aria-hidden': 'true' }, part.icon), h('div', { class: 'says' }, rows)),
      h('p', { class: 'hint' }, 'Appuie sur une phrase pour l’écouter encore.'),
      h('div', { class: 'player' }, main, slow),
      h('div', { class: 'row' }, p > 0 && btn('Partie précédente', () => show(p - 1), 'soft'), next));
    update();
  }
  draw();
  return node;
}
