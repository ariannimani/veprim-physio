import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "confirmed" | "pending" | "neutral" | "danger" | "brand" | "plain";

const tones: Record<BadgeTone, string> = {
  confirmed: "bg-confirmed text-ink",
  // Pending adds a dashed border so the state never relies on colour alone.
  pending: "bg-pending text-pending-ink outline outline-1 outline-dashed outline-pending-ink/50",
  neutral: "bg-neutral text-ink-muted",
  danger: "bg-danger-surface text-danger-ink",
  brand: "bg-brand text-on-brand",
  plain: "bg-surface text-ink",
};

export function Badge({ tone = "confirmed", className, ...props }: ComponentProps<"span"> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn("type-badge inline-flex items-center whitespace-nowrap rounded-pill px-3 py-1.5", tones[tone], className)}
      {...props}
    />
  );
}
