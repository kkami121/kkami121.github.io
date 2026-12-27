import { useEffect, useRef, useState } from 'react';
import type { Lang, ScreenKey } from '../../data/types';
import { prefersReducedMotion } from '../../hooks/motion';
import ScreenMockup, { SCREEN_CAPTIONS } from './ScreenMockup';
import { IconChevronLeft, IconChevronRight } from '../ui/Icons';

interface Props {
  screens: ScreenKey[];
  lang: Lang;
  /** screens[i] 아래에 함께 보여줄 두 번째 화면 (같은 순서) */
  below?: ScreenKey[];
  /** 자동 넘김 간격(ms) */
  interval?: number;
}

/**
 * 화면 목업을 겹쳐 두고 크로스페이드로 넘김.
 * 마우스를 올리거나 포커스가 있으면 멈추고, 모션 최소화 설정이면 자동 넘김 없음.
 */
export default function ScreenCarousel({ screens, lang, below, interval = 7000 }: Props) {
  const caption = (i: number) => {
    const b = below?.[i];
    return b ? `${SCREEN_CAPTIONS[screens[i]][lang]} / ${SCREEN_CAPTIONS[b][lang]}` : SCREEN_CAPTIONS[screens[i]][lang];
  };
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  // 화면에 들어왔을 때 비로소 그리기 시작
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setInView(true);
        io.disconnect();
      },
      { threshold: 0.4 },
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || paused || screens.length < 2 || prefersReducedMotion()) return;
    const id = window.setInterval(() => setIdx((i) => (i + 1) % screens.length), interval);
    return () => window.clearInterval(id);
  }, [inView, paused, screens.length, interval]);

  return (
    <div
      ref={ref}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative">
        {screens.map((s, i) => (
          <div
            key={s}
            className={`transition-opacity duration-700 ${i === 0 ? 'relative' : 'absolute inset-0'} ${i === idx ? 'opacity-100' : 'opacity-0'}`}
            aria-hidden={i !== idx}
          >
            <ScreenMockup kind={s} lang={lang} active={inView && i === idx} pending={!inView} decorative={i !== idx} sketch />
            {below?.[i] && (
              <ScreenMockup kind={below[i]} lang={lang} active={inView && i === idx} pending={!inView} decorative={i !== idx} sketch sketchDelay={350} className="mt-3" />
            )}
          </div>
        ))}

        {/* 좌우 화살표: 목업 바깥, 카드 테두리와의 여백 안 세로 가운데 (카드 좌우 여백 px-8 / md:px-9 기준) */}
        {screens.length > 1 &&
          ([
            { dir: -1, label: lang === 'ko' ? '이전 화면' : 'Previous screen', Icon: IconChevronLeft, pos: '-left-7 md:-left-[30px]' },
            { dir: 1, label: lang === 'ko' ? '다음 화면' : 'Next screen', Icon: IconChevronRight, pos: '-right-7 md:-right-[30px]' },
          ] as const).map(({ dir, label, Icon, pos }) => (
            <button
              key={dir}
              type="button"
              onClick={() => setIdx((i) => (i + dir + screens.length) % screens.length)}
              aria-label={label}
              className={`absolute top-1/2 ${pos} z-10 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong bg-surface text-muted transition-colors hover:border-ink hover:text-ink`}
            >
              <Icon width={13} height={13} />
            </button>
          ))}
      </div>

      {screens.length > 1 && (
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="truncate text-xs text-muted" aria-live="polite">
            {caption(idx)}
          </p>
          <div className="flex shrink-0 gap-1.5">
            {screens.map((s, i) => (
              <button
                key={s}
                type="button"
                onClick={() => setIdx(i)}
                aria-label={caption(i)}
                aria-pressed={i === idx}
                className="flex h-6 min-w-6 items-center justify-center"
              >
                <span className={`block h-1.5 rounded-full transition-all ${i === idx ? 'w-5 bg-ink' : 'w-1.5 bg-line-strong hover:bg-faint'}`} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
