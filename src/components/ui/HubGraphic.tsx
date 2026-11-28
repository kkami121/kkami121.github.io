import { useEffect, useRef, type ReactNode } from 'react';
import { createTimeline, svg } from 'animejs';
import type { Lang } from '../../data/types';
import { prefersReducedMotion } from '../../hooks/motion';

/*
 * Hero 가운데 그래픽: "흩어진 업무를, 하나의 시스템으로."
 * 왼쪽의 메일·엑셀·전화·종이(흩어진 채널)에서 점이 날아와
 * 오른쪽 포털 안의 모듈 타일(문의·매뉴얼·회의실·캘린더·알림·데이터)이 차례로 켜짐.
 * 모션 최소화 설정에서는 모든 타일이 켜진 완성 상태로 정지.
 */

const SOURCES = [
  { key: 'mail', label: 'MAIL', y: 62 },
  { key: 'excel', label: 'EXCEL', y: 142 },
  { key: 'call', label: 'CALL', y: 222 },
  { key: 'paper', label: 'PAPER', y: 302 },
] as const;

const TILES: { key: string; ko: string; en: string }[] = [
  { key: 'inquiry', ko: '문의', en: 'Requests' },
  { key: 'manual', ko: '매뉴얼', en: 'Manuals' },
  { key: 'room', ko: '회의실', en: 'Rooms' },
  { key: 'calendar', ko: '캘린더', en: 'Calendar' },
  { key: 'alert', ko: '알림', en: 'Alerts' },
  { key: 'data', ko: '데이터', en: 'Data' },
];

// 포털 창 위치
const PX = 148;
const PY = 40;
const PW = 238;
const PH = 320;
const ENTRY = { x: PX, y: PY + PH / 2 }; // 채널이 모이는 지점

const tilePos = (i: number) => ({ x: PX + 14 + (i % 2) * 108, y: PY + 52 + Math.floor(i / 2) * 82 });

/* 작은 선 아이콘들 (16×16 기준, x/y 는 왼쪽 위) */
function Glyph({ kind, x, y }: { kind: string; x: number; y: number }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const g: Record<string, ReactNode> = {
    mail: (
      <>
        <rect x={0} y={2} width={16} height={12} rx={2} {...common} />
        <path d="M0.5 3.5 8 9l7.5-5.5" {...common} />
      </>
    ),
    excel: (
      <>
        <rect x={0} y={0} width={16} height={16} rx={2} {...common} />
        <path d="M0 5.5h16M0 10.5h16M5.5 0v16M10.5 0v16" {...common} />
      </>
    ),
    call: <path d="M3 1h3l1.5 4-2 1.5a9 9 0 0 0 4 4l1.5-2 4 1.5v3a1.5 1.5 0 0 1-1.5 1.5A13.5 13.5 0 0 1 1.5 2.5 1.5 1.5 0 0 1 3 1Z" {...common} />,
    paper: (
      <>
        <path d="M3 0h7l4 4v12H3Z" {...common} />
        <path d="M10 0v4h4M5.5 8h6M5.5 11h6" {...common} />
      </>
    ),
    inquiry: (
      <>
        <path d="M1 2h14v9H6l-4 3v-3H1Z" {...common} />
        <path d="M4.5 6.5h7" {...common} />
      </>
    ),
    manual: (
      <>
        <path d="M2 1h9l3 3v11H2Z" {...common} />
        <path d="M5 6h6M5 9h6M5 12h4" {...common} />
      </>
    ),
    room: (
      <>
        <rect x={2} y={1} width={12} height={14} rx={1} {...common} />
        <circle cx={10.5} cy={8.5} r={0.8} fill="currentColor" />
      </>
    ),
    calendar: (
      <>
        <rect x={1} y={2} width={14} height={13} rx={2} {...common} />
        <path d="M1 6h14M5 0.5v3M11 0.5v3" {...common} />
        <circle cx={5} cy={10} r={0.9} fill="currentColor" />
        <circle cx={8} cy={10} r={0.9} fill="currentColor" />
      </>
    ),
    alert: (
      <>
        <path d="M3 12h10l-1.5-2V7a3.5 3.5 0 0 0-7 0v3Z" {...common} />
        <path d="M6.5 14a1.5 1.5 0 0 0 3 0" {...common} />
      </>
    ),
    data: <path d="M1 15h14M3 12V8M7 12V3M11 12V6M15 12v-2" {...common} />,
  };
  return <g transform={`translate(${x} ${y})`}>{g[kind]}</g>;
}

