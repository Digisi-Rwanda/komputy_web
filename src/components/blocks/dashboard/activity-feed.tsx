import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";

export type ActivityItem = {
  id: string;
  actor: { name: string; imageUrl?: string };
  /** Sentence after the actor's name, may contain emphasized nodes. */
  action: ReactNode;
  /** Pre-formatted relative time, e.g. "2h ago". */
  time: string;
  /** Replaces the avatar, e.g. a system icon. */
  icon?: ReactNode;
  /** Extra content under the row (quote, diff, attachment). */
  detail?: ReactNode;
};

export interface ActivityFeedProps extends HTMLAttributes<HTMLOListElement> {
  items: ActivityItem[];
  emptyMessage?: ReactNode;
}

export const ActivityFeed = forwardRef<HTMLOListElement, ActivityFeedProps>(
  ({ items, emptyMessage = "No activity yet", className, ...props }, ref) => {
    if (!items.length)
      return (
        <p className="text-content-subtle py-8 text-center text-sm">{emptyMessage}</p>
      );
    return (
      <ol ref={ref} className={cn("flex flex-col", className)} {...props}>
        {items.map((item, i) => (
          <li key={item.id} className="relative flex gap-3 pb-5 last:pb-0">
            {i < items.length - 1 && (
              <span
                aria-hidden
                className="bg-border-subtle absolute bottom-0 left-3.5 top-8 w-px"
              />
            )}
            {item.icon ? (
              <span className="border-border-subtle bg-bg-muted text-content-default flex size-7 shrink-0 items-center justify-center rounded-full border [&_svg]:size-3.5">
                {item.icon}
              </span>
            ) : (
              <Avatar
                identifier={item.actor.name}
                imageUrl={item.actor.imageUrl}
                className="size-7"
              />
            )}
            <div className="min-w-0 flex-1 pt-1">
              <p className="text-content-default text-sm leading-5">
                <span className="text-content-emphasis font-medium">
                  {item.actor.name}
                </span>{" "}
                {item.action}
                <span className="text-content-muted"> · {item.time}</span>
              </p>
              {item.detail && <div className="mt-2">{item.detail}</div>}
            </div>
          </li>
        ))}
      </ol>
    );
  },
);
ActivityFeed.displayName = "ActivityFeed";
