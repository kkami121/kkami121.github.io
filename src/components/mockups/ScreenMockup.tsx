import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { animate, createTimeline, stagger, svg, utils } from 'animejs';
import { checkPath, HAND_FONT, NOTE_SIZE, noteWidth, roughRect, SKETCH_NOTES } from './sketch';
import type { Lang, ScreenKey } from '../../data/types';
import { prefersReducedMotion } from '../../hooks/motion';

/*
 * 실제 사내 화면을 바탕으로 "레이아웃만" 따라 그린 추상 목업 (480×300).
 * ⚠️ 이름·이메일·사번·회의 제목·금액 등 실제 데이터는 넣지 않고 막대(bar)로 대체합니다.
 * 색은 CSS 변수만 사용 → 라이트/다크 모두 대응.
 * [data-pop] 요소는 화면이 활성화될 때 순서대로 나타납니다.
 */

export const SCREEN_CAPTIONS: Record<ScreenKey, Record<Lang, string>> = {
  sphere: { ko: 'IT 통합 포털 · 업무 알림 · 캘린더', en: 'Integrated IT portal · notifications · calendar' },
  itsm: { ko: 'ITSM · 문의 상세', en: 'ITSM · request detail' },
  manual: { ko: '매뉴얼 · PDF 뷰어', en: 'Manuals · PDF viewer' },
  faq: { ko: 'FAQ · 카테고리별 질문', en: 'FAQ · by category' },
  video: { ko: '교육영상 · 카드 목록', en: 'Training videos' },
  meeting: { ko: '회의실 예약 · 주간 캘린더', en: 'Room booking · weekly view' },
  ai: { ko: 'AI 플랫폼 · 투자 대비 효과', en: 'AI platform · ROI overview' },
  people: { ko: 'People · 조직·임직원', en: 'People · org & employees' },
  orgchart: { ko: 'People · 조직도', en: 'People · org chart' },
  plan: { ko: '경영계획 · 통합 대시보드', en: 'Business planning · dashboard' },
  cns: { ko: 'C&S · 공장별 컴플라이언스 대시보드', en: 'C&S · factory compliance dashboard' },
};

/* ── 그리기 도우미 ─────────────────────────────────────────── */
const S = {
  surface: 'var(--surface)',
  card: 'var(--card)',
  inner: 'var(--card-inner)',
  line: 'var(--line)',
  strong: 'var(--line-strong)',
  ink: 'var(--ink)',
  faint: 'var(--faint)',
  accent: 'var(--accent)',
  soft: 'var(--accent-soft)',
  bg: 'var(--bg)',
};

type RectP = { x: number; y: number; w: number; h: number; r?: number; fill?: string; stroke?: string; dash?: boolean; op?: number; pop?: boolean };
const R = ({ x, y, w, h, r = 4, fill = S.card, stroke, dash, op, pop }: RectP) => (
  <rect
    x={x}
    y={y}
    width={w}
    height={h}
    rx={r}
    fill={fill}
    stroke={stroke}
    strokeWidth={stroke ? 0.8 : undefined}
    strokeDasharray={dash ? '3 3' : undefined}
    opacity={op}
    data-pop={pop || undefined}
  />
);
/** 글자 대신 쓰는 막대 */
const B = (x: number, y: number, w: number, fill: string = S.strong, h = 4) => (
  // 진한 막대는 살짝 낮춰서 다크 모드에서 너무 튀지 않게
  <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} opacity={fill === S.ink ? 0.8 : undefined} />
);
const T = (x: number, y: number, s: string, size = 7, fill: string = S.faint, anchor: 'start' | 'middle' | 'end' = 'start') => (
  <text x={x} y={y} fontSize={size} fill={fill} fontFamily="var(--font-mono)" textAnchor={anchor}>
    {s}
  </text>
);
/** 고정 패턴의 "자연스러운" 길이 */
const len = (i: number, base: number, spread: number) => base + ((i * 37 + 11) % spread);

/** 왼쪽 아이콘 레일 + 메뉴 사이드바 (ITSM·매뉴얼·FAQ·교육영상 공통) */
function SideNav({ active, items, width = 100 }: { active: number; items: number; width?: number }) {
  return (
    <g>
      <R x={0} y={0} w={20} h={300} r={0} fill={S.card} />
      {[0, 1, 2, 3, 4].map((i) => (
        <R key={i} x={5} y={14 + i * 22} w={10} h={10} r={3} fill={i === active ? S.soft : 'none'} stroke={i === active ? S.accent : S.strong} />
      ))}
      <R x={20} y={0} w={width} h={300} r={0} fill={S.surface} />
      <line x1={20 + width} x2={20 + width} y1={0} y2={300} stroke={S.line} />
      {B(30, 14, 34, S.ink, 6)}
      {B(30, 25, 50)}
      <line x1={28} x2={12 + width} y1={36} y2={36} stroke={S.line} />
      {Array.from({ length: items }).map((_, i) => (
        <g key={i}>
          {i === 0 && <R x={26} y={42} w={width - 12} h={14} r={4} fill={S.soft} />}
          <circle cx={34} cy={49 + i * 18} r={2.2} fill={i === 0 ? S.accent : S.strong} />
          {B(40, 47 + i * 18, len(i, 26, 30), i === 0 ? S.ink : S.strong)}
        </g>
      ))}
      <R x={26} y={276} w={width - 12} h={16} r={5} fill={S.card} />
      <circle cx={35} cy={284} r={4} fill={S.accent} />
    </g>
  );
}

/* ── 화면별 목업 ───────────────────────────────────────────── */

