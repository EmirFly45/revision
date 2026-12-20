// Voix modèle (lecture) et entraînement oral (micro). Rien de ce qui est dit n'est noté ni enregistré dans le suivi.
import { h, btn, icon, toast } from '../core/ui.js';
import { device } from '../core/store.js';

const synth = globalThis.speechSynthesis;
let current = null, after = null; // after : prévenu une seule fois, à la fin (true) ou à l'arrêt (false) de la lecture

export const isMuted = () => device.get('muted') === true;
export function setMuted(m) { device.set('muted', m); if (m) stop(); }
const settle = finished => { const f = after; after = null; current = null; f?.(finished); };
export function stop() { synth?.cancel(); settle(false); }

const norm = v => v.lang.replace('_', '-'), kind = v => `${v.name} ${v.voiceURI}`;
// Voix robotiques ou fantaisistes livrées avec l'iPhone et le Mac : jamais choisies si une autre existe.
const ROBOT = /eloquence|speech\.synthesis\.voice\.|\b(eddy|flo|grandma|grandpa|grand-mère|grand-père|reed|rocko|sandy|shelley|albert|bahh|bells|boing|bubbles|cellos|fred|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|bad news|good news)\b/i;
/** Plus la note est haute, plus la voix est naturelle. L'accent du cours (en-GB, fr-FR) passe en premier ; seule une voix robotique est écartée avant lui. */
export function voiceScore(v, lang) {
  const k = kind(v);
  return (norm(v) === lang ? 8 : 0) + (/premium/i.test(k) ? 6 : /enhanced|amélioré|natural|neural/i.test(k) ? 4 : /siri/i.test(k) ? 4 : 0) + (v.localService ? 1 : 0) - (ROBOT.test(k) ? 20 : 0);
}
/** Voix du téléphone pour une langue, de la plus naturelle à la moins naturelle. */
export const voicesFor = lang => (synth?.getVoices() ?? []).filter(v => norm(v).slice(0, 2) === lang.slice(0, 2)).map((v, i) => [v, voiceScore(v, lang), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(x => x[0]);
const prefKey = lang => 'voix-' + lang.slice(0, 2);
export const chosenVoice = lang => device.get(prefKey(lang)) ?? '';
export const chooseVoice = (lang, uri) => device.set(prefKey(lang), uri);
function voiceFor(lang) {
  const all = voicesFor(lang), mine = chosenVoice(lang);
  return all.find(v => v.voiceURI === mine) ?? all[0] ?? null;
}
/** Les voix arrivent parfois après l'ouverture de la page. */
export const onVoices = f => synth?.addEventListener?.('voiceschanged', f);
/** Sans liste de voix, on laisse le téléphone essayer. */
export const hasVoice = lang => !!synth && (!synth.getVoices().length || !!voiceFor(lang));
synth?.getVoices(); // certains téléphones ne chargent les voix qu'après un premier appel

/** Lit un texte. Renvoie true si la lecture est lancée ; done(true) à la fin, done(false) si elle est interrompue. */
export function speak(text, lang = 'fr-FR', slow = false, done = null) {
  const no = message => { toast(message); return false; };
  if (isMuted()) return no('Le son est coupé. Appuie sur le haut-parleur en haut pour l’activer.');
  if (!synth) return no('Ce téléphone ne propose pas de lecture à voix haute.');
  synth.cancel(); settle(false);
  const u = new SpeechSynthesisUtterance(text.replace(/…/g, ', ').replace(/·/g, ''));
  const v = voiceFor(lang);
  // Une voix française qui lit de l'anglais donnerait un mauvais modèle : mieux vaut ne rien lire.
  if (!v && synth.getVoices().length) return no(`La voix ${lang.startsWith('en') ? 'anglaise' : 'française'} est absente de ce téléphone. Un adulte peut l’installer dans les réglages de synthèse vocale.`);
  if (v) u.voice = v;
  u.lang = v?.lang ?? lang; u.rate = slow ? 0.55 : 0.92;
  u.onend = () => { if (current === u) settle(true); };
  u.onerror = e => { if (!['canceled', 'interrupted'].includes(e.error)) toast('La lecture à voix haute n’a pas démarré. Appuie encore une fois.'); if (current === u) settle(false); };
  current = u; after = done; // garder une référence évite une coupure sur certains navigateurs
  synth.speak(u);
  return true;
}

/** Deux boutons : vitesse normale et vitesse lente. */
export const listen = (text, lang, label = 'Écouter') => h('span', { class: 'listen' },
  h('button', { type: 'button', class: 'chip', onclick: () => speak(text, lang), 'aria-label': `${label} : ${text}` }, icon('sound'), label),
  h('button', { type: 'button', class: 'chip', onclick: () => speak(text, lang, true), 'aria-label': `Écouter lentement : ${text}` }, '🐢 Lentement'));
export const listenMini = (text, lang) => h('button', { type: 'button', class: 'chip mini', onclick: () => speak(text, lang), 'aria-label': `Écouter : ${text}` }, icon('sound'));

const clean = w => w.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\p{L}\d]/gu, '');

