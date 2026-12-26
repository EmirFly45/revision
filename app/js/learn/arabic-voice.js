// Les noms des 28 lettres arabes dits par une vraie voix arabe, et non par la voix de synthèse du téléphone.
// Source : « حروف الأبجدية العربية Arabic alphabet.ogg », Ibraheem alex (Wikipédia en arabe), Wikimedia Commons,
// licence GFDL. Découpé en 28 sons, un par lettre, dans l'ordre de l'alphabet (app/sons/ar/01.mp3 à 28.mp3).
export const AR_CREDIT = 'Noms des lettres arabes : enregistrement d’Ibraheem alex (Wikipédia en arabe), Wikimedia Commons, licence GNU FDL.';
export const AR_ORDER = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
const SAY = ['أَلِف', 'بَاء', 'تَاء', 'ثَاء', 'جِيم', 'حَاء', 'خَاء', 'دَال', 'ذَال', 'رَاء', 'زَاي', 'سِين', 'شِين', 'صَاد', 'ضَاد', 'طَاء', 'ظَاء', 'عَيْن', 'غَيْن', 'فَاء', 'قَاف', 'كَاف', 'لَام', 'مِيم', 'نُون', 'هَاء', 'وَاو', 'يَاء'];
export const AR_FILES = SAY.map((_, i) => `sons/ar/${String(i + 1).padStart(2, '0')}.mp3`);
/** Le son enregistré pour une lettre seule ou pour le nom d'une lettre ; null pour tout autre texte arabe. */
export function nativeClip(text) {
  const t = String(text ?? '').trim();
  const i = t.length === 1 ? AR_ORDER.indexOf(t) : SAY.indexOf(t);
  return i < 0 ? null : AR_FILES[i];
}
