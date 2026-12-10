import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, HelpCircle } from 'lucide-react';
import { answer, currentConfirm, subscribeConfirm } from '../lib/confirm';

/** Draws the dialog asked for with confirmAction() from lib/confirm.js. Mounted once in App. */
export default function ConfirmHost() {
  const [state, setState] = useState(currentConfirm);
  const confirmRef = useRef(null);

  useEffect(() => subscribeConfirm(setState), []);

  useEffect(() => {
    if (!state) return;
    confirmRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); answer(false); }
    };
    // Capture phase, so Escape closes only this dialog and not the popup underneath
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [state]);

  if (!state) return null;
  const {
    title = 'Are you sure?', message, confirmText = 'Confirm', cancelText = 'Cancel', tone = 'danger',
  } = state.options;
  const danger = tone === 'danger';
  const Icon = danger ? AlertTriangle : HelpCircle;

  return createPortal(
    <div
      className="confirm-backdrop fixed inset-0 z-[95] flex items-center justify-center bg-slate-900/50 p-4"
      onMouseDown={(e) => { if (e.target === e.currentTarget) answer(false); }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
        className="confirm-panel w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex gap-4 p-5 md:p-6">
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${danger ? 'bg-rose-50 text-rose-600' : 'bg-primary-50 text-primary-600'}`}>
            <Icon size={22} />
          </span>
          <div className="min-w-0 pt-0.5">
            <h2 id="confirm-title" className="text-base font-bold text-slate-900 md:text-lg">{title}</h2>
            {message && <p id="confirm-message" className="mt-1 break-words text-sm leading-relaxed text-slate-600">{message}</p>}
          </div>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 sm:flex-row sm:justify-end md:px-6">
          <button type="button" className="btn-secondary" onClick={() => answer(false)}>{cancelText}</button>
          <button type="button" ref={confirmRef} className={danger ? 'btn-danger' : 'btn-primary'} onClick={() => answer(true)}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
