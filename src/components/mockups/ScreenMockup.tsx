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
  portal: { ko: 'IT 통합 포털 · 통합 업무 알림 · 전사 캘린더', en: 'Integrated IT portal · work alerts · shared calendar' },
  itsm: { ko: 'ITSM · 문의 상세', en: 'ITSM · request detail' },
  manual: { ko: '매뉴얼 · PDF 뷰어', en: 'Manuals · PDF viewer' },
  faq: { ko: 'FAQ · 카테고리별 질문', en: 'FAQ · by category' },
  video: { ko: '교육영상 · 카드 목록', en: 'Training videos' },
  meeting: { ko: '회의실 예약 · 주간 캘린더', en: 'Room booking · weekly view' },
  ai: { ko: 'AI 플랫폼 · 활용 사례 · 투자 효과', en: 'AI platform · use cases & savings' },
  people: { ko: 'People · 인사 정보', en: 'People · HR information' },
  orgchart: { ko: 'People · 조직도', en: 'People · org chart' },
  plan: { ko: '경영계획 · 통합 대시보드', en: 'Business planning · dashboard' },
  cns: { ko: 'Compliance · 공장별 현황 대시보드', en: 'Compliance · factory dashboard' },
  cnsCheck: { ko: 'Compliance · 체크리스트 점검', en: 'Compliance · checklist inspection' },
  peopleOrders: { ko: 'People · 인사 발령', en: 'People · personnel orders' },
  planDist: { ko: '경영계획 · 자료 배포 관리', en: 'Business planning · distribution' },
  aiEnterprise: { ko: 'AI 플랫폼 · ChatGPT Enterprise 현황', en: 'AI platform · ChatGPT Enterprise' },
  systemUsage: { ko: 'System · 플랫폼 사용 이력', en: 'System · platform usage history' },
  systemSso: { ko: 'System · SSO 접속 관리', en: 'System · SSO access' },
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
/** 화면 라벨(메뉴·버튼 이름) — 데이터는 계속 막대로 */
const L = (lang: Lang, ko: string, en: string) => (lang === 'ko' ? ko : en);
/** 고정 패턴의 "자연스러운" 길이 */
const len = (i: number, base: number, spread: number) => base + ((i * 37 + 11) % spread);

/** 왼쪽 아이콘 레일 + 메뉴 사이드바 (ITSM·매뉴얼·FAQ·교육영상 공통) */
function SideNav({ active, items, width = 100, title, labels = [] }: { active: number; items: number; width?: number; title?: string; labels?: string[] }) {
  return (
    <g>
      <R x={0} y={0} w={20} h={300} r={0} fill={S.card} />
      {[0, 1, 2, 3, 4].map((i) => (
        <R key={i} x={5} y={14 + i * 22} w={10} h={10} r={3} fill={i === active ? S.soft : 'none'} stroke={i === active ? S.accent : S.strong} />
      ))}
      <R x={20} y={0} w={width} h={300} r={0} fill={S.surface} />
      <line x1={20 + width} x2={20 + width} y1={0} y2={300} stroke={S.line} />
      {title ? T(30, 20, title, 7.5, S.ink) : B(30, 14, 34, S.ink, 6)}
      {!title && B(30, 25, 50)}
      <line x1={28} x2={12 + width} y1={36} y2={36} stroke={S.line} />
      {Array.from({ length: items }).map((_, i) => (
        <g key={i}>
          {i === 0 && <R x={26} y={42} w={width - 12} h={14} r={4} fill={S.soft} />}
          <circle cx={34} cy={49 + i * 18} r={2.2} fill={i === 0 ? S.accent : S.strong} />
          {labels[i] ? T(40, 51.5 + i * 18, labels[i], 6, i === 0 ? S.ink : S.faint) : B(40, 47 + i * 18, len(i, 26, 30), i === 0 ? S.ink : S.strong)}
        </g>
      ))}
      <R x={26} y={276} w={width - 12} h={16} r={5} fill={S.card} />
      <circle cx={35} cy={284} r={4} fill={S.accent} />
    </g>
  );
}

/* ── 화면별 목업 ───────────────────────────────────────────── */

function Portal({ lang }: { lang: Lang }) {
  return (
    <g>
      <R x={0} y={0} w={480} h={24} r={0} fill={S.card} />
      <circle cx={14} cy={12} r={5.5} fill="none" stroke={S.accent} strokeWidth={1.5} />
      {T(25, 15, L(lang, 'IT 통합 포털', 'IT Portal'), 7.5, S.ink)}
      <R x={390} y={6} w={40} h={12} r={6} fill={S.surface} stroke={S.strong} />
      <circle cx={446} cy={12} r={6} fill={S.strong} />
      {B(455, 10, 18)}
      {/* 앱 바로가기 */}
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i}>
          <R x={8 + i * 59} y={30} w={53} h={30} r={6} fill={S.card} />
          <R x={30 + i * 59} y={35} w={9} h={9} r={2} fill="none" stroke={S.faint} />
          {T(34.5 + i * 59, 55, (lang === 'ko' ? ['SAP', 'PLM', 'SRM', 'MES', 'ITSM', '회의실', '메일', '데이터'] : ['SAP', 'PLM', 'SRM', 'MES', 'ITSM', 'Rooms', 'Mail', 'Data'])[i], 5.5, S.ink, 'middle')}
        </g>
      ))}
      {/* 전자결재 */}
      <R x={8} y={68} w={108} h={108} r={8} fill={S.surface} stroke={S.line} />
      {T(16, 81, L(lang, '전자결재', 'Approvals'), 7, S.ink)}
      <line x1={16} x2={60} y1={98} y2={98} stroke={S.ink} />
      {T(38, 95, L(lang, '결재 대기', 'Pending'), 5.5, S.ink, 'middle')}
      {T(84, 95, L(lang, '진행', 'Active'), 5.5, S.faint, 'middle')}
      <R x={16} y={104} w={92} h={16} r={4} fill={S.card} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <R x={16 + i * 23.5} y={126} w={20} h={30} r={4} fill={S.surface} stroke={S.line} />
          {T(26 + i * 23.5, 141, '0', 8, i === 1 ? S.accent : S.ink, 'middle')}
          {T(26 + i * 23.5, 152, (lang === 'ko' ? ['대기', '진행', '반려', '완료'] : ['Wait', 'Run', 'Back', 'Done'])[i], 4.5, S.faint, 'middle')}
        </g>
      ))}
      {/* 공지 */}
      <R x={122} y={68} w={160} h={108} r={8} fill={S.surface} stroke={S.line} />
      {T(130, 81, L(lang, '공지사항', 'Notices'), 7, S.ink)}
      {Array.from({ length: 6 }).map((_, i) => (
        <g key={i}>
          {B(130, 92 + i * 13, len(i, 70, 40))}
          {B(250, 92 + i * 13, 24)}
        </g>
      ))}
      {/* 업무 알림 */}
      <R x={288} y={68} w={184} h={108} r={8} fill={S.surface} stroke={S.line} />
      {T(296, 81, L(lang, '업무 알림', 'Alerts'), 7, S.ink)}
      <R x={327} y={75} w={12} h={8} r={4} fill={S.accent} />
      {T(333, 81, '6', 5.5, 'var(--on-accent)', 'middle')}
      {Array.from({ length: 6 }).map((_, i) => (
        <g key={i} data-pop>
          <R x={296} y={89 + i * 13.5} w={22} h={9} r={2} fill={S.soft} />
          {/* 업무 알림: 모든 시스템 알림이 한 목록에 */}
          {T(307, 95.5 + i * 13.5, ['SAP', 'PLM', 'ITSM', 'MES', 'SRM', 'ROOM'][i], 5, S.accent, 'middle')}
          {B(324, 92 + i * 13.5, len(i, 56, 36), S.ink)}
          {B(436, 92 + i * 13.5, 28)}
        </g>
      ))}
      {/* 빠른 메뉴 */}
      <R x={8} y={182} w={108} h={112} r={8} fill={S.surface} stroke={S.line} />
      {T(16, 195, L(lang, '바로가기', 'Shortcuts'), 7, S.ink)}
      {Array.from({ length: 9 }).map((_, i) => (
        <R key={i} x={16 + (i % 3) * 31} y={202 + Math.floor(i / 3) * 29} w={27} h={25} r={4} fill={S.card} />
      ))}
      {/* 전체 공지 */}
      <R x={122} y={182} w={160} h={112} r={8} fill={S.surface} stroke={S.line} />
      {T(130, 195, L(lang, '전사 공지', 'Company news'), 7, S.ink)}
      {Array.from({ length: 7 }).map((_, i) => (
        <g key={i}>
          {B(130, 206 + i * 12.5, len(i + 3, 64, 46))}
          {B(250, 206 + i * 12.5, 24)}
        </g>
      ))}
      {/* 캘린더 */}
      <R x={288} y={182} w={184} h={112} r={8} fill={S.surface} stroke={S.line} />
      {T(296, 195, L(lang, '전사 캘린더', 'Company calendar'), 7, S.ink)}
      <R x={418} y={187} w={46} h={11} r={4} fill={S.card} />
      <R x={419} y={188} w={15} h={9} r={3} fill={S.accent} />
      {(lang === 'ko' ? ['월', '주', '일'] : ['M', 'W', 'D']).map((v, i) =>
        T(426.5 + i * 15, 195, v, 5.5, i === 0 ? 'var(--on-accent)' : S.faint, 'middle'),
      )}
      {T(381, 210, '‹  2026.12  ›', 6, S.ink, 'middle')}
      {(lang === 'ko' ? ['일', '월', '화', '수', '목', '금', '토'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S']).map((v, i) =>
        T(308 + i * 24.3, 220, v, 5, i === 0 ? S.accent : S.faint, 'middle'),
      )}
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

function Itsm({ lang }: { lang: Lang }) {
  return (
    <g>
      <SideNav active={0} items={6} title="ITSM" labels={lang === 'ko' ? ['전체 문의', '내 문의', '처리 대기', '진행 중', '완료', '통계'] : ['All requests', 'My requests', 'Waiting', 'In progress', 'Done', 'Stats']} />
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
      {T(136, 71, L(lang, '문의 내용', 'Request'), 7, S.ink)}
      {[0, 1, 2, 3].map((i) => B(144, 82 + i * 9, len(i, 70, 70), S.ink))}
      <R x={144} y={122} w={150} h={92} r={4} fill={S.inner} stroke={S.line} />
      {B(150, 128, 20, S.accent)}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => B(150, 138 + i * 8, 22))}
      <R x={178} y={130} w={110} h={18} r={2} fill={S.card} stroke={S.line} />
      <R x={176} y={152} w={114} h={6} r={1} fill={S.accent} op={0.35} />
      {[0, 1, 2, 3, 4].map((i) => B(184, 164 + i * 9, len(i, 40, 50)))}
      {/* 관리자 답변 */}
      <R x={128} y={228} w={232} h={66} r={8} fill={S.surface} stroke={S.line} pop />
      {T(136, 241, L(lang, '관리자 답변', 'Reply'), 7, S.ink)}
      <R x={136} y={248} w={150} h={14} r={4} fill={S.card} stroke={S.line} />
      <R x={292} y={248} w={62} h={14} r={7} fill={S.accent} />
      {T(323, 257, L(lang, '답변하기', 'Reply'), 6, 'var(--on-accent)', 'middle')}
      {[0, 1].map((i) => B(136, 272 + i * 9, len(i, 120, 60)))}
      {/* 추가 의견 */}
      <R x={366} y={8} w={108} h={286} r={8} fill={S.surface} stroke={S.line} />
      {T(374, 21, L(lang, '추가 의견', 'Follow-ups'), 7, S.ink)}
      {B(374, 28, 54)}
      {B(374, 238, 80)}
      <R x={374} y={246} w={70} h={12} r={4} fill={S.card} stroke={S.line} />
      <R x={448} y={246} w={20} h={12} r={4} fill={S.card} stroke={S.line} />
      <R x={374} y={262} w={70} h={24} r={4} fill={S.card} stroke={S.line} />
      <R x={448} y={262} w={20} h={24} r={4} fill={S.accent} />
    </g>
  );
}

