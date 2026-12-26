import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import ko from '../data/ko';
import en from '../data/en';
import type { Content, Lang } from '../data/types';

type Theme = 'light' | 'dark';

interface Prefs {
  lang: Lang;
  t: Content;
  toggleLang: () => void;
  theme: Theme;
  toggleTheme: () => void;
}

const PrefsContext = createContext<Prefs | null>(null);

const initialLang = (): Lang => {
  try {
    const saved = localStorage.getItem('lang');
    if (saved === 'ko' || saved === 'en') return saved;
  } catch { /* noop */ }
  return 'ko';
};

const initialTheme = (): Theme =>
  document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const t = lang === 'ko' ? ko : en;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description);
    try { localStorage.setItem('lang', lang); } catch { /* noop */ }
  }, [lang, t]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('sketch-theme', theme); } catch { /* noop */ }
  }, [theme]);

  const toggleLang = useCallback(() => setLang((l) => (l === 'ko' ? 'en' : 'ko')), []);
  const toggleTheme = useCallback(() => setTheme((v) => (v === 'dark' ? 'light' : 'dark')), []);

  const value = useMemo(() => ({ lang, t, toggleLang, theme, toggleTheme }), [lang, t, toggleLang, theme, toggleTheme]);
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used inside PrefsProvider');
  return ctx;
}
