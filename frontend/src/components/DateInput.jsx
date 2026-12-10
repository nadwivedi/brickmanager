import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(customParseFormat);

const SHOW = 'DD/MM/YYYY';
const STORE = 'YYYY-MM-DD';
// Typed dates we accept, all read as day first
const TYPED = ['DD/MM/YYYY', 'D/M/YYYY', 'DD-MM-YYYY', 'D-M-YYYY', 'DD.MM.YYYY', 'D.M.YYYY', 'DDMMYYYY'];
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const POPUP_WIDTH = 288; // px, matches w-72
const GAP = 4;

const parseTyped = (text) => {
  const d = dayjs(text.trim(), TYPED, true);
  return d.isValid() ? d : null;
};
const show = (value) => (value && dayjs(value, STORE, true).isValid() ? dayjs(value, STORE).format(SHOW) : '');

/**
 * Date field that shows DD/MM/YYYY, accepts typing, and opens a calendar
 * from the field or its calendar icon.
 * Props:
 * - value: 'YYYY-MM-DD' (or '' when empty), same as a native date input
 * - onChange: called with the new 'YYYY-MM-DD' value ('' when cleared)
 * - className: classes for the input (defaults to the shared .input style)
 */
export default function DateInput({ value, onChange, className = 'input', id, disabled }) {
  const [text, setText] = useState(() => show(value));
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => (value ? dayjs(value, STORE) : dayjs()).startOf('month'));
  const [pos, setPos] = useState(null);
  const wrapRef = useRef(null);
  const inputRef = useRef(null);
  const popupRef = useRef(null);

  // Keep the shown text in step when the value changes from outside
  const [shownFor, setShownFor] = useState(value);
  if (value !== shownFor) {
    setShownFor(value);
    if (parseTyped(text)?.format(STORE) !== value) setText(show(value));
  }

  const openPicker = () => {
    if (disabled) return;
    const typed = parseTyped(text);
    setMonth((typed || (value ? dayjs(value, STORE) : dayjs())).startOf('month'));
    setOpen(true);
  };

  // Place the calendar under the field (or above when there is no room), on <body> so the popup can't clip it
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const box = inputRef.current?.getBoundingClientRect();
      if (!box) return;
      const height = popupRef.current?.offsetHeight || 330;
      const below = window.innerHeight - box.bottom;
      const top = below < height + GAP && box.top > below ? box.top - height - GAP : box.bottom + GAP;
      const left = Math.max(8, Math.min(box.left, window.innerWidth - POPUP_WIDTH - 8));
      setPos({ top: Math.max(8, top), left });
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, month]);

  // Close when clicking anywhere outside the field and the calendar
  useEffect(() => {
    if (!open) return;
    const handle = (e) => {
      if (wrapRef.current?.contains(e.target) || popupRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', handle);
    document.addEventListener('touchstart', handle);
    return () => {
      document.removeEventListener('mousedown', handle);
      document.removeEventListener('touchstart', handle);
    };
  }, [open]);

  const pick = (day) => {
    onChange(day.format(STORE));
    setText(day.format(SHOW));
    setOpen(false);
    inputRef.current?.focus();
  };

  const handleType = (e) => {
    let next = e.target.value.replace(/[^\d/.-]/g, '').slice(0, 10);
    // Add the slash after the day and month while typing forward
    if (next.length > text.length && /^\d{2}$|^\d{2}\/\d{2}$/.test(next)) next += '/';
    setText(next);
    const typed = parseTyped(next);
    if (typed) {
      onChange(typed.format(STORE));
      setMonth(typed.startOf('month'));
    } else if (!next) {
      onChange('');
    }
  };

  // On leaving the field, tidy a valid date into DD/MM/YYYY, or go back to the last good one
  const handleBlur = () => {
    const typed = parseTyped(text);
    setText(typed ? typed.format(SHOW) : show(value));
  };

  const handleKey = (e) => {
    if (e.key === 'Escape' && open) {
      e.stopPropagation(); // close only the calendar, not the popup behind it
      setOpen(false);
    } else if (e.key === 'ArrowDown' && !open) {
      e.preventDefault();
      openPicker();
    } else if (e.key === 'Enter') {
      handleBlur();
      setOpen(false);
    }
  };

  const selected = value ? dayjs(value, STORE) : null;
  const today = dayjs();
  const first = month.startOf('month').subtract(month.startOf('month').day(), 'day');
  const days = Array.from({ length: 42 }, (_, i) => first.add(i, 'day'));

  return (
    <div ref={wrapRef} className="relative">
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="DD/MM/YYYY"
        className={`${className} pr-10`}
        value={text}
        disabled={disabled}
        onChange={handleType}
        onBlur={handleBlur}
        onClick={openPicker}
        onKeyDown={handleKey}
        aria-haspopup="dialog"
        aria-expanded={open}
      />
      <button
        type="button"
        tabIndex={-1}
        disabled={disabled}
        aria-label="Open calendar"
        className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 transition hover:text-primary-600 disabled:pointer-events-none"
        onMouseDown={e => e.preventDefault()} // keep focus in the field
        onClick={() => (open ? setOpen(false) : openPicker())}
      >
        <CalendarDays size={18} />
      </button>

      {open && createPortal(
        <div
          ref={popupRef}
          role="dialog"
          aria-label="Choose a date"
          className="fixed z-[90] w-72 rounded-xl bg-white p-3 shadow-2xl ring-1 ring-slate-200"
          style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
          onMouseDown={e => e.preventDefault()} // keep focus in the field while clicking days
          onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); inputRef.current?.focus(); } }}
        >
          <div className="mb-2 flex items-center justify-between">
            <button type="button" className="icon-btn p-1.5" aria-label="Previous month" onClick={() => setMonth(m => m.subtract(1, 'month'))}>
              <ChevronLeft size={18} />
            </button>
            <span className="text-sm font-bold text-slate-800">{month.format('MMMM YYYY')}</span>
            <button type="button" className="icon-btn p-1.5" aria-label="Next month" onClick={() => setMonth(m => m.add(1, 'month'))}>
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="grid grid-cols-7 text-center text-[11px] font-semibold uppercase text-slate-400">
            {WEEKDAYS.map(d => <span key={d} className="py-1">{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-0.5">
            {days.map(day => {
              const inMonth = day.month() === month.month();
              const isSelected = selected && day.isSame(selected, 'day');
              const isToday = day.isSame(today, 'day');
              return (
                <button
                  key={day.format(STORE)}
                  type="button"
                  onClick={() => pick(day)}
                  aria-label={day.format('D MMMM YYYY')}
                  aria-pressed={Boolean(isSelected)}
                  className={`h-9 rounded-lg text-sm transition ${
                    isSelected ? 'bg-primary-600 font-bold text-white shadow-sm'
                      : isToday ? 'font-bold text-primary-700 ring-1 ring-inset ring-primary-600/40 hover:bg-primary-50'
                        : inMonth ? 'text-slate-700 hover:bg-slate-100' : 'text-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {day.date()}
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex justify-between border-t border-slate-100 pt-2">
            <button type="button" className="rounded-md px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100"
              onClick={() => { onChange(''); setText(''); setOpen(false); }}>
              Clear
            </button>
            <button type="button" className="rounded-md px-2 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-50"
              onClick={() => pick(today)}>
              Today
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
