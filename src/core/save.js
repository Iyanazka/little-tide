// Persistent saves in IndexedDB (falls back to localStorage). Cloud save (Supabase) can be added
// by implementing the same interface in a CloudSaveAdapter later.
const DB = 'little-tide', STORE = 'saves', VERSION = 1;

function openDB() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('no idb'));
    const req = indexedDB.open(DB, VERSION);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idb(mode, fn) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const st = tx.objectStore(STORE);
    const req = fn(st);
    tx.oncomplete = () => resolve(req?.result);
    tx.onerror = () => reject(tx.error);
  });
}

export const SaveSystem = {
  async save(key, data) {
    const json = JSON.parse(JSON.stringify(data));
    try { await idb('readwrite', (s) => s.put(json, key)); }
    catch (e) { localStorage.setItem('lt_' + key, JSON.stringify(json)); }
  },
  async load(key) {
    try {
      const r = await idb('readonly', (s) => s.get(key));
      if (r) return r;
    } catch (e) { /* fall through */ }
    const ls = localStorage.getItem('lt_' + key);
    return ls ? JSON.parse(ls) : null;
  },
  async remove(key) {
    try { await idb('readwrite', (s) => s.delete(key)); } catch (e) { /* ignore */ }
    localStorage.removeItem('lt_' + key);
  }
};
