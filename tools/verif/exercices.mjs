// Fait toutes les séries d'exercices comme un enfant, pour Mehdi et pour Lina, dans un vrai Chrome au format iPhone.
// node tools/verif/exercices.mjs [adresse] [début d'id]
// Le joueur se trompe parfois et réussit parfois, comme un enfant qui apprend : il retient la correction
// et répond juste quand la question revient. À chaque réponse, il vérifie l'écran de correction :
// une bonne réponse en vert, une erreur en jaune avec « Ta réponse » et « La bonne réponse ».
// Rien n'est envoyé : le profil Chrome est neuf et effacé à la fin, l'élève n'est relié à aucun compte.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ENGLISH1 } from '../../app/js/content/english1.js';
import { COURS } from '../../app/js/content/vocab-cours.js';
import { EVAL_LESSONS } from '../../app/js/content/evaluations-mehdi.js';
import { LINA_FR } from '../../app/js/content/lina-fr.js';
import { LINA_P5 } from '../../app/js/content/lina-p5.js';
import { ARABE, ARABE_MEHDI, ISLAM } from '../../app/js/content/arabe-islam.js';

const base = (process.argv[2] ?? 'http://127.0.0.1:8791/').replace(/\/?$/, '/');
const only = process.argv[3];
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome'].find(existsSync);
const KIDS = {
  mehdi: { lessons: [...ENGLISH1, ...COURS, ...EVAL_LESSONS, ...ARABE_MEHDI, ...ISLAM], extra: ['#/mots', '#/orthographe'] },
  lina: { lessons: [...LINA_FR, ...LINA_P5, ...ARABE, ...ISLAM], extra: ['#/orthographe'] },
};
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Le joueur, injecté dans la page. Une action par appel : il renvoie ce qu'il a fait.
const PLAYER = String.raw`(() => {
  const P = window.__p ??= { mem: {}, n: 0, good: 0, bad: 0, probs: [] };
  const vis = el => el && el.offsetParent !== null && !el.disabled;
  const txt = el => (el?.innerText ?? '').replace(/\s+/g, ' ').trim();
  const card = document.querySelector('main .view');
  const fb = document.querySelector('.feedback');
  const qkey = () => txt(document.querySelector('main h2')) + '|' + [...document.querySelectorAll('.choices .btn, .tiles.pool .tile, .match .tile, .sortcard')].map(txt).sort().join('/');
  const wantRight = () => Math.random() < 0.65;
  if (fb) {
    if (P.wait) {
      const w = P.wait; P.wait = null;
      const learn = fb.classList.contains('learn'), yes = fb.classList.contains('yes');
      const good = [...fb.querySelectorAll('.corr')].find(c => /bonne/.test(txt(c.querySelector('strong'))));
      const goodText = good ? [...good.querySelectorAll('p')].map(txt) : [];
      const where = location.hash + ' « ' + w.q.slice(0, 60) + ' »';
      if (!learn && !yes) P.probs.push(where + ' : réponse sans couleur');
      if (yes && /Pas encore|Not yet|Voici la correction/.test(txt(fb.querySelector('strong')))) P.probs.push(where + ' : « Pas encore » affiché en vert');
      if (learn && (w.type === 'qcm' || w.type === 'spell' || w.type === 'order') && !goodText.length) P.probs.push(where + ' : erreur sans « La bonne réponse »');
      if (learn && !fb.querySelector('.corr.faux') && w.type !== 'free') P.probs.push(where + ' : erreur sans « Ta réponse »');
      if (w.type === 'qcm') {
        const mine = w.btn; const isGood = mine.classList.contains('good');
        if (isGood && learn) P.probs.push(where + ' : bonne réponse comptée fausse');
        if (!isGood && yes) P.probs.push(where + ' : mauvaise réponse en vert');
        const g = [...document.querySelectorAll('.choices .btn.good')].map(b => b.dataset.v ?? txt(b).replace(/✅ Bonne réponse$/, '').trim());
        if (g[0]) P.mem[w.k] = { qcm: w.choiceTexts[[...document.querySelectorAll('.choices .btn')].findIndex(b => b.classList.contains('good'))] };
      }
      if (w.type === 'spell' || w.type === 'order') {
        const ans = goodText[0];
        if (ans) P.mem[w.k] = { str: ans };
        if (yes && w.known && w.built !== w.known && !/Presque|Almost|presque/.test(txt(fb))) P.probs.push(where + ' : mot faux en vert (' + w.built + ')');
        if (learn && w.known && w.built === w.known) P.probs.push(where + ' : mot juste compté faux');
      }
      if (w.type === 'match' || w.type === 'sort') {
        if (w.errors && yes) P.probs.push(where + ' : erreurs mais en vert');
        if (!w.errors && learn) P.probs.push(where + ' : sans erreur mais en jaune');
      }
      (P.types ??= {})[w.type] = (P.types[w.type] ?? 0) + 1;
      P.n++; if (yes) P.good++; else if (learn) P.bad++;
    }
    const next = [...fb.querySelectorAll('button')].filter(vis).find(b => /^(Continuer|Terminer)/.test(txt(b)));
    if (next) { next.click(); return 'suivant'; }
    return 'feedback sans bouton';
  }
  const k = qkey(), m = P.mem[k];
  // QCM
  const choices = [...document.querySelectorAll('.choices .btn.choice')].filter(vis);
  if (choices.length) {
    const texts = choices.map(txt);
    let i = m?.qcm != null && wantRight() ? texts.indexOf(m.qcm) : -1;
    if (i < 0) i = Math.floor(Math.random() * choices.length);
    P.wait = { type: 'qcm', k, q: txt(document.querySelector('main h2')), btn: choices[i], choiceTexts: texts };
    choices[i].click(); return 'qcm';
  }
  // Mots ou phrases à remettre en ordre
  const pool = document.querySelector('.tiles.pool');
  if (pool && [...pool.querySelectorAll('.tile')].some(vis)) {
    const tiles = () => [...document.querySelectorAll('.tiles.pool .tile')].filter(vis);
    const lead = txt(document.querySelector('.line.drop > strong'));
    let built;
    if (m?.str && wantRight()) {
      let rest = m.str.trim(); if (lead && rest.startsWith(lead)) rest = rest.slice(lead.length);
      let guard = 0;
      while (rest.trim() && guard++ < 40) {
        const r = rest.replace(/^\s+/, ''), t = tiles().sort((a, b) => txt(b).length - txt(a).length).find(t => r.startsWith(txt(t)));
        if (!t) break; t.click(); rest = r.slice(txt(t).length);
      }
    }
    while (tiles().length) tiles()[Math.floor(Math.random() * tiles().length)].click();
    const line = document.querySelector('.line.drop');
    built = [...line.querySelectorAll('.tile')].map(txt);
    const check = [...document.querySelectorAll('main button')].filter(vis).find(b => /^(Vérifier|Check)/.test(txt(b)));
    if (!check) { P.probs.push(location.hash + ' : pas de bouton Vérifier'); return 'bloqué'; }
    const flat = x => (x ?? '').replace(/\s+/g, '');
    const type = /phrase|sentence/i.test(line.getAttribute('aria-label') ?? '') ? 'order' : 'spell';
    P.wait = { type, k, q: txt(document.querySelector('main h2')), built: flat(lead + built.join('')), known: m?.str ? flat(m.str) : null };
    check.click(); return 'arrange';
  }
  // Associer
  const left = [...document.querySelectorAll('.match > div:first-child .tile')].filter(vis);
  if (left.length) {
    P.cur ??= { k, errors: 0, type: 'match' };
    const right = [...document.querySelectorAll('.match > div:last-child .tile')].filter(vis);
    const L = left[0], lt = txt(L), known = m?.pairs?.[lt];
    L.click();
    let r = known && wantRight() ? right.find(b => txt(b) === known) : null;
    r ??= right[Math.floor(Math.random() * right.length)];
    const rt = txt(r); r.click();
    if (L.disabled) { (P.mem[k] ??= { pairs: {} }).pairs ??= {}; P.mem[k].pairs[lt] = rt; } else P.cur.errors++;
    if (document.querySelector('.feedback')) { P.wait = { ...P.cur, q: txt(document.querySelector('main h2')) }; P.cur = null; }
    return 'match';
  }
  // Ranger dans les paniers
  const bins = [...document.querySelectorAll('.bins .bin')].filter(vis);
  if (bins.length) {
    P.cur ??= { k, errors: 0, type: 'sort' };
    const c = txt(document.querySelector('.sortcard')), known = m?.bins?.[c];
    let b = known != null && wantRight() ? bins.find(x => txt(x.querySelector('strong')) === known) : null;
    b ??= bins[Math.floor(Math.random() * bins.length)];
    const before = txt(document.querySelector('.sortcard'));
    b.click();
    if (txt(document.querySelector('.sortcard')) !== before || document.querySelector('.feedback')) { (P.mem[k] ??= { bins: {} }).bins ??= {}; P.mem[k].bins[c] = txt(b.querySelector('strong')); } else P.cur.errors++;
    if (document.querySelector('.feedback')) { P.wait = { ...P.cur, q: txt(document.querySelector('main h2')) }; P.cur = null; }
    return 'sort';
  }
  // Réponse libre
  const input = document.querySelector('main input[type=text]');
  const keep = [...document.querySelectorAll('main button')].filter(vis).find(b => /Garder ma réponse/.test(txt(b)));
  if (input && keep) { input.value = 'test'; P.wait = { type: 'free', k, q: txt(document.querySelector('main h2')) }; keep.click(); return 'libre'; }
  // Écrans de passage
  const pass = [...document.querySelectorAll('main button')].filter(vis).find(b => /J’ai bien regardé|Commencer|Je commence|C’est parti|Let’s go|Start|Continuer mes exercices|Je les connais déjà/.test(txt(b)));
  if (pass) { pass.click(); return 'passage'; }
  if (document.querySelector('main .end')) return 'fin';
  window.__last = txt(document.querySelector('main')).slice(0, 300);
  return 'rien';
})()`;

