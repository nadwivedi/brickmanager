import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { getEntryValue, hasEntryValue, rememberPage, setEntryValue } from '../lib/history';

/**
 * Mounted once inside the router. Notes which page is at each history position (for the
 * Back button) and keeps each page's scroll position: opening a page starts at the top,
 * going back returns to where you were, once the page's data has drawn.
 */
export default function NavigationMemory() {
  const location = useLocation();
  const navType = useNavigationType();
  const keyRef = useRef(location.key);
  const restoring = useRef(false);
  const lastPath = useRef(location.pathname);

  // The browser's own scroll restore fights ours on single-page navigation
  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  }, []);

  // Save the scroll position of the entry being viewed
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (restoring.current) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setEntryValue(`${keyRef.current}:scroll`, window.scrollY));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, []);

  useLayoutEffect(() => {
    keyRef.current = location.key;
    rememberPage(location.pathname);
    const samePage = lastPath.current === location.pathname;
    lastPath.current = location.pathname;
    const id = `${location.key}:scroll`;

    if (navType === 'POP' && hasEntryValue(id)) {
      // Lists load after the page appears, so keep trying until the page is tall enough
      const target = getEntryValue(id);
      restoring.current = true;
      const started = Date.now();
      let frame = 0;
      const stop = () => {
        restoring.current = false;
        cancelAnimationFrame(frame);
        ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(e => window.removeEventListener(e, stop));
      };
      ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(e => window.addEventListener(e, stop, { passive: true }));
      const tick = () => {
        window.scrollTo(0, target);
        if (Math.abs(window.scrollY - target) < 2 || Date.now() - started > 2500) return stop();
        frame = requestAnimationFrame(tick);
      };
      tick();
      return stop;
    }
    // A new page starts at the top; a URL change on the same page (filters, ?new=1) stays put
    if (!samePage) window.scrollTo(0, 0);
  }, [location.key]);

  return null;
}