function Sphere() {
  return (
    <g>
      <R x={0} y={0} w={480} h={24} r={0} fill={S.card} />
      <circle cx={14} cy={12} r={5.5} fill="none" stroke={S.accent} strokeWidth={1.5} />
      {T(25, 15, 'SPHERE', 7.5, S.ink)}
      <R x={390} y={6} w={40} h={12} r={6} fill={S.surface} stroke={S.strong} />
      <circle cx={446} cy={12} r={6} fill={S.strong} />
      {B(455, 10, 18)}
      {/* 앱 바로가기 */}
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i}>
          <R x={8 + i * 59} y={30} w={53} h={30} r={6} fill={S.card} />
          <R x={30 + i * 59} y={35} w={9} h={9} r={2} fill="none" stroke={S.faint} />
          {B(24 + i * 59, 50, 21, S.ink)}
        </g>
      ))}
      {/* 전자결재 */}
      <R x={8} y={68} w={108} h={108} r={8} fill={S.surface} stroke={S.line} />
      {B(16, 76, 34, S.ink, 5)}
      <line x1={16} x2={60} y1={98} y2={98} stroke={S.ink} />
      {B(20, 90, 24)}
      {B(72, 90, 24)}
      <R x={16} y={104} w={92} h={16} r={4} fill={S.card} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <R x={16 + i * 23.5} y={126} w={20} h={30} r={4} fill={S.surface} stroke={S.line} />
          {T(26 + i * 23.5, 141, '0', 8, i === 1 ? S.accent : S.ink, 'middle')}
          {B(20 + i * 23.5, 148, 12)}
        </g>
      ))}
      {/* 공지 */}
      <R x={122} y={68} w={160} h={108} r={8} fill={S.surface} stroke={S.line} />
      {B(130, 76, 40, S.ink, 5)}
      {Array.from({ length: 6 }).map((_, i) => (
        <g key={i}>
          {B(130, 92 + i * 13, len(i, 70, 40))}
          {B(250, 92 + i * 13, 24)}
        </g>
      ))}
      {/* 업무 알림 */}
      <R x={288} y={68} w={184} h={108} r={8} fill={S.surface} stroke={S.line} />
      {B(296, 76, 44, S.ink, 5)}
      {Array.from({ length: 6 }).map((_, i) => (
        <g key={i} data-pop>
          <R x={296} y={89 + i * 13.5} w={22} h={9} r={2} fill={S.soft} />
          {T(307, 95.5 + i * 13.5, 'ITSM', 5, S.accent, 'middle')}
          {B(324, 92 + i * 13.5, len(i, 56, 36), S.ink)}
          {B(436, 92 + i * 13.5, 28)}
        </g>
      ))}
      {/* 빠른 메뉴 */}
      <R x={8} y={182} w={108} h={112} r={8} fill={S.surface} stroke={S.line} />
      {B(16, 190, 32, S.ink, 5)}
      {Array.from({ length: 9 }).map((_, i) => (
        <R key={i} x={16 + (i % 3) * 31} y={202 + Math.floor(i / 3) * 29} w={27} h={25} r={4} fill={S.card} />
      ))}
      {/* 전체 공지 */}
      <R x={122} y={182} w={160} h={112} r={8} fill={S.surface} stroke={S.line} />
      {B(130, 190, 40, S.ink, 5)}
      {Array.from({ length: 7 }).map((_, i) => (
        <g key={i}>
          {B(130, 206 + i * 12.5, len(i + 3, 64, 46))}
          {B(250, 206 + i * 12.5, 24)}
        </g>
      ))}
      {/* 캘린더 */}
      <R x={288} y={182} w={184} h={112} r={8} fill={S.surface} stroke={S.line} />
      {B(296, 190, 36, S.ink, 5)}
      <R x={418} y={187} w={46} h={11} r={4} fill={S.card} />
      <R x={419} y={188} w={15} h={9} r={3} fill={S.accent} />
      {B(358, 204, 40, S.ink, 5)}
      {[0, 1, 2].map((r) => (
        <line key={r} x1={296} x2={466} y1={222 + r * 24} y2={222 + r * 24} stroke={S.line} />
      ))}
      {[1, 2, 3, 4, 5, 6].map((c) => (
        <line key={c} x1={296 + c * 24.3} x2={296 + c * 24.3} y1={214} y2={290} stroke={S.line} />
      ))}
      <R x={322} y={228} w={94} h={6} r={2} fill={S.soft} pop />
      <R x={322} y={237} w={44} h={6} r={2} fill={S.card} stroke={S.strong} pop />
      <R x={322} y={252} w={44} h={6} r={2} fill={S.card} stroke={S.strong} pop />
      <R x={420} y={252} w={42} h={6} r={2} fill={S.accent} op={0.7} pop />
      <R x={346} y={276} w={70} h={6} r={2} fill={S.soft} pop />
    </g>
  );
}

function Itsm() {
  return (
    <g>
      <SideNav active={0} items={6} />
      {/* 헤더 카드 */}
      <R x={128} y={8} w={232} h={44} r={8} fill={S.surface} stroke={S.line} />
      <R x={136} y={16} w={24} h={12} r={4} fill={S.soft} stroke={S.accent} />
      {T(148, 24.5, '#001', 6, S.accent, 'middle')}
      {B(166, 19, 130, S.ink, 6)}
      <R x={136} y={35} w={34} h={10} r={5} fill={S.soft} pop />
      {T(153, 42, 'OPEN', 5.5, S.accent, 'middle')}
      <R x={176} y={35} w={34} h={10} r={3} fill={S.card} />
      {[0, 1, 2, 3].map((i) => B(218 + i * 34, 38, 28))}
      {/* 문의 내용 */}
      <R x={128} y={58} w={232} h={164} r={8} fill={S.surface} stroke={S.line} />
      {B(136, 66, 34, S.ink, 5)}
      {[0, 1, 2, 3].map((i) => B(144, 82 + i * 9, len(i, 70, 70), S.ink))}
      <R x={144} y={122} w={150} h={92} r={4} fill={S.inner} stroke={S.line} />
      {B(150, 128, 20, S.accent)}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => B(150, 138 + i * 8, 22))}
      <R x={178} y={130} w={110} h={18} r={2} fill={S.card} stroke={S.line} />
      <R x={176} y={152} w={114} h={6} r={1} fill={S.accent} op={0.35} />
      {[0, 1, 2, 3, 4].map((i) => B(184, 164 + i * 9, len(i, 40, 50)))}
      {/* 관리자 답변 */}
      <R x={128} y={228} w={232} h={66} r={8} fill={S.surface} stroke={S.line} pop />
      {B(136, 236, 38, S.ink, 5)}
      <R x={136} y={248} w={150} h={14} r={4} fill={S.card} stroke={S.line} />
      <R x={292} y={248} w={30} h={14} r={7} fill={S.accent} />
      <R x={326} y={248} w={28} h={14} r={7} fill="none" stroke={S.accent} />
      {[0, 1].map((i) => B(136, 272 + i * 9, len(i, 120, 60)))}
      {/* 추가 의견 */}
      <R x={366} y={8} w={108} h={286} r={8} fill={S.surface} stroke={S.line} />
      {B(374, 16, 34, S.ink, 5)}
      {B(374, 28, 54)}
      {B(374, 238, 80)}
      <R x={374} y={246} w={70} h={12} r={4} fill={S.card} stroke={S.line} />
      <R x={448} y={246} w={20} h={12} r={4} fill={S.card} stroke={S.line} />
      <R x={374} y={262} w={70} h={24} r={4} fill={S.card} stroke={S.line} />
      <R x={448} y={262} w={20} h={24} r={4} fill={S.accent} />
    </g>
  );
}

