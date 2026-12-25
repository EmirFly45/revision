// Point d'accès unique aux données : les écrans ne parlent jamais directement à la base ni au réseau.
import { db } from './db.js';
import { createApi, AuthError } from './supabase.js';
import { syncOnce } from './sync.js';
import * as config from '../../config.js';

export const uid = () => crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
const cache = new Map();
const listeners = new Set();
export const status = { state: 'local', message: '', last: null };
let api = null, timer = null, running = null;

const emit = what => listeners.forEach(f => f(what));
export const onChange = f => { listeners.add(f); return () => listeners.delete(f); };

async function reload() {
  // Une réponse enregistrée pendant la lecture reste prioritaire si elle est plus récente.
  for (const r of await db.all('records')) if (!(cache.get(r.id)?.updated_at > r.updated_at)) cache.set(r.id, r);
}

// ---- Un profil par enfant ----
// Mehdi garde ses identifiants d'origine ; les autres enfants ont un préfixe (« lina:… »).
// Les écrans ne voient que l'enfant actif, avec des identifiants sans préfixe : rien d'autre ne change.
export const CHILDREN = [{ id: 'mehdi', name: 'Mehdi' }, { id: 'lina', name: 'Lina' }];
const PREFIXES = CHILDREN.filter(c => c.id !== 'mehdi').map(c => c.id + ':');
const prefix = c => c === 'mehdi' ? '' : c + ':';
export const childOf = id => PREFIXES.find(p => id.startsWith(p))?.slice(0, -1) ?? 'mehdi';
export const child = () => { const c = JSON.parse(localStorage.getItem('dev:child') ?? 'null'); return CHILDREN.some(k => k.id === c) ? c : 'mehdi'; };
export const childName = () => CHILDREN.find(c => c.id === child()).name;
export function setChild(c) { localStorage.setItem('dev:child', JSON.stringify(c)); emit('data'); }
const full = id => prefix(child()) + id;

const view = r => ({ ...r.data, id: r.id.slice(prefix(childOf(r.id)).length), updatedAt: r.updated_at });
export const list = kind => { const c = child(); return [...cache.values()].filter(r => r.kind === kind && !r.deleted && childOf(r.id) === c).map(view); };
export const get = id => { const r = cache.get(full(id)); return r && !r.deleted ? view(r) : null; };

export const save = (kind, short, data) => saveFor(child(), kind, short, data);
/** Enregistre pour un enfant précis (un cours ajouté « pour les deux », par exemple). */
export async function saveFor(c, kind, short, data) {
  const { id: _i, updatedAt: _u, ...clean } = data, id = prefix(c) + short;
  const prev = cache.get(id);
  // Toujours strictement plus récent que la version connue, même si l'horloge du téléphone retarde.
  const r = { id, kind, data: clean, updated_at: Math.max(Date.now(), (prev?.updated_at ?? 0) + 1), deleted: false, dirty: true };
  cache.set(id, r);
  await db.put('records', r);
  schedule(1500);
  return view(r);
}
export const remove = short => removeFor(child(), short);

export async function removeFor(c, short) {
  const id = prefix(c) + short, prev = cache.get(id);
  if (!prev) return;
  const r = { ...prev, deleted: true, dirty: true, updated_at: Math.max(Date.now(), prev.updated_at + 1) };
  cache.set(id, r);
  await db.put('records', r);
  schedule(1500);
}

export const saveFile = (id, blob) => db.put('files', { id, blob, uploaded: false });
export const getFile = async id => (await db.get('files', id))?.blob ?? null;
export const pendingCount = () => [...cache.values()].filter(r => r.dirty).length;

// ---- Réglages propres à CE téléphone (jamais synchronisés) ----
export const device = {
  get: k => JSON.parse(localStorage.getItem('dev:' + k) ?? 'null'),
  set: (k, v) => localStorage.setItem('dev:' + k, JSON.stringify(v)),
};

// ---- Compte et synchronisation ----
export const cloudConfig = () => ({
  url: config.SUPABASE_URL || device.get('sbUrl') || '',
  key: config.SUPABASE_KEY || device.get('sbKey') || '',
  fixed: !!(config.SUPABASE_URL && config.SUPABASE_KEY),
});
function connect() {
  const { url, key } = cloudConfig();
  api = url && key ? createApi({ url, key, loadSession: () => db.getMeta('session'), saveSession: s => db.setMeta('session', s) }) : null;
}
export async function setCloudConfig(url, key) { device.set('sbUrl', url.trim()); device.set('sbKey', key.trim()); connect(); }
export const account = () => db.getMeta('session');

export async function signIn(email, password) {
  if (!api) throw new Error('La synchronisation n’est pas encore configurée.');
  const old = await db.getMeta('lastUid');
  const s = await api.signIn(email, password);
  if (old && old !== s.uid) { // autre famille : ne jamais mélanger les données de deux comptes
    await db.clear('records'); await db.clear('files'); await db.setMeta('cursor', null);
    cache.clear();
    await reload();
  }
  await db.setMeta('lastUid', s.uid);
  await syncNow();
}
export async function signOut() { await db.setMeta('session', null); setStatus('local', ''); }

function setStatus(state, message) { Object.assign(status, { state, message }); emit('status'); }

export function syncNow() {
  return running ??= (async () => {
    if (!api || !(await db.getMeta('session'))) return setStatus('local', '');
    if (!navigator.onLine) return setStatus('offline', 'Hors ligne : tout est gardé sur ce téléphone.');
    setStatus('syncing', '');
    let received = 0;
    try { ({ received } = await syncOnce(db, api)); status.last = Date.now(); setStatus('ok', ''); }
    catch (e) {
      received = e.received ?? 1;
      if (e instanceof AuthError) { await db.setMeta('session', null); setStatus('auth', 'Il faut se reconnecter au compte familial.'); }
      else setStatus('error', e.partial ? e.message : 'La synchronisation a échoué. Un nouvel essai aura lieu automatiquement.');
      console.warn('synchro', e);
    }
    // « put » local et synchro peuvent se croiser : la base fait foi.
    await reload();
    if (received) emit('data');
  })().finally(() => { running = null; });
}
function schedule(ms) { clearTimeout(timer); timer = setTimeout(syncNow, ms); }

export async function init() {
  await reload();
  connect();
  navigator.storage?.persist?.();
  addEventListener('online', syncNow);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNow(); });
  setInterval(() => { if (!document.hidden) syncNow(); }, 25_000);
  syncNow();
}

// ---- Sauvegarde manuelle ----
export async function exportBackup() {
  const records = (await db.all('records')).map(({ dirty, ...r }) => r);
  return new Blob([JSON.stringify({ app: 'revision', version: 1, date: new Date().toISOString(), records })], { type: 'application/json' });
}
export async function importBackup(file) {
  const j = JSON.parse(await file.text());
  if (j.app !== 'revision' || !Array.isArray(j.records)) throw new Error('Ce fichier n’est pas une sauvegarde de l’application.');
  let n = 0;
  for (const r of j.records) if (await db.update('records', r.id, cur => cur && cur.updated_at >= r.updated_at ? undefined : { ...r, dirty: true })) n++;
  await reload(); schedule(500);
  return n;
}
