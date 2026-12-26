import { h, add, btn, accordion, toast, ask, download } from '../core/ui.js';
import { get, save, device, child, setChild, childName, CHILDREN, account, signIn, signOut, syncNow, status, cloudConfig, setCloudConfig, pendingCount, exportBackup, importBackup } from '../core/store.js';
import { NUMBER, onlineNumber, updateNow } from '../core/update.js';
import { AR_CREDIT } from '../learn/arabic-voice.js';
import { voicesFor, chosenVoice, chooseVoice, onVoices, speakPhone } from '../learn/voice.js';
import { dayKey } from '../learn/plan.js';

const again = () => dispatchEvent(new Event('hashchange'));
const field = (label, props) => { const i = h('input', props); return [h('label', {}, label, i), i]; };

export async function settings(root, alive) {
  const acc = await account(), conf = cloudConfig(), parent = device.get('role') === 'parent', prefs = get('reglages') ?? {};
  if (!alive()) return;
  add(root, h('h1', {}, 'Réglages'), versionCard(), voiceCard());

  if (acc) add(root, h('section', { class: 'card' }, h('h2', {}, 'Synchronisation'),
    h('p', {}, `Ce téléphone est relié au compte familial ${acc.email}.`),
    h('p', {}, status.state === 'error' || status.state === 'offline' ? status.message : status.last ? `Dernière synchronisation à ${new Date(status.last).toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' })}.` : 'La première synchronisation est en cours.'),
    pendingCount() ? h('p', {}, `Éléments en attente d’envoi : ${pendingCount()}.`) : null,
    h('div', { class: 'row' }, btn('Synchroniser maintenant', async () => { await syncNow(); again(); toast(status.state === 'ok' ? 'Les deux téléphones partagent les mêmes données.' : status.message); }),
      parent && btn('Déconnecter ce téléphone', async () => { if (await ask('Déconnecter ce téléphone ? Les cours restent visibles ici, mais ils ne seront plus partagés.', 'Déconnecter')) { await signOut(); again(); } }, 'soft'))));
  else if (conf.url && conf.key) add(root, loginCard());
  else add(root, h('section', { class: 'card' }, h('h2', {}, 'Synchronisation'), h('p', {}, 'Pour le moment, les données restent sur ce téléphone. Suivez le guide d’installation pour relier les deux téléphones.')));

  if (!conf.fixed && (parent || !conf.url)) {
    const [l1, url] = field('Adresse du projet Supabase', { type: 'url', value: conf.url, placeholder: 'https://xxxx.supabase.co', autocapitalize: 'off' });
    const [l2, key] = field('Clé publique (« publishable » ou « anon »)', { type: 'text', value: conf.key, autocapitalize: 'off', spellcheck: false });
    add(root, accordion('Configurer la synchronisation', [l1, l2, btn('Enregistrer la configuration', async () => {
      if (!/^https?:\/\/.+/.test(url.value.trim()) || !key.value.trim()) return toast('Remplissez l’adresse et la clé publique.');
      if (/^sb_secret_/.test(key.value.trim()) || isServiceKey(key.value.trim())) return toast('Cette clé est secrète. Utilisez la clé « publishable » ou « anon ».');
      await setCloudConfig(url.value, key.value); again();
    })], { emoji: '☁️' }));
  }

  if (parent) {
    const [ln, name] = field('Prénom affiché dans l’application', { type: 'text', value: prefs.name ?? '', autocomplete: 'off' });
    const ex = h('input', { type: 'checkbox', checked: prefs.examples === true }), plus = h('input', { type: 'checkbox', checked: prefs.extras !== false });
    add(root, h('section', { class: 'card' }, h('h2', {}, 'Affichage'), ln, h('label', { class: 'pick' }, ex, h('span', {}, 'Montrer les leçons d’exemple')),
      child() === 'lina' && h('label', { class: 'pick' }, plus, h('span', {}, 'Proposer les questions et les leçons « En plus » du programme de 5e primaire (les questions sont mises de côté toutes seules si une leçon est difficile)')),
      btn('Enregistrer', async () => { await save('reglages', 'reglages', { ...prefs, name: name.value.trim(), examples: ex.checked, ...(child() === 'lina' && { extras: plus.checked }) }); toast('Les réglages sont enregistrés.'); })),
      h('p', { class: 'hint' }, `Ces réglages sont ceux de ${childName()}. Changez d’enfant en haut du Suivi.`));
    const file = h('input', { type: 'file', accept: 'application/json,.json', class: 'sr', onchange: async e => { try { const n = await importBackup(e.target.files[0]); toast(`Sauvegarde relue. Éléments ajoutés ou mis à jour : ${n}.`); } catch { toast('Ce fichier n’est pas une sauvegarde de l’application.'); } } });
    add(root, accordion('Sauvegarde', [h('p', {}, 'Le fichier contient les leçons et les résultats. Les PDF sont conservés dans l’espace en ligne.'),
      h('div', { class: 'row' }, btn('Télécharger une sauvegarde', async () => download(await exportBackup(), `revision-${dayKey()}.json`), 'soft'), h('label', { class: 'btn soft' }, 'Relire une sauvegarde', file))], { emoji: '💾' }));
  }
  add(root, accordion('Changer l’utilisateur de ce téléphone', [h('p', {}, parent ? 'Ce téléphone affiche la vue Parent.' : `Ce téléphone est celui de ${childName()}.`),
    !parent && h('div', { class: 'filter', role: 'group', 'aria-label': 'Enfant de ce téléphone' }, childChips(() => { location.hash = '#/'; again(); })),
    btn(parent ? 'Passer à la vue Élève' : 'Passer à la vue Parent', () => { device.set('role', parent ? 'eleve' : 'parent'); location.hash = '#/'; again(); }, 'soft')], { emoji: '📱' }));
}

