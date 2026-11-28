// 보드 위 종이 배치와 내용. 내용은 사이트 데이터(src/data/ko.ts·en.ts)를 그대로 사용합니다.
import type { Content, Lang } from '../data/types';
import { profile } from '../data/profile';
import { INK, FONT, paperBase, text, label, rule, highlight, stamp } from './canvas';

/** 월드 단위 1 = 캔버스 몇 px */
export const PX = 320;

export interface Assets {
  photo: HTMLImageElement | null;
  mockups: Record<string, HTMLImageElement | null>;
}

export interface PaperSpec {
  id: string;
  /** 목록·스크린리더용 이름 */
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  /** 압정 위치 (종이 기준 -0.5~0.5) */
  pins: [number, number][];
  tape?: boolean;
  /** 대표 프로젝트면 상세 모달 연결 */
  featuredId?: string;
  draw: (ctx: CanvasRenderingContext2D, W: number, H: number, a: Assets) => void;
}

export type Link = [string, string];

const P = (W: number) => W * 0.075; // 안쪽 여백

export function buildPapers(t: Content, lang: Lang): { papers: PaperSpec[]; links: Link[] } {
  const papers: PaperSpec[] = [];
  const featured = t.featured.items;

  /* ── 가운데 포스터: 조사 대상 ─────────────────────────── */
  papers.push({
    id: 'poster',
    name: `${t.board.subject} — ${t.hero.name}`,
    x: 0,
    y: 0.5,
    w: 3.6,
    h: 4.9,
    rot: -0.01,
    // 실이 사진을 가로지르지 않도록 가장자리에 압정 여러 개
    pins: [
      [0, 0.47],
      [-0.45, 0.47],
      [0.45, 0.47],
      [-0.46, 0.05],
      [0.46, 0.05],
      [-0.45, -0.47],
      [0.45, -0.47],
      [0, -0.47],
    ],
    draw(ctx, W, H, a) {
      paperBase(ctx, W, H, INK.paperWarm, 11);
      const p = P(W);
      label(ctx, `${t.board.caseLabel} ::: No. 2026-001`, p * 1.4, p * 0.8, W * 0.03);
      // 사진 영역
      const px = p;
      const py = p * 1.9;
      const pw = W - p * 2;
      const ph = pw * 0.74;
      ctx.fillStyle = '#1c1c1c';
      ctx.fillRect(px, py, pw, ph);
      if (a.photo) {
        const ir = a.photo.width / a.photo.height;
        const ar = pw / ph;
        let sw = a.photo.width;
        let sh = a.photo.height;
        let sx = 0;
        let sy = 0;
        if (ir > ar) {
          sw = sh * ar;
          sx = (a.photo.width - sw) / 2;
        } else {
          sh = sw / ar;
          sy = (a.photo.height - sh) * 0.25;
        }
        ctx.save();
        ctx.filter = 'grayscale(1) contrast(1.12) brightness(1.02)';
        ctx.drawImage(a.photo, sx, sy, sw, sh, px, py, pw, ph);
        ctx.restore();
      } else {
        // 사진이 없을 때: 실루엣 자리
        const g = ctx.createLinearGradient(px, py, px, py + ph);
        g.addColorStop(0, '#2a2a2a');
        g.addColorStop(1, '#151515');
        ctx.fillStyle = g;
        ctx.fillRect(px, py, pw, ph);
        ctx.fillStyle = '#3a3a3a';
        ctx.beginPath();
        ctx.arc(px + pw / 2, py + ph * 0.4, pw * 0.16, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(px + pw / 2, py + ph * 1.02, pw * 0.34, ph * 0.38, 0, Math.PI, 0);
        ctx.fill();
        label(ctx, t.board.photoHint, px + p * 0.4, py + p * 0.4, W * 0.026, '#8c8c8c');
      }
      // 측정 눈금
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 9; i++) ctx.fillRect(px + pw - p * 0.5, py + (ph / 9) * i + 6, p * 0.3, 2);
      let y = py + ph + p * 0.55;
      stamp(ctx, 'LIVE', W - p * 2.1, y + p * 0.9, W * 0.04, -0.12);
      y = label(ctx, t.board.subject, p, y, W * 0.028);
      y = text(ctx, t.hero.name, p, y - W * 0.005, W - p * 2, { size: W * 0.095, weight: 700, lh: 1.15 });
      y = text(ctx, t.hero.role, p, y + W * 0.005, W - p * 2, { size: W * 0.032, weight: 500, color: INK.muted, lh: 1.4 });
      rule(ctx, p, y + p * 0.35, W - p * 2);
      y += p * 0.7;
      // 헤드라인 (사이트 Hero 와 같은 문장, "하나의 시스템"에 형광펜)
      ctx.font = `700 ${W * 0.062}px ${FONT.sans}`;
      t.hero.headline.forEach((line) => {
        const i = line.indexOf(t.hero.highlight);
        if (i >= 0) {
          const before = ctx.measureText(line.slice(0, i)).width;
          const hw = ctx.measureText(t.hero.highlight).width;
          highlight(ctx, p + before, y, hw, W * 0.066, 5);
        }
        ctx.fillStyle = INK.ink;
        ctx.textBaseline = 'top';
        ctx.fillText(line, p, y);
        y += W * 0.078;
      });
      label(ctx, profile.email, p, H - p * 0.95, W * 0.026, INK.muted);
    },
  });

  /* ── 대표 프로젝트 3개 + 목업 사진 ──────────────────────── */
  const fpPos: [number, number, number][] = [
    [-6.3, 2.4, 0.02],
    [6.3, 2.4, -0.025],
    [-6.0, -3.55, -0.015],
  ];
  const polPos: [number, number, number][] = [
    [-9.75, 4.1, 0.07],
    [9.75, 4.1, -0.06],
    [-9.7, -2.6, 0.05],
  ];
  featured.forEach((f, i) => {
    const [x, y, rot] = fpPos[i];
    papers.push({
      id: `fp-${f.id}`,
      name: `/${f.no} ${f.title}`,
      x,
      y,
      w: 3.3,
      h: 4.5,
      rot,
      pins: [
        [0, 0.46],
        [-0.42, 0.46],
        [0.42, 0.46],
        [-0.44, -0.46],
        [0.44, -0.46],
      ],
      featuredId: f.id,
      draw(ctx, W, H) {
        paperBase(ctx, W, H, INK.paper, 20 + i);
        const p = P(W);
        let yy = label(ctx, `/${f.no} ::: ${f.period}`, p, p, W * 0.028);
        yy = text(ctx, f.title, p, yy + 4, W - p * 2, { size: W * 0.068, weight: 700, lh: 1.2, maxLines: 2 });
        yy = text(ctx, f.summary, p, yy + 8, W - p * 2, { size: W * 0.032, color: INK.muted, lh: 1.45, maxLines: 2 });
        label(ctx, `${f.org} ::: ${f.role}`, p, yy + 10, W * 0.024);
        yy += W * 0.07;
        rule(ctx, p, yy, W - p * 2);
        yy += p * 0.5;
        yy = label(ctx, `01 — ${t.ui.detail.problem}`, p, yy, W * 0.024);
        yy = text(ctx, f.problem, p, yy, W - p * 2, { size: W * 0.031, lh: 1.55, maxLines: 5 });
        yy += p * 0.45;
        yy = label(ctx, `02 — ${t.ui.detail.results}`, p, yy, W * 0.024);
        ctx.font = `700 ${W * 0.036}px ${FONT.sans}`;
        f.results.slice(0, 4).forEach((r, k) => {
          const tw = Math.min(ctx.measureText(r).width, W - p * 2.6);
          highlight(ctx, p + W * 0.04, yy, tw, W * 0.04, 30 + k);
          ctx.fillStyle = INK.accent;
          ctx.fillRect(p, yy + W * 0.017, W * 0.014, W * 0.014);
          text(ctx, r, p + W * 0.04, yy, W - p * 2.6, { size: W * 0.036, weight: 700, lh: 1.3, maxLines: 1 });
          yy += W * 0.058;
        });
        // 03 — 기술 포인트 (남는 공간만큼)
        yy += p * 0.35;
        const limit = H - p * 3.4;
        if (yy < limit - W * 0.1) {
          yy = label(ctx, `03 — ${t.ui.detail.techPoints}`, p, yy, W * 0.024);
          for (const tp of f.techPoints) {
            if (yy > limit - W * 0.05) break;
            const lines = Math.max(1, Math.min(3, Math.floor((limit - yy) / (W * 0.03 * 1.5))));
            ctx.fillStyle = INK.faint;
            ctx.font = `500 ${W * 0.028}px ${FONT.mono}`;
            ctx.fillText('→', p, yy + 2);
            yy = text(ctx, tp, p + W * 0.045, yy, W - p * 2 - W * 0.045, { size: W * 0.028, color: INK.muted, lh: 1.5, maxLines: lines });
            yy += W * 0.012;
          }
        }
        // 기술 스택 (아래)
        const stackLine = f.stack.slice(0, 6).join(' · ');
        text(ctx, stackLine, p, H - p * 1.6, W - p * 2, { size: W * 0.024, font: 'mono', color: INK.faint, lh: 1.4, maxLines: 2 });
        stamp(ctx, 'LIVE', W - p * 2, H - p * 3.2, W * 0.032, -0.18);
      },
    });

    const shot = f.screens?.[0];
    const [px, py, prot] = polPos[i];
    papers.push({
      id: `pol-${f.id}`,
      name: `${f.title} — ${t.ui.screens}`,
      x: px,
      y: py,
      w: 2.5,
      h: 2.05,
      rot: prot,
      pins: [],
      tape: true,
      featuredId: f.id,
      draw(ctx, W, H, a) {
        ctx.fillStyle = '#f6f4ef';
        ctx.fillRect(0, 0, W, H);
        paperBase(ctx, W, H, '#f6f4ef', 40 + i);
        const m = W * 0.055;
        const iw = W - m * 2;
        const ih = iw * 0.625;
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(m, m, iw, ih);
        const img = shot ? a.mockups[shot] : null;
        if (img) ctx.drawImage(img, m, m, iw, ih);
        // 사진 광택
        const g = ctx.createLinearGradient(m, m, m + iw, m + ih);
        g.addColorStop(0, 'rgba(255,255,255,0.08)');
        g.addColorStop(0.5, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(m, m, iw, ih);
        text(ctx, `${f.title}`, m, m + ih + W * 0.04, iw, { size: W * 0.05, font: 'serif', color: INK.muted, lh: 1.2, maxLines: 1 });
        label(ctx, lang === 'ko' ? '화면 목업 · 실제 데이터 없음' : 'Mockup · no real data', m, H - W * 0.075, W * 0.028, INK.faint);
      },
    });
  });

  /* ── 측정된 효과 메모 4장 ─────────────────────────────── */
  const notePos: [number, number, number][] = [
    [-2.95, 4.2, -0.06],
    [2.95, 4.25, 0.05],
    [-2.9, -2.75, 0.04],
    [2.95, -2.7, -0.05],
  ];
  t.hero.metrics.forEach((m, i) => {
    const [x, y, rot] = notePos[i];
    papers.push({
      id: `note-${i}`,
      name: `${m.label} ${m.value}${m.suffix ?? ''}`,
      x,
      y,
      w: 1.6,
      h: 1.6,
      rot,
      pins: [[0, 0.4]],
      draw(ctx, W, H) {
        paperBase(ctx, W, H, INK.note, 60 + i);
        const p = W * 0.09;
        label(ctx, `M-0${i + 1} ::: ${t.board.notes.metrics}`, p, p, W * 0.045);
        ctx.font = `600 ${W * 0.25}px ${FONT.mono}`;
        ctx.textBaseline = 'top';
        ctx.fillStyle = INK.ink;
        const num = `${m.prefix ?? ''}${m.value}`;
        ctx.fillText(num, p, H * 0.27);
        const nw = ctx.measureText(num).width;
        ctx.fillStyle = INK.accent;
        ctx.font = `600 ${W * 0.16}px ${FONT.mono}`;
        ctx.fillText(m.suffix ?? '', p + nw + 4, H * 0.33);
        const yy = text(ctx, m.label, p, H * 0.6, W - p * 2, { size: W * 0.075, weight: 700, lh: 1.25, maxLines: 1 });
        text(ctx, m.note ?? '', p, yy + 4, W - p * 2, { size: W * 0.06, color: INK.muted, lh: 1.3, maxLines: 2 });
      },
    });
  });

  /* ── 핵심 역량 ───────────────────────────────────────── */
  papers.push({
    id: 'strengths',
    name: t.strengths.title,
    x: 6.15,
    y: -3.45,
    w: 3.3,
    h: 4.3,
    rot: 0.02,
    pins: [
      [-0.38, 0.46],
      [0.38, 0.46],
      [0.44, -0.46],
    ],
    draw(ctx, W, H) {
      paperBase(ctx, W, H, INK.paper, 70);
      const p = P(W);
      let y = label(ctx, `SYS ::: ${t.board.notes.strengths}`, p, p, W * 0.028);
      y = text(ctx, t.strengths.title, p, y, W - p * 2, { size: W * 0.07, weight: 700, lh: 1.2 });
      y += p * 0.3;
      t.strengths.items.forEach((s, i) => {
        label(ctx, `SYS-00${i + 1}`, p, y + 4, W * 0.022);
        y = text(ctx, s.title, p + W * 0.17, y, W - p * 2 - W * 0.17, { size: W * 0.04, weight: 700, lh: 1.3, maxLines: 1 });
        const proof = (s.proof ?? []).join(' · ');
        y = text(ctx, proof, p + W * 0.17, y, W - p * 2 - W * 0.17, { size: W * 0.027, color: INK.accent, weight: 600, lh: 1.35, maxLines: 2 });
        y += W * 0.028;
      });
    },
  });

  /* ── 배운 것 (수사 메모) ──────────────────────────────── */
  papers.push({
    id: 'lessons',
    name: t.lessons.title,
    x: 9.95,
    y: -3.0,
    w: 2.7,
    h: 3.7,
    rot: -0.04,
    pins: [[0, 0.45]],
    draw(ctx, W, H) {
      paperBase(ctx, W, H, '#ece6d8', 80);
      const p = P(W);
      // 줄 노트
      for (let yy = H * 0.2; yy < H - p; yy += W * 0.062) {
        ctx.fillStyle = 'rgba(13,122,111,0.12)';
        ctx.fillRect(p * 0.6, yy, W - p * 1.2, 2);
      }
      ctx.fillStyle = 'rgba(180,60,60,0.25)';
      ctx.fillRect(p * 1.25, 0, 2, H);
      let y = label(ctx, t.board.notes.lessons, p * 1.6, p * 0.9, W * 0.032);
      let n = 0;
      t.lessons.groups.forEach((g) => {
        y = text(ctx, g.title, p * 1.6, y + 4, W - p * 2.6, { size: W * 0.038, weight: 700, color: INK.accent, lh: 1.3, maxLines: 1 });
        g.items.forEach((it) => {
          n += 1;
          y = text(ctx, `${String(n).padStart(2, '0')}  ${it.title}`, p * 1.6, y, W - p * 2.6, { size: W * 0.04, lh: 1.55, maxLines: 1, font: 'sans', weight: 500 });
        });
        y += W * 0.02;
      });
    },
  });

  /* ── 그 밖의 사건 (아카이브) ───────────────────────────── */
  papers.push({
    id: 'archive',
    name: t.archive.title,
    x: 0.1,
    y: -4.95,
    w: 3.9,
    h: 2.75,
    rot: 0.012,
    pins: [
      [-0.42, 0.44],
      [0.42, 0.44],
    ],
    draw(ctx, W, H) {
      paperBase(ctx, W, H, INK.paper, 90);
      const p = P(W) * 0.8;
      let y = label(ctx, `${t.board.notes.archive} ::: ${t.archive.label}`, p, p, W * 0.024);
      const items = t.archive.items.filter((i) => i.category === 'work' || i.category === 'business').slice(0, 9);
      ctx.font = `400 ${W * 0.026}px ${FONT.sans}`;
      items.forEach((it, i) => {
        const yy = y + i * W * 0.05;
        label(ctx, `/${String(i + 1).padStart(3, '0')}`, p, yy + 2, W * 0.02);
        text(ctx, it.title, p + W * 0.08, yy, W * 0.5, { size: W * 0.028, weight: 600, lh: 1.2, maxLines: 1 });
        if (it.result) text(ctx, it.result, p + W * 0.6, yy, W * 0.33, { size: W * 0.024, weight: 700, color: INK.accent, lh: 1.2, maxLines: 1 });
        rule(ctx, p, yy + W * 0.042, W - p * 2, 'rgba(0,0,0,0.07)', 1);
      });
      y += items.length * W * 0.05;
    },
  });

  /* ── 기술 스택 ──────────────────────────────────────── */
  papers.push({
    id: 'stack',
    name: t.stack.title,
    x: 10.15,
    y: 0.55,
    w: 2.6,
    h: 2.45,
    rot: 0.035,
    pins: [[0, 0.42]],
    draw(ctx, W, H) {
      paperBase(ctx, W, H, INK.paper, 100);
      const p = P(W);
      let y = label(ctx, t.board.notes.stack, p, p, W * 0.032);
      t.stack.tiers.forEach((tier, i) => {
        y = text(ctx, tier.name, p, y + 2, W - p * 2, { size: W * 0.045, weight: 700, color: i === 0 ? INK.accent : INK.ink, lh: 1.3 });
        y = text(ctx, tier.items.join(', '), p, y, W - p * 2, { size: W * 0.03, color: INK.muted, lh: 1.4, maxLines: 3 });
        y += W * 0.02;
      });
    },
  });

  /* ── 연락처 카드 ─────────────────────────────────────── */
  papers.push({
    id: 'contact',
    name: t.contact.label,
    x: -10.15,
    y: 0.55,
    w: 2.7,
    h: 1.75,
    rot: -0.03,
    pins: [[0, 0.38]],
    draw(ctx, W, H) {
      paperBase(ctx, W, H, '#f4f1ea', 110);
      const p = P(W);
      ctx.fillStyle = INK.accent;
      ctx.fillRect(0, 0, W, H * 0.06);
      let y = label(ctx, t.board.notes.contact, p, H * 0.13, W * 0.034);
      y = text(ctx, t.contact.title, p, y, W - p * 2, { size: W * 0.075, weight: 700, lh: 1.2 });
      y += 6;
      [profile.email, profile.githubLabel, profile.blogLabel].forEach((s) => {
        y = text(ctx, s, p, y, W - p * 2, { size: W * 0.038, font: 'mono', color: INK.muted, lh: 1.5 });
      });
    },
  });

  /* ── 경력 타임라인 (상단 테이프) ───────────────────────── */
  papers.push({
    id: 'timeline',
    name: t.timeline.title,
    x: 0,
    y: 6.05,
    w: 10,
    h: 0.95,
    rot: 0.004,
    pins: [],
    tape: true,
    draw(ctx, W, H) {
      paperBase(ctx, W, H, '#efe9dc', 120);
      const p = H * 0.18;
      label(ctx, t.board.notes.timeline, p, p, H * 0.15);
      const items = t.timeline.items.filter((i) => i.kind !== 'cert').slice(0, 4);
      const colW = (W - p * 2) / items.length;
      items.forEach((it, i) => {
        const x = p + i * colW;
        ctx.fillStyle = i === 0 ? INK.accent : INK.ink;
        ctx.beginPath();
        ctx.arc(x + 8, H * 0.55, 7, 0, Math.PI * 2);
        ctx.fill();
        label(ctx, it.period, x + 24, H * 0.43, H * 0.12, INK.faint);
        text(ctx, it.title, x + 24, H * 0.62, colW - 40, { size: H * 0.135, weight: 700, lh: 1.2, maxLines: 1 });
      });
      rule(ctx, p, H * 0.555, W - p * 2, 'rgba(0,0,0,0.15)', 2);
    },
  });

  const links: Link[] = [
    ['poster', 'fp-itsm'],
    ['poster', 'fp-platform'],
    ['poster', 'fp-meeting'],
    ['fp-itsm', 'pol-itsm'],
    ['fp-platform', 'pol-platform'],
    ['fp-meeting', 'pol-meeting'],
    ['poster', 'note-0'],
    ['poster', 'note-1'],
    ['poster', 'note-2'],
    ['poster', 'note-3'],
    ['poster', 'strengths'],
    ['poster', 'archive'],
    ['strengths', 'lessons'],
    ['fp-platform', 'stack'],
    ['fp-itsm', 'contact'],
  ];
  return { papers, links };
}
