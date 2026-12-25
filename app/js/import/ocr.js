// Reconnaissance de texte SUR le téléphone (Tesseract) : aucune page de cours n'est envoyée à un service externe.
const path = p => new URL('../../vendor/tesseract/' + p, import.meta.url).href;

/** Retrouve les paragraphes d'après l'espace réel entre les lignes : [{ text, y0, y1 }] -> texte. */
export function linesToText(lines) {
  const l = lines.filter(x => x.text.trim()), step = i => (l[i].y0 + l[i].y1 - l[i - 1].y0 - l[i - 1].y1) / 2;
  const steps = l.slice(1).map((_, i) => step(i + 1)).filter(x => x > 0).sort((a, b) => a - b), usual = steps[Math.floor((steps.length - 1) * 0.3)] ?? 0;
  return l.map((x, i) => (i && (step(i) <= 0 || step(i) > usual * 1.35) ? '\n' : '') + x.text.trim()).join('\n');
}

/** canvases : images nettes. Renvoie le texte et la liste des mots que la machine n'est pas sûre d'avoir lus. */
/** retry : autre version d'une page, essayée quand la page est mal lue ; on garde la meilleure lecture. */
export async function readPages(canvases, langs, onProgress = () => {}, retry = null) {
  const { default: T } = await import('../../vendor/tesseract/tesseract.esm.min.js');
  let page = 0;
  const worker = await T.createWorker(langs, 1, {
    workerPath: path('worker.min.js'), corePath: path('core'), langPath: path('lang'), workerBlobURL: false, gzip: true,
    logger: m => m.status === 'recognizing text' && onProgress((page + m.progress) / canvases.length),
  });
  try {
    const texts = [], doubtful = new Set(), conf = [];
    for (const c of canvases) {
      let { data } = await worker.recognize(c, {}, { text: true, blocks: true });
      if (retry && (data.confidence ?? 0) < 70) {
        const again = (await worker.recognize(retry(c), {}, { text: true, blocks: true })).data;
        if ((again.confidence ?? 0) > (data.confidence ?? 0) + 3) data = again;
      }
      conf.push(data.confidence ?? 0);
      const paras = (data.blocks ?? []).flatMap(b => b.paragraphs);
      texts.push(linesToText(paras.flatMap(p => p.lines).map(l => ({ text: l.text, y0: l.bbox.y0, y1: l.bbox.y1 }))));
      for (const p of paras) for (const l of p.lines) for (const w of l.words)
        if (w.confidence < 75 && /\p{L}/u.test(w.text)) doubtful.add(w.text.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ''));
      page++;
    }
    return { text: texts.join('\n\n').trim(), doubtful: [...doubtful].filter(Boolean), confidence: Math.round(conf.reduce((a, b) => a + b, 0) / Math.max(1, conf.length)) };
  } finally { await worker.terminate(); }
}
