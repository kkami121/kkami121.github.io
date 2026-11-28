// 보드 모드용 2D 캔버스 그리기 도우미
// 종이·나무 질감은 모두 코드로 생성합니다 (외부 이미지 에셋 없음).
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ScreenMockup from '../components/mockups/ScreenMockup';
import type { Lang, ScreenKey } from '../data/types';

/** 종이에 인쇄된 색 — 사이트 라이트 테마 토큰과 같은 값 */
export const INK = {
  paper: '#efebe2',
  paperWarm: '#f3efe6',
  note: '#e7f3ef', // teal 기운의 메모지
  ink: '#121212',
  muted: '#4f4c47',
  faint: '#7d786f',
  line: 'rgba(0,0,0,0.12)',
  accent: '#0d7a6f',
  accentSoft: 'rgba(45, 212, 191, 0.38)',
};

export const FONT = {
  sans: '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif',
  mono: '"Geist Mono", "Pretendard Variable", ui-monospace, monospace',
  serif: '"Instrument Serif", serif',
};

export function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return { c, ctx };
}

/** 고정 시드 난수 (새로고침해도 같은 질감) */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** 종이 바탕: 색 + 얼룩 + 섬유 + 가장자리 그늘 */
export function paperBase(ctx: CanvasRenderingContext2D, w: number, h: number, color = INK.paper, seed = 1) {
  const r = rng(seed);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  // 큰 얼룩
  for (let i = 0; i < 14; i++) {
    const x = r() * w;
    const y = r() * h;
    const rad = (0.15 + r() * 0.35) * Math.max(w, h);
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(120,100,70,${0.025 + r() * 0.03})`);
    g.addColorStop(1, 'rgba(120,100,70,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  // 잔 점
  const dots = Math.floor((w * h) / 900);
  for (let i = 0; i < dots; i++) {
    ctx.fillStyle = `rgba(60,50,40,${r() * 0.07})`;
    ctx.fillRect(r() * w, r() * h, 1 + r() * 1.5, 1 + r() * 1.5);
  }
  // 섬유
  ctx.lineWidth = 0.8;
  for (let i = 0; i < Math.floor((w * h) / 9000); i++) {
    const x = r() * w;
    const y = r() * h;
    const a = r() * Math.PI;
    const l = 6 + r() * 18;
    ctx.strokeStyle = `rgba(90,80,60,${0.05 + r() * 0.06})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + r() * 4, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
  // 가장자리 그늘
  const edge = ctx.createLinearGradient(0, 0, w, 0);
  edge.addColorStop(0, 'rgba(80,60,40,0.10)');
  edge.addColorStop(0.06, 'rgba(80,60,40,0)');
  edge.addColorStop(0.94, 'rgba(80,60,40,0)');
  edge.addColorStop(1, 'rgba(80,60,40,0.10)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, w, h);
  const edgeV = ctx.createLinearGradient(0, 0, 0, h);
  edgeV.addColorStop(0, 'rgba(80,60,40,0.08)');
  edgeV.addColorStop(0.05, 'rgba(80,60,40,0)');
  edgeV.addColorStop(0.95, 'rgba(80,60,40,0)');
  edgeV.addColorStop(1, 'rgba(80,60,40,0.12)');
  ctx.fillStyle = edgeV;
  ctx.fillRect(0, 0, w, h);
}

/** 한국어·영어 혼용 줄바꿈 (단어 단위, 너무 긴 단어는 글자 단위) */
export function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/(\s+)/).filter((s) => s.length);
  const lines: string[] = [];
  let line = '';
  const push = () => {
    if (line.trim()) lines.push(line.trim());
    line = '';
  };
  for (const w of words) {
    const test = line + w;
    if (ctx.measureText(test).width <= maxW) {
      line = test;
      continue;
    }
    if (/^\s+$/.test(w)) {
      push();
      continue;
    }
    if (ctx.measureText(w).width > maxW) {
      // 글자 단위로 쪼갬
      for (const ch of w) {
        if (ctx.measureText(line + ch).width > maxW) push();
        line += ch;
      }
    } else {
      push();
      line = w;
    }
  }
  push();
  return lines;
}

export interface TextOpts {
  size: number;
  weight?: number;
  color?: string;
  font?: 'sans' | 'mono' | 'serif';
  lh?: number; // line-height 배수
  maxLines?: number;
  upper?: boolean;
  spacing?: number; // letter-spacing px
}

