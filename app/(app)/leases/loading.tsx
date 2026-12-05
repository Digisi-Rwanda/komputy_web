import { Skeleton } from "@/components/app/atoms/Misc";

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading leases" className="mx-auto grid max-w-[1400px] gap-3">
      <Skeleton className="h-10 w-64" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div>
      <Skeleton className="h-72" />
    </div>
  );
}
