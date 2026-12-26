import { useEffect, useRef, type RefObject } from 'react';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * 페이드 업: 아래에서 살짝 올라오며 나타남 (스크롤 등장에 가장 흔히 쓰이는 방식).
 * 모션 최소화 설정이면 이동 없이 서서히 나타나기만 함.
 */
export function riseIn(els: HTMLElement[], { duration = 700, gap = 90, start = 0 } = {}) {
  const from = prefersReducedMotion() ? { opacity: 0 } : { opacity: 0, transform: 'translateY(30px)' };
  const to = prefersReducedMotion() ? { opacity: 1 } : { opacity: 1, transform: 'none' };
  els.forEach((el, i) => {
    el.style.opacity = '1';
    el.animate([from, to], { duration, delay: start + i * gap, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' });
  });
}

/**
 * 컨테이너 안의 [data-reveal] 요소들이 화면에 들어오면 한 번만 페이드 업.
 * deps 가 바뀌면(예: 언어·필터 변경) 새로 렌더된 요소에도 다시 적용.
 */
export function useReveal<T extends HTMLElement>(deps: unknown[] = []): RefObject<T | null> {
  const ref = useRef<T>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]:not([data-revealed])'));
    if (!targets.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
        if (!visible.length) return;
        visible.forEach((el) => {
          el.dataset.revealed = '';
          io.unobserve(el);
        });
        riseIn(visible);
      },
      // 비율로 두면 아주 큰 화면에서 맨 아래 요소가 영영 안 나타날 수 있어 px 로 고정
      { rootMargin: '0px 0px -110px 0px', threshold: 0.05 },
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return ref;
}
