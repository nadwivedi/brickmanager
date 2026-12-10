/**
 * What the app knows about the browser history it has made, so the Back button only ever
 * steps back onto one of the app's own pages (never the login page or another site), and
 * pages can find their filters and scroll position again when you come back to them.
 *
 * Kept in sessionStorage, so it survives a page refresh but not closing the tab.
 */

const read = (name) => {
  try { return JSON.parse(sessionStorage.getItem(name)) || {}; } catch { return {}; }
};
const write = (name, value) => {
  try { sessionStorage.setItem(name, JSON.stringify(value)); } catch { /* storage full or blocked: memory only */ }
};

// Position in the browser history of the current entry (React Router numbers them from 0)
export const historyIndex = () => window.history.state?.idx ?? 0;

// Page shown at each history position, signed in or not: { [idx]: pathname }
const pages = read('app.pages');
export const rememberPage = (pathname) => {
  pages[historyIndex()] = pathname;
  write('app.pages', pages);
};
// Pages outside the signed-in app; Back never returns to these
const OUTSIDE = ['/login', '/register'];
/** True when the entry just behind this one is one of the app's own signed-in pages. */
export const canGoBack = () => {
  const idx = historyIndex();
  const prev = pages[idx - 1];
  return idx > 0 && Boolean(prev) && !OUTSIDE.includes(prev);
};

// Per history entry values: page filters and scroll positions, keyed by `${entryKey}:${name}`
const values = read('app.pageState');
let saveTimer;
export const getEntryValue = (id) => values[id];
export const hasEntryValue = (id) => Object.prototype.hasOwnProperty.call(values, id);
export const setEntryValue = (id, value) => {
  values[id] = value;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => write('app.pageState', values), 150);
};

/**
 * Where Back goes when there is no earlier app page to return to (the page was opened from
 * a link, a bookmark or a new tab): the page one level up, else the dashboard.
 */
export function parentPath(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/dashboard' || path === '/') return null;
  const rules = [
    [/^\/accounts\/[^/]+$/, '/accounts'],
    [/^\/inventory\/(ledger|bricks)\/[^/]+$/, '/inventory'],
    [/^\/masters\/parties\/[^/]+\/ledger$/, '/masters/parties'],
    [/^\/masters\/vehicles\/[^/]+\/ledger$/, '/masters/vehicles'],
    [/^\/low-stock$/, '/inventory'],
  ];
  for (const [re, to] of rules) if (re.test(path)) return to;
  return '/dashboard';
}
