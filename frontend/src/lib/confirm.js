/**
 * Styled replacement for the browser's confirm(). Ask from anywhere:
 *
 *   if (!(await confirmAction({ title: 'Delete entry?', message: '…', confirmText: 'Delete' }))) return;
 *
 * It resolves true when the person confirms and false when they cancel, press Escape
 * or click outside. <ConfirmHost /> (components/ConfirmDialog.jsx, mounted once in App) draws the dialog.
 */

let current = null; // { options, resolve }
const listeners = new Set();
const emit = () => listeners.forEach(fn => fn(current));

export function confirmAction(options = {}) {
  const opts = typeof options === 'string' ? { message: options } : options;
  // A new question replaces one still open; the old one counts as cancelled
  if (current) current.resolve(false);
  return new Promise(resolve => {
    current = { options: opts, resolve };
    emit();
  });
}

export const answer = (value) => {
  if (!current) return;
  const { resolve } = current;
  current = null;
  emit();
  resolve(value);
};

export const currentConfirm = () => current;
export const subscribeConfirm = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
