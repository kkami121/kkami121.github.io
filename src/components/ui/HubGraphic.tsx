import { useEffect, useRef, type ReactNode } from 'react';
import { createTimeline, stagger, svg, utils, type Timeline } from 'animejs';
import type { Lang } from '../../data/types';
import { prefersReducedMotion } from '../../hooks/motion';

/*
 * Hero 가운데 그래픽: 흩어진 업무 → IT 포털 안의 세 시스템 → SSO 한 번.
 *  · 문의(메일·전화·메신저)        → ITSM
 *  · 부서 요구사항(경영관리·인사·Compliance·AI) → 데이터 플랫폼
 *  · 회의실·캘린더·업무 알림         → IT 통합 포털
 * 레인별로 점이 흘러가 시스템이 켜지고, 마지막에 SSO 로 하나로 묶임 (루프).
 * 레인에 마우스를 올리면 루프가 멈추고 그 레인만 강조. 떠나면 처음부터 다시.
 * 모션 최소화 설정에서는 모두 켜진 완성 상태로 정지.
 */

type Src = { key: string; ko: string; en: string };
type Lane = { sources: Src[]; ko: string; en: string; subKo: string; subEn: string; glyph: string };

const LANES: Lane[] = [
  {
    sources: [
      { key: 'mail', ko: '메일', en: 'Email' },
      { key: 'call', ko: '전화', en: 'Calls' },
      { key: 'chat', ko: '메신저', en: 'Chat' },
    ],
    ko: 'ITSM',
    en: 'ITSM',
    subKo: '문의 · 매뉴얼 · FAQ',
    subEn: 'requests · manuals · FAQ',
    glyph: 'inquiry',
  },
  {
    sources: [
      { key: 'pie', ko: '경영관리', en: 'Finance' },
      { key: 'idCard', ko: '인사', en: 'HR' },
      { key: 'shield', ko: 'Compliance', en: 'Compliance' },
      { key: 'brain', ko: 'AI', en: 'AI' },
    ],
    ko: '데이터 플랫폼',
    en: 'Data platforms',
    subKo: '플랫폼 5개 · 운영 콘솔 포함',
    subEn: '5 platforms · admin console incl.',
    glyph: 'data',
  },
  {
    sources: [
      { key: 'room', ko: '회의실', en: 'Rooms' },
      { key: 'calendar', ko: '캘린더', en: 'Calendar' },
      { key: 'bell', ko: '업무 알림', en: 'Alerts' },
    ],
    ko: 'IT 통합 포털',
    en: 'IT portal',
    subKo: '회의실 · 캘린더 · 업무 알림',
    subEn: 'rooms · calendar · alerts',
    glyph: 'portal',
  },
];

/* ── 레이아웃 (viewBox 400×400) ── */
const CHIP = { x: 6, w: 84, h: 26 };
const PORTAL = { x: 166, y: 8, w: 226, h: 380 };
const HEAD_H = 34;
const TILE = { x: PORTAL.x + 14, w: PORTAL.w - 28, h: 100 };
const tileY = (l: number) => PORTAL.y + HEAD_H + 10 + l * 112;
const tileCY = (l: number) => tileY(l) + TILE.h / 2;
/** 칩이 4개인 레인은 간격·높이를 줄여 같은 높이 안에 배치 */
const chipH = (l: number) => (LANES[l].sources.length > 3 ? 23 : CHIP.h);
const chipY = (l: number, s: number) => {
  const n = LANES[l].sources.length;
  const gap = n > 3 ? 27 : 34;
  return tileCY(l) - (gap * (n - 1) + chipH(l)) / 2 + s * gap;
};

