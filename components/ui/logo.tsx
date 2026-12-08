import { cn } from "@/lib/cn";

type LogoProps = {
  /** Use `onDark` on the footer and other dark grounds. */
  variant?: "default" | "onDark";
  className?: string;
};

/** The logo mark with the clinic name set as text beside it. */
export function Logo({ variant = "default", className }: LogoProps) {
  const dark = variant === "onDark";
  return (
    <span className={cn("flex items-center gap-3", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a small static SVG; next/image adds nothing in a static export */}
      <img src={dark ? "/brand/logo-mark-on-dark.svg" : "/brand/logo-mark.svg"} alt="" width={44} height={44} className="size-11 flex-none" />
      <span className="flex flex-col leading-[1.15]">
        <span className={cn("font-display text-[22px] tracking-[-0.01em]", dark ? "text-on-brand" : "text-ink")}>Veprim Tigani</span>
        <span className={cn("text-[11px] font-semibold tracking-[0.22em]", dark ? "text-on-brand-muted" : "text-ink-label")}>PHYSIOTHERAPY</span>
      </span>
    </span>
  );
}
