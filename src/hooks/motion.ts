import { useEffect, useRef, type RefObject } from 'react';
import { animate, stagger } from 'animejs';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * 컨테이너 안의 [data-reveal] 요소들이 화면에 들어오면 한 번만 페이드업.
 * 모션 최소화 설정이면 아무것도 하지 않음 (CSS 에서도 숨기지 않음).
 * deps 가 바뀌면(예: 언어·필터 변경) 새로 렌더된 요소에도 다시 적용.
 */
export function useReveal<T extends HTMLElement>(deps: unknown[] = []): RefObject<T | null> {
  const ref = useRef<T>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;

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
        animate(visible, {
          opacity: [0, 1],
          translateY: [18, 0],
          duration: 700,
          delay: stagger(70),
          ease: 'outCubic',
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return ref;
}