function Manual({ lang }: { lang: Lang }) {
  return (
    <g>
      <R x={0} y={0} w={20} h={300} r={0} fill={S.card} />
      <R x={5} y={36} w={10} h={10} r={3} fill={S.soft} stroke={S.accent} />
      <R x={20} y={0} w={100} h={300} r={0} fill={S.surface} />
      {T(30, 20, L(lang, '매뉴얼', 'Manuals'), 7.5, S.ink)}
      {/* 시스템별 매뉴얼 영역 */}
      {(
        [
          ['SAP', 4, 30],
          ['PLM', 2, 100],
          ['SRM', 2, 146],
          ['MES', 2, 192],
          ['ITSM', 2, 238],
        ] as [string, number, number][]
      ).map(([name, n, y], g) => (
        <g key={name}>
          <R x={26} y={y} w={88} h={14} r={4} fill={g === 0 ? S.soft : S.card} />
          {g === 0 && <line x1={26} x2={26} y1={y} y2={y + 14} stroke={S.accent} strokeWidth={2} />}
          {T(32, y + 9.5, name, 6, g === 0 ? S.accent : S.ink)}
          <path d={g === 0 ? `M104 ${y + 5} l3 3 3 -3` : `M105 ${y + 4} l3 3 -3 3`} fill="none" stroke={S.faint} />
          {Array.from({ length: n }).map((_, i) => (
            <g key={i}>
              {g === 0 && i === 1 && <R x={30} y={y + 17 + i * 12} w={80} h={11} r={3} fill={S.card} />}
              {B(36, y + 21 + i * 12, len(i + g, 34, 30), g === 0 && i === 1 ? S.ink : S.strong, 3.5)}
            </g>
          ))}
        </g>
      ))}
      {/* 썸네일 */}
      <R x={120} y={0} w={60} h={300} r={0} fill={S.card} />
      {T(150, 12, L(lang, '페이지', 'Pages'), 5.5, S.ink, 'middle')}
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
      {T(196, 14.5, L(lang, 'SAP 매뉴얼 뷰어', 'SAP manual viewer'), 7, S.ink)}
      {/* 매뉴얼 본문 검색 */}
      <R x={398} y={4} w={74} h={13} r={4} fill={S.surface} stroke={S.strong} />
      <circle cx={406} cy={10.5} r={2.6} fill="none" stroke={S.faint} />
      {T(412, 13, L(lang, '본문 검색', 'Search'), 5.5, S.faint)}
      <R x={196} y={22} w={276} h={266} r={2} fill={S.surface} />
      {/* 위쪽 여백 없이 페이지 내용을 올려 배치 */}
      <g transform="translate(0 -14)">
      <R x={206} y={48} w={2.5} h={16} r={1} fill={S.accent} />
      {T(214, 61, L(lang, '프로세스 맵', 'Process map'), 11, S.ink)}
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
      </g>
      <R x={404} y={270} w={66} h={16} r={6} fill={S.card} stroke={S.strong} />
      {T(437, 280.5, '1 / 128', 6, S.ink, 'middle')}
    </g>
  );
}

