/*
 * 연필 드로잉 도우미 — wayfinder-web 의 스케치 기법을 옮겨 온 것.
 *  · 고정 seed 난수: 렌더할 때마다 같은 그림
 *  · 보조선: 선의 양 끝이 모서리를 살짝 지나침
 *  · 해칭: 짧은 사선으로 명암
 */
export type Pt = [number, number];

/** mulberry32: 0 ~ 1 */
export function createRand(seed: number) {
  let s = seed;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => Math.round(n * 10) / 10;

export function createPen(seed: number) {
  const rand = createRand(seed);
  const rr = (a: number, b: number) => a + rand() * (b - a);

  /** 살짝 휘고 양 끝을 over 만큼 지나치는 선 */
  const line = (a: Pt, b: Pt, over = 4) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const e1 = rr(over * 0.3, over);
    const e2 = rr(over * 0.3, over);
    const bend = rr(-1, 1) * Math.min(1.6, len * 0.012);
    const mx = (a[0] + b[0]) / 2 - uy * bend;
    const my = (a[1] + b[1]) / 2 + ux * bend;
    return `M${f(a[0] - ux * e1)} ${f(a[1] - uy * e1)}Q${f(mx)} ${f(my)} ${f(b[0] + ux * e2)} ${f(b[1] + uy * e2)}`;
  };

  /** 네 변을 따로 그어 모서리가 교차하는 사각형 */
  const rect = (x: number, y: number, w: number, h: number, over = 4) =>
    line([x, y], [x + w, y], over) +
    line([x + w, y], [x + w, y + h], over) +
    line([x, y + h], [x + w, y + h], over) +
    line([x, y], [x, y + h], over);

  /** 사각 영역을 채우는 사선 해칭 (영역 밖으로 나가지 않음) */
  const hatch = (x: number, y: number, w: number, h: number, gap = 5) => {
    let d = '';
    for (let c = gap; c < w + h; c += gap * rr(0.85, 1.15)) {
      const x1 = x + Math.max(0, c - h);
      const y1 = y + Math.min(h, c);
      const x2 = x + Math.min(w, c);
      const y2 = y + Math.max(0, c - w);
      d += `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`;
    }
    return d;
  };

  return { rand, rr, line, rect, hatch };
}
