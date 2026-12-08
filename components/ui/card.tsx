import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-4 rounded-lg border border-line bg-surface p-6 sm:p-5 sm:p-8", className)} {...props} />;
}

/** The small uppercase label that sits above a heading. */
export function Eyebrow({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("type-label text-ink-label", className)} {...props} />;
}
