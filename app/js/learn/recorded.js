// Voix enregistrées à l'avance (voir docs/VOIX.md). Un paquet par leçon, gardé sur le téléphone après le premier usage.
/** Clé d'un texte : la langue et le texte exact, sans les marques de découpe. */
export const spokenText = t => t.replace(/·/g, '').replace(/\s+/g, ' ').trim();
export function voiceKey(text, lang) {
  let a = 0x811c9dc5, b = 5381; // deux petites empreintes combinées : pas de collision sur quelques milliers de textes (testé)
  for (const c of lang.slice(0, 2) + ':' + spokenText(text)) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 0x01000193) >>> 0; b = (Math.imul(b, 33) + n) >>> 0; }
  return a.toString(36) + b.toString(36);
}

let index = null;
const packs = new Map();
const base = new URL('../../voix/', import.meta.url);
export const ready = globalThis.document ? fetch(new URL('index.json', base)).then(r => r.ok ? r.json() : null).then(j => { index = j; }).catch(() => {}) : Promise.resolve();

const pack = n => {
  if (!packs.has(n)) {
    const state = { data: null };
    state.wait = fetch(new URL(index.packs[n], base)).then(r => { if (!r.ok) throw Error('paquet absent'); return r.arrayBuffer(); }).then(d => { state.data = d; }, e => { packs.delete(n); throw e; });
    state.wait.catch(() => {});
    packs.set(n, state);
  }
  return packs.get(n);
};
/** null si ce texte n'est pas enregistré ; sinon { now } (déjà en mémoire) ou { later } (en chargement). */
export function recording(text, lang) {
  const hit = index?.clips[voiceKey(text, lang)];
  if (!hit) return null;
  const [n, from, size] = hit, p = pack(n), cut = () => new Blob([p.data.slice(from, from + size)], { type: 'audio/mpeg' });
  return p.data ? { now: cut() } : { later: p.wait.then(cut) };
}
/** Charge les paquets un par un : les leçons restent ensuite utilisables sans connexion. */
export async function preload() {
  await ready;
  if (navigator.connection?.saveData) return;
  for (let n = 0; n < (index?.packs.length ?? 0); n++) try { await pack(n).wait; } catch { return; }
}
