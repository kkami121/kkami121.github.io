export default function Tag({ children }: { children: string }) {
  return (
    <span className="inline-block rounded-[4px] border border-line px-2 py-0.5 font-mono text-[0.7rem] text-muted whitespace-nowrap">
      {children}
    </span>
  );
}