function Faq({ lang }: { lang: Lang }) {
  return (
    <g>
      <SideNav active={2} items={13} title="FAQ" />
      {T(130, 20, L(lang, '자주 묻는 질문', 'FAQ'), 8, S.ink)}
      <R x={322} y={8} w={98} h={16} r={5} fill={S.surface} stroke={S.strong} />
      <circle cx={331} cy={16} r={3} fill="none" stroke={S.faint} />
      {T(338, 18.5, L(lang, '검색', 'Search'), 5.5, S.faint)}
      <R x={426} y={8} w={46} h={16} r={5} fill={S.accent} />
      {T(449, 18.5, '+ FAQ', 6, 'var(--on-accent)', 'middle')}
      <line x1={120} x2={480} y1={32} y2={32} stroke={S.line} />
      <R x={130} y={40} w={58} h={16} r={6} fill={S.surface} stroke={S.line} />
      <circle cx={138} cy={48} r={2.2} fill={S.accent} />
      {T(143, 50.5, L(lang, '전체', 'All'), 6, S.ink)}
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

function Video({ lang }: { lang: Lang }) {
  return (
    <g>
      <SideNav active={3} items={7} title={L(lang, '교육영상', 'Videos')} labels={lang === 'ko' ? ['전체', 'SAP', 'PLM', 'SRM', 'MES', 'ITSM', '기타'] : ['All', 'SAP', 'PLM', 'SRM', 'MES', 'ITSM', 'Other']} />
      {T(130, 20, L(lang, '교육영상', 'Videos'), 8, S.ink)}
      <R x={322} y={8} w={98} h={16} r={5} fill={S.surface} stroke={S.strong} />
      {T(330, 18.5, L(lang, '검색', 'Search'), 5.5, S.faint)}
      <R x={426} y={8} w={46} h={16} r={5} fill={S.accent} />
      {T(449, 18.5, L(lang, '+ 업로드', '+ Upload'), 5.5, 'var(--on-accent)', 'middle')}
      <R x={130} y={36} w={52} h={16} r={6} fill={S.surface} stroke={S.line} />
      <circle cx={138} cy={44} r={2.2} fill={S.accent} />
      {T(143, 46.5, L(lang, '전체', 'All'), 6, S.ink)}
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
            {i === 3 ? (
              // 업로드 직후: 백그라운드 인코딩 진행 중
              <>
                {T(x + 40, y + 33, L(lang, '인코딩 중 62%', 'Encoding 62%'), 5.5, S.accent, 'middle')}
                <R x={x + 10} y={y + 38} w={60} h={3} r={1.5} fill={S.card} />
                <R x={x + 10} y={y + 38} w={37} h={3} r={1.5} fill={S.accent} />
              </>
            ) : (
              <>
                <circle cx={x + 40} cy={y + 31} r={7} fill={S.surface} />
                <path d={`M${x + 38} ${y + 28} v6 l5 -3 z`} fill={S.ink} />
                {/* 챕터 마커가 있는 재생 바 + 자막(CC) 표시 */}
                <line x1={x + 6} x2={x + 54} y1={y + 44} y2={y + 44} stroke={S.strong} strokeWidth={1.5} />
                {[16, 30, 42].map((t) => (
                  <line key={t} x1={x + 6 + t} x2={x + 6 + t} y1={y + 42} y2={y + 46} stroke={S.ink} strokeWidth={0.8} />
                ))}
                <R x={x + 58} y={y + 40} w={16} h={8} r={2} fill={S.ink} op={0.75} />
                {T(x + 66, y + 46, 'CC', 4.5, S.bg, 'middle')}
              </>
            )}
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

function Meeting({ lang }: { lang: Lang }) {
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
      {T(10, 13.5, L(lang, '회의실 예약', 'Room booking'), 8, S.ink)}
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
      {T(112, 37, L(lang, '주간 예약 현황', 'Weekly bookings'), 8, S.ink)}
      {B(270, 31, 60)}
      <R x={378} y={26} w={30} h={14} r={4} fill={S.surface} stroke={S.strong} />
      {T(393, 35.5, L(lang, '오늘', 'Today'), 5.5, S.ink, 'middle')}
      <R x={412} y={26} w={28} h={14} r={4} fill={S.surface} stroke={S.strong} />
      {T(426, 35.5, '‹  ›', 6, S.ink, 'middle')}
      <R x={444} y={26} w={28} h={14} r={4} fill={S.card} />
      <R x={445} y={27} w={13} h={12} r={3} fill={S.accent} />
      {T(451.5, 35.5, L(lang, '주', 'W'), 5.5, 'var(--on-accent)', 'middle')}
      {T(465, 35.5, L(lang, '월', 'M'), 5.5, S.faint, 'middle')}
      {(lang === 'ko' ? ['월', '화', '수', '목', '금'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']).map((v, d) => (
        <g key={d}>
          {T(161.5 + d * 67, 57, v, 6, S.ink, 'middle')}
          <line x1={128 + d * 67} x2={128 + d * 67} y1={46} y2={296} stroke={S.line} />
        </g>
      ))}
      {Array.from({ length: 16 }).map((_, r) => (
        <g key={r}>
          <line x1={104} x2={472} y1={62 + r * 15} y2={62 + r * 15} stroke={S.line} strokeDasharray={r % 2 ? '2 3' : undefined} />
          {r % 2 === 0 && T(108, 69 + r * 15, String(9 + r / 2).padStart(2, '0'), 5, S.faint)}
        </g>
      ))}
      {blocks.map(([d, s, n, hl], i) => (
        <g key={i} data-pop={hl || undefined}>
          <R x={130 + d * 67} y={63 + s * 15} w={63} h={n * 15 - 2} r={4} fill={hl ? S.soft : S.card} stroke={hl ? S.accent : undefined} />
          {B(135 + d * 67, 67 + s * 15, len(i, 22, 26), hl ? S.accent : S.ink, 3)}
          {n > 1 && B(135 + d * 67, 73 + s * 15, 22, S.strong, 3)}
          {/* 참여자(부서·사람) 표시 */}
          {hl &&
            [0, 1, 2].map((k) => <circle key={k} cx={137 + d * 67 + k * 6} cy={s * 15 + 83} r={2.6} fill={S.surface} stroke={S.accent} strokeWidth={0.8} />)}
          {hl && T(156 + d * 67, s * 15 + 85, '+2', 5, S.accent)}
        </g>
      ))}
      <circle cx={458} cy={282} r={11} fill={S.accent} />
      <path d="M458 277 v10 M453 282 h10" stroke="var(--on-accent)" strokeWidth={1.5} />
    </g>
  );
}

/** AI 플랫폼 상단: 검은 바 + 메뉴 (활용 사례·Enterprise 현황 공통) */
function AiTop({ lang, active }: { lang: Lang; active: number }) {
  const left = lang === 'ko' ? ['활용 사례', '내 사례', '팀 구독 AI'] : ['Use cases', 'Mine', 'Team AI'];
  const right = lang === 'ko' ? ['GPT 사례', '구독 AI', 'ChatGPT Ent.', '투자 효과'] : ['GPT cases', 'AI subs', 'ChatGPT Ent.', 'ROI'];
  const rx = [270, 320, 380, 446];
  return (
    <g>
      <R x={0} y={0} w={480} h={22} r={0} fill="#050505" />
      <R x={10} y={5} w={12} h={12} r={3} fill="none" stroke="#f2f2f2" />
      {T(28, 14.5, 'AI PLATFORM', 7, '#f2f2f2')}
      {B(420, 9, 48, '#f2f2f2')}
      {left.map((v, i) => (
        <g key={v}>{T(10 + i * 46, 35, v, 6, i === active ? S.ink : S.faint)}</g>
      ))}
      <line x1={152} x2={152} y1={29} y2={37} stroke={S.line} />
      {right.map((v, i) => (
        <g key={v}>{T(rx[i], 35, v, 6, i + 3 === active ? S.ink : S.faint, 'middle')}</g>
      ))}
      {active < 3 ? (
        <line x1={10 + active * 46} x2={10 + active * 46 + [30, 22, 34][active]} y1={40} y2={40} stroke={S.ink} strokeWidth={1.5} />
      ) : (
        <line x1={rx[active - 3] - 24} x2={rx[active - 3] + 24} y1={40} y2={40} stroke={S.ink} strokeWidth={1.5} />
      )}
      <line x1={0} x2={480} y1={41} y2={41} stroke={S.line} />
    </g>
  );
}

/** AI 플랫폼 · 활용 사례 */
function Ai({ lang }: { lang: Lang }) {
  return (
    <g>
      <AiTop lang={lang} active={0} />
      <R x={0} y={42} w={480} h={52} r={0} fill={S.card} />
      {T(16, 66, L(lang, 'AI 활용 사례', 'AI use cases'), 13, S.ink)}
      {B(16, 76, 96)}
      {/* 투자 효과 요약 */}
      {(lang === 'ko' ? ['절감 시간', '절감 비용'] : ['Hours saved', 'Cost saved']).map((v, i) => (
        <g key={v} data-pop>
          <R x={330 + i * 70} y={50} w={64} h={36} r={6} fill={S.surface} stroke={S.line} />
          {T(337 + i * 70, 61, v, 5.5, S.faint)}
          {B(337 + i * 70, 67, len(i, 22, 14), S.accent, 9)}
          {B(337 + i * 70, 79, 34)}
        </g>
      ))}
      <R x={16} y={104} w={52} h={16} r={5} fill={S.surface} stroke={S.strong} />
      {T(42, 114.5, L(lang, '전체', 'All'), 6, S.ink, 'middle')}
      {T(78, 114.5, L(lang, '업무 자동화', 'Automation'), 6, S.faint)}
      {T(134, 114.5, L(lang, '문서 작성', 'Writing'), 6, S.faint)}
      <R x={340} y={104} w={124} h={16} r={5} fill={S.surface} stroke={S.strong} />
      {T(348, 114.5, L(lang, '사례 검색', 'Search'), 6, S.faint)}
      {T(16, 137, L(lang, '우수 사례', 'Best cases'), 7, S.ink)}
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
            {T(x + 10, y + 50, `♡ ${12 + i * 7}   ◌ ${3 + i}`, 5, S.faint)}
          </g>
        );
      })}
      <line x1={16} x2={352} y1={203} y2={203} stroke={S.line} />
      {[1, 2, 3].map((c) => (
        <line key={c} x1={16 + c * 112} x2={16 + c * 112} y1={148} y2={258} stroke={S.line} />
      ))}
      <g data-pop>
        {T(362, 166, L(lang, '사례별 절감', 'Saved / case'), 5.5, S.faint)}
        {[0, 1, 2, 3].map((k) => (
          <g key={k}>
            {B(362, 176 + k * 18, 30, S.ink, 3.5)}
            <R x={362} y={183 + k * 18} w={90} h={3} r={1.5} fill={S.strong} />
            <R x={362} y={183 + k * 18} w={[70, 52, 38, 24][k]} h={3} r={1.5} fill={S.accent} />
          </g>
        ))}
      </g>
      <R x={16} y={266} w={448} h={34} r={8} fill={S.surface} stroke={S.line} />
      {T(26, 280, L(lang, '활용 통계', 'Usage stats'), 7, S.ink)}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>{B(26 + i * 110, 289, 40)}</g>
      ))}
    </g>
  );
}

function PeopleTabs({ active, lang }: { active: number; lang: Lang }) {
  return (
    <g>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          {i === active && <R x={6 + i * 52} y={4} w={46} h={16} r={5} fill={S.soft} />}
          {T(29 + i * 52, 14.5, (lang === 'ko' ? ['임직원', '조직도', '인사 발령', '조직 변동', '전사 일정'] : ['People', 'Org chart', 'Orders', 'Org changes', 'Calendar'])[i], 6, i === active ? S.accent : S.faint, 'middle')}
        </g>
      ))}
      <R x={402} y={5} w={72} h={14} r={4} fill={S.card} />
      {T(438, 14.5, L(lang, 'SAP 동기화', 'SAP sync'), 6, S.accent, 'middle')}
      <line x1={0} x2={480} y1={24} y2={24} stroke={S.line} />
    </g>
  );
}

