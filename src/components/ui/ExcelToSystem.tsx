import { useEffect, useRef } from 'react';
import { createTimeline, stagger, svg, utils } from 'animejs';
import type { Lang } from '../../data/types';
import { prefersReducedMotion } from '../../hooks/motion';

/*
 * Hero 가운데 그래픽: 엑셀이 시스템이 되는 장면.
 * 1) 형광펜·빨간 글씨가 가득한 엑셀 시트 위에 손글씨 포스트잇("매주 수작업…")이 붙고
 * 2) 포스트잇에 줄이 그어지며 떨어지고, 시트 셀이 걷히면서
 * 3) 같은 창 안에 정돈된 웹 화면(필터·상태 배지)이 채워지고  4) "엑셀 작업 90%↓" 칩.
 * 한 번만 재생하고 완성 상태로 멈춤. 모션 최소화 설정에서는 처음부터 완성 상태.
 */

/* ── 레이아웃 (viewBox 400×400) ── */
const WIN = { x: 24, y: 36, w: 352, h: 300 };
const TITLE_H = 28;
const BODY_Y = WIN.y + TITLE_H;

// 엑셀 그리드
const FX_Y = BODY_Y + 4; // 수식 입력줄
const GRID_Y = BODY_Y + 24; // 열 머리글 시작
const HEAD_H = 14;
const ROW_H = 21;
const ROWS = 10;
const NUM_W = 20;
const COLS = 6;
const COL_W = (WIN.w - NUM_W) / COLS;

// 시드 고정 난수 (셀 내용 길이)
function prng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}
const rand = prng(7);
const CELLS = Array.from({ length: ROWS }, (_, r) =>
  Array.from({ length: COLS }, (_, c) => ({
    w: 14 + rand() * (COL_W - 24),
    empty: rand() < 0.12,
    hl: (r === 2 && c === 3) || (r === 5 && c >= 1 && c <= 3) || (r === 8 && c === 4) || (r === 6 && c === 0),
    red: (r === 3 && c === 5) || (r === 7 && c === 2) || (r === 1 && c === 4),
    num: c >= 4,
  })),
);

// 웹 화면
const UI_TOP = BODY_Y + 12;
const TABLE_Y = UI_TOP + 34;
const T_ROW_H = 30;
const UI_ROWS: { w: number; v: number; tone: 'done' | 'open' | 'late' }[] = [
  { w: 72, v: 38, tone: 'done' },
  { w: 58, v: 30, tone: 'open' },
  { w: 84, v: 42, tone: 'done' },
  { w: 64, v: 26, tone: 'late' },
  { w: 76, v: 34, tone: 'open' },
  { w: 52, v: 40, tone: 'done' },
];
const TONE = {
  done: { ko: '완료', en: 'Done', fill: 'var(--accent-soft)', text: 'var(--accent-strong)', stroke: 'none' },
  open: { ko: '진행', en: 'Open', fill: 'var(--card-inner)', text: 'var(--ink)', stroke: 'none' },
  late: { ko: '지연', en: 'Late', fill: 'transparent', text: 'var(--muted)', stroke: 'var(--line-strong)' },
} as const;

// 포스트잇
const NOTE = { x: 236, y: 226, w: 120, h: 86 };
const HAND = "'Nanum Pen Script', cursive";
const HL_FILL = 'color-mix(in srgb, #facc15 45%, var(--surface))';
const RED = 'color-mix(in srgb, #ef4444 75%, var(--ink))';

