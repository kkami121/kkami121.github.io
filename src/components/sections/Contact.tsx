import { usePrefs } from '../../hooks/usePrefs';
import { useReveal } from '../../hooks/motion';
import { profile } from '../../data/profile';
import { IconArrowUpRight, IconMail } from '../ui/Icons';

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
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(60% 60% at 50% 100%, var(--glow), transparent 70%)' }}
      />
      <div className="relative mx-auto max-w-6xl px-5 py-24 md:px-10 md:py-36">
        <p data-reveal className="flex items-center gap-3 text-muted">
          <span className="font-mono text-xs text-faint">09</span>
          <span className="text-lg md:text-xl">{c.next}</span>
        </p>
        <h2 id="contact-title" data-reveal className="mt-4 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl">
          {c.title}
          <span className="text-accent">.</span>
        </h2>
        <p data-reveal className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
          {c.body}
        </p>

        <div data-reveal className="mt-10">
          {/* 헤더 "연락하기"와 같은 스타일 */}
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex h-14 max-w-full items-center gap-3 rounded-full px-6 text-[0.95rem] font-semibold sm:text-base border border-accent/40 bg-[color-mix(in_srgb,var(--accent)_14%,var(--bg))] text-accent-strong transition-colors hover:border-accent hover:bg-[color-mix(in_srgb,var(--accent)_24%,var(--bg))]"
          >
            <IconMail width={20} height={20} className="shrink-0" />
            <span className="truncate">{profile.email}</span>
          </a>
        </div>

        <ul data-reveal className="mt-14 grid gap-3 sm:grid-cols-3">
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-4 rounded-[var(--radius-card)] border border-line bg-card p-5 transition-colors hover:border-line-strong"
              >
                <span>
                  <span className="label block">{l.label}</span>
                  <span className="mt-1 block font-mono text-sm">{l.value}</span>
                </span>
                <IconArrowUpRight className="text-muted" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
