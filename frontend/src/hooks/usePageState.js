import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getEntryValue, hasEntryValue, setEntryValue } from '../lib/history';

/**
 * useState that is remembered for this visit to the page. Coming back to the page with the
 * Back button (or the browser's back) brings the value back; opening the page fresh from
 * the menu starts from `initial` as before.
 *
 * Use it for what someone would expect to find again: search text, filters, date ranges,
 * tabs and page numbers. `name` must be unique on the page.
 */
export default function usePageState(name, initial) {
  const { key } = useLocation();
  const id = `${key}:${name}`;
  const [value, setValue] = useState(() =>
    hasEntryValue(id) ? getEntryValue(id) : typeof initial === 'function' ? initial() : initial
  );
  // Saved under the current history entry; a URL change on the same page moves it along
  useEffect(() => { setEntryValue(id, value); }, [id, value]);
  return [value, setValue];
}
