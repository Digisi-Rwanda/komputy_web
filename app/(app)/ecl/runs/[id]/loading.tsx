import { Skeleton } from "@/components/app/atoms/Misc";

export default function RunLoading() {
  return (
    <div className="mx-auto max-w-[1400px]" aria-busy="true" aria-label="Loading run">
      <Skeleton className="h-9 w-72" />
      <Skeleton className="mt-2 h-4 w-96 max-w-full" />
      <Skeleton className="mt-5 h-11 w-full" />
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-32" />)}</div>
      <div className="mt-3 grid gap-3 xl:grid-cols-[1.4fr_1fr]"><Skeleton className="h-72" /><Skeleton className="h-72" /></div>
    </div>
  );
}
