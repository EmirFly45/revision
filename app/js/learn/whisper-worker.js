// Reconnaissance de la parole sur le téléphone même (Whisper). Aucun son n'est envoyé sur internet.
import { env, pipeline } from '../../vendor/whisper/transformers.min.js';

const here = new URL('../../vendor/whisper/', import.meta.url).href;
env.allowRemoteModels = false; env.allowLocalModels = true; env.localModelPath = new URL(here).pathname; // une adresse complète serait ignorée
env.useBrowserCache = false; env.useWasmCache = false; // le mode hors ligne garde déjà ces fichiers
env.backends.onnx.wasm.numThreads = 1;
env.backends.onnx.wasm.wasmPaths = { mjs: here + 'ort-wasm-simd-threaded.mjs', wasm: here + 'ort-wasm-simd-threaded.wasm' };

let model = null;
const load = () => model ??= pipeline('automatic-speech-recognition', 'modele', { dtype: 'q8', device: 'wasm' }).catch(e => { model = null; throw e; });

onmessage = async ({ data: { id, audio, lang } }) => {
  try {
    const run = await load();
    if (!audio) return postMessage({ id, ok: true });
    const r = await run(audio, { language: lang === 'fr' ? 'french' : lang === 'ar' ? 'arabic' : 'english', task: 'transcribe', max_new_tokens: 60 });
    postMessage({ id, ok: true, text: r.text.trim() });
  } catch (e) { postMessage({ id, ok: false, error: String(e?.message ?? e) }); }
};
