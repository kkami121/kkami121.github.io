import type { ArchiveItem, Category } from '../../data/types';
import { usePrefs } from '../../hooks/usePrefs';
import { prefersReducedMotion, useReveal } from '../../hooks/motion';
import SectionHeader from '../ui/SectionHeader';
import Tag from '../ui/Tag';
import { IconArrowUpRight } from '../ui/Icons';

// Lab 에 보여줄 분류와 순서 (실제 결과물 → 개인 → 준비 중 샘플)
const LAB: Category[] = ['oss', 'personal', 'outsource'];

const GLYPH: Record<string, string> = { oss: '{ }', personal: '◐', outsource: '▦' };
const BG: Record<string, string> = {
  oss: 'radial-gradient(120% 90% at 20% 0%, rgba(45,212,191,0.22), transparent 60%)',
  personal: 'radial-gradient(120% 90% at 80% 0%, rgba(160,160,255,0.2), transparent 60%)',
  outsource: 'radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,0.08), transparent 60%)',
};

function Media({ item, categoryLabel }: { item: ArchiveItem; categoryLabel: string }) {
  if (item.media) {
    const isVideo = /\.(mp4|webm)$/i.test(item.media);
    return isVideo ? (
      <video
        src={item.media}
        muted
        loop
        playsInline
        autoPlay={!prefersReducedMotion()}
        controls
        className="aspect-[16/10] w-full rounded-[var(--radius-card)] bg-card-inner object-cover"
      />
    ) : (
      <img src={item.media} alt="" loading="lazy" className="aspect-[16/10] w-full rounded-[var(--radius-card)] bg-card-inner object-cover" />
    );
  }
  // 미디어가 없을 때의 자리표시
  return (
    <div
      aria-hidden="true"
      className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-[var(--radius-card)] border border-line bg-card-inner"
      style={{ backgroundImage: BG[item.category] }}
    >
      <span className="font-mono text-5xl text-faint">{GLYPH[item.category]}</span>
      <span className="label absolute left-4 top-4">{categoryLabel}</span>
    </div>
  );
}

export default function Lab() {
  const { t, lang } = usePrefs();
  const ref = useReveal<HTMLElement>([lang]);
  const items = LAB.flatMap((c) => t.archive.items.filter((i) => i.category === c));

  return (
    <section ref={ref} id="lab" aria-labelledby="lab-title" className="mx-auto max-w-6xl px-5 py-20 md:px-10 md:py-28">
      <SectionHeader id="lab" index="06" label={t.lab.label} title={t.lab.title} intro={t.lab.intro} />

      <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const planned = item.status === 'planned';
          return (
            <li key={item.id} data-reveal className="flex flex-col">
              <Media item={item} categoryLabel={t.archive.categories[item.category]} />
              <h3 className="mt-6 text-lg font-semibold tracking-tight">{item.title}</h3>
              <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-muted">{item.summary}</p>
              {item.result && <p className="mt-3 text-sm font-semibold text-accent-strong">{item.result}</p>}
              {item.stack.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {item.stack.map((s) => (
                    <li key={s}>
                      <Tag>{s}</Tag>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-6 flex flex-wrap justify-end gap-2">
                {planned ? (
                  <span className="btn-pill cursor-default border-dashed text-faint hover:!border-line-strong">{t.ui.comingSoon}</span>
                ) : (
                  item.links?.map((l) => (
                    <a key={l.href + l.label} href={l.href} target="_blank" rel="noreferrer" className="btn-pill">
                      {l.label} <IconArrowUpRight width={15} height={15} />
                      <span className="sr-only"> — {item.title}</span>
                    </a>
                  ))
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
