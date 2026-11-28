import type { ComponentType, SVGProps } from 'react';
import { usePrefs } from '../../hooks/usePrefs';
import { useActiveSection } from '../../hooks/useActiveSection';
import {
  IconArchive,
  IconBoard,
  IconBriefcase,
  IconClock,
  IconFlask,
  IconHome,
  IconLayers,
  IconMail,
  IconMoon,
  IconSun,
  IconUser,
} from '../ui/Icons';

const NAV_ICONS: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  top: IconHome,
  about: IconUser,
  featured: IconBriefcase,
  archive: IconArchive,
  lab: IconFlask,
  stack: IconLayers,
  timeline: IconClock,
};

/** 섹션 id → 내비 항목 id (내비에 없는 섹션은 가까운 항목을 활성화) */
const SECTION_TO_NAV: Record<string, string> = {
  top: 'top',
  about: 'about',
  lessons: 'about',
  strengths: 'about',
  featured: 'featured',
  archive: 'archive',
  lab: 'lab',
  stack: 'stack',
  timeline: 'timeline',
  contact: 'timeline',
};

export default function Header() {
  const { t, lang, toggleLang, theme, toggleTheme } = usePrefs();
  const active = SECTION_TO_NAV[useActiveSection(Object.keys(SECTION_TO_NAV))];

  const round =
    'inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-pill backdrop-blur-md hover:border-ink transition-colors';

  return (
    <>
      {/* 오른쪽 위: 언어·테마 */}
      <div className="fixed right-4 top-4 z-50 flex gap-2 md:right-6 md:top-5">
        <a
          href="/board/"
          className={`${round.replace('w-11', 'min-w-11')} gap-2 px-3 text-sm font-medium xl:px-4`}
          aria-label={t.ui.boardMode}
          title={t.ui.boardMode}
        >
          <IconBoard />
          <span aria-hidden="true" className="hidden xl:inline">
            {t.board.entry}
          </span>
        </a>
        <button
          type="button"
          onClick={toggleLang}
          className={`${round} font-mono text-xs font-medium`}
          aria-label={`${lang === 'ko' ? 'EN' : 'KO'} — ${t.ui.langSwitch}`}
        >
          {lang === 'ko' ? 'EN' : 'KO'}
        </button>
        <button type="button" onClick={toggleTheme} className={round} aria-label={theme === 'dark' ? t.ui.themeLight : t.ui.themeDark}>
          {theme === 'dark' ? <IconSun /> : <IconMoon />}
        </button>
      </div>

      {/* 가운데 알약 내비: 데스크톱은 위, 모바일은 아래 */}
      <header className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 md:bottom-auto md:top-5">
        <div className="pointer-events-auto flex items-center gap-2">
          <nav
            aria-label="Primary"
            className="rounded-full border border-line-strong bg-pill p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.25)] backdrop-blur-md"
          >
            <ul className="flex items-center">
              {t.nav.map((n) => {
                const Icon = NAV_ICONS[n.id] ?? IconHome;
                const isActive = active === n.id;
                return (
                  <li key={n.id}>
                    <a
                      href={`#${n.id}`}
                      aria-current={isActive ? 'true' : undefined}
                      aria-label={n.label}
                      className={`flex h-9 items-center gap-1.5 rounded-full px-2 text-sm font-medium transition-colors sm:px-2.5 xl:px-3.5 ${
                        isActive ? 'bg-pill-active text-ink' : 'text-muted hover:text-ink'
                      }`}
                    >
                      <Icon />
                      <span aria-hidden="true" className="hidden xl:inline">
                        {n.label}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
          {/* 연락하기: 내비 알약과 같은 높이(50px), 은은한 teal */}
          <a
            href="#contact"
            className="inline-flex h-[50px] min-w-[50px] items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold shadow-[0_8px_30px_rgba(0,0,0,0.25)] border border-accent/40 bg-[color-mix(in_srgb,var(--accent)_14%,var(--bg))] text-accent-strong transition-colors hover:border-accent hover:bg-[color-mix(in_srgb,var(--accent)_24%,var(--bg))] max-sm:px-0"
          >
            <IconMail width={18} height={18} />
            <span className="max-sm:sr-only">{t.ui.contactCta}</span>
          </a>
        </div>
      </header>
    </>
  );
}
