import { useEffect, useRef, useState } from 'react';
import { animate } from 'animejs';
import { prefersReducedMotion } from '../../hooks/motion';

interface Props {
  value: number;
  prefix?: string;
  suffix?: string;
}

/** 화면에 들어오면 0 → value 로 카운트업. 모션 최소화 시 최종값 즉시 표시 */
export default function CountUp({ value, prefix = '', suffix = '' }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? value : 0));

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) {
      setShown(value);
      return;
    }
    const counter = { v: 0 };
    let anim: ReturnType<typeof animate> | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        anim = animate(counter, {
          v: value,
          duration: 1600,
          ease: 'outExpo',
          onUpdate: () => setShown(Math.round(counter.v)),
        });
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      anim?.pause();
    };
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {/* 스크린리더에는 최종값만 */}
      <span aria-hidden="true">
        {prefix}
        {shown}
        {suffix}
      </span>
      <span className="sr-only">
        {prefix}
        {value}
        {suffix}
      </span>
    </span>
  );
}
