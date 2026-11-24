import { usePrefs } from '../../hooks/usePrefs';
import { useReveal } from '../../hooks/motion';
import SectionHeader from '../ui/SectionHeader';

export default function Strengths() {
  const { t, lang } = usePrefs();
  const s = t.strengths;
  const ref = useReveal<HTMLElement>([lang]);

  return (
    <section ref={ref} id="strengths" aria-labelledby="strengths-title" className="mx-auto max-w-6xl px-5 py-20 md:px-10 md:py-28">
      <SectionHeader id="strengths" index="03" label={s.label} title={s.title} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {s.items.map((item, i) => (
          <li
            key={item.title}
            data-reveal
            className={`rounded-[var(--radius-card)] border border-line bg-card p-7 transition-colors hover:border-line-strong ${
              i < 2 ? 'lg:col-span-3' : 'lg:col-span-2'
            }`}
          >
            <p className="label">SYS-{String(i + 1).padStart(3, '0')}</p>
            <h3 className="mt-4 text-lg font-semibold tracking-tight">{item.title}</h3>
            <p className="mt-2.5 text-[0.95rem] leading-relaxed text-muted">{item.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
