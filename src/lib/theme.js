/* Dark and light themes. The starting theme is set by the inline script in index.html (so there
   is no flash); this module handles switching, storage and the colours used by the canvases. */
import { flushSync } from 'react-dom';

const KEY = 'pb-theme';
const root = document.documentElement;
const stored = () => { try { const v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : null; } catch { return null; } };
const listeners = new Set();

export const getTheme = () => (root.dataset.theme === 'light' ? 'light' : 'dark');
export const subscribeTheme = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

/* Canvas colours. CSS colours are the variables at the top of public/styles.css. */
const PALETTES = {
  dark: {
    wave: '59,130,255', waveAlpha: 0.11, glyph: '#7fb4ff', glyphAlpha: 1,
    dotNear: '#ffffff', dotFar: '#c4ccd8', dotBase: 0.18, dotGain: 0.55, ink: '#ffffff',
    cyan: '34,230,255', blue: '59,130,255', purple: '150,110,255', teal: '45,212,191', symbol: '210,245,255',
    glow: 0.2, globe: 1,
    chartGrid: 'rgba(255,255,255,.07)', up: '#2dd4bf', down: '#966eff', avgFast: '#22e6ff', avgSlow: '#ffffff',
  },
  light: {
    wave: '59,130,246', waveAlpha: 0.22, glyph: '#3b6fc4', glyphAlpha: 1.6,
    dotNear: '#7f93b8', dotFar: '#a7b4cb', dotBase: 0.35, dotGain: 0.55, ink: '#4f6fa8',
    cyan: '29,100,216', blue: '59,130,246', purple: '109,86,214', teal: '13,128,118', symbol: '20,48,100',
    glow: 0.14, globe: 0.9,
    chartGrid: 'rgba(16,42,92,.09)', up: '#0d9488', down: '#7c5ce0', avgFast: '#1d64d8', avgSlow: '#0b1b3f',
  },
};
export const palette = () => PALETTES[getTheme()];

function apply(theme) {
  root.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#ffffff' : '#000000');
  listeners.forEach((fn) => fn());
  window.dispatchEvent(new Event('themechange')); // still canvases redraw on this
}

let switching = 0;
/* Cross-fades with a circular reveal where the browser supports it, else eases the CSS colours. */
function transition(theme, origin) {
  if (theme === getTheme()) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(theme); return; }
  const id = ++switching;
  const finish = () => { if (id === switching) root.classList.remove('theme-reveal', 'theme-fade'); };
  if (document.startViewTransition) {
    const r = origin?.getBoundingClientRect();
    const x = r ? r.left + r.width / 2 : window.innerWidth / 2;
    const y = r ? r.top + r.height / 2 : 0;
    root.style.setProperty('--vt-x', `${x}px`);
    root.style.setProperty('--vt-y', `${y}px`);
    root.style.setProperty('--vt-r', `${Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))}px`);
    root.classList.add('theme-reveal');
    const vt = document.startViewTransition(() => flushSync(() => apply(theme)));
    vt.ready.catch(() => {}); // skipped transitions (hidden tab, rapid clicks) still apply the theme
    vt.finished.then(finish, finish);
  } else {
    root.classList.add('theme-fade');
    apply(theme);
    setTimeout(finish, 650);
  }
}

export function toggleTheme(origin) {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem(KEY, next); } catch { /* storage blocked: lasts for this visit */ }
  transition(next, origin);
}

/* Until the visitor chooses, follow the system setting; also keep open tabs in step. */
export function watchTheme() {
  const system = window.matchMedia('(prefers-color-scheme: light)');
  const onSystem = () => { if (!stored()) transition(system.matches ? 'light' : 'dark'); };
  const onStorage = (e) => { if (e.key === KEY) transition(stored() || (system.matches ? 'light' : 'dark')); };
  system.addEventListener?.('change', onSystem);
  window.addEventListener('storage', onStorage);
  return () => { system.removeEventListener?.('change', onSystem); window.removeEventListener('storage', onStorage); };
}
