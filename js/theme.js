// Colour themes. The colours themselves are in css/themes.css; the page's head sets the saved one before anything is drawn.
import { memory } from './store.js';
export const THEMES = [['pistechio', 'Pistechio'], ['open-color', 'Open Color'], ['nord', 'Nord'], ['solarized-light', 'Solarized Light'], ['gruvbox-light', 'Gruvbox Light'], ['catppuccin-latte', 'Catppuccin Latte'], ['rose-pine-dawn', 'Rosé Pine Dawn'], ['dracula', 'Dracula'], ['gruvbox-dark', 'Gruvbox Dark']];

const root = document.documentElement, subs = [], known = (id) => THEMES.some(([t]) => t === id);
export const theme = { get now() { return known(root.dataset.palette) ? root.dataset.palette : THEMES[0][0]; }, set(id) { root.dataset.palette = id; memory.set('palette', id); tint(); subs.forEach((f) => f()); }, onChange(f) { subs.push(f); } };
export const colour = (name) => getComputedStyle(root).getPropertyValue('--' + name).trim(); // for the map, which cannot read CSS
const tint = () => document.querySelector('meta[name=theme-color]')?.setAttribute('content', colour('head')); // the browser's own bar
tint();