function People({ lang }: { lang: Lang }) {
  const tree = [0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2];
  return (
    <g>
      <PeopleTabs active={0} lang={lang} />
      <R x={8} y={30} w={136} h={264} r={8} fill={S.surface} stroke={S.line} />
      {T(16, 46, L(lang, '조직', 'Org'), 8, S.ink)}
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
      {T(160, 49, L(lang, '임직원', 'People'), 8, S.ink)}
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

function OrgChart({ lang }: { lang: Lang }) {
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
      <PeopleTabs active={1} lang={lang} />
      <R x={8} y={30} w={464} h={22} r={7} fill={S.surface} stroke={S.line} />
      {T(16, 43.5, L(lang, '회사', 'Co.'), 6, S.faint)}
      <R x={36} y={34} w={110} h={14} r={4} fill={S.surface} stroke={S.strong} />
      {T(156, 43.5, L(lang, '기준일', 'Date'), 6, S.faint)}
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

function Plan({ lang }: { lang: Lang }) {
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
      {T(28, 18, L(lang, '경영계획', 'Biz plan'), 7, S.ink)}
      <R x={8} y={32} w={76} h={30} r={6} fill={S.surface} stroke={S.line} />
      {T(14, 43, L(lang, '진행 회차', 'Round'), 5, S.faint)}
      {B(14, 49, 56, S.ink, 6)}
      {T(10, 78, L(lang, '메뉴', 'Menu'), 5.5, S.faint)}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          {i === 0 && <R x={6} y={84} w={80} h={15} r={4} fill={S.soft} />}
          <R x={12} y={88 + i * 18} w={7} h={7} r={2} fill="none" stroke={i === 0 ? S.accent : S.faint} />
          {T(24, 94 + i * 18, (lang === 'ko' ? ['대시보드', '이익계획', '중점전략', '경비계획', '공통비 배부'] : ['Dashboard', 'Profit plan', 'Strategy', 'Expenses', 'Cost split'])[i], 6, i === 0 ? S.ink : S.faint)}
        </g>
      ))}
      {T(102, 16, L(lang, '대시보드', 'Dashboard'), 7.5, S.ink)}
      <R x={392} y={6} w={14} h={14} r={4} fill={S.surface} stroke={S.strong} />
      <R x={410} y={6} w={62} h={14} r={4} fill={S.surface} stroke={S.strong} />
      <line x1={92} x2={480} y1={26} y2={26} stroke={S.line} />
      {B(102, 34, 60, S.ink, 9)}
      {B(102, 47, 120)}
      {/* KPI */}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <R x={102 + i * 74} y={58} w={70} h={40} r={6} fill={S.surface} stroke={S.line} />
          {T(108 + i * 74, 68, (lang === 'ko' ? ['진행률', '배포', '제출', '승인', '보완 요청'] : ['Progress', 'Issued', 'Submitted', 'Approved', 'Revise'])[i], 5.5, S.faint)}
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
      {T(110, 116, L(lang, '진행 현황', 'Progress'), 7, S.ink)}
      <R x={360} y={109} w={106} h={11} r={4} fill={S.card} />
      <R x={361} y={110} w={22} h={9} r={3} fill={S.ink} />
      <line x1={102} x2={472} y1={126} y2={126} stroke={S.line} />
      {[0, 1, 2, 3, 4, 5].map((c) => (
        <g key={c}>
          {T(196 + c * 46, 138, (lang === 'ko' ? ['배포', '작성', '제출', '검토', '승인', '확정'] : ['Issue', 'Draft', 'Submit', 'Review', 'Approve', 'Final'])[c], 5.5, S.ink)}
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
      {T(110, 232, L(lang, '항목별 진척', 'By item'), 6.5, S.ink)}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          {B(110, 243 + i * 17, 30, S.ink, 4)}
          <R x={150} y={243 + i * 17} w={100} h={4} r={2} fill={S.strong} />
          <R x={150} y={243 + i * 17} w={20} h={4} r={2} fill={S.accent} />
          {B(256, 243 + i * 17, 18)}
        </g>
      ))}
      <R x={288} y={220} w={90} h={76} r={6} fill={S.surface} stroke={S.line} />
      {T(296, 232, L(lang, '보완 요청', 'Revisions'), 6.5, S.ink)}
      {[0, 1].map((i) => (
        <g key={i}>
          {B(296, 246 + i * 22, 30, S.ink, 4)}
          {B(296, 253 + i * 22, 20)}
          <R x={342} y={246 + i * 22} w={30} h={9} r={4} fill={S.soft} />
        </g>
      ))}
      <R x={384} y={220} w={88} h={76} r={6} fill={S.surface} stroke={S.line} />
      {T(392, 232, L(lang, '최근 활동', 'Activity'), 6.5, S.ink)}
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

function Cns({ lang }: { lang: Lang }) {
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
      {T(29, 12.5, 'Compliance', 7, S.ink)}
      {T(29, 19.5, 'PLATFORM', 4.5, S.faint)}
      <line x1={0} x2={480} y1={26} y2={26} stroke={S.line} />
      {Array.from({ length: 7 }).map((_, i) => (
        <g key={i}>
          <R x={10} y={38 + i * 20} w={7} h={7} r={2} fill="none" stroke={S.faint} />
          {T(22, 44.5 + i * 20, (lang === 'ko' ? ['대시보드', 'Factory Profile', '문서 보관함', 'Audit', '환경', '체크리스트', '설정'] : ['Dashboard', 'Factory Profile', 'Documents', 'Audit', 'Environment', 'Checklists', 'Settings'])[i], 5.5, i === 0 ? S.ink : S.faint)}
        </g>
      ))}
      <circle cx={404} cy={13} r={4} fill="none" stroke={S.faint} />
      {B(416, 11, 54)}
      {/* 제목 */}
      {T(102, 42, L(lang, '대시보드', 'Dashboard'), 8, S.ink)}
      {B(102, 48, 80)}
      {/* KPI 카드 */}
      {[0, 1, 2].map((i) => (
        <g key={i} data-pop>
          <R x={102 + i * 92} y={58} w={86} h={52} r={7} fill={S.surface} stroke={S.line} />
          <path d={`M${106 + i * 92} 58.4 h78`} stroke={S.ink} strokeWidth={2} />
          {T(110 + i * 92, 72, (lang === 'ko' ? ['등록 공장', '보관 문서', 'Audit 진행'] : ['Factories', 'Documents', 'Audits'])[i], 5.5, S.faint)}
          {B(110 + i * 92, 78, len(i, 40, 20), S.ink, 9)}
          {B(110 + i * 92, 96, 50)}
        </g>
      ))}
      {[0, 1].map((i) => (
        <g key={i} data-pop>
          <R x={378 + i * 48} y={58} w={44} h={52} r={7} fill={S.surface} stroke={S.line} />
          {T(384 + i * 48, 74, (lang === 'ko' ? ['만료 임박', '미제출'] : ['Expiring', 'Missing'])[i], 5.5, S.faint)}
          {B(384 + i * 48, 82, 14, i === 0 ? S.accent : S.ink, 9)}
        </g>
      ))}
      {/* 공장별 현황 표 */}
      <R x={102} y={116} w={370} h={130} r={8} fill={S.surface} stroke={S.line} />
      {T(110, 129, L(lang, '공장별 현황', 'By factory'), 6.5, S.ink)}
      {B(146, 124, 26)}
      <R x={178} y={121} w={30} h={10} r={5} fill={S.soft} />
      {B(214, 124, 26)}
      <R x={436} y={121} w={30} h={10} r={5} fill={S.soft} />
      {(lang === 'ko' ? ['Profile', '문서', 'Audit', '환경', '체크'] : ['Profile', 'Docs', 'Audit', 'Env.', 'Check'])
        .map((v, c) => T([208, 262, 312, 360, 418][c], 142, v, 5.5, S.ink))}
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
      {T(110, 265, L(lang, '최근 알림', 'Recent alerts'), 6.5, S.ink)}
      {[0, 1, 2, 3, 4].map((i) => (
        <R key={i} x={210 + i * 23} y={258} w={20} h={9} r={4.5} fill={i === 0 ? S.soft : S.card} />
      ))}
      <R x={110} y={276} w={50} h={9} r={3} fill={S.soft} />
      {B(166, 279, 80, S.ink)}
      <R x={300} y={276} w={22} h={9} r={3} fill="none" stroke={S.ink} />
      <R x={334} y={252} w={138} h={44} r={8} fill={S.surface} stroke={S.line} />
      {T(342, 265, L(lang, '만료 예정 문서', 'Expiring docs'), 6.5, S.ink)}
    </g>
  );
}

