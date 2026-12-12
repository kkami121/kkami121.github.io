import { usePrefs } from '../../hooks/usePrefs';
import { useReveal } from '../../hooks/motion';
import SectionHeader from '../ui/SectionHeader';

const KIND_LABEL = { work: 'WORK', intern: 'INTERN', activity: 'ACTIVITY', cert: 'CERT', edu: 'EDU' } as const;

export default function Timeline() {
  const { t, lang } = usePrefs();
  const tl = t.timeline;
  const ref = useReveal<HTMLElement>([lang]);

  return (
    <section ref={ref} id="timeline" aria-labelledby="timeline-title" className="mx-auto max-w-6xl px-5 pt-9 pb-7 md:px-10 md:pt-[50px] md:pb-10">
      <SectionHeader id="timeline" index="08" label={tl.label} title={tl.title} />
      <ol className="relative ml-1.5 border-l border-line-strong">
        {tl.items.map((item) => {
          const major = item.kind === 'work' || item.kind === 'intern';
          return (
            <li key={item.title} data-reveal className="relative pb-10 pl-7 last:pb-0 md:pl-10">
              <span
                aria-hidden="true"
                className={`absolute -left-[5px] top-1.5 h-[9px] w-[9px] rounded-full border ${
                  item.kind === 'work' ? 'border-accent bg-accent' : major ? 'border-ink bg-bg' : 'border-line-strong bg-bg'
                }`}
              />
              <div className="grid gap-1 md:grid-cols-[200px_1fr] md:gap-8">
                <p className="label pt-0.5">
                  {item.period} ::: {KIND_LABEL[item.kind]}
                </p>
                <div>
                  <h3 className={`${major ? 'text-lg font-semibold md:text-xl' : 'text-base font-medium'} tracking-tight`}>{item.title}</h3>
                  {item.body && <p className="mt-1.5 whitespace-pre-line leading-relaxed text-muted">{item.body}</p>}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
