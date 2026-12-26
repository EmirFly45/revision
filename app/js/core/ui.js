// Petites briques d'interface. h() crée des éléments sans jamais injecter de HTML : un texte importé reste du texte.
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  return add(el, ...children);
}
/** Ajoute des enfants en ignorant les éléments absents (null, false). */
export function add(el, ...children) {
  el.append(...children.flat(Infinity).filter(c => c != null && c !== false).map(c => typeof c === 'string' ? typo(c) : c));
  return el;
}
/** Espaces insécables : un guillemet ou un point d'interrogation ne part jamais seul à la ligne. */
export const typo = t => t.replace(/« /g, '«\u00a0').replace(/ (?=[»?!:;%])/g, '\u00a0');

const SVG = 'http://www.w3.org/2000/svg';
export function s(tag, props = {}, ...children) {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(props)) if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (v != null) el.setAttribute(k, v);
  el.append(...children.flat());
  return el;
}

const PATHS = {
  sound: 'M4 9v6h4l5 4V5L8 9H4zM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12', mute: 'M4 9v6h4l5 4V5L8 9H4zM16.5 9.5l5 5M21.5 9.5l-5 5',
  mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21', back: 'M15 5l-7 7 7 7', check: 'M5 12.5l4.5 4.5L19 7.5',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11', scan: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 9h8M8 12h8M8 15h5',
  chart: 'M4 20h16M7 16v-5M12 16V6M17 16v-8', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', cloud: 'M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.1 9.6 4.2 4.2 0 0 0 7 18z',
};
export const icon = name => s('svg', { viewBox: '0 0 24 24', class: 'ico', 'aria-hidden': 'true' }, s('path', { d: PATHS[name] }));

export const btn = (label, onclick, cls = '', props = {}) => h('button', { type: 'button', class: `btn ${cls}`, onclick, ...props }, label);
export const bar = (done, total, label) => h('div', { class: 'progress' },
  h('div', { class: 'track', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(done), 'aria-label': label }, h('div', { class: 'fill', style: `width:${total ? 100 * done / total : 0}%` })),
  h('span', {}, label));
/** Remonter en haut de l'exercice. Sur une page à plusieurs parties (l'arabe), on remonte seulement au début de la partie,
 * et pas du tout au premier affichage : l'enfant commence par la première partie de la page. */
export function toTop(el) {
  const sec = el?.closest?.('.onepage-sec');
  if (!sec) return scrollTo(0, 0);
  if (sec.dataset.quiet) return void delete sec.dataset.quiet;
  sec.scrollIntoView({ block: 'start' });
}
export const accordion = (title, body, { open = false, emoji } = {}) => h('details', { class: 'acc', open },
  h('summary', {}, emoji && h('span', { class: 'emoji', 'aria-hidden': 'true' }, emoji), h('span', {}, title)), h('div', { class: 'acc-body' }, body));

let toastTimer, toastAt = 0;
/** À la navigation, un ancien message ne doit pas cacher le nouvel écran. */
export const clearOldToast = () => { if (Date.now() - toastAt > 1500) document.getElementById('toast').hidden = true; };
export function toast(text) {
  const t = document.getElementById('toast');
  t.textContent = text; t.hidden = false; toastAt = Date.now();
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 5000);
}

/** Confirmation dans la page, avec des mots clairs sur les deux boutons. */
export function ask(text, yes, no = 'Annuler') {
  return new Promise(ok => {
    const d = h('dialog', { class: 'ask' }, h('p', {}, text), h('div', { class: 'row' }, btn(no, () => d.close('no'), 'soft'), btn(yes, () => d.close('yes'))));
    d.addEventListener('close', () => { d.remove(); ok(d.returnValue === 'yes'); });
    document.body.append(d); d.showModal();
  });
}
export const fmtDate = t => new Date(t).toLocaleDateString('fr-BE', { day: 'numeric', month: 'long' });
export const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
export function download(blob, name) {
  const a = h('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}