/** Compliance · 체크리스트 점검 (원본 화면이 영문 UI라 메뉴는 영문 유지) */
function CnsCheck(_: { lang: Lang }) {
  // 0 Compliant 선택, 1 Not Compliant 선택, 2 미선택
  const result = [0, 0, 1, 0, 2, 0, 2];
  const clauses = ['Transparency', 'Child Labor', 'Forced Labor', 'Harassment', 'Discipline', 'Discrimination', 'Subcontractors'];
  return (
    <g>
      <R x={0} y={0} w={92} h={300} r={0} fill={S.surface} />
      <line x1={92} x2={92} y1={0} y2={300} stroke={S.line} />
      <path d="M12 7 h12 v7 a6 6 0 0 1 -12 0 Z" fill={S.accent} opacity={0.85} />
      {T(29, 12.5, 'Compliance', 7, S.ink)}
      {T(29, 19.5, 'PLATFORM', 4.5, S.faint)}
      <line x1={0} x2={480} y1={26} y2={26} stroke={S.line} />
      {['Factory Profile', 'Document Archive', 'Audit', 'Environment', 'Check List', 'Monitoring', 'Calendar'].map((v, i) => (
        <g key={v}>
          {i === 4 && <R x={5} y={33 + i * 20} w={82} h={15} r={4} fill={S.soft} />}
          <R x={10} y={37 + i * 20} w={7} h={7} r={2} fill="none" stroke={i === 4 ? S.accent : S.faint} />
          {T(22, 43.5 + i * 20, v, 5.5, i === 4 ? S.ink : S.faint)}
        </g>
      ))}
      <circle cx={404} cy={13} r={4} fill="none" stroke={S.faint} />
      {B(416, 11, 54)}
      {/* 탭 */}
      {['ZT & Critical Issue', 'Fire Safety Inspection', 'Status'].map((v, i) => <g key={v}>{T([104, 190, 290][i], 41, v, 6, i === 0 ? S.ink : S.faint)}</g>)}
      <line x1={102} x2={176} y1={46} y2={46} stroke={S.accent} strokeWidth={1.6} />
      <line x1={92} x2={480} y1={47} y2={47} stroke={S.line} />
      {T(102, 64, 'ZT & Critical Issue', 8.5, S.ink)}
      {T(102, 75, 'Monthly, 10th of each month', 5.5, S.faint)}
      {/* 필터 */}
      <R x={102} y={84} w={250} h={22} r={6} fill={S.surface} stroke={S.line} />
      {T(110, 97.5, 'Inspection Month', 5.5, S.faint)}
      <R x={162} y={89} w={56} h={12} r={4} fill={S.surface} stroke={S.strong} />
      {B(168, 93, 30, S.ink, 3.5)}
      {T(226, 97.5, 'Factory', 5.5, S.faint)}
      <R x={252} y={89} w={60} h={12} r={4} fill={S.surface} stroke={S.strong} />
      {B(258, 93, 34, S.ink, 3.5)}
      <path d="M302 94 l2.5 2.5 2.5 -2.5" fill="none" stroke={S.faint} />
      <R x={318} y={89} w={28} h={12} r={4} fill={S.accent} />
      {T(332, 97.3, 'Save', 5.5, 'var(--bg)', 'middle')}
      {/* 점검 표 */}
      <R x={102} y={112} w={370} h={184} r={8} fill={S.surface} stroke={S.line} />
      <R x={103} y={113} w={368} h={15} r={7} fill={S.card} />
      {['NO.', 'CLAUSE', 'ISSUE', 'RESULT'].map((v, i) => <g key={v}>{T([110, 130, 204, 372][i], 123, v, 5.5, S.ink)}</g>)}
      <line x1={102} x2={472} y1={128} y2={128} stroke={S.line} />
      {result.map((s, r) => {
        const y = 130 + r * 23.5;
        return (
          <g key={r} data-pop>
            {r > 0 && <line x1={108} x2={466} y1={y} y2={y} stroke={S.line} />}
            {T(112, y + 13, String(r + 1), 5.5, S.faint)}
            {T(130, y + 13, clauses[r], 5.5, S.ink)}
            {B(204, y + 7, len(r, 110, 50), S.strong, 3.5)}
            {B(204, y + 14, len(r + 3, 60, 70), S.strong, 3.5)}
            <R x={370} y={y + 6} w={42} h={11} r={5.5} fill={s === 0 ? S.soft : S.surface} stroke={s === 0 ? S.accent : S.strong} />
            {T(391, y + 13.5, 'Compliant', 4.8, s === 0 ? S.accent : S.faint, 'middle')}
            <R x={416} y={y + 6} w={50} h={11} r={5.5} fill={S.surface} stroke={s === 1 ? S.ink : S.strong} />
            {T(441, y + 13.5, 'Not Compliant', 4.8, s === 1 ? S.ink : S.faint, 'middle')}
          </g>
        );
      })}
    </g>
  );
}

/** People · 인사 발령 */
function PeopleOrders({ lang }: { lang: Lang }) {
  // 0 신규 입사, 1 부서 이동, 2 직책 변경, 3 퇴사, 4 연동 누락
  const types = [1, 1, 2, 0, 1, 3, 2, 4];
  const typeLabel = lang === 'ko' ? ['신규 입사', '부서 이동', '직책 변경', '퇴사', '연동 누락'] : ['New hire', 'Transfer', 'Title', 'Leaver', 'Sync gap'];
  return (
    <g>
      <PeopleTabs active={2} lang={lang} />
      <R x={8} y={30} w={464} h={264} r={8} fill={S.surface} stroke={S.line} />
      {(lang === 'ko' ? ['전체', '신규 입사', '부서 이동', '직책 변경', '직급 변경', '퇴사', '연동 누락'] : ['All', 'New hires', 'Transfers', 'Titles', 'Grades', 'Leavers', 'Sync gaps']).map((v, i) => (
        <g key={v}>
          <R x={16 + i * 47} y={36} w={44} h={14} r={5} fill={i === 0 ? S.soft : S.surface} stroke={i === 0 ? undefined : S.line} />
          {T(38 + i * 47, 45.5, v, 5.5, i === 0 ? S.accent : i === 6 ? S.ink : S.faint, 'middle')}
        </g>
      ))}
      <line x1={8} x2={472} y1={56} y2={56} stroke={S.line} />
      {/* 필터 */}
      {T(16, 71.5, L(lang, '법인', 'Entity'), 5.5, S.faint)}
      <R x={38} y={62} w={56} h={14} r={4} fill={S.surface} stroke={S.strong} />
      {B(44, 67, 30, S.ink, 3.5)}
      {T(102, 71.5, L(lang, '기간', 'Period'), 5.5, S.faint)}
      <R x={124} y={62} w={50} h={14} r={4} fill={S.surface} stroke={S.strong} />
      {T(178, 71.5, '~', 6, S.faint)}
      <R x={186} y={62} w={50} h={14} r={4} fill={S.surface} stroke={S.strong} />
      {B(130, 67, 34, S.ink, 3.5)}
      {B(192, 67, 34, S.ink, 3.5)}
      {(lang === 'ko' ? ['7일', '30일', '90일'] : ['7d', '30d', '90d']).map((v, i) => (
        <g key={v}>
          <R x={244 + i * 26} y={62} w={23} h={14} r={4} fill={i === 0 ? S.ink : S.surface} stroke={i === 0 ? undefined : S.strong} op={i === 0 ? 0.85 : undefined} />
          {T(255.5 + i * 26, 71.5, v, 5.5, i === 0 ? 'var(--bg)' : S.faint, 'middle')}
        </g>
      ))}
      <R x={330} y={62} w={90} h={14} r={4} fill={S.surface} stroke={S.strong} />
      <circle cx={338} cy={69} r={2.6} fill="none" stroke={S.faint} />
      {T(344, 71.5, L(lang, '이름·사번 검색', 'Name / ID'), 5.5, S.faint)}
      <R x={426} y={62} w={40} h={14} r={4} fill={S.surface} stroke={S.strong} />
      {T(446, 71.5, L(lang, '엑셀', 'Excel'), 5.5, S.ink, 'middle')}
      {/* 표 */}
      <R x={14} y={82} w={452} h={14} r={4} fill={S.card} />
      {(lang === 'ko' ? ['변경일', '유형', '사번', '이름', '직책', '현재 부서', '이전 → 이후'] : ['Date', 'Type', 'ID', 'Name', 'Title', 'Dept.', 'Before → After']).map((v, i) => (
        <g key={v}>{T([20, 70, 124, 166, 208, 254, 340][i], 91.5, v, 5.5, S.ink)}</g>
      ))}
      {types.map((tp, r) => {
        const y = 98 + r * 19;
        return (
          <g key={r} data-pop>
            {r > 0 && <line x1={14} x2={466} y1={y} y2={y} stroke={S.line} />}
            {B(20, y + 8, 36, S.strong, 3.5)}
            <R x={66} y={y + 4.5} w={42} h={10} r={5} fill={tp === 1 ? S.soft : tp === 2 ? S.card : S.surface} stroke={tp === 3 ? S.ink : tp === 4 ? S.accent : tp === 0 ? S.strong : undefined} dash={tp === 4} />
            {T(87, y + 11.5, typeLabel[tp], 5, tp === 1 || tp === 4 ? S.accent : S.ink, 'middle')}
            {B(124, y + 8, 30, S.strong, 3.5)}
            {B(166, y + 8, len(r, 18, 14), S.ink, 3.5)}
            {B(208, y + 8, len(r, 20, 14), S.strong, 3.5)}
            {B(254, y + 8, len(r, 40, 30), S.ink, 3.5)}
            {B(340, y + 8, len(r, 30, 24), S.strong, 3.5)}
            {T(400, y + 11, '→', 6, S.faint)}
            {B(412, y + 8, len(r + 2, 28, 24), tp === 3 ? S.strong : S.ink, 3.5)}
          </g>
        );
      })}
      <line x1={14} x2={466} y1={250} y2={250} stroke={S.line} />
    </g>
  );
}

