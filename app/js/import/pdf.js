// Création d'un PDF à partir de pages JPEG, et lecture des PDF (affichage + texte).

/** pages : [{ jpeg: Uint8Array, width, height }] -> Blob PDF au format A4. */
export function buildPdf(pages) {
  const enc = new TextEncoder(), parts = [], offsets = [];
  let pos = 0;
  const put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); pos += b.length; };
  const obj = (id, ...body) => { offsets[id] = pos; put(`${id} 0 obj\n`); body.forEach(put); put('\nendobj\n'); };
  put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
  pages.forEach((p, i) => {
    const id = 3 + i * 3, land = p.width > p.height, W = land ? 842 : 595, H = land ? 595 : 842;
    const k = Math.min(W / p.width, H / p.height), w = p.width * k, h = p.height * k;
    const draw = `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${((W - w) / 2).toFixed(2)} ${((H - h) / 2).toFixed(2)} cm /Im Do Q`;
    obj(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im ${id + 1} 0 R >> >> /Contents ${id + 2} 0 R >>`);
    obj(id + 1, `<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`, p.jpeg, '\nendstream');
    obj(id + 2, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
  });
  const xref = pos, n = 3 + pages.length * 3;
  put(`xref\n0 ${n}\n0000000000 65535 f \n`);
  for (let i = 1; i < n; i++) put(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
  put(`trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}

let lib;
async function pdfjs() {
  if (!lib) {
    const m = await import('../../vendor/pdfjs/pdf.min.mjs');
    m.GlobalWorkerOptions.workerSrc = new URL('../../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
    lib = m;
  }
  return lib;
}
export async function openPdf(blob) {
  const base = new URL('../../vendor/pdfjs/', import.meta.url).href;
  return (await pdfjs()).getDocument({ data: new Uint8Array(await blob.arrayBuffer()), standardFontDataUrl: base + 'standard_fonts/', wasmUrl: base + 'wasm/', isEvalSupported: false }).promise;
}

export async function renderPage(doc, number, targetWidth) {
  const page = await doc.getPage(number), vp = page.getViewport({ scale: targetWidth / page.getViewport({ scale: 1 }).width });
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(vp.width); canvas.height = Math.round(vp.height);
  await page.render({ canvas, canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
  return canvas;
}

/** Regroupe les morceaux de texte d'un PDF en lignes, avec une ligne vide entre deux paragraphes. */
export function itemsToText(items) {
  const lines = [];
  let cur = null;
  for (const it of items) {
    if (!('str' in it)) continue;
    const x = it.transform[4], y = it.transform[5], size = Math.abs(it.transform[3]) || it.height || 10;
    if (!cur || Math.abs(y - cur.y) > size * 0.5) {
      if (!it.str.trim()) continue;
      cur = { y, size, text: it.str, end: x + it.width }; lines.push(cur);
    } else {
      const gap = x - cur.end > size * 0.18 && !/\s$/.test(cur.text) && !/^\s/.test(it.str);
      cur.text += (gap ? ' ' : '') + it.str; cur.end = x + it.width;
    }
  }
  return lines.map((l, i) => (i && Math.abs(lines[i - 1].y - l.y) > Math.max(l.size, lines[i - 1].size) * 1.75 ? '\n' : '') + l.text.replace(/\s+/g, ' ').trim()).join('\n');
}

export async function extractText(doc) {
  const pages = [];
  for (let n = 1; n <= doc.numPages; n++) pages.push(itemsToText((await (await doc.getPage(n)).getTextContent()).items));
  return pages.join('\n\n').trim();
}