/** Entraînement : écouter le modèle, parler, voir les mots reconnus, se réécouter. */
export function speakPractice(text, lang) {
  const Reco = globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition;
  const out = h('div', { class: 'oral-out', 'aria-live': 'polite' });
  const words = text.split(/\s+/), line = h('p', { class: 'model', lang: lang.slice(0, 2) }, words.map((w, i) => [i ? ' ' : '', h('span', {}, w)]));
  let active = null;

  const talk = h('button', { type: 'button', class: 'btn', onclick: () => active ? active() : Reco ? recognise() : record() }, icon('mic'), h('span', {}, 'Parler'));
  const self = btn('M’enregistrer et me réécouter', () => active ? active() : record(), 'soft');
  const label = t => { talk.lastChild.textContent = t; };
  const reset = () => { active = null; label('Parler'); talk.classList.remove('live'); self.disabled = false; };

  function recognise() {
    stop();
    const r = new Reco();
    let got = false;
    r.lang = lang; r.maxAlternatives = 3; r.interimResults = false;
    r.onresult = e => {
      got = true;
      // Plusieurs hypothèses sont comparées : on retient la plus favorable.
      const heard = [...e.results[0]].map(a => new Set(a.transcript.split(/[\s’'-]+/).map(clean)));
      const score = set => words.filter(w => w.split(/[’'-]/).map(clean).filter(Boolean).every(p => set.has(p))).length;
      const best = heard.sort((a, b) => score(b) - score(a))[0];
      let n = 0;
      line.querySelectorAll('span').forEach((sp, i) => {
        const ok = words[i].split(/[’'-]/).map(clean).filter(Boolean).every(p => best.has(p));
        sp.className = ok ? 'heard' : ''; if (ok) n++;
      });
      out.replaceChildren(h('p', {}, n === words.length ? 'Bravo, j’ai reconnu tous les mots de la phrase !'
        : n ? 'Les mots soulignés sont bien reconnus. Tu peux réécouter la phrase et essayer encore, si tu veux.'
          : 'Je n’ai pas bien entendu cette fois. Ce n’est pas grave : le micro se trompe souvent. Tu peux continuer.'));
    };
    r.onerror = e => {
      got = true;
      out.replaceChildren(h('p', {}, e.error === 'not-allowed' ? 'Le micro n’est pas autorisé. Tu peux continuer sans parler.' : 'Le micro n’a pas bien fonctionné. Tu peux t’enregistrer et te réécouter, ou continuer.'));
    };
    r.onend = () => { if (!got) out.replaceChildren(h('p', {}, 'Je n’ai rien entendu cette fois. Tu peux essayer encore ou continuer.')); reset(); };
    active = () => r.stop();
    self.disabled = true; talk.classList.add('live'); label('Je t’écoute…');
    try { r.start(); } catch { reset(); record(); }
  }

  async function record() {
    stop();
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { out.replaceChildren(h('p', {}, 'Le micro n’est pas disponible. Tu peux lire la phrase à voix haute, puis continuer.')); return; }
    const rec = new MediaRecorder(stream), chunks = [];
    const timer = setTimeout(() => rec.state === 'recording' && rec.stop(), 12_000);
    rec.ondataavailable = e => chunks.push(e.data);
    rec.onstop = () => {
      clearTimeout(timer); stream.getTracks().forEach(t => t.stop()); reset();
      const audio = h('audio', { controls: true, src: URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })) });
      out.replaceChildren(h('p', {}, 'Écoute ta voix, puis réécoute le modèle pour comparer.'), audio);
    };
    active = () => rec.state === 'recording' && rec.stop();
    self.disabled = true; talk.classList.add('live'); label('Arrêter l’enregistrement');
    rec.start();
  }

  const node = h('div', { class: 'card oral' }, line, listen(text, lang, 'Écouter le modèle'), h('div', { class: 'row' }, talk, self), out);
  node.stopOral = () => active?.();
  return node;
}
