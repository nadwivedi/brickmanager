import { Inbox } from 'lucide-react';
import AppIcon from './AppIcon';

export function LoadingState({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-primary-600 border-r-transparent" />
      <p className="text-sm text-slate-400">{label}</p>
    </div>
  );
}

// icon: an entry of APP_ICONS (lib/appIcons.js) or an icon component
export function EmptyState({ icon = Inbox, title, hint }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
      <AppIcon icon={icon} tone="sky" size="xl" />
      <p className="font-semibold text-slate-800">{title}</p>
      {hint && <p className="text-sm text-slate-500">{hint}</p>}
    </div>
  );
}