/** 경영계획 · 자료 배포 관리 */
function PlanDist({ lang }: { lang: Lang }) {
  const steps = lang === 'ko' ? ['이익계획', '중점추진전략', '경비계획', '공통비 배부안', '직간접비', '손익계산서'] : ['Profit plan', 'Key strategy', 'Expenses', 'Cost split', 'Direct/indirect', 'P&L'];
  // 0 배포 완료, 1 일부 배포, 2 배포 전
  const status = [0, 0, 1, 2, 2, 2];
  const pill = lang === 'ko' ? ['배포 완료', '일부 배포', '배포 전'] : ['Issued', 'Partial', 'Draft'];
  const kv = lang === 'ko' ? ['기준 양식', '제출 파일', '제출기한', '배포 / 승인'] : ['Form', 'Files', 'Due', 'Issued / OK'];
  return (
    <g>
      <R x={0} y={0} w={92} h={300} r={0} fill={S.card} />
      <R x={8} y={8} w={14} h={14} r={4} fill={S.surface} />
      {T(28, 18, L(lang, '경영계획', 'Biz plan'), 7, S.ink)}
      <R x={8} y={32} w={76} h={30} r={6} fill={S.surface} stroke={S.line} />
      {T(14, 43, L(lang, '현재 계획 회차', 'Current round'), 5, S.faint)}
      {B(14, 49, 56, S.ink, 6)}
      {T(10, 78, 'WORKSPACE', 5, S.faint)}
      {(lang === 'ko' ? ['통합 대시보드', '자료 배포 관리', '제출·검토 관리', '조직·사용자', '기준정보'] : ['Dashboard', 'Distribution', 'Review', 'Org & users', 'Master data']).map((v, i) => (
        <g key={v}>
          {i === 1 && <R x={6} y={102} w={80} h={15} r={4} fill={S.soft} />}
          <R x={12} y={88 + i * 18} w={7} h={7} r={2} fill="none" stroke={i === 1 ? S.accent : S.faint} />
          {T(24, 94 + i * 18, v, 6, i === 1 ? S.ink : S.faint)}
        </g>
      ))}
      {T(102, 16, L(lang, '자료 배포 관리', 'Distribution'), 7.5, S.ink)}
      <line x1={92} x2={480} y1={26} y2={26} stroke={S.line} />
      {T(102, 43, L(lang, '단계별 자료 배포', 'Stage distribution'), 9, S.ink)}
      {B(102, 48, 120)}
      <R x={392} y={33} w={80} h={16} r={5} fill={S.surface} stroke={S.strong} />
      {T(432, 43.5, L(lang, '회차·단계 설정', 'Rounds & stages'), 5.5, S.ink, 'middle')}
      {/* KPI */}
      {(lang === 'ko' ? ['대상 조직', '배포 진행', '제출 완료', '승인 완료', '보완 요청'] : ['Teams', 'Issued', 'Submitted', 'Approved', 'Revise']).map((v, i) => (
        <g key={v}>
          <R x={102 + i * 74} y={58} w={70} h={26} r={6} fill={S.surface} stroke={S.line} />
          {T(108 + i * 74, 68, v, 5.5, S.faint)}
          {B(108 + i * 74, 73, len(i, 16, 16), i === 3 ? S.accent : S.ink, 6)}
        </g>
      ))}
      {/* 단계 카드 */}
      {steps.map((name, i) => {
        const x = 102 + (i % 3) * 124;
        const y = 90 + Math.floor(i / 3) * 98;
        const s = status[i];
        return (
          <g key={name} data-pop>
            <R x={x} y={y} w={118} h={92} r={7} fill={S.surface} stroke={S.line} />
            <circle cx={x + 11} cy={y + 12} r={5.5} fill={s === 2 ? S.card : S.soft} />
            {T(x + 11, y + 14.2, String(i + 1), 5.5, s === 2 ? S.faint : S.accent, 'middle')}
            {T(x + 20, y + 14.5, name, 6.2, S.ink)}
            <R x={x + 80} y={y + 7} w={32} h={10} r={5} fill={s === 0 ? S.soft : s === 1 ? S.card : S.surface} stroke={s === 2 ? S.strong : undefined} />
            {T(x + 96, y + 13.6, pill[s], 4.6, s === 0 ? S.accent : S.faint, 'middle')}
            <line x1={x + 6} x2={x + 112} y1={y + 23} y2={y + 23} stroke={S.line} />
            {kv.map((k, j) => (
              <g key={k}>
                {T(x + 8, y + 33 + j * 10, k, 4.8, S.faint)}
                {B(x + 52, y + 30 + j * 10, j === 3 ? 24 : len(i + j, 30, 26), j === 3 && s !== 2 ? S.accent : S.strong, 3.2)}
              </g>
            ))}
            {[0, 1, 2].map((c) => (
              <R key={c} x={x + 8 + c * 26} y={y + 66} w={23} h={8} r={4} fill={s === 2 || (s === 1 && c === 2) ? S.surface : S.soft} stroke={s === 2 || (s === 1 && c === 2) ? S.strong : undefined} />
            ))}
            <R x={x + 6} y={y + 78} w={51} h={10} r={4} fill={S.surface} stroke={S.strong} />
            {T(x + 31.5, y + 84.8, L(lang, '양식 관리', 'Forms'), 4.8, S.ink, 'middle')}
            <R x={x + 61} y={y + 78} w={51} h={10} r={4} fill={s === 2 ? S.surface : S.ink} stroke={s === 2 ? S.strong : undefined} op={s === 2 ? undefined : 0.85} />
            {T(x + 86.5, y + 84.8, L(lang, '배포 관리', 'Distribute'), 4.8, s === 2 ? S.ink : 'var(--bg)', 'middle')}
          </g>
        );
      })}
    </g>
  );
}

/** AI 플랫폼 · ChatGPT Enterprise 현황 */
function AiEnterprise({ lang }: { lang: Lang }) {
  const grid = (y: number, title: string, labels: string[], accentIdx: number) => (
    <g>
      <R x={16} y={y} w={448} h={86} r={8} fill={S.surface} stroke={S.line} />
      {T(26, y + 15, title, 7, S.ink)}
      {labels.map((v, i) => (
        <g key={v} data-pop>
          <R x={24 + i * 110} y={y + 22} w={104} h={56} r={6} fill={S.card} />
          {T(32 + i * 110, y + 34, v, 5.5, S.faint)}
          {B(32 + i * 110, y + 40, len(i, 26, 22), i === accentIdx ? S.accent : S.ink, 11)}
          {B(32 + i * 110, y + 58, len(i + 2, 40, 30))}
          <R x={32 + i * 110} y={y + 67} w={88} h={3} r={1.5} fill={S.strong} />
          <R x={32 + i * 110} y={y + 67} w={len(i, 20, 60)} h={3} r={1.5} fill={i === accentIdx ? S.accent : S.faint} />
        </g>
      ))}
    </g>
  );
  return (
    <g>
      <AiTop lang={lang} active={5} />
      <R x={0} y={42} w={480} h={40} r={0} fill={S.card} />
      {T(16, 63, L(lang, 'ChatGPT Enterprise 현황', 'ChatGPT Enterprise'), 12, S.ink)}
      {B(16, 71, 170)}
      {(lang === 'ko' ? ['요약', '사용량', '보안', '플러그인·에이전트', 'ChatGPT', 'Codex'] : ['Summary', 'Usage', 'Security', 'Plugins·agents', 'ChatGPT', 'Codex']).map((v, i) => {
        const x = [16, 56, 96, 136, 214, 260][i];
        return (
          <g key={v}>
            {i === 0 && <R x={x} y={88} w={34} h={14} r={5} fill={S.surface} stroke={S.strong} />}
            {T(i === 0 ? x + 17 : x + 4, 97.5, v, 5.8, i === 0 ? S.ink : S.faint, i === 0 ? 'middle' : 'start')}
          </g>
        );
      })}
      <R x={400} y={88} w={64} h={14} r={4} fill={S.surface} stroke={S.strong} />
      {T(406, 97.5, L(lang, '최근 30일', 'Last 30d'), 5.5, S.ink)}
      <path d="M454 94 l2.5 2.5 2.5 -2.5" fill="none" stroke={S.faint} />
      {grid(200, L(lang, '라이선스 활용', 'License use'), lang === 'ko' ? ['활성 라이선스', '실사용자', '아직 사용 없음', '사용 저조'] : ['Active seats', 'Active users', 'Not used yet', 'Low usage'], 1)}
      {grid(108, L(lang, '사용량 · 비용', 'Usage & cost'), lang === 'ko' ? ['크레딧', '메시지', '토큰', 'Codex 코드'] : ['Credits', 'Messages', 'Tokens', 'Codex code'], 0)}
      <R x={16} y={292} w={448} h={20} r={8} fill={S.surface} stroke={S.line} />
    </g>
  );
}

/** System 플랫폼 공통 사이드바: 모든 플랫폼을 관리하는 운영 메뉴 6개 */
function SystemSide({ lang, active }: { lang: Lang; active: number }) {
  const menus =
    lang === 'ko'
      ? ['플랫폼 사용 이력', '플랫폼 공통 코드', 'SSO 접속 관리', '외부 접속 관리', '플랫폼 알림 관리', 'SSO 접속 관리 이력']
      : ['Usage history', 'Common codes', 'SSO access', 'External access', 'Notifications', 'Access history'];
  return (
    <g>
      <R x={0} y={0} w={92} h={300} r={0} fill={S.surface} />
      <line x1={92} x2={92} y1={0} y2={300} stroke={S.line} />
      <R x={10} y={6} w={14} h={14} r={4} fill={S.accent} op={0.85} />
      {T(17, 15.5, 'S', 7, 'var(--bg)', 'middle')}
      {T(29, 12.5, 'System', 7, S.ink)}
      {T(29, 19.5, 'PLATFORM', 4.5, S.faint)}
      <line x1={0} x2={480} y1={26} y2={26} stroke={S.line} />
      {menus.map((v, i) => (
        <g key={v}>
          {i === active && <R x={5} y={33 + i * 20} w={82} h={15} r={4} fill={S.soft} />}
          <R x={10} y={37 + i * 20} w={7} h={7} r={2} fill="none" stroke={i === active ? S.accent : S.faint} />
          {T(22, 43.5 + i * 20, v, 5.5, i === active ? S.ink : S.faint)}
        </g>
      ))}
      <circle cx={404} cy={13} r={4} fill="none" stroke={S.faint} />
      {B(416, 11, 54)}
    </g>
  );
}

