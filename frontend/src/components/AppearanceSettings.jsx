import { Check, Moon, Sun } from 'lucide-react';
import { setTheme, useTheme } from '../lib/theme';

// The preview colours are fixed, so each card shows its own theme whichever one is in use
const THEMES = [
  {
    key: 'light', label: 'Light Mode', hint: 'Bright and clear, best in daylight', icon: Sun, tile: 'bg-amber-50 text-amber-600 ring-amber-200',
    preview: { page: '#f8fafc', card: '#ffffff', line: '#e2e8f0', text: '#94a3b8' },
  },
  {
    key: 'dark', label: 'Dark Mode', hint: 'Easy on the eyes in low light', icon: Moon, tile: 'bg-indigo-50 text-indigo-600 ring-indigo-200',
    preview: { page: '#0c1322', card: '#151e2f', line: '#2b3850', text: '#64748b' },
  },
];

/** A tiny drawing of the app: sidebar, summary cards and a list. */
function Preview({ page, card, line, text }) {
  const box = { background: card, border: `1px solid ${line}` };
  return (
    <span className="flex h-28 gap-2 overflow-hidden rounded-lg p-2" style={{ background: page, border: `1px solid ${line}` }} aria-hidden="true">
      <span className="flex w-1/4 flex-col gap-1.5 rounded-md p-1.5" style={box}>
        <span className="h-2 rounded-sm bg-primary-600" />
        {[0, 1, 2].map(i => <span key={i} className="h-1.5 rounded-sm" style={{ background: line }} />)}
      </span>
      <span className="flex flex-1 flex-col gap-2">
        <span className="grid grid-cols-3 gap-1.5">
          {['#2563eb', '#10b981', '#f59e0b'].map(c => (
            <span key={c} className="flex flex-col gap-1 rounded-md p-1.5" style={box}>
              <span className="h-2 w-2 rounded-full" style={{ background: c }} />
              <span className="h-1.5 rounded-sm" style={{ background: text }} />
            </span>
          ))}
        </span>
        <span className="flex flex-1 flex-col justify-center gap-1.5 rounded-md p-1.5" style={box}>
          <span className="h-1.5 w-2/3 rounded-sm" style={{ background: text }} />
          <span className="h-1.5 rounded-sm" style={{ background: line }} />
        </span>
      </span>
    </span>
  );
}

/** Settings → Appearance: light or dark mode, applied at once and remembered on this device. */
export default function AppearanceSettings() {
  const theme = useTheme();

  return (
    <div className="card space-y-4">
      <div>
        <h2 className="text-base font-bold text-slate-900">Appearance</h2>
        <p className="text-xs text-slate-500">Choose how BrickSoft looks. Your choice is saved on this device.</p>
      </div>

      <div role="radiogroup" aria-label="Theme" className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4">
        {THEMES.map(({ key, label, hint, icon: Icon, tile, preview }) => {
          const active = theme === key;
          return (
            <label
              key={key}
              className={`flex cursor-pointer flex-col gap-3 rounded-xl border-2 p-3 transition focus-within:ring-4 focus-within:ring-primary-600/20 md:p-4 ${active ? 'border-primary-600 bg-primary-50' : 'border-slate-200 bg-white hover:border-slate-300'}`}
            >
              <input type="radio" name="theme" value={key} checked={active} onChange={() => setTheme(key)} className="sr-only" />
              <Preview {...preview} />
              <span className="flex items-center gap-3">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ${tile}`}>
                  <Icon size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-800">{label}</span>
                  <span className="block text-xs text-slate-500">{hint}</span>
                </span>
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${active ? 'border-primary-600 bg-primary-600 text-white' : 'border-slate-300'}`}>
                  {active && <Check size={12} strokeWidth={3.5} />}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