function isServiceKey(k) { try { return JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role'; } catch { return false; } }

function voiceCard() {
  const box = h('div', {}), vous = device.get('role') === 'parent';
  const ACCENT = { 'en-GB': 'accent britannique', 'en-US': 'accent américain', 'en-AU': 'accent australien', 'en-IE': 'accent irlandais', 'en-IN': 'accent indien', 'en-ZA': 'accent sud-africain', 'fr-FR': 'France', 'fr-CA': 'Canada', 'fr-BE': 'Belgique' };
  const name = v => `${v.name}, ${ACCENT[v.lang.replace('_', '-')] ?? v.lang}`;
  const row = (label, lang, sample) => {
    const all = voicesFor(lang);
    if (!all.length) return h('p', {}, `${label} : aucune voix n’est installée sur ce téléphone.`);
    const pick = h('select', { onchange: () => { chooseVoice(lang, pick.value); speakPhone(sample, lang); } },
      h('option', { value: '' }, `Choix automatique : ${name(all[0])}`), all.map(v => h('option', { value: v.voiceURI, selected: v.voiceURI === chosenVoice(lang) }, name(v))));
    return h('div', {}, h('label', {}, label, pick), btn('Écouter cette voix', () => speakPhone(sample, lang), 'soft small'));
  };
  const draw = () => box.replaceChildren(row('Voix anglaise', 'en-GB', 'Hello! My name is Emma. I live in a small village.'), row('Voix française', 'fr-FR', 'Bonjour ! Je suis prête à lire la leçon.'));
  draw(); onVoices(() => { if (box.isConnected) draw(); });
  return h('section', { class: 'card' }, h('h2', {}, 'Voix'), h('p', {}, vous ? 'Les leçons du livre ont une voix naturelle déjà enregistrée. Les cours importés utilisent la voix du téléphone, que vous pouvez choisir ici.' : 'Les leçons du livre ont une voix naturelle déjà enregistrée. Les cours importés utilisent la voix du téléphone, que tu peux choisir ici.'), box);
}

function versionCard() {
  const state = h('p', { 'aria-live': 'polite' }, 'Recherche de la dernière version…'), box = h('div', {});
  onlineNumber().then(n => {
    state.textContent = n == null ? 'Sans connexion, la dernière version n’a pas pu être vérifiée.' : n > NUMBER ? `La version ${n} est disponible.` : 'C’est la dernière version.';
    if (n > NUMBER) { const go = btn('Mettre à jour maintenant', async () => { go.disabled = true; state.textContent = 'Mise à jour en cours…'; if (await updateNow() === false) { go.disabled = false; state.textContent = 'La mise à jour n’a pas abouti. Vérifiez la connexion, puis réessayez.'; } }); box.append(go); }
  });
  return h('section', { class: 'card' }, h('h2', {}, `Version ${NUMBER} de l’application`), state, box, h('p', { class: 'hint' }, AR_CREDIT));
}

function loginCard() {
  const [l1, email] = field('Adresse e-mail du compte familial', { type: 'email', autocomplete: 'username', required: true });
  const [l2, pass] = field('Mot de passe', { type: 'password', autocomplete: 'current-password', required: true });
  const msg = h('p', { 'aria-live': 'polite' }), go = h('button', { class: 'btn' }, 'Se connecter');
  return h('form', { class: 'card', onsubmit: async e => {
    e.preventDefault(); go.disabled = true; msg.textContent = 'Connexion en cours…';
    try { await signIn(email.value.trim(), pass.value); toast('Ce téléphone est relié au compte familial.'); again(); }
    catch (err) { go.disabled = false; msg.textContent = err.message === 'Connexion refusée' ? 'L’adresse ou le mot de passe ne correspond pas. Vérifiez les deux, puis réessayez.' : 'Le serveur ne répond pas. Vérifiez la connexion internet et l’adresse du projet.'; }
  } }, h('h2', {}, 'Relier ce téléphone'), h('p', {}, 'Utilisez le même compte sur les deux téléphones.'), l1, l2, go, msg);
}

/** Boutons Mehdi / Lina : l'enfant affiché sur ce téléphone. */
export const childChips = after => CHILDREN.map(c => h('button', { type: 'button', class: `chip ${child() === c.id ? 'sel' : ''}`, 'aria-pressed': String(child() === c.id), onclick: () => { setChild(c.id); after?.(); } }, c.name));

export function welcome(root, done) {
  const pick = role => btn([h('strong', {}, role === 'parent' ? 'Le téléphone du parent' : 'Le téléphone d’un élève'), h('small', {}, role === 'parent' ? 'Suivre les progrès et ajouter des cours' : 'Réviser, s’entraîner et scanner ses cours')], () => role === 'parent' ? (device.set('role', role), done()) : whose(), 'choice');
  const whose = () => root.replaceChildren(h('h1', {}, 'C’est le téléphone de qui ?'), h('div', { class: 'choices' }, CHILDREN.map(c => btn([h('strong', {}, c.name)], () => { setChild(c.id); device.set('role', 'eleve'); done(); }, 'choice'))));
  add(root, h('h1', {}, 'À qui est ce téléphone ?'), h('p', { class: 'lead' }, 'Ce choix peut être changé plus tard dans les réglages.'), h('div', { class: 'choices' }, pick('eleve'), pick('parent')));
}