/** System · 플랫폼 사용 이력: 누가 언제 어느 플랫폼·화면을 썼는지 */
function SystemUsage({ lang }: { lang: Lang }) {
  // 0 화면 조회, 1 플랫폼 접속
  const types = [0, 0, 1, 0, 1, 0, 0, 0];
  const cols = lang === 'ko' ? ['일시', '유형', '플랫폼', '화면', '아이디', '이름', '부서', 'IP'] : ['Time', 'Type', 'Platform', 'Screen', 'ID', 'Name', 'Dept.', 'IP'];
  const cx = [110, 168, 206, 252, 318, 350, 380, 432];
  return (
    <g>
      <SystemSide lang={lang} active={0} />
      {T(102, 40, L(lang, '플랫폼 사용 이력', 'Platform usage history'), 8, S.ink)}
      {B(102, 46, 120)}
      {/* 기간·필터 */}
      {[0, 1].map((i) => (
        <g key={i}>
          <R x={102 + i * 62} y={56} w={54} h={13} r={4} fill={S.surface} stroke={S.strong} />
          {B(108 + i * 62, 60.5, 34, S.ink, 3.5)}
        </g>
      ))}
      {T(158.5, 65, '~', 6, S.faint, 'middle')}
      {(lang === 'ko' ? ['오늘', '7일', '30일', '90일'] : ['Today', '7d', '30d', '90d']).map((v, i) => (
        <g key={v}>
          <R x={226 + i * 22} y={56} w={20} h={13} r={6.5} fill={i === 1 ? S.accent : S.surface} stroke={i === 1 ? undefined : S.strong} />
          {T(236 + i * 22, 64.8, v, 5, i === 1 ? 'var(--bg)' : S.faint, 'middle')}
        </g>
      ))}
      {[316, 364].map((x, i) => (
        <g key={x}>
          <R x={x} y={56} w={44} h={13} r={4} fill={S.surface} stroke={S.strong} />
          {T(x + 5, 64.8, (lang === 'ko' ? ['전체 플랫폼', '전체 유형'] : ['All platforms', 'All types'])[i], 4.6, S.faint)}
        </g>
      ))}
      <R x={412} y={56} w={60} h={13} r={4} fill={S.surface} stroke={S.strong} />
      {T(417, 64.8, L(lang, '아이디·이름 검색', 'ID / name'), 4.6, S.faint)}
      {/* 상세 이력 표 */}
      <R x={102} y={76} w={370} h={152} r={8} fill={S.surface} stroke={S.line} />
      {T(110, 89, L(lang, '상세 이력', 'Details'), 6.5, S.ink)}
      {B(146, 85, 18)}
      <R x={420} y={81} w={46} h={11} r={4} fill={S.surface} stroke={S.strong} />
      {T(443, 88.6, L(lang, '엑셀 다운로드', 'Excel'), 4.8, S.ink, 'middle')}
      <R x={103} y={95} w={368} h={11} r={0} fill={S.card} />
      {cols.map((v, i) => <g key={v}>{T(cx[i], 102.5, v, 5, S.ink)}</g>)}
      {types.map((t, r) => {
        const y = 110 + r * 13.5;
        return (
          <g key={r} data-pop>
            {r > 0 && <line x1={106} x2={468} y1={y - 3} y2={y - 3} stroke={S.line} />}
            {B(110, y + 2, 46, S.strong, 3.5)}
            <circle cx={170} cy={y + 3.8} r={1.8} fill={t === 0 ? S.accent : S.ink} />
            {B(175, y + 2, t === 0 ? 20 : 24, S.strong, 3.5)}
            {B(206, y + 2, len(r, 28, 16), S.ink, 3.5)}
            {B(252, y + 2, t === 1 ? 6 : len(r + 2, 34, 26), S.strong, 3.5)}
            {B(318, y + 2, 22, S.strong, 3.5)}
            {B(350, y + 2, 18, S.ink, 3.5)}
            {B(380, y + 2, len(r, 30, 18), S.strong, 3.5)}
            {B(432, y + 2, 30, S.strong, 3.5)}
          </g>
        );
      })}
      {/* 페이지 */}
      {[0, 1, 2, 3].map((i) => (
        <R key={i} x={258 + i * 16 + (i > 1 ? 18 : 0)} y={217} w={12} h={8} r={3} fill={S.surface} stroke={S.strong} />
      ))}
      {B(290, 219.5, 14, S.faint, 3)}
      {/* 요약 카드 */}
      {(lang === 'ko' ? ['총 이력 건수', '이용자 수', '이용 부서 수', '일 평균 이력'] : ['Total logs', 'Users', 'Departments', 'Daily avg.']).map((v, i) => (
        <g key={v} data-pop>
          <R x={102 + i * 94} y={234} w={88} h={34} r={7} fill={S.surface} stroke={S.line} />
          {T(110 + i * 94, 246, v, 5, S.faint)}
          {B(110 + i * 94, 252, len(i, 18, 14), S.ink, 9)}
        </g>
      ))}
      {/* 비율·시간대 차트 */}
      {(lang === 'ko' ? ['유형 비율', '플랫폼별 비율', '시간대별 이용'] : ['By type', 'By platform', 'By hour']).map((v, i) => (
        <g key={v}>
          <R x={102 + i * 125} y={274} w={119} h={30} r={7} fill={S.surface} stroke={S.line} />
          {T(110 + i * 125, 286, v, 5.5, S.ink)}
          {i < 2 ? (
            <path d={`M${146 + i * 125} 304 a16 16 0 0 1 32 0`} fill={i === 0 ? S.accent : S.ink} opacity={0.75} />
          ) : (
            [0, 1, 2, 3, 4, 5, 6].map((k) => <rect key={k} x={366 + k * 13} y={302 - len(k, 4, 10)} width={6} height={len(k, 4, 10)} fill={k === 4 ? S.accent : S.strong} />)
          )}
        </g>
      ))}
    </g>
  );
}

/** System · SSO 접속 관리: 플랫폼별로 들어올 수 있는 부서·사람과 권한 */
function SystemSso({ lang }: { lang: Lang }) {
  const chips = lang === 'ko' ? ['전체', 'AI', 'People', '경영계획', 'Compliance', 'System'] : ['All', 'AI', 'People', 'Planning', 'Compliance', 'System'];
  const chipW = [24, 20, 30, 34, 42, 30];
  const chipX = chipW.map((_, i) => 102 + chipW.slice(0, i).reduce((acc, w) => acc + w + 4, 0));
  const platName = lang === 'ko' ? ['Compliance', '경영계획', 'People'] : ['Compliance', 'Planning', 'People'];
  // [플랫폼, 관리자 여부, 접근 범위(0 지정 인원 · 1 부서 전체)]
  const rows = [
    [0, 1, 0], [0, 1, 1], [0, 1, 0], [0, 1, 0], [0, 1, 0],
    [1, 1, 1], [1, 1, 0], [1, 0, 1], [1, 0, 0],
    [2, 1, 0], [2, 0, 1], [2, 0, 0],
  ];
  const cols = lang === 'ko'
    ? ['플랫폼', '대상', '권한', '접근 범위', '지정 인원', '사용', '비고']
    : ['Platform', 'Target', 'Role', 'Scope', 'Members', 'On', 'Note'];
  const cx = [108, 146, 248, 284, 324, 384, 402];
  return (
    <g>
      <SystemSide lang={lang} active={2} />
      {T(102, 40, L(lang, 'SSO 접속 관리', 'SSO access'), 8, S.ink)}
      {B(102, 46, 150)}
      {/* 플랫폼 필터 칩 */}
      {chips.map((v, i) => (
        <g key={v}>
          <R x={chipX[i]} y={56} w={chipW[i]} h={13} r={6.5} fill={i === 0 ? S.soft : S.surface} stroke={i === 0 ? S.accent : S.strong} />
          {T(chipX[i] + 5, 64.6, v, 4.6, i === 0 ? S.ink : S.faint)}
          {B(chipX[i] + chipW[i] - 8, 61.2, 4, i === 0 ? S.accent : S.faint, 3)}
        </g>
      ))}
      {/* 검색 · 엑셀 · 권한 추가 */}
      <R x={306} y={56} w={72} h={13} r={4} fill={S.surface} stroke={S.strong} />
      {T(311, 64.6, L(lang, '부서·이름·사번 검색', 'Dept / name / ID'), 4.4, S.faint)}
      <R x={382} y={56} w={40} h={13} r={4} fill={S.surface} stroke={S.strong} />
      {T(402, 64.6, L(lang, '엑셀 다운로드', 'Excel'), 4.4, S.ink, 'middle')}
      <R x={426} y={56} w={46} h={13} r={4} fill={S.accent} />
      {T(449, 64.6, L(lang, '+ 접속 권한 추가', '+ Add access'), 4.4, 'var(--bg)', 'middle')}
      {/* 권한 표 */}
      <R x={102} y={76} w={370} h={222} r={8} fill={S.surface} stroke={S.line} />
      <R x={103} y={77} w={368} h={14} r={7} fill={S.card} />
      {cols.map((v, i) => <g key={v}>{T(cx[i], 86.5, v, 5, S.ink)}</g>)}
      <line x1={102} x2={472} y1={91} y2={91} stroke={S.line} />
      {rows.map(([p, admin, scope], r) => {
        const y = 96 + r * 16.6;
        return (
          <g key={r} data-pop>
            {r > 0 && <line x1={108} x2={466} y1={y - 4} y2={y - 4} stroke={S.line} />}
            {T(108, y + 5, platName[p], 4.8, S.ink)}
            {/* 대상: 법인 · 부서 (이름 대신 막대) */}
            {B(146, y + 2, 26, S.ink, 3.5)}
            {B(175, y + 2, 10, S.faint, 3)}
            {B(190, y + 2, len(r, 24, 26), S.ink, 3.5)}
            {B(len(r, 24, 26) + 193, y + 2, 10, S.faint, 3)}
            <R x={248} y={y - 0.5} w={admin ? 22 : 28} h={8} r={2.5} fill={admin ? S.soft : S.card} />
            {T(admin ? 259 : 262, y + 5.2, admin ? L(lang, '관리자', 'Admin') : L(lang, '일반 사용자', 'User'), 4, admin ? S.accent : S.faint, 'middle')}
            {T(284, y + 5, scope ? L(lang, '부서 전체', 'Whole dept') : L(lang, '지정 인원', 'Named'), 4.6, S.ink)}
            {scope ? T(324, y + 5, '–', 5, S.faint) : B(324, y + 2, len(r, 18, 34), S.strong, 3.5)}
            {T(384, y + 5, L(lang, '사용', 'On'), 4.6, S.ink)}
            {B(402, y + 2, 34, S.faint, 3)}
            <R x={444} y={y - 1} w={22} h={9} r={3} fill={S.surface} stroke={S.strong} />
            {T(455, y + 5.2, L(lang, '수정', 'Edit'), 4.4, S.ink, 'middle')}
          </g>
        );
      })}
    </g>
  );
}

