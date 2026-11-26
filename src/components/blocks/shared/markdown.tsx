import { cn } from "@/lib/utils";
import ReactMarkdown, { type Components } from "react-markdown";

export interface MarkdownProps {
  children: string;
  className?: string;
  /** Override individual element renderers. */
  components?: Components;
}

/**
 * Renders untrusted markdown safely (react-markdown never injects raw HTML).
 * Links open in a new tab with rel=noopener.
 */
export function Markdown({ children, className, components }: MarkdownProps) {
  return (
    <div
      className={cn(
        "prose prose-sm max-w-none text-content-default dark:prose-invert",
        "prose-headings:font-semibold prose-headings:text-content-emphasis prose-strong:text-content-emphasis",
        "prose-a:font-medium prose-a:text-content-emphasis prose-a:underline-offset-2 hover:prose-a:text-content-default",
        "prose-code:rounded prose-code:bg-bg-subtle prose-code:px-1 prose-code:py-0.5 prose-code:font-mono prose-code:text-[0.85em] prose-code:font-normal prose-code:text-content-emphasis",
        "prose-pre:rounded-lg prose-pre:border prose-pre:border-border-subtle prose-pre:bg-bg-muted prose-pre:text-content-emphasis [&_pre_code]:bg-transparent [&_pre_code]:p-0",
        "prose-blockquote:border-border-default prose-blockquote:font-normal prose-blockquote:not-italic prose-blockquote:text-content-subtle prose-hr:border-border-subtle prose-li:marker:text-content-muted",
        className,
      )}
    >
      <ReactMarkdown
        components={{
          a: ({ node: _node, ...props }) => <a target="_blank" rel="noopener noreferrer" {...props} />,
          ...components,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
