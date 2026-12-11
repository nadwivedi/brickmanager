import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { canGoBack, parentPath } from '../lib/history';

/**
 * The app's Back button, shown once by Layout above every page.
 * - Came from another page of the app: goes back to it, exactly as it was left.
 * - Opened directly (link, bookmark, new tab): goes to the page one level up, or the dashboard.
 * Never steps back onto the login page or out of the app. Never shown on the dashboard.
 */
export default function BackButton({ className = '' }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const history = canGoBack();
  const parent = parentPath(pathname);
  // Never on the dashboard; elsewhere only when there is somewhere to go back to
  if (pathname === '/dashboard' || (!history && !parent)) return null;

  const goBack = () => (history ? navigate(-1) : navigate(parent, { replace: true }));

  return (
    <button
      type="button"
      onClick={goBack}
      className={`group inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white py-1.5 pl-2 pr-3 text-[13px] font-semibold text-slate-600 shadow-sm transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-600/15 ${className}`}
      aria-label="Go back to the previous page"
      title="Back"
    >
      <ArrowLeft size={16} strokeWidth={2.25} className="transition-transform group-hover:-translate-x-0.5" />
      Back
    </button>
  );
}
