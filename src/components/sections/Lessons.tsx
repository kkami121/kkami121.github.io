import { usePrefs } from '../../hooks/usePrefs';
import { useReveal } from '../../hooks/motion';
import SectionHeader from '../ui/SectionHeader';

export default function Lessons() {
  const { t, lang } = usePrefs();
  const l = t.lessons;
  const ref = useReveal<HTMLElement>([lang]);

  return (
    <section ref={ref} id="lessons" aria-labelledby="lessons-title" className="border-y border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 md:px-8 py-20 md:py-28">
        <SectionHeader id="lessons" index="02" label={l.label} title={l.title} intro={l.intro} />
        <ol className="grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line md:grid-cols-2">
          {l.items.map((item, i) => (
            <li key={item.title} data-reveal className="bg-surface p-6 md:p-8">
              <p className="font-serif text-5xl italic leading-none text-accent">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-5 text-lg md:text-xl font-bold tracking-tight">{item.title}</h3>
              <p className="mt-3 text-muted leading-relaxed">{item.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
