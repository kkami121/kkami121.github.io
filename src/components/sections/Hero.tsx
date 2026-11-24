import { useEffect, useRef } from 'react';
import { animate, stagger } from 'animejs';
import { usePrefs } from '../../hooks/usePrefs';
import { prefersReducedMotion } from '../../hooks/motion';
import { profile } from '../../data/profile';
import CountUp from '../ui/CountUp';

/** headline 의 한 줄에서 highlight 단어만 형광펜 처리 */
function Highlighted({ line, word }: { line: string; word: string }) {
  const i = line.indexOf(word);
  if (i < 0) return <>{line}</>;
  return (
    <>
      {line.slice(0, i)}
      <span className="mark text-accent">{word}</span>
      {line.slice(i + word.length)}
    </>
  );
}

export default function Hero() {
  const { t, lang } = usePrefs();
  const h = t.hero;
  const ref = useRef<HTMLElement>(null);

  // 첫 진입 시 줄 단위로 올라오기 (언어 전환 시에는 재생하지 않음)
  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    const items = root.querySelectorAll<HTMLElement>('[data-hero]');
    animate(items, {
      opacity: [0, 1],
      translateY: [28, 0],
      duration: 900,
      delay: stagger(90, { start: 100 }),
      ease: 'outQuart',
    });
  }, []);

  const btnBase =
    'inline-flex items-center gap-2 h-11 px-4 rounded-[4px] text-sm font-semibold transition-colors';

  return (
    <section ref={ref} id="top" aria-labelledby="hero-title" className="relative overflow-hidden">
      <div aria-hidden="true" className="dot-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black_40%,transparent)]" />

      <div className="relative mx-auto max-w-6xl px-5 md:px-8 pt-28 md:pt-40 pb-16 md:pb-24">
        <p data-hero className="label flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-2 text-accent">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            STATUS
          </span>
          <span>{h.status}</span>
        </p>

        <h1 id="hero-title" className="mt-8">
          <span data-hero className="block label mb-5 text-muted">
            {h.name} ::: {h.role}
          </span>
          {/* key 를 인덱스로 둬야 언어 전환 시 DOM 이 재사용되어 진입 애니메이션 상태가 유지됨 */}
          {h.headline.map((line, i) => (
            <span
              key={i}
              data-hero
              className={`block font-bold tracking-tight leading-[1.12] ${
                lang === 'ko' ? 'text-[2.15rem] sm:text-5xl md:text-6xl lg:text-7xl' : 'text-[2rem] sm:text-5xl md:text-[3.4rem] lg:text-[3.6rem]'
              }`}
            >
              <Highlighted line={line} word={h.highlight} />
            </span>
          ))}
        </h1>

        <p data-hero className="mt-8 max-w-xl text-base md:text-lg text-muted leading-relaxed">
          {h.intro}
        </p>

        <div data-hero className="mt-9 flex flex-wrap gap-2.5">
          <a href={`mailto:${profile.email}`} className={`${btnBase} bg-ink text-bg hover:bg-accent hover:text-on-accent`}>
            {h.cta.email} <span aria-hidden="true">→</span>
          </a>
          <a href={profile.github} target="_blank" rel="noreferrer" className={`${btnBase} border border-line-strong hover:border-ink`}>
            {h.cta.github} <span aria-hidden="true">↗</span>
          </a>
          <a href={profile.resume} target="_blank" rel="noreferrer" className={`${btnBase} border border-line-strong hover:border-ink`}>
            {h.cta.resume} <span aria-hidden="true">↓</span>
          </a>
          <a href={profile.blog} target="_blank" rel="noreferrer" className={`${btnBase} border border-line-strong hover:border-ink`}>
            {h.cta.blog} <span aria-hidden="true">↗</span>
          </a>
        </div>

        {/* 핵심 수치 */}
        <dl data-hero className="mt-16 md:mt-24 grid grid-cols-2 lg:grid-cols-4 border-t border-l border-line">
          {h.metrics.map((m, i) => (
            <div key={i} className="border-b border-r border-line bg-bg/70 p-4 md:p-6">
              <dt className="label">
                <span className="text-accent">M-{String(i + 1).padStart(2, '0')}</span> {m.label}
              </dt>
              <dd className="mt-3 font-mono text-4xl md:text-6xl font-medium tracking-tighter">
                <CountUp value={m.value} prefix={m.prefix} suffix={m.suffix} />
              </dd>
              {m.note && <dd className="mt-2 text-xs md:text-sm text-muted">{m.note}</dd>}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
