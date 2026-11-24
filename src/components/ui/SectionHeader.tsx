interface Props {
  index: string; // '02'
  label: string; // 'About'
  title: string;
  intro?: string;
  id: string;
}

/** 섹션 머리말: 작은 회색 라벨 + 큰 제목 (poulo 톤) + 번호(bratiiev 톤) */
export default function SectionHeader({ index, label, title, intro, id }: Props) {
  return (
    <header className="mb-12 md:mb-16" data-reveal>
      <p className="flex items-center gap-3 text-muted">
        <span className="font-mono text-xs text-faint">{index}</span>
        <span className="text-lg md:text-xl">{label}</span>
      </p>
      <h2 id={`${id}-title`} className="mt-3 text-3xl font-semibold tracking-tight md:text-[2.6rem] md:leading-tight">
        {title}
      </h2>
      {intro && <p className="mt-4 max-w-2xl leading-relaxed text-muted">{intro}</p>}
    </header>
  );
}