function Manual() {
  return (
    <g>
      <R x={0} y={0} w={20} h={300} r={0} fill={S.card} />
      <R x={5} y={36} w={10} h={10} r={3} fill={S.soft} stroke={S.accent} />
      <R x={20} y={0} w={100} h={300} r={0} fill={S.surface} />
      {B(30, 14, 34, S.ink, 6)}
      <R x={26} y={34} w={88} h={14} r={4} fill={S.card} />
      {B(40, 39, 50, S.ink)}
      <R x={26} y={52} w={88} h={14} r={4} fill={S.soft} />
      <line x1={26} x2={26} y1={52} y2={66} stroke={S.accent} strokeWidth={2} />
      {B(32, 57, 18, S.ink)}
      {[0, 1, 2].map((i) => B(44, 72 + i * 10, len(i, 24, 24)))}
      {Array.from({ length: 7 }).map((_, i) => (
        <g key={i}>
          {B(32, 106 + i * 13, len(i, 18, 20), S.ink)}
          {i % 2 === 0 && <path d={`M108 ${104 + i * 13} l3 3 -3 3`} fill="none" stroke={S.faint} />}
        </g>
      ))}
      <R x={26} y={200} w={88} h={14} r={4} fill={S.card} />
      {B(40, 205, 50, S.ink)}
      {[0, 1, 2].map((i) => B(32, 222 + i * 12, 22, S.ink))}
      {/* 썸네일 */}
      <R x={120} y={0} w={60} h={300} r={0} fill={S.card} />
      {B(126, 8, 40, S.ink)}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} data-pop>
          <R x={128} y={18 + i * 56} w={44} h={44} r={2} fill={S.surface} stroke={i === 0 ? S.accent : S.line} />
          {B(132, 24 + i * 56, 20, S.ink, 3)}
          <R x={132} y={32 + i * 56} w={36} h={20} r={1} fill={S.card} />
          {T(150, 70 + i * 56, String(i + 1), 5, S.faint, 'middle')}
        </g>
      ))}
      {/* PDF 페이지 */}
      <R x={186} y={0} w={294} h={300} r={0} fill={S.inner} />
      {B(196, 8, 70)}
      <R x={420} y={4} w={52} h={12} r={4} fill={S.accent} />
      <R x={196} y={22} w={276} h={266} r={2} fill={S.surface} />
      <R x={206} y={32} w={44} h={10} r={5} fill={S.soft} />
      <R x={206} y={48} w={2.5} h={16} r={1} fill={S.accent} />
      {B(214, 50, 90, S.ink, 12)}
      <line x1={206} x2={462} y1={72} y2={72} stroke={S.line} />
      <R x={206} y={82} w={70} h={48} r={3} fill={S.surface} stroke={S.line} />
      {B(212, 88, 30, S.ink)}
      <R x={212} y={98} w={18} h={20} r={1} fill={S.accent} op={0.5} />
      {[0, 1, 2].map((i) => B(234, 100 + i * 7, 34))}
      {/* 프로세스 흐름 */}
      <R x={300} y={80} w={88} h={11} r={5} fill={S.ink} />
      {[0, 1].map((i) => (
        <g key={i} data-pop>
          <R x={290 + i * 80} y={98} w={72} h={50} r={2} fill={S.surface} stroke={S.line} />
          <R x={290 + i * 80} y={110} w={72} h={16} r={0} fill={S.accent} op={0.75} />
          {B(296 + i * 80, 102, 40, S.ink, 3)}
          {B(296 + i * 80, 132, 50)}
        </g>
      ))}
      <R x={300} y={160} w={88} h={11} r={5} fill={S.ink} />
      <R x={206} y={178} w={74} h={56} r={2} fill={S.surface} stroke={S.line} />
      {[0, 1, 2, 3, 4].map((i) => B(212, 186 + i * 9, len(i, 34, 26)))}
      {[0, 1, 2].map((i) => (
        <g key={i} data-pop>
          <R x={290 + i * 60} y={178} w={54} h={56} r={2} fill={S.surface} stroke={i === 2 ? S.accent : S.line} />
          <R x={290 + i * 60} y={190} w={54} h={16} r={0} fill={S.accent} op={0.75} />
          {B(295 + i * 60, 182, 32, S.ink, 3)}
          {B(295 + i * 60, 214, 38)}
          {i < 2 && <path d={`M${345 + i * 60} 198 h4`} stroke={S.accent} />}
        </g>
      ))}
      <line x1={206} x2={462} y1={246} y2={246} stroke={S.line} />
      <R x={404} y={270} w={66} h={16} r={6} fill={S.card} stroke={S.strong} />
      {T(437, 280.5, '1 / 128', 6, S.ink, 'middle')}
    </g>
  );
}

function Faq() {
  return (
    <g>
      <SideNav active={2} items={13} />
      {B(130, 14, 60, S.ink)}
      <R x={322} y={8} w={98} h={16} r={5} fill={S.surface} stroke={S.strong} />
      <circle cx={331} cy={16} r={3} fill="none" stroke={S.faint} />
      <R x={426} y={8} w={46} h={16} r={5} fill={S.accent} />
      {T(449, 18.5, '+ FAQ', 6, 'var(--on-accent)', 'middle')}
      <line x1={120} x2={480} y1={32} y2={32} stroke={S.line} />
      <R x={130} y={40} w={58} h={16} r={6} fill={S.surface} stroke={S.line} />
      <circle cx={138} cy={48} r={2.2} fill={S.accent} />
      {B(143, 46, 18)}
      {T(176, 51, '140', 7, S.ink, 'middle')}
      {Array.from({ length: 7 }).map((_, i) => (
        <g key={i} data-pop>
          <R x={130} y={64 + i * 32} w={342} h={26} r={7} fill={S.surface} stroke={S.line} />
          <R x={138} y={72 + i * 32} w={len(i, 24, 14)} h={10} r={3} fill={i % 3 === 0 ? S.soft : S.card} />
          {B(172 + (i % 2) * 6, 75 + i * 32, len(i, 130, 110), S.ink)}
          {B(392, 75 + i * 32, 40)}
          <path d={`M455 ${75 + i * 32} l3 3 3 -3`} fill="none" stroke={S.faint} />
        </g>
      ))}
    </g>
  );
}

