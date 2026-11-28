import { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import type { FeaturedProject } from '../../data/types';
import { usePrefs } from '../../hooks/usePrefs';
import { prefersReducedMotion } from '../../hooks/motion';
import Diagram from '../diagrams/Diagram';
import Tag from './Tag';
import ScreenMockup, { SCREEN_CAPTIONS } from '../mockups/ScreenMockup';
import SketchGraphic from './SketchGraphic';

interface Props {
  project: FeaturedProject | null;
  onClose: () => void;
}

/** 대표 프로젝트 상세. 네이티브 <dialog> 로 포커스 가두기·Esc 닫기 기본 지원 */
export default function ProjectModal({ project, onClose }: Props) {
  const { t, lang } = usePrefs();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (project && !dlg.open) {
      dlg.showModal();
      document.body.style.overflow = 'hidden';
      if (!prefersReducedMotion()) {
        animate(dlg, { opacity: [0, 1], translateY: [24, 0], duration: 420, ease: 'outCubic' });
      }
    } else if (!project && dlg.open) {
      dlg.close();
    }
  }, [project]);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    const handleClose = () => {
      document.body.style.overflow = '';
      onClose();
    };
    dlg.addEventListener('close', handleClose);
    return () => dlg.removeEventListener('close', handleClose);
  }, [onClose]);

  const d = t.ui.detail;

  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onClick={(e) => {
        // 배경(::backdrop) 클릭 시 닫기
        if (e.target === ref.current) ref.current?.close();
      }}
      className="m-auto max-h-[calc(100dvh-24px)] w-[min(960px,calc(100vw-24px))] rounded-[var(--radius-card)] border border-line-strong bg-bg p-0 text-ink backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      {project && (
        <article className="relative">
          <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-bg/95 backdrop-blur px-5 md:px-8 py-3">
            <span className="label">
              /{project.no} ::: {project.org}
            </span>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="inline-flex h-9 items-center rounded-full border border-line-strong px-4 text-sm font-medium transition-colors hover:border-ink"
            >
              {t.ui.close} ✕
            </button>
          </header>

          <div className="px-5 md:px-8 py-8">
            <h2 id="modal-title" className="text-2xl md:text-4xl font-bold tracking-tight">
              {project.title}
            </h2>
            <p className="mt-3 text-muted">{project.summary}</p>
            <p className="mt-3 label">
              {project.period} ::: {project.role}
            </p>

            <figure className="mt-8 rounded-[var(--radius-card)] bg-card p-3 md:p-5">
              <div className="rounded-[var(--radius-inner)] bg-card-inner p-3 md:p-5">
              {project.image ? (
                <img src={project.image} alt="" className="w-full rounded" loading="lazy" />
              ) : (
                <Diagram kind={project.diagram} />
              )}
              </div>
              <figcaption className="label mt-3 px-1">{t.ui.architecture}</figcaption>
            </figure>

            {/* ITSM: 손그림 기획 스케치 → 실제 화면 (모달을 열 때 재생) */}
            {project.id === 'itsm' && (
              <figure className="mt-4 rounded-[var(--radius-card)] bg-card p-3 md:p-5">
                <div className="flex justify-center rounded-[var(--radius-inner)] bg-card-inner p-3 md:p-5">
                  <SketchGraphic lang={lang} />
                </div>
                <figcaption className="label mt-3 px-1">
                  {lang === 'ko' ? '기획 스케치에서 실제 화면까지' : 'From sketch to screen'}
                </figcaption>
              </figure>
            )}

            {project.screens && project.screens.length > 0 && (
              <section aria-label={t.ui.screens} className="mt-4">
                <ul className="grid gap-4 sm:grid-cols-2">
                  {project.screens.map((s) => (
                    <li key={s}>
                      <figure className="rounded-[var(--radius-card)] bg-card p-3">
                        <ScreenMockup kind={s} lang={lang} decorative />
                        <figcaption className="mt-2.5 px-1 text-sm text-muted">{SCREEN_CAPTIONS[s][lang]}</figcaption>
                      </figure>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 px-1 text-xs text-faint">{t.ui.mockupNote}</p>
              </section>
            )}

            <div className="mt-10 grid gap-x-10 gap-y-3 md:grid-cols-[180px_1fr] md:gap-y-10">
              <h3 className="label pt-1 max-md:mt-7">01 — {d.problem}</h3>
              <p className="leading-relaxed">{project.problem}</p>

              <h3 className="label pt-1 max-md:mt-7">02 — {d.role}</h3>
              <p className="leading-relaxed">{project.roleDetail}</p>

              <h3 className="label pt-1 max-md:mt-7">03 — {d.features}</h3>
              <ul className="space-y-2.5">
                {project.features.map((f) => (
                  <li key={f} className="flex gap-3 leading-relaxed">
                    <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-line-strong" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <h3 className="label pt-1 max-md:mt-7">04 — {d.techPoints}</h3>
              <ul className="space-y-2.5">
                {project.techPoints.map((f) => (
                  <li key={f} className="flex gap-3 leading-relaxed">
                    <span aria-hidden="true" className="mt-[0.55em] font-mono text-xs text-faint">→</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <h3 className="label pt-1 max-md:mt-7">05 — {d.results}</h3>
              <ul className="flex flex-wrap gap-2">
                {project.results.map((r) => (
                  <li key={r} className="rounded-full bg-accent-soft px-3.5 py-1.5 text-sm font-semibold text-accent-strong">
                    {r}
                  </li>
                ))}
              </ul>

              <h3 className="label pt-1 max-md:mt-7">06 — {d.stack}</h3>
              <ul className="flex flex-wrap gap-1.5">
                {project.stack.map((s) => (
                  <li key={s}>
                    <Tag>{s}</Tag>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      )}
    </dialog>
  );
}
