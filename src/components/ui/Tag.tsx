export default function Tag({ children }: { children: string }) {
  return (
    <span className="inline-block whitespace-nowrap rounded-full border border-line-strong px-2.5 py-0.5 font-mono text-[0.7rem] text-muted">
      {children}
    </span>
  );
}