function Video() {
  return (
    <g>
      <SideNav active={3} items={7} />
      {B(130, 14, 50, S.ink)}
      <R x={322} y={8} w={98} h={16} r={5} fill={S.surface} stroke={S.strong} />
      <R x={426} y={8} w={46} h={16} r={5} fill={S.accent} />
      <R x={130} y={36} w={52} h={16} r={6} fill={S.surface} stroke={S.line} />
      <circle cx={138} cy={44} r={2.2} fill={S.accent} />
      {T(172, 47, '38', 7, S.ink, 'middle')}
      {Array.from({ length: 8 }).map((_, i) => {
        const x = 130 + (i % 4) * 86;
        const y = 60 + Math.floor(i / 4) * 118;
        return (
          <g key={i} data-pop>
            <R x={x} y={y} w={80} h={110} r={7} fill={S.surface} stroke={S.line} />
            <R x={x} y={y} w={80} h={50} r={7} fill={i % 3 === 0 ? S.card : S.inner} />
            {B(x + 6, y + 10, 36, i % 3 === 0 ? S.ink : S.accent, 5)}
            {B(x + 6, y + 19, 50, S.strong, 4)}
            <circle cx={x + 40} cy={y + 33} r={7} fill={S.surface} />
            <path d={`M${x + 38} ${y + 30} v6 l5 -3 z`} fill={S.ink} />
            <R x={x + 6} y={y + 57} w={30} h={8} r={3} fill={S.soft} />
            {B(x + 6, y + 72, len(i, 46, 22), S.ink)}
            {B(x + 6, y + 81, len(i + 2, 30, 30), S.ink)}
            {B(x + 6, y + 96, 34)}
            {B(x + 62, y + 96, 12)}
          </g>
        );
      })}
    </g>
  );
}

function Meeting() {
  const blocks: [number, number, number, boolean][] = [
    // [day, startRow, rows, highlight]
    [0, 2, 2, false], [0, 6, 1, false], [0, 7, 2, false], [0, 9, 2, false], [0, 12, 2, false],
    [1, 1, 2, false], [1, 3, 2, false], [1, 8, 3, false], [1, 11, 2, false],
    [2, 0, 3, false], [2, 3, 3, false], [2, 7, 4, false], [2, 11, 1, false], [2, 12, 3, false],
    [3, 3, 2, false], [3, 8, 3, false], [3, 11, 1, false],
    [4, 5, 6, false], [4, 11, 1, false], [3, 0, 2, true],
  ];
  return (
    <g>
      <R x={0} y={0} w={480} h={20} r={0} fill={S.card} />
      {B(10, 7, 50, S.ink, 6)}
      {B(400, 8, 70)}
      {/* 건물·회의실 */}
      <R x={0} y={20} w={100} h={280} r={0} fill={S.surface} />
      <line x1={100} x2={100} y1={20} y2={300} stroke={S.line} />
      {[0, 1, 2, 3].map((i) => (
        <R key={i} x={6 + (i % 2) * 46} y={26 + Math.floor(i / 2) * 26} w={42} h={22} r={5} fill={i === 1 ? S.soft : S.card} stroke={i === 1 ? S.accent : undefined} />
      ))}
      <R x={6} y={84} w={88} h={104} r={6} fill={S.surface} stroke={S.accent} />
      <R x={11} y={89} w={12} h={12} r={2} fill={S.inner} />
      {B(27, 91, 24, S.ink)}
      {B(27, 97, 18)}
      <R x={11} y={106} w={78} h={44} r={3} fill={S.inner} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={20 + i * 14} y={124} width={6} height={14} rx={1} fill={S.strong} />
      ))}
      <rect x={18} y={120} width={64} height={5} rx={1} fill={S.faint} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          {B(11, 157 + i * 10, 20)}
          {B(64, 157 + i * 10, 24, S.ink)}
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <R x={6} y={196 + i * 34} w={88} h={28} r={5} fill={S.surface} stroke={S.line} />
          <R x={11} y={201 + i * 34} w={14} h={14} r={2} fill={S.inner} />
          {B(29, 204 + i * 34, 26, S.ink)}
          {B(29, 211 + i * 34, 18)}
        </g>
      ))}
      {/* 주간 캘린더 */}
      {B(112, 30, 70, S.ink, 7)}
      {B(270, 31, 60)}
      <R x={378} y={26} w={30} h={14} r={4} fill={S.surface} stroke={S.strong} />
      <R x={412} y={26} w={28} h={14} r={4} fill={S.surface} stroke={S.strong} />
      <R x={444} y={26} w={28} h={14} r={4} fill={S.card} />
      <R x={445} y={27} w={13} h={12} r={3} fill={S.accent} />
      {[0, 1, 2, 3, 4].map((d) => (
        <g key={d}>
          {B(144 + d * 67, 52, 22)}
          <line x1={128 + d * 67} x2={128 + d * 67} y1={46} y2={296} stroke={S.line} />
        </g>
      ))}
      {Array.from({ length: 16 }).map((_, r) => (
        <g key={r}>
          <line x1={104} x2={472} y1={62 + r * 15} y2={62 + r * 15} stroke={S.line} strokeDasharray={r % 2 ? '2 3' : undefined} />
          {r % 2 === 0 && B(108, 64 + r * 15, 14)}
        </g>
      ))}
      {blocks.map(([d, s, n, hl], i) => (
        <g key={i} data-pop={hl || undefined}>
          <R x={130 + d * 67} y={63 + s * 15} w={63} h={n * 15 - 2} r={4} fill={hl ? S.soft : S.card} stroke={hl ? S.accent : undefined} />
          {B(135 + d * 67, 67 + s * 15, len(i, 22, 26), hl ? S.accent : S.ink, 3)}
          {n > 1 && B(135 + d * 67, 73 + s * 15, 22, S.strong, 3)}
        </g>
      ))}
      <circle cx={458} cy={282} r={11} fill={S.accent} />
      <path d="M458 277 v10 M453 282 h10" stroke="var(--on-accent)" strokeWidth={1.5} />
    </g>
  );
}

