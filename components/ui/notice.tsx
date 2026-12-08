import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

type Tone = "info" | "demo" | "error";

const tones: Record<Tone, string> = {
  info: "bg-surface-tint text-ink",
  // Demo marks anything not connected to a real service. Keep it until the
  // integration is configured and tested.
  demo: "border-[1.5px] border-dashed border-pending-ink bg-pending text-pending-ink",
  error: "border border-danger bg-danger-surface text-danger-ink",
};

type NoticeProps = Omit<ComponentProps<"div">, "title"> & { tone?: Tone; title?: ReactNode };

export function Notice({ tone = "info", title, className, children, ...props }: NoticeProps) {
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={cn("flex flex-col gap-1 rounded-sm p-4 text-[15px] leading-[1.55]", tones[tone], className)}
      {...props}
    >
      {title ? <strong className="type-label">{title}</strong> : null}
      {children}
    </div>
  );
}

/** An error message with a "try again" button, for a load that failed. */
export function RetryNotice({ message, retryLabel, onRetry, className }: { message: string; retryLabel: string; onRetry: () => void; className?: string }) {
  return (
    <Notice tone="error" className={cn("items-start gap-3", className)}>
      {message}
      <Button size="sm" variant="quiet" onClick={onRetry}>
        {retryLabel}
      </Button>
    </Notice>
  );
}
