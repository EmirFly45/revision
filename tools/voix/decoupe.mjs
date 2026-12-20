import fs from 'node:fs';
const root = process.argv[2], imp = p => import('file:///' + root + '/' + p);
const { ENGLISH1 } = await imp('app/js/content/english1.js'), { EXAMPLES } = await imp('app/js/content/lessons.js'), { fullLesson } = await imp('app/js/learn/generator.js'), { langOf } = await imp('app/js/learn/guide.js');
const T = JSON.parse(fs.readFileSync(new URL('textes.json', import.meta.url)));
const n = t => t.toLowerCase().replace(/[.!?]+$/, '').trim(), en = new Set(T.filter(t => t.lang === 'en-GB').map(t => n(t.text))), fr = new Set();
for (const l of [...ENGLISH1, ...EXAMPLES].map(fullLesson)) { for (const v of l.vocab ?? []) { if (v.fr) fr.add(n(v.fr)); if (l.subject === 'en') en.add(n(v.word)); } for (const i of l.items) for (const c of i.bins ?? []) fr.add(n(c)); for (const s of l.fiche ?? []) for (const [, b] of s.pairs ?? []) fr.add(n(b)); }
const enLesson = new Set([...ENGLISH1, ...EXAMPLES].filter(l => l.subject === 'en').map(l => l.id)), doubt = new Map();
const say = (t, l) => t.replace(/^[’']s$/, 'apostrophe s').replace(/^-/, '').replace(/lina_dupont@mail\.com/g, 'lina underscore dupont at mail dot com').replace(/@/g, l === 'en' ? 'at' : 'arobase').replace(/\s+\/\s+/g, ', ').replace(/\s+([.,])/g, '$1').trim();
const out = T.map(x => {
  const L = x.lang.slice(0, 2);
  if (L === 'en' || !enLesson.has(x.pack)) return { ...x, seg: [[L, say(x.text, L)]] };
  if (x.pack === 'ex-en-prepa' && !/«/.test(x.text) && langOf(x.text) === 'en-GB' && !/[àâçéèêîôù]/.test(x.text) || /^(The|My|Put|Complete) /.test(x.text)) return { ...x, seg: [['en', say(x.text, 'en')]] };
  const pair = /^([a-z ]+) = ([^=]+)$/i.exec(x.text); if (pair && x.pack.startsWith('ex-en')) return { ...x, seg: [['en', pair[1]], ['fr', pair[2]]] };
  const seg = [];
  for (const [i, p] of x.text.split(/«\s*(.+?)\s*»/).entries()) {
    if (i % 2 === 0) { if (/[\p{L}\d@]/u.test(p)) seg.push(['fr', p]); continue; }
    if (/^(Comment dit-on|Écris|Quelle adresse)/.test(x.text) && i === 1 && !/\b(at|dot)\b/.test(p)) { seg.push(['fr', p]); continue; }
    const k = n(p), l = fr.has(k) && !en.has(k) ? 'fr' : en.has(k) && !fr.has(k) ? 'en' : null;
    const g = /^(quel|quoi|avoir|être|où|qui|mon, ma, mes|son, sa, ses|les cheveux sont)$/i.test(p) ? 'fr' : l ?? (/…/.test(p) ? 'en' : langOf(p).slice(0, 2)); if (!l && !/…/.test(p)) doubt.set(p, g);
    seg.push([g, p]);
  }
  const merged = []; for (const [l, p] of seg) { const q = say(p, l); if (merged.at(-1)?.[0] === l) merged.at(-1)[1] += ' ' + q; else merged.push([l, q]); }
  return { ...x, seg: merged };
});
fs.writeFileSync(new URL('segments.json', import.meta.url), JSON.stringify(out));
console.log([...doubt].map(([a, b]) => b + ':' + a).join(' | ')); console.log(out.filter(x => x.seg.length > 1).length, 'mixtes');
const bare = out.filter(x => x.lang === 'fr-FR' && enLesson.has(x.pack) && x.seg.some(([l, p]) => l === 'fr' && /\b(the|is|are|my|your|his|her|live|of|from|a [a-z]+er)\b|[a-z]+'s|@/i.test(p))); console.log('anglais hors guillemets ?', bare.map(x => x.text).join('\n'));