function Ai() {
  return (
    <g>
      {/* 원본처럼 테마와 무관하게 검은 상단 바 */}
      <R x={0} y={0} w={480} h={22} r={0} fill="#050505" />
      <line x1={0} x2={480} y1={22} y2={22} stroke={S.line} />
      <R x={10} y={5} w={12} h={12} r={3} fill="none" stroke="#f2f2f2" />
      {T(28, 14.5, 'AI PLATFORM', 7, '#f2f2f2')}
      {B(420, 9, 48, '#f2f2f2')}
      {[0, 1, 2].map((i) => B(10 + i * 50, 30, len(i, 28, 20), S.ink))}
      {[0, 1, 2, 3].map((i) => B(260 + i * 54, 30, len(i, 30, 20), i === 3 ? S.ink : S.strong))}
      <line x1={422} x2={470} y1={40} y2={40} stroke={S.ink} strokeWidth={1.5} />
      <R x={0} y={42} w={480} h={52} r={0} fill={S.card} />
      {B(16, 54, 120, S.ink, 14)}
      {B(16, 76, 200)}
      <R x={16} y={104} w={52} h={16} r={5} fill={S.surface} stroke={S.strong} />
      {B(22, 110, 38, S.ink)}
      {B(78, 110, 46)}
      {B(134, 110, 40)}
      <R x={340} y={104} w={124} h={16} r={5} fill={S.surface} stroke={S.strong} />
      {B(16, 132, 50, S.ink, 5)}
      <R x={300} y={128} w={164} h={14} r={5} fill={S.card} />
      <R x={302} y={130} w={56} h={10} r={4} fill={S.surface} />
      <R x={16} y={148} w={448} h={110} r={8} fill={S.surface} stroke={S.line} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 16 + (i % 3) * 112;
        const y = 148 + Math.floor(i / 3) * 55;
        return (
          <g key={i} data-pop>
            {B(x + 10, y + 10, 40)}
            {B(x + 10, y + 21, len(i, 44, 34), S.ink, 11)}
            {B(x + 10, y + 39, 60)}
          </g>
        );
      })}
      <line x1={16} x2={352} y1={203} y2={203} stroke={S.line} />
      {[1, 2, 3].map((c) => (
        <line key={c} x1={16 + c * 112} x2={16 + c * 112} y1={148} y2={258} stroke={S.line} />
      ))}
      <g data-pop>
        {B(362, 192, 40)}
        {B(362, 203, 34, S.accent, 12)}
        {B(362, 222, 50)}
      </g>
      <R x={16} y={266} w={448} h={34} r={8} fill={S.surface} stroke={S.line} />
      {B(26, 275, 36, S.ink, 5)}
      {[0, 1, 2, 3].map((i) => B(26 + i * 110, 289, 40))}
    </g>
  );
}

function PeopleTabs({ active }: { active: number }) {
  return (
    <g>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          {i === active && <R x={6 + i * 52} y={4} w={46} h={16} r={5} fill={S.soft} />}
          {B(12 + i * 52, 10, 34, i === active ? S.accent : S.strong)}
        </g>
      ))}
      <circle cx={340} cy={12} r={4} fill="none" stroke={S.faint} />
      {B(352, 10, 40, S.ink)}
      <R x={402} y={5} w={72} h={14} r={4} fill={S.card} />
      {B(408, 10, 58, S.accent)}
      <line x1={0} x2={480} y1={24} y2={24} stroke={S.line} />
    </g>
  );
}

