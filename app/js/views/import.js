// Ajouter un cours : classer -> photographier ou choisir un PDF -> vérifier -> relire le texte -> leçon prête.
import { h, add, s, btn, accordion, toast, ask, download, plural } from '../core/ui.js';
import { list, get, save, saveFor, remove, removeFor, saveFile, getFile, syncNow, uid, device, child, setChild, CHILDREN, childName } from '../core/store.js';
import { SUBJECTS, subject } from '../content/subjects.js';
import { rectify, enhance, legibility, validQuad, rotateQuarter, inkMap } from '../import/scanner.js';
import { findPage, makePage } from '../import/scan.js';
import { loadPhoto, pixels, toCanvas, resized, toJpeg } from '../import/photo.js';
import { buildPdf, openPdf, renderPage, extractText } from '../import/pdf.js';
import { readPages } from '../import/ocr.js';
import { build } from '../learn/generator.js';
import { lintText } from '../core/quality.js';

const go = p => { location.hash = '#/' + p; };
const MAX = 50 * 1024 * 1024, MAX_SHOTS = 20;
const paint = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
const busy = text => h('section', { class: 'card end', 'aria-live': 'polite' }, h('div', { class: 'spinner', 'aria-hidden': 'true' }), h('p', {}, text));

export function addView(root) {
  // Aucune matière cochée d'office : le parent (ou l'élève) choisit à quel cours vont les photos.
  const meta = { mode: 'revision', subject: null, other: '', title: '', for: device.get('role') === 'parent' ? 'both' : child() }; // parent : « Les deux » par défaut
  const pages = [];
  let queue = [], total = 0; // captures d'écran choisies ensemble, vérifiées l'une après l'autre
  const choice = (name, options, key) => h('fieldset', {}, h('legend', {}, name), h('div', { class: 'choices' }, options.map(([v, label, sub]) =>
    h('label', { class: 'pick' }, h('input', { type: 'radio', name: key, value: v, checked: meta[key] === v, onchange: () => { meta[key] = v; if (key === 'subject') { otherBox.hidden = v !== 'autre'; if (v === 'autre') other.focus(); } titles(); } }), h('span', {}, label, sub && h('small', {}, sub))))));
  const dl = h('datalist', { id: 'titres' });
  const titles = () => dl.replaceChildren(...[...new Set(list('lesson').filter(l => l.subject === meta.subject).map(l => l.title))].map(t => h('option', { value: t })));
  // « Autre matière » : son nom s'écrit librement (exemple : Néerlandais, Éveil, Arabe).
  const other = h('input', { type: 'text', placeholder: 'Exemple : Néerlandais', autocomplete: 'off', oninput: e => { meta.other = e.target.value; } });
  const otherBox = h('label', { hidden: true }, 'Quelle est cette matière ?', other);
  const title = h('input', { type: 'text', list: 'titres', placeholder: 'Facultatif. Exemple : Les adjectifs', oninput: e => { meta.title = e.target.value; } });

  function form() {
    titles();
    const camera = h('input', { type: 'file', accept: 'image/*', capture: 'environment', class: 'sr', onclick: e => { if (!ready()) e.preventDefault(); }, onchange: e => photo(e.target.files[0]) });
    // Plusieurs photos de la galerie d'un coup : chacune est redressée (4 coins), puis vérifiée, l'une après l'autre.
    const gallery = h('input', { type: 'file', accept: 'image/*', multiple: true, class: 'sr', onclick: e => { if (!ready()) e.preventDefault(); }, onchange: e => photos([...e.target.files]) });
    const pdf = h('input', { type: 'file', accept: 'application/pdf,.pdf', class: 'sr', onclick: e => { if (!ready()) e.preventDefault(); }, onchange: e => importPdf(e.target.files[0]) });
    root.replaceChildren(h('h1', {}, 'Ajouter un cours'),
      // Sur le téléphone du parent : le cours va à l'enfant choisi ici (ou aux deux). Sur celui d'un élève : à cet élève.
      device.get('role') === 'parent' ? h('fieldset', { class: 'for-whom' }, h('legend', {}, 'Pour qui est ce cours ?'), h('div', { class: 'choices' },
        [...CHILDREN.map(c => [c.id, c.name]), ['both', 'Les deux', 'La même leçon apparaît chez Mehdi et chez Lina.']].map(([v, label, sub]) =>
          h('label', { class: 'pick' }, h('input', { type: 'radio', name: 'for', value: v, checked: meta.for === v, onchange: () => { meta.for = v; if (v !== 'both') { setChild(v); document.body.dataset.child = v; } titles(); } }), h('span', {}, label, sub && h('small', {}, sub))))))
        : h('p', { class: 'info' }, `Ce cours sera ajouté pour ${childName()}.`),
      choice('À quoi va servir ce document ?', [['revision', 'Réviser un cours déjà vu en classe'], ['preparation', '🧭 Préparer le prochain cours', 'La feuille n’a pas encore été faite en classe.']], 'mode'),
      choice('Pour quel cours sont les photos ?', SUBJECTS.map(x => [x.id, `${x.icon} ${x.label}`]), 'subject'), otherBox,
      h('label', {}, 'Quel est le nom de la leçon ? (facultatif)', title), dl,
      h('h2', {}, 'Choisis comment ajouter le document'),
      h('div', { class: 'choices' }, h('label', { class: 'btn' }, '📷 Scanner une page de cours', camera), h('label', { class: 'btn soft' }, '🖼️ Choisir des photos déjà prises', gallery), capturePick('📱 Choisir des captures d’écran'), h('label', { class: 'btn soft' }, '📄 Déposer un fichier PDF', pdf)));
  }
  // Le nom est facultatif : vide, il devient « Français, fiche du 25 décembre » (on peut le changer à la relecture).
  const ready = () => {
    const ask = (msg, el) => { toast(msg); el?.scrollIntoView({ block: 'center' }); el?.focus(); return false; };
    if (!meta.subject) return ask('Choisis d’abord le cours : les photos iront dans ce cours.', root.querySelector('input[name=subject]'));
    if (meta.subject === 'autre' && !meta.other.trim()) return ask('Écris le nom de la matière.', other);
    if (!meta.title.trim()) { meta.title = `${meta.subject === 'autre' ? meta.other.trim() : subject(meta.subject).label}, fiche du ${new Date().toLocaleDateString('fr-BE', { day: 'numeric', month: 'long' })}`; title.value = meta.title; } return true; };

  const capturePick = label => h('label', { class: 'btn soft' }, label, h('input', { type: 'file', accept: 'image/*', multiple: true, class: 'sr', onclick: e => { if (!ready()) e.preventDefault(); }, onchange: e => captures([...e.target.files]) }));
  const shotAdvice = v => v.ok ? v : { ok: false, problems: ['Le texte est peut-être petit ou peu visible sur cette capture.'] };
  // Série rapide : chaque photo (ou capture) est redressée et rendue nette toute seule, sans écran de réglage.
  // On ne règle à la main que les pages signalées ⚠️, depuis la liste des pages.
  let editing = null; // index de la page en cours de réglage manuel
  function photos(files) { enqueue(files, false); }
  function captures(files) { enqueue(files, true); }
  function enqueue(files, shot) {
    if (!files.length || !ready()) return;
    if (files.length > MAX_SHOTS) toast(`Tu peux choisir ${MAX_SHOTS} images à la fois. Les suivantes pourront être ajoutées après.`);
    queue = files.slice(0, MAX_SHOTS).map(file => ({ file, shot })); total = queue.length;
    nextShot();
  }
  async function nextShot() {
    const item = queue.shift();
    if (!item) return pages.length ? summary() : form();
    root.replaceChildren(busy(total > 1 ? `Page ${total - queue.length} sur ${total} en préparation…` : 'La page est en préparation…')); await paint();
    try { pages.push(await auto(item.file, item.shot)); } catch (e) { console.warn(e); toast('Une image n’a pas pu être lue. Elle est laissée de côté.'); }
    nextShot();
  }
  async function auto(file, shot) {
    const src = await loadPhoto(file), { found, q } = findPage(src, shot), { canvas: page, verdict, turn } = makePage(src, q, shot);
    return { canvas: resized(page, 600), jpeg: await toJpeg(page), width: page.width, height: page.height, file, shot, q, turn, warn: !found || !verdict.ok };
  }
  // Un quart de tour de plus, dans le sens des aiguilles d'une montre (si la page n'a pas été remise à l'endroit).
  async function turnPage(i) {
    const p = pages[i];
    root.replaceChildren(busy('La page tourne…')); await paint();
    const { canvas: page } = makePage(await loadPhoto(p.file), p.q, p.shot, ((p.turn ?? 0) + 1) % 4);
    pages[i] = { ...p, canvas: resized(page, 600), jpeg: await toJpeg(page), width: page.width, height: page.height, turn: ((p.turn ?? 0) + 1) % 4 };
    summary();
  }
  async function photo(file) { if (file && ready()) { queue = [{ file, shot: false }]; total = 1; nextShot(); } else form(); }
  // Réglage manuel d'une page déjà dans la liste.
  async function fix(i) {
    editing = i; const p = pages[i];
    root.replaceChildren(busy('La page s’ouvre…')); await paint();
    corners(await loadPhoto(p.file), p.q.map(c => ({ ...c })), true, p.shot);
  }

  // shot : capture d'écran déjà droite, sans ombre ; on peut seulement la recadrer.
  function corners(src, q, found, shot = false) {
    const W = src.width, H = src.height, r = W * 0.035;
    const view = resized(src, 1200), poly = s('polygon', { class: 'quad' });
    const loupe = h('canvas', { class: 'loupe', width: 240, height: 240, hidden: true });
    const handles = q.map((p, i) => s('g', { class: 'handle', tabindex: 0, role: 'button', 'aria-label': ['Coin en haut à gauche', 'Coin en haut à droite', 'Coin en bas à droite', 'Coin en bas à gauche'][i] }, s('circle', { r: r * 2, class: 'hit' }), s('circle', { r, class: 'dot' })));
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'overlay' }, poly, handles);
    const keep = btn('Les coins sont bien placés', async () => {
      root.replaceChildren(busy('La page est redressée et rendue plus nette…')); await paint();
      const flat = rotateQuarter(rectify(pixels(src), q), pages[editing]?.turn ?? 0), verdict = legibility(flat);
      const img = shot ? flat : enhance(flat);
      review(src, q, toCanvas(img), shot ? shotAdvice(verdict) : verdict, shot);
    });
    const draw = () => {
      poly.setAttribute('points', q.map(p => `${p.x},${p.y}`).join(' '));
      handles.forEach((g, i) => g.setAttribute('transform', `translate(${q[i].x} ${q[i].y})`));
      const ok = validQuad(q, W, H); keep.disabled = !ok; poly.classList.toggle('bad', !ok);
    };
    const set = (i, x, y) => { q[i] = { x: Math.min(W - 1, Math.max(0, x)), y: Math.min(H - 1, Math.max(0, y)) }; draw(); };
    const zoom = i => {
      const c = loupe.getContext('2d'), z = W * 0.06; c.fillStyle = '#14263a'; c.fillRect(0, 0, 240, 240);
      c.drawImage(src, q[i].x - z, q[i].y - z, z * 2, z * 2, 0, 0, 240, 240);
      c.strokeStyle = '#ffd04d'; c.lineWidth = 3; c.beginPath(); c.moveTo(120, 80); c.lineTo(120, 160); c.moveTo(80, 120); c.lineTo(160, 120); c.stroke();
      loupe.className = `loupe ${q[i].x < W / 2 ? 'right' : 'left'}`; loupe.hidden = false;
    };
    handles.forEach((g, i) => {
      const at = e => { const b = svg.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; };
      let off = null;
      g.addEventListener('pointerdown', e => { e.preventDefault(); const [x, y] = at(e); off = [q[i].x - x, q[i].y - y]; g.setPointerCapture(e.pointerId); zoom(i); });
      g.addEventListener('pointermove', e => { if (!off) return; const [x, y] = at(e); set(i, x + off[0], y + off[1]); zoom(i); });
      const end = () => { off = null; loupe.hidden = true; };
      g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
      g.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); set(i, q[i].x + d[0] * W / 100, q[i].y + d[1] * W / 100); } });
    });
    draw();
    root.replaceChildren(h('h1', {}, shot ? 'Garde seulement le cours' : 'Place les 4 coins'),
      h('p', { class: 'lead' }, shot ? 'Déplace les 4 coins autour du texte du cours. Le reste de l’écran sera enlevé.' : found ? 'Les bords de la feuille sont repérés. Déplace un coin avec le doigt si besoin.' : 'Les bords ne sont pas repérés. Place toi-même les 4 coins sur les coins de la feuille.'),
      h('div', { class: 'photo' }, view, svg, loupe), h('div', { class: 'row' }, retake(), keep));
  }
  const retake = () => btn('Annuler', () => { editing = null; summary(); }, 'soft');

  const drop = retake;

  function review(src, q, page, verdict, shot = false) {
    page.classList.add('page');
    const box = h('div', { class: 'pagebox' }, page);
    root.replaceChildren(h('h1', {}, 'Peux-tu lire tous les mots ?'),
      h('div', { class: `feedback ${verdict.ok ? 'yes' : 'learn'}` }, h('strong', {}, verdict.ok ? 'La page semble nette.' : 'La page risque d’être difficile à lire.'), verdict.problems.map(p => h('p', {}, p)), h('p', {}, 'Agrandis l’image et vérifie les petits mots avant de continuer.')),
      btn('Agrandir ou réduire l’image', () => box.classList.toggle('zoom'), 'soft'), box,
      h('div', { class: 'row' }, retake(), btn(shot ? 'Recadrer la capture' : 'Replacer les coins', () => corners(src, q, true, shot), 'soft'),
        btn('Oui, tout est lisible', async () => { pages[editing] = { ...pages[editing], canvas: resized(page, 600), jpeg: await toJpeg(page), width: page.width, height: page.height, q, warn: false }; editing = null; summary(); })));
    scrollTo(0, 0);
  }

  function summary() {
    const more = h('input', { type: 'file', accept: 'image/*', capture: 'environment', class: 'sr', onchange: e => photo(e.target.files[0]) });
    const warn = pages.filter(p => p.warn).length;
    root.replaceChildren(h('h1', {}, plural(pages.length, 'page est prête', 'pages sont prêtes')),
      h('div', { class: 'choices' }, h('label', { class: 'btn' }, '📷 Photo de la page suivante', more), btn('✅ J’ai fini : créer le cours', () => store(buildPdf(pages), pages.length), 'soft')),
      warn ? h('p', { class: 'info' }, `⚠️ ${plural(warn, 'page est peut-être mal cadrée ou floue', 'pages sont peut-être mal cadrées ou floues')}. Appuie sur « Régler » si besoin, ou continue.`) : '',
      h('div', { class: 'thumbs' }, pages.map((p, i) => h('figure', {}, resized(p.canvas, 300), h('figcaption', {}, `${p.warn ? '⚠️ ' : ''}Page ${i + 1}`), h('div', { class: 'tools' }, btn('↻ Tourner', () => turnPage(i), 'soft small'), btn('Régler', () => fix(i), 'soft small'), i ? btn('◀ Avant', () => { pages.splice(i - 1, 0, ...pages.splice(i, 1)); summary(); }, 'soft small') : '', btn('Retirer', () => { pages.splice(i, 1); pages.length ? summary() : form(); }, 'soft small'))))),
      h('div', { class: 'choices' }, h('label', { class: 'btn soft' }, 'Ajouter des photos déjà prises', h('input', { type: 'file', accept: 'image/*', multiple: true, class: 'sr', onchange: e => photos([...e.target.files]) })), capturePick('Ajouter des captures d’écran'), btn('✅ J’ai fini : créer le cours', () => store(buildPdf(pages), pages.length))));
    scrollTo(0, 0);
  }

  async function importPdf(file) {
    if (!file || !ready()) return form();
    if (file.size > MAX) { toast('Ce fichier dépasse 50 Mo. Choisis un fichier plus léger.'); return form(); }
    root.replaceChildren(busy('Le fichier PDF est en cours d’ouverture…'));
    try { const doc = await openPdf(file), n = doc.numPages; await doc.loadingTask.destroy(); await store(new Blob([await file.arrayBuffer()], { type: 'application/pdf' }), n); }
    catch (e) {
      console.warn(e);
      toast(e.name === 'PasswordException' ? 'Ce PDF est protégé par un mot de passe. Enregistre une version sans mot de passe.' : 'Ce fichier n’a pas pu être ajouté. Vérifie que c’est bien un PDF.');
      form();
    }
  }

  async function store(blob, n) {
    const id = uid();
    ready(); // jamais de document sans nom, quel que soit le chemin suivi
    device.set('lastSubject', meta.subject);
    await saveFile(id, blob);
    await save('document', id, { ...meta, title: meta.title.trim(), pages: n, size: blob.size, at: Date.now(), by: device.get('role'), ready: false });
    syncNow();
    go('relire/' + id);
  }
  form();
}

