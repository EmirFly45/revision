import { h, add, icon, btn, toast, clearOldToast } from './core/ui.js';
import { init, onChange, status, device, child } from './core/store.js';
import { isMuted, setMuted, stop } from './learn/voice.js';
import { home, lessonView, stepView, courses, progress } from './views/student.js';
import { wordsView, spellingView } from './views/words.js';
import { addView, checkView, docView } from './views/import.js';
import { dashboard } from './views/parent.js';
import { foxesView } from './views/foxes.js';
import { seriesView } from './views/days.js';
import { healView } from './views/soins.js';
import { evaluationsView, evaluationView } from './views/evaluations.js';
import { preload } from './learn/recorded.js';
import { startUpdates, applyUpdate } from './core/update.js';
import { settings, welcome, childChips } from './views/settings.js';

const NAV = {
  eleve: [['', 'home', 'Aujourd’hui'], ['cours', 'book', 'Cours'], ['ajouter', 'scan', 'Scanner'], ['progres', 'chart', 'Progrès']],
  parent: [['', 'chart', 'Suivi'], ['cours', 'book', 'Cours'], ['ajouter', 'scan', 'Ajouter'], ['reglages', 'gear', 'Réglages']],
};
const top = document.getElementById('top'), main = document.getElementById('main'), nav = document.getElementById('nav');
const LIVE = new Set(['', 'cours', 'progres']); // écrans rafraîchis quand l'autre téléphone envoie du nouveau
let turn = 0, route = '';

function header() {
  const sub = route.includes('/') || route === 'mots' || route === 'orthographe' || route === 'renards' || route === 'series' || route === 'soigner' || route === 'evaluations';
  const st = { local: 'Non relié', syncing: 'Synchro…', ok: 'Synchronisé', offline: 'Hors ligne', error: 'À réessayer', auth: 'À reconnecter' }[status.state];
  top.replaceChildren();
  add(top,
    sub ? h('button', { type: 'button', class: 'icon', 'aria-label': 'Revenir en arrière', onclick: back }, icon('back')) : h('a', { class: 'brand', href: '#/' }, 'Révision'),
    h('span', { class: 'grow' }),
    h('a', { class: `sync ${status.state}`, href: '#/reglages', 'aria-label': `État de la synchronisation : ${st}` }, icon('cloud'), st),
    h('button', { type: 'button', class: 'icon', 'aria-pressed': String(!isMuted()), 'aria-label': isMuted() ? 'Activer le son' : 'Couper le son', onclick: () => { setMuted(!isMuted()); header(); toast(isMuted() ? 'Le son est coupé.' : 'Le son est activé.'); } }, icon(isMuted() ? 'mute' : 'sound')),
    device.get('role') === 'eleve' && h('a', { class: 'icon', href: '#/reglages', 'aria-label': 'Réglages' }, icon('gear')));
}
function back() { const p = route.split('/'); location.hash = p[0] === 'soigner' ? '#/renards' : p[0] === 'mots' && p[1] && p[1] !== 'choisir' ? '#/mots/choisir' : ['mots', 'orthographe', 'renards', 'series', 'evaluations'].includes(p[0]) ? '#/' : p[0] === 'evaluation' ? '#/evaluations' : p[0] === 'lecon' && p[2] ? `#/lecon/${p[1]}` : p[0] === 'lecon' && device.get('role') === 'eleve' ? '#/' : '#/cours'; }

function render(keepScroll) {
  const me = ++turn, alive = () => me === turn, y = scrollY;
  stop(); clearOldToast();
  route = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  const role = device.get('role'), [a, b, c] = route.split('/');
  // Une vue remplacée garde son propre conteneur : une lecture longue ne peut pas écraser l'écran suivant.
  const root = h('div', { class: 'view' }); main.replaceChildren(root);
  document.body.dataset.role = role ?? '';
  // Le design de l'enfant : celui du téléphone de l'élève, ou celui de l'enfant suivi sur le téléphone du parent.
  document.body.dataset.child = role ? child() : '';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', role && child() === 'lina' ? '#9ad6f7' : '#12507b');
  nav.hidden = !role;
  if (!role) { top.replaceChildren(h('span', { class: 'brand' }, 'Révision')); return welcome(root, () => render()); }
  header();
  nav.replaceChildren(...NAV[role].map(([p, i, l]) => h('a', { href: '#/' + p, 'aria-current': a === p ? 'page' : null }, icon(i), h('span', {}, l))));
  // Le parent choisit l'enfant suivi : le suivi et les cours sont ceux de cet enfant (l'ajout de cours demande pour qui).
  if (role === 'parent' && ['', 'cours'].includes(a)) add(root, h('div', { class: 'filter kids', role: 'group', 'aria-label': 'Enfant suivi' }, childChips(() => render())));
  const views = { '': () => role === 'parent' ? dashboard(root) : home(root), cours: () => courses(root), mots: () => wordsView(root, b), orthographe: () => spellingView(root), ajouter: () => addView(root), relire: () => checkView(root, b, alive), document: () => docView(root, b), progres: () => progress(root), renards: () => foxesView(root), series: () => seriesView(root), soigner: () => healView(root), evaluations: () => evaluationsView(root), evaluation: () => evaluationView(root, b), reglages: () => settings(root, alive), lecon: () => c ? stepView(root, b, c) : lessonView(root, b) };
  const oops = e => { console.error(e); if (alive()) root.replaceChildren(h('h1', {}, 'Cet écran n’a pas pu s’afficher.'), h('p', {}, 'Les données sont conservées. Revenez à l’accueil et réessayez.'), btn('Retour à l’accueil', () => { location.hash = '#/'; render(); })); };
  try { Promise.resolve((views[a] ?? views[''])()).catch(oops); } catch (e) { oops(e); }
  scrollTo(0, keepScroll ? y : 0);
}

addEventListener('hashchange', () => { render(); applyUpdate(); });
onChange(what => {
  if (what === 'status') { if (device.get('role')) header(); }
  else if (LIVE.has(route) && !main.querySelector('details[open]')) render(true);
});

try { await init(); render(); }
catch (e) { console.error(e); main.replaceChildren(h('h1', {}, 'Le stockage de ce navigateur est bloqué.'), h('p', {}, 'Ouvrez l’application en dehors de la navigation privée, puis réessayez.')); }

startUpdates(() => LIVE.has(route));
// Les voix des leçons se téléchargent en arrière-plan : la lecture marche ensuite sans connexion.
setTimeout(() => { if (device.get('role') === 'eleve') preload(); }, 5000);
