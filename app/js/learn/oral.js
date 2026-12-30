// Entraînement oral, une phrase à la fois : écouter, parler, voir la correction, continuer.
// Rien de ce qui est dit n'est noté ni enregistré dans le suivi.
import { h, btn, bar, icon, toTop } from '../core/ui.js';
import { listen, speak, stop } from './voice.js';
import { TIPS, frenchToggle } from './exercises.js';
import { available, installed, install, prepare, understand, isReady, SIZE } from './whisper.js';
import { isArabic, arabicKey, arabicStyle } from './arabic.js';

// En arabe, on vérifie la lettre : le mot entendu doit commencer par la bonne lettre.
const clean = w => isArabic(w) ? arabicKey(w) : w.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\p{L}\d]/gu, '');
const parts = w => w.split(/[’'-]/).map(clean).filter(Boolean);

// Ces trois sons (th, dh, Dh) sont souvent écrits t, s, z ou d par la reconnaissance vocale, même bien dits :
// beaucoup d'arabophones les prononcent ainsi. On les accepte pour ces lettres seulement ; ب et ت restent bien distingués.
const NEAR = { ث: ['ت', 'س'], ذ: ['ز', 'د'], ظ: ['ز', 'ض'] };

/** Compare la phrase avec ce que le téléphone a compris. hypotheses : plusieurs versions possibles, la meilleure est gardée. */
export function compare(sentence, hypotheses) {
  const words = sentence.split(/\s+/).map(text => ({ text, need: parts(text) }));
  const read = t => { const heard = new Set(t.split(/\s+/).flatMap(parts)); return words.map(w => ({ text: w.text, silent: !w.need.length, ok: w.need.every(p => heard.has(p) || NEAR[p]?.some(q => heard.has(q))) })); };
  const score = r => r.filter(w => w.ok && !w.silent).length;
  const best = hypotheses.map(t => ({ heard: t, words: read(t) })).sort((a, b) => score(b.words) - score(a.words))[0];
  const spoken = best.words.filter(w => !w.silent);
  return { ...best, good: score(best.words), total: spoken.length, missed: [...new Set(spoken.filter(w => !w.ok).map(w => w.text.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, '')))] };
}

// Sur iPhone, dans l'app ouverte depuis l'écran d'accueil, la reconnaissance de Safari peut ne jamais démarrer :
// le bouton semble ne rien faire. Là, on enregistre toujours la voix (corrigée par le téléphone si la correction est installée).
const iosHome = () => (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && (navigator.standalone === true || matchMedia?.('(display-mode: standalone)').matches);
const Reco = () => iosHome() ? null : globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition;
let canCorrect = true, empty = 0; // sur certains téléphones, la reconnaissance existe mais ne répond pas

// Le micro est ouvert pour un essai, puis fermé : sur iPhone, tant qu'il est ouvert, le son sort tout bas
// par l'écouteur du haut, et « Écouter la phrase » semble ne plus marcher.
let mic = null;
async function openMic() {
  if (mic?.active && mic.getAudioTracks().every(t => t.readyState === 'live' && t.enabled && !t.muted)) return mic;
  mic?.getTracks().forEach(t => t.stop());
  // Si le téléphone ne répond jamais (autorisation bloquée), on n'attend pas plus de 8 secondes.
  let late = false;
  const ask = navigator.mediaDevices.getUserMedia({ audio: true });
  ask.then(st => { if (late) st.getTracks().forEach(t => t.stop()); }, () => {}); // arrivé trop tard : le micro est refermé tout de suite
  mic = await Promise.race([ask, new Promise((_, no) => setTimeout(() => { late = true; no(Error('micro trop long')); }, 8000))]);
  return mic;
}
/** Avant d'ouvrir le micro : couper tout de suite la voix (« Écouter la phrase », « Lentement »), sans attendre. */
function silence() { stop(); try { globalThis.speechSynthesis?.cancel(); } catch { /* pas de voix */ } }
const closeMic = () => { mic?.getTracks().forEach(t => t.stop()); mic = null; };

export function oralSeries(root, sentences, lang, nextBtn) {
  let i = 0, current = null;
  const english = lang.startsWith('en');
  prepare();
  const watch = setInterval(() => { if (!root.isConnected) { clearInterval(watch); current?.dispose(); if (!document.querySelector('.oral')) closeMic(); } }, 1000); // le micro reste ouvert si un autre exercice oral s'en sert déjà
  const show = () => {
    current?.dispose(); // la phrase d'avant libère son micro et ses minuteries
    stop();
    const last = i === sentences.length - 1;
    const arabic = lang.startsWith('ar');
    const next = last ? nextBtn : btn(arabic ? 'Lettre suivante' : 'Phrase suivante', () => { i++; show(); });
    next.classList.add('soft');
    const help = english ? frenchToggle([TIPS.oral[0]]) : null;
    root.replaceChildren(h('p', { class: 'lead', lang: english ? 'en' : null }, arabic ? 'Écoute la lettre, puis dis-la à voix haute. Le téléphone vérifie si c’est la bonne lettre. Il n’y a pas de note.' : TIPS.oral[english ? 1 : 0]), ...(help ? [h('div', { class: 'row tight' }, help.toggle), help.box] : []),
      bar(i, sentences.length, `${arabic ? 'Lettre' : 'Phrase'} ${i + 1} sur ${sentences.length}`), (current = card(sentences[i], lang, next)), next, offerBox() ?? '');
    toTop(root);
  };
  show();
}

function card(text, lang, next) {
  const code = lang.slice(0, 2), line = h('p', { class: 'model', lang: code, style: code === 'ar' ? arabicStyle(text) : null });
  // Chaque mot se touche pour l'écouter lentement. Un mot déjà bien dit reste vert d'un essai à l'autre.
  const WORDS = text.split(/\s+/), bare = w => w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, '');
  const known = new Set(), tries = []; // known : numéros des mots déjà compris ; tries : mots compris à chaque essai de la phrase
  let target = text, focus = null; // focus : le mot que l'on retravaille seul { i, word, tries }
  const wordBtn = (w, k, cls = 'word') => bare(w) ? h('button', { type: 'button', class: cls, 'aria-label': `Écouter lentement : ${bare(w)}`, onclick: () => speak(bare(w), lang, true) }, w) : h('span', {}, w);
  const plain = () => line.replaceChildren(...WORDS.flatMap((w, k) => [k ? ' ' : '', wordBtn(w, k, known.has(k) ? 'word heard' : 'word')])); plain();
  const level = h('i', {}), meter = h('div', { class: 'meter', hidden: true, 'aria-hidden': 'true' }, level);
  const say = h('p', { class: 'mic-state', 'aria-live': 'polite', hidden: true }), out = h('div', { class: 'oral-out', 'aria-live': 'polite' });
  const talk = h('button', { type: 'button', class: 'btn mic', onclick: () => { if (talk.disabled) return; active ? active() : start(); } }, icon('mic'), h('span', {}, 'Parler'));
  // attempt : numéro de l'essai en cours. Un résultat qui arrive pour un ancien essai est ignoré.
  let active = null, attempt = 0, cleanup = null;

  const label = t => { talk.lastChild.textContent = t; };
  const tell = t => { say.hidden = !t; say.textContent = t ?? ''; };
  const live = on => { talk.classList.toggle('live', on); node.classList.toggle('listening', on); label(on ? 'J’ai fini de parler' : 'Parler encore'); if (!on) { active = null; meter.hidden = true; tell(null); } };
  const invite = () => next.classList.remove('soft');
  const again = () => { out.replaceChildren(); plain(); start(); };
  const message = t => out.replaceChildren(target !== text && focus ? coach({ w: focus.word, k: focus.i }, t) : h('p', {}, t)); // en retravaillant un mot, la carte du mot reste là
  const current = me => me === attempt && node.isConnected;
  /** Arrête proprement l'essai en cours : micro, reconnaissance, minuteries. */
  const dispose = () => { attempt++; const c = cleanup; cleanup = null; c?.(); active = null; };

  // Sur iPhone, le micro et la reconnaissance doivent démarrer pendant le toucher lui-même :
  // aucune attente entre l'appui sur « Parler » et leur démarrage.
  function start(word = null) {
    target = word ?? text; if (!word) focus = null;
    dispose();
    const me = attempt;
    if (!word) { out.replaceChildren(); plain(); }
    silence();
    return !installed() && Reco() && canCorrect ? recognise(me) : record(me);
  }

  // 1. Le téléphone comprend la parole : correction mot par mot.
  function recognise(me) {
    let r;
    try { r = new (Reco())(); } catch { canCorrect = false; return record(me); }
    let heard = null, awake = false, over = false;
    const timers = [];
    const off = () => { // plus aucun gestionnaire ne peut toucher l'écran, puis la reconnaissance est coupée
      timers.forEach(clearTimeout);
      r.onaudiostart = r.onspeechstart = r.onresult = r.onerror = r.onend = null;
      try { r.abort(); } catch { /* déjà arrêtée */ }
    };
    cleanup = off;
    const close = () => { if (over) return false; over = true; off(); if (cleanup === off) cleanup = null; return current(me); };
    const giveUp = () => { if (!close()) return; canCorrect = false; live(false); label('Parler'); message('Ce téléphone ne peut pas corriger ta voix tout seul. Appuie encore sur « Parler » : tu vas t’enregistrer, puis comparer avec le modèle.'); };
    const finish = () => {
      if (!close()) return;
      live(false);
      if (heard?.some(t => t.trim())) { empty = 0; return correct(compare(target, heard)); }
      if (++empty >= 2) { canCorrect = false; return message('Je n’ai rien entendu. Appuie sur « Parler encore » : cette fois, tu vas t’enregistrer, puis comparer avec le modèle.'); }
      message('Je n’ai rien entendu. Approche le téléphone, appuie sur « Parler encore », puis parle fort.');
    };
    r.lang = lang; r.maxAlternatives = 3; r.interimResults = true;
    const wake = () => { awake = true; };
    r.onaudiostart = wake;
    r.onspeechstart = () => { wake(); tell('🔴 Je t’entends, continue !'); };
    r.onresult = e => {
      wake();
      const all = [...e.results], first = all.map(x => x[0].transcript).join(' ').trim();
      if (first) { tell('🔴 Je t’entends, continue !'); if (target === text) paint(compare(text, [first]), true); }
      heard = all.length === 1 ? [...all[0]].map(a => a.transcript) : [first];
    };
    r.onerror = e => {
      if (e.error === 'no-speech' || e.error === 'aborted') return; // onend suit et décide
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        if (!close()) return;
        live(false); label('Parler'); message('Le micro n’est pas autorisé. Un adulte peut l’autoriser dans les réglages du téléphone. Tu peux aussi lire la phrase à voix haute, puis continuer.'); invite();
      } else giveUp();
    };
    r.onend = finish;
    timers.push(setTimeout(() => { if (!awake) giveUp(); }, 6000)); // le micro ne s'est jamais réveillé
    timers.push(setTimeout(() => { try { r.stop(); } catch { finish(); } timers.push(setTimeout(finish, 3000)); }, 15_000)); // jamais plus de 15 secondes
    active = () => { tell('Je vérifie ta phrase…'); try { r.stop(); } catch { finish(); } timers.push(setTimeout(finish, 3000)); }; // si la fin n'arrive jamais, on débloque
    live(true); tell('🔴 Parle maintenant, je t’écoute.');
    try { r.start(); } catch { giveUp(); }
  }

  // Les mots compris deviennent verts dans la phrase. À la fin, un mot rouge se touche pour l'écouter.
  function paint(res, during = false) {
    line.replaceChildren(...res.words.flatMap((w, k) => {
      const ok = w.ok || known.has(k);
      return [k ? ' ' : '', w.silent ? h('span', {}, w.text) : wordBtn(w.text, k, ok ? 'word heard' : during ? 'word' : 'word missed')];
    }));
  }
  function correct(res) {
    if (target !== text) return wordResult(res);
    res.words.forEach((w, k) => { if (w.ok && !w.silent) known.add(k); });
    tries.push(known.size);
    paint(res);
    const total = res.total, missed = WORDS.map((w, k) => ({ w: bare(w), k })).filter(x => x.w && !known.has(x.k));
    const all = !missed.length;
    if (code === 'ar') { // une lettre : juste ou pas encore, sans compter de mots
      out.replaceChildren(h('div', { class: `feedback ${all ? 'yes' : 'learn'}` }, h('strong', {}, all ? '✅ Bravo ! J’ai bien entendu cette lettre.' : 'Pas encore. J’ai entendu un autre son.'),
        h('p', {}, all ? 'Tu peux passer à la lettre suivante.' : 'Écoute la lettre lentement, puis appuie sur « Parler encore » et dis-la bien fort.')));
      invite(); out.scrollIntoView({ block: 'nearest' }); return;
    }
    out.replaceChildren(h('div', { class: `feedback ${all ? 'yes' : 'learn'}` },
      h('strong', {}, all ? '✅ Bravo ! J’ai compris tous les mots.' : `J’ai compris ${res.good} mot${res.good > 1 ? 's' : ''} sur ${res.total}.`),
      progress(total),
      all ? h('p', {}, 'Tu peux passer à la suite.') : h('p', {}, '🟩 Les mots en vert sont justes. Ils restent verts. Touche un mot pour l’écouter lentement.')),
      all ? '' : coach(missed[0]));
    invite();
    out.scrollIntoView({ block: 'nearest' });
  }

  /** Les progrès d'un essai à l'autre : « Essai 1 : 2 mots · Essai 2 : 4 mots sur 5 ». */
  function progress(total, now = null) {
    if (tries.length < 2 && now == null) return null;
    return h('p', { class: 'tries' }, '📈 ', [...tries.map((n, k) => `Essai ${k + 1} : ${n}`), ...(now == null ? [] : [`Maintenant : ${now}`])].join(' · '), ` mots justes sur ${total}`);
  }

  /** Un seul mot à retravailler : l'écouter lentement, puis le dire tout seul. Jamais toute la phrase à refaire. */
  function coach(m, note = null) {
    focus = { i: m.k, word: m.w, tries: focus?.i === m.k ? focus.tries : 0 };
    const sayIt = h('button', { type: 'button', class: 'btn mic word-mic', onclick: () => { if (talk.disabled) return; active ? active() : start(focus.word); } }, icon('mic'), h('span', {}, 'Dire ce mot'));
    return h('section', { class: 'card focus' }, note ? h('p', {}, note) : null,
      h('h3', {}, '🎯 Un mot à travailler'), h('p', { class: 'focus-word', lang: lang.slice(0, 2) }, m.w),
      listen(m.w, lang, 'Écouter le mot'), h('p', { class: 'hint' }, '1. Écoute le mot lentement. 2. Appuie sur « Dire ce mot » et dis-le tout seul.'), sayIt,
      h('p', { class: 'hint' }, 'Tu peux aussi redire toute la phrase avec « Parler encore », si tu veux.'));
  }

  function nextMissed(note) {
    const left = WORDS.map((w, k) => ({ w: bare(w), k })).filter(x => x.w && !known.has(x.k) && x.k !== focus?.i);
    plain();
    if (!left.length && !WORDS.some((w, k) => bare(w) && !known.has(k)))
      return out.replaceChildren(h('div', { class: 'feedback yes' }, h('strong', {}, '✅ Bravo ! Tous les mots sont justes maintenant.'), progress(WORDS.filter(w => bare(w)).length, known.size), h('p', {}, 'Tu peux passer à la suite.')));
    const m = left[0] ?? WORDS.map((w, k) => ({ w: bare(w), k })).find(x => x.w && !known.has(x.k));
    focus = null;
    out.replaceChildren(coach(m, note));
  }

  function wordResult(res) {
    target = text;
    focus.tries++;
    if (res.good === res.total) { known.add(focus.i); return nextMissed(`✅ Bravo ! « ${focus.word} » est juste.`); }
    if (focus.tries >= 3) return nextMissed(`Ce mot est difficile. Ce n’est pas grave : tu le retravailleras une autre fois.`);
    const f = focus, again = coach({ w: f.word, k: f.i }, 'Presque ! Écoute encore le mot lentement, puis redis-le.');
    focus = f; out.replaceChildren(again);
  }

  // 2. Sinon : on s'enregistre, puis on compare avec le modèle.
  async function record(me) {
    let stream, ctx;
    try { ctx = new (globalThis.AudioContext ?? globalThis.webkitAudioContext)(); ctx.resume?.().catch?.(() => {}); } catch { ctx = null; } // créé pendant le toucher : sinon l'iPhone le laisse en pause
    const closeCtx = () => { if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {}); };
    talk.disabled = true; // le temps que le micro s'ouvre
    tell('🎤 J’ouvre le micro…');
    try { stream = await openMic(); talk.disabled = false; }
    catch { talk.disabled = false; closeCtx(); if (!current(me)) return; tell(null); message('Le micro n’est pas disponible. Un adulte peut l’autoriser dans les réglages du téléphone. Tu peux aussi lire la phrase à voix haute, puis continuer.'); return invite(); }
    if (!current(me)) return closeCtx();
    let rec;
    try { rec = new MediaRecorder(stream); }
    catch { closeCtx(); closeMic(); message('Le micro ne démarre pas. Appuie encore sur « Parler ».'); return; }
    const chunks = [], t0 = Date.now(), timers = [];
    let spoke = false, quiet = 0, over = false;
    const an = ctx?.createAnalyser(), data = an && new Uint8Array(an.fftSize);
    if (an) { ctx.resume?.().catch?.(() => {}); ctx.createMediaStreamSource(stream).connect(an); }
    const off = () => { clearInterval(watch); timers.forEach(clearTimeout); rec.ondataavailable = rec.onstop = null; if (rec.state !== 'inactive') try { rec.stop(); } catch { /* déjà arrêté */ } closeCtx(); };
    cleanup = off;
    const finish = () => {
      if (over) return; over = true;
      const silent = an && ctx.state === 'running' && !spoke;
      off(); if (cleanup === off) cleanup = null;
      closeMic(); // micro fermé après chaque essai : le son du téléphone redevient normal
      if (!current(me)) return;
      live(false);
      // Le niveau du micro n'est qu'un indice : le son est quand même vérifié.
      const blob = new Blob(chunks, { type: rec.mimeType || 'audio/mp4' });
      if (!blob.size) return message('Je n’ai rien enregistré. Appuie sur « Parler encore ».');
      installed() ? check(blob, silent, me) : self(blob, silent ? 'Je n’ai peut-être rien entendu : écoute ta voix pour vérifier.' : null);
    };
    const end = () => {
      if (rec.state === 'recording') { try { rec.stop(); } catch { return finish(); } timers.push(setTimeout(finish, 3000)); } // sur iPhone, la fin de l'enregistrement peut ne jamais arriver
      else finish();
    };
    const watch = setInterval(() => {
      if (!node.isConnected || Date.now() - t0 > 12_000) return end();
      if (!an || ctx.state !== 'running') return;
      an.getByteTimeDomainData(data);
      const v = Math.sqrt(data.reduce((x, d) => x + ((d - 128) / 128) ** 2, 0) / data.length);
      level.style.width = `${Math.min(100, v * 500)}%`;
      if (v > 0.02) { if (!spoke) tell('🔴 Je t’entends, continue !'); spoke = true; quiet = 0; }
      else if (spoke && ++quiet > 18) end(); // presque 2 secondes de silence après la phrase
    }, 100);
    rec.ondataavailable = e => { if (e.data?.size) chunks.push(e.data); };
    rec.onstop = finish;
    active = end; meter.hidden = !an;
    live(true); tell('🔴 Parle maintenant, je t’enregistre.');
    try { rec.start(); } catch { off(); cleanup = null; closeMic(); live(false); message('Le micro ne démarre pas. Appuie encore sur « Parler ».'); }
  }

  // La correction est faite par le téléphone lui-même, sans internet. Elle a toujours une fin :
  // si elle tarde, on passe à la comparaison à l'oreille et « Parler encore » reste disponible.
  async function check(blob, silent, me) {
    talk.disabled = true;
    out.replaceChildren(h('div', { class: 'feedback learn' }, h('strong', {}, '⏳ Je corrige ta phrase…'), isReady() ? null : h('p', {}, 'La première fois, cela peut prendre quelques secondes.')));
    let heard = null;
    const limit = isReady() ? 20_000 : 100_000;
    try { heard = await Promise.race([understand(blob, lang), new Promise((_, no) => setTimeout(() => no(Error('trop long')), limit))]); }
    catch (e) { console.warn('Correction orale :', e.message); }
    if (!current(me)) return;
    talk.disabled = false;
    if (heard == null) return self(blob, 'La correction n’a pas marché cette fois.');
    if (!/\p{L}/u.test(heard) || /^\s*[[(]/.test(heard)) return message('Je n’ai pas compris de mots. Approche le téléphone, appuie sur « Parler encore », puis parle fort.');
    out.dataset.heard = heard; // pour les essais automatiques
    const res = compare(target, [heard]);
    // Dans le silence, le moteur invente parfois une phrase : sans voix mesurée et sans mot juste, rien n'a été dit.
    if (silent && !res.good) return message('Je n’ai rien entendu. Approche le téléphone, appuie sur « Parler encore », puis parle fort.');
    correct(res);
    out.firstChild.append(hearMe(blob));
  }
  function hearMe(blob) {
    const audio = new Audio(URL.createObjectURL(blob));
    return btn('Écouter ma voix', () => { stop(); audio.currentTime = 0; audio.play().catch(() => {}); }, 'soft');
  }

  function self(blob, why = null) {
    const audio = new Audio(URL.createObjectURL(blob)), playing = h('p', { class: 'hint' }, '');
    audio.onended = () => { playing.textContent = ''; };
    out.replaceChildren(h('div', { class: 'feedback learn' }, h('strong', {}, 'Compare ta voix avec le modèle.'),
      h('p', {}, `${why ? why + ' ' : ''}C’est toi qui compares, seul ou avec un adulte.`),
      btn('1. Écouter le modèle', () => { audio.pause(); speak(target, lang, target !== text); }, 'soft'),
      btn('2. Écouter ma voix', () => { stop(); audio.currentTime = 0; playing.textContent = 'Tu entends ta voix…'; audio.play().catch(() => { playing.textContent = 'La lecture n’a pas démarré. Appuie encore une fois.'; }); }, 'soft'), playing,
      h('strong', {}, 'Est-ce que les deux se ressemblent ?'),
      h('div', { class: 'row' }, btn('Oui', () => { audio.pause(); message('✅ Très bien ! Tu peux passer à la suite.'); invite(); next.scrollIntoView({ block: 'center' }); }), btn('Non, je recommence', () => { audio.pause(); again(); }, 'soft'))));
    out.scrollIntoView({ block: 'nearest' });
  }

  const node = h('section', { class: 'card oral' }, line, h('h3', {}, '1. J’écoute'), listen(text, lang, code === 'ar' ? 'Écouter la lettre' : 'Écouter la phrase'), h('h3', {}, '2. Je répète'), talk, say, meter, out);
  node.dispose = () => { dispose(); talk.disabled = false; };
  return node;
}

/** Proposition d'installer la correction orale, tant qu'elle n'est pas installée. */
function offerBox() {
  if (!available() || installed()) return null;
  const box = h('div', { class: 'info' }), go = btn('Activer la correction', async () => {
    go.remove(); const t = h('p', { 'aria-live': 'polite' }, 'Téléchargement : 0 %'); box.append(t);
    try { await install(p => { t.textContent = p < 99 ? `Téléchargement : ${p} %` : 'Je prépare la correction…'; }); box.replaceChildren(h('p', {}, '✅ La correction est prête. Appuie sur « Parler ».')); }
    catch { t.textContent = 'L’installation n’a pas marché. Vérifie la connexion, puis essaie encore.'; box.append(go); }
  }, 'soft');
  box.append(h('p', {}, `Le téléphone peut corriger tout seul ce que tu dis. Il doit télécharger ${SIZE} Mo, une seule fois, sur ce téléphone. Utilise le Wi-Fi. Il n’apprend pas une voix : il comprend tout le monde, et rien de ta voix n’est gardé.`), go);
  return box;
}