function People() {
  const tree = [0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2];
  return (
    <g>
      <PeopleTabs active={0} />
      <R x={8} y={30} w={136} h={264} r={8} fill={S.surface} stroke={S.line} />
      {B(16, 40, 36, S.ink, 7)}
      <R x={60} y={36} w={78} h={14} r={4} fill={S.surface} stroke={S.strong} />
      <R x={16} y={58} w={34} h={12} r={4} fill={S.surface} stroke={S.strong} />
      <R x={54} y={58} w={30} h={12} r={4} fill={S.surface} stroke={S.strong} />
      <R x={88} y={58} w={50} h={12} r={4} fill={S.surface} stroke={S.strong} />
      {tree.map((lvl, i) => (
        <g key={i}>
          <R x={16 + lvl * 12} y={78 + i * 17} w={len(i, 36, 30)} h={12} r={4} fill={i === 0 ? S.soft : S.surface} stroke={i === 0 ? S.accent : S.line} />
          {lvl > 0 && <R x={19 + lvl * 12} y={81 + i * 17} w={6} h={6} r={1} fill="none" stroke={S.faint} />}
          {B(28 + lvl * 12, 82 + i * 17, len(i, 18, 18), S.ink, 3.5)}
        </g>
      ))}
      <line x1={22} x2={22} y1={90} y2={280} stroke={S.line} />
      <R x={150} y={30} w={322} h={264} r={8} fill={S.surface} stroke={S.line} />
      {B(160, 42, 40, S.ink, 8)}
      {B(206, 44, 60)}
      <R x={272} y={40} w={34} h={12} r={4} fill={S.surface} stroke={S.strong} />
      <R x={316} y={38} w={64} h={16} r={5} fill={S.card} />
      <R x={348} y={40} w={30} h={12} r={4} fill={S.surface} />
      <R x={384} y={38} w={82} h={16} r={5} fill={S.surface} stroke={S.strong} />
      <line x1={150} x2={472} y1={62} y2={62} stroke={S.line} />
      {[0, 1].map((g) => (
        <g key={g}>
          <path d={`M160 ${74 + g * 116} l3 3 3 -3`} fill="none" stroke={S.faint} />
          {B(170, 73 + g * 116, 34, S.ink, 5)}
          <R x={208} y={71 + g * 116} w={16} h={9} r={4} fill={S.soft} />
          {Array.from({ length: g === 0 ? 3 : 1 }).map((_, i) => {
            const x = 160 + i * 102;
            const y = 86 + g * 116;
            return (
              <g key={i} data-pop>
                <R x={x} y={y} w={96} h={96} r={7} fill={S.surface} stroke={S.line} />
                <circle cx={x + 16} cy={y + 16} r={9} fill={S.inner} stroke={S.strong} />
                <circle cx={x + 16} cy={y + 13} r={3.5} fill={S.strong} />
                <path d={`M${x + 9} ${y + 23} a7 5 0 0 1 14 0`} fill={S.strong} />
                {B(x + 30, y + 10, 28, S.ink, 5)}
                {B(x + 30, y + 19, 40)}
                <R x={x + 80} y={y + 8} w={10} h={10} r={3} fill="none" stroke={S.strong} />
                <R x={x + 8} y={y + 30} w={30} h={9} r={4} fill={S.soft} />
                <R x={x + 6} y={y + 44} w={84} h={46} r={5} fill={S.card} />
                {[0, 1, 2, 3, 4].map((r) => (
                  <g key={r}>
                    {B(x + 10, y + 49 + r * 8, 18)}
                    {B(x + 60, y + 49 + r * 8, r === 0 ? 26 : 16, r === 0 ? S.accent : S.ink, 3)}
                  </g>
                ))}
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
}

function OrgChart() {
  // [x, y, w, level]
  const nodes: [number, number, number, number][] = [
    [200, 60, 80, 0],
    [200, 92, 80, 1],
    [90, 148, 80, 2],
    [310, 148, 80, 2],
    [90, 182, 80, 3],
    [310, 186, 80, 3],
    [40, 222, 76, 4],
    [124, 222, 76, 4],
    [230, 222, 76, 4],
    [312, 222, 76, 4],
    [394, 222, 76, 4],
    [230, 256, 76, 4],
    [312, 256, 76, 4],
  ];
  const head = (lvl: number) => (lvl === 0 ? S.ink : lvl === 2 ? S.accent : lvl === 3 ? S.faint : S.strong);
  return (
    <g>
      <PeopleTabs active={1} />
      <R x={8} y={30} w={464} h={22} r={7} fill={S.surface} stroke={S.line} />
      {B(16, 39, 16)}
      <R x={36} y={34} w={110} h={14} r={4} fill={S.surface} stroke={S.strong} />
      {B(156, 39, 22)}
      <R x={182} y={34} w={96} h={14} r={4} fill={S.surface} stroke={S.strong} />
      <R x={8} y={56} w={464} h={240} r={7} fill={S.surface} stroke={S.line} />
      <R x={410} y={62} w={56} h={14} r={4} fill={S.surface} stroke={S.strong} />
      {T(438, 72, '100%', 6, S.ink, 'middle')}
      <line x1={14} x2={466} y1={134} y2={134} stroke={S.line} strokeDasharray="3 3" />
      {/* 연결선 */}
      <path
        d="M240 72 V92 M240 112 V140 H130 V148 M240 140 H350 V148 M130 160 V182 M350 160 V186 M130 194 V214 H78 V222 M130 214 H162 V222 M350 198 V214 H268 V222 M350 214 H432 V222 M350 214 V222 M268 234 V256 M350 234 V256"
        fill="none"
        stroke={S.strong}
      />
      {nodes.map(([x, y, w, lvl], i) => (
        <g key={i} data-pop>
          <R x={x} y={y} w={w} h={12} r={3} fill={head(lvl)} />
          {B(x + 14, y + 4.5, w - 28, lvl === 0 ? S.bg : 'var(--surface)', 3)}
          {(lvl === 1 || lvl === 3 || lvl === 4) && (
            <>
              <R x={x} y={y + 12} w={w} h={lvl === 1 ? 20 : 10} r={2} fill={S.surface} stroke={S.line} />
              {B(x + 14, y + 16, w - 28, S.ink, 3)}
              {lvl === 1 && B(x + 20, y + 23, w - 40, S.strong, 3)}
            </>
          )}
        </g>
      ))}
    </g>
  );
}

function Plan() {
  const status = [
    [1, 1, 2, 3, 0, 0],
    [3, 3, 0, 0, 0, 0],
    [3, 3, 0, 0, 0, 0],
    [3, 3, 0, 0, 0, 0],
    [3, 3, 0, 0, 0, 0],
  ];
  // 0 미배포, 1 보완요청, 2 승인, 3 배포완료
  const dot = (s: number) => (s === 2 ? S.accent : s === 1 ? S.ink : s === 3 ? S.faint : S.strong);
  return (
    <g>
      <R x={0} y={0} w={92} h={300} r={0} fill={S.card} />
      <R x={8} y={8} w={14} h={14} r={4} fill={S.surface} />
      {B(28, 13, 44, S.ink, 5)}
      <R x={8} y={32} w={76} h={30} r={6} fill={S.surface} stroke={S.line} />
      {B(14, 39, 30)}
      {B(14, 49, 56, S.ink, 6)}
      {B(10, 74, 34)}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          {i === 0 && <R x={6} y={84} w={80} h={15} r={4} fill={S.soft} />}
          <R x={12} y={88 + i * 18} w={7} h={7} r={2} fill="none" stroke={i === 0 ? S.accent : S.faint} />
          {B(24, 90 + i * 18, len(i, 30, 22), i === 0 ? S.ink : S.strong)}
        </g>
      ))}
      {B(102, 10, 40, S.ink, 6)}
      <R x={392} y={6} w={14} h={14} r={4} fill={S.surface} stroke={S.strong} />
      <R x={410} y={6} w={62} h={14} r={4} fill={S.surface} stroke={S.strong} />
      <line x1={92} x2={480} y1={26} y2={26} stroke={S.line} />
      {B(102, 34, 60, S.ink, 9)}
      {B(102, 47, 120)}
      {/* KPI */}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <R x={102 + i * 74} y={58} w={70} h={40} r={6} fill={S.surface} stroke={S.line} />
          {B(108 + i * 74, 64, 26)}
          {B(108 + i * 74, 73, len(i, 18, 16), S.ink, 9)}
          {i === 0 ? (
            <>
              <R x={108} y={88} w={58} h={3} r={1.5} fill={S.card} />
              <R x={108} y={88} w={6} h={3} r={1.5} fill={S.accent} />
            </>
          ) : (
            B(108 + i * 74, 88, 40)
          )}
        </g>
      ))}
      {/* 조직 × 단계 */}
      <R x={102} y={104} w={370} h={110} r={6} fill={S.surface} stroke={S.line} />
      {B(110, 111, 60, S.ink, 5)}
      <R x={360} y={109} w={106} h={11} r={4} fill={S.card} />
      <R x={361} y={110} w={22} h={9} r={3} fill={S.ink} />
      <line x1={102} x2={472} y1={126} y2={126} stroke={S.line} />
      {[0, 1, 2, 3, 4, 5].map((c) => (
        <g key={c}>
          {B(196 + c * 46, 131, 30, S.ink, 3)}
          {B(196 + c * 46, 137, 24, S.strong, 3)}
        </g>
      ))}
      {status.map((row, r) => (
        <g key={r}>
          <line x1={102} x2={472} y1={144 + r * 14} y2={144 + r * 14} stroke={S.line} />
          {B(110, 149 + r * 14, 30, S.ink, 4)}
          {row.map((s, c) => (
            <g key={c} data-pop>
              <circle cx={198 + c * 46} cy={151 + r * 14} r={2} fill={dot(s)} />
              {B(203 + c * 46, 149.5 + r * 14, 22, s === 0 ? S.strong : dot(s), 3)}
            </g>
          ))}
        </g>
      ))}
      {/* 하단 3카드 */}
      <R x={102} y={220} w={180} h={76} r={6} fill={S.surface} stroke={S.line} />
      {B(110, 227, 44, S.ink, 5)}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          {B(110, 243 + i * 17, 30, S.ink, 4)}
          <R x={150} y={243 + i * 17} w={100} h={4} r={2} fill={S.strong} />
          <R x={150} y={243 + i * 17} w={20} h={4} r={2} fill={S.accent} />
          {B(256, 243 + i * 17, 18)}
        </g>
      ))}
      <R x={288} y={220} w={90} h={76} r={6} fill={S.surface} stroke={S.line} />
      {B(296, 227, 30, S.ink, 5)}
      {[0, 1].map((i) => (
        <g key={i}>
          {B(296, 246 + i * 22, 30, S.ink, 4)}
          {B(296, 253 + i * 22, 20)}
          <R x={342} y={246 + i * 22} w={30} h={9} r={4} fill={S.soft} />
        </g>
      ))}
      <R x={384} y={220} w={88} h={76} r={6} fill={S.surface} stroke={S.line} />
      {B(392, 227, 30, S.ink, 5)}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <circle cx={395} cy={246 + i * 17} r={2} fill={i === 0 ? S.accent : S.faint} />
          {B(400, 244 + i * 17, 50, S.ink, 4)}
          {B(400, 251 + i * 17, 36)}
        </g>
      ))}
    </g>
  );
}

