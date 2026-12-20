// Stockage local (IndexedDB). Tout est écrit ici d'abord : l'application marche hors ligne.
const NAME = 'revision', VERSION = 1;
let opening;

function open() {
  return opening ??= new Promise((ok, ko) => {
    const r = indexedDB.open(NAME, VERSION);
    // Pour une future version : ajouter un bloc « if (e.oldVersion < 2) » sans toucher au premier.
    r.onupgradeneeded = e => {
      if (e.oldVersion < 1) {
        r.result.createObjectStore('records', { keyPath: 'id' });
        r.result.createObjectStore('files', { keyPath: 'id' });
        r.result.createObjectStore('meta');
      }
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => { opening = null; ko(r.error); };
  });
}

async function run(store, mode, fn) {
  const db = await open();
  return new Promise((ok, ko) => {
    const tx = db.transaction(store, mode), req = fn(tx.objectStore(store));
    tx.oncomplete = () => ok(req?.result);
    tx.onerror = tx.onabort = () => ko(tx.error);
  });
}

export const db = {
  all: store => run(store, 'readonly', s => s.getAll()),
  get: (store, key) => run(store, 'readonly', s => s.get(key)),
  put: (store, value) => run(store, 'readwrite', s => s.put(value)),
  remove: (store, key) => run(store, 'readwrite', s => s.delete(key)),
  clear: store => run(store, 'readwrite', s => s.clear()),
  getMeta: key => run('meta', 'readonly', s => s.get(key)),
  setMeta: (key, value) => run('meta', 'readwrite', s => s.put(value, key)),
  // Lecture + écriture dans une même transaction : évite d'écraser une réponse donnée pendant la synchro.
  async update(store, key, fn) {
    const d = await open();
    return new Promise((ok, ko) => {
      const tx = d.transaction(store, 'readwrite'), s = tx.objectStore(store), g = s.get(key);
      let out;
      g.onsuccess = () => { out = fn(g.result); if (out !== undefined) s.put(out); };
      tx.oncomplete = () => ok(out);
      tx.onerror = tx.onabort = () => ko(tx.error);
    });
  },
};
