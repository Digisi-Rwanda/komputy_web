import { Skeleton } from "@/components/app/atoms/Misc";

/** Streaming fallback shared by the module routes. */
export function PageSkeleton() {
  return (
    <div className="mx-auto grid max-w-[1400px] gap-3" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-4 w-16" />
      <Skeleton className="h-9 w-64" />
      <Skeleton className="mb-3 h-4 w-96 max-w-full" />
      <div className="grid gap-3 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}</div>
      <Skeleton className="h-64" />
    </div>
  );
}
