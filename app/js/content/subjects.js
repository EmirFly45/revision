// Ajouter une matière = ajouter une ligne ici. Tout le reste (import, suivi, exercices) s'adapte.
export const SUBJECTS = [
  { id: 'fr', label: 'Français', icon: '📘', css: 'fr', voice: 'fr-FR', ocr: ['fra'], main: true },
  { id: 'en', label: 'Anglais', icon: '📙', css: 'en', voice: 'en-GB', ocr: ['eng', 'fra'], main: true },
  { id: 'math', label: 'Mathématiques', icon: '📐', css: 'autre', voice: 'fr-FR', ocr: ['fra'] },
  { id: 'sci', label: 'Sciences', icon: '🔬', css: 'autre', voice: 'fr-FR', ocr: ['fra'] },
  { id: 'hg', label: 'Histoire et géographie', icon: '🌍', css: 'autre', voice: 'fr-FR', ocr: ['fra'] },
  { id: 'ar', label: 'Arabe', icon: '🌙', css: 'autre', voice: 'ar-SA', ocr: ['fra'] },
  { id: 'isl', label: 'Religion islamique', icon: '🕌', css: 'autre', voice: 'fr-FR', ocr: ['fra'] },
  { id: 'autre', label: 'Autre matière', icon: '📁', css: 'autre', voice: 'fr-FR', ocr: ['fra'] },
];
export const subject = id => SUBJECTS.find(s => s.id === id) ?? SUBJECTS.at(-1);
