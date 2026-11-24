import { useEffect, useRef } from 'react';
import { createTimeline, svg } from 'animejs';
import { prefersReducedMotion } from '../../hooks/motion';

/*
 * Hero 가운데 그래픽: 엑셀 시트의 행이 하나씩 시스템 화면으로 옮겨지는 추상 애니메이션.
 * 모션 최소화 설정에서는 완성된 상태로 정지.
 */
const SHEET_ROWS = 6;
const SYS_ROWS = 4;

export default function SystemGraphic({ label }: { label: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;

    const hl = root.querySelectorAll<SVGRectElement>('[data-hl]');
    const rows = root.querySelectorAll<SVGGElement>('[data-sys-row]');
    const dot = root.querySelector<SVGCircleElement>('[data-dot]')!;
    const path = root.querySelector<SVGPathElement>('[data-path]')!;
    const kpi = root.querySelector<SVGGElement>('[data-kpi]')!;

    rows.forEach((r) => (r.style.opacity = '0'));
    kpi.style.opacity = '0';

    const tl = createTimeline({ loop: true, defaults: { ease: 'outCubic' } });
    for (let i = 0; i < SYS_ROWS; i++) {
      tl.add(hl[i], { opacity: [0, 1], duration: 260 })
        .add(dot, { opacity: [0, 1], duration: 80 })
        .add(dot, { ...svg.createMotionPath(path), duration: 650, ease: 'inOutSine' })
        .add(dot, { opacity: 0, duration: 80 })
        .add(rows[i], { opacity: [0, 1], translateX: [-10, 0], duration: 380 }, '-=120')
        .add(hl[i], { opacity: 0, duration: 220 }, '-=200');
    }
    tl.add(kpi, { opacity: [0, 1], translateY: [6, 0], duration: 500 })
      .add([...rows, kpi], { opacity: 0, duration: 500, delay: 2200 });

    return () => {
      tl.revert();
    };
  }, []);

  const sheetX = 18;
  const sheetY = 28;
  const rowY = (i: number) => sheetY + 46 + i * 22;
  const sysX = 138;
  const sysY = 176;
  const sysRowY = (i: number) => sysY + 44 + i * 30;

  return (
    <svg ref={ref} viewBox="0 0 400 400" role="img" aria-label={label} className="h-auto w-full max-w-[420px]">
      {/* 시트 */}
      <g>
        <rect x={sheetX} y={sheetY} width={232} height={186} rx={14} fill="var(--card)" stroke="var(--line-strong)" />
        <text x={sheetX + 16} y={sheetY + 22} fontSize="10" fill="var(--faint)" fontFamily="var(--font-mono)">
          report_final_v3.xlsx
        </text>
        {/* 열 머리 */}
        {['A', 'B', 'C', 'D'].map((c, i) => (
          <text key={c} x={sheetX + 34 + i * 50} y={sheetY + 40} fontSize="8" fill="var(--faint)" fontFamily="var(--font-mono)">
            {c}
          </text>
        ))}
        {Array.from({ length: SHEET_ROWS }).map((_, i) => (
          <g key={i}>
            <rect data-hl x={sheetX + 8} y={rowY(i) - 2} width={216} height={20} rx={4} fill="var(--accent-soft)" opacity={0} />
            <text x={sheetX + 14} y={rowY(i) + 11} fontSize="8" fill="var(--faint)" fontFamily="var(--font-mono)">
              {i + 1}
            </text>
            {[0, 1, 2, 3].map((c) => (
              <rect
                key={c}
                x={sheetX + 30 + c * 50}
                y={rowY(i) + 5}
                width={[34, 26, 40, 20][(i + c) % 4]}
                height={6}
                rx={3}
                fill="var(--line-strong)"
              />
            ))}
            <line x1={sheetX + 8} x2={sheetX + 224} y1={rowY(i) + 19} y2={rowY(i) + 19} stroke="var(--line)" />
          </g>
        ))}
      </g>

      {/* 연결 경로 */}
      <path
        data-path
        d={`M${sheetX + 226},${rowY(1) + 8} C330,${rowY(1) + 8} 340,${sysY - 30} 330,${sysY + 30}`}
        fill="none"
        stroke="var(--line-strong)"
        strokeDasharray="3 4"
      />
      <circle data-dot cx={0} cy={0} r={4} fill="var(--accent)" opacity={0} />

      {/* 시스템 화면 */}
      <g>
        <rect x={sysX} y={sysY} width={246} height={206} rx={16} fill="var(--surface)" stroke="var(--line-strong)" />
        <circle cx={sysX + 18} cy={sysY + 18} r={3.5} fill="var(--line-strong)" />
        <circle cx={sysX + 30} cy={sysY + 18} r={3.5} fill="var(--line-strong)" />
        <circle cx={sysX + 42} cy={sysY + 18} r={3.5} fill="var(--line-strong)" />
        <rect x={sysX + 150} y={sysY + 11} width={80} height={14} rx={7} fill="var(--card)" />
        <line x1={sysX} x2={sysX + 246} y1={sysY + 32} y2={sysY + 32} stroke="var(--line)" />
        {Array.from({ length: SYS_ROWS }).map((_, i) => (
          <g key={i} data-sys-row>
            <circle cx={sysX + 22} cy={sysRowY(i) + 8} r={7} fill="var(--card)" stroke="var(--line-strong)" />
            <rect x={sysX + 38} y={sysRowY(i) + 2} width={[92, 70, 84, 60][i]} height={6} rx={3} fill="var(--ink)" opacity={0.75} />
            <rect x={sysX + 38} y={sysRowY(i) + 12} width={[56, 64, 40, 50][i]} height={5} rx={2.5} fill="var(--line-strong)" />
            <rect
              x={sysX + 172}
              y={sysRowY(i) + 1}
              width={56}
              height={16}
              rx={8}
              fill={i < 3 ? 'var(--accent-soft)' : 'var(--card)'}
              stroke={i < 3 ? 'var(--accent)' : 'var(--line-strong)'}
              strokeWidth={0.8}
            />
            <text x={sysX + 200} y={sysRowY(i) + 12} textAnchor="middle" fontSize="7.5" fill={i < 3 ? 'var(--accent-strong)' : 'var(--faint)'} fontFamily="var(--font-mono)">
              {i < 3 ? 'DONE' : 'REVIEW'}
            </text>
          </g>
        ))}
      </g>

      {/* 결과 배지 */}
      <g data-kpi>
        <rect x={20} y={306} width={104} height={56} rx={14} fill="var(--card)" stroke="var(--line-strong)" />
        <text x={34} y={328} fontSize="8" fill="var(--faint)" fontFamily="var(--font-mono)">
          EXCEL WORK
        </text>
        <text x={34} y={352} fontSize="20" fontWeight="600" fill="var(--ink)" fontFamily="var(--font-mono)">
          −90<tspan fill="var(--accent)">%</tspan>
        </text>
      </g>
    </svg>
  );
}
