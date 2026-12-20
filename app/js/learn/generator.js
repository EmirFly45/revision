// Transforme le TEXTE VALIDÉ d'un cours en fiche, vocabulaire et exercices.
// Règle absolue : chaque phrase, mot et réponse provient du texte. Rien n'est inventé.
//
// Conventions que l'on peut ajouter lors de la relecture :
//   She [is] happy.                       -> « is » est le mot à trouver
//   are / you / ready => Are you ready?   -> phrase à remettre dans l'ordre
//   pencil = un crayon                    -> carte de vocabulaire

const PAIR = /^(?:\d+\s*[.)]\s*|[-•*]\s*)?([^=:→]{2,40}?)\s*(?:=(?!>)|→|\s[–—-]\s|:(?=\s))\s*([^=]{2,60})$/;
const NOT_PAIR = /^(exemples?|examples?|ex|remarques?|attention|règles?|rule|note|date|nom|prénom|classe|cours|leçon|lesson|unit|page|exercices?|exercises?|étape \d+|consignes?|titre|chapitre)$/i;
const BLANK = /_{2,}|\.{4,}|…{2,}|(?:\.{3}|…)(?=\s*\S)/;
const words = s => s.trim().split(/\s+/).filter(Boolean);
const bare = w => w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, '');

// Captures d'écran : la barre d'adresse et les icônes sont lues comme du texte. Ce n'est pas du cours.
const SITE = /(?:https?:|www\.)\S*|(?<![@\p{L}\d._-])[\p{L}\d-]+(?:\.[\p{L}\d-]+)*\.(?:be|com|org|net|eu|fr|uk|io|aspx|html)(?![\p{L}\d@])\S*/giu;
const ODD = /[|\\{}©®~¬]|\]|\[/;
const unbalanced = l => (l.match(/«/g) ?? []).length !== (l.match(/»/g) ?? []).length;
export function isNoise(line) {
  if (/\[[^\]]+\]|=>/.test(line) || BLANK.test(line)) return false; // écrit pour l'application, ou phrase à compléter
  const rest = line.replace(SITE, ' '), real = rest.match(/\p{L}{3,}/gu) ?? [];
  if (rest !== line) return real.length < 3;
  return (ODD.test(line) || unbalanced(line)) && real.length < 2;
}
/** Une phrase mal lue ne devient jamais une question. */
const clean = s => !unbalanced(s) && words(s).every(w => /^[("'“‘«]*[\p{L}\d](?:[\p{L}\d'’.,:-]*[\p{L}\d'’])?[.,!?;:…)"'”’»%€]*$/u.test(w) || /^[«»!?;:–—-]+$/.test(w));
const FRENCH = /^(?:une?|les?|la|des|du|au|aux|se|son|sa|ses|mon|ma|mes)\s|^[ldsLDS][’']|[àâçèêëéîïôûùœ]/iu;
export const ENGLISH = /^(?:an?|the|to|very|not|someone|something|when|where|who)\s/i;
const caps = s => /\p{Lu}{2}/u.test(s) && s === s.toUpperCase();

/** Formats de consigne reconnus : on explique la consigne sans la remplacer. */
export const CONSIGNES = [
  { key: 'order', icon: '🔀', re: /(remets|remettre|replace).*ordre|in order|unscramble|reorder/i, say: 'Les mots sont mélangés. Tu dois les remettre dans le bon ordre pour former une phrase.' },
  { key: 'match', icon: '🔗', re: /^(relie|relier|reliez|associe|associer|match)(?!\p{L})/iu, say: 'Tu dois relier les éléments qui vont ensemble, deux par deux.' },
  { key: 'conjugue', icon: '🧩', re: /^(conjugue|conjuguer|conjuguez|conjugate)(?!\p{L})|^put the verbs?/iu, say: 'Tu dois écrire le verbe à la bonne forme. Cherche d’abord le sujet de la phrase.' },
  { key: 'complete', icon: '✏️', re: /^(complète|complétez|compléter|complete|fill in|fill)(?!\p{L})/iu, say: 'Il manque un mot dans chaque phrase. Tu dois trouver ce mot.' },
  { key: 'choose', icon: '☝️', re: /^(choisis|choisir|choisissez|choose|circle|entoure|entourer|coche|tick)(?!\p{L})/iu, say: 'Plusieurs réponses sont proposées. Tu dois garder seulement la bonne réponse.' },
  { key: 'underline', icon: '🖍️', re: /^(souligne|souligner|soulignez|underline)(?!\p{L})/iu, say: 'Tu dois tracer un trait sous les mots demandés.' },
  { key: 'translate', icon: '🔁', re: /^(traduis|traduire|traduisez|translate)(?!\p{L})/iu, say: 'Tu dois dire la même chose dans l’autre langue.' },
  { key: 'answer', icon: '💬', re: /^(réponds|répondre|répondez|answer)(?!\p{L})/iu, say: 'Tu dois répondre à chaque question avec une phrase complète.' },
  { key: 'read', icon: '📖', re: /^(lis|lire|lisez|read)(?!\p{L})/iu, say: 'Tu dois lire le texte. Tu peux aussi l’écouter avec le bouton du haut-parleur.' },
  { key: 'write', icon: '📝', re: /^(écris|écrire|écrivez|write|recopie)(?!\p{L})/iu, say: 'Tu dois écrire la réponse sur ta feuille.' },
];
const stripNo = l => l.replace(/^\s*(?:\d+\s*[.)]|[a-h]\s*\)|[-•*])\s*/i, '');
const consigneOf = raw => {
  const l = stripNo(raw);
  if (l.length > 140 || /\[|=>/.test(l) || BLANK.test(l) || /\s\/\s.*\s\/\s/.test(l) || words(l).length < 2) return null;
  return CONSIGNES.find(c => c.re.test(l)) ?? null;
};

function hash(s) { let h = 5381; for (const c of s) h = (Math.imul(h, 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); }
/** Mélange stable : la même question garde la même présentation d'un téléphone à l'autre. */
export function shuffle(arr, seed) {
  let h = parseInt(hash(String(seed)), 36) || 1;
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    const j = (h >>> 8) % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function parse(text, ignored) {
  return text.replace(/\r/g, '').split(/\n\s*\n/).map(b => {
    const out = [];
    for (const raw of b.split('\n')) {
      const l = raw.replace(/\s+/g, ' ').trim();
      if (!l) continue;
      if (isNoise(l)) { ignored?.push(l); continue; }
      const prev = out.at(-1);
      // Une ligne coupée par la mise en page est recollée à la précédente.
      const cut = prev && /^\p{Ll}/u.test(l) && !/[.!?:;=]$/.test(prev) && words(prev).length > 4
        && !PAIR.test(l) && !PAIR.test(prev) && !/\s\/\s/.test(l) && !/^[a-h]\s*\)/.test(l);
      if (cut) out[out.length - 1] = `${prev} ${l}`; else out.push(l);
    }
    return out;
  }).filter(b => b.length);
}

/** En anglais, « DESTINATION : CAMELOT » ou « Name: Arthur » n'est pas une traduction : il faut un signe égal, ou deux vrais mots de vocabulaire. */
export function pairOf(line, en = false) {
  if (isNoise(line) || ODD.test(line) || unbalanced(line) || BLANK.test(line) || /=>|\[/.test(line) || consigneOf(line)) return null;
  const m = PAIR.exec(line);
  if (!m) return null;
  const a = m[1].trim(), b = m[2].trim().replace(/[.;,]$/, '');
  // « Règle : … » est une annotation, mais « règle = … » est bien un mot de vocabulaire.
  if ((!line.includes("=") && NOT_PAIR.test(a)) || !/\p{L}/u.test(a) || !/\p{L}/u.test(b) || words(a).length > 5 || words(b).length > 7) return null;
  if (!/\p{L}{2}/u.test(a) || !/\p{L}{2}/u.test(b)) return null;
  const equal = /=|→/.test(line), low = x => /^\p{Ll}/u.test(x), frA = FRENCH.test(a), frB = FRENCH.test(b);
  if (!equal && caps(a) && caps(b)) return null;
  if (en) {
    if (!equal && (caps(a) || caps(b) || (frA && frB) || !(frA || frB || (low(a) && low(b))))) return null;
    if (frA && !frB) return [b, a]; // « un crayon = pencil » : l'anglais passe en premier
  }
  return [a, b];
}

function optionsFrom(consigne) {
  const m = /(?:\bwith|\bavec|\bparmi|:)\s+(.+?)[.:]?$/i.exec(consigne);
  if (!m) return [];
  const o = m[1].split(/\s*,\s*|\s*\/\s*|\s+(?:or|ou|and|et)\s+/).map(x => x.replace(/[«»"“”]/g, '').trim()).filter(Boolean);
  return o.length >= 2 && o.every(x => words(x).length <= 2) ? o : [];
}

export function build(lesson) {
  const { id, text = '', subject, mode } = lesson, en = subject === 'en', lang = en ? 'en' : undefined;
  const fiche = [], pairs = [], items = [], consignes = [], sentences = [], ignored = [];
  const push = (type, key, o) => items.push({ id: `${type}-${hash(id + key)}`, type, ...o });
  const bracketAnswers = [...text.matchAll(/\[([^\]\n]+)\]/g)].map(m => m[1].trim());
  const allWords = [...new Set(words(text.replace(/[[\]_]/g, ' ')).map(bare).filter(w => /^\p{L}[\p{L}'’-]{3,}$/u.test(w)))];
  let consigne = null;

  function holes(s, title) {
    const full = s.replace(/[[\]]/g, '');
    [...s.matchAll(/\[([^\]]+)\]/g)].forEach((m, k) => {
      const answer = m[1].trim(), low = x => x.toLowerCase();
      const q = (s.slice(0, m.index) + '…' + s.slice(m.index + m[0].length)).replace(/[[\]]/g, '');
      const present = low(full).split(/[^\p{L}'’]+/u);
      const pool = [...(consigne?.options ?? []), ...bracketAnswers, ...allWords.filter(w => Math.abs(w.length - answer.length) <= 3)];
      const wrong = [...new Map(pool.filter(x => low(x) !== low(answer) && !present.includes(low(x))).map(x => [low(x), x])).values()].slice(0, 2);
      if (!wrong.length) return;
      push('qcm', s + k, {
        notion: consigne?.options.length ? `Choisir ${consigne.options.join(', ')}`.slice(0, 60) : title || 'Phrases du cours', lang,
        q: `Quel mot complète la phrase « ${q} » ?`, choices: shuffle([answer, ...wrong], s + k), answer, sentence: full,
        why: `Dans ta feuille, la phrase complète est : « ${full} »`,
      });
    });
    return full;
  }

  let section = null;
  for (const b of parse(text, ignored)) {
    const lines = [...b], first = lines[0];
    // Sans nouveau titre, un paragraphe continue la partie précédente de la fiche.
    let title = section?.named ? section.title : null, isNew = false;
    if (words(first).length <= 9 && !/[.!?;,]$/.test(first) && !pairOf(first, en) && !BLANK.test(first) && !/\[|=>|\s\/\s/.test(first) && !consigneOf(first))
    { title = stripNo(lines.shift()).replace(/\s*:$/, ''); isNew = true; consigne = null; }
    const shown = [];
    for (const line of lines) {
      const c = consigneOf(line), l = stripNo(line);
      if (c) {
        consigne = { key: c.key, icon: c.icon, say: c.say, text: l, options: optionsFrom(l), samples: [] };
        consignes.push(consigne); shown.push(l);
        continue;
      }
      const pair = pairOf(line, en);
      if (pair) { pairs.push(pair); consigne?.samples.push(l); shown.push(l); continue; }

      if (/\s\/\s.*\s\/\s/.test(l)) {
        const [mixed, good] = l.split(/\s*=>\s*/), tiles = mixed.split(/\s*\/\s*/).map(x => x.trim()).filter(Boolean);
        consigne?.samples.push(mixed); shown.push(mixed);
        const notion = 'Remettre les mots dans l’ordre';
        if (good) push('order', l, { notion, lang, q: 'Remets les mots dans l’ordre pour former la phrase.', answer: good.trim(), why: `La bonne phrase est : « ${good.trim()} »` });
        else push('free', l, { notion, lang, q: 'Construis la phrase avec ces mots. La réponse sera vérifiée avec un adulte ou en classe.', tiles: shuffle(tiles, l) });
        continue;
      }
      for (const s of l.split(/(?<=[.!?])\s+(?=[\p{Lu}«"“[])/u)) {
        if (/\[[^\]]+\]/.test(s)) {
          const full = holes(s, title);
          consigne?.samples.push(s.replace(/\[[^\]]+\]/g, '…')); shown.push(full);
          sentences.push({ s: full, title, hole: true });
        } else if (BLANK.test(s)) {
          consigne?.samples.push(s); shown.push(s);
          if (mode === 'preparation') push('free', s, { notion: 'Compléter la phrase', lang, q: 'Complète la phrase. La réponse sera vérifiée avec un adulte ou en classe.', sentence: s.replace(new RegExp(BLANK.source, 'g'), '…'), options: consigne?.options ?? [] });
        } else {
          consigne?.samples.push(s); shown.push(s);
          if (/[.!?]$/.test(s) && !consigne && clean(s)) sentences.push({ s, title });
        }
      }
    }
    if (isNew || !section) fiche.push(section = { title: title || `Partie ${fiche.length + 1} du cours`, named: isNew, icon: '📄', lines: [] });
    section.lines.push(...shown);
  }
  // Un titre seul (sans contenu sous lui) n'a pas besoin d'une partie vide.
  fiche.splice(0, fiche.length, ...fiche.filter(f => f.lines.length));

  // Vocabulaire : uniquement les paires écrites dans le cours.
  const uniq = [...new Map(pairs.map(p => [p[0].toLowerCase(), p])).values()];
  const vocab = uniq.map(([word, fr]) => {
    const key = word.toLowerCase().split(' ').at(-1);
    const ex = sentences.find(x => x.s.toLowerCase().split(/[^\p{L}'’-]+/u).includes(key));
    return { word, fr, emoji: lesson.art?.[word] ?? null, syll: null, ex: ex?.s ?? null };
  });
  for (let i = 0; i < uniq.length; i += 3) {
    const g = uniq.slice(i, i + 3);
    if (g.length < 2 || new Set(g.map(p => p[1].toLowerCase())).size < g.length) continue;
    push('match', g.flat().join('|'), { notion: 'Vocabulaire du cours', lang, q: 'Relie les éléments qui vont ensemble.', pairs: g, why: g.map(([a, b]) => `« ${a} » va avec « ${b} ».`).join(' ') });
  }
  uniq.forEach(([a, b], i) => {
    const others = [...new Map(uniq.filter((p, j) => j !== i && p[1].toLowerCase() !== b.toLowerCase()).map(p => [p[1].toLowerCase(), p[1]])).values()];
    const wrong = shuffle(others, a).slice(0, 2);
    if (wrong.length === 2) push('qcm', 'v' + a, { notion: 'Vocabulaire du cours', listen: a, lang, q: `Dans ton cours, qu’est-ce qui correspond à « ${a} » ?`, choices: shuffle([b, ...wrong], a), answer: b, why: `Dans ton cours, il est écrit que « ${a} » correspond à « ${b} ».` });
  });

  // Phrases simples du cours : remise en ordre et mot manquant (révision seulement).
  if (mode !== 'preparation') sentences.filter(x => !x.hole).forEach(({ s, title }, i) => {
    const w = words(s), notion = title || 'Phrases du cours';
    if (w.length >= 4 && w.length <= 9 && new Set(w).size === w.length && !/[«»"():;,]/.test(s) && i % 2 === 0) {
      push('order', s, { notion, lang, q: 'Remets les mots dans l’ordre pour retrouver la phrase de ton cours.', answer: s, why: `Dans ton cours, la phrase est : « ${s} »` });
    } else if (w.length >= 5 && w.length <= 18) {
      const inS = new Set(w.map(x => bare(x).toLowerCase()));
      const answer = w.map(bare).filter((x, k) => k > 0 && allWords.includes(x) && /^\p{Ll}/u.test(x) && w.filter(y => bare(y) === x).length === 1).sort((a, b) => b.length - a.length)[0];
      const wrong = answer ? shuffle(allWords.filter(x => /^\p{Ll}/u.test(x) && !inS.has(x) && Math.abs(x.length - answer.length) <= 4), s).slice(0, 2) : [];
      if (wrong.length === 2) push('qcm', s, { notion, lang, q: `Dans ton cours, quel mot complète la phrase « ${s.replace(answer, '…')} » ?`, choices: shuffle([answer, ...wrong], s), answer, sentence: s, why: `Dans ton cours, il est écrit : « ${s} »` });
    }
  });

  const short = sentences.map(x => x.s).filter(s => words(s).length <= 12);
  return {
    ...lesson, fiche, vocab, consignes, ignored, items: [...new Map(items.map(i => [i.id, i])).values()],
    anim: short.length ? { type: 'build', title: 'Regarde la phrase se construire', rule: 'Les mots apparaissent dans l’ordre de ton cours.', lang, sentences: short.slice(0, 5) } : null,
    speak: short.slice(0, 5),
  };
}

/** Une leçon d'exemple est déjà structurée ; une leçon importée est construite à partir de son texte. */
export const fullLesson = l => l.items ? { consignes: [], speak: l.vocab.map(v => v.ex), ...l } : build(l);
