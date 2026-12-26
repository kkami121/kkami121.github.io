import { createPen } from './pen';

interface Props {
  x: number;
  y: number;
  w: number;
  h: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  dash?: string;
  /** 모서리를 지나치는 길이 */
  over?: number;
}

/** SVG 안에서 쓰는 손그림 사각형: 채움 + 모서리가 교차하는 선 네 개 */
export default function SkRect({ x, y, w, h, fill = 'none', stroke = 'var(--sk-line)', strokeWidth = 1, dash, over = 3 }: Props) {
  // 위치·크기로 seed 를 만들어 언제 그려도 같은 모양
  const pen = createPen(Math.round(x * 31 + y * 17 + w * 7 + h));
  return (
    <>
      <rect x={x} y={y} width={w} height={h} fill={fill} />
      <path data-pen d={pen.rect(x, y, w, h, over)} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} strokeLinecap="round" />
    </>
  );
}
