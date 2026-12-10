import toast from 'react-hot-toast';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';

/**
 * The app's one notification system. Every page and popup shows its messages through
 * these helpers instead of the browser's alert(), so they all look and behave the same.
 *
 *   notify.success('Production entry saved successfully!')
 *   notify.error(e.message || 'Could not save the entry')
 *   notify.warning('Please select a brick type.')   // form checks before saving
 *   notify.info('Nothing to export yet')
 *
 * The same message is never stacked twice: showing it again while it is still on screen
 * just restarts its timer.
 */

// Palette per type: a deep, rich card that stands apart from the white and grey pages,
// a bright accent for the edge, icon badge and timer, white titles and a light tint for the message.
const TYPES = {
  success: {
    Icon: CheckCircle2, title: 'Success!', duration: 3500,
    bg: '#065f46', border: '#0b7a5b', accent: '#059669', accentSoft: '#34d399', heading: '#ffffff', text: '#d1fae5',
  },
  error: {
    Icon: XCircle, title: 'Something Went Wrong!', duration: 6000,
    bg: '#8f1d32', border: '#ab2e44', accent: '#e11d48', accentSoft: '#fb7185', heading: '#ffffff', text: '#ffe4e6',
  },
  warning: {
    Icon: AlertTriangle, title: 'Attention Required!', duration: 5000,
    bg: '#8a4b0c', border: '#a76114', accent: '#d97706', accentSoft: '#fbbf24', heading: '#ffffff', text: '#fef3c7',
  },
  info: {
    Icon: Info, title: 'Information', duration: 4000,
    bg: '#172f6e', border: '#26438f', accent: '#2563eb', accentSoft: '#60a5fa', heading: '#ffffff', text: '#dbeafe',
  },
};

function Notification({ t, type, message, title }) {
  const s = TYPES[type];
  const { Icon } = s;
  return (
    <div
      role={type === 'error' || type === 'warning' ? 'alert' : 'status'}
      aria-live={type === 'error' ? 'assertive' : 'polite'}
      className={`notify-card ${t.visible ? 'notify-enter' : 'notify-leave'} pointer-events-auto relative flex min-h-[4.5rem] w-[min(23.5rem,calc(100vw-2rem))] items-start gap-3.5 overflow-hidden rounded-2xl border py-3.5 pl-[1.15rem] pr-11`}
      style={{ backgroundColor: s.bg, borderColor: s.border }}
    >
      {/* Slim accent edge */}
      <span className="absolute inset-y-0 left-0 w-[3px]" style={{ backgroundColor: s.accentSoft }} aria-hidden="true" />

      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
        style={{ background: `linear-gradient(145deg, ${s.accentSoft}, ${s.accent})`, boxShadow: '0 4px 10px -3px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.3)' }}
      >
        <Icon size={19} strokeWidth={2.25} />
      </span>

      <div className="min-w-0 flex-1 self-center">
        <p className="text-[13.5px] font-semibold leading-5 tracking-[-0.005em]" style={{ color: s.heading }}>{title || s.title}</p>
        <p className="mt-0.5 break-words text-[13px] leading-[1.15rem]" style={{ color: s.text }}>{message}</p>
      </div>

      <button
        type="button"
        onClick={() => toast.dismiss(t.id)}
        aria-label="Dismiss notification"
        className="notify-close absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-lg transition"
        style={{ color: s.text }}
      >
        <X size={15} strokeWidth={2.25} />
      </button>

      {/* Time left before it closes; restarts when the same message is shown again */}
      <span className="absolute inset-x-0 bottom-0 h-[3px]" style={{ backgroundColor: 'rgba(255,255,255,0.14)' }} aria-hidden="true">
        <span
          key={t.createdAt}
          className="notify-progress block h-full origin-left"
          style={{ backgroundColor: s.accentSoft, animationDuration: `${t.duration}ms` }}
        />
      </span>
    </div>
  );
}

const show = (type) => (message, options = {}) => {
  const text = typeof message === 'string' ? message : String(message ?? '');
  const { title, duration, id } = options;
  return toast.custom(
    (t) => <Notification t={t} type={type} message={text} title={title} />,
    { id: id || `${type}:${text}`, duration: duration ?? TYPES[type].duration }
  );
};

export const notify = {
  success: show('success'),
  error: show('error'),
  warning: show('warning'),
  info: show('info'),
  dismiss: (id) => toast.dismiss(id),
};

export default notify;
