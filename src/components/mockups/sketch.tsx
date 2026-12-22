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

/** 넓은 영역을 손으로 두른 둥근 사각형 (동그라미는 넓으면 찌그러지므로) */
const box = (x: number, y: number, w: number, h: number) =>
  `M${x - 4} ${y + 3} Q${x - 5} ${y - 5} ${x + 5} ${y - 4} L${w + x - 3} ${y - 5} Q${x + w + 5} ${y - 4} ${x + w + 4} ${y + 4} ` +
  `L${x + w + 5} ${y + h - 3} Q${x + w + 4} ${y + h + 5} ${x + w - 5} ${y + h + 4} L${x + 3} ${y + h + 5} Q${x - 5} ${y + h + 4} ${x - 4} ${y + h - 5} L${x - 5} ${y + 8}`;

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
    { marks: [ring(292, 248, 62, 14), arrow(392, 214, 360, 246, 8)], x: 378, y: 208, ko: '답변 → 메일', en: 'reply → mail' },
    { marks: [ring(374, 14, 54, 16), arrow(404, 112, 398, 38, 12)], x: 384, y: 128, ko: '추가 의견', en: 'follow-ups' },
  ],
  // 매뉴얼: 프로세스 맵으로 바로 이동 · 본문 검색 · 시스템별 분류
  manual: [
    { marks: [ring(350, 164, 54, 56), arrow(420, 246, 400, 225, 4)], x: 302, y: 252, ko: '누르면 그 위치로 이동', en: 'click to jump there' },
    { marks: [ring(398, 4, 74, 13), arrow(358, 11, 386, 10, -3)], x: 316, y: 16, ko: '본문 검색', en: 'search' },
    { marks: [ring(26, 100, 88, 14), arrow(64, 172, 66, 120, 10)], x: 34, y: 184, ko: '시스템별 분류', en: 'by system' },
  ],
  // FAQ: 검색 · 서식 편집기
  faq: [
    { marks: [ring(322, 8, 98, 16), arrow(270, 16, 314, 16, -4)], x: 228, y: 21, ko: '검색 가능', en: 'search' },
  ],
  // 교육영상: 업로드 → 인코딩 · 자막/챕터
  video: [
    { marks: [ring(388, 60, 80, 50), arrow(366, 44, 384, 60, -4)], x: 292, y: 48, ko: '올리면 자동 인코딩', en: 'auto-encode' },
    { marks: [ring(134, 216, 74, 10), arrow(110, 214, 128, 221, -4)], x: 34, y: 208, ko: '자막·챕터 지원', en: 'subs · chapters' },
  ],

  /* ── 회의실 예약 ── */
  // 주간 캘린더: 공장›구역›회의실 · 예약 유형 · 반복 예약 + 충돌 검사
  meeting: [
    { marks: [arrow(124, 14, 98, 30, 8)], x: 139, y: 16, ko: '회의실 선택', en: 'pick a room' },
    { marks: [ring(331, 63, 63, 28), arrow(316, 46, 330, 62, -6)], x: 218, y: 44, ko: '참여 부서·참여자 지정', en: 'teams · people' },
  ],
  // 포털 홈: SSO · 통합 업무 알림 · 전사 공유 캘린더
  portal: [
    { marks: [ring(8, 30, 53, 30), arrow(80, 15, 46, 28, 8)], x: 98, y: 17, ko: 'SSO로 바로 진입', en: 'one SSO login' },
    { marks: [ring(296, 89, 22, 9), arrow(346, 84, 322, 92, 6)], x: 360, y: 82, ko: '전 시스템 알림 한곳에', en: 'all alerts here' },
    { marks: [ring(420, 252, 42, 6), arrow(276, 242, 414, 252, -12)], x: 207, y: 247, ko: '전사 공유 캘린더', en: 'shared cal.' },
  ],

  /* ── 데이터 플랫폼 ── */
  // Compliance: 만료 임박 · 공장별 현황
  cns: [
    { marks: [ring(378, 58, 44, 52), arrow(344, 40, 380, 56, -8)], x: 261, y: 44, ko: '만료 임박 알림', en: 'expiry alerts' },
    { marks: [box(104, 118, 364, 126), arrow(272, 281, 288, 253, -6)], x: 180, y: 288, ko: '공장별 현황 한눈에', en: 'all factories' },
  ],
  // Compliance 체크리스트: 월별 정기 점검 · 공장이 직접 입력
  cnsCheck: [
    { marks: [ring(102, 70, 92, 7), arrow(221, 74, 203, 74, -3)], x: 236, y: 77, ko: '월별 정기 점검', en: 'monthly check' },
    { marks: [box(370, 134, 96, 158), arrow(358, 103, 372, 126, -4)], x: 372, y: 99, ko: '공장 직접 입력', en: 'self-entry' },
  ],
  // 인사 발령: 유형별 자동 반영 · 연동 누락 탭
  peopleOrders: [
    { marks: [box(66, 100, 42, 148), arrow(107, 268, 92, 256, -4)], x: 122, y: 272, ko: '입사·퇴사·변경 자동 반영', en: 'auto-applied changes' },
    { marks: [ring(298, 36, 44, 14), arrow(368, 42, 352, 42, -3)], x: 384, y: 47, ko: '누락 즉시 확인', en: 'gaps flagged' },
  ],
  // 자료 배포 관리: 배포·승인 현황 · 단계별 양식 배포
  planDist: [
    { marks: [box(102, 58, 366, 26), arrow(235, 20, 240, 51, -4)], x: 250, y: 17, ko: '배포·승인 현황', en: 'issue · approvals' },
    { marks: [ring(108, 266, 106, 10), arrow(235, 290, 220, 278, -4)], x: 250, y: 295, ko: '단계별 양식 배포', en: 'forms per stage' },
  ],
  // ChatGPT Enterprise: 사용량·비용 · 보안 관리
  aiEnterprise: [
    { marks: [box(16, 108, 448, 86), arrow(315, 66, 320, 102, -4)], x: 330, y: 64, ko: '사용량·비용 한눈에', en: 'usage & cost' },
    { marks: [ring(96, 88, 30, 14), arrow(195, 80, 132, 92, 6)], x: 210, y: 82, ko: '보안 관리', en: 'security' },
  ],
  // People 인사 정보: 조직도·인사 발령 등 탭 · SAP 인사 매시간 동기화
  people: [
    { marks: [ring(402, 5, 72, 14), arrow(350, 13, 394, 12, -3)], x: 283, y: 17, ko: '매시간 동기화', en: 'hourly sync' },
    { marks: [box(6, 6, 254, 14), arrow(186, 40, 166, 27, -6)], x: 200, y: 50, ko: '조직도 · 인사 발령 · 전사 일정', en: 'org chart · orders · calendar' },
  ],
  // 조직도: SAP 인사 데이터로 자동 생성
  orgchart: [{ marks: [ring(200, 60, 80, 12), arrow(110, 92, 196, 68, -12)], x: 20, y: 104, ko: '인사 데이터로 자동 생성', en: 'built from HR data' }],
  // 경영계획: 조직 × 단계 현황
  plan: [
    { marks: [ring(192, 132, 264, 8), arrow(296, 113, 314, 124, -4)], x: 196, y: 118, ko: '조직 × 단계 현황', en: 'team × stage' },
  ],
  // AI 활용 사례: 사례로 절감 효과 집계 · 우수 사례 전파
  ai: [
    { marks: [box(330, 50, 134, 36), arrow(292, 62, 318, 66, -3)], x: 140, y: 66, ko: '활용 사례로 절감 효과 집계', en: 'savings tracked' },
    { marks: [ring(16, 130, 40, 9), arrow(84, 136, 66, 135, -3)], x: 100, y: 139, ko: '우수 사례 전파로 활성화', en: 'best cases shared' },
  ],
  // System 사용 이력: 운영 메뉴 한곳에 · 누가 언제 어느 화면을
  systemUsage: [
    { marks: [box(6, 32, 80, 118), arrow(30, 178, 38, 161, -4)], x: 46, y: 190, ko: '운영 관리 한곳에', en: 'admin in one place' },
    { marks: [box(104, 96, 366, 9), arrow(336, 50, 320, 87, -6)], x: 330, y: 46, ko: '누가·언제·어느 화면', en: 'who · when · where' },
  ],
  // System SSO 접속 관리: 플랫폼별 권한 · 부서·사람 단위로 지정
  systemSso: [
    { marks: [box(102, 56, 198, 13), arrow(300, 40, 290, 49, -4)], x: 318, y: 46, ko: '플랫폼별 권한 관리', en: 'access per platform' },
    { marks: [box(246, 80, 112, 186), arrow(329, 289, 318, 274, -4)], x: 346, y: 293, ko: '부서·사람 단위로 지정', en: 'by dept or person' },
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