const SCREENS: Record<ScreenKey, (p: { lang: Lang }) => ReactNode> = {
  cns: Cns,
  portal: Portal,
  itsm: Itsm,
  manual: Manual,
  faq: Faq,
  video: Video,
  meeting: Meeting,
  ai: Ai,
  people: People,
  orgchart: OrgChart,
  plan: Plan,
  cnsCheck: CnsCheck,
  peopleOrders: PeopleOrders,
  planDist: PlanDist,
  aiEnterprise: AiEnterprise,
  systemUsage: SystemUsage,
  systemSso: SystemSso,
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
   * 그 안으로 화면 내용이 채워지고 메모 옆에 체크(반영됨). 펜 선은 남아 완성본도 스케치로 보임.
   */
  sketch?: boolean;
  /** 아직 화면에 들어오기 전: 빈 종이만 보이고 내용은 숨김 */
  pending?: boolean;
  /** 스케치 시작 지연(ms). 여러 목업을 차례로 재생할 때 사용 */
  sketchDelay?: number;
  /** 스케치 과정 없이 실제 화면 위에 메모만 그려 넣음 (카드 캐러셀용) */
  annotate?: boolean;
  className?: string;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

export default function ScreenMockup({ kind, lang, active = true, decorative = false, sketch = false, pending = false, sketchDelay = 0, annotate = false, className = '' }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/:/g, '');
  const clipId = `clip-${uid}`;
  const Screen = SCREENS[kind];
  const notes = sketch || annotate ? (SKETCH_NOTES[kind] ?? []) : [];

  // 스케치 모드 (그리기 전 화면이 잠깐 보이지 않도록 layout effect)
  useLayoutEffect(() => {
    const root = ref.current;
    if (!sketch || !root || !active) return;
    const real = root.querySelector<SVGGElement>('[data-real]')!;
    const realWipe = root.querySelector<SVGRectElement>('[data-real-wipe]')!;
    const layer = root.querySelector<SVGGElement>('[data-sketch]')!;
    const wipes = [...root.querySelectorAll<SVGRectElement>('[data-wipe]')];
    const marks = [...root.querySelectorAll<SVGPathElement>('[data-mark]')];
    const checks = [...root.querySelectorAll<SVGPathElement>('[data-check]')];

    // 목업의 박스를 읽어 손그림 선으로 따라 그림 (작은 장식·배경 전체는 제외)
    const boxes = [...real.querySelectorAll<SVGRectElement>('rect')]
      .map((r) => ({ x: +r.getAttribute('x')!, y: +r.getAttribute('y')!, w: +r.getAttribute('width')!, h: +r.getAttribute('height')! }))
      .filter((b) => b.w >= 20 && b.h >= 9 && !(b.w >= 470 && b.h >= 290))
      .sort((a, b) => b.w * b.h - a.w * a.h)
      .slice(0, 40)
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
    utils.set(realWipe, { width: 0 });

    // 왼쪽 → 오른쪽: 상자의 가로 위치가 곧 펜을 대는 시각. 내용은 펜을 뒤따라 드러나고 메모가 마지막
    const SWEEP = 650;
    const tl = createTimeline({ defaults: { ease: 'outSine' }, delay: 100 + sketchDelay });
    drawStrokes.forEach((d, i) => tl.add(d, { draw: ['0 0', '0 1'], duration: 300 }, (boxes[i].x / 480) * SWEEP));
    tl.add(realWipe, { width: [0, 480], duration: SWEEP + 100, ease: 'linear' }, 200);
    // 메모도 왼쪽 것부터, 앞 메모가 끝나기 전에 이어서
    const order = wipes.map((_, i) => i).sort((m, n) => +wipes[m].getAttribute('x')! - +wipes[n].getAttribute('x')!);
    order.forEach((n, k) => {
      const at = SWEEP + 200 + k * 180;
      tl.add(noteMarks[n], { draw: ['0 0', '0 1'], duration: 260 }, at).add(wipes[n], { width: [0, Number(wipes[n].dataset.w)], duration: 300, ease: 'linear' }, at + 100);
    });
    if (checks.length) tl.add(drawChecks, { draw: ['0 0', '0 1'], duration: 180, ease: 'outQuad', delay: stagger(80) });

    return () => {
      tl.revert();
      strokes.forEach((p) => p.remove());
    };
  }, [active, kind, sketch, sketchDelay]);

  // 메모만 모드: 슬라이드가 보일 때마다 동그라미·화살표 → 글씨 → 체크 순으로 그림
  useLayoutEffect(() => {
    const root = ref.current;
    if (sketch || !annotate || !root || !active) return;
    const wipes = [...root.querySelectorAll<SVGRectElement>('[data-wipe]')];
    if (prefersReducedMotion()) {
      wipes.forEach((w) => w.setAttribute('width', w.dataset.w!));
      return;
    }
    const marks = [...root.querySelectorAll<SVGPathElement>('[data-mark]')];
    const noteMarks = wipes.map((_, i) => svg.createDrawable(marks.filter((m) => m.dataset.note === String(i))));
    const drawChecks = svg.createDrawable([...root.querySelectorAll<SVGPathElement>('[data-check]')]);
    utils.set([...noteMarks.flat(), ...drawChecks], { draw: '0 0' });
    const tl = createTimeline({ defaults: { ease: 'inOutSine' }, delay: 500 });
    wipes.forEach((w, i) => {
      tl.add(noteMarks[i], { draw: ['0 0', '0 1'], duration: 380, delay: stagger(100) }, i === 0 ? 0 : '+=80').add(
        w,
        { width: [0, Number(w.dataset.w)], duration: 550, ease: 'linear' },
        '-=220',
      );
    });
    tl.add(drawChecks, { draw: ['0 0', '0 1'], duration: 240, ease: 'outQuad', delay: stagger(150) }, '+=100');
    return () => {
      tl.revert();
    };
  }, [active, kind, annotate, sketch, lang]);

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
          <rect x={0} y={0} width={480} height={300} />
        </clipPath>
        {/* 화면 내용을 좌 → 우로 드러내는 가림막 */}
        <clipPath id={`${uid}-real`}>
          <rect data-real-wipe x={0} y={0} width={480} height={300} />
        </clipPath>
        {notes.map((n, i) => (
          <clipPath key={i} id={`${uid}-note-${i}`}>
            <rect data-wipe data-w={noteWidth(n, lang)} x={n.x - 2} y={n.y - 14} width={0} height={20} />
          </clipPath>
        ))}
      </defs>
      <g clipPath={`url(#${clipId})`} visibility={pending ? 'hidden' : undefined}>
        <rect x={0} y={0} width={480} height={300} fill={S.bg} />
        <g data-real clipPath={`url(#${uid}-real)`}>
          <Screen lang={lang} />
        </g>
        {notes.length > 0 && (
          <>
            {/* 펜 스케치 (선은 effect 에서 목업 박스를 읽어 생성) */}
            {sketch && <g data-sketch fill="none" stroke="var(--sk-line)" strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" />}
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
      <path d={roughRect(2, 2, 476, 296, 11)} fill="none" stroke="var(--sk-line)" strokeWidth={1.2} strokeLinecap="round" />
    </svg>
  );
}
