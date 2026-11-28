import { usePrefs } from '../../hooks/usePrefs';
import { useReveal } from '../../hooks/motion';
import SectionHeader from '../ui/SectionHeader';

export default function Lessons() {
  const { t, lang } = usePrefs();
  const l = t.lessons;
  const ref = useReveal<HTMLElement>([lang]);
  let n = 0; // 그룹을 넘어 이어지는 번호

  return (
    <section ref={ref} id="lessons" aria-labelledby="lessons-title" className="mx-auto max-w-6xl px-5 py-20 md:px-10 md:py-28">
      <SectionHeader id="lessons" index="02" label={l.label} title={l.title} intro={l.intro} />
      <div className="space-y-14">
        {l.groups.map((g) => (
          <section key={g.title} aria-label={g.title}>
            <h3 data-reveal className="mb-5 flex items-center gap-3 text-sm font-semibold text-muted">
              <span aria-hidden="true" className="h-px w-6 bg-line-strong" />
              {g.title}
            </h3>
            <ol className="grid gap-4 md:grid-cols-2">
              {g.items.map((item) => {
                n += 1;
                return (
                  <li key={item.title} data-reveal className="rounded-[var(--radius-card)] bg-card p-3">
                    <div className="h-full rounded-[var(--radius-inner)] bg-card-inner p-6 md:p-7">
                      <p className="font-serif text-5xl italic leading-none text-faint">{String(n).padStart(2, '0')}</p>
                      <h4 className="mt-5 text-lg font-semibold tracking-tight md:text-xl">{item.title}</h4>
                      <p className="mt-3 leading-relaxed text-muted">{item.body}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </section>
  );
}
