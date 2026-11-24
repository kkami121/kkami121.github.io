import { useEffect, useState } from 'react';
import { usePrefs } from '../../hooks/usePrefs';

export default function Header() {
  const { t, lang, toggleLang, theme, toggleTheme } = usePrefs();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const btn =
    'label h-9 min-w-9 px-2.5 rounded-[4px] border border-line hover:border-ink hover:text-ink transition-colors inline-flex items-center justify-center';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors ${
        scrolled || open ? 'bg-bg/85 backdrop-blur border-b border-line' : 'border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-5 md:px-8">
        <a href="#top" className="font-mono text-sm font-medium tracking-tight">
          <span className="text-accent">●</span> {t.hero.name}
        </a>

        <nav aria-label="Primary" className="ml-auto hidden md:block">
          <ul className="flex items-center gap-6">
            {t.nav.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className="label hover:text-ink transition-colors">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto md:ml-2 flex items-center gap-2">
          <button type="button" onClick={toggleLang} className={btn} aria-label={`${lang === 'ko' ? 'EN' : 'KO'} — ${t.ui.langSwitch}`}>
            {lang === 'ko' ? 'EN' : 'KO'}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className={btn}
            aria-label={theme === 'dark' ? t.ui.themeLight : t.ui.themeDark}
          >
            <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
          </button>
          <button
            type="button"
            className={`${btn} md:hidden`}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label="Menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true">{open ? '✕' : '≡'}</span>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="md:hidden border-t border-line px-5 pb-5">
          <ul className="divide-y divide-line">
            {t.nav.map((n, i) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={() => setOpen(false)} className="flex items-baseline gap-4 py-3.5 text-lg font-semibold">
                  <span className="label text-accent">0{i + 1}</span>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
