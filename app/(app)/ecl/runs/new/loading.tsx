import { Skeleton } from "@/components/app/atoms/Misc";

/** Wizard skeleton: header, steppers, dataset sheet. */
export default function Loading() {
  return (
    <div className="grid gap-6" aria-busy="true" aria-label="Loading new run">
      <div className="flex items-start gap-4">
        <Skeleton className="size-10" />
        <div className="grid flex-1 gap-2"><Skeleton className="h-7 w-40" /><Skeleton className="h-4 w-72" /></div>
      </div>
      <Skeleton className="mx-auto h-8 w-full max-w-4xl" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
}
