// Mises à jour de l'application : numéro affiché dans les réglages, recherche à chaque retour dans l'application.
import { NUMBER } from './version.js';

let reg = null, ready = false, safe = () => false, lastCheck = 0;
const reload = () => { ready = false; location.reload(); };
/** Recharge dès que l'écran le permet : jamais pendant un exercice ou une relecture. */
export const applyUpdate = () => { if (ready && safe()) reload(); };

async function look() {
  if (!reg || !navigator.onLine || Date.now() - lastCheck < 30_000) return;
  lastCheck = Date.now();
  try { await reg.update(); } catch { lastCheck = 0; }
}

export async function startUpdates(isSafe) {
  if (!('serviceWorker' in navigator)) return;
  safe = isSafe;
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { ready = true; applyUpdate(); } });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') look(); });
  addEventListener('online', look);
  try { reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); } catch (e) { console.warn('hors ligne indisponible', e); }
}

/** Numéro de la version en ligne, ou null sans connexion. */
export async function onlineNumber() {
  try { return +/const NUMBER = (\d+)/.exec(await (await fetch('sw.js', { cache: 'no-store' })).text())[1]; } catch { return null; }
}

/** Installe la dernière version, puis recharge. Renvoie false si elle n'a pas pu être installée. */
export async function updateNow() {
  if (ready) return reload();
  if (!reg) return false;
  try {
    await reg.update();
    const w = reg.installing ?? reg.waiting;
    if (w && w.state !== 'activated') await new Promise((ok, ko) => {
      const t = setTimeout(() => ko(Error('délai')), 60_000);
      w.addEventListener('statechange', () => { if (w.state === 'activated') { clearTimeout(t); ok(); } else if (w.state === 'redundant') { clearTimeout(t); ko(Error('installation')); } });
    });
  } catch { return false; }
  reload();
  return true;
}
export { NUMBER };
