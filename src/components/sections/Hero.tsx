import { useEffect, useRef } from 'react';
import { usePrefs } from '../../hooks/usePrefs';
import { riseIn } from '../../hooks/motion';
import { profile } from '../../data/profile';
import DeskSketch from '../sketch/DeskSketch';
import { IconArrowUpRight, IconDownload, IconGithub, IconPen } from '../ui/Icons';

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

  // 첫 진입 시 순서대로 페이드 업 (언어 전환 시에는 재생하지 않음)
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    riseIn([...root.querySelectorAll<HTMLElement>('[data-hero]')], { start: 100, gap: 70 });
  }, []);

  const links = [
    // 순서: GitHub → 블로그 → 이력서 (이메일은 헤더·Contact 의 연락하기 버튼으로)
    { href: profile.github, label: h.cta.github, Icon: IconGithub },
    { href: profile.blog, label: h.cta.blog, Icon: IconPen },
    { href: profile.resume, label: h.cta.resume, Icon: IconDownload },
  ].filter((l) => l.href); // 이력서 경로가 비어 있으면 버튼 숨김

  return (
    <section ref={ref} id="top" aria-labelledby="hero-title" className="relative">
      <div className="relative mx-auto max-w-6xl px-5 pb-10 pt-36 md:px-10 md:pb-12 md:pt-52">
        <div className="grid items-start gap-12 lg:grid-cols-[auto_1fr] lg:gap-20">
          {/* 왼쪽: 헤드라인 + 버튼 */}
          <div className="order-1">
            <h1 id="hero-title">
              {/* key 를 인덱스로 둬야 언어 전환 시 DOM 이 재사용되어 진입 애니메이션 상태가 유지됨 */}
              {h.headline.map((line, i) => (
                <span
                  key={i}
                  data-hero
                  className={`block font-bold tracking-tight leading-[1.15] ${
                    lang === 'ko' ? 'text-[2.1rem] sm:text-5xl lg:whitespace-nowrap lg:text-[2.5rem] xl:text-[3rem]' : 'text-[2rem] sm:text-5xl lg:text-[2.6rem] xl:text-[3rem]'
                  }`}
                >
                  <Highlighted line={line} word={h.highlight} />
                </span>
              ))}
            </h1>
            <div data-hero className="mt-5 flex flex-col items-start gap-3">
              <a href="#about" className="btn-pill">
                {h.cta.about}
              </a>
              <a href="#featured" className="btn-pill">
                {h.cta.work} <IconArrowUpRight width={15} height={15} />
              </a>
            </div>
          </div>

          {/* 오른쪽: 인사 + 소개 */}
          <div className="order-2">
            <p data-hero className="text-muted">
              {h.greeting}
            </p>
            {/* 직함은 한 줄로 유지 (모바일에서는 넘치면 줄바꿈) */}
            <p data-hero className="mt-3 text-lg font-semibold sm:whitespace-nowrap">
              {h.role}
            </p>
            {/* intro 안의 줄바꿈(\n)을 그대로 표시 */}
            <p data-hero className="mt-3 whitespace-pre-line leading-relaxed text-muted">
              {h.intro}
            </p>
            {/* 링크 버튼 + 오른쪽에 재직 상태 (좁으면 다음 줄로) */}
            <div data-hero className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <ul className="flex flex-nowrap gap-2">
                {links.map(({ href, label, Icon }) => (
                  <li key={href}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap pill px-3.5 text-[0.82rem] font-medium text-muted hover:text-ink"
                    >
                      <Icon width={15} height={15} />
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="flex items-center gap-2 text-sm text-muted">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                </span>
                {h.status}
              </p>
            </div>
          </div>
        </div>

        {/* 흩어진 서류 → 모니터 하나: 연필 스케치 */}
        <DeskSketch className="-mx-5 mt-14 md:mx-0 md:mt-16" />
      </div>
    </section>
  );
}
