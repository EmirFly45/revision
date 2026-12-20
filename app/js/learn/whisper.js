// Correction orale sur le téléphone : téléchargement unique, puis fonctionnement sans connexion.
import { device } from '../core/store.js';

export const SIZE = 55; // Mo
const base = new URL('../../vendor/whisper/', import.meta.url);
const FILES = ['transformers.min.js', 'ort.wasm.min.mjs', 'ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm', 'modele/config.json', 'modele/generation_config.json', 'modele/preprocessor_config.json', 'modele/tokenizer.json', 'modele/tokenizer_config.json', 'modele/onnx/encoder_model_quantized.onnx', 'modele/onnx/decoder_model_merged_quantized.onnx'];
let worker = null, count = 0, warm = null;
const waiting = new Map();

export const available = () => typeof Worker === 'function' && typeof WebAssembly === 'object';
export const installed = () => available() && device.get('whisper') === true;
const drop = why => { worker?.terminate(); worker = null; warm = null; for (const w of waiting.values()) w.no(Error(why)); waiting.clear(); };

function ask(message, limit) {
  if (!worker) {
    worker = new Worker(new URL('whisper-worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => { const w = waiting.get(data.id); waiting.delete(data.id); data.ok ? w?.yes(data.text) : w?.no(Error(data.error)); };
    worker.onerror = e => drop(e.message || 'moteur arrêté');
  }
  const id = ++count;
  return new Promise((yes, no) => {
    const timer = setTimeout(() => drop('trop long'), limit), end = f => x => { clearTimeout(timer); f(x); };
    waiting.set(id, { yes: end(yes), no: end(no) });
    worker.postMessage({ id, ...message });
  });
}
/** Prépare le moteur en avance, pour que la première correction arrive plus vite. */
export const prepare = () => installed() ? (warm ??= ask({}, 120_000).catch(() => { warm = null; })) : Promise.resolve();

/** Télécharge les fichiers, puis vérifie que le moteur démarre vraiment sur ce téléphone. */
export async function install(progress) {
  const sizes = { 'transformers.min.js': 0.5, 'ort-wasm-simd-threaded.wasm': 14.3, 'modele/tokenizer.json': 2.5, 'modele/onnx/encoder_model_quantized.onnx': 10.1, 'modele/onnx/decoder_model_merged_quantized.onnx': 30.7 };
  let done = 0;
  for (const f of FILES) {
    const r = await fetch(new URL(f, base));
    if (!r.ok) throw Error('téléchargement');
    await r.arrayBuffer();
    done += sizes[f] ?? 0.1; progress(Math.min(99, Math.round(100 * done / 59)));
  }
  await ask({}, 180_000);
  device.set('whisper', true);
}

/** Son enregistré → un seul canal à 16 000 mesures par seconde, le format attendu par le moteur. */
export async function toSamples(blob) {
  const C = globalThis.AudioContext ?? globalThis.webkitAudioContext, ctx = new C();
  try {
    const raw = await blob.arrayBuffer(), b = await new Promise((yes, no) => { ctx.decodeAudioData(raw, yes, no)?.catch?.(no); });
    const from = b.getChannelData(0), step = b.sampleRate / 16_000, out = new Float32Array(Math.floor(from.length / step));
    for (let i = 0; i < out.length; i++) { // moyenne des mesures voisines
      const a = Math.floor(i * step), z = Math.max(a + 1, Math.floor((i + 1) * step));
      let s = 0; for (let k = a; k < z && k < from.length; k++) s += from[k];
      out[i] = s / (z - a);
    }
    return out;
  } finally { ctx.close(); }
}
export async function understand(blob, lang) {
  const audio = await toSamples(blob);
  return ask({ audio, lang: lang.slice(0, 2) }, 90_000); // la première correction peut être lente sur un vieux téléphone
}
