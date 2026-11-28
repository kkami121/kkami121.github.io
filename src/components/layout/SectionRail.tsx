import { usePrefs } from '../../hooks/usePrefs';
import { useActiveSection } from '../../hooks/useActiveSection';

const SECTIONS = ['top', 'about', 'lessons', 'strengths', 'featured', 'archive', 'lab', 'stack', 'timeline', 'contact'];

/** 왼쪽 가장자리 섹션 위치 표시기 (현재 섹션 줄이 길어짐) */
export default function SectionRail() {
  const { t } = usePrefs();
  const active = useActiveSection(SECTIONS);
  const idx = SECTIONS.indexOf(active);

  const name = (id: string) =>
    ({
      top: t.ui.home,
      about: t.about.label,
      lessons: t.lessons.label,
      strengths: t.strengths.label,
      featured: t.featured.label,
      archive: t.archive.label,
      lab: t.lab.label,
      stack: t.stack.label,
      timeline: t.timeline.label,
      contact: t.contact.label,
    })[id] ?? id;

  return (
    <nav aria-label={t.ui.sectionNav} className="fixed left-0 top-1/2 z-30 hidden -translate-y-1/2 xl:block">
      <ul className="flex flex-col gap-3">
        {SECTIONS.map((id, i) => {
          const dist = Math.abs(i - idx);
          const width = dist === 0 ? 48 : dist === 1 ? 30 : dist === 2 ? 20 : 12;
          return (
            <li key={id}>
              <a href={`#${id}`} aria-label={name(id)} aria-current={dist === 0 ? 'true' : undefined} className="group flex h-3 items-center pl-3">
                <span
                  className={`block h-px transition-all duration-300 ${dist === 0 ? 'bg-ink' : 'bg-faint group-hover:bg-ink'}`}
                  style={{ width }}
                />
                <span className="label ml-3 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{name(id)}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