// ---------- Relecture ----------
export async function checkView(root, id, alive) {
  const d = get(id);
  if (!d) return add(root, h('h1', {}, 'Ce document n’existe plus.'), btn('Retour aux cours', () => go('cours')));
  const lessonId = 'lecon-' + id, lesson = get(lessonId), blob = await getFile(id);
  if (!alive()) return;
  if (!blob && !lesson && d.text == null) return add(root, h('h1', {}, d.title), h('p', { class: 'info' }, 'Le PDF n’est pas encore arrivé sur ce téléphone. Vérifie la connexion, puis réessaie.'), btn('Synchroniser maintenant', async () => { await syncNow(); dispatchEvent(new Event('hashchange')); }));

  let text = lesson?.text ?? d.text, doubtful = d.doubtful ?? [], source = d.source;
  if (text == null) {
    const msg = h('p', {}, 'Le document est en cours de lecture…');
    const wait = h('section', { class: 'card end' }, h('div', { class: 'spinner', 'aria-hidden': 'true' }), msg, h('p', { class: 'hint' }, 'La première lecture d’une photo peut prendre une minute. Garde l’application ouverte.'));
    root.replaceChildren(wait);
    try {
      const doc = await openPdf(blob);
      text = await extractText(doc); source = 'pdf';
      if (text.replace(/\s/g, '').length < 15 * doc.numPages) { // PDF composé d'images : lecture optique
        const canvases = [];
        for (let n = 1; n <= doc.numPages; n++) canvases.push(await renderPage(doc, n, 1700));
        // Fiches en couleur : si une page est mal lue, on la relit avec l'encre seule (texte blanc sur bulle, surligneur…).
        const inkOnly = c => toCanvas(inkMap(pixels(c)));
        ({ text, doubtful } = await readPages(canvases, subject(d.subject).ocr, p => { msg.textContent = `Lecture du texte : ${Math.round(p * 100)} %`; }, inkOnly));
        source = 'photo';
      }
      await save('document', id, { ...get(id), text, doubtful, source });
    } catch (e) {
      console.warn(e);
      text = ''; source = 'erreur';
    }
    if (!alive()) return;
  }
  editor(root, { ...get(id), source }, lessonId, text, doubtful);
}

