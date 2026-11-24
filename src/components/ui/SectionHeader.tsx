interface Props {
  index: string; // '02'
  label: string; // 'About'
  title: string;
  intro?: string;
  id: string;
}

/** 섹션 머리말: [02] ——— ABOUT / 큰 세리프 영문 + 한글 제목 */
export default function SectionHeader({ index, label, title, intro, id }: Props) {
  return (
    <header className="mb-10 md:mb-14" data-reveal>
      <div className="flex items-center gap-3 label">
        <span className="text-accent">[{index}]</span>
        <span aria-hidden="true" className="h-px flex-1 max-w-24 bg-line-strong" />
        <span>{label}</span>
      </div>
      <h2 id={`${id}-title`} className="mt-4 text-3xl md:text-5xl font-bold tracking-tight leading-tight">
        {title}
      </h2>
      {intro && <p className="mt-4 max-w-2xl text-muted leading-relaxed">{intro}</p>}
    </header>
  );
}
