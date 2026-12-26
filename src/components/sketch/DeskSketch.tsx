import { useEffect, useRef, type CSSProperties } from 'react';
import { createPen, type Pt } from './pen';

/*
 * Hero 아래 연필 스케치: 흩어진 서류 → 모니터(하나의 시스템) → 서버 랙(인프라·운영) → 일하는 사무실 자리.
 * 처음엔 연필 선만 있고, 스크롤을 내린 만큼 왼쪽 → 오른쪽으로 색과 명암이 칠해져 완성됨 (올리면 다시 연필 선).
 * 사진·이미지 없이 고정 seed 난수로 전부 SVG 선으로 그림.
 */
const W = 1200;
const DESK = 268;

const newInk = () => ({ back: '', heavy: '', mid: '', faint: '', accent: '' });
type Tone = 'paper' | 'sand' | 'wood' | 'teal' | 'sky' | 'slate' | 'rose' | 'shade';
interface Paint {
  d: string;
  tone: Tone;
  o: number;
}
interface Part {
  ink: ReturnType<typeof newInk>;
  faces: string[]; // 종이색 면 (뒤 선을 가림)
  paint: Paint[]; // 스크롤에 따라 칠해지는 색
  /** 바닥선(DESK)을 기준으로 k 배, 가로로 tx 이동. 선 굵기는 1/k 로 보정해 모든 그림이 같음 */
  k: number;
  tx: number;
}

