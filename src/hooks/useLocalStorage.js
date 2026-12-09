import { useEffect, useRef, useState } from 'react';

/** useState that persists to localStorage (debounced, flushed when the page closes). */
export default function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) return JSON.parse(raw);
    } catch { /* corrupted or unavailable storage → fall back */ }
    return typeof initial === 'function' ? initial() : initial;
  });
  const latest = useRef(value);
  latest.current = value;

  useEffect(() => {
    const t = setTimeout(() => {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.warn('Could not save to localStorage:', e); }
    }, 250);
    return () => clearTimeout(t);
  }, [key, value]);

  useEffect(() => {
    const flush = () => { try { localStorage.setItem(key, JSON.stringify(latest.current)); } catch { /* ignore */ } };
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', flush);
    return () => { window.removeEventListener('pagehide', flush); window.removeEventListener('beforeunload', flush); };
  }, [key]);

  return [value, setValue];
}
