import { useSyncExternalStore } from 'react';

// Light / dark mode. The choice is kept in localStorage on this device, so it survives a refresh and logging
// out. <html> gets the `dark` class, which switches the colours defined in themePalette.js and index.css.
// index.html applies the saved theme before the first paint, so a dark page never flashes white.
const KEY = 'theme';
const META_COLOR = { light: '#ffffff', dark: '#0c1322' };
const listeners = new Set();

const getTheme = () => (document.documentElement.classList.contains('dark') ? 'dark' : 'light');

const apply = (theme) => {
  const root = document.documentElement;
  // Hover transitions are off during the switch, so the whole page changes at once and not piece by piece
  root.classList.add('theme-switching');
  root.classList.toggle('dark', theme === 'dark');
  void root.offsetHeight; // applies the new colours before transitions come back
  setTimeout(() => root.classList.remove('theme-switching'), 50);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META_COLOR[theme]);
  listeners.forEach(notify => notify());
};

export const setTheme = (theme) => {
  try { localStorage.setItem(KEY, theme); } catch { /* storage blocked: the theme still lasts until a refresh */ }
  apply(theme);
};

// Changed in another tab: follow it here too
window.addEventListener('storage', (e) => {
  if (e.key === KEY) apply(e.newValue === 'dark' ? 'dark' : 'light');
});

const subscribe = (notify) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

/** The theme in use, 'light' or 'dark'. */
export const useTheme = () => useSyncExternalStore(subscribe, getTheme);