function build() {
  const p = createPen(20261226);
  const parts: Part[] = [];
  let ink = newInk();
  let faces: string[] = [];
  let paint: Paint[] = [];
  /** 면 칠하기: 색연필처럼 선에서 살짝 어긋나게 */
  const fill = (d: string, tone: Tone, o = 1) => paint.push({ d, tone, o });
  const box = (x: number, y: number, w: number, h: number, tone: Tone, o = 1) => fill(`M${x + 1.5} ${y + 1.5}h${w}v${h}h${-w}Z`, tone, o);
  const disc = (cx: number, cy: number, r: number, tone: Tone, o = 1) => fill(`M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`, tone, o);
  /** 여기부터 새 그림. 네 그림의 높이가 모두 약 205 가 되도록 배율을 맞춤 */
  const part = (k: number, tx: number) => {
    ink = newInk();
    faces = [];
    paint = [];
    parts.push({ ink, faces, paint, k, tx });
  };
  const at = (cx: number, cy: number, ang: number) => (u: number, v: number): Pt => [
    cx + u * Math.cos(ang) - v * Math.sin(ang),
    cy + u * Math.sin(ang) + v * Math.cos(ang),
  ];
  const face = (pts: Pt[]) => faces.push(`M${pts.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join('L')}Z`);

  // ── 바닥선 · 보조선 ──
  part(1, 0);
  let guide = '';
  ink.heavy += p.line([20, DESK], [W - 20, DESK], 16);
  ink.mid += p.line([44, DESK + 13], [W - 44, DESK + 13], 20);
  ink.faint += p.hatch(60, DESK + 15, W - 120, 13, 9);
  for (const x of [35, 300, 382, 643, 700, 814, 862, 1160]) guide += p.line([x, 58], [x, DESK + 30], 12);
  guide += p.line([40, 63], [W - 40, 63], 24);
  // 배경 물감 번짐 · 바닥 그림자
  fill('M30 250C10 170 60 90 170 84C290 70 330 120 440 96C560 66 640 78 720 92C840 60 960 74 1080 82C1180 96 1196 180 1172 250Z', 'sky', 0.34);
  fill('M250 250C230 180 300 140 400 150C520 120 640 150 700 190C740 230 720 250 700 250Z', 'sand', 0.2);
  box(24, DESK, W - 48, 13, 'wood', 0.75);
  for (const [cx, rx] of [[258, 62], [512, 84], [760, 74], [1010, 150]]) fill(`M${cx - rx} ${DESK + 3}a${rx} 6 0 1 0 ${rx * 2} 0a${rx} 6 0 1 0 ${-rx * 2} 0`, 'shade', 0.2);
  // 흐름: 서류 → 모니터 → 서버
  ink.accent += 'M308 122C326 106 346 108 368 124M368 124l-11 -2M368 124l-4 -11';
  ink.accent += 'M308 182C326 196 346 192 368 176M368 176l-11 1M368 176l-5 10';
  ink.mid += 'M643 194C676 200 664 104 700 101';

  // ── 흩어진 서류: 기울어진 종이 + 글줄 ──
  part(0.87, -3);
  const paper = (cx: number, cy: number, w: number, h: number, ang: number, kind: 'text' | 'table' | 'mail') => {
    const q = at(cx, cy, ang);
    const c: Pt[] = [q(-w / 2, -h / 2), q(w / 2, -h / 2), q(w / 2, h / 2), q(-w / 2, h / 2)];
    face(c);
    const poly = (pts: Pt[]) => `M${pts.map((v) => v.map((n) => n.toFixed(1)).join(' ')).join('L')}Z`;
    fill(poly(c.map(([a, b]): Pt => [a + 5, b + 6])), 'shade', 0.16);
    fill(poly(c), kind === 'mail' ? 'sand' : 'paper');
    if (kind === 'mail') fill(poly([c[0], q(0, h * 0.08), c[1]]), 'rose', 0.75);
    if (kind === 'table') {
      fill(poly([c[0], c[1], q(w / 2, -h / 2 + h / 5), q(-w / 2, -h / 2 + h / 5)]), 'teal');
      fill(poly([q(-w / 2 + (w * 2) / 3, -h / 2 + (h * 2) / 5), q(w / 2, -h / 2 + (h * 2) / 5), q(w / 2, -h / 2 + (h * 3) / 5), q(-w / 2 + (w * 2) / 3, -h / 2 + (h * 3) / 5)]), 'sand', 0.8);
    }
    if (kind === 'text') fill(poly([q(-w / 2 + 8, -h / 2 + 9), q(w * 0.1, -h / 2 + 9), q(w * 0.1, -h / 2 + 18), q(-w / 2 + 8, -h / 2 + 18)]), 'teal', 0.8);
    c.forEach((a, i) => (ink.mid += p.line(a, c[(i + 1) % 4], 5)));
    if (kind === 'mail') {
      ink.mid += p.line(q(-w / 2, -h / 2), q(0, h * 0.08), 0) + p.line(q(0, h * 0.08), q(w / 2, -h / 2), 0);
    } else if (kind === 'table') {
      for (let i = 1; i < 5; i++) ink.faint += p.line(q(-w / 2 + 6, -h / 2 + (h * i) / 5), q(w / 2 - 6, -h / 2 + (h * i) / 5), 2);
      for (let i = 1; i < 3; i++) ink.faint += p.line(q(-w / 2 + (w * i) / 3, -h / 2 + 6), q(-w / 2 + (w * i) / 3, h / 2 - 6), 2);
    } else {
      for (let v = -h / 2 + 14; v < h / 2 - 8; v += 10) ink.faint += p.line(q(-w / 2 + 9, v), q(w / 2 - p.rr(9, w * 0.45), v), 0);
    }
  };
  paper(112, 92, 62, 80, -0.24, 'text');
  paper(214, 62, 78, 52, 0.16, 'mail');
  paper(296, 134, 84, 66, -0.12, 'table');
  paper(188, 168, 60, 76, 0.2, 'text');
  paper(76, 204, 64, 44, 0.1, 'mail');

  // 책상 위 서류 더미
  for (let i = 0; i < 6; i++) {
    const y = DESK - 7 - i * 7;
    const s = p.rr(-6, 6);
    ink.mid += p.rect(238 + s, y, 104, 7, 3);
    box(238 + s, y, 104, 7, (['paper', 'sand', 'paper', 'teal', 'paper', 'rose'] as const)[i]);
  }

  // ── 모니터: 하나로 모인 화면 ──
  part(0.9, -27.5);
  face([[455, 48], [745, 48], [745, 214], [455, 214]]);
  box(455, 48, 290, 166, 'slate');
  box(465, 58, 270, 146, 'paper');
  box(465, 58, 270, 20, 'teal', 0.9);
  box(465, 78, 61, 126, 'sky', 0.8);
  box(472, 89, 48, 10, 'teal', 0.8);
  (['sand', 'teal', 'rose'] as const).forEach((tone, i) => box(537 + i * 65, 90, 56, 40, tone, 0.6));
  fill('M735 58L735 204L640 204L700 58Z', 'paper', 0.28);
  box(580, 214, 40, 42, 'slate', 0.8);
  box(538, 257, 124, 9, 'slate', 0.8);
  ink.heavy += p.rect(455, 48, 290, 166, 9);
  ink.mid += p.rect(465, 58, 270, 146, 4);
  ink.mid += p.line([465, 78], [735, 78], 3) + p.line([526, 78], [526, 204], 3);
  for (let i = 0; i < 5; i++) ink.faint += p.line([474, 94 + i * 18], [514 - p.rr(0, 12), 94 + i * 18], 0);
  for (let i = 0; i < 3; i++) {
    const x = 537 + i * 65;
    ink.mid += p.rect(x, 90, 56, 40, 3);
    ink.faint += p.hatch(x + 4, 112, 48, 14, 5);
  }
  // 막대 그래프
  ink.mid += p.line([540, 194], [724, 194], 4);
  [18, 28, 22, 38, 33, 46].forEach((h, i) => {
    const x = 550 + i * 29;
    const last = i === 5;
    box(x, 194 - h, 16, h, 'teal', 0.4 + i * 0.12);
    ink[last ? 'accent' : 'mid'] += p.rect(x, 194 - h, 16, h, 2);
    if (last) ink.accent += p.hatch(x, 194 - h, 16, h, 4);
  });
  // 받침대
  ink.mid += p.line([582, 214], [576, 256], 3) + p.line([618, 214], [624, 256], 3);
  ink.faint += p.hatch(582, 216, 36, 38, 5);
  ink.heavy += p.line([540, 257], [660, 257], 6) + p.line([534, DESK - 1], [666, DESK - 1], 4);

  // ── 서버 랙: 레일에 꽂힌 장비들 ──
  part(0.88, -4);
  const circle = (cx: number, cy: number, rad: number) => `M${cx - rad} ${cy}a${rad} ${rad} 0 1 0 ${rad * 2} 0a${rad} ${rad} 0 1 0 ${-rad * 2} 0`;
  const RX = 800;
  const RW = 112;
  const RT = 46;
  face([[RX, RT], [RX + RW, RT], [RX + RW, DESK], [RX, DESK]]);
  box(RX, RT, RW, DESK - 6 - RT, 'slate');
  fill(`M${RX + RW} ${RT}l18 -11V${DESK - 12}l-18 6Z`, 'shade', 0.38);
  fill(`M${RX} ${RT}l18 -11h${RW}l-18 11Z`, 'slate', 0.7);
  ink.heavy += p.rect(RX, RT, RW, DESK - 6 - RT, 6);
  // 옆면 · 윗면 · 바퀴
  ink.mid += p.line([RX, RT], [RX + 18, RT - 11], 3) + p.line([RX + 18, RT - 11], [RX + RW + 18, RT - 11], 4);
  ink.mid += p.line([RX + RW, RT], [RX + RW + 18, RT - 11], 3) + p.line([RX + RW + 18, RT - 11], [RX + RW + 18, DESK - 12], 3) + p.line([RX + RW, DESK - 6], [RX + RW + 18, DESK - 12], 2);
  ink.faint += p.hatch(RX + RW + 2, RT + 2, 15, DESK - RT - 16, 5);
  ink.mid += circle(RX + 12, DESK - 3, 2.5) + circle(RX + RW - 12, DESK - 3, 2.5);
  // 양쪽 레일과 나사 구멍
  const ux = RX + 11;
  const uw = RW - 22;
  ink.mid += p.line([ux - 2, RT + 3], [ux - 2, DESK - 9], 0) + p.line([ux + uw + 2, RT + 3], [ux + uw + 2, DESK - 9], 0);
  for (let y = RT + 9; y < DESK - 12; y += 9) ink.faint += circle(RX + 5, y, 0.9) + circle(RX + RW - 5, y, 0.9);

  let uy = RT + 6;
  /** 장비 한 대: 외곽선을 긋고 다음 자리로 */
  const unit = (h: number) => {
    const y = uy;
    box(ux - 1, y - 1, uw, h, 'paper', 0.88);
    ink.mid += p.rect(ux, y, uw, h, 1);
    uy += h + 3.5;
    return y;
  };
  // 스위치 두 대: 포트 줄 + 늘어진 패치 케이블
  const sw1 = unit(15);
  const sw2 = unit(15);
  for (const y of [sw1, sw2]) for (let i = 0; i < 9; i++) ink.mid += p.rect(ux + 8 + i * 8.4, y + 5, 5, 5, 0);
  for (const [i, j] of [[0, 1], [2, 2], [3, 5], [6, 7]]) {
    const x1 = ux + 10.5 + i * 8.4;
    const x2 = ux + 10.5 + j * 8.4;
    ink.accent += `M${x1} ${sw1 + 8}C${x1 - 4} ${sw1 + 20} ${x2 + 5} ${sw1 + 16} ${x2} ${sw2 + 8}`;
  }
  // 1U 서버 세 대: 상태등 + 세로 통풍구
  for (let k = 0; k < 3; k++) {
    const y = unit(14);
    disc(ux + 7, y + 7, 4.5, 'teal', 0.55);
    disc(ux + 13, y + 7, 1.7, k === 1 ? 'rose' : 'teal');
    ink[k === 1 ? 'mid' : 'accent'] += circle(ux + 7, y + 7, 1.7);
    ink.mid += circle(ux + 13, y + 7, 1.7) + p.line([ux + 20, y + 7], [ux + 36, y + 7], 0);
    for (let x = ux + 43; x < ux + uw - 5; x += 3.6) ink.faint += `M${x} ${y + 3.5}V${y + 10.5}`;
  }
  // 스토리지: 세로 디스크 베이
  const st = unit(32);
  for (let i = 0; i < 9; i++) {
    const x = ux + 5 + i * 9;
    box(x - 1, st + 3, 7, 24, i % 4 === 1 ? 'teal' : 'sky');
    ink.mid += p.rect(x, st + 4, 7, 24, 0);
    ink.faint += `M${x + 2} ${st + 9}h3M${x + 2} ${st + 12}h3`;
    ink[i % 4 === 1 ? 'accent' : 'mid'] += circle(x + 3.5, st + 23, 1.1);
  }
  // 냉각 팬이 보이는 서버
  const fan = unit(32);
  for (let i = 0; i < 3; i++) {
    const cx = ux + 16 + i * 29;
    const cy = fan + 16;
    disc(cx, cy, 11.5, 'slate', 0.8);
    disc(cx, cy, 2.6, 'sand');
    ink.mid += circle(cx, cy, 11.5) + circle(cx, cy, 2.6);
    for (let k = 0; k < 5; k++) {
      const t = (k / 5) * Math.PI * 2 + i;
      const at2 = (rad: number, d: number) => `${(cx + Math.cos(t + d) * rad).toFixed(1)} ${(cy + Math.sin(t + d) * rad).toFixed(1)}`;
      ink.faint += `M${at2(3, 0)}Q${at2(7, 0.55)} ${at2(10.5, 0.5)}`;
    }
  }
  // UPS
  const ups = unit(DESK - 12 - uy);
  box(ux + 5, ups + 4, 20, 9, 'teal', 0.6);
  ink.mid += p.rect(ux + 6, ups + 5, 20, 9, 0);
  ink.accent += `M${ux + 9} ${ups + 9.5}h12`;
  ink.faint += p.hatch(ux + 36, ups + 5, uw - 42, 28, 4);

  // ── 사무실 자리: 파티션 · 책상 · 의자 ──
  part(1.28, -351);
  const TOP = 190;
  box(1010, 112, 160, TOP - 112, 'sky');
  box(1010, 112, 160, 7, 'slate', 0.7);
  box(1017, 127, 15, 14, 'sand');
  box(1019, 147, 14, 14, 'rose', 0.9);
  box(1137, 124, 25, 16, 'paper');
  box(1137, 124, 25, 5, 'rose');
  box(1143, 145, 13, 13, 'sand');
  ink.back += p.rect(1010, 112, 160, TOP - 112, 4);
  ink.back += p.line([1010, 119], [1170, 119], 2);
  // 파티션에 붙인 메모와 달력
  ink.back += p.rect(1018, 128, 15, 14, 1) + p.rect(1020, 148, 14, 14, 1);
  ink.accent += p.rect(1144, 146, 13, 13, 1);
  ink.back += p.rect(1138, 125, 25, 16, 1) + 'M1138 130h25M1143 134h3M1149 134h3M1155 134h3M1143 138h3M1149 138h3';
  // 상판 · 다리 · 서랍
  box(1012, TOP + 6, 114, 14, 'shade', 0.16);
  box(1126, TOP + 6, 46, DESK - TOP - 9, 'wood', 0.85);
  box(1000, TOP - 1, 178, 6, 'wood');
  box(1006, TOP + 6, 5, DESK - TOP - 8, 'wood');
  ink.heavy += p.line([1000, TOP], [1178, TOP], 4) + p.line([1000, TOP + 6], [1178, TOP + 6], 2);
  ink.mid += p.line([1000, TOP], [1000, TOP + 6], 0) + p.line([1178, TOP], [1178, TOP + 6], 0);
  ink.mid += p.line([1007, TOP + 6], [1007, DESK], 0) + p.line([1012, TOP + 6], [1012, DESK], 0);
  ink.mid += p.rect(1126, TOP + 6, 46, DESK - TOP - 9, 2);
  for (const y of [TOP + 24, TOP + 42]) ink.mid += p.line([1126, y], [1172, y], 0);
  for (const y of [TOP + 14, TOP + 32, TOP + 52]) ink.mid += p.line([1143, y], [1155, y], 0);
  ink.faint += p.hatch(1014, TOP + 8, 110, 9, 5);
  // 책상 위 모니터: 코드 줄
  face([[1052, 132], [1122, 132], [1122, 176], [1052, 176]]);
  box(1051, 131, 70, 44, 'slate');
  box(1055, 135, 62, 36, 'paper', 0.92);
  box(1055, 135, 62, 36, 'teal', 0.22);
  box(1083, 176, 7, 11, 'slate');
  box(1035, 184, 30, 4, 'paper');
  box(1111, 184, 24, 4, 'rose');
  box(1113, 180, 21, 4, 'paper');
  fill('M1147 175v13h11v-13Z', 'rose');
  ink.heavy += p.rect(1052, 132, 70, 44, 3);
  [[0, 22], [6, 34], [12, 20], [12, 30], [6, 16], [0, 10]].forEach(([dx, w], i) => {
    ink[i === 2 ? 'accent' : 'mid'] += p.line([1059 + dx, 139 + i * 6], [1059 + dx + w, 139 + i * 6], 0);
  });
  ink.mid += p.line([1084, 176], [1083, 187], 0) + p.line([1090, 176], [1091, 187], 0) + p.line([1074, 188], [1100, 188], 1);
  // 키보드 · 머그컵 · 서류
  ink.mid += p.rect(1036, 185, 30, 4, 0) + p.rect(1112, 185, 24, 4, 1) + p.rect(1114, 181, 21, 4, 1);
  ink.mid += 'M1147 175v13h11v-13zM1158 178c6 -1 6 7 0 7';
  ink.faint += 'M1150 171c-3 -4 3 -6 0 -10M1155 171c-3 -4 3 -6 0 -10';
  // 사무용 의자 (옆모습): 등받이 · 좌판 · 팔걸이 · 바퀴 다리
  fill('M951 160C945 178 948 196 957 214L964 213C957 196 955 181 959 165C960 159 956 156 951 160Z', 'teal');
  fill('M955 216C966 213 984 213 994 217C998 219 997 224 992 224L960 224C954 224 952 219 955 216Z', 'teal');
  box(972, 224, 5, 27, 'slate');
  for (const x of [951, 975, 999]) disc(x, 264, 3, 'slate');
  ink.heavy += 'M951 160C945 178 948 196 957 214';
  ink.mid += 'M951 160C956 156 960 159 959 165C955 181 957 196 964 213';
  ink.heavy += 'M955 216C966 213 984 213 994 217C998 219 997 224 992 224L960 224C954 224 952 219 955 216';
  ink.mid += 'M960 199L984 199M978 199L976 214';
  ink.mid += p.line([973, 224], [973, 251], 0) + p.line([978, 224], [978, 251], 0);
  ink.mid += p.line([975, 250], [951, 260], 1) + p.line([975, 250], [1000, 260], 1) + p.line([975, 250], [975, 261], 0);
  ink.mid += circle(951, 264, 3) + circle(975, 264, 3) + circle(999, 264, 3);
  ink.faint += p.hatch(959, 217, 32, 6, 4);
  return { guide, parts };
}

