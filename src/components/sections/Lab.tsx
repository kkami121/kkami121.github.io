import { useLayoutEffect, useRef, useState } from 'react';
import type { ArchiveItem, Category } from '../../data/types';
import { usePrefs } from '../../hooks/usePrefs';
import { prefersReducedMotion, useReveal } from '../../hooks/motion';
import SectionHeader from '../ui/SectionHeader';
import Tag from '../ui/Tag';
import { IconArrowUpRight, IconLock } from '../ui/Icons';

// Lab 에 보여줄 분류 (개인 프로젝트). 항목 순서는 데이터 순서를 따름
const LAB: Category[] = ['personal'];

const GLYPH: Record<string, string> = { personal: '◐' };
// 카드마다 영역 높이를 고정해 형식을 맞추고, 넘치는 내용은 … 으로 줄임 (전체 문장은 title 툴팁)

// 스택 태그를 한 줄에 들어가는 만큼만 보여주고, 나머지는 … 버튼으로 묶음 (누르면 아래로 펼침)
function StackRow({ stack }: { stack: string[] }) {
  const { lang } = usePrefs();
  const ref = useRef<HTMLUListElement>(null);
  const [shown, setShown] = useState(stack.length);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const ul = ref.current;
    if (!ul) return;
    const items = [...ul.querySelectorAll<HTMLElement>('[data-tag]')];
    const more = ul.querySelector<HTMLElement>('[data-more]');
    if (open) {
      // 펼친 상태: 전부 보여주고 버튼은 접기용으로 남김
      items.forEach((el) => (el.style.display = ''));
      if (more) more.style.display = '';
      return;
    }
    const measure = () => {
      // 전부 그린 뒤 첫 줄에 남는 태그 수를 셈
      items.forEach((el) => (el.style.display = ''));
      if (more) more.style.display = '';
      const top = ul.getBoundingClientRect().top;
      const fits = (el: HTMLElement) => el.getBoundingClientRect().top - top < 4;
      let n = items.filter(fits).length;
      if (n < items.length && more) {
        // … 버튼 자리를 확보할 때까지 하나씩 줄임
        while (n > 0) {
          items.forEach((el, i) => (el.style.display = i < n ? '' : 'none'));
          if (fits(more)) break;
          n--;
        }
      }
      items.forEach((el, i) => (el.style.display = i < n ? '' : 'none'));
      if (more) more.style.display = n < items.length ? '' : 'none';
      setShown(n);
    };
    measure();
    // 웹폰트가 늦게 적용되면 태그 너비가 바뀌므로 한 번 더 잼
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(ul);
    return () => ro.disconnect();
  }, [stack, open]);

  const hiddenCount = stack.length - shown;
  const label = open
    ? lang === 'ko' ? '스택 접기' : 'Show fewer'
    : lang === 'ko' ? `스택 ${hiddenCount}개 더 보기` : `Show ${hiddenCount} more`;
  return (
    <ul
      ref={ref}
      className={`mt-4 flex flex-wrap content-start gap-1 ${open ? 'min-h-6' : 'h-6 overflow-hidden'}`}
      aria-label={stack.join(', ')}
    >
      {stack.map((s) => (
        <li key={s} data-tag>
          <Tag size="sm">{s}</Tag>
        </li>
      ))}
      <li data-more>
        <button
          type="button"
          aria-expanded={open}
          aria-label={label}
          title={label}
          onClick={() => setOpen((v) => !v)}
          className="inline-block cursor-pointer whitespace-nowrap pill pill-light px-2 py-px font-mono text-[0.62rem] leading-4 text-muted hover:text-ink"
        >
          {open ? '−' : '…'}
        </button>
      </li>
    </ul>
  );
}

