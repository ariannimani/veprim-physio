import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** One pulsing placeholder shape. Size and radius come from `className`; give it the size of what it stands in for. */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("block animate-pulse rounded-sm bg-surface-tint", className)} />;
}

/** Wraps a group of placeholders so screen readers hear one "loading" announcement instead of nothing. */
export function SkeletonGroup({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div role="status" aria-label={label} className={className}>
      {children}
    </div>
  );
}

/** `count` copies of a placeholder, for lists whose length is not known yet. */
export function repeat(count: number, render: (index: number) => ReactNode) {
  return Array.from({ length: count }, (_, index) => render(index));
}
