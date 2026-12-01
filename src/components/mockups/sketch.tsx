import type { Lang, ScreenKey } from '../../data/types';

/*
 * 목업 위에 얹는 "기획 스케치" 레이어 도우미.
 *  · roughRect: 목업의 박스를 펜으로 따라 그린 듯한 흔들리는 선
 *  · SKETCH_NOTES: 화면별 손글씨 메모(동그라미·화살표·글씨·체크)
 * 좌표는 ScreenMockup 의 viewBox(480×300) 기준.
 */

function prng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647 - 0.5; // -0.5 ~ 0.5
  };
}

function roughLine(x1: number, y1: number, x2: number, y2: number, seed: number, wobble = 1.4) {
  const r = prng(seed);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  // 양 끝을 선 방향으로 조금 더 늘려 펜이 지나친 느낌
  const ox = (dx / len) * 2.2;
  const oy = (dy / len) * 2.2;
  const sx = x1 - ox * (0.5 + r()) + r() * wobble;
  const sy = y1 - oy * (0.5 + r()) + r() * wobble;
  const ex = x2 + ox * (0.5 + r()) + r() * wobble;
  const ey = y2 + oy * (0.5 + r()) + r() * wobble;
  const bend = r() * wobble * 2;
  const mx = (sx + ex) / 2 - (dy / len) * bend;
  const my = (sy + ey) / 2 + (dx / len) * bend;
  return `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
}

export function roughRect(x: number, y: number, w: number, h: number, seed: number) {
  return [
    roughLine(x, y, x + w, y, seed),
    roughLine(x + w, y, x + w, y + h, seed + 1),
    roughLine(x + w, y + h, x, y + h, seed + 2),
    roughLine(x, y + h, x, y, seed + 3),
  ].join(' ');
}

/* ── 메모 도형 ── */
/** 대상 박스를 손으로 한 바퀴 두른 동그라미 */
const ring = (x: number, y: number, w: number, h: number) =>
  `M${x - 5} ${y + 4} C${x - 8} ${y - 9} ${x + w + 12} ${y - 9} ${x + w + 6} ${y + h / 2 + 3} C${x + w + 2} ${y + h + 11} ${x - 10} ${y + h + 9} ${x - 4} ${y + 6}`;

/** 살짝 휜 화살표 (끝에 화살촉) */
function arrow(x1: number, y1: number, x2: number, y2: number, bend = 18) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const cx = (x1 + x2) / 2 - (dy / len) * bend;
  const cy = (y1 + y2) / 2 + (dx / len) * bend;
  const a = Math.atan2(y2 - cy, x2 - cx);
  const h = 6;
  const p = (t: number) => `${(x2 - h * Math.cos(a + t)).toFixed(1)} ${(y2 - h * Math.sin(a + t)).toFixed(1)}`;
  return `M${x1} ${y1} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2} M${x2} ${y2} L${p(0.5)} M${x2} ${y2} L${p(-0.5)}`;
}

export interface SketchNote {
  marks: string[]; // 동그라미·화살표 (그려지는 선)
  x: number; // 글씨 시작점 (왼쪽 아래 기준선)
  y: number;
  ko: string;
  en: string;
}

export const SKETCH_NOTES: Partial<Record<ScreenKey, SketchNote[]>> = {
  // 문의 상세: 진행 상태 · 답변 → 메일 · 추가 의견
  itsm: [
    { marks: [ring(136, 35, 74, 10), arrow(296, 72, 216, 44, -10)], x: 298, y: 82, ko: '진행 상태 관리', en: 'status flow' },
    { marks: [ring(292, 248, 62, 14), arrow(392, 214, 360, 246, 8)], x: 378, y: 208, ko: '답변 → 메일', en: 'reply → mail' },
    { marks: [ring(374, 14, 54, 16), arrow(392, 48, 392, 36, 3)], x: 378, y: 62, ko: '추가 의견', en: 'follow-ups' },
  ],
  // 매뉴얼: 버전 · 합본 북마크 · 대용량 즉시 열림
  manual: [
    { marks: [ring(420, 4, 52, 12), arrow(398, 30, 418, 18, -6)], x: 330, y: 44, ko: '개정 시 버전 자동', en: 'auto versioning' },
    { marks: [arrow(204, 258, 178, 228, -10)], x: 208, y: 262, ko: '북마크·목차 자동 생성', en: 'auto bookmarks & TOC' },
    { marks: [ring(404, 270, 66, 16), arrow(368, 280, 398, 279, 4)], x: 208, y: 284, ko: '128쪽도 즉시 열림', en: 'opens instantly' },
  ],
  // FAQ: 검색 · 서식 편집기
  faq: [
    { marks: [ring(322, 8, 98, 16), arrow(270, 16, 314, 16, -4)], x: 206, y: 21, ko: '검색 먼저', en: 'search first' },
    { marks: [ring(426, 8, 46, 16), arrow(424, 46, 446, 30, 6)], x: 290, y: 52, ko: '서식 편집 · XSS 정제', en: 'editor · sanitized' },
  ],
  // 교육영상: 업로드 → 인코딩 · 자막/챕터
  video: [
    { marks: [ring(426, 8, 46, 16), arrow(312, 30, 420, 28, 10)], x: 194, y: 22, ko: '올리면 자동 인코딩', en: 'auto-encode' },
    { marks: [ring(163, 86, 14, 14), arrow(200, 46, 182, 82, 8)], x: 204, y: 50, ko: '자막·챕터 지원', en: 'subtitles · chapters' },
  ],

  /* ── 회의실 예약 ── */
  // 주간 캘린더: 공장›구역›회의실 · 예약 유형 · 반복 예약 + 충돌 검사
  meeting: [
    { marks: [ring(6, 26, 88, 48), arrow(124, 14, 98, 30, 8)], x: 128, y: 16, ko: '공장 › 구역 › 회의실', en: 'factory › zone › room' },
    { marks: [ring(331, 63, 63, 28), arrow(300, 42, 326, 62, -8)], x: 196, y: 44, ko: '바이어·반복 예약', en: 'buyer · recurring' },
    { marks: [ring(447, 271, 22, 22), arrow(436, 262, 448, 272, 4)], x: 300, y: 262, ko: '저장 전 충돌 검사', en: 'conflict check' },
  ],
  // 포털 홈: SSO · 15분 전 알림 · 캘린더 연동
  sphere: [
    { marks: [ring(8, 30, 53, 30), arrow(70, 13, 46, 28, 8)], x: 74, y: 17, ko: 'SSO로 바로 진입', en: 'one SSO login' },
    { marks: [ring(296, 89, 22, 9), arrow(344, 80, 322, 92, 6)], x: 348, y: 82, ko: '회의 15분 전 알림', en: 'T-15 reminder' },
    { marks: [ring(420, 252, 42, 6), arrow(408, 202, 436, 246, 8)], x: 340, y: 201, ko: '캘린더 연동', en: 'calendar sync' },
  ],

  /* ── 데이터 플랫폼 ── */
  // C&S: 만료 임박 · 공장별 현황
  cns: [
    { marks: [ring(378, 58, 44, 52), arrow(344, 40, 380, 56, -8)], x: 250, y: 44, ko: '만료 임박 알림', en: 'expiry alerts' },
    { marks: [ring(228, 148, 30, 13), arrow(302, 134, 260, 150, 8)], x: 250, y: 132, ko: '공장별 현황 한눈에', en: 'per-factory status' },
  ],
  // People: SAP 인사 매시간 동기화 · 변동 이력
  people: [
    { marks: [ring(402, 5, 72, 14), arrow(340, 13, 398, 12, -4)], x: 268, y: 17, ko: '매시간 동기화', en: 'hourly sync' },
    { marks: [ring(216, 246, 32, 8), arrow(286, 232, 254, 248, 6)], x: 290, y: 230, ko: '발령·변동 이력 자동 기록', en: 'HR moves logged' },
  ],
  // 조직도: SAP 인사 데이터로 자동 생성
  orgchart: [{ marks: [ring(200, 60, 80, 12), arrow(110, 92, 196, 68, -12)], x: 20, y: 104, ko: '인사 데이터로 자동 생성', en: 'built from HR data' }],
  // 경영계획: 회차별 워크플로우 · 조직 × 단계 현황
  plan: [
    { marks: [ring(104, 84, 66, 10), arrow(234, 46, 172, 84, 10)], x: 236, y: 50, ko: '배포 → 작성 → 제출 → 검토', en: 'issue → submit → review' },
    { marks: [ring(284, 146, 30, 10), arrow(284, 122, 294, 142, 6)], x: 180, y: 119, ko: '조직 × 단계 현황', en: 'team × stage' },
  ],
  // AI: 활용 사례 공유 · 투자 대비 효과
  ai: [
    { marks: [ring(16, 148, 112, 55), arrow(250, 76, 126, 150, 14)], x: 252, y: 80, ko: '활용 사례 · 좋아요 · 댓글', en: 'use cases · likes' },
    { marks: [ring(358, 198, 44, 18), arrow(402, 184, 386, 196, 6)], x: 360, y: 180, ko: '투자 대비 효과', en: 'ROI' },
  ],
};

export const HAND_FONT = "'Nanum Pen Script', cursive";
export const NOTE_SIZE = 14;

/** 글씨가 써지는 효과용 가림막 너비 (넉넉하게) */
export const noteWidth = (n: SketchNote, lang: Lang) => {
  const s = n[lang];
  const wide = [...s].filter((c) => c.charCodeAt(0) > 0x2e80).length;
  return (wide * 0.82 + (s.length - wide) * 0.5) * NOTE_SIZE + 10;
};

/** 메모 글씨 앞의 체크 표시 */
export const checkPath = (n: SketchNote) => `M${n.x - 15} ${n.y - 6} l3.5 4.5 l8 -10`;