// 큰 캡처를 브라우저가 한 번에 줄이면 글씨가 깨지므로, 미리 줄여 둔 크기 중에서 고르게 함
const MEDIA_WIDTHS = [320, 640, 1200];
const MEDIA_SIZES = '(min-width: 1152px) 317px, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw';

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
        className="aspect-[16/10] w-full bg-card-inner object-cover"
      />
    ) : (
      <img
        srcSet={
          item.media.includes('{w}')
            ? MEDIA_WIDTHS.map((w) => `${item.media!.replace('{w}', String(w))} ${w}w`).join(', ')
            : undefined
        }
        sizes={MEDIA_SIZES}
        src={item.media.replace('{w}', '640')}
        alt=""
        loading="lazy"
        className="aspect-[16/10] w-full bg-card-inner object-cover"
      />
    );
  }
  // 미디어가 없을 때의 자리표시
  return (
    <div
      aria-hidden="true"
      className="hatched relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden"
    >
      <span className="font-mono text-5xl text-faint">{GLYPH[item.category]}</span>
      <span className="label absolute left-4 top-4">{categoryLabel}</span>
    </div>
  );
}

export default function Lab() {
  const { t, lang } = usePrefs();
  const ref = useReveal<HTMLElement>([lang]);
  const groups = LAB.map((c) => ({ category: c, items: t.archive.items.filter((i) => i.category === c) })).filter(
    (g) => g.items.length > 0,
  );

  return (
    <section ref={ref} id="lab" aria-labelledby="lab-title" className="mx-auto max-w-6xl px-5 pt-9 pb-7 md:px-10 md:pt-[50px] md:pb-10">
      <SectionHeader id="lab" index="06" label={t.lab.label} title={t.lab.title} intro={t.lab.intro} />

      <div className="space-y-[50px]">
        {groups.map((group) => (
          <div key={group.category} aria-labelledby={groups.length > 1 ? `lab-group-${group.category}` : 'lab-title'} role="group">
            {/* 분류가 하나뿐이면 섹션 제목과 겹치므로 그룹 제목은 생략 */}
            {groups.length > 1 && (
              <div className="mb-8 flex items-baseline gap-3 border-b border-line-strong pb-3">
                <h3 id={`lab-group-${group.category}`} className="text-xl font-bold tracking-tight md:text-2xl">
                  {t.archive.categories[group.category]}
                </h3>
              </div>
            )}
            <ul className="grid gap-x-9 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((item) => {
                const planned = item.status === 'planned';
                return (
                  <li key={item.id} data-reveal className="flex flex-col">
                    <div className="card p-2">
                      <Media item={item} categoryLabel={t.archive.categories[item.category]} />
                    </div>
                    <div className="mt-6 flex items-start justify-between gap-3">
                      <h4 className="min-w-0 truncate text-lg font-semibold leading-8 tracking-tight" title={item.title}>
                        {item.title}
                      </h4>
                      {planned ? (
                        <span className="inline-flex h-8 shrink-0 items-center rounded-full border border-dashed border-line-strong px-3 text-xs text-faint">
                          {t.ui.comingSoon}
                        </span>
                      ) : item.private ? (
                        <span className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-line-strong px-3 text-xs text-muted">
                          <IconLock width={12} height={12} />
                          {t.ui.privateRepo}
                        </span>
                      ) : (
                        item.links && item.links.length > 0 && (
                          <div className="flex shrink-0 gap-1.5">
                            {item.links.map((l) => (
                              <a
                                key={l.href + l.label}
                                href={l.href}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex h-8 items-center gap-1 pill px-3 text-xs font-medium"
                              >
                                {l.label} <IconArrowUpRight width={13} height={13} />
                                <span className="sr-only"> — {item.title}</span>
                              </a>
                            ))}
                          </div>
                        )
                      )}
                    </div>
                    <p
                      className="mt-2 line-clamp-3 h-[calc(3*1.625em)] text-[0.95rem] leading-relaxed text-muted"
                      title={item.summary}
                    >
                      {item.summary}
                    </p>
                    {/* 성과가 없어도 자리를 비워 둬 아래 스택 줄 위치를 맞춤 */}
                    <p className="mt-3 h-5 truncate text-sm font-semibold leading-5 text-accent-strong" title={item.result}>
                      {item.result}
                    </p>
                    <StackRow stack={item.stack} />
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
