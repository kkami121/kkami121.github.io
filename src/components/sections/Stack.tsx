import { usePrefs } from '../../hooks/usePrefs';
import { useReveal } from '../../hooks/motion';
import SectionHeader from '../ui/SectionHeader';
import { getStackIcon, monogram } from '../ui/stackIcons';

export default function Stack() {
  const { t, lang } = usePrefs();
  const s = t.stack;
  const ref = useReveal<HTMLElement>([lang]);

  return (
    <section ref={ref} id="stack" aria-labelledby="stack-title" className="mx-auto max-w-6xl px-5 pt-9 pb-7 md:px-10 md:pt-[50px] md:pb-10">
      <SectionHeader id="stack" index="07" label={s.label} title={s.title} />
      <div className="space-y-14">
        {s.tiers.map((tier, i) => (
          <div key={tier.name} data-reveal>
            <div className="mb-6 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-line pb-4">
              <h3 className="text-xl font-semibold tracking-tight">{tier.name}</h3>
              <p className="text-sm text-muted">{tier.caption}</p>
              {i === 0 && <span aria-hidden="true" className="ml-auto h-1.5 w-1.5 rounded-full bg-accent" />}
            </div>
            {/* 같은 영역끼리 묶은 그룹: 작은 라벨 + 아이콘 줄 */}
            <div className="flex flex-wrap gap-x-10 gap-y-8">
            {tier.groups.map((g) => (
            <section key={g.label} aria-label={g.label} className="min-w-0">
            <h4 className="label mb-4">{g.label}</h4>
            <ul className="flex flex-wrap gap-x-3 gap-y-6">
              {g.items.map((item) => {
                const icon = getStackIcon(item);
                return (
                  <li key={item} className="group flex w-[72px] flex-col items-center text-center">
                    <span
                      aria-hidden="true"
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors group-hover:border-ink ${
                        i === 0 ? 'border-line-strong bg-card text-ink' : 'border-line bg-card/60 text-muted'
                      }`}
                    >
                      {icon?.kind === 'logo' ? (
                        // 원래 컬러 로고 (Iconify 데이터, 신뢰할 수 있는 정적 SVG)
                        <svg
                          viewBox={icon.logo.viewBox}
                          width="28"
                          height="28"
                          className={icon.logo.mono ? 'text-ink' : undefined}
                          dangerouslySetInnerHTML={{ __html: icon.logo.body }}
                        />
                      ) : icon?.kind === 'image' ? (
                        <span className={`flex h-8 w-8 items-center justify-center ${icon.darkBackdrop ? 'dark:rounded-full dark:bg-white/90' : ''}`}>
                          <img src={icon.src} alt="" width={28} height={28} className="h-7 w-7 object-contain" />
                        </span>
                      ) : icon?.kind === 'mono' ? (
                        <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
                          <path d={icon.path} />
                        </svg>
                      ) : (
                        <span className="font-mono text-sm font-medium">{monogram(item)}</span>
                      )}
                    </span>
                    <span className={`mt-2.5 text-xs leading-snug ${i === 0 ? 'text-ink' : 'text-muted'}`}>{item}</span>
                  </li>
                );
              })}
            </ul>
            </section>
            ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