function editor(root, d, lessonId, text, doubtful) {
  const area = h('textarea', { rows: 14, lang: d.subject === 'en' ? 'en' : 'fr', spellcheck: true }); area.value = text;
  const info = h('div', { 'aria-live': 'polite' }), words = h('div', { class: 'tiles' });
  const sure = h('input', { type: 'checkbox' });
  const create = btn('Créer la leçon', async () => {
    if (!sure.checked) { toast('Compare d’abord le texte avec la feuille, puis coche la case.'); sure.focus(); return; }
    const lesson = { subject: d.subject, ...(d.other ? { other: d.other } : {}), mode: d.mode, title: d.title, text: area.value.trim(), docId: d.id, at: get(lessonId)?.at ?? Date.now() };
    await save('lesson', lessonId, lesson);
    const { text: _t, doubtful: _d, ...rest } = d;
    await save('document', d.id, { ...rest, ready: true });
    // « Pour les deux » : la même leçon et le même document sont copiés chez l'autre enfant.
    const others = d.for === 'both' ? CHILDREN.filter(c => c.id !== child()) : [];
    for (const c of others) { await saveFor(c.id, 'document', d.id, { ...rest, ready: true }); await saveFor(c.id, 'lesson', lessonId, lesson); }
    toast(others.length ? 'La leçon est prête pour Mehdi et pour Lina.' : `La leçon est prête pour ${childName()}.`);
    go('lecon/' + lessonId);
  });
  const find = w => { const i = area.value.indexOf(w); if (i < 0) return toast('Ce mot n’est plus dans le texte.'); area.focus(); area.setSelectionRange(i, i + w.length); area.scrollTop = Math.max(0, area.value.slice(0, i).split('\n').length - 4) * 28; };
  const refresh = () => {
    const l = build({ id: lessonId, text: area.value, subject: d.subject, mode: d.mode, title: d.title }), warn = lintText(area.value);
    info.replaceChildren(h('p', { class: 'info' }, `Ce texte permet de créer ${plural(l.fiche.length, 'partie de fiche', 'parties de fiche')}, ${plural(l.vocab.length, 'carte de vocabulaire', 'cartes de vocabulaire')} et ${plural(l.items.length, 'exercice', 'exercices')}.`), l.ignored.length ? h('div', { class: 'feedback learn' }, h('p', {}, 'Ces lignes semblent venir de l’écran et non du cours. Elles ne seront pas utilisées :'), h('ul', {}, l.ignored.slice(0, 8).map(x => h('li', {}, x)))) : '', ...warn.map(w => h('p', { class: 'feedback learn' }, w)));
    create.disabled = !area.value.trim();
  };
  let timer; area.oninput = () => { clearTimeout(timer); timer = setTimeout(refresh, 400); };
  const hole = btn('Faire deviner le mot sélectionné', () => {
    const { selectionStart: a, selectionEnd: b, value } = area, t = value.slice(a, b).trim();
    if (!t || t.includes('\n')) return toast('Sélectionne d’abord un mot dans le texte.');
    area.setRangeText(`[${t}]`, a + value.slice(a, b).indexOf(t), a + value.slice(a, b).indexOf(t) + t.length, 'end'); refresh();
  }, 'soft');
  if (doubtful.length) words.append(...doubtful.slice(0, 40).map(w => btn(w, () => find(w), 'tile')));
  root.replaceChildren();
  add(root, h('h1', {}, 'Relire le texte'), h('p', { class: 'badge plain' }, d.for === 'both' ? 'Leçon pour Mehdi et Lina' : `Leçon pour ${childName()}`),
    h('p', { class: 'lead' }, d.source === 'erreur' ? 'Le texte n’a pas pu être lu automatiquement. Tu peux le recopier ci-dessous.' : 'Compare ce texte avec la feuille. Les exercices utiliseront exactement ces mots.'),
    h('div', { class: 'row' }, btn('Voir la feuille', () => viewer(d), 'soft')),
    doubtful.length ? h('section', { class: 'card' }, h('h3', {}, 'Mots à vérifier en priorité'), h('p', {}, 'L’application n’est pas certaine d’avoir bien lu ces mots. Appuie sur un mot pour le retrouver dans le texte.'), words) : null,
    h('label', {}, 'Texte du cours', area), hole,
    accordion('Comment obtenir de meilleurs exercices ?', [
      h('p', {}, 'Pour une carte de vocabulaire, écris le mot, le signe égal, puis sa traduction ou sa définition :'), h('p', { class: 'code' }, 'pencil = un crayon'),
      h('p', {}, 'Pour faire deviner un mot, mets la bonne réponse entre crochets :'), h('p', { class: 'code' }, 'The door [is] open.'),
      h('p', {}, 'Pour une phrase à remettre dans l’ordre, écris les mots mélangés, puis la bonne phrase :'), h('p', { class: 'code' }, 'are / you / ready => Are you ready?'),
      h('p', {}, 'Laisse une ligne vide entre deux parties du cours.'),
    ], { emoji: '💡' }),
    info, d.source === 'photo' ? h('p', { class: 'hint' }, 'Efface le texte qui ne fait pas partie du cours, par exemple les boutons et les menus.') : null, h('label', { class: 'pick' }, sure, h('span', {}, 'J’ai comparé le texte avec la feuille et il est correct.')),
    h('div', { class: 'row' }, btn('Continuer plus tard', async () => { if (!get(lessonId)) await save('document', d.id, { ...d, text: area.value }); go('cours'); }, 'soft'), create));
  refresh(); scrollTo(0, 0);
}

