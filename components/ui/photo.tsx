import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type PhotoProps = Omit<ComponentProps<"div">, "children"> & {
  /** Describes the photo. Read by screen readers and shown while no image is set. */
  alt: string;
  /** A pre-sized image under /public. Leave out to show the labelled placeholder. */
  src?: string;
  tone?: "sand" | "teal";
};

/**
 * A photo frame. Images are plain pre-sized files (no runtime image
 * optimisation), so serving them never runs server code.
 */
export function Photo({ alt, src, tone = "sand", className, style, ...props }: PhotoProps) {
  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "flex min-h-50 items-end overflow-hidden rounded-lg bg-cover bg-center p-4",
        tone === "sand" ? "bg-sand" : "bg-teal-200",
        className,
      )}
      style={src ? { backgroundImage: `url(${src})`, ...style } : style}
      {...props}
    >
      {src ? null : (
        <span className="rounded-pill bg-white/70 px-3 py-1.5 text-xs leading-[1.4] tracking-[0.06em] text-sand-ink">{alt}</span>
      )}
    </div>
  );
}
