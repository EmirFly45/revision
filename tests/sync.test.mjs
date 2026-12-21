// Deux téléphones simulés qui partagent le serveur d'essai.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer, TEST_ACCOUNT } from './serveur.mjs';
import { createApi, AuthError } from '../app/js/core/supabase.js';
import { syncOnce } from '../app/js/core/sync.js';

function memoryDb() {
  const s = { records: new Map(), files: new Map(), meta: new Map() };
  return {
    s, all: async n => [...s[n].values()].map(x => ({ ...x })), get: async (n, k) => s[n].get(k), put: async (n, v) => { s[n].set(v.id, v); },
    getMeta: async k => s.meta.get(k), setMeta: async (k, v) => { s.meta.set(k, v); },
    update: async (n, k, fn) => { const o = fn(s[n].get(k)); if (o !== undefined) s[n].set(k, o); return o; },
  };
}
const { server, state } = createServer();
await new Promise(r => server.listen(0, '127.0.0.1', r));
test.after(() => server.close());
const url = `http://127.0.0.1:${server.address().port}`;
async function phone(login = true) {
  const db = memoryDb(), api = createApi({ url, key: 'k', loadSession: () => db.getMeta('session'), saveSession: s => db.setMeta('session', s) });
  if (login) await api.signIn(TEST_ACCOUNT.email, TEST_ACCOUNT.password);
  return { db, api, sync: () => syncOnce(db, api), write: (id, data, at, o = {}) => db.put('records', { id, kind: 'lesson', data, updated_at: at, deleted: false, dirty: true, ...o }), read: id => db.s.records.get(id) };
}

test('un PDF ajouté sur A arrive sur B, dans le bon ordre', async () => {
  const a = await phone(), b = await phone();
  await a.db.put('files', { id: 'doc1', blob: new Blob(['%PDF-test']), uploaded: false }); await a.write('doc1', { title: 'Adjectifs' }, 100, { kind: 'document' });
  await a.sync(); await b.sync();
  assert.equal(b.read('doc1').data.title, 'Adjectifs');
  assert.equal(await b.db.s.files.get('doc1').blob.text(), '%PDF-test');
  assert.equal((await b.sync()).received, 0, 'une deuxième synchro ne change rien');
});
test('la version la plus récente gagne, quel que soit l’ordre d’envoi', async () => {
  const a = await phone(), b = await phone(); await a.sync(); await b.sync();
  await a.write('c', { v: 'récent' }, 300); await b.write('c', { v: 'ancien' }, 200);
  await a.sync(); await b.sync(); await a.sync();
  assert.equal(a.read('c').data.v, 'récent'); assert.equal(b.read('c').data.v, 'récent');
});
test('les réponses faites hors ligne sur les deux téléphones s’additionnent', async () => {
  const a = await phone(), b = await phone();
  for (let i = 0; i < 700; i++) await a.write(`ra${i}`, { i }, 1000 + i, { kind: 'attempt' });
  for (let i = 0; i < 5; i++) await b.write(`rb${i}`, { i }, 1000 + i, { kind: 'attempt' });
  state.down = true; await assert.rejects(a.sync()); assert.ok(a.read('ra0').dirty); state.down = false;
  await a.sync(); await b.sync(); await a.sync();
  const n = p => [...p.db.s.records.values()].filter(r => r.kind === 'attempt').length;
  assert.equal(n(a), 705); assert.equal(n(b), 705);
});
test('une découpe corrigée par le parent arrive sur le téléphone de l’élève', async () => {
  const A = await phone(), B = await phone();
  await A.db.put('records', { id: 'carte:l1:a desk', kind: 'card', data: { syll: 'DESK' }, updated_at: 10, deleted: false, dirty: true });
  await A.sync(); await B.sync();
  assert.deepEqual(B.read('carte:l1:a desk')?.data, { syll: 'DESK' });
  assert.equal(A.read('carte:l1:a desk').dirty, false);
});
test('une suppression se propage', async () => {
  const a = await phone(), b = await phone(); await b.sync();
  await a.write('c', {}, 900, { deleted: true }); await a.sync(); await b.sync(); assert.equal(b.read('c').deleted, true);
});
test('un mauvais mot de passe ou une session absente sont signalés, jamais ignorés', async () => {
  const x = await phone(false);
  await assert.rejects(x.api.signIn(TEST_ACCOUNT.email, 'non'), AuthError); await assert.rejects(x.sync(), AuthError);
});
test('une session expirée est renouvelée une seule fois, même avec plusieurs demandes', async () => {
  const a = await phone(), s = await a.db.getMeta('session'); await a.db.setMeta('session', { ...s, expires: 0 });
  const r = await Promise.all([a.api.session(), a.api.session(), a.api.session()]); assert.equal(new Set(r.map(x => x.access)).size, 1);
});
test('renards : la nourriture donnée sur le téléphone de l’élève arrive chez le parent', async () => {
  const a = await phone(), b = await phone(); await a.sync(); await b.sync();
  await a.write('renards', { fed: { vocabulaire: 12, grammaire: 3 } }, Date.now(), { kind: 'renards' });
  await a.sync(); await b.sync();
  assert.deepEqual(b.read('renards').data, { fed: { vocabulaire: 12, grammaire: 3 } });
  assert.equal(b.read('renards').kind, 'renards');
});
