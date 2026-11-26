export const InlineSnippet = ({ children }: { children: string }) => {
  return (
    <span className="inline-block rounded-md bg-bg-info px-1 py-0.5 font-mono text-[0.9em] text-content-info">
      {children}
    </span>
  );
};