export default function HubGraphic({ lang }: { lang: Lang }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const lit = root.querySelectorAll<SVGGElement>('[data-lit]');
    const sso = root.querySelector<SVGGElement>('[data-sso]')!;

    if (prefersReducedMotion()) {
      lit.forEach((el) => (el.style.opacity = '1'));
      sso.style.opacity = '1';
      return;
    }

    const paths = root.querySelectorAll<SVGPathElement>('[data-flow]');
    const dots = root.querySelectorAll<SVGCircleElement>('[data-dot]');
    const srcs = root.querySelectorAll<SVGGElement>('[data-src]');
    sso.style.opacity = '0';

    const tl = createTimeline({ loop: true, defaults: { ease: 'outCubic' } });
    TILES.forEach((_, i) => {
      const s = i % SOURCES.length;
      tl.add(srcs[s], { opacity: [0.55, 1], duration: 160 })
        .add(dots[s], { opacity: [0, 1], duration: 60 })
        .add(dots[s], { ...svg.createMotionPath(paths[s]), duration: 560, ease: 'inOutSine' })
        .add(dots[s], { opacity: 0, duration: 60 })
        .add(lit[i], { opacity: [0, 1], scale: [0.96, 1], duration: 360 }, '-=60')
        .add(srcs[s], { opacity: 0.55, duration: 200 }, '-=300');
    });
    tl.add(sso, { opacity: [0, 1], translateY: [6, 0], duration: 500 })
      .add([...lit, sso], { opacity: 0, duration: 500, delay: 2200 });

    return () => {
      tl.revert();
    };
  }, []);

  const label =
    lang === 'ko'
      ? '메일·엑셀·전화·종이로 흩어진 업무가 문의·매뉴얼·회의실·캘린더·알림·데이터를 담은 하나의 포털로 모이는 그림'
      : 'Work scattered across email, spreadsheets, calls and paper flowing into one portal with requests, manuals, rooms, calendar, alerts and data';

  return (
    <svg ref={ref} viewBox="0 0 400 400" role="img" aria-label={label} className="h-auto w-full max-w-[420px]">
      {/* 흩어진 채널 → 포털 입구 곡선 */}
      {SOURCES.map((s) => (
        <path
          key={s.key}
          data-flow
          d={`M74,${s.y + 18} C112,${s.y + 18} 112,${ENTRY.y} ${ENTRY.x - 2},${ENTRY.y}`}
          fill="none"
          stroke="var(--line-strong)"
          strokeDasharray="3 4"
        />
      ))}

      {/* 채널 칩 */}
      {SOURCES.map((s) => (
        <g key={s.key} data-src opacity={0.55} style={{ color: 'var(--muted)' }}>
          <rect x={10} y={s.y} width={64} height={36} rx={12} fill="var(--card)" stroke="var(--line-strong)" />
          <Glyph kind={s.key} x={20} y={s.y + 10} />
          <text x={42} y={s.y + 22} fontSize="7.5" fill="var(--faint)" fontFamily="var(--font-mono)">
            {s.label}
          </text>
        </g>
      ))}

      {/* 포털 창 */}
      <rect x={PX} y={PY} width={PW} height={PH} rx={18} fill="var(--surface)" stroke="var(--line-strong)" />
      <circle cx={PX + 18} cy={PY + 18} r={3.5} fill="var(--line-strong)" />
      <circle cx={PX + 30} cy={PY + 18} r={3.5} fill="var(--line-strong)" />
      <circle cx={PX + 42} cy={PY + 18} r={3.5} fill="var(--line-strong)" />
      <rect x={PX + 110} y={PY + 10} width={114} height={16} rx={8} fill="var(--card)" />
      <text x={PX + 167} y={PY + 21} textAnchor="middle" fontSize="7.5" fill="var(--faint)" fontFamily="var(--font-mono)">
        portal
      </text>
      <line x1={PX} x2={PX + PW} y1={PY + 36} y2={PY + 36} stroke="var(--line)" />
      <circle cx={ENTRY.x} cy={ENTRY.y} r={3} fill="var(--line-strong)" />

      {/* 모듈 타일 */}
      {TILES.map((tile, i) => {
        const { x, y } = tilePos(i);
        return (
          <g key={tile.key}>
            {/* 기본(꺼진) 상태 */}
            <g style={{ color: 'var(--faint)' }}>
              <rect x={x} y={y} width={102} height={72} rx={12} fill="var(--card)" stroke="var(--line)" />
              <Glyph kind={tile.key} x={x + 12} y={y + 12} />
              <text x={x + 12} y={y + 46} fontSize="10" fill="var(--faint)">
                {tile[lang]}
              </text>
              <rect x={x + 12} y={y + 54} width={[46, 38, 52, 30, 42, 56][i]} height={4} rx={2} fill="var(--line-strong)" />
            </g>
            {/* 켜진 상태 (애니메이션 대상) */}
            <g data-lit opacity={0} style={{ color: 'var(--accent)', transformBox: 'fill-box', transformOrigin: 'center' }}>
              <rect x={x} y={y} width={102} height={72} rx={12} fill="var(--accent-soft)" stroke="var(--accent)" />
              <Glyph kind={tile.key} x={x + 12} y={y + 12} />
              <text x={x + 12} y={y + 46} fontSize="10" fontWeight="600" fill="var(--ink)">
                {tile[lang]}
              </text>
              <rect x={x + 12} y={y + 54} width={[46, 38, 52, 30, 42, 56][i]} height={4} rx={2} fill="var(--accent)" />
              <circle cx={x + 88} cy={y + 14} r={3} fill="var(--accent)" />
            </g>
          </g>
        );
      })}

      {/* 이동하는 점 */}
      {SOURCES.map((s) => (
        <circle key={s.key} data-dot cx={0} cy={0} r={4} fill="var(--accent)" opacity={0} />
      ))}

      {/* 마지막: 한 번 로그인 */}
      <g data-sso>
        <rect x={PX + 44} y={PY + PH - 4} width={150} height={28} rx={14} fill="var(--card)" stroke="var(--line-strong)" />
        <circle cx={PX + 60} cy={PY + PH + 10} r={3.5} fill="var(--accent)" />
        <text x={PX + 72} y={PY + PH + 14} fontSize="8.5" fill="var(--ink)" fontFamily="var(--font-mono)">
          SSO · ONE LOGIN
        </text>
      </g>
    </svg>
  );
}
