// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import academic from './academic.mjs';
import bright from './bright.mjs';
import critique from './critique.mjs';
import lab from './lab.mjs';
import forensics from './forensics.mjs';

export const THEMES = Object.fromEntries([academic, bright, critique, lab, forensics].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'academic';