function Cns() {
  // 행별 상태: 0 완료, 1 미완료/마감 초과, 2 진행 중
  const rows = [
    [0, 1, 1, 2],
    [0, 0, 1, 2],
    [0, 0, 1, 2],
    [0, 0, 1, 2],
    [0, 0, 0, 2],
    [0, 0, 1, 2],
    [0, 0, 0, 0],
  ];
  const chip = (s: number, x: number, y: number, w = 22) =>
    s === 0 ? (
      <R x={x} y={y} w={w} h={9} r={4.5} fill={S.soft} />
    ) : s === 1 ? (
      <R x={x} y={y} w={w + 6} h={9} r={4.5} fill="none" stroke={S.ink} />
    ) : (
      <R x={x} y={y} w={w} h={9} r={4.5} fill={S.card} />
    );
  return (
    <g>
      {/* 사이드바 */}
      <R x={0} y={0} w={92} h={300} r={0} fill={S.surface} />
      <line x1={92} x2={92} y1={0} y2={300} stroke={S.line} />
      <path d="M12 7 h12 v7 a6 6 0 0 1 -12 0 Z" fill={S.accent} opacity={0.85} />
      {T(29, 15, 'C&S', 7.5, S.ink)}
      {T(46, 15, 'PLATFORM', 4.5, S.faint)}
      <line x1={0} x2={480} y1={26} y2={26} stroke={S.line} />
      {Array.from({ length: 7 }).map((_, i) => (
        <g key={i}>
          <R x={10} y={38 + i * 20} w={7} h={7} r={2} fill="none" stroke={S.faint} />
          {B(22, 40 + i * 20, len(i, 32, 26), S.ink)}
        </g>
      ))}
      <circle cx={404} cy={13} r={4} fill="none" stroke={S.faint} />
      {B(416, 11, 54)}
      {/* 제목 */}
      {B(102, 34, 34, S.ink, 8)}
      {B(102, 48, 80)}
      {/* KPI 카드 */}
      {[0, 1, 2].map((i) => (
        <g key={i} data-pop>
          <R x={102 + i * 92} y={58} w={86} h={52} r={7} fill={S.surface} stroke={S.line} />
          <path d={`M${106 + i * 92} 58.4 h78`} stroke={S.ink} strokeWidth={2} />
          {B(110 + i * 92, 68, 40)}
          {B(110 + i * 92, 78, len(i, 40, 20), S.ink, 9)}
          {B(110 + i * 92, 96, 50)}
        </g>
      ))}
      {[0, 1].map((i) => (
        <g key={i} data-pop>
          <R x={378 + i * 48} y={58} w={44} h={52} r={7} fill={S.surface} stroke={S.line} />
          {B(384 + i * 48, 70, 30)}
          {B(384 + i * 48, 82, 14, i === 0 ? S.accent : S.ink, 9)}
        </g>
      ))}
      {/* 공장별 현황 표 */}
      <R x={102} y={116} w={370} h={130} r={8} fill={S.surface} stroke={S.line} />
      {B(110, 124, 30, S.ink, 5)}
      {B(146, 124, 26)}
      <R x={178} y={121} w={30} h={10} r={5} fill={S.soft} />
      {B(214, 124, 26)}
      <R x={436} y={121} w={30} h={10} r={5} fill={S.soft} />
      {[0, 1, 2, 3, 4].map((c) => B([208, 262, 312, 360, 418][c], 138, [30, 36, 34, 34, 34][c], S.ink, 3))}
      <line x1={102} x2={472} y1={146} y2={146} stroke={S.line} />
      {[200, 252, 304, 352, 408].map((x) => (
        <line key={x} x1={x} x2={x} y1={134} y2={246} stroke={S.line} />
      ))}
      {rows.map((row, r) => {
        const y = 150 + r * 13.5;
        return (
          <g key={r} data-pop>
            {B(110, y + 3, len(r, 50, 34), S.ink, 3.5)}
            {B(len(r, 50, 34) + 114, y + 3, 8, S.strong, 3.5)}
            {chip(row[0], 206, y)}
            {chip(row[1], 230, y)}
            {chip(row[2], 266, y)}
            {chip(row[3], 318, y)}
            {[0, 1, 2, 3].map((k) => (
              <text key={k} x={364 + k * 11} y={y + 7} fontSize={5.5} fill={r === 2 && k === 1 ? S.accent : S.faint} fontFamily="var(--font-mono)">
                {r === 2 && k === 1 ? '1' : '0'}
              </text>
            ))}
            {[0, 1, 2, 3].map((k) => (
              <text key={k} x={418 + k * 13} y={y + 7} fontSize={5.5} fill={S.faint} fontFamily="var(--font-mono)">
                0
              </text>
            ))}
          </g>
        );
      })}
      {/* 하단 카드 */}
      <R x={102} y={252} w={226} h={44} r={8} fill={S.surface} stroke={S.line} />
      {B(110, 260, 50, S.ink, 5)}
      {[0, 1, 2, 3, 4].map((i) => (
        <R key={i} x={210 + i * 23} y={258} w={20} h={9} r={4.5} fill={i === 0 ? S.soft : S.card} />
      ))}
      <R x={110} y={276} w={50} h={9} r={3} fill={S.soft} />
      {B(166, 279, 80, S.ink)}
      <R x={300} y={276} w={22} h={9} r={3} fill="none" stroke={S.ink} />
      <R x={334} y={252} w={138} h={44} r={8} fill={S.surface} stroke={S.line} />
      {B(342, 260, 56, S.ink, 5)}
    </g>
  );
}

const SCREENS: Record<ScreenKey, () => ReactNode> = {
  cns: Cns,
  sphere: Sphere,
  itsm: Itsm,
  manual: Manual,
  faq: Faq,
  video: Video,
  meeting: Meeting,
  ai: Ai,
  people: People,
  orgchart: OrgChart,
  plan: Plan,
};

