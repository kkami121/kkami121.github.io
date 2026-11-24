import { usePrefs } from '../../hooks/usePrefs';
import { useReveal } from '../../hooks/motion';
import SectionHeader from '../ui/SectionHeader';

export default function Stack() {
  const { t, lang } = usePrefs();
  const s = t.stack;
  const ref = useReveal<HTMLElement>([lang]);

  return (
    <section ref={ref} id="stack" aria-labelledby="stack-title" className="mx-auto max-w-6xl px-5 md:px-8 py-20 md:py-28">
      <SectionHeader id="stack" index="06" label={s.label} title={s.title} />
      <div className="divide-y divide-line border-y border-line">
        {s.tiers.map((tier, i) => (
          <div key={tier.name} data-reveal className="grid gap-5 py-8 md:grid-cols-[220px_1fr] md:gap-10">
            <div>
              <p className="label">
                <span className="text-accent">T-{i + 1}</span>
              </p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight">{tier.name}</h3>
              <p className="mt-1 text-sm text-muted">{tier.caption}</p>
            </div>
            <ul className="flex flex-wrap content-start gap-2">
              {tier.items.map((item) => (
                <li
                  key={item}
                  className={`rounded-[4px] border px-3 py-1.5 font-mono text-[0.8rem] ${
                    i === 0 ? 'border-accent bg-accent-soft text-accent-strong font-medium' : i === 1 ? 'border-line-strong' : 'border-line text-muted'
                  }`}
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
