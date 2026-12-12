import { usePrefs } from '../../hooks/usePrefs';
import { useReveal } from '../../hooks/motion';
import SectionHeader from '../ui/SectionHeader';

export default function About() {
  const { t, lang } = usePrefs();
  const a = t.about;
  const ref = useReveal<HTMLElement>([lang]);

  return (
    <section ref={ref} id="about" aria-labelledby="about-title" className="mx-auto max-w-6xl px-5 pt-9 pb-7 md:px-10 md:pt-[50px] md:pb-10">
      <SectionHeader id="about" index="01" label={a.label} title={a.title} />
      <div className="grid gap-10 md:grid-cols-[1.4fr_1fr] md:gap-16">
        <div className="space-y-5 text-lg leading-relaxed">
          {a.paragraphs.map((p, i) => (
            <p key={i} data-reveal className={i === 0 ? 'text-xl font-semibold leading-snug md:text-2xl' : 'text-muted'}>
              {p}
            </p>
          ))}
        </div>
        <dl data-reveal className="self-start rounded-[var(--radius-card)] bg-card p-2">
          {a.facts.map((f, i) => (
            <div key={f.k} className={`grid grid-cols-[88px_1fr] gap-4 px-5 py-4 ${i > 0 ? 'border-t border-line' : ''}`}>
              <dt className="label pt-0.5">{f.k}</dt>
              <dd className="text-sm font-medium">{f.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