const { guide, parts } = build();

const STROKES = [
  { key: 'mid', color: 'var(--ink)', width: 1, opacity: 0.75 },
  { key: 'faint', color: 'var(--ink)', width: 0.7, opacity: 0.45 },
  { key: 'heavy', color: 'var(--ink)', width: 1.6, opacity: 1 },
  { key: 'accent', color: 'var(--accent)', width: 1.7, opacity: 1 },
] as const;

export default function DeskSketch({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const clip = useRef<SVGPolygonElement>(null);

  // 스크롤 위치 → 칠해진 폭. 살짝 따라오게 해 휠로 내려도 끊기지 않음
  useEffect(() => {
    const el = ref.current;
    const poly = clip.current;
    if (!el || !poly) return;
    let now = 0;
    let raf = 0;
    const target = () => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      const start = Math.max(0, top + el.offsetHeight / 2 - window.innerHeight * 0.95);
      // 그림이 상단 메뉴에 닿을 때까지 거리의 절반만 스크롤해도 완성
      const end = start + Math.max(200, top - 130 - start) / 2;
      return Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
    };
    const tick = () => {
      const goal = target();
      now += (goal - now) * 0.18;
      if (Math.abs(goal - now) < 0.002) now = goal;
      const x = now * (W + 80) - 40; // 붓이 비스듬히 지나가는 경계
      poly.setAttribute('points', `-60,0 ${x + 40},0 ${x - 40},330 -60,330`);
      raf = now === goal ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    wake();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
    };
  }, []);

  const place = (k: number, tx: number) => `translate(${tx} ${DESK * (1 - k)}) scale(${k})`;

  return (
    <div ref={ref} aria-hidden="true" className={`desk-sketch pointer-events-none overflow-hidden ${className}`}>
      {/* 좁은 화면에서는 가운데(모니터·서버)가 보이도록 양옆을 자름 */}
      <svg viewBox={`0 40 ${W} 272`} className="desk-wipe relative left-1/2 block h-auto w-full min-w-[760px] -translate-x-1/2">
        {/* 연필 선의 미세한 떨림 */}
        <filter id="desk-pencil" x="-2%" y="-5%" width="104%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <clipPath id="desk-paint">
          <polygon ref={clip} points="0,0 0,0 0,0" />
        </clipPath>

        {/* 1. 보조선 · 뒤쪽 선 · 종이색 면 */}
        <g fill="none" strokeLinecap="round" filter="url(#desk-pencil)">
          <path className="desk-line" pathLength={1} d={guide} stroke="var(--ink)" strokeWidth={0.7} strokeOpacity={0.2} />
          {parts.map(({ faces, k, tx }) => (
            <g key={tx} transform={place(k, tx)}>
              {faces.map((d) => (
                <path key={d} d={d} fill="var(--bg)" fillOpacity={0.82} />
              ))}
            </g>
          ))}
        </g>

        {/* 2. 채색: 스크롤한 만큼 왼쪽부터 */}
        <g clipPath="url(#desk-paint)">
          {parts.map(({ paint, k, tx }) => (
            <g key={tx} transform={place(k, tx)}>
              {paint.map((f, i) => (
                <path key={i} d={f.d} fill={`var(--p-${f.tone})`} fillOpacity={f.o} />
              ))}
            </g>
          ))}
        </g>

        {/* 3. 연필 선: 왼쪽 그림부터 차례로 그어짐 (0 번은 바닥선) */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#desk-pencil)">
          {parts.map(({ ink, k, tx }, i) => (
            <g key={tx} style={{ '--at': `${Math.max(0, i - 1) * 0.2}s` } as CSSProperties} transform={place(k, tx)}>
              {ink.back && <path className="desk-line" pathLength={1} d={ink.back} stroke="var(--ink)" strokeWidth={0.8 / k} strokeOpacity={0.5} />}
              {STROKES.map((s) => (
                <path key={s.key} className="desk-line" pathLength={1} d={ink[s.key]} stroke={s.color} strokeWidth={s.width / k} strokeOpacity={s.opacity} />
              ))}
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
