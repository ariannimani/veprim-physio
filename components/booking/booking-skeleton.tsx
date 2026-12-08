import { Skeleton, SkeletonGroup, repeat } from "@/components/ui/skeleton";

function StepSkeleton() {
  return <Skeleton className="h-10 flex-1 rounded-pill" />;
}

function ServiceOptionSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-md border border-line p-5">
      <Skeleton className="h-5 w-3/5" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-24" />
    </div>
  );
}

function SummaryLineSkeleton() {
  return (
    <div className="flex flex-col gap-2 border-t border-brand-line pt-4">
      <Skeleton className="h-3.5 w-20 bg-brand-line" />
      <Skeleton className="h-5 w-36 bg-brand-line" />
    </div>
  );
}

/**
 * The booking page while the services and opening hours load: the step bar,
 * the first step's service choices and the summary, in the places the real
 * ones take, so nothing jumps when they arrive.
 */
export function BookingSkeleton({ label }: { label: string }) {
  return (
    <SkeletonGroup label={label} className="flex flex-col gap-8">
      <div className="flex gap-2">
        {repeat(5, (i) => (
          <StepSkeleton key={i} />
        ))}
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-6 rounded-lg bg-surface p-[clamp(1.25rem,3vw,2.5rem)]">
          <Skeleton className="h-8 w-64 max-w-full" />
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-3">
            {repeat(6, (i) => (
              <ServiceOptionSkeleton key={i} />
            ))}
          </div>
          <div className="flex justify-between gap-3 border-t border-line pt-5">
            <Skeleton className="h-13 w-28 rounded-lg" />
            <Skeleton className="h-13 w-32 rounded-lg" />
          </div>
        </div>
        <div className="flex flex-col gap-4 rounded-lg bg-brand-deep p-5 sm:p-7">
          <Skeleton className="h-3.5 w-28 bg-brand-line" />
          {repeat(3, (i) => (
            <SummaryLineSkeleton key={i} />
          ))}
        </div>
      </div>
    </SkeletonGroup>
  );
}
