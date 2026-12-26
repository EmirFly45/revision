// Voix modèle. Les leçons fournies ont une voix naturelle enregistrée ; les autres textes utilisent la voix du téléphone.
import { h, icon, toast } from '../core/ui.js';
import { device } from '../core/store.js';
import { recording } from './recorded.js';
import { nativeClip } from './arabic-voice.js';

const synth = globalThis.speechSynthesis;
let current = null, after = null; // after : prévenu une seule fois, à la fin (true) ou à l'arrêt (false) de la lecture

export const isMuted = () => device.get('muted') === true;
export function setMuted(m) { device.set('muted', m); if (m) stop(); }
const settle = finished => { const f = after; after = null; current = null; f?.(finished); };
export function stop() { synth?.cancel(); hush(); settle(false); }

// Un seul lecteur audio pour toute l'application : l'iPhone l'autorise après un premier appui, puis il peut enchaîner les phrases.
const player = globalThis.Audio ? new Audio() : null;
const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
let clipUrl = null, turn = 0;
function hush() { turn++; if (!player) return; player.onended = player.onerror = null; player.pause(); }
/** Joue la voix enregistrée. Si elle ne démarre pas, la voix du téléphone prend le relais. */
function playClip(rec, slow, done, fallback) {
  const me = turn;
  after = done;
  const start = blob => {
    if (me !== turn) return;
    let over = false;
    const fail = e => { if (over || me !== turn) return; over = true; hush(); after = null; if (e?.name === 'NotAllowedError') { toast('Appuie encore une fois pour écouter.'); done?.(false); } else fallback(); };
    const old = clipUrl; // l'ancien son est libéré seulement quand le nouveau le remplace
    clipUrl = URL.createObjectURL(blob);
    player.src = clipUrl;
    if (old) URL.revokeObjectURL(old);
    player.preservesPitch = player.webkitPreservesPitch = true;
    player.defaultPlaybackRate = player.playbackRate = slow ? 0.7 : 1;
    player.onended = () => { if (me === turn) settle(true); };
    player.onerror = fail;
    player.play().catch(fail);
  };
  if (rec.now) return start(rec.now);
  player.src = SILENCE; player.play().catch(() => {}); // garde l'autorisation donnée par l'appui pendant le chargement
  rec.later.then(start, () => { if (me === turn) { after = null; fallback(); } });
}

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
  stop();
  // Une lettre arabe : la vraie voix arabe enregistrée passe avant tout le reste.
  const native = lang.startsWith('ar') && nativeClip(text);
  const rec = player && (native ? { later: fetch(native).then(r => r.ok ? r.blob() : Promise.reject(new Error(native))) } : recording(text, lang));
  if (rec) { playClip(rec, slow, done, () => speakPhone(text, lang, slow, done) || done?.(false)); return true; }
  return speakPhone(text, lang, slow, done);
}

/** Voix du téléphone seulement : textes sans enregistrement, et essai des voix dans les réglages. */
export function speakPhone(text, lang, slow = false, done = null) {
  const no = message => { toast(message); return false; };
  if (!synth) return no('Ce téléphone ne propose pas de lecture à voix haute.');
  synth.cancel(); settle(false);
  const u = new SpeechSynthesisUtterance(text.replace(/…/g, ', ').replace(/·/g, ''));
  const v = voiceFor(lang);
  // Une voix française qui lit de l'anglais donnerait un mauvais modèle : mieux vaut ne rien lire.
  if (!v && synth.getVoices().length) return no(`La voix ${lang.startsWith('en') ? 'anglaise' : lang.startsWith('ar') ? 'arabe' : 'française'} est absente de ce téléphone. Un adulte peut l’installer dans les réglages de synthèse vocale.`);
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