/* 작은 선 아이콘 (16×16, x/y 는 왼쪽 위) */
function Glyph({ kind, x, y, size = 16 }: { kind: string; x: number; y: number; size?: number }) {
  const k = size / 16;
  // 작게 그려도 선 굵기는 다른 아이콘과 비슷하게 유지
  const c = { fill: 'none', stroke: 'currentColor', strokeWidth: Math.min(1.3 / k, 2.2), strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const g: Record<string, ReactNode> = {
    mail: (
      <>
        <rect x={0} y={2} width={16} height={12} rx={2} {...c} />
        <path d="M0.5 3.5 8 9l7.5-5.5" {...c} />
      </>
    ),
    call: <path d="M3 1h3l1.5 4-2 1.5a9 9 0 0 0 4 4l1.5-2 4 1.5v3a1.5 1.5 0 0 1-1.5 1.5A13.5 13.5 0 0 1 1.5 2.5 1.5 1.5 0 0 1 3 1Z" {...c} />,
    chat: (
      <>
        <path d="M1 2h14v9H6l-4 3v-3H1Z" {...c} />
        <path d="M4.5 6.5h7" {...c} />
      </>
    ),
    sheet: (
      <>
        <rect x={0} y={0} width={16} height={16} rx={2} {...c} />
        <path d="M0 5.5h16M0 10.5h16M5.5 0v16" {...c} />
      </>
    ),
    room: (
      <>
        <rect x={2} y={1} width={12} height={14} rx={1} {...c} />
        <circle cx={10.5} cy={8.5} r={0.8} fill="currentColor" />
      </>
    ),
    calendar: (
      <>
        <rect x={1} y={2} width={14} height={13} rx={2} {...c} />
        <path d="M1 6h14M5 0.5v3M11 0.5v3" {...c} />
      </>
    ),
    // 일정 시각이 붙은 캘린더 (MS 캘린더용, 포털 캘린더와 구분)
    calClock: (
      <>
        <path d="M8 15H2.5A1.5 1.5 0 0 1 1 13.5v-10A1.5 1.5 0 0 1 2.5 2h11A1.5 1.5 0 0 1 15 3.5V7" {...c} />
        <path d="M1 6h14M5 0.5v3M11 0.5v3" {...c} />
        <circle cx={12} cy={12} r={3.5} {...c} />
        <path d="M12 10.3V12l1.1 0.8" {...c} />
      </>
    ),
    bell: (
      <>
        <path d="M3.5 11.5V7a4.5 4.5 0 0 1 9 0v4.5l1.5 1.5H2Z" {...c} />
        <path d="M6.5 15h3" {...c} />
      </>
    ),
    // 여러 기능을 담은 포털 (2×2 타일)
    portal: (
      <>
        <rect x={1} y={1} width={6} height={6} rx={1.5} {...c} />
        <rect x={9} y={1} width={6} height={6} rx={1.5} {...c} />
        <rect x={1} y={9} width={6} height={6} rx={1.5} {...c} />
        <rect x={9} y={9} width={6} height={6} rx={1.5} {...c} />
      </>
    ),
    inquiry: (
      <>
        <path d="M1 2h14v9H6l-4 3v-3H1Z" {...c} />
        <path d="M4.5 5.5h7M4.5 8h4" {...c} />
      </>
    ),
    data: <path d="M1 15h14M3 12V8M7 12V3M11 12V6M15 12v-2" {...c} />,
    sync: (
      <>
        <path d="M2.5 6.5A6 6 0 0 1 13 4M13.5 9.5A6 6 0 0 1 3 12" {...c} />
        <path d="M13 1v3h-3M3 15v-3h3" {...c} />
      </>
    ),
    lock: (
      <>
        <rect x={2} y={7} width={12} height={8} rx={2} {...c} />
        <path d="M5 7V5a3 3 0 0 1 6 0v2" {...c} />
      </>
    ),
  };
  // Lucide 아이콘(24×24 격자, ISC License © Lucide Contributors) — 16 격자로 줄이고 선 굵기는 맞춤
  const l = { ...c, strokeWidth: c.strokeWidth * 1.5 };
  const lucide: Record<string, ReactNode> = {
    pie: (
      <>
        <path d="M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z" {...l} />
        <path d="M21.21 15.89A10 10 0 1 1 8 2.83" {...l} />
      </>
    ),
    idCard: (
      <>
        <path d="M16 10h2M16 14h2M6.17 15a3 3 0 0 1 5.66 0" {...l} />
        <circle cx={9} cy={11} r={2} {...l} />
        <rect x={2} y={5} width={20} height={14} rx={2} {...l} />
      </>
    ),
    shield: (
      <>
        <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" {...l} />
        <path d="m9 12 2 2 4-4" {...l} />
      </>
    ),
    brain: (
      <>
        <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" {...l} />
        <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" {...l} />
        <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" {...l} />
      </>
    ),
  };
  const body = kind in lucide ? <g transform="scale(0.6667)">{lucide[kind]}</g> : g[kind];
  return <g transform={`translate(${x} ${y})${k === 1 ? '' : ` scale(${k})`}`}>{body}</g>;
}

export default function HubGraphic({ lang }: { lang: Lang }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const q = <T extends Element>(sel: string) => [...root.querySelectorAll<T>(sel)];
    const lanes = q<SVGGElement>('[data-lane]');
    const lit = q<SVGGElement>('[data-lit]');
    const sso = q<SVGGElement>('[data-sso]');

    if (prefersReducedMotion()) {
      [...lit, ...sso].forEach((el) => (el.style.opacity = '1'));
      return;
    }

    let tl: Timeline | null = null;

    const build = () => {
      tl?.revert();
      utils.set([...lit, ...sso], { opacity: 0 });
      const t = createTimeline({ loop: true, defaults: { ease: 'outCubic' } });
      LANES.forEach((_, l) => {
        const srcs = q<SVGGElement>(`[data-src="${l}"]`);
        const dots = q<SVGCircleElement>(`[data-dot="${l}"]`);
        const paths = q<SVGPathElement>(`[data-flow="${l}"]`);
        t.add(srcs, { opacity: [0.5, 1], duration: 200, delay: stagger(70) });
        dots.forEach((d, s) => {
          t.add(d, { opacity: [0, 1], duration: 60 }, s === 0 ? '<<+=120' : '<<+=110')
            .add(d, { ...svg.createMotionPath(paths[s]), duration: 620, ease: 'inOutSine' }, '<<')
            .add(d, { opacity: 0, duration: 80 }, '<<+=560');
        });
        t.add(lit[l], { opacity: [0, 1], scale: [0.97, 1], duration: 380 }, '-=40')
          .add(srcs, { opacity: 0.5, duration: 300 }, '<<');
      });
      t.add(sso, { opacity: [0, 1], duration: 450 }, '+=150')
        .add([...lit, ...sso], { opacity: 0, duration: 500, delay: 2600 });
      tl = t;
    };
    build();

    // 레인 호버: 루프 멈추고 해당 레인만 강조
    const enter = (l: number) => () => {
      tl?.pause();
      lanes.forEach((g, i) => {
        g.style.transition = 'opacity .3s';
        g.style.opacity = i === l ? '1' : '0.3';
      });
      lit.forEach((el, i) => (el.style.opacity = i === l ? '1' : '0'));
      q<SVGGElement>('[data-src]').forEach((el) => (el.style.opacity = el.dataset.src === String(l) ? '1' : '0.5'));
      q<SVGCircleElement>('[data-dot]').forEach((el) => (el.style.opacity = '0'));
      sso.forEach((el) => (el.style.opacity = '1'));
    };
    const leave = () => {
      lanes.forEach((g) => (g.style.opacity = '1'));
      build();
    };
    const handlers = lanes.map((g, l) => {
      const h = enter(l);
      g.addEventListener('mouseenter', h);
      g.addEventListener('mouseleave', leave);
      return h;
    });

    return () => {
      lanes.forEach((g, l) => {
        g.removeEventListener('mouseenter', handlers[l]);
        g.removeEventListener('mouseleave', leave);
      });
      tl?.revert();
    };
  }, []);

  const ko = lang === 'ko';
  const label = ko
    ? '메일·전화·메신저 문의는 ITSM으로, 경영관리·인사·Compliance·AI 요구사항은 데이터 플랫폼으로, 회의실·캘린더·업무 알림은 IT 통합 포털로 모이고, 세 시스템이 IT 포털의 SSO 한 번으로 묶이는 그림'
    : 'Requests from email, calls and chat flow into ITSM, finance, HR, compliance and AI needs into data platforms, and rooms, calendar and work alerts into the integrated IT portal — all three behind one SSO login';

  return (
    <svg ref={ref} viewBox="0 0 400 400" role="img" aria-label={label} className="h-auto w-full max-w-[420px]">
      {/* ── IT 포털 ── */}
      <rect x={PORTAL.x} y={PORTAL.y} width={PORTAL.w} height={PORTAL.h} rx={18} fill="var(--surface)" stroke="var(--line-strong)" />
      <line x1={PORTAL.x} x2={PORTAL.x + PORTAL.w} y1={PORTAL.y + HEAD_H} y2={PORTAL.y + HEAD_H} stroke="var(--line)" />
      <text x={PORTAL.x + 16} y={PORTAL.y + 21.5} fontSize="10" fontWeight="600" fill="var(--ink)">
        {ko ? 'IT 포털' : 'IT Portal'}
      </text>
      {/* SSO 배지: 꺼진 상태 + 켜진 상태 */}
      <g style={{ color: 'var(--faint)' }}>
        <rect x={PORTAL.x + PORTAL.w - 110} y={PORTAL.y + 8} width={98} height={18} rx={9} fill="var(--card)" stroke="var(--line)" />
        <Glyph kind="lock" x={PORTAL.x + PORTAL.w - 101} y={PORTAL.y + 12.5} size={8} />
        <text x={PORTAL.x + PORTAL.w - 88} y={PORTAL.y + 20} fontSize="7.5" fill="var(--faint)" fontFamily="var(--font-mono)">
          SSO · ONE LOGIN
        </text>
      </g>
      <g data-sso opacity={0} style={{ color: 'var(--accent)' }}>
        <rect x={PORTAL.x + PORTAL.w - 110} y={PORTAL.y + 8} width={98} height={18} rx={9} fill="var(--accent-soft)" stroke="var(--accent)" />
        <Glyph kind="lock" x={PORTAL.x + PORTAL.w - 101} y={PORTAL.y + 12.5} size={8} />
        <text x={PORTAL.x + PORTAL.w - 88} y={PORTAL.y + 20} fontSize="7.5" fontWeight="600" fill="var(--ink)" fontFamily="var(--font-mono)">
          SSO · ONE LOGIN
        </text>
      </g>

      {/* ── 레인 ── */}
      {LANES.map((lane, l) => {
        const ty = tileY(l);
        const cy = tileCY(l);
        return (
          <g key={l} data-lane style={{ cursor: 'default' }}>
            {/* 호버 영역 */}
            <rect x={0} y={ty - 6} width={400} height={TILE.h + 12} fill="transparent" />

            {lane.sources.map((_, i) => {
              const y = chipY(l, i);
              return (
                <path
                  key={`f${i}`}
                  data-flow={l}
                  d={`M${CHIP.x + CHIP.w} ${y + chipH(l) / 2} C${CHIP.x + CHIP.w + 40} ${y + chipH(l) / 2} ${TILE.x - 50} ${cy} ${TILE.x - 1} ${cy}`}
                  fill="none"
                  stroke="var(--line-strong)"
                  strokeDasharray="3 4"
                />
              );
            })}

            {lane.sources.map((s, i) => {
              const y = chipY(l, i);
              return (
                <g key={`s${i}`} data-src={l} opacity={0.5} style={{ color: 'var(--muted)' }}>
                  <rect x={CHIP.x} y={y} width={CHIP.w} height={chipH(l)} rx={9} fill="var(--card)" stroke="var(--line-strong)" />
                  <Glyph kind={s.key} x={CHIP.x + 9} y={y + (chipH(l) - 16) / 2} />
                  <text x={CHIP.x + 31} y={y + chipH(l) / 2 + 4} fontSize="9" fill="var(--muted)">
                    {s[lang]}
                  </text>
                </g>
              );
            })}

            {/* 시스템 타일: 꺼진 상태 */}
            <g style={{ color: 'var(--faint)' }}>
              <rect x={TILE.x} y={ty} width={TILE.w} height={TILE.h} rx={14} fill="var(--card)" stroke="var(--line)" />
              <Glyph kind={lane.glyph} x={TILE.x + 14} y={ty + 16} />
              <text x={TILE.x + 14} y={ty + 56} fontSize="13" fontWeight="600" fill="var(--faint)">
                {lane[lang]}
              </text>
              <text x={TILE.x + 14} y={ty + 76} fontSize="8.5" fill="var(--faint)" fontFamily="var(--font-mono)">
                {ko ? lane.subKo : lane.subEn}
              </text>
            </g>
            {/* 시스템 타일: 켜진 상태 */}
            <g data-lit opacity={0} style={{ color: 'var(--accent)', transformBox: 'fill-box', transformOrigin: 'center' }}>
              <rect x={TILE.x} y={ty} width={TILE.w} height={TILE.h} rx={14} fill="var(--accent-soft)" stroke="var(--accent)" />
              <Glyph kind={lane.glyph} x={TILE.x + 14} y={ty + 16} />
              <circle cx={TILE.x + TILE.w - 16} cy={ty + 16} r={3.5} fill="var(--accent)" />
              <text x={TILE.x + 14} y={ty + 56} fontSize="13" fontWeight="600" fill="var(--ink)">
                {lane[lang]}
              </text>
              <text x={TILE.x + 14} y={ty + 76} fontSize="8.5" fill="var(--muted)" fontFamily="var(--font-mono)">
                {ko ? lane.subKo : lane.subEn}
              </text>
            </g>

            {/* 흐르는 점 */}
            {lane.sources.map((_, i) => (
              <circle key={`d${i}`} data-dot={l} cx={0} cy={0} r={3.5} fill="var(--accent)" opacity={0} />
            ))}
          </g>
        );
      })}
    </svg>
  );
}
