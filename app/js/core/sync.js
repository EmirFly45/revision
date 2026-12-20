// Synchronisation : envoyer ce qui a changé, puis recevoir ce que l'autre téléphone a envoyé.
// « db » et « api » sont injectés, ce qui permet de tester deux téléphones sans navigateur.
const PAGE = 500, OVERLAP = 60_000;

export async function syncOnce(db, api) {
  let received = 0, sent = 0;

  // 1. Les PDF partent avant leur fiche : l'autre téléphone ne voit jamais un cours sans fichier.
  const failedFiles = new Set();
  let fileError = null;
  for (const f of await db.all('files')) {
    if (f.uploaded) continue;
    try {
      await api.upload(f.id, f.blob);
      await db.update('files', f.id, cur => cur && { ...cur, uploaded: true });
    } catch (e) {
      if (!e.status) throw e; // réseau coupé ou session expirée : on arrête, on réessaiera
      failedFiles.add(f.id); fileError = e;
    }
  }

  // 2. Fiches, réponses et réglages modifiés ici.
  const dirty = (await db.all('records')).filter(r => r.dirty && !failedFiles.has(r.id));
  for (let i = 0; i < dirty.length; i += PAGE) {
    const batch = dirty.slice(i, i + PAGE);
    await api.push(batch.map(({ id, kind, data, updated_at, deleted }) => ({ id, kind, data, updated_at, deleted: !!deleted })));
    for (const r of batch) {
      await db.update('records', r.id, cur => cur && cur.updated_at === r.updated_at ? { ...cur, dirty: false } : undefined);
      sent++;
    }
  }

  // 3. Nouveautés du serveur. On relit une minute en arrière : relire deux fois est sans effet.
  const cursor = await db.getMeta('cursor');
  const since = cursor ? new Date(Date.parse(cursor) - OVERLAP).toISOString() : null;
  let last = cursor;
  for (let offset = 0; ; offset += PAGE) {
    const rows = await api.pull(since, offset, PAGE);
    for (const r of rows) {
      const out = await db.update('records', r.id, cur => cur && cur.updated_at >= r.updated_at ? undefined
        : { id: r.id, kind: r.kind, data: r.data, updated_at: r.updated_at, deleted: r.deleted, dirty: false });
      if (out) received++;
      last = r.synced_at;
    }
    if (rows.length < PAGE) break;
  }
  if (last !== cursor) await db.setMeta('cursor', last);

  // 4. PDF des nouveaux cours, gardés sur place pour une lecture hors ligne.
  const have = new Set((await db.all('files')).map(f => f.id));
  for (const r of await db.all('records')) {
    if (r.kind !== 'document' || r.deleted || have.has(r.id)) continue;
    try {
      await db.put('files', { id: r.id, blob: await api.download(r.id), uploaded: true });
      received++;
    } catch (e) { if (!e.status) throw e; fileError = e; }
  }
  if (fileError) throw Object.assign(new Error('Un fichier PDF n’a pas pu être synchronisé.'), { cause: fileError, received, partial: true });
  return { received, sent };
}
