import { Skeleton, repeat } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { Panel } from "./parts";

/*
 * Loading placeholders for the dashboard. Each one has the shape of the view
 * it stands in for, so the page does not jump when the data arrives.
 */

function ListRowSkeleton({ columns }: { columns: string }) {
  return (
    <li className={cn("grid grid-cols-2 items-center gap-3 rounded-md border border-line bg-surface p-4 md:rounded-none md:border-0 md:border-b md:px-5 md:py-4 md:last:border-b-0", columns)}>
      <Skeleton className="h-5 w-28" />
      <Skeleton className="h-5 w-24 max-md:justify-self-end" />
      <Skeleton className="h-5 w-40 max-md:col-span-2" />
      <Skeleton className="h-5 w-24 max-md:hidden" />
      <Skeleton className="h-6 w-20 rounded-pill max-md:col-span-2" />
    </li>
  );
}

/** A list that reads as a table on wide screens and as cards on phones (appointments, patients). `columns` is the md grid class of the real rows. */
export function ListSkeleton({ columns, rows = 6 }: { columns: string; rows?: number }) {
  return (
    <ul className="flex flex-col gap-2 md:gap-0 md:overflow-hidden md:rounded-lg md:border md:border-line md:bg-surface">
      <li className="hidden h-10 border-b border-line bg-ground md:block" />
      {repeat(rows, (i) => (
        <ListRowSkeleton key={i} columns={columns} />
      ))}
    </ul>
  );
}

function TimelineRowSkeleton({ index }: { index: number }) {
  return (
    <div className="flex h-14 items-start gap-3 border-t border-line pt-2">
      <Skeleton className="h-3.5 w-10" />
      {index % 3 === 1 ? <Skeleton className="h-10 flex-1 rounded-md" /> : null}
    </div>
  );
}

/** The calendar's day or week timeline: a header strip and hour rows with a few appointments. */
export function CalendarSkeleton() {
  return (
    <div className="overflow-hidden rounded-md border border-line">
      <Skeleton className="h-10 rounded-none bg-brand/20" />
      <div className="flex flex-col px-3">
        {repeat(7, (i) => (
          <TimelineRowSkeleton key={i} index={i} />
        ))}
      </div>
    </div>
  );
}

function PanelRowSkeleton() {
  return (
    <li className="flex items-center justify-between gap-4 border-b border-line py-3.5 last:border-b-0">
      <Skeleton className="h-5 w-2/5" />
      <Skeleton className="h-6 w-24 rounded-pill" />
    </li>
  );
}

/** A titled panel holding a list of rows. */
export function PanelSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <Panel>
      <Skeleton className="h-6 w-44" />
      <ul>
        {repeat(rows, (i) => (
          <PanelRowSkeleton key={i} />
        ))}
      </ul>
    </Panel>
  );
}

/** Two panels side by side on wide screens (hours and blocked dates, integrations and audit). */
export function TwoPanelSkeleton({ rows = [7, 3] }: { rows?: [number, number] }) {
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <PanelSkeleton rows={rows[0]} />
      <PanelSkeleton rows={rows[1]} />
    </div>
  );
}

function KpiSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-9 w-16" />
    </div>
  );
}

const barHeights = ["h-24", "h-36", "h-20", "h-32", "h-28", "h-12", "h-4"];

function BarSkeleton({ height }: { height: string }) {
  return <Skeleton className={cn("w-full max-w-14 flex-1 rounded-t-[10px] rounded-b-none", height)} />;
}

/** Reports: four figures, the week chart and the per-service list. */
export function ReportsSkeleton() {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] gap-3">
        {repeat(4, (i) => (
          <KpiSkeleton key={i} />
        ))}
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Panel>
          <Skeleton className="h-6 w-44" />
          <div className="flex h-52 items-end justify-around gap-2 sm:gap-4">
            {barHeights.map((height, i) => (
              <BarSkeleton key={i} height={height} />
            ))}
          </div>
        </Panel>
        <PanelSkeleton rows={6} />
      </div>
    </div>
  );
}

function ServiceRowSkeleton() {
  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line py-4 last:border-b-0">
      <div className="flex min-w-50 flex-1 flex-col gap-2">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-4 w-64 max-w-full" />
      </div>
      <Skeleton className="h-5 w-14" />
      <Skeleton className="h-5 w-12" />
      <Skeleton className="h-6 w-24 rounded-pill" />
      <Skeleton className="h-11 w-22 rounded-lg" />
    </li>
  );
}

/** The services list: name and summary, duration, price, state and the edit button. */
export function ServicesSkeleton() {
  return (
    <ul>
      {repeat(5, (i) => (
        <ServiceRowSkeleton key={i} />
      ))}
    </ul>
  );
}

/** The whole dashboard frame, shown for the moment it takes to check whether staff are signed in. */
export function ShellSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="flex flex-1 flex-col md:flex-row">
      <div className="flex flex-none items-center gap-3 bg-brand px-4 py-2.5 md:h-dvh md:w-64 md:flex-col md:items-stretch md:gap-3 md:p-5">
        <Skeleton className="size-9 rounded-full bg-brand-line md:mb-4 md:size-10" />
        {repeat(6, (i) => (
          <Skeleton key={i} className="hidden h-11 bg-brand-line md:block" />
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-col gap-2 border-b border-line px-4 py-4 sm:px-8 sm:py-5">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
        <div className="flex flex-col gap-3 p-4 sm:p-8">
          <Skeleton className="h-12 w-72 max-w-full rounded-pill" />
          <Skeleton className="h-96 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
