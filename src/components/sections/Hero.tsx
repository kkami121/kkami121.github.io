import { useEffect, useRef } from 'react';
import { animate, stagger } from 'animejs';
import { usePrefs } from '../../hooks/usePrefs';
import { prefersReducedMotion } from '../../hooks/motion';
import { profile } from '../../data/profile';
import CountUp from '../ui/CountUp';
import HubGraphic from '../ui/HubGraphic';
import { IconArrowUpRight, IconBoard, IconDownload, IconGithub, IconMail, IconPen } from '../ui/Icons';

/** headline 의 한 줄에서 highlight 단어만 형광펜 처리 */
function Highlighted({ line, word }: { line: string; word: string }) {
  const i = line.indexOf(word);
  if (i < 0) return <>{line}</>;
  return (
    <>
      {line.slice(0, i)}
      <span className="mark">{word}</span>
      {line.slice(i + word.length)}
    </>
  );
}

export default function Hero() {
  const { t, lang } = usePrefs();
  const h = t.hero;
  const ref = useRef<HTMLElement>(null);

  // 첫 진입 시 순서대로 올라오기 (언어 전환 시에는 재생하지 않음)
  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    animate(root.querySelectorAll<HTMLElement>('[data-hero]'), {
      opacity: [0, 1],
      translateY: [24, 0],
      duration: 900,
      delay: stagger(90, { start: 100 }),
      ease: 'outQuart',
    });
  }, []);

  const links = [
    { href: `mailto:${profile.email}`, label: h.cta.email, Icon: IconMail, external: false },
    { href: profile.github, label: h.cta.github, Icon: IconGithub, external: true },
    { href: profile.resume, label: h.cta.resume, Icon: IconDownload, external: true },
    { href: profile.blog, label: h.cta.blog, Icon: IconPen, external: true },
  ];

  return (
    <section ref={ref} id="top" aria-labelledby="hero-title" className="relative">
      <div aria-hidden="true" className="top-glow pointer-events-none absolute inset-x-0 top-0 h-[520px]" />

      <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-28 md:px-10 md:pb-24 md:pt-36">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_minmax(300px,380px)_1fr] lg:gap-10">
          {/* 왼쪽: 헤드라인 + 버튼 */}
          <div className="order-1">
            <h1 id="hero-title">
              {/* key 를 인덱스로 둬야 언어 전환 시 DOM 이 재사용되어 진입 애니메이션 상태가 유지됨 */}
              {h.headline.map((line, i) => (
                <span
                  key={i}
                  data-hero
                  className={`block font-bold tracking-tight leading-[1.15] ${
                    lang === 'ko' ? 'text-[2.1rem] sm:text-5xl lg:whitespace-nowrap lg:text-[1.9rem] xl:text-[2.4rem]' : 'text-[2rem] sm:text-5xl lg:text-[2.3rem] xl:text-[2.6rem]'
                  }`}
                >
                  <Highlighted line={line} word={h.highlight} />
                </span>
              ))}
            </h1>
            <div data-hero className="mt-8 flex flex-wrap gap-3">
              <a href="#about" className="btn-pill">
                {h.cta.about}
              </a>
              <a href="#featured" className="btn-pill btn-pill-strong">
                {h.cta.work} <IconArrowUpRight width={15} height={15} />
              </a>
              <a href="/board/" className="btn-pill">
                <IconBoard width={16} height={16} /> {t.ui.boardMode}
              </a>
            </div>
          </div>

          {/* 가운데: 흩어진 채널 → 하나의 포털 그래픽 */}
          <div data-hero className="order-3 flex justify-center lg:order-2">
            <HubGraphic lang={lang} />
          </div>

          {/* 오른쪽: 인사 + 소개 */}
          <div className="order-2 lg:order-3">
            <p data-hero className="text-muted">
              {h.greeting}
            </p>
            {/* 직함은 한 줄로 유지 (좁은 3단 레이아웃에서는 글자 크기만 살짝 줄임) */}
            <p data-hero className="mt-3 whitespace-nowrap text-lg font-semibold lg:text-[1.02rem] xl:text-lg">
              {h.role}
            </p>
            {/* intro 안의 줄바꿈(\n)을 그대로 표시 */}
            <p data-hero className="mt-3 whitespace-pre-line leading-relaxed text-muted">
              {h.intro}
            </p>
            <p data-hero className="mt-5 flex items-center gap-2 text-sm text-muted">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              {h.status}
            </p>
            <ul data-hero className="mt-6 flex flex-wrap gap-2">
              {links.map(({ href, label, Icon, external }) => (
                <li key={href}>
                  <a
                    href={href}
                    {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line-strong px-3.5 text-[0.82rem] font-medium text-muted transition-colors hover:border-ink hover:text-ink"
                  >
                    <Icon width={15} height={15} />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 핵심 수치 */}
        <dl data-hero className="mt-16 grid grid-cols-2 gap-3 md:mt-24 lg:grid-cols-4">
          {h.metrics.map((m, i) => (
            <div key={i} className="rounded-[var(--radius-card)] border border-line bg-card p-5 md:p-6">
              <dt className="text-sm text-muted">{m.label}</dt>
              <dd className="mt-3 font-mono text-4xl font-medium tracking-tighter md:text-5xl">
                <CountUp value={m.value} prefix={m.prefix} />
                <span className="text-accent">{m.suffix}</span>
              </dd>
              {m.note && <dd className="mt-2 text-xs text-faint md:text-sm">{m.note}</dd>}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
