import { usePrefs } from '../../hooks/usePrefs';
import { useReveal } from '../../hooks/motion';
import SectionHeader from '../ui/SectionHeader';

export default function Lessons() {
  const { t, lang } = usePrefs();
  const l = t.lessons;
  const ref = useReveal<HTMLElement>([lang]);
  // 그룹 제목은 표시하지 않고 항목만 이어서 번호 매김
  const items = l.groups.flatMap((g) => g.items);

  return (
    <section ref={ref} id="lessons" aria-labelledby="lessons-title" className="mx-auto max-w-6xl px-5 pt-9 pb-7 md:px-10 md:pt-[50px] md:pb-10">
      <SectionHeader id="lessons" index="02" label={l.label} title={l.title} intro={l.intro} />
      <ol className="grid gap-4 md:grid-cols-2">
        {items.map((item, i) => (
          <li key={item.title} data-reveal className="rounded-[var(--radius-card)] bg-card p-3">
            <div className="h-full rounded-[var(--radius-inner)] bg-card-inner p-6 md:p-7">
              <p className="font-serif text-5xl italic leading-none text-faint">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-5 text-lg font-semibold tracking-tight md:text-xl">{item.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{item.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
