import { usePrefs } from '../../hooks/usePrefs';
import { useReveal } from '../../hooks/motion';
import SectionHeader from '../ui/SectionHeader';

const KIND_LABEL = { work: 'WORK', intern: 'INTERN', activity: 'ACTIVITY', cert: 'CERT', edu: 'EDU' } as const;

export default function Timeline() {
  const { t, lang } = usePrefs();
  const tl = t.timeline;
  const ref = useReveal<HTMLElement>([lang]);

  return (
    <section ref={ref} id="timeline" aria-labelledby="timeline-title" className="border-y border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 md:px-8 py-20 md:py-28">
        <SectionHeader id="timeline" index="07" label={tl.label} title={tl.title} />
        <ol className="relative ml-1.5 border-l border-line-strong">
          {tl.items.map((item) => {
            const major = item.kind === 'work' || item.kind === 'intern';
            return (
              <li key={item.title} data-reveal className="relative pl-7 md:pl-10 pb-10 last:pb-0">
                <span
                  aria-hidden="true"
                  className={`absolute -left-[5px] top-1.5 h-[9px] w-[9px] rounded-full border ${
                    item.kind === 'work' ? 'border-accent bg-accent' : major ? 'border-accent bg-surface' : 'border-line-strong bg-surface'
                  }`}
                />
                <div className="grid gap-1 md:grid-cols-[200px_1fr] md:gap-8">
                  <p className="label pt-0.5">
                    {item.period} <span className="text-accent/80">::: {KIND_LABEL[item.kind]}</span>
                  </p>
                  <div>
                    <h3 className={`${major ? 'text-lg md:text-xl font-bold' : 'text-base font-semibold'} tracking-tight`}>{item.title}</h3>
                    {item.body && <p className="mt-1.5 text-muted leading-relaxed">{item.body}</p>}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
