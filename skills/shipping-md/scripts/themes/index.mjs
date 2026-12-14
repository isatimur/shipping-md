// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import freight from './freight.mjs';
import kraft from './kraft.mjs';
import airmail from './airmail.mjs';
import thermal from './thermal.mjs';
import harbour from './harbour.mjs';

export const THEMES = Object.fromEntries([freight, kraft, airmail, thermal, harbour].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'freight';
