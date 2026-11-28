import { useState } from 'react';
import type { Content } from '../../data/types';

/*
 * Hero 가운데: 큰 타이포 한 줄.
 * 평소엔 문장만 조용히 있고, 밑줄 친 단어를 가리키거나(마우스·키보드 포커스) 누르면(터치)
 * 아래에 실제 사례가 한 줄 나타남.
 */
export default function HeroStatement({ statement }: { statement: Content['hero']['statement'] }) {
  const [active, setActive] = useState<number | null>(null);

  // 키워드마다 전체 순번 부여
  let k = -1;
  const lines = statement.lines.map((line) =>
    line.map((seg) => (seg.note ? { ...seg, idx: ++k } : { ...seg, idx: -1 })),
  );
  const notes = lines.flat().filter((s) => s.idx >= 0);
  const current = active === null ? null : notes.find((n) => n.idx === active);

  return (
    <div className="w-full max-w-[380px]">
      <p className="text-[2.1rem] font-light leading-[1.3] tracking-tight text-muted sm:text-[2.5rem] lg:text-[2.1rem] xl:text-[2.4rem]">
        {lines.map((line, li) => (
          <span key={li} className="block">
            {line.map((seg, si) =>
              seg.idx >= 0 ? (
                <button
                  key={si}
                  type="button"
                  aria-describedby="hero-statement-note"
                  aria-pressed={active === seg.idx}
                  onMouseEnter={() => setActive(seg.idx)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(seg.idx)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive((a) => (a === seg.idx ? null : seg.idx))}
                  className={`cursor-default font-normal text-ink underline decoration-1 underline-offset-[0.22em] transition-[text-decoration-color] duration-300 ${
                    active === seg.idx ? 'decoration-accent' : 'decoration-line-strong decoration-dotted'
                  }`}
                >
                  {seg.t}
                </button>
              ) : (
                <span key={si}>{seg.t}</span>
              ),
            )}
          </span>
        ))}
      </p>

      {/* 사례 한 줄 (높이 고정해서 레이아웃이 흔들리지 않게) */}
      <p id="hero-statement-note" aria-live="polite" className="mt-5 flex min-h-[1.5rem] items-start gap-2 font-mono text-[0.78rem] leading-relaxed">
        {current ? (
          <>
            <span aria-hidden="true" className="text-accent">
              └
            </span>
            <span key={current.idx} className="text-muted motion-safe:animate-[fadeIn_0.3s_ease-out]">
              {current.note}
            </span>
          </>
        ) : (
          <span className="text-faint">{statement.hint}</span>
        )}
      </p>
    </div>
  );
}
