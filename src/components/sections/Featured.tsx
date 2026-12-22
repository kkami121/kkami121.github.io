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
                <p className="mt-3 flex flex-wrap gap-x-2 text-xs font-semibold text-faint">
                  {p.stack.slice(0, 4).map((s) => (
                    <span key={s}>{hashtag(s)}</span>
                  ))}
                </p>
              </header>

              <div data-reveal className="mt-8 grid gap-4 lg:grid-cols-[1.15fr_1fr]">
                {/* 미디어 카드 */}
                <div className="flex flex-col overflow-hidden rounded-[var(--radius-card)] bg-card p-3 md:p-5">
                  {p.screens?.length ? (
                    // 실제 화면을 단순화한 목업이 자동으로 넘어감
                    <ScreenCarousel screens={p.screens} below={p.screensBelow} lang={lang} />
                  ) : (
                    <div className="rounded-[var(--radius-inner)] bg-card-inner/95 p-3 md:p-5">
                      {p.image ? <img src={p.image} alt="" className="w-full rounded-lg" loading="lazy" /> : <Diagram kind={p.diagram} decorative />}
                    </div>
                  )}
                  {/* 확장 예정 — 화면 목업 아래, 운영 중인 내용과 구분되도록 점선 */}
                  {p.roadmap && (
                    <div className="mt-3 rounded-[var(--radius-inner)] border border-dashed border-line-strong px-4 py-3 md:px-5">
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
                <div className="flex flex-col rounded-[var(--radius-card)] bg-card p-3 md:p-5">
                  {/* 문제 → 해결 (긴 배경 설명은 상세보기에) */}
                  {p.platforms ? (
                    // 여러 플랫폼: 플랫폼마다 문제 → 해결 한 줄씩
                    <dl className="space-y-4 rounded-[var(--radius-inner)] bg-card-inner p-6 md:p-7">
                      {p.platforms.map((pl) => (
                        <div key={pl.name}>
                          <dt className="label text-accent">{pl.name}</dt>
                          <dd className="mt-1 text-sm leading-relaxed text-muted">
                            <span className="sr-only">{t.ui.detail.challenge}: </span>
                            {pl.problem}
                          </dd>
                          <dd className="mt-0.5 text-sm font-medium leading-relaxed">
                            <span aria-hidden="true">→ </span>
                            <span className="sr-only">{t.ui.detail.solution}: </span>
                            {pl.solution}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                  <dl className="space-y-5 rounded-[var(--radius-inner)] bg-card-inner p-6 md:p-7">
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
