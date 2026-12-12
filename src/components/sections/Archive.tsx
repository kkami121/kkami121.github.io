import { useMemo, useState } from 'react';
import type { Category } from '../../data/types';
import { usePrefs } from '../../hooks/usePrefs';
import { useReveal } from '../../hooks/motion';
import SectionHeader from '../ui/SectionHeader';
import Tag from '../ui/Tag';

// 아카이브는 실무·사업만. 외주 샘플·개인·오픈소스는 Lab 섹션(카드형)
const ORDER: Category[] = ['work', 'business'];

export default function Archive() {
  const { t, lang } = usePrefs();
  const a = t.archive;
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const ref = useReveal<HTMLElement>([lang, filter]);

  const base = useMemo(() => a.items.filter((i) => ORDER.includes(i.category)), [a.items]);
  const counts = useMemo(() => {
    const c = {} as Record<Category, number>;
    ORDER.forEach((k) => (c[k] = base.filter((i) => i.category === k).length));
    return c;
  }, [base]);

  const items = filter === 'all' ? base : base.filter((i) => i.category === filter);
  const cols = 'md:grid-cols-[56px_minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1.1fr)]';

  const chip = (active: boolean) =>
    `h-10 px-4 rounded-full border text-sm font-medium transition-colors inline-flex items-center gap-2 ${
      active ? 'border-ink bg-ink text-bg' : 'border-line-strong text-muted hover:border-ink hover:text-ink'
    }`;

  return (
    <section ref={ref} id="archive" aria-labelledby="archive-title">
      <div className="mx-auto max-w-6xl px-5 pt-9 pb-7 md:px-10 md:pt-[50px] md:pb-10">
        <SectionHeader id="archive" index="05" label={a.label} title={a.title} intro={a.intro} />

        <div role="group" aria-label="Filter" className="mb-8 flex flex-wrap gap-2">
          <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')} className={chip(filter === 'all')}>
            {t.ui.all} <span className="font-mono text-xs">{base.length}</span>
          </button>
          {ORDER.map((k) => (
            <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={chip(filter === k)}>
              {a.categories[k]} <span className="font-mono text-xs">{counts[k]}</span>
            </button>
          ))}
        </div>

        {/* 표 머리 (데스크톱) */}
        <div aria-hidden="true" className={`hidden md:grid ${cols} gap-6 border-b border-line-strong pb-3 label`}>
          <span>{t.ui.archiveCols.no}</span>
          <span>{t.ui.archiveCols.project}</span>
          <span>{t.ui.archiveCols.org}</span>
          <span>{t.ui.archiveCols.stack}</span>
          <span>{t.ui.archiveCols.result}</span>
        </div>

        <ol aria-live="polite">
          {items.map((item) => {
            const no = String(base.indexOf(item) + 1).padStart(3, '0');
            const planned = item.status === 'planned';
            return (
              <li
                key={item.id}
                data-reveal
                className={`grid ${cols} gap-x-6 gap-y-2 border-b border-line py-5 md:py-6 transition-colors hover:bg-card/60`}
              >
                <span className="font-mono text-sm text-faint">/{no}</span>

                <div>
                  <h3 className="text-base md:text-lg font-bold tracking-tight">
                    {item.title}
                    {item.status !== 'done' && (
                      <span
                        className={`ml-2 align-middle inline-block rounded-[3px] px-1.5 py-0.5 font-mono text-[0.65rem] font-medium uppercase tracking-wider ${
                          planned ? 'border border-dashed border-line-strong text-faint' : 'bg-accent-soft text-accent-strong'
                        }`}
                      >
                        {t.ui.status[item.status]}
                      </span>
                    )}
                  </h3>
                  <p className="mt-1 text-sm text-muted leading-relaxed">{item.summary}</p>
                  {item.links && item.links.length > 0 && (
                    <p className="mt-2 flex gap-3">
                      {item.links.map((l) => (
                        <a
                          key={l.href + l.label}
                          href={l.href}
                          target="_blank"
                          rel="noreferrer"
                          className="label text-ink underline-offset-4 hover:underline"
                        >
                          {l.label} ↗<span className="sr-only"> — {item.title}</span>
                        </a>
                      ))}
                    </p>
                  )}
                </div>

                <p className="text-sm text-muted md:pt-1">
                  <span className="md:hidden label mr-2">{t.ui.archiveCols.org}</span>
                  {item.org}
                  {item.year && <span className="text-faint"> · {item.year}</span>}
                </p>

                <ul className="flex flex-wrap content-start gap-1.5 md:pt-1">
                  {item.stack.map((s) => (
                    <li key={s}>
                      <Tag>{s}</Tag>
                    </li>
                  ))}
                </ul>

                <p className="text-sm font-semibold text-accent-strong md:pt-1">{item.result ?? <span className="text-faint font-normal">—</span>}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
