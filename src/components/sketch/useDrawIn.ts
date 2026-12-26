import { useLayoutEffect, type RefObject } from 'react';

const PEN = 320; // 선 하나를 긋는 시간(ms)

/**
 * 그림이 화면에 들어오면 왼쪽 → 오른쪽으로 펜으로 그리듯 재생 (한 번).
 * 요소의 가로 위치가 곧 시작 시각: [data-pen] 선은 그어지고, 면·글자·점선은 펜이 지나간 뒤 나타남.
 * 화면이 움직이지 않는 효과라 모션 최소화 설정에서도 재생. 끝나면 원래 SVG 상태로 돌아감.
 */
export function useDrawIn(ref: RefObject<SVGSVGElement | null>, deps: unknown[], sweep = 800) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let anims: Animation[] = [];
    root.style.opacity = '0'; // 그리기 전 완성본이 보이지 않게

    const draw = () => {
      // 모달은 열린 뒤에야 위치를 잴 수 있으므로 화면에 들어온 시점에 계산
      const box = root.getBoundingClientRect();
      const els = [...root.querySelectorAll<SVGElement>('path, rect, text, line, circle')].filter((el) => !el.closest('defs'));
      const starts = els.map((el) => Math.max(0, (el.getBoundingClientRect().left - box.left) / box.width) * sweep);
      anims = els.map((el, i) => {
        const pen = el instanceof SVGPathElement && el.hasAttribute('data-pen') && !el.getAttribute('stroke-dasharray');
        const len = pen ? el.getTotalLength() : 0;
        const frames: Keyframe[] = pen
          ? [
              { opacity: 0, strokeDasharray: `${len} ${len}`, strokeDashoffset: len },
              { opacity: 1, offset: 0.05 },
              { opacity: 1, strokeDasharray: `${len} ${len}`, strokeDashoffset: 0 },
            ]
          : [{ opacity: 0 }, { opacity: el.getAttribute('opacity') ?? 1 }];
        return el.animate(frames, {
          duration: pen ? PEN : 220,
          delay: starts[i] + (pen ? 0 : 140),
          easing: 'ease-out',
          fill: 'backwards',
        });
      });
      root.style.opacity = '';
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        draw();
      },
      { threshold: 0.25 },
    );
    io.observe(root);
    return () => {
      io.disconnect();
      anims.forEach((a) => a.cancel());
      root.style.opacity = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
