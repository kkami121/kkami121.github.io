import { useEffect, useRef } from 'react';
import { createTimeline, stagger, svg, utils } from 'animejs';
import type { Lang } from '../../data/types';
import { prefersReducedMotion } from '../../hooks/motion';

/*
 * ITSM 상세 모달 그래픽: 손그림 와이어프레임 → 실제 화면.
 * 1) 펜으로 화면 뼈대를 스케치하고  2) 손글씨 메모(요구사항)를 붙인 뒤
 * 3) 그 자리에 실제 UI 가 채워지고  4) 메모 옆에 체크 표시(반영됨).
 * 한 번만 재생하고 완성 상태로 멈춤. 모션 최소화 설정에서는 처음부터 완성 상태.
 */

/* ── 손그림 선: 시드 고정 난수로 살짝 흔들리고 모서리가 삐져나오게 ── */
function prng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647 - 0.5; // -0.5 ~ 0.5
  };
}

function roughLine(x1: number, y1: number, x2: number, y2: number, seed: number, wobble = 1.6) {
  const r = prng(seed);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  // 양 끝을 선 방향으로 조금 더 늘려 펜이 지나친 느낌
  const ox = (dx / len) * 2.5;
  const oy = (dy / len) * 2.5;
  const sx = x1 - ox * (0.5 + r()) + r() * wobble;
  const sy = y1 - oy * (0.5 + r()) + r() * wobble;
  const ex = x2 + ox * (0.5 + r()) + r() * wobble;
  const ey = y2 + oy * (0.5 + r()) + r() * wobble;
  // 중간점을 수직 방향으로 살짝 휘게
  const bend = r() * wobble * 2.2;
  const mx = (sx + ex) / 2 - (dy / len) * bend;
  const my = (sy + ey) / 2 + (dx / len) * bend;
  return `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
}

function roughRect(x: number, y: number, w: number, h: number, seed: number) {
  return [
    roughLine(x, y, x + w, y, seed),
    roughLine(x + w, y, x + w, y + h, seed + 1),
    roughLine(x + w, y + h, x, y + h, seed + 2),
    roughLine(x, y + h, x, y, seed + 3),
  ].join(' ');
}

/* ── 레이아웃 (viewBox 400×400) ── */
const WIN = { x: 40, y: 52, w: 320, h: 288 };
const HEAD_Y = 80;
const SIDE_X = 104;
const SEARCH = { x: 120, y: 118, w: 160, h: 22 };
const BTN = { x: 290, y: 118, w: 54, h: 22 };
const TABLE = { x: 120, y: 152, w: 224, h: 142 };
const ROW_H = 24;
const ROWS = [0, 1, 2, 3, 4].map((i) => TABLE.y + 22 + i * ROW_H); // 각 행 윗선

/* 스케치 선 (그려지는 순서대로) */
const SKETCH: { d: string; w?: number }[] = [
  { d: roughRect(WIN.x, WIN.y, WIN.w, WIN.h, 11) },
  { d: roughLine(WIN.x, HEAD_Y, WIN.x + WIN.w, HEAD_Y, 21) },
  { d: roughLine(SIDE_X, HEAD_Y, SIDE_X, WIN.y + WIN.h, 31) },
  { d: [102, 122, 142].map((y, i) => roughLine(54, y, 90 - i * 6, y, 41 + i)).join(' ') },
  { d: roughLine(120, 104, 196, 104, 51), w: 3 },
  { d: roughRect(SEARCH.x, SEARCH.y, SEARCH.w, SEARCH.h, 61) },
  { d: roughRect(BTN.x, BTN.y, BTN.w, BTN.h, 71) },
  { d: roughRect(TABLE.x, TABLE.y, TABLE.w, TABLE.h, 81) },
  { d: ROWS.map((y, i) => roughLine(TABLE.x, y, TABLE.x + TABLE.w, y, 91 + i, 1.1)).join(' ') },
  { d: ROWS.slice(0, 4).map((y, i) => roughLine(132, y + 12, 200 + ((i * 23) % 40), y + 12, 101 + i, 1)).join(' ') },
];

/* 손글씨 메모: 동그라미/화살표 + 글씨 + 체크 */
const NOTES = [
  {
    mark: `M${BTN.x - 6} ${BTN.y + 4} C${BTN.x - 8} ${BTN.y - 12} ${BTN.x + BTN.w + 12} ${BTN.y - 10} ${BTN.x + BTN.w + 6} ${BTN.y + 12} C${BTN.x + BTN.w + 2} ${BTN.y + 32} ${BTN.x - 10} ${BTN.y + 30} ${BTN.x - 4} ${BTN.y + 8}`,
    arrow: 'M244 78 C264 82 288 94 302 112 M302 112 L293 107 M302 112 L302 102',
    text: { x: 196, y: 70, ko: '등록은 한 번에', en: 'one-click add' },
    clipW: 115,
    check: 'M182 63 l4 5 l9 -11',
  },
  {
    mark: `M${TABLE.x + TABLE.w - 54} ${TABLE.y + 26} C${TABLE.x + TABLE.w - 58} ${TABLE.y + 70} ${TABLE.x + TABLE.w - 56} ${TABLE.y + 110} ${TABLE.x + TABLE.w - 50} ${TABLE.y + 136}`,
    arrow: 'M246 314 C268 312 288 306 300 290 M300 290 L291 293 M300 290 L299 299',
    text: { x: 130, y: 324, ko: '상태는 색으로', en: 'status by color' },
    clipW: 115,
    check: 'M114 317 l4 5 l9 -11',
  },
];

const BADGES: { ko: string; en: string; tone: 'done' | 'open' | 'new' }[] = [
  { ko: '완료', en: 'Done', tone: 'done' },
  { ko: '진행', en: 'Open', tone: 'open' },
  { ko: '완료', en: 'Done', tone: 'done' },
  { ko: '접수', en: 'New', tone: 'new' },
  { ko: '진행', en: 'Open', tone: 'open' },
];

const HAND = "'Nanum Pen Script', cursive";

export default function SketchGraphic({ lang }: { lang: Lang }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const sketch = root.querySelector<SVGGElement>('[data-sketch]')!;
    const ui = root.querySelectorAll<SVGGElement>('[data-ui]');
    const wipes = root.querySelectorAll<SVGRectElement>('[data-wipe]');

    const finish = () => {
      sketch.style.opacity = '0.18';
      ui.forEach((el) => (el.style.opacity = '1'));
      wipes.forEach((el) => el.setAttribute('width', el.dataset.w!));
    };
    if (prefersReducedMotion()) {
      finish();
      return;
    }

    const strokes = svg.createDrawable(root.querySelectorAll('[data-stroke]'));
    const marks = svg.createDrawable(root.querySelectorAll('[data-mark]'));
    const checks = svg.createDrawable(root.querySelectorAll('[data-check]'));
    utils.set([...strokes, ...marks, ...checks], { draw: '0 0' });

    const tl = createTimeline({ defaults: { ease: 'inOutSine' }, delay: 500 });
    tl.add(strokes, { draw: ['0 0', '0 1'], duration: 520, delay: stagger(170) })
      // 메모: 동그라미/화살표 → 글씨가 왼쪽부터 써짐
      .add(marks, { draw: ['0 0', '0 1'], duration: 480, delay: stagger(140) }, '+=200')
      .add(wipes, { width: [0, NOTES[0].clipW + 4], duration: 700, ease: 'linear', delay: stagger(300) }, '-=500')
      // 실제 화면이 스케치 위로 채워짐
      .add(sketch, { opacity: [1, 0.18], duration: 900, ease: 'outQuad' }, '+=500')
      .add(ui, { opacity: [0, 1], translateY: [4, 0], duration: 500, ease: 'outCubic', delay: stagger(110) }, '<<')
      // 메모 옆 체크 = 반영됨
      .add(checks, { draw: ['0 0', '0 1'], duration: 280, ease: 'outQuad', delay: stagger(220) }, '+=150');

    return () => {
      tl.revert();
    };
  }, []);

  const ko = lang === 'ko';
  const label = ko
    ? '손으로 그린 화면 스케치에 메모를 붙이고, 그 위에 실제 문의 관리 화면이 채워지는 그림'
    : 'A hand-drawn wireframe with notes, filled in by the real request-management screen';

  const toneStyle = {
    done: { fill: 'var(--accent-soft)', text: 'var(--accent-strong)' },
    open: { fill: 'var(--card-inner)', text: 'var(--ink)' },
    new: { fill: 'transparent', text: 'var(--muted)' },
  } as const;

  return (
    <svg ref={ref} viewBox="0 0 400 400" role="img" aria-label={label} className="h-auto w-full max-w-[420px]">
      <defs>
        <pattern id="sk-dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.8" fill="var(--line-strong)" />
        </pattern>
        {NOTES.map((n, i) => (
          <clipPath key={i} id={`sk-clip-${i}`}>
            <rect data-wipe data-w={n.clipW + 4} x={n.text.x - 2} y={n.text.y - 16} width={0} height={24} />
          </clipPath>
        ))}
      </defs>

      {/* 모눈 노트 */}
      <rect x={14} y={22} width={372} height={356} rx={16} fill="var(--surface)" stroke="var(--line-strong)" />
      <rect x={14} y={22} width={372} height={356} rx={16} fill="url(#sk-dots)" opacity={0.7} />

      {/* ── 실제 화면 (스케치 아래에 깔려 있다가 나타남) ── */}
      <g>
        <g data-ui opacity={0}>
          <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx={12} fill="var(--card)" stroke="var(--line-strong)" />
          <line x1={WIN.x} x2={WIN.x + WIN.w} y1={HEAD_Y} y2={HEAD_Y} stroke="var(--line)" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={WIN.x + 14 + i * 10} cy={WIN.y + 14} r={3} fill="var(--line-strong)" />
          ))}
        </g>
        <g data-ui opacity={0}>
          <rect x={WIN.x + 1} y={HEAD_Y + 0.5} width={SIDE_X - WIN.x - 1} height={WIN.y + WIN.h - HEAD_Y - 1.5} fill="var(--card-inner)" />
          <rect x={52} y={97} width={40} height={10} rx={5} fill="var(--accent)" />
          <rect x={52} y={118} width={34} height={6} rx={3} fill="var(--line-strong)" />
          <rect x={52} y={138} width={28} height={6} rx={3} fill="var(--line-strong)" />
        </g>
        <g data-ui opacity={0}>
          <text x={120} y={108} fontSize="12" fontWeight="600" fill="var(--ink)">
            {ko ? '문의 현황' : 'Requests'}
          </text>
          <rect x={SEARCH.x} y={SEARCH.y} width={SEARCH.w} height={SEARCH.h} rx={6} fill="var(--surface)" stroke="var(--line-strong)" />
          <circle cx={SEARCH.x + 12} cy={SEARCH.y + 10} r={4} fill="none" stroke="var(--faint)" strokeWidth={1.3} />
          <path d={`M${SEARCH.x + 15} ${SEARCH.y + 13} l3 3`} stroke="var(--faint)" strokeWidth={1.3} strokeLinecap="round" />
          <rect x={SEARCH.x + 24} y={SEARCH.y + 9} width={58} height={4} rx={2} fill="var(--line-strong)" />
        </g>
        <g data-ui opacity={0}>
          <rect x={BTN.x} y={BTN.y} width={BTN.w} height={BTN.h} rx={11} fill="var(--accent)" />
          <text x={BTN.x + BTN.w / 2} y={BTN.y + 14.5} textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--surface)">
            {ko ? '+ 등록' : '+ New'}
          </text>
        </g>
        <g data-ui opacity={0}>
          <rect x={TABLE.x} y={TABLE.y} width={TABLE.w} height={TABLE.h} rx={8} fill="var(--surface)" stroke="var(--line-strong)" />
          <rect x={132} y={TABLE.y + 9} width={30} height={4} rx={2} fill="var(--faint)" />
          <rect x={TABLE.x + TABLE.w - 48} y={TABLE.y + 9} width={24} height={4} rx={2} fill="var(--faint)" />
          {ROWS.map((y, i) => (
            <g key={i}>
              <line x1={TABLE.x} x2={TABLE.x + TABLE.w} y1={y} y2={y} stroke="var(--line)" />
              <rect x={132} y={y + 10} width={[74, 56, 88, 62, 70][i]} height={4} rx={2} fill="var(--line-strong)" />
            </g>
          ))}
        </g>
        <g data-ui opacity={0}>
          {ROWS.map((y, i) => {
            const b = BADGES[i];
            const s = toneStyle[b.tone];
            return (
              <g key={i}>
                <rect
                  x={TABLE.x + TABLE.w - 52}
                  y={y + 5}
                  width={38}
                  height={14}
                  rx={7}
                  fill={s.fill}
                  stroke={b.tone === 'new' ? 'var(--line-strong)' : 'none'}
                />
                <text x={TABLE.x + TABLE.w - 33} y={y + 15} textAnchor="middle" fontSize="7.5" fontWeight="600" fill={s.text}>
                  {b[lang]}
                </text>
              </g>
            );
          })}
        </g>
      </g>

      {/* ── 펜 스케치 ── */}
      <g data-sketch fill="none" stroke="var(--muted)" strokeLinecap="round" strokeLinejoin="round">
        {SKETCH.map((s, i) => (
          <path key={i} data-stroke d={s.d} strokeWidth={s.w ?? 1.5} />
        ))}
      </g>

      {/* ── 손글씨 메모 (빨간 펜 대신 강조색) ── */}
      <g fill="none" stroke="var(--accent)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
        {NOTES.map((n, i) => (
          <g key={i}>
            <path data-mark d={n.mark} />
            <path data-mark d={n.arrow} />
            <text
              x={n.text.x}
              y={n.text.y}
              clipPath={`url(#sk-clip-${i})`}
              fontFamily={HAND}
              fontSize="19"
              fill="var(--accent)"
              stroke="none"
            >
              {n.text[lang]}
            </text>
            <path data-check d={n.check} strokeWidth={2} />
          </g>
        ))}
      </g>
    </svg>
  );
}