// ---------- Affichage d'un PDF ----------
async function pagesOf(d, box) {
  const blob = await getFile(d.id);
  if (!blob) return box.replaceChildren(h('p', { class: 'info' }, 'Le PDF n’est pas encore arrivé sur ce téléphone. Il apparaîtra après la prochaine synchronisation.'));
  try {
    const doc = await openPdf(blob); box.replaceChildren();
    for (let n = 1; n <= doc.numPages; n++) { const c = await renderPage(doc, n, Math.min(1600, innerWidth * Math.min(2.5, devicePixelRatio || 1))); c.className = 'page'; box.append(h('div', { class: 'pagebox', onclick: e => e.currentTarget.classList.toggle('zoom') }, c)); }
  } catch (e) { console.warn(e); box.replaceChildren(h('p', { class: 'info' }, 'Ce PDF n’a pas pu être affiché.')); }
}
function viewer(d) {
  const box = h('div', {}, busy('La feuille s’affiche…')), dlg = h('dialog', { class: 'viewer' }, btn('Fermer la feuille', () => dlg.close()), box);
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg); dlg.showModal(); pagesOf(d, box);
}
export function docView(root, id) {
  const d = get(id);
  if (!d) return add(root, h('h1', {}, 'Ce document n’existe plus.'));
  const box = h('div', {}, busy('La feuille s’affiche…'));
  add(root, h('h1', {}, d.title), h('p', { class: 'hint' }, 'Appuie sur une page pour l’agrandir.'), box, h('div', { class: 'row' },
    btn('Enregistrer le PDF', async () => { const b = await getFile(id); b ? download(b, `${d.title.replace(/[\\/:*?"<>|]/g, '-')}.pdf`) : toast('Le PDF n’est pas encore arrivé sur ce téléphone.'); }, 'soft'),
    !d.ready && btn('Relire le texte', () => go('relire/' + id)),
    device.get('role') === 'parent' && btn('Supprimer ce document', async () => {
      // Un cours « Les deux » est retiré chez chaque enfant d'un coup.
      const who = d.for === 'both' ? CHILDREN.map(c => c.id) : [child()];
      const msg = d.for === 'both' ? `Supprimer « ${d.title} » chez Mehdi et chez Lina ? Les résultats déjà obtenus sont conservés.` : `Supprimer « ${d.title} » et sa leçon ? Elle disparaîtra aussi du téléphone de ${childName()}. Les résultats déjà obtenus sont conservés.`;
      if (await ask(msg, 'Supprimer')) { for (const c of who) { await removeFor(c, 'lecon-' + id); await removeFor(c, id); } go('cours'); }
    }, 'soft')));
  pagesOf(d, box);
}
