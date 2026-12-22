// « Comment tu vas aujourd'hui ? » : l'humeur du jour, sur l'accueil de l'élève.
// Jamais obligatoire, jamais notée. Une réponse par jour, modifiable. Le parent voit un résumé.
import { h, add, btn } from '../core/ui.js';
import { list, get, save, device } from '../core/store.js';
import { dayKey } from '../core/foxes.js';
import { MOODS, CAUSES, CAUSE_FR, MOOD_ASK, MOOD_DONE, moodById } from '../content/fox-life.js';
import { speak } from '../learn/voice.js';
import { foxSvg, current, englishBubble } from './foxes.js';

const isParent = () => device.get('role') === 'parent';
const idOf = day => `humeur:${day}`;
export const todayMood = () => get(idOf(dayKey(Date.now())));

// Les réponses sont en anglais, la traduction en petit. Toucher une réponse la fait dire en anglais.
function chips(options, chosen, onToggle, frOf = null) {
  return h('div', { class: `mood-chips${frOf ? ' reasons' : ''}` }, options.map(([icon, fr, en]) => {
    const on = chosen.includes(fr);
    return h('button', { type: 'button', class: `chip${on ? ' sel' : ''}`, 'aria-pressed': String(on), onclick: () => { if (!on) speak(en, 'en-GB'); onToggle(fr); } },
      h('span', { 'aria-hidden': 'true' }, icon), h('span', { lang: 'en' }, en), h('small', { class: 'mood-en' }, frOf ? frOf(fr) : fr));
  }));
}

/** La carte de l'accueil. */
export function moodCard() {
  if (isParent()) return null;
  const box = h('section', { class: 'card mood-card', 'aria-label': 'Mon humeur du jour' });
  let editing = false;
  const day = dayKey(Date.now());
  const store = data => save('humeur', idOf(day), { day, at: Date.now(), feelings: [], causes: [], ...data });

  const draw = (talkNow = false) => {
    const rec = todayMood(), m = moodById(rec?.mood);
    const pic = h('div', { class: 'buddy-fox mood-fox' }, foxSvg(current(), { awake: true }));
    const bubble = englishBubble(pic);
    // 1. Déjà répondu : une ligne courte.
    if (rec && (rec.done || rec.mood === 'skip') && !editing) {
      const feel = (rec.feelings ?? []).map(fr => m?.feelings.find(f => f[1] === fr)?.[2] ?? fr);
      const text = rec.mood === 'skip' ? [h('span', { lang: 'en' }, 'You didn’t want to say today. That’s OK.'), h('small', {}, ' Tu n’as pas voulu le dire, et c’est d’accord.')]
        : [h('span', { lang: 'en' }, `Today you feel: ${m.icon} ${m.en.toLowerCase()}${feel.length ? ` (${feel.join(', ')})` : ''}.`), h('small', {}, ` Tu te sens : ${m.fr.toLowerCase()}.`)];
      return box.replaceChildren(h('div', { class: 'mood-line' }, h('span', {}, text),
        btn('Change · Changer', () => { editing = true; draw(); }, 'soft small')));
    }
    // 2. La question.
    if (!m || rec.mood === 'skip') {
      bubble.say([MOOD_ASK[0]], [MOOD_ASK[1]], { auto: talkNow });
      return box.replaceChildren(h('div', { class: 'buddy' }, pic, bubble.node),
        h('div', { class: 'mood-big' }, MOODS.map(x => h('button', { type: 'button', class: `mood-btn m-${x.id}`, onclick: async () => { await store({ mood: x.id }); editing = true; draw(true); } },
          h('span', { class: 'mood-face', 'aria-hidden': 'true' }, x.icon), h('strong', { lang: x.en === x.fr ? 'fr' : 'en' }, x.en), x.en === x.fr ? null : h('small', {}, x.fr)))),
        h('button', { type: 'button', class: 'linkish', onclick: async () => { await store({ mood: 'skip', done: true }); editing = false; draw(); } }, h('span', { lang: 'en' }, 'I’d rather not say'), h('small', {}, ' · Je préfère ne pas répondre')));
    }
    // 3. Ses sentiments, puis la réponse du renard.
    const toggle = key => async v => {
      const cur = todayMood()[key] ?? [], next = cur.includes(v) ? cur.filter(x => x !== v) : [...cur, v];
      await store({ ...todayMood(), [key]: next }); draw();
    };
    bubble.say([m.reply[0]], [m.reply[1]], { auto: talkNow });
    box.replaceChildren();
    add(box, h('p', { class: 'mood-chosen' }, `${m.icon} `, h('strong', { lang: 'en' }, m.en), h('small', {}, ` (${m.fr.toLowerCase()})`), ' ',
      btn('Change · Changer', async () => { await store({ mood: null, feelings: [], causes: [] }); draw(); }, 'soft small')),
      h('div', { class: 'buddy' }, pic, bubble.node),
      h('h3', {}, h('span', { lang: 'en' }, 'I feel…'), h('small', {}, ' Je me sens… (tu peux en choisir plusieurs)')), chips(m.feelings, rec.feelings ?? [], toggle('feelings')),
      m.id === 'bien' ? null : [h('h3', {}, h('span', { lang: 'en' }, 'Why?'), h('small', {}, ' Pourquoi ? (si tu veux)')), chips(CAUSES, rec.causes ?? [], toggle('causes'), fr => CAUSE_FR[fr] ?? fr)],
      btn('✅ Done · C’est noté', async () => { await store({ ...todayMood(), done: true }); editing = false; draw();
        const p = box.querySelector('.mood-line'); if (p) { const b = englishBubble(null); b.say([MOOD_DONE[0]], [MOOD_DONE[1]]); p.after(b.node); } }, 'big-btn'));
  };
  draw();
  return box;
}

/** Vue parent : les 14 derniers jours, sans jugement. */
export function parentMood() {
  const all = list('humeur').filter(r => r.mood && r.mood !== 'skip').sort((a, b) => b.day.localeCompare(a.day));
  const last = all.slice(0, 14), recent = all.slice(0, 5);
  const low = recent.filter(r => r.mood === 'pasbien').length;
  const fmt = d => new Date(`${d}T12:00`).toLocaleDateString('fr-BE', { weekday: 'short', day: 'numeric', month: 'short' });
  return h('section', { class: 'card' }, h('h2', {}, '💬 Humeur de l’élève'),
    h('p', { class: 'hint' }, 'Ce qu’il a choisi de dire sur l’accueil. Ce n’est jamais obligatoire.'),
    low >= 3 ? h('p', { class: 'feedback no' }, `Il a dit « pas bien » ${low} fois sur ses 5 dernières réponses. Un petit moment pour en parler avec lui peut l’aider.`) : null,
    last.length ? h('ul', { class: 'list' }, last.map(r => { const m = moodById(r.mood);
      return h('li', {}, `${fmt(r.day)} : ${m.icon} ${m.fr}${r.feelings?.length ? ` · ${r.feelings.join(', ')}` : ''}${r.causes?.length ? ` · à cause de : ${r.causes.join(', ')}` : ''}`); }))
      : h('p', {}, 'Pas encore de réponse.'));
}