const profile = mkdtempSync(join(tmpdir(), 'verif-exos-'));
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(CHROME, [`--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--headless=new', '--no-first-run', '--no-default-browser-check', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const errors = [], report = [];
try {
  let tabs;
  for (let i = 0; i < 50 && !tabs; i++) { await sleep(200); tabs = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json()).catch(() => null); }
  const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  let id = 0, where = ''; const wait = new Map();
  const send = (method, params = {}) => new Promise(res => { const n = ++id; wait.set(n, res); ws.send(JSON.stringify({ id: n, method, params })); });
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id && wait.has(m.id)) { wait.get(m.id)(m.result ?? m); wait.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(`${where} : ${m.params.exceptionDetails.exception?.description?.split('\n')[0] ?? m.params.exceptionDetails.text}`);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(`${where} : ${m.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 200)}`);
  });
  const run = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) errors.push(`${where} : joueur : ${r.exceptionDetails.exception?.description?.split('\n')[0]}`); return r.result?.value; };
  await send('Runtime.enable'); await send('Page.enable');
  let dateHook = null;
  await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });

  /** Joue la série ouverte jusqu'à l'écran de fin. */
  const play = async (label, { defi = false } = {}) => {
    let idle = 0, steps = 0, did = '';
    while (steps++ < 400) {
      did = await run(PLAYER);
      if (did === 'fin' || (did === 'rien' && /pas encore de mots/.test(await run('window.__last') ?? ''))) { if (did === 'rien') { did = 'fin'; break; }
        const d = defi && await run(`(() => { const b = [...document.querySelectorAll('main .end button')].find(b => /Défi/.test(b.innerText)); if (b) { b.click(); return 1; } return 0; })()`);
        if (d) { defi = false; await sleep(400); continue; }
        break;
      }
      if (did === 'rien' || did === 'bloqué' || did === 'feedback sans bouton') { if (++idle > 6) break; await sleep(300); continue; }
      idle = 0; await sleep(did === 'suivant' ? 180 : 120);
    }
    if (did !== 'fin') errors.push(`${label} : la série ne s'est pas terminée (dernier état : ${did}) ${await run('window.__last') ?? ''}`);
  };

  for (const [kid, { lessons, extra }] of Object.entries(KIDS)) {
    await send('Page.navigate', { url: base }); await sleep(2500);
    await run(`localStorage.setItem('dev:role', '"eleve"'); localStorage.setItem('dev:child', '"${kid}"'); location.hash = '#/'; location.reload(); 1`);
    await sleep(3500);
    const subjects = new Set();
    for (const l of lessons.filter(l => !only || (only !== 'extra' && l.id.startsWith(only)))) {
      if (!l.items?.length) continue;
      where = `${kid} ${l.id}`;
      await run(`location.hash = '#/lecon/${l.id}/questions'; 1`); await sleep(900);
      const defi = kid === 'lina' && !subjects.has(l.subject); subjects.add(l.subject);
      await play(where, { defi });
    }
    const all = { n: 0, good: 0, bad: 0, types: {}, probs: [] };
    const collect = async () => {
      const p = await run(`JSON.stringify(window.__p ?? {})`).then(JSON.parse);
      all.n += p.n ?? 0; all.good += p.good ?? 0; all.bad += p.bad ?? 0; all.probs.push(...(p.probs ?? []));
      for (const [t, n] of Object.entries(p.types ?? {})) all.types[t] = (all.types[t] ?? 0) + n;
    };
    // Les mots reviennent de jour en jour (écrire en morceaux à partir du 3e passage) : on fait passer 6 jours.
    for (let day = 1; day <= (only && only !== 'extra' ? 0 : 6); day++) {
      await collect();
      if (dateHook) await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: dateHook });
      dateHook = (await send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { const off = ${day} * 864e5, D = Date; class F extends D { constructor(...a) { super(...(a.length ? a : [D.now() + off])); } static now() { return D.now() + off; } } window.Date = F; })();` })).identifier;
      await run('location.reload(); 1'); await sleep(3000);
      for (const x of extra) { where = `${kid} jour +${day} ${x}`; await run(`location.hash = '${x}'; 1`); await sleep(1200); await play(where); }
    }
    await collect();
    if (dateHook) { await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: dateHook }); dateHook = null; }
    report.push(`${kid} : ${all.n} réponses (${all.good} justes, ${all.bad} erreurs) ${JSON.stringify(all.types)}`);
    errors.push(...all.probs.map(x => `${kid} ${x}`));
  }
  ws.close();
} finally {
  chrome.kill(); await sleep(800);
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* le système le nettoiera */ }
}
console.log(report.join('\n'));
console.log('erreurs:', JSON.stringify([...new Set(errors)], null, 1));
process.exitCode = errors.length ? 1 : 0;
