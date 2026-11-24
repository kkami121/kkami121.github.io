import { useCallback, useState } from 'react';
import type { FeaturedProject } from '../../data/types';
import { usePrefs } from '../../hooks/usePrefs';
import { useReveal } from '../../hooks/motion';
import SectionHeader from '../ui/SectionHeader';
import Diagram from '../diagrams/Diagram';
import ProjectModal from '../ui/ProjectModal';
import Tag from '../ui/Tag';

export default function Featured() {
  const { t, lang } = usePrefs();
  const f = t.featured;
  const ref = useReveal<HTMLElement>([lang]);
  const [activeId, setActiveId] = useState<string | null>(null);
  // 언어가 바뀌어도 열린 모달 내용이 해당 언어로 바뀌도록 id 로 찾음
  const active: FeaturedProject | null = f.items.find((p) => p.id === activeId) ?? null;
  const close = useCallback(() => setActiveId(null), []);

  return (
    <section ref={ref} id="featured" aria-labelledby="featured-title" className="mx-auto max-w-6xl px-5 md:px-8 py-20 md:py-28">
      <SectionHeader id="featured" index="04" label={f.label} title={f.title} intro={f.intro} />

      <ol className="border-t border-line-strong">
        {f.items.map((p) => (
          <li key={p.id} data-reveal className="border-b border-line-strong">
            {/* 카드 전체가 클릭 영역: 제목 안 버튼의 ::after 를 카드 전체로 확장 */}
            <article className="group relative grid w-full gap-8 py-10 md:py-14 md:grid-cols-[1fr_1.05fr] md:gap-12">
              <div className="flex flex-col">
                <p className="label">
                  <span className="text-accent">/{p.no}</span> ::: {p.period}
                </p>
                <h3 className="mt-5 text-3xl md:text-[2.6rem] font-bold tracking-tight leading-[1.15] transition-colors group-hover:text-accent">
                  <button
                    type="button"
                    onClick={() => setActiveId(p.id)}
                    aria-haspopup="dialog"
                    className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent focus-visible:after:rounded-[var(--radius-card)]"
                  >
                    {p.title}
                  </button>
                </h3>
                <p className="mt-4 text-muted leading-relaxed">{p.summary}</p>
                <p className="mt-4 label">
                  {p.org} ::: {p.role}
                </p>

                <ul className="mt-6 flex flex-wrap gap-2">
                  {p.results.map((r) => (
                    <li key={r} className="rounded-[4px] bg-accent-soft px-2.5 py-1 text-[0.8rem] font-semibold text-accent-strong">
                      {r}
                    </li>
                  ))}
                </ul>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {p.stack.slice(0, 7).map((s) => (
                    <li key={s}>
                      <Tag>{s}</Tag>
                    </li>
                  ))}
                  {p.stack.length > 7 && (
                    <li className="font-mono text-[0.7rem] text-faint self-center">+{p.stack.length - 7}</li>
                  )}
                </ul>

                <span aria-hidden="true" className="mt-8 md:mt-auto md:pt-8 inline-flex items-center gap-2 label text-ink">
                  {t.ui.viewDetail}
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                </span>
              </div>

              <div className="rounded-[var(--radius-card)] border border-line bg-surface p-3 md:p-5 transition-colors group-hover:border-accent">
                {p.image ? <img src={p.image} alt="" className="w-full rounded" loading="lazy" /> : <Diagram kind={p.diagram} decorative />}
              </div>
            </article>
          </li>
        ))}
      </ol>

      <ProjectModal project={active} onClose={close} />
    </section>
  );
}
