import { usePrefs } from '../../hooks/usePrefs';
import { useReveal } from '../../hooks/motion';
import { profile } from '../../data/profile';

export default function Contact() {
  const { t, lang } = usePrefs();
  const c = t.contact;
  const ref = useReveal<HTMLElement>([lang]);

  const links = [
    { label: 'GitHub', value: profile.githubLabel, href: profile.github },
    { label: 'Blog', value: profile.blogLabel, href: profile.blog },
    { label: lang === 'ko' ? '이력서' : 'Résumé', value: 'PDF', href: profile.resume },
  ];

  return (
    <section ref={ref} id="contact" aria-labelledby="contact-title" className="relative overflow-hidden">
      <div aria-hidden="true" className="dot-grid absolute inset-0 [mask-image:linear-gradient(to_top,black_30%,transparent)]" />
      <div className="relative mx-auto max-w-6xl px-5 md:px-8 py-24 md:py-36">
        <div data-reveal className="flex items-center gap-3 label">
          <span className="text-accent">[08]</span>
          <span aria-hidden="true" className="h-px flex-1 max-w-24 bg-line-strong" />
          <span>{c.next}</span>
        </div>
        <h2 id="contact-title" data-reveal className="mt-6 text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.05]">
          {c.title}
          <span className="font-serif italic font-normal text-accent">.</span>
        </h2>
        <p data-reveal className="mt-6 max-w-xl text-lg text-muted leading-relaxed">{c.body}</p>

        <a
          data-reveal
          href={`mailto:${profile.email}`}
          className="group mt-10 inline-flex flex-wrap items-baseline gap-x-4 border-b-2 border-ink pb-2 text-2xl sm:text-3xl md:text-5xl font-semibold tracking-tight hover:border-accent hover:text-accent transition-colors"
        >
          {profile.email}
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1">↗</span>
        </a>

        <ul data-reveal className="mt-14 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line sm:grid-cols-3">
          {links.map((l) => (
            <li key={l.label} className="bg-bg">
              <a href={l.href} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-4 p-5 hover:bg-surface transition-colors">
                <span>
                  <span className="label block">{l.label}</span>
                  <span className="mt-1 block font-mono text-sm">{l.value}</span>
                </span>
                <span aria-hidden="true" className="text-accent">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
