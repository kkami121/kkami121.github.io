import { usePrefs } from '../../hooks/usePrefs';
import { useReveal } from '../../hooks/motion';
import SectionHeader from '../ui/SectionHeader';

export default function Strengths() {
  const { t, lang } = usePrefs();
  const s = t.strengths;
  const ref = useReveal<HTMLElement>([lang]);

  return (
    <section ref={ref} id="strengths" aria-labelledby="strengths-title" className="mx-auto max-w-6xl px-5 pt-9 pb-7 md:px-10 md:pt-[50px] md:pb-10">
      <SectionHeader id="strengths" index="03" label={s.label} title={s.title} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {s.items.map((item, i) => (
          <li
            key={item.title}
            data-reveal
            className="flex flex-col rounded-[var(--radius-card)] border border-line bg-card p-7 transition-colors hover:border-line-strong"
          >
            <p className="label">{String(i + 1).padStart(2, '0')}</p>
            <h3 className="mt-4 text-lg font-semibold tracking-tight">{item.title}</h3>
            <p className="mt-2.5 flex-1 text-[0.95rem] leading-relaxed text-muted">{item.body}</p>
            {item.proof && item.proof.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-1.5 border-t border-line pt-4">
                {item.proof.map((p) => (
                  <li key={p} className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent-strong">
                    #{p}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
