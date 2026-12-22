import { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import type { FeaturedProject } from '../../data/types';
import { usePrefs } from '../../hooks/usePrefs';
import { prefersReducedMotion } from '../../hooks/motion';
import Diagram, { hasDetailedDiagram } from '../diagrams/Diagram';
import Tag from './Tag';

interface Props {
  project: FeaturedProject | null;
  onClose: () => void;
}

/**
 * 모달이 열린 동안 뒤 페이지 스크롤 잠금.
 * html 에 overflow-x: clip 이 있어 body 의 overflow 가 화면 스크롤로 전달되지 않으므로 html 을 잠근다.
 * 스크롤바가 사라지며 화면이 밀리지 않도록 그 폭만큼 오른쪽 여백을 채운다.
 */
function lockPageScroll(lock: boolean) {
  const root = document.documentElement;
  if (lock) {
    const gap = window.innerWidth - root.clientWidth;
    root.style.overflow = 'hidden';
    if (gap > 0) root.style.paddingRight = `${gap}px`;
  } else {
    root.style.overflow = '';
    root.style.paddingRight = '';
  }
}

/** 대표 프로젝트 상세. 네이티브 <dialog> 로 포커스 가두기·Esc 닫기 기본 지원 */
export default function ProjectModal({ project, onClose }: Props) {
  const { t } = usePrefs();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (project && !dlg.open) {
      lockPageScroll(true);
      dlg.showModal();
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
      lockPageScroll(false);
      onClose();
    };
    dlg.addEventListener('close', handleClose);
    return () => {
      dlg.removeEventListener('close', handleClose);
      // 열린 채로 언마운트돼도 잠금이 남지 않게
      if (dlg.open) lockPageScroll(false);
    };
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
      className="m-auto overscroll-contain max-h-[calc(100dvh-24px)] w-[min(1120px,calc(100vw-24px))] rounded-[var(--radius-card)] border border-line-strong bg-bg p-0 text-ink backdrop:bg-black/60 backdrop:backdrop-blur-sm"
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
              {project.operation && <> ::: {project.operation}</>}
            </p>

            <figure className="mt-8 rounded-[var(--radius-card)] bg-card p-3 md:p-5">
              <div className="rounded-[var(--radius-inner)] bg-card-inner p-3 md:p-5">
              {project.image ? (
                <img src={project.image} alt="" className="w-full rounded" loading="lazy" />
              ) : hasDetailedDiagram(project.diagram) ? (
                // 상세 다이어그램은 글자가 작아지지 않도록 모바일에선 가로 스크롤
                <div className="overflow-x-auto">
                  <Diagram kind={project.diagram} detailed className="min-w-[860px]" />
                </div>
              ) : (
                <Diagram kind={project.diagram} />
              )}
              </div>
              {/* 확장 예정이 있는 프로젝트는 그림이 목표 아키텍처(실선 운영 / 점선 예정) */}
              <figcaption className="label mt-3 px-1">{project.roadmap ? t.ui.targetArchitecture : t.ui.architecture}</figcaption>
            </figure>

            {/* 확장 예정 항목별 설계 의도 (그림의 점선 부분) */}
            {project.roadmap && (
              <div className="mt-4">
                <p className="flex items-center gap-2 px-1">
                  <span className="inline-flex items-center rounded-[3px] border border-dashed border-line-strong px-1.5 py-0.5 font-mono text-[0.65rem] font-medium uppercase tracking-wider text-faint">{d.roadmap}</span>
                </p>
                <ol className="mt-3 grid gap-3 md:grid-cols-3">
                  {project.roadmap.map((r, i) => (
                    <li key={r.title} className="rounded-[var(--radius-inner)] border border-dashed border-line-strong p-5">
                      <p className="font-mono text-xs text-faint">0{i + 1}</p>
                      <h3 className="mt-1 font-semibold">{r.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{r.detail}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div className="mt-10 grid gap-x-10 gap-y-3 md:grid-cols-[180px_1fr] md:gap-y-10">
              <h3 className="label pt-1 max-md:mt-7">01 — {d.problem}</h3>
              <div>
                <p className="leading-relaxed">{project.problem}</p>
                {project.platforms && (
                  <dl className="mt-5 space-y-4">
                    {project.platforms.map((pl) => (
                      <div key={pl.name} className="border-l-2 border-accent/40 pl-4">
                        <dt className="font-semibold">{pl.name}</dt>
                        <dd className="mt-1 leading-relaxed text-muted">{pl.detail}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>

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
