export default function Tag({ children, size = 'md' }: { children: string; size?: 'md' | 'sm' }) {
  const sizing = size === 'sm' ? 'px-2 py-px text-[0.62rem] leading-4' : 'px-2.5 py-0.5 text-[0.7rem]';
  return (
    <span className={`inline-block whitespace-nowrap rounded-full border border-line-strong font-mono text-muted ${sizing}`}>
      {children}
    </span>
  );
}
