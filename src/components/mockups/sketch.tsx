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
  // 문의 상세: 오른쪽 추가 의견 패널의 빈 공간에 메모
  itsm: [
    { marks: [ring(136, 35, 34, 10), arrow(388, 72, 176, 38, -20)], x: 386, y: 86, ko: '상태 한눈에', en: 'at a glance' },
    { marks: [ring(292, 248, 62, 14), arrow(404, 206, 346, 244, 10)], x: 386, y: 200, ko: '답변 시 알림', en: 'auto alert' },
  ],
  // 매뉴얼: PDF 아래 빈 공간
  manual: [
    { marks: [arrow(212, 254, 118, 150, -24)], x: 212, y: 266, ko: '목차·북마크 자동 생성', en: 'auto TOC & bookmarks' },
    { marks: [ring(404, 270, 66, 16), arrow(368, 282, 398, 279, 4)], x: 262, y: 290, ko: '128쪽도 바로 열림', en: 'opens instantly' },
  ],
  // FAQ: 상단 빈 공간
  faq: [
    { marks: [ring(322, 8, 98, 16), arrow(268, 15, 314, 15, -4)], x: 210, y: 21, ko: '검색 먼저', en: 'search first' },
    { marks: [arrow(372, 48, 404, 64, 8)], x: 210, y: 54, ko: 'Copilot 지식 소스로 공개', en: 'shared with Copilot' },
  ],
  // 교육영상: 목록 위 빈 공간
  video: [
    { marks: [ring(426, 8, 46, 16), arrow(328, 44, 424, 24, 14)], x: 202, y: 50, ko: '올리면 자동 인코딩', en: 'auto-encode on upload' },
  ],
};

export const HAND_FONT = "'Nanum Pen Script', cursive";
export const NOTE_SIZE = 16;

/** 글씨가 써지는 효과용 가림막 너비 (넉넉하게) */
export const noteWidth = (n: SketchNote, lang: Lang) => {
  const s = n[lang];
  const wide = [...s].filter((c) => c.charCodeAt(0) > 0x2e80).length;
  return (wide * 0.82 + (s.length - wide) * 0.5) * NOTE_SIZE + 10;
};

/** 메모 글씨 앞의 체크 표시 */
export const checkPath = (n: SketchNote) => `M${n.x - 15} ${n.y - 6} l3.5 4.5 l8 -10`;