/** 여러 줄 글 쓰기. 다음 y 를 돌려줌 */
export function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, maxW: number, o: TextOpts): number {
  const { size, weight = 400, color = INK.ink, font = 'sans', lh = 1.5, maxLines, upper, spacing = 0 } = o;
  ctx.font = `${font === 'serif' ? 'italic ' : ''}${weight} ${size}px ${FONT[font]}`;
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${spacing}px`;
  let lines = wrap(ctx, upper ? s.toUpperCase() : s, maxW);
  if (maxLines && lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = lines[maxLines - 1].replace(/.{1}$/, '…');
  }
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * size * lh));
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '0px';
  return y + lines.length * size * lh;
}

/** 형광펜 줄 (사이트의 .mark 와 같은 느낌) */
export function highlight(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seed = 3) {
  const r = rng(seed);
  ctx.save();
  ctx.fillStyle = INK.accentSoft;
  ctx.beginPath();
  ctx.moveTo(x - 4, y + h * 0.45 + r() * 3);
  ctx.lineTo(x + w + 6, y + h * 0.4 + r() * 3);
  ctx.lineTo(x + w + 4, y + h * 0.98);
  ctx.lineTo(x - 6, y + h * 1.0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** 모노 라벨 한 줄: "/001 ::: 2026.04~" 같은 머리말 */
export function label(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, color = INK.faint) {
  ctx.font = `500 ${size}px ${FONT.mono}`;
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${size * 0.08}px`;
  ctx.fillText(s.toUpperCase(), x, y);
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '0px';
  return y + size * 1.6;
}

export function rule(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, color = INK.line, width = 2) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, width);
}

/** 도장 (빨간 대신 사이트 포인트색) */
export function stamp(ctx: CanvasRenderingContext2D, s: string, cx: number, cy: number, size: number, angle = -0.12) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.font = `700 ${size}px ${FONT.mono}`;
  const w = ctx.measureText(s).width + size;
  ctx.strokeStyle = 'rgba(13,122,111,0.75)';
  ctx.lineWidth = size * 0.12;
  ctx.strokeRect(-w / 2, -size * 0.85, w, size * 1.7);
  ctx.fillStyle = 'rgba(13,122,111,0.8)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, 0, 0);
  ctx.restore();
}

/** 어두운 나무 보드 */
export function woodCanvas(w = 2048, h = 1152) {
  const { c, ctx } = makeCanvas(w, h);
  const r = rng(42);
  const base = ctx.createLinearGradient(0, 0, w, h);
  base.addColorStop(0, '#2b2520');
  base.addColorStop(0.5, '#332c26');
  base.addColorStop(1, '#27211c');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  // 판자 이음매
  const planks = 6;
  for (let p = 0; p < planks; p++) {
    const y0 = (p / planks) * h;
    const ph = h / planks;
    ctx.fillStyle = `rgba(${20 + r() * 20},${15 + r() * 15},${10 + r() * 10},${0.15 + r() * 0.12})`;
    ctx.fillRect(0, y0, w, ph);
    // 나뭇결
    for (let i = 0; i < 70; i++) {
      const yy = y0 + r() * ph;
      const amp = 2 + r() * 6;
      const freq = 0.002 + r() * 0.006;
      const phase = r() * 10;
      ctx.strokeStyle = `rgba(${r() > 0.5 ? '255,235,210' : '0,0,0'},${0.02 + r() * 0.05})`;
      ctx.lineWidth = 0.6 + r() * 1.8;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 16) {
        const y = yy + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 3.1 + phase) * amp * 0.3;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, y0, w, 3);
  }
  // 옹이
  for (let i = 0; i < 7; i++) {
    const x = r() * w;
    const y = r() * h;
    for (let k = 0; k < 6; k++) {
      ctx.strokeStyle = `rgba(0,0,0,${0.08 + k * 0.02})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(x, y, 30 - k * 4 + r() * 6, 9 - k + r() * 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // 압정 구멍
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = `rgba(0,0,0,${0.25 + r() * 0.3})`;
    ctx.beginPath();
    ctx.arc(r() * w, r() * h, 1 + r() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  return c;
}

export function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** 사이트의 화면 목업(SVG)을 이미지로 — 종이에 붙인 사진처럼 쓰기 위해 */
export async function mockupImage(kind: ScreenKey, lang: Lang): Promise<HTMLImageElement | null> {
  let svg = renderToStaticMarkup(createElement(ScreenMockup, { kind, lang, active: false, decorative: true }));
  const vars =
    '--bg:#0a0a0a;--surface:#111111;--card:#1a1a1a;--card-inner:#0f0f0f;--ink:#f2f2f2;--faint:#8c8c8c;--line:#222;' +
    '--line-strong:#363636;--accent:#2dd4bf;--accent-soft:rgba(45,212,191,0.14);--on-accent:#04201c;--font-mono:monospace;';
  svg = svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" style="${vars}" `);
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  const img = await loadImage(url);
  URL.revokeObjectURL(url);
  return img;
}

/** 필름 그레인 오버레이용 작은 노이즈 이미지 */
export function grainDataURL(size = 160) {
  const { c, ctx } = makeCanvas(size, size);
  const d = ctx.createImageData(size, size);
  const r = rng(7);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = r() * 255;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 22;
  }
  ctx.putImageData(d, 0, 0);
  return c.toDataURL();
}
