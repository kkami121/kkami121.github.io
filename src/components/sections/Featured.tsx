import { useCallback, useState } from 'react';
import type { FeaturedProject } from '../../data/types';
import { usePrefs } from '../../hooks/usePrefs';
import { useReveal } from '../../hooks/motion';
import SectionHeader from '../ui/SectionHeader';
import Diagram from '../diagrams/Diagram';
import ProjectModal from '../ui/ProjectModal';
import ScreenCarousel from '../mockups/ScreenCarousel';
import { DotsBadge } from '../ui/Icons';

const hashtag = (s: string) => '#' + s.replace(/[^A-Za-z0-9가-힣]/g, '');

const STACK_PREVIEW = 4;

/** 제목 아래 기술 스택: 앞의 4개만 보이고, +N 을 누르면 전부 펼침 */
function StackTags({ stack }: { stack: string[] }) {
  const [open, setOpen] = useState(false);
  const hidden = stack.length - STACK_PREVIEW;
  const shown = open || hidden <= 0 ? stack : stack.slice(0, STACK_PREVIEW);
  return (
    <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-faint">
      {shown.map((s) => (
        <span key={s}>{hashtag(s)}</span>
      ))}
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="cursor-pointer rounded-full border border-line-strong px-1.5 leading-4 text-muted transition-colors hover:border-ink hover:text-ink"
        >
          {open ? '−' : `+${hidden}`}
        </button>
      )}
    </p>
  );
}

export default function Featured() {
  const { t, lang } = usePrefs();
  const f = t.featured;
  const ref = useReveal<HTMLElement>([lang]);
  const [activeId, setActiveId] = useState<string | null>(null);
  // 언어가 바뀌어도 열린 모달 내용이 해당 언어로 바뀌도록 id 로 찾음
  const active: FeaturedProject | null = f.items.find((p) => p.id === activeId) ?? null;
  const close = useCallback(() => setActiveId(null), []);

  return (
    <section ref={ref} id="featured" aria-labelledby="featured-title" className="mx-auto max-w-6xl px-5 pt-9 pb-7 md:px-10 md:pt-[50px] md:pb-10">
      <SectionHeader id="featured" index="04" label={f.label} title={f.title} intro={f.intro} />

      <ol className="space-y-20 md:space-y-28">
        {f.items.map((p) => (
          <li key={p.id}>
            <article aria-labelledby={`fp-${p.id}`}>
              <header data-reveal>
                <h3 id={`fp-${p.id}`} className="text-2xl font-semibold tracking-tight md:text-[2rem] md:leading-tight">
                  {p.title}.
                  {/* 한 줄 설명은 제목 아래 줄로 */}
                  <span className="mt-1 block text-muted">{p.summary}</span>
                </h3>
                <StackTags stack={p.stack} />
              </header>

              <div data-reveal className="mt-8 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
                {/* 미디어 카드 — 화면이 여러 장이면 좌우 여백을 넓혀 목업과 카드 테두리 사이에 화살표 자리를 만듦 */}
                <div className={`card flex min-w-0 flex-col ${p.screens && p.screens.length > 1 ? 'px-8 py-3 md:px-9 md:py-5' : 'p-3 md:p-5'}`}>
                  {p.screens?.length ? (
                    // 실제 화면을 단순화한 목업이 자동으로 넘어감
                    <ScreenCarousel screens={p.screens} below={p.screensBelow} lang={lang} />
                  ) : (
                    <div className="p-3 md:p-5">
                      {p.image ? <img src={p.image} alt="" className="w-full rounded-lg" loading="lazy" /> : <Diagram kind={p.diagram} decorative />}
                    </div>
                  )}
                  {/* 확장 예정 — 화면 목업 아래, 운영 중인 내용과 구분되도록 점선 */}
                  {p.roadmap && (
                    <div className="mt-4 border border-dashed border-line-strong px-4 py-3 md:px-5">
                      <p className="flex items-center gap-2">
                        <span className="inline-flex items-center rounded-[3px] border border-dashed border-line-strong px-1.5 py-0.5 font-mono text-[0.65rem] font-medium uppercase tracking-wider text-faint">{t.ui.detail.roadmap}</span>
                      </p>
                      <ul className="mt-2 space-y-0.5 text-xs leading-normal">
                        {p.roadmap.map((r) => (
                          <li key={r.title} className="flex gap-2">
                            <span aria-hidden="true" className="text-faint">○</span>
                            <span>
                              <span className="font-medium">{r.title}</span>
                              <span className="text-muted"> — {r.short}</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="mt-auto flex items-end justify-between gap-4 px-2 pt-6">
                    <p>
                      <span className="block font-mono text-xs text-faint">/{p.no}</span>
                      <span className="mt-1 block font-semibold">{p.org}</span>
                    </p>
                    <p className="text-sm font-semibold">
                      {t.ui.year}: {p.period.slice(0, 4)}
                    </p>
                  </div>
                </div>

                {/* 설명 카드 */}
                <div className="card flex min-w-0 flex-col p-3 md:p-5">
                  {/* 문제 → 해결 (긴 배경 설명은 상세보기에) */}
                  {p.platforms ? (
                    // 여러 플랫폼: 플랫폼마다 문제 → 해결 한 줄씩
                    <dl className="space-y-4 p-4 md:p-5">
                      {p.platforms.map((pl) => (
                        <div key={pl.name}>
                          <dt className="label text-accent">{pl.name}</dt>
                          {pl.problem && (
                            <dd className="mt-1 text-sm leading-relaxed text-muted">
                              <span className="sr-only">{t.ui.detail.challenge}: </span>
                              {pl.problem}
                            </dd>
                          )}
                          <dd className="mt-0.5 text-sm font-medium leading-relaxed">
                            {pl.problem && <span aria-hidden="true">→ </span>}
                            <span className="sr-only">{t.ui.detail.solution}: </span>
                            {pl.solution}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                  <dl className="space-y-5 p-4 md:p-5">
                    <div>
                      <dt className="label">{t.ui.detail.challenge}</dt>
                      <dd className="mt-1.5 leading-relaxed text-muted">{p.challenge}</dd>
                    </div>
                    <div>
                      <dt className="label text-accent">{t.ui.detail.solution}</dt>
                      <dd className="mt-1.5 font-medium leading-relaxed">{p.solution}</dd>
                    </div>
                  </dl>
                  )}
                  <div className="flex flex-1 flex-col justify-end px-3 pb-2 pt-3">
                    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm text-muted">
                      <dt>{t.ui.detail.role}</dt>
                      <dd>{p.role}</dd>
                      <dt>{t.ui.detail.period}</dt>
                      <dd>{p.period}</dd>
                      {p.operation && (
                        <>
                          <dt>{t.ui.detail.operation}</dt>
                          <dd>{p.operation}</dd>
                        </>
                      )}
                    </dl>
                    <ul className="mt-3 space-y-1.5">
                      {p.results.map((r) => (
                        <li key={r} className="flex items-baseline gap-2 font-semibold">
                          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 translate-y-[-2px] rounded-full bg-accent" />
                          {r}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-7 flex justify-end">
                      <button type="button" onClick={() => setActiveId(p.id)} aria-haspopup="dialog" className="btn-cta">
                        <DotsBadge />
                        {t.ui.viewDetail}
                        <span className="sr-only"> — {p.title}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ol>

      <ProjectModal project={active} onClose={close} />
    </section>
  );
}