interface Props {
  kind: ScreenKey;
  lang: Lang;
  /** true 가 될 때마다 [data-pop] 요소가 순서대로 나타남 */
  active?: boolean;
  /** 같은 정보가 근처 텍스트에 있으면 스크린리더에서 숨김 */
  decorative?: boolean;
  /**
   * 기획 스케치 모드: 목업의 박스를 펜으로 따라 그린 뒤 손글씨 메모를 붙이고,
   * 그 위로 실제 화면이 채워지고 메모 옆에 체크(반영됨). 한 번 재생 후 완성 상태로 멈춤.
   */
  sketch?: boolean;
  /** 스케치 시작 지연(ms). 여러 목업을 차례로 재생할 때 사용 */
  sketchDelay?: number;
  className?: string;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

export default function ScreenMockup({ kind, lang, active = true, decorative = false, sketch = false, sketchDelay = 0, className = '' }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/:/g, '');
  const clipId = `clip-${uid}`;
  const Screen = SCREENS[kind];
  const notes = sketch ? (SKETCH_NOTES[kind] ?? []) : [];

  // 스케치 모드 (그리기 전 화면이 잠깐 보이지 않도록 layout effect)
  useLayoutEffect(() => {
    const root = ref.current;
    if (!sketch || !root || !active) return;
    const real = root.querySelector<SVGGElement>('[data-real]')!;
    const layer = root.querySelector<SVGGElement>('[data-sketch]')!;
    const wipes = [...root.querySelectorAll<SVGRectElement>('[data-wipe]')];
    const marks = [...root.querySelectorAll<SVGPathElement>('[data-mark]')];
    const checks = [...root.querySelectorAll<SVGPathElement>('[data-check]')];

    if (prefersReducedMotion()) {
      wipes.forEach((w) => w.setAttribute('width', w.dataset.w!));
      return;
    }

    // 목업의 박스를 읽어 손그림 선으로 따라 그림 (작은 장식·배경 전체는 제외)
    const boxes = [...real.querySelectorAll<SVGRectElement>('rect')]
      .map((r) => ({ x: +r.getAttribute('x')!, y: +r.getAttribute('y')!, w: +r.getAttribute('width')!, h: +r.getAttribute('height')! }))
      .filter((b) => b.w >= 20 && b.h >= 9 && !(b.w >= 470 && b.h >= 290))
      .sort((a, b) => b.w * b.h - a.w * a.h)
      .slice(0, 28)
      .sort((a, b) => a.x - b.x || a.y - b.y);
    const strokes = boxes.map((b, i) => {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', roughRect(b.x, b.y, b.w, b.h, 13 + i * 7));
      layer.appendChild(path);
      return path;
    });

    const drawStrokes = svg.createDrawable(strokes);
    // 메모별로 동그라미·화살표를 묶어서 → 그 메모의 글씨 순서로 재생
    const noteMarks = wipes.map((_, i) => svg.createDrawable(marks.filter((m) => m.dataset.note === String(i))));
    const drawChecks = svg.createDrawable(checks);
    utils.set([...drawStrokes, ...noteMarks.flat(), ...drawChecks], { draw: '0 0' });
    utils.set(real, { opacity: 0 });
    utils.set(layer, { opacity: 1 });

    const tl = createTimeline({ defaults: { ease: 'inOutSine' }, delay: 300 + sketchDelay });
    tl.add(drawStrokes, { draw: ['0 0', '0 1'], duration: 420, delay: stagger(45) });
    wipes.forEach((w, i) => {
      tl.add(noteMarks[i], { draw: ['0 0', '0 1'], duration: 420, delay: stagger(120) }, i === 0 ? '+=150' : '+=100').add(
        w,
        { width: [0, Number(w.dataset.w)], duration: 650, ease: 'linear' },
        '-=250',
      );
    });
    tl.add(layer, { opacity: [1, 0.15], duration: 800, ease: 'outQuad' }, '+=450').add(real, { opacity: [0, 1], duration: 700, ease: 'outQuad' }, '<<');
    if (checks.length) tl.add(drawChecks, { draw: ['0 0', '0 1'], duration: 260, ease: 'outQuad', delay: stagger(200) }, '+=100');

    return () => {
      tl.revert();
      strokes.forEach((p) => p.remove());
    };
  }, [active, kind, sketch, sketchDelay]);

  // 기본: [data-pop] 요소가 차례로 나타남 (스케치 모드에서는 화면 전체가 한 번에 채워지므로 생략)
  useEffect(() => {
    const root = ref.current;
    if (sketch || !root || !active || prefersReducedMotion()) return;
    const els = root.querySelectorAll<SVGElement>('[data-pop]');
    if (!els.length) return;
    const anim = animate(els, {
      opacity: [0, 1],
      translateY: [5, 0],
      duration: 420,
      delay: stagger(70, { start: 150 }),
      ease: 'outCubic',
    });
    return () => {
      anim.revert();
    };
  }, [active, kind, sketch]);

  return (
    <svg
      ref={ref}
      viewBox="0 0 480 300"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : `${SCREEN_CAPTIONS[kind][lang]} — ${lang === 'ko' ? '실제 화면을 단순화한 목업' : 'simplified mockup of the real screen'}`}
      aria-hidden={decorative || undefined}
      className={`h-auto w-full ${className}`}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={0} y={0} width={480} height={300} rx={10} />
        </clipPath>
        {notes.map((n, i) => (
          <clipPath key={i} id={`${uid}-note-${i}`}>
            <rect data-wipe data-w={noteWidth(n, lang)} x={n.x - 2} y={n.y - 14} width={0} height={20} />
          </clipPath>
        ))}
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x={0} y={0} width={480} height={300} fill={S.bg} />
        <g data-real>
          <Screen />
        </g>
        {sketch && (
          <>
            {/* 펜 스케치 (선은 effect 에서 목업 박스를 읽어 생성) */}
            <g data-sketch fill="none" stroke="var(--muted)" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" opacity={0.15} />
            {/* 손글씨 메모 */}
            <g fill="none" stroke={S.accent} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              {notes.map((n, i) => (
                <g key={i}>
                  {/* 메모 뒤 종이 배경: 실제 화면이 채워진 뒤에도 글씨가 UI에 묻히지 않게 */}
                  <rect x={n.x - 4} y={n.y - 13} width={noteWidth(n, lang) - 8} height={18} rx={3} fill={S.bg} opacity={0.9} stroke="none" />
                  {n.marks.map((d, k) => (
                    <path key={k} data-mark data-note={i} d={d} />
                  ))}
                  <text x={n.x} y={n.y} clipPath={`url(#${uid}-note-${i})`} fontFamily={HAND_FONT} fontSize={NOTE_SIZE} fill={S.accent} stroke="none">
                    {n[lang]}
                  </text>
                  <path data-check d={checkPath(n)} strokeWidth={1.8} />
                </g>
              ))}
            </g>
          </>
        )}
      </g>
      <rect x={0.5} y={0.5} width={479} height={299} rx={10} fill="none" stroke={S.strong} />
    </svg>
  );
}