export default function ExcelToSystem({ lang }: { lang: Lang }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const q = <T extends Element>(sel: string) => root.querySelectorAll<T>(sel);
    const sheet = q<SVGGElement>('[data-sheet]');
    const rows = q<SVGGElement>('[data-sheet-row]');
    const note = root.querySelector<SVGGElement>('[data-note]')!;
    const wipe = root.querySelector<SVGRectElement>('[data-wipe]')!;
    const ui = q<SVGGElement>('[data-ui]');
    const chip = root.querySelector<SVGGElement>('[data-chip]')!;

    const finish = () => {
      sheet.forEach((el) => (el.style.opacity = '0'));
      rows.forEach((el) => (el.style.opacity = '0'));
      note.style.opacity = '0';
      ui.forEach((el) => (el.style.opacity = '1'));
      chip.style.opacity = '1';
    };
    if (prefersReducedMotion()) {
      finish();
      return;
    }

    const strike = svg.createDrawable(q('[data-strike]'));
    utils.set(strike, { draw: '0 0' });

    const tl = createTimeline({ defaults: { ease: 'outCubic' }, delay: 700 });
    // 1) 포스트잇이 붙고 손글씨가 써짐
    tl.add(note, { opacity: [0, 1], scale: [1.08, 1], rotate: [-2, 4], duration: 420 })
      .add(wipe, { width: [0, NOTE.w - 16], duration: 1100, ease: 'linear' }, '+=100')
      // 2) 줄 긋고 떨어짐
      .add(strike, { draw: ['0 0', '0 1'], duration: 320, ease: 'inOutSine', delay: stagger(160) }, '+=500')
      .add(note, { translateY: 46, rotate: 16, opacity: 0, duration: 650, ease: 'inQuad' }, '+=250')
      // 3) 시트가 위에서부터 한 줄씩 걷힘
      .add(rows, { opacity: 0, translateX: -8, duration: 260, ease: 'inQuad', delay: stagger(45) }, '<<+=150')
      .add(sheet, { opacity: 0, duration: 400 }, '<<+=200')
      // 4) 정돈된 화면이 채워짐
      .add(ui, { opacity: [0, 1], translateY: [6, 0], duration: 420, delay: stagger(90) }, '-=150')
      .add(chip, { opacity: [0, 1], translateY: [6, 0], duration: 500 }, '+=250');

    return () => {
      tl.revert();
    };
  }, []);

  const ko = lang === 'ko';
  const label = ko
    ? '형광펜과 수작업 메모가 가득한 엑셀 시트가 정돈된 오더·수주 현황 웹 화면으로 바뀌는 그림'
    : 'A cluttered, highlighted spreadsheet with a hand-written note turning into a clean order and sales status screen';

  return (
    <svg ref={ref} viewBox="0 0 400 400" role="img" aria-label={label} className="h-auto w-full max-w-[420px]">
      <defs>
        <clipPath id="ets-win">
          <rect x={WIN.x} y={BODY_Y} width={WIN.w} height={WIN.h - TITLE_H} />
        </clipPath>
        <clipPath id="ets-note-clip">
          <rect data-wipe x={NOTE.x + 8} y={NOTE.y + 8} width={NOTE.w - 16} height={NOTE.h - 16} />
        </clipPath>
      </defs>

      {/* ── 창 (공통) ── */}
      <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx={12} fill="var(--surface)" stroke="var(--line-strong)" />
      <line x1={WIN.x} x2={WIN.x + WIN.w} y1={BODY_Y} y2={BODY_Y} stroke="var(--line)" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={WIN.x + 14 + i * 10} cy={WIN.y + 14} r={3} fill="var(--line-strong)" />
      ))}
      {/* 제목: 파일명 → 시스템 이름 */}
      <text data-sheet x={WIN.x + 54} y={WIN.y + 17.5} fontSize="8" fill="var(--faint)" fontFamily="var(--font-mono)">
        {ko ? '오더현황_취합_최종_v3(수정).xlsx' : 'orders_merged_FINAL_v3(edit).xlsx'}
      </text>
      <text data-ui opacity={0} x={WIN.x + 54} y={WIN.y + 18} fontSize="9.5" fontWeight="600" fill="var(--ink)">
        {ko ? '오더·수주 현황' : 'Orders & Sales'}
      </text>

      <g clipPath="url(#ets-win)">
        {/* ── 엑셀 시트 ── */}
        <g data-sheet>
          <rect x={WIN.x} y={BODY_Y} width={WIN.w} height={GRID_Y - BODY_Y} fill="var(--card)" />
          <text x={WIN.x + 8} y={FX_Y + 11} fontSize="7.5" fill="var(--faint)" fontFamily="var(--font-mono)" fontStyle="italic">
            fx
          </text>
          <text x={WIN.x + 24} y={FX_Y + 11} fontSize="7.5" fill="var(--muted)" fontFamily="var(--font-mono)">
            =VLOOKUP(B4,'수주(2)'!A:F,6,0)
          </text>
          {/* 열 머리글 */}
          <rect x={WIN.x} y={GRID_Y} width={WIN.w} height={HEAD_H} fill="var(--card-inner)" />
          {Array.from({ length: COLS }, (_, c) => (
            <text
              key={c}
              x={WIN.x + NUM_W + c * COL_W + COL_W / 2}
              y={GRID_Y + 10}
              textAnchor="middle"
              fontSize="7"
              fill="var(--faint)"
              fontFamily="var(--font-mono)"
            >
              {'ABCDEF'[c]}
            </text>
          ))}
          <rect x={WIN.x} y={GRID_Y + HEAD_H} width={NUM_W} height={ROWS * ROW_H} fill="var(--card-inner)" />
          {/* 세로 격자선 */}
          {Array.from({ length: COLS + 1 }, (_, c) => (
            <line
              key={c}
              x1={WIN.x + NUM_W + c * COL_W}
              x2={WIN.x + NUM_W + c * COL_W}
              y1={GRID_Y}
              y2={GRID_Y + HEAD_H + ROWS * ROW_H}
              stroke="var(--line)"
            />
          ))}
        </g>
        {/* 행 (위에서부터 걷히는 단위) */}
        {CELLS.map((row, r) => {
          const y = GRID_Y + HEAD_H + r * ROW_H;
          return (
            <g key={r} data-sheet-row>
              <line x1={WIN.x} x2={WIN.x + WIN.w} y1={y} y2={y} stroke="var(--line)" />
              <text x={WIN.x + NUM_W / 2} y={y + 13.5} textAnchor="middle" fontSize="7" fill="var(--faint)" fontFamily="var(--font-mono)">
                {r + 1}
              </text>
              {row.map((cell, c) => {
                const x = WIN.x + NUM_W + c * COL_W;
                return (
                  <g key={c}>
                    {cell.hl && <rect x={x + 0.5} y={y + 0.5} width={COL_W - 1} height={ROW_H - 1} style={{ fill: HL_FILL }} />}
                    {!cell.empty && (
                      <rect
                        x={cell.num ? x + COL_W - 6 - cell.w * 0.7 : x + 6}
                        y={y + 9}
                        width={cell.num ? cell.w * 0.7 : cell.w}
                        height={3.5}
                        rx={1.75}
                        style={{ fill: cell.red ? RED : 'var(--line-strong)' }}
                      />
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* ── 정돈된 웹 화면 ── */}
        <g data-ui opacity={0}>
          {[
            { ko: '전체', en: 'All', w: 34, on: true },
            { ko: '진행', en: 'Open', w: 34, on: false },
            { ko: '지연', en: 'Late', w: 34, on: false },
          ].map((f, i) => (
            <g key={i}>
              <rect
                x={WIN.x + 16 + i * 40}
                y={UI_TOP}
                width={f.w}
                height={18}
                rx={9}
                fill={f.on ? 'var(--ink)' : 'var(--card)'}
                stroke={f.on ? 'none' : 'var(--line-strong)'}
              />
              <text
                x={WIN.x + 16 + i * 40 + f.w / 2}
                y={UI_TOP + 12}
                textAnchor="middle"
                fontSize="8"
                fontWeight="600"
                fill={f.on ? 'var(--surface)' : 'var(--muted)'}
              >
                {f[lang]}
              </text>
            </g>
          ))}
          <rect x={WIN.x + WIN.w - 132} y={UI_TOP} width={116} height={18} rx={6} fill="var(--card)" stroke="var(--line-strong)" />
          <circle cx={WIN.x + WIN.w - 120} cy={UI_TOP + 9} r={3.5} fill="none" stroke="var(--faint)" strokeWidth={1.2} />
          <rect x={WIN.x + WIN.w - 110} y={UI_TOP + 7.5} width={50} height={3.5} rx={1.75} fill="var(--line-strong)" />
        </g>
        <g data-ui opacity={0}>
          <rect x={WIN.x + 16} y={TABLE_Y} width={WIN.w - 32} height={18} rx={6} fill="var(--card)" />
          <rect x={WIN.x + 28} y={TABLE_Y + 7.5} width={34} height={3.5} rx={1.75} fill="var(--faint)" />
          <rect x={WIN.x + 196} y={TABLE_Y + 7.5} width={26} height={3.5} rx={1.75} fill="var(--faint)" />
          <rect x={WIN.x + WIN.w - 72} y={TABLE_Y + 7.5} width={24} height={3.5} rx={1.75} fill="var(--faint)" />
        </g>
        {UI_ROWS.map((row, i) => {
          const y = TABLE_Y + 22 + i * T_ROW_H;
          const tone = TONE[row.tone];
          return (
            <g key={i} data-ui opacity={0}>
              {i > 0 && <line x1={WIN.x + 16} x2={WIN.x + WIN.w - 16} y1={y} y2={y} stroke="var(--line)" />}
              <rect x={WIN.x + 28} y={y + 9} width={row.w} height={4} rx={2} fill="var(--ink)" opacity={0.75} />
              <rect x={WIN.x + 28} y={y + 18} width={row.w * 0.6} height={3} rx={1.5} fill="var(--line-strong)" />
              <rect x={WIN.x + 196} y={y + 13} width={row.v} height={4} rx={2} fill="var(--line-strong)" />
              <rect x={WIN.x + WIN.w - 78} y={y + 7} width={40} height={16} rx={8} fill={tone.fill} stroke={tone.stroke} />
              <text x={WIN.x + WIN.w - 58} y={y + 18} textAnchor="middle" fontSize="8" fontWeight="600" fill={tone.text}>
                {tone[lang]}
              </text>
            </g>
          );
        })}
      </g>

      {/* ── 손글씨 포스트잇 ── */}
      <g data-note opacity={0} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <rect x={NOTE.x + 3} y={NOTE.y + 4} width={NOTE.w} height={NOTE.h} rx={2} fill="rgba(0,0,0,0.12)" />
        <rect x={NOTE.x} y={NOTE.y} width={NOTE.w} height={NOTE.h} rx={2} fill="#fde68a" />
        <g clipPath="url(#ets-note-clip)" fontFamily={HAND} fontSize="17" fill="#3f3f46">
          <text x={NOTE.x + 10} y={NOTE.y + 26}>{ko ? '매주 월요일' : 'every Monday'}</text>
          <text x={NOTE.x + 10} y={NOTE.y + 46}>{ko ? '시트 4개 복붙…' : 'copy 4 sheets…'}</text>
          <text x={NOTE.x + 10} y={NOTE.y + 66}>{ko ? '반나절 걸림 ㅠ' : 'takes half a day'}</text>
        </g>
        <g fill="none" stroke="#dc2626" strokeWidth={1.6} strokeLinecap="round">
          <path data-strike d={`M${NOTE.x + 8} ${NOTE.y + 21} q50 -3 96 1`} />
          <path data-strike d={`M${NOTE.x + 8} ${NOTE.y + 41} q50 2 98 -1`} />
          <path data-strike d={`M${NOTE.x + 8} ${NOTE.y + 61} q48 -2 100 2`} />
        </g>
      </g>

      {/* ── 결과 칩 ── */}
      <g data-chip opacity={0}>
        <rect x={130} y={350} width={140} height={28} rx={14} fill="var(--card)" stroke="var(--line-strong)" />
        <circle cx={146} cy={364} r={3.5} fill="var(--accent)" />
        <text x={158} y={368} fontSize="9" fontWeight="600" fill="var(--ink)">
          {ko ? '엑셀 작업 90%↓' : '90%↓ spreadsheet work'}
        </text>
      </g>
    </svg>
  );
}
